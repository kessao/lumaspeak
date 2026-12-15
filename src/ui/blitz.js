// 60-Second Speed Fluency Blitz Mini-Game
import { getAllCards } from '../engine/srs.js';
import { playCorrect, playWrong, playVictory, speakEnglish } from '../engine/audio.js';
import { pick } from '../i18n/translations.js';
import { icon } from './icons.js';
import { renderMascot } from './mascot.js';

export function startBlitz60(overlay, { lessons, profile, onFinish, onClose }) {
  const lang = profile.lang || 'ru';
  overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  const pool = getAllCards(lessons).filter((c) => c.en && (c.ru || c.vi));
  let timeLeft = 60;
  let score = 0;
  let combo = 0;
  let answered = 0;
  let current = null;
  let options = [];
  let timer = null;

  function pickNext() {
    const idx = Math.floor(Math.random() * pool.length);
    current = pool[idx];
    const distractors = [];
    while (distractors.length < 3) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (cand.en !== current.en && !distractors.includes(cand.en)) {
        distractors.push(cand.en);
      }
    }
    options = [current.en, ...distractors].sort(() => Math.random() - 0.5);
  }

  function stop() {
    clearInterval(timer);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
    document.body.style.overflow = '';
  }

  function finish() {
    clearInterval(timer);
    playVictory();
    const xpEarned = Math.max(10, score * 4);
    const isNewRecord = score > (profile.bestBlitzScore || 0);
    onFinish({ score, xpEarned, isNewRecord });

    overlay.innerHTML = `
      <div class="arena-shell arena-center">
        <div class="complete-card">
          ${renderMascot('excited', 88)}
          <span class="tag-sm">${isNewRecord ? (lang === 'vi' ? 'KỶ LỤC MỚI!' : 'НОВЫЙ РЕКОРД!') : '60s BLITZ'}</span>
          <h1>${lang === 'vi' ? 'Hết giờ!' : 'Время вышло!'}</h1>
          <div class="complete-stats">
            <div class="c-stat">
              <div class="c-val text-orange">${score}</div>
              <div class="c-lbl">${lang === 'vi' ? 'Điểm' : 'Очки'}</div>
            </div>
            <div class="c-stat">
              <div class="c-val text-green">+${xpEarned}</div>
              <div class="c-lbl">XP</div>
            </div>
            <div class="c-stat">
              <div class="c-val">${Math.max(score, profile.bestBlitzScore || 0)}</div>
              <div class="c-lbl">${lang === 'vi' ? 'Kỷ lục' : 'Рекорд'}</div>
            </div>
          </div>
          <div class="complete-actions">
            <button class="btn btn-primary btn-block" id="blitz-again">${icon('refresh', 16)} ${lang === 'vi' ? 'Chơi lại' : 'Ещё раз'}</button>
            <button class="btn btn-outline btn-block" id="blitz-exit">${lang === 'vi' ? 'Quay lại' : 'На главную'}</button>
          </div>
        </div>
      </div>
    `;
    overlay.querySelector('#blitz-again').addEventListener('click', () => {
      stop();
      startBlitz60(overlay, { lessons, profile, onFinish, onClose });
    });
    overlay.querySelector('#blitz-exit').addEventListener('click', () => { stop(); onClose(); });
  }

  function draw() {
    const pct = Math.round((timeLeft / 60) * 100);
    overlay.innerHTML = `
      <div class="arena-shell">
        <header class="arena-header">
          <button class="icon-btn" id="blitz-close">${icon('x', 18)}</button>
          <div class="arena-progress-wrap">
            <div class="progress-track progress-lg">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="arena-meta">
            <span class="pill-soft">${icon('timer', 14)} ${timeLeft}s</span>
            <span class="combo-badge">${icon('bolt', 14)} ${score}</span>
          </div>
        </header>

        <div class="arena-body" style="justify-content:center">
          <div class="exercise-kicker">${lang === 'vi' ? 'Đua tốc độ 60 giây — chọn nhanh bản dịch đúng!' : 'Спринт 60 секунд — выбери точный перевод!'}</div>
          <div class="speech-bubble" style="text-align:center;padding:24px">
            <div class="prompt-text">${pick(current, lang)}</div>
          </div>
          <div class="choice-list">
            ${options.map((opt, i) => `
              <button class="choice-card" data-blitz-opt="${encodeURIComponent(opt)}">
                <span class="choice-num">${i + 1}</span>
                <span class="choice-text">${opt}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    overlay.querySelector('#blitz-close').addEventListener('click', () => { stop(); onClose(); });
    overlay.querySelectorAll('[data-blitz-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = decodeURIComponent(btn.dataset.blitzOpt);
        answered += 1;
        if (picked === current.en) {
          combo += 1;
          score += combo >= 4 ? 2 : 1;
          playCorrect();
          if (profile.autoSpeak) speakEnglish(current.en, 1.05);
        } else {
          combo = 0;
          timeLeft = Math.max(1, timeLeft - 2);
          playWrong();
        }
        pickNext();
        draw();
      });
    });
  }

  pickNext();
  draw();
  timer = setInterval(() => {
    timeLeft -= 1;
    if (timeLeft <= 0) {
      finish();
    } else {
      const pill = overlay.querySelector('.arena-meta .pill-soft');
      const bar = overlay.querySelector('.arena-progress-wrap .progress-fill');
      if (pill) pill.innerHTML = `${icon('timer', 14)} ${timeLeft}s`;
      if (bar) bar.style.width = `${Math.round((timeLeft / 60) * 100)}%`;
    }
  }, 1000);
}
