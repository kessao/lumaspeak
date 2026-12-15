import { getDueCards, getAllCards } from '../engine/srs.js';
import { speakEnglish } from '../engine/audio.js';
import { t, pick } from '../i18n/translations.js';
import { icon } from './icons.js';
import { renderMascot } from './mascot.js';

export function renderReviewView(container, { profile, lessons, srsSummary, onStartCustomSession }) {
  const lang = profile.lang || 'ru';
  const dueCards = getDueCards(profile, lessons, 15);
  const allCards = getAllCards(lessons);
  const weakCards = allCards.filter((c) => profile.srs[c.id] && profile.srs[c.id].wrongCount > 0 && profile.srs[c.id].level <= 1).slice(0, 12);

  container.innerHTML = `
    <div class="page-narrow">
      <div class="page-header">
        <div>
          <h1><span class="icon-badge icon-badge-green">${icon('brain', 20)}</span> ${t(lang, 'reviewTitle')}</h1>
          <p class="muted">${t(lang, 'reviewSub')}</p>
        </div>
      </div>

      <div class="stats-grid-4">
        <div class="metric-card">
          <div class="metric-val text-orange">${srsSummary.dueCount}</div>
          <div class="metric-lbl">${t(lang, 'metricDue')}</div>
        </div>
        <div class="metric-card">
          <div class="metric-val text-green">${srsSummary.mastered}</div>
          <div class="metric-lbl">${t(lang, 'metricMastered')}</div>
        </div>
        <div class="metric-card">
          <div class="metric-val">${srsSummary.learned}</div>
          <div class="metric-lbl">${t(lang, 'metricLearned')}</div>
        </div>
        <div class="metric-card">
          <div class="metric-val text-red">${srsSummary.weakCount}</div>
          <div class="metric-lbl">${t(lang, 'metricWeak')}</div>
        </div>
      </div>

      <div class="card review-hero">
        <div class="review-hero-left">
          ${renderMascot(dueCards.length > 0 ? 'thinking' : 'happy', 68)}
          <div>
            <h2>${dueCards.length > 0 ? t(lang, 'reviewReadyTitle', dueCards.length) : t(lang, 'reviewEmptyTitle')}</h2>
            <p class="muted-sm">${dueCards.length > 0 ? t(lang, 'reviewReadyDesc') : t(lang, 'reviewEmptyDesc')}</p>
          </div>
        </div>
        <div class="review-hero-actions">
          ${dueCards.length > 0 ? `
            <button class="btn btn-primary" id="btn-start-srs">${icon('brain', 16)} <span>${t(lang, 'btnTrainSrs', dueCards.length)}</span></button>
          ` : ''}
          <button class="btn btn-secondary" id="btn-start-sprint">${icon('bolt', 16)} <span>${t(lang, 'btnBlitz')}</span></button>
          <button class="btn btn-outline" id="btn-start-shadowing">${icon('mic', 16)} <span>${t(lang, 'btnShadowing')}</span></button>
        </div>
      </div>

      ${weakCards.length > 0 ? `
        <section class="section-block">
          <h3>${icon('target', 18)} ${t(lang, 'weakTitle')}</h3>
          <div class="phrase-list">
            ${weakCards.map((c) => `
              <div class="phrase-row">
                <div>
                  <div class="phrase-en">${c.en}</div>
                  <div class="phrase-ru"><span>${pick(c, lang)}</span> <span class="tag-sm">${t(lang, 'lessonWord')} ${c.lessonNumber}</span></div>
                </div>
                <button class="icon-btn speak-btn" data-text="${encodeURIComponent(c.en)}" data-audio="${c.audioUrl || c.id}">${icon('volume', 16)}</button>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}
    </div>
  `;

  container.querySelector('#btn-start-srs')?.addEventListener('click', () => {
    onStartCustomSession({
      id: 'srs-review',
      number: 'SRS',
      title: { ru: 'Интервальное повторение', vi: 'Ôn tập ngắt quãng SRS' },
      isBoss: false,
      isReview: true,
      xpReward: 40,
      exercises: dueCards.map((c) => ({ ...c, type: c.type === 'choice' ? 'typing' : c.type }))
    });
  });

  container.querySelector('#btn-start-sprint')?.addEventListener('click', () => {
    const pool = allCards.filter((c) => profile.srs[c.id]);
    const source = pool.length >= 6 ? pool : allCards.slice(0, 45);
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, 10);
    onStartCustomSession({
      id: 'blitz-sprint',
      number: '10',
      title: { ru: 'Блиц-автоматизм', vi: 'Phản xạ nhanh' },
      isBoss: false,
      isReview: true,
      xpReward: 50,
      exercises: shuffled.map((c, idx) => ({
        ...c,
        type: idx % 3 === 0 ? 'listen' : 'typing'
      }))
    });
  });

  container.querySelector('#btn-start-shadowing')?.addEventListener('click', () => {
    const pool = allCards.filter((c) => profile.srs[c.id]);
    const source = pool.length >= 5 ? pool : allCards.slice(0, 40);
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, 8);
    onStartCustomSession({
      id: 'shadowing-drill',
      number: 'S',
      title: { ru: 'Тренажёр речи Shadowing', vi: 'Luyện nói đuổi Shadowing' },
      isBoss: false,
      isReview: true,
      xpReward: 55,
      exercises: shuffled.map((c) => ({
        ...c,
        type: 'listen',
        isShadowing: true
      }))
    });
  });

  container.querySelectorAll('.speak-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakEnglish(decodeURIComponent(btn.dataset.text), 0.95, btn.dataset.audio || null);
    });
  });
}
