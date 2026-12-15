import { PLAYLIST_URLS } from '../data/lessons.js';
import { checkAnswer } from '../engine/checker.js';
import { recordSrsResult } from '../engine/srs.js';
import { touchDailyActivity } from '../engine/state.js';
import { t, pick } from '../i18n/translations.js';
import { icon, lessonIcon } from './icons.js';
import { launchConfetti } from './confetti.js';
import {
  playClick,
  playCorrect,
  playCombo,
  playWrong,
  playVictory,
  speakEnglish,
  isSpeechRecognitionSupported,
  startListening
} from '../engine/audio.js';
import { renderMascot } from './mascot.js';

function tokenize(sentence) {
  return sentence.replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function startLessonArena(overlay, { lesson, profile, onComplete, onClose, onStateChange }) {
  const lang = profile.lang || 'ru';
  overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  const queue = lesson.exercises.map((ex) => ({ ...ex, isRetry: false }));
  const totalInitial = queue.length;

  // Resume mid-lesson if user had saved progress on this exact lesson!
  const canResume =
    !lesson.isReview &&
    profile.inProgressLesson &&
    profile.inProgressLesson.lessonId === lesson.id &&
    profile.inProgressLesson.nextIdx > 0 &&
    profile.inProgressLesson.nextIdx < totalInitial;

  let phase = canResume ? 'exercise' : (lesson.theory && !lesson.isReview ? 'theory' : 'exercise');
  let currentIdx = canResume ? profile.inProgressLesson.nextIdx : 0;
  let combo = 0;
  let maxCombo = 0;
  let firstTryCorrect = canResume ? currentIdx : 0;
  let liveXpEarned = 0;

  let answered = false;
  let lastResult = null;
  let selectedTiles = [];
  let bankTiles = [];
  let selectedChoice = null;
  let typedValue = '';
  let inputMode = null;
  let showCheatSheet = false;
  let listeningRec = null;
  let isRecording = false;

  function setupCurrentExercise() {
    const ex = queue[currentIdx];
    if (!ex) return;
    answered = false;
    lastResult = null;
    selectedTiles = [];
    selectedChoice = null;
    typedValue = '';

    // Adaptive difficulty: if SRS level >= 2 on a tiles exercise, promote to typing automatically!
    const srsRec = profile.srs[ex.id];
    const promotedToTyping = ex.type === 'tiles' && srsRec && srsRec.level >= 2;
    inputMode = ex.isShadowing ? 'typing' : (promotedToTyping ? 'typing' : (ex.type === 'listen' ? 'tiles' : ex.type));

    const words = tokenize(ex.en);
    const distractors = ex.distractors || [];
    bankTiles = shuffle([...words, ...distractors]).map((word, idx) => ({
      idx,
      word,
      used: false
    }));

    if (ex.type === 'listen' || ex.isShadowing) {
      setTimeout(() => speakEnglish(ex.en, 0.92, ex.audioUrl || ex.id), 250);
    }
  }

  function cleanup() {
    if (listeningRec) {
      try { listeningRec.stop(); } catch {}
      listeningRec = null;
    }
    window.removeEventListener('keydown', handleKeyDown);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    document.body.style.overflow = '';
  }

  function handleKeyDown(e) {
    if (phase !== 'exercise') return;
    if (e.key === 'Enter' && !e.shiftKey) {
      if (answered) {
        e.preventDefault();
        nextStep();
      } else if (canSubmit()) {
        e.preventDefault();
        submitAnswer();
      }
    }
  }
  window.addEventListener('keydown', handleKeyDown);

  function canSubmit() {
    const ex = queue[currentIdx];
    if (!ex || answered) return false;
    if (ex.type === 'choice') return Boolean(selectedChoice);
    if (inputMode === 'tiles') return selectedTiles.length > 0;
    return typedValue.trim().length > 0;
  }

  function getUserAnswer() {
    const ex = queue[currentIdx];
    if (ex.type === 'choice') return selectedChoice || '';
    if (inputMode === 'tiles') return selectedTiles.map((x) => x.word).join(' ');
    return typedValue.trim();
  }

  function submitAnswer() {
    const ex = queue[currentIdx];
    if (!ex || answered) return;

    const userAns = getUserAnswer();
    const res = checkAnswer(userAns, ex.en, ex.alt || [], lang);
    answered = true;
    lastResult = res;

    profile.totalAnswered += 1;
    recordSrsResult(profile, ex.id, res.correct);

    if (res.correct) {
      profile.totalCorrect += 1;
      profile.todayAnswered = (profile.todayAnswered || 0) + 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      if (!ex.isRetry) firstTryCorrect += 1;

      // Save +5 XP (or +8 on combo 3+) IMMEDIATELY after every single correct step!
      const stepXp = combo >= 3 ? 8 : 5;
      liveXpEarned += stepXp;
      touchDailyActivity(profile, stepXp);

      if (!lesson.isReview && currentIdx + 1 < totalInitial) {
        profile.inProgressLesson = { lessonId: lesson.id, nextIdx: currentIdx + 1 };
      }

      if (combo >= 3) playCombo();
      else playCorrect();

      if (profile.autoSpeak) {
        setTimeout(() => speakEnglish(ex.en, 0.95, ex.audioUrl || ex.id), 160);
      }
    } else {
      combo = 0;
      playWrong();
      if (!profile.unlimitedHearts && !lesson.isReview) {
        profile.hearts = Math.max(0, profile.hearts - 1);
      }
      queue.push({ ...ex, isRetry: true });
    }

    onStateChange();
    render();
  }

  function nextStep() {
    if (!profile.unlimitedHearts && !lesson.isReview && profile.hearts <= 0) {
      phase = 'out-of-hearts';
      render();
      return;
    }

    currentIdx += 1;
    if (currentIdx >= queue.length) {
      phase = 'complete';
      playVictory();
      launchConfetti(48);
      const accuracy = Math.min(100, Math.round((firstTryCorrect / totalInitial) * 100));
      const stars = accuracy >= 95 ? 3 : accuracy >= 75 ? 2 : 1;
      const completionBonus = Math.max(15, Math.round(lesson.xpReward * 0.4)) + (accuracy === 100 ? 15 : 0);

      if (!lesson.isReview) {
        profile.inProgressLesson = null;
      }
      if (lesson.isReview && profile.hearts < profile.maxHearts) {
        profile.hearts = Math.min(profile.maxHearts, profile.hearts + 1);
      }

      const newlyUnlocked = onComplete({ lesson, accuracy, stars, totalXp: completionBonus, maxCombo });
      renderComplete(accuracy, stars, liveXpEarned + completionBonus, newlyUnlocked);
      return;
    }

    setupCurrentExercise();
    render();
  }

  function render() {
    if (phase === 'theory') renderTheory();
    else if (phase === 'exercise') renderExercise();
    else if (phase === 'out-of-hearts') renderOutOfHearts();
  }

  function renderTheory() {
    const th = lesson.theory;
    const rules = pick(th.rules, lang) || [];
    const nativeTip = pick(th.nativeTip, lang);

    overlay.innerHTML = `
      <div class="arena-shell">
        <header class="arena-header">
          <button class="icon-btn" id="arena-close" aria-label="Close">${icon('x', 18)}</button>
          <div class="arena-title-pill">${lessonIcon(lesson.number, lesson.isBoss)} ${t(lang, 'lessonWord')} ${lesson.number}: ${t(lang, 'theoryPill')}</div>
          <a href="${PLAYLIST_URLS[lang] || PLAYLIST_URLS.ru}" target="_blank" rel="noopener noreferrer" class="btn-link-sm">${icon('play', 14)} Video</a>
        </header>

        <div class="arena-body theory-body">
          <div class="theory-hero">
            ${renderMascot('idle', 64)}
            <div>
              <div class="tag-sm">${pick(lesson.playlistHint, lang)}</div>
              <h2>${pick(lesson.title, lang)}</h2>
              <p class="muted">${pick(th.summary, lang)}</p>
            </div>
          </div>

          <div class="formula-card">
            <div class="formula-label">${t(lang, 'formulaLabel')}</div>
            <div class="formula-text">${th.formula}</div>
          </div>

          <div class="card theory-card">
            <h3>${icon('book', 17)} ${t(lang, 'rememberTitle')}</h3>
            <ul class="rules-list">
              ${(Array.isArray(rules) ? rules : []).map((r) => `<li>${r}</li>`).join('')}
            </ul>
          </div>

          ${nativeTip ? `
            <div class="card theory-card native-tip-card">
              <h3>${icon('bulb', 17)} ${t(lang, 'nativeTipTitle')}</h3>
              <p class="muted-sm">${nativeTip}</p>
            </div>
          ` : ''}

          <div class="card theory-card">
            <h3>${icon('volume', 17)} ${t(lang, 'examplesTitle')}</h3>
            <div class="examples-list">
              ${th.examples.map((ex) => `
                <div class="example-item">
                  <button class="icon-btn speak-ex" data-text="${encodeURIComponent(ex.en)}">${icon('volume', 16)}</button>
                  <div>
                    <div class="ex-en">${ex.en}</div>
                    <div class="ex-ru">${pick(ex, lang)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <footer class="arena-footer">
          <div class="arena-footer-inner">
            <button class="btn btn-primary btn-lg btn-block" id="btn-start-practice">
              ${icon('play', 17)} ${t(lang, 'btnStartPractice', totalInitial)}
            </button>
          </div>
        </footer>
      </div>
    `;

    overlay.querySelector('#arena-close').addEventListener('click', () => { cleanup(); onClose(); });
    overlay.querySelectorAll('.speak-ex').forEach((btn) => {
      btn.addEventListener('click', () => speakEnglish(decodeURIComponent(btn.dataset.text), 0.92));
    });
    overlay.querySelector('#btn-start-practice').addEventListener('click', () => {
      playClick();
      phase = 'exercise';
      setupCurrentExercise();
      render();
    });
  }

  function renderExercise() {
    const ex = queue[currentIdx];
    const promptText = pick(ex, lang);
    const progressPct = Math.round((currentIdx / queue.length) * 100);
    const isListen = ex.type === 'listen' || ex.isShadowing;
    const canSwitchMode = ex.type === 'tiles' || ex.type === 'typing' || ex.type === 'listen';
    const micSupported = isSpeechRecognitionSupported();

    let promptLabel = t(lang, 'promptTranslate');
    if (ex.type === 'choice') promptLabel = t(lang, 'promptChoice');
    if (ex.isShadowing) promptLabel = t(lang, 'promptShadow');
    else if (isListen) promptLabel = t(lang, 'promptListen');
    if (ex.isRetry) promptLabel = t(lang, 'promptRetry');

    let interactiveHtml = '';

    if (ex.type === 'choice') {
      interactiveHtml = `
        <div class="choice-list">
          ${ex.options.map((opt, i) => {
            const isSel = selectedChoice === opt;
            let stateCls = '';
            if (answered) {
              if (opt === ex.en) stateCls = 'choice-correct';
              else if (isSel && !lastResult.correct) stateCls = 'choice-wrong';
            } else if (isSel) {
              stateCls = 'choice-selected';
            }
            return `
              <button class="choice-card ${stateCls}" data-opt="${encodeURIComponent(opt)}" ${answered ? 'disabled' : ''}>
                <span class="choice-num">${i + 1}</span>
                <span class="choice-text">${opt}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (inputMode === 'tiles') {
      interactiveHtml = `
        <div class="answer-zone ${selectedTiles.length ? 'has-tiles' : ''}" id="answer-zone">
          ${selectedTiles.length === 0
            ? `<span class="placeholder-txt">${t(lang, 'tilesPlaceholder')}</span>`
            : selectedTiles.map((tile, pos) => `
                <button class="word-tile tile-selected" data-remove-pos="${pos}" ${answered ? 'disabled' : ''}>${tile.word}</button>
              `).join('')}
        </div>
        <div class="word-bank">
          ${bankTiles.map((tile) => `
            <button
              class="word-tile ${tile.used ? 'tile-used' : ''}"
              data-bank-idx="${tile.idx}"
              ${tile.used || answered ? 'disabled' : ''}
            >${tile.word}</button>
          `).join('')}
        </div>
      `;
    } else {
      interactiveHtml = `
        <div class="typing-wrap">
          <textarea
            id="typing-input"
            class="typing-input"
            rows="3"
            placeholder="${t(lang, 'typingPlaceholder')}"
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            ${answered ? 'disabled' : ''}
          >${escapeHtml(typedValue)}</textarea>
          ${micSupported && !answered ? `
            <button class="mic-btn ${isRecording ? 'recording' : ''}" id="btn-mic">
              ${icon('mic', 15)} ${isRecording ? t(lang, 'micListening') : t(lang, 'micSpeak')}
            </button>
          ` : ''}
        </div>
      `;
    }

    const mascotMood = !answered
      ? (combo >= 3 ? 'excited' : 'idle')
      : lastResult.correct
        ? (combo >= 3 ? 'excited' : 'happy')
        : 'sad';

    overlay.innerHTML = `
      <div class="arena-shell">
        <header class="arena-header">
          <button class="icon-btn" id="arena-close" aria-label="Close">${icon('x', 18)}</button>
          <div class="arena-progress-wrap">
            <div class="progress-track progress-lg">
              <div class="progress-fill" style="width: ${progressPct}%"></div>
            </div>
          </div>
          <div class="arena-meta">
            ${combo >= 2 ? `<span class="combo-badge">${icon('flame', 14)} x${combo}</span>` : ''}
            ${lesson.theory ? `<button class="icon-btn" id="btn-cheatsheet">${icon('book', 16)}</button>` : ''}
            <span class="hearts-pill">${icon('heart', 16)} ${profile.unlimitedHearts || lesson.isReview ? '∞' : profile.hearts}</span>
          </div>
        </header>

        ${showCheatSheet && lesson.theory ? `
          <div class="cheatsheet-drawer">
            <div class="cheatsheet-inner">
              <strong>${lesson.theory.formula}</strong>
              <p>${pick(lesson.theory.summary, lang)}</p>
            </div>
          </div>
        ` : ''}

        <div class="arena-body">
          <div class="exercise-kicker">${promptLabel}</div>

          <div class="prompt-row">
            <div class="prompt-mascot">${renderMascot(mascotMood, 60)}</div>
            <div class="speech-bubble">
              ${isListen ? `
                <div class="listen-controls">
                  <button class="btn btn-primary" id="btn-listen-normal">${icon('volume', 16)} ${t(lang, 'listenNormal')}</button>
                  <button class="btn btn-outline" id="btn-listen-slow">${icon('slow', 16)} ${t(lang, 'listenSlow')}</button>
                </div>
                <div class="listen-hint muted-sm">${t(lang, 'listenHint')}: ${promptText}</div>
              ` : `
                <div class="prompt-text">${promptText}</div>
              `}
            </div>
          </div>

          ${canSwitchMode && !answered ? `
            <div class="mode-switch-row">
              <button class="mode-chip ${inputMode === 'tiles' ? 'active' : ''}" data-switch="tiles">${icon('puzzle', 14)} ${t(lang, 'modeTiles')}</button>
              <button class="mode-chip ${inputMode === 'typing' ? 'active' : ''}" data-switch="typing">${icon('keyboard', 14)} ${t(lang, 'modeTyping')}</button>
            </div>
          ` : ''}

          ${interactiveHtml}
        </div>

        <footer class="arena-footer ${answered ? (lastResult.correct ? 'footer-correct' : 'footer-wrong') : ''}">
          <div class="arena-footer-inner">
            ${answered ? `
              <div class="feedback-bar">
                <div class="feedback-content">
                  <div class="feedback-title">
                    ${icon(lastResult.correct ? 'check' : 'x', 18)}
                    <span>${lastResult.correct
                      ? (lastResult.almost ? t(lang, 'fbAlmost') : (combo >= 3 ? t(lang, 'fbCombo', combo) : t(lang, 'fbGreat')))
                      : t(lang, 'fbWrong')}</span>
                  </div>
                  ${lastResult.feedback ? `<div class="feedback-msg">${lastResult.feedback}</div>` : ''}
                  <div class="feedback-answer">
                    <button class="speak-mini" id="btn-speak-answer">${icon('volume', 14)}</button>
                    <span>${ex.en}</span>
                  </div>
                </div>
                <button class="btn ${lastResult.correct ? 'btn-success' : 'btn-danger'} btn-lg" id="btn-next">
                  ${t(lang, 'btnNext')}
                </button>
              </div>
            ` : `
              <div class="submit-bar">
                <div style="display:flex;gap:8px">
                  <button class="btn btn-outline" id="btn-skip">${t(lang, 'btnSkip')}</button>
                  ${ex.type !== 'choice' ? `<button class="btn btn-outline" id="btn-hint">${icon('bulb', 15)} ${lang === 'vi' ? 'Gợi ý' : 'Подсказка'}</button>` : ''}
                </div>
                <button class="btn btn-primary btn-lg" id="btn-check" ${canSubmit() ? '' : 'disabled'}>
                  ${t(lang, 'btnCheck')}
                </button>
              </div>
            `}
          </div>
        </footer>
      </div>
    `;

    overlay.querySelector('#arena-close').addEventListener('click', () => { cleanup(); onClose(); });
    overlay.querySelector('#btn-cheatsheet')?.addEventListener('click', () => { showCheatSheet = !showCheatSheet; render(); });

    overlay.querySelector('#btn-listen-normal')?.addEventListener('click', () => speakEnglish(ex.en, 0.92, ex.audioUrl || ex.id));
    overlay.querySelector('#btn-listen-slow')?.addEventListener('click', () => speakEnglish(ex.en, 0.72, ex.audioUrl || ex.id));
    overlay.querySelector('#btn-speak-answer')?.addEventListener('click', () => speakEnglish(ex.en, 0.95, ex.audioUrl || ex.id));

    overlay.querySelectorAll('[data-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClick();
        inputMode = btn.dataset.switch;
        render();
        if (inputMode === 'typing') overlay.querySelector('#typing-input')?.focus();
      });
    });

    overlay.querySelectorAll('.choice-card').forEach((btn) => {
      btn.addEventListener('click', () => { playClick(); selectedChoice = decodeURIComponent(btn.dataset.opt); render(); });
    });

    overlay.querySelectorAll('[data-bank-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.bankIdx);
        const tile = bankTiles.find((x) => x.idx === idx);
        if (tile && !tile.used) {
          playClick();
          tile.used = true;
          selectedTiles.push({ idx: tile.idx, word: tile.word });
          render();
        }
      });
    });

    overlay.querySelectorAll('[data-remove-pos]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pos = Number(btn.dataset.removePos);
        const [removed] = selectedTiles.splice(pos, 1);
        if (removed) {
          playClick();
          const bankItem = bankTiles.find((x) => x.idx === removed.idx);
          if (bankItem) bankItem.used = false;
          render();
        }
      });
    });

    const textarea = overlay.querySelector('#typing-input');
    if (textarea) {
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      textarea.addEventListener('input', (e) => {
        typedValue = e.target.value;
        const checkBtn = overlay.querySelector('#btn-check');
        if (checkBtn) checkBtn.disabled = !canSubmit();
      });
    }

    overlay.querySelector('#btn-mic')?.addEventListener('click', () => {
      if (isRecording && listeningRec) { listeningRec.stop(); isRecording = false; render(); return; }
      isRecording = true;
      render();
      listeningRec = startListening({
        onResult: (transcript) => { typedValue = transcript; isRecording = false; render(); },
        onError: () => { isRecording = false; render(); },
        onEnd: () => { isRecording = false; render(); }
      });
    });

    overlay.querySelector('#btn-check')?.addEventListener('click', submitAnswer);
    overlay.querySelector('#btn-hint')?.addEventListener('click', () => {
      playClick();
      const words = tokenize(ex.en);
      if (inputMode === 'tiles') {
        const nextWord = words[selectedTiles.length];
        if (nextWord) {
          const tile = bankTiles.find((x) => !x.used && x.word.toLowerCase() === nextWord.toLowerCase());
          if (tile) {
            tile.used = true;
            selectedTiles.push({ idx: tile.idx, word: tile.word });
            render();
          }
        }
      } else {
        const currentWords = typedValue.trim() ? typedValue.trim().split(/\s+/) : [];
        const revealCount = Math.min(words.length, currentWords.length + 1);
        typedValue = words.slice(0, revealCount).join(' ') + (revealCount < words.length ? ' ' : '');
        render();
        const ta = overlay.querySelector('#typing-input');
        if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
      }
    });
    overlay.querySelector('#btn-skip')?.addEventListener('click', () => {
      typedValue = '';
      selectedTiles = [];
      selectedChoice = '';
      answered = true;
      combo = 0;
      playWrong();
      recordSrsResult(profile, ex.id, false);
      lastResult = { correct: false, almost: false, feedback: t(lang, 'skipFeedback') };
      queue.push({ ...ex, isRetry: true });
      onStateChange();
      render();
    });
    overlay.querySelector('#btn-next')?.addEventListener('click', nextStep);
  }

  function renderOutOfHearts() {
    overlay.innerHTML = `
      <div class="arena-shell arena-center">
        <div class="complete-card">
          ${renderMascot('sad', 88)}
          <h2>${t(lang, 'outHeartsTitle')}</h2>
          <p class="muted">${t(lang, 'outHeartsDesc')}</p>
          <div class="complete-actions">
            <button class="btn btn-primary btn-block" id="btn-enable-unlimited">${t(lang, 'btnEnableUnlimited')}</button>
            <button class="btn btn-outline btn-block" id="btn-exit-hearts">${t(lang, 'btnExitMap')}</button>
          </div>
        </div>
      </div>
    `;
    overlay.querySelector('#btn-enable-unlimited').addEventListener('click', () => {
      profile.unlimitedHearts = true;
      profile.hearts = profile.maxHearts;
      onStateChange();
      phase = 'exercise';
      nextStep();
    });
    overlay.querySelector('#btn-exit-hearts').addEventListener('click', () => { cleanup(); onClose(); });
  }

  function renderComplete(accuracy, stars, totalXp, newlyUnlocked = []) {
    overlay.innerHTML = `
      <div class="arena-shell arena-center">
        <div class="complete-card">
          ${renderMascot('excited', 92)}
          <div class="complete-stars">
            ${[1, 2, 3].map((n) => `<span class="${n <= stars ? 'star-on' : 'star-off'}">${icon('star', 30)}</span>`).join('')}
          </div>
          <h1>${lesson.isBoss ? t(lang, 'bossWin') : t(lang, 'lessonWin')}</h1>
          <p class="muted">${pick(lesson.title, lang)}</p>

          <div class="complete-stats">
            <div class="c-stat">
              <div class="c-val text-orange">+${totalXp}</div>
              <div class="c-lbl">${t(lang, 'statXpShort')}</div>
            </div>
            <div class="c-stat">
              <div class="c-val text-green">${accuracy}%</div>
              <div class="c-lbl">${t(lang, 'statAccShort')}</div>
            </div>
            <div class="c-stat">
              <div class="c-val">${maxCombo}</div>
              <div class="c-lbl">${t(lang, 'statComboShort')}</div>
            </div>
          </div>

          ${newlyUnlocked.length ? `
            <div class="unlocked-box">
              <div class="tag-sm">${t(lang, 'newAchLabel')}</div>
              ${newlyUnlocked.map((a) => `<div class="unlocked-item">${icon(a.icon, 15)} <b>${pick(a.title, lang)}</b> — ${pick(a.desc, lang)}</div>`).join('')}
            </div>
          ` : ''}

          <button class="btn btn-primary btn-lg btn-block" id="btn-finish-lesson">${t(lang, 'btnContinue')}</button>
        </div>
      </div>
    `;
    overlay.querySelector('#btn-finish-lesson').addEventListener('click', () => { cleanup(); onClose(); });
  }

  if (phase === 'exercise') setupCurrentExercise();
  render();
}

function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
