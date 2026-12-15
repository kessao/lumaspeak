import { DUO_LESSONS } from '../data/duo_lessons.js';
import { checkAnswer } from '../engine/checker.js';
import { speakEnglish, playCorrect, playWrong, playVictory } from '../engine/audio.js';
import { pick } from '../i18n/translations.js';
import { icon, avatarBadge, flagIcon } from './icons.js';

export function renderDuoView(container, { root, profile, onCompleteDuoStep, onCompleteDuoLesson }) {
  const lang = profile.lang || 'ru';
  let activeLessonId = null;
  let activeTurnIdx = null;
  let draft = '';
  let feedback = null;

  const p1 = root.profiles.p1 || Object.values(root.profiles)[0];
  const p2 = root.profiles.p2 || Object.values(root.profiles)[1] || p1;

  function draw() {
    if (!activeLessonId) {
      drawList();
    } else {
      drawDialogue(DUO_LESSONS.find((l) => l.id === activeLessonId));
    }
  }

  function drawList() {
    container.innerHTML = `
      <div class="page-narrow">
        <div class="page-header">
          <div>
            <h1><span class="icon-badge">${icon('users', 20)}</span> ${lang === 'vi' ? 'Bài học đôi (Học cùng nhau)' : 'Совместные уроки (Дуэт)'}</h1>
            <p class="muted">
              ${lang === 'vi'
                ? 'Không bắt buộc — luyện hội thoại thực tế theo lượt cùng nhau! Mỗi câu bạn hoàn thành sẽ tự động đồng bộ sang máy của người ấy.'
                : 'Необязательный режим для двоих: проходите живые диалоги по ролям! Каждая пройденная реплика синхронизируется между вами в реальном времени.'}
            </p>
          </div>
        </div>

        <div class="duo-lessons-grid">
          ${DUO_LESSONS.map((lesson) => {
            const prog = root.duoProgress?.[lesson.id] || { completedSteps: [], completed: false };
            const doneCount = prog.completedSteps.length;
            const total = lesson.turns.length;
            const pct = Math.round((doneCount / total) * 100);
            return `
              <article class="card duo-lesson-card">
                <div class="duo-lc-head">
                  <span class="icon-badge" style="background:${lesson.color}20;color:${lesson.color}">${icon(lesson.icon, 20)}</span>
                  <div class="duo-lc-meta">
                    <span class="tag-sm">${lesson.level} • +${lesson.xpReward} XP</span>
                    ${prog.completed ? `<span class="pill-soft" style="color:var(--green);background:var(--green-soft)">${icon('check', 12)} ${lang === 'vi' ? 'Đã xong' : 'Пройдено'}</span>` : ''}
                  </div>
                </div>
                <h3>${pick(lesson.title, lang)}</h3>
                <p class="muted-sm">${pick(lesson.subtitle, lang)}</p>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%"></div>
                </div>
                <div class="duo-lc-foot">
                  <span class="muted-sm">${doneCount}/${total} ${lang === 'vi' ? 'câu thoại' : 'реплик'}</span>
                  <button class="btn btn-primary btn-sm" data-open-duo="${lesson.id}">
                    ${icon('play', 14)} ${doneCount > 0 && !prog.completed ? (lang === 'vi' ? 'Tiếp tục' : 'Продолжить') : (lang === 'vi' ? 'Mở hội thoại' : 'Открыть диалог')}
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-open-duo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLessonId = btn.dataset.openDuo;
        const lesson = DUO_LESSONS.find((l) => l.id === activeLessonId);
        const prog = root.duoProgress?.[activeLessonId] || { completedSteps: [] };
        // Auto-select first incomplete turn
        const firstTodo = lesson.turns.findIndex((_, idx) => !prog.completedSteps.includes(idx));
        activeTurnIdx = firstTodo >= 0 ? firstTodo : 0;
        draft = '';
        feedback = null;
        draw();
      });
    });
  }

  function drawDialogue(lesson) {
    if (!lesson) { activeLessonId = null; drawList(); return; }
    const prog = root.duoProgress?.[lesson.id] || { completedSteps: [], completed: false };
    const doneSet = new Set(prog.completedSteps);

    container.innerHTML = `
      <div class="page-narrow">
        <div class="duo-stage-top">
          <button class="btn btn-outline btn-sm" id="duo-back">${icon('x', 15)} ${lang === 'vi' ? 'Quay lại' : 'К списку'}</button>
          <div>
            <h2>${pick(lesson.title, lang)}</h2>
            <p class="muted-sm">${doneSet.size}/${lesson.turns.length} ${lang === 'vi' ? 'câu đã hoàn thành chung' : 'реплик выполнено вместе'}</p>
          </div>
          <button class="btn btn-outline btn-sm" id="duo-play-all">${icon('volume', 15)} ${lang === 'vi' ? 'Nghe cả bài' : 'Слушать весь'}</button>
        </div>

        <div class="dialogue-list">
          ${lesson.turns.map((turn, idx) => {
            const speaker = turn.role === 'p1' ? p1 : p2;
            const isMine = speaker.id === profile.id;
            const isDone = doneSet.has(idx);
            const isSelected = activeTurnIdx === idx;
            return `
              <div class="dialogue-row ${turn.role === 'p2' ? 'dlg-right' : 'dlg-left'}">
                <div class="dlg-ava">${avatarBadge(speaker, 34)}</div>
                <div class="card dlg-bubble ${isSelected ? 'dlg-active' : ''} ${isDone ? 'dlg-done' : ''}" data-pick-turn="${idx}">
                  <div class="dlg-meta">
                    <span class="dlg-name">${speaker.name} ${flagIcon(speaker.lang, 14)}</span>
                    ${isDone
                      ? `<span class="dlg-status-ok">${icon('check', 13)} ${lang === 'vi' ? 'Xong' : 'Готово'}</span>`
                      : `<span class="tag-sm">${isMine ? (lang === 'vi' ? 'Lượt của bạn' : 'Твой ход') : (lang === 'vi' ? `Lượt của ${speaker.name}` : `Ход: ${speaker.name}`)}</span>`}
                  </div>
                  <div class="dlg-prompt">${pick(turn, lang)}</div>
                  ${isDone ? `
                    <div class="dlg-en-revealed">
                      <button class="speak-inline" data-speak-en="${encodeURIComponent(turn.en)}">${icon('volume', 14)}</button>
                      <span>${turn.en}</span>
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${activeTurnIdx !== null && lesson.turns[activeTurnIdx] ? (() => {
          const cur = lesson.turns[activeTurnIdx];
          return `
            <div class="card duo-composer">
              <div class="duo-comp-head">
                <span class="tag-sm">${lang === 'vi' ? `Câu ${activeTurnIdx + 1}` : `Реплика ${activeTurnIdx + 1}`}</span>
                <button class="btn btn-outline btn-sm" id="duo-hint">${icon('bulb', 14)} ${lang === 'vi' ? 'Gợi ý' : 'Подсказка'}</button>
              </div>
              <div class="duo-comp-prompt">${pick(cur, lang)}</div>
              <div class="duo-comp-row">
                <input
                  type="text"
                  id="duo-input"
                  class="search-input"
                  placeholder="${lang === 'vi' ? 'Nhập câu tiếng Anh...' : 'Введи реплику на английском...'}"
                  value="${escapeHtml(draft)}"
                  autocomplete="off"
                />
                <button class="btn btn-primary" id="duo-submit">${icon('check', 16)} ${lang === 'vi' ? 'Kiểm tra' : 'Проверить'}</button>
              </div>
              ${feedback ? `
                <div class="duo-feedback ${feedback.correct ? 'fb-ok' : 'fb-err'}">
                  <span>${feedback.msg}</span>
                </div>
              ` : ''}
            </div>
          `;
        })() : ''}
      </div>
    `;

    container.querySelector('#duo-back').addEventListener('click', () => { activeLessonId = null; draw(); });

    container.querySelector('#duo-play-all').addEventListener('click', () => {
      const fullText = lesson.turns.map((x) => x.en).join('. ');
      speakEnglish(fullText, profile.ttsRate || 0.92);
    });

    container.querySelectorAll('[data-pick-turn]').forEach((el) => {
      el.addEventListener('click', () => {
        activeTurnIdx = Number(el.dataset.pickTurn);
        draft = '';
        feedback = null;
        draw();
        container.querySelector('#duo-input')?.focus();
      });
    });

    container.querySelectorAll('[data-speak-en]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakEnglish(decodeURIComponent(btn.dataset.speakEn), profile.ttsRate || 0.95);
      });
    });

    const input = container.querySelector('#duo-input');
    input?.addEventListener('input', (e) => { draft = e.target.value; });
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); handleCheck(lesson); }
    });

    container.querySelector('#duo-hint')?.addEventListener('click', () => {
      const cur = lesson.turns[activeTurnIdx];
      const words = cur.en.split(' ');
      const revealed = words.slice(0, Math.min(words.length, Math.max(2, Math.ceil(words.length / 2)))).join(' ');
      draft = revealed + ' ';
      feedback = { correct: false, msg: `${lang === 'vi' ? 'Gợi ý mở đầu' : 'Подсказка'}: "${revealed}..."` };
      draw();
      const inp = container.querySelector('#duo-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });

    container.querySelector('#duo-submit')?.addEventListener('click', () => handleCheck(lesson));
  }

  function handleCheck(lesson) {
    const cur = lesson.turns[activeTurnIdx];
    const res = checkAnswer(draft, cur.en, cur.alt || [], lang);
    if (res.correct) {
      playCorrect();
      speakEnglish(cur.en, profile.ttsRate || 0.95);
      const completedAll = onCompleteDuoStep(lesson.id, activeTurnIdx, lesson.turns.length);
      feedback = { correct: true, msg: `${lang === 'vi' ? 'Tuyệt vời! +10 XP' : 'Отлично! +10 XP'} — ${cur.en}` };
      draft = '';

      if (completedAll) {
        playVictory();
        onCompleteDuoLesson(lesson);
      } else {
        const nextIdx = lesson.turns.findIndex((_, i) => i > activeTurnIdx && !(root.duoProgress?.[lesson.id]?.completedSteps || []).includes(i));
        if (nextIdx >= 0) activeTurnIdx = nextIdx;
      }
    } else {
      playWrong();
      feedback = { correct: false, msg: res.feedback };
    }
    draw();
  }

  draw();
}

function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
