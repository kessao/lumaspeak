import { STORIES, PHONETICS_PAIRS } from '../data/stories.js';
import { speakEnglish, playClick, playCorrect, playWrong, playVictory } from '../engine/audio.js';
import { launchConfetti } from './confetti.js';
import { pick } from '../i18n/translations.js';
import { icon } from './icons.js';

export function renderStoriesAndPhonetics(container, { profile, onEarnXp, onSaveVocab }) {
  const lang = profile.lang || 'ru';
  let subTab = 'stories'; // 'stories' | 'phonetics'
  let activeStoryId = null;
  let popupWord = null;
  let quizPicked = null;
  let quizDone = false;

  // Phonetics state
  let pairIdx = 0;
  let targetSide = Math.random() < 0.5 ? 'a' : 'b';
  let phResult = null;
  let phScore = 0;

  function draw() {
    if (subTab === 'phonetics') {
      drawPhonetics();
    } else if (activeStoryId) {
      drawStoryReader(STORIES.find((s) => s.id === activeStoryId));
    } else {
      drawStoryList();
    }
  }

  function drawStoryList() {
    container.innerHTML = `
      <div class="page-narrow">
        <div class="page-header">
          <div>
            <h1><span class="icon-badge">${icon('book', 20)}</span> ${lang === 'vi' ? 'Truyện ngắn & Luyện phát âm' : 'Мини-истории и Фонетика'}</h1>
            <p class="muted">${lang === 'vi' ? 'Chạm vào bất kỳ từ nào trong truyện để xem nghĩa ngay lập tức, hoặc luyện phân biệt âm khó.' : 'Нажимай на любое слово в истории для мгновенного перевода или тренируй сложные звуки.'}</p>
          </div>
        </div>

        <div class="segmented">
          <button class="seg-btn active" data-sp-tab="stories">${icon('book', 14)} ${lang === 'vi' ? 'Truyện tương tác (3)' : 'Истории (3)'}</button>
          <button class="seg-btn" data-sp-tab="phonetics">${icon('volume', 14)} ${lang === 'vi' ? 'Luyện phát âm (IPA)' : 'Фонетика (звуки)'}</button>
        </div>

        <div class="duo-lessons-grid">
          ${STORIES.map((s) => `
            <article class="card duo-lesson-card">
              <div class="duo-lc-head">
                <span class="icon-badge" style="background:${s.color}20;color:${s.color}">${icon('book', 19)}</span>
                <span class="tag-sm">${s.level} • +35 XP</span>
              </div>
              <h3>${pick(s.title, lang)}</h3>
              <p class="muted-sm">${pick(s.subtitle, lang)}</p>
              <button class="btn btn-primary btn-sm" data-open-story="${s.id}">
                ${icon('play', 14)} ${lang === 'vi' ? 'Đọc & Nghe' : 'Читать и слушать'}
              </button>
            </article>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-sp-tab]').forEach((b) => {
      b.addEventListener('click', () => { playClick(); subTab = b.dataset.spTab; draw(); });
    });
    container.querySelectorAll('[data-open-story]').forEach((b) => {
      b.addEventListener('click', () => {
        playClick();
        activeStoryId = b.dataset.openStory;
        popupWord = null;
        quizPicked = null;
        quizDone = false;
        draw();
      });
    });
  }

  function renderClickableSentence(sentence, vocab) {
    return sentence.split(/(\s+)/).map((tok) => {
      const clean = tok.toLowerCase().replace(/[^a-z]/g, '');
      if (clean && vocab[clean]) {
        return `<button class="story-word-btn" data-sword="${clean}" data-raw="${tok.replace(/[^a-zA-Z]/g, '')}">${tok}</button>`;
      }
      return tok;
    }).join('');
  }

  function drawStoryReader(story) {
    if (!story) { activeStoryId = null; drawStoryList(); return; }
    container.innerHTML = `
      <div class="page-narrow">
        <div class="duo-stage-top">
          <button class="btn btn-outline btn-sm" id="story-back">${icon('x', 15)} ${lang === 'vi' ? 'Quay lại' : 'К списку'}</button>
          <div>
            <h2>${pick(story.title, lang)}</h2>
            <p class="muted-sm">${lang === 'vi' ? 'Chạm vào từ được gạch chân để dịch nhanh' : 'Нажми на подсвеченное слово, чтобы увидеть перевод'}</p>
          </div>
          <button class="btn btn-outline btn-sm" id="story-listen-all">${icon('volume', 15)} ${lang === 'vi' ? 'Nghe cả truyện' : 'Слушать всё'}</button>
        </div>

        ${popupWord ? `
          <div class="card word-popover-bar">
            <div>
              <div class="wod-word" style="font-size:18px">${popupWord.word}</div>
              <div class="muted-sm">${popupWord.meaning}</div>
            </div>
            <div class="wod-btn-group">
              <button class="icon-btn" id="pop-speak">${icon('volume', 16)}</button>
              <button class="btn btn-primary btn-sm" id="pop-save">${icon('bookmark', 14)} ${lang === 'vi' ? 'Lưu' : 'В словарь'}</button>
            </div>
          </div>
        ` : ''}

        <div class="story-paragraphs">
          ${story.paragraphs.map((p, idx) => `
            <div class="card story-para-card">
              <div class="story-para-top">
                <div class="story-en">${renderClickableSentence(p.en, story.vocab)}</div>
                <button class="icon-btn" data-para-speak="${idx}">${icon('volume', 16)}</button>
              </div>
              <details class="story-trans-details">
                <summary>${lang === 'vi' ? 'Xem bản dịch tiếng Việt' : 'Показать перевод'}</summary>
                <p class="muted-sm" style="margin-top:6px">${pick(p, lang)}</p>
              </details>
            </div>
          `).join('')}
        </div>

        <div class="card story-quiz-card">
          <h3>${icon('help', 17)} ${pick(story.quiz.q, lang)}</h3>
          <div class="choice-list" style="margin-top:12px">
            ${story.quiz.options.map((opt, i) => {
              let cls = '';
              if (quizDone) {
                if (opt === story.quiz.answer) cls = 'choice-correct';
                else if (opt === quizPicked) cls = 'choice-wrong';
              }
              return `
                <button class="choice-card ${cls}" data-sq-opt="${encodeURIComponent(opt)}" ${quizDone ? 'disabled' : ''}>
                  <span class="choice-num">${i + 1}</span>
                  <span>${opt}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#story-back').addEventListener('click', () => { activeStoryId = null; draw(); });
    container.querySelector('#story-listen-all').addEventListener('click', () => {
      speakEnglish(story.paragraphs.map((p) => p.en).join(' '), profile.ttsRate || 0.9);
    });
    container.querySelectorAll('[data-para-speak]').forEach((b) => {
      b.addEventListener('click', () => speakEnglish(story.paragraphs[Number(b.dataset.paraSpeak)].en, profile.ttsRate || 0.92));
    });
    container.querySelectorAll('[data-sword]').forEach((b) => {
      b.addEventListener('click', () => {
        const key = b.dataset.sword;
        const raw = b.dataset.raw;
        const entry = story.vocab[key];
        if (!entry) return;
        speakEnglish(raw, profile.ttsRate || 0.92);
        popupWord = { word: raw, meaning: pick(entry, lang), ru: entry.ru, vi: entry.vi };
        draw();
      });
    });
    container.querySelector('#pop-speak')?.addEventListener('click', () => speakEnglish(popupWord.word, profile.ttsRate || 0.9));
    container.querySelector('#pop-save')?.addEventListener('click', () => {
      onSaveVocab?.({ en: popupWord.word, ru: popupWord.ru, vi: popupWord.vi });
    });
    container.querySelectorAll('[data-sq-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        quizPicked = decodeURIComponent(b.dataset.sqOpt);
        quizDone = true;
        if (quizPicked === story.quiz.answer) {
          playVictory();
          launchConfetti(36);
          onEarnXp?.(35);
        } else {
          playWrong();
        }
        draw();
      });
    });
  }

  function drawPhonetics() {
    const pair = PHONETICS_PAIRS[pairIdx % PHONETICS_PAIRS.length];
    const targetWord = targetSide === 'a' ? pair.a : pair.b;

    container.innerHTML = `
      <div class="page-narrow">
        <div class="page-header">
          <div>
            <h1><span class="icon-badge icon-badge-green">${icon('volume', 20)}</span> ${lang === 'vi' ? 'Luyện nghe phân biệt âm (IPA)' : 'Тренажёр сложных звуков (Фонетика)'}</h1>
            <p class="muted">${lang === 'vi' ? 'Nghe thật kỹ và chọn đúng từ bạn nghe thấy — luyện các cặp âm hay nhầm nhất!' : 'Послушай слово и отличи похожие звуки — главные ловушки произношения!'}</p>
          </div>
        </div>

        <div class="segmented">
          <button class="seg-btn" data-sp-tab="stories">${icon('book', 14)} ${lang === 'vi' ? 'Truyện tương tác (3)' : 'Истории (3)'}</button>
          <button class="seg-btn active" data-sp-tab="phonetics">${icon('volume', 14)} ${lang === 'vi' ? 'Luyện phát âm (IPA)' : 'Фонетика (звуки)'}</button>
        </div>

        <div class="card phonetics-stage">
          <div class="card-head">
            <span class="tag-sm">${pairIdx + 1} / ${PHONETICS_PAIRS.length}</span>
            <span class="pill-soft">${icon('bolt', 13)} ${phScore}</span>
          </div>

          <div class="ph-listen-row">
            <button class="btn btn-primary btn-lg" id="ph-play">${icon('volume', 18)} ${lang === 'vi' ? 'Nghe từ' : 'Прослушать слово'}</button>
            <button class="btn btn-outline" id="ph-play-slow">${icon('slow', 17)} ${lang === 'vi' ? 'Chậm' : 'Медленно'}</button>
          </div>

          <div class="ph-options">
            ${['a', 'b'].map((side) => {
              const w = side === 'a' ? pair.a : pair.b;
              const ipa = side === 'a' ? pair.ipaA : pair.ipaB;
              const tr = side === 'a' ? (lang === 'vi' ? pair.viA : pair.ruA) : (lang === 'vi' ? pair.viB : pair.ruB);
              let cls = '';
              if (phResult) {
                if (side === targetSide) cls = 'choice-correct';
                else if (side === phResult.picked && !phResult.ok) cls = 'choice-wrong';
              }
              return `
                <button class="card ph-opt-card ${cls}" data-ph-pick="${side}" ${phResult ? 'disabled' : ''}>
                  <div class="ph-word">${w}</div>
                  <div class="wod-ipa">${ipa}</div>
                  <div class="muted-sm">${tr}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="native-tip-box">${pick(pair.tip, lang)}</div>

          ${phResult ? `
            <button class="btn btn-primary btn-block" id="ph-next">${lang === 'vi' ? 'Cặp âm tiếp theo →' : 'Следующая пара →'}</button>
          ` : ''}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-sp-tab]').forEach((b) => {
      b.addEventListener('click', () => { playClick(); subTab = b.dataset.spTab; draw(); });
    });
    container.querySelector('#ph-play').addEventListener('click', () => speakEnglish(targetWord, 0.92));
    container.querySelector('#ph-play-slow').addEventListener('click', () => speakEnglish(targetWord, 0.65));

    container.querySelectorAll('[data-ph-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        const picked = b.dataset.phPick;
        const ok = picked === targetSide;
        phResult = { picked, ok };
        if (ok) {
          phScore += 1;
          playCorrect();
          onEarnXp?.(5);
        } else {
          playWrong();
        }
        draw();
      });
    });

    container.querySelector('#ph-next')?.addEventListener('click', () => {
      playClick();
      pairIdx = (pairIdx + 1) % PHONETICS_PAIRS.length;
      targetSide = Math.random() < 0.5 ? 'a' : 'b';
      phResult = null;
      draw();
      setTimeout(() => speakEnglish(targetSide === 'a' ? PHONETICS_PAIRS[pairIdx].a : PHONETICS_PAIRS[pairIdx].b, 0.92), 200);
    });
  }

  draw();
}
