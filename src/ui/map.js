import { UNITS, PLAYLIST_URLS, VI_ELIGHT_URL } from '../data/lessons.js';
import { getRank } from '../engine/state.js';
import { t, pick } from '../i18n/translations.js';
import { icon, lessonIcon, flagIcon, avatarBadge } from './icons.js';
import { renderMascot } from './mascot.js';

export function renderMapView(container, { root, profile, lessons, srsSummary, onStartLesson, onOpenReview, onSwitchProfile }) {
  const lang = profile.lang || 'ru';
  const { current: rank } = getRank(profile.xp, lang);
  const dailyPct = Math.min(100, Math.round((profile.todayXp / profile.dailyGoal) * 100));
  const completedIds = Object.keys(profile.completedLessons);

  const inProg = profile.inProgressLesson
    ? lessons.find((l) => l.id === profile.inProgressLesson.lessonId)
    : null;
  const nextLesson = inProg || lessons.find((l) => !profile.completedLessons[l.id]) || lessons[lessons.length - 1];
  const allProfiles = Object.values(root.profiles);
  const coupleXp = allProfiles.reduce((sum, p) => sum + (p.xp || 0), 0);

  const heroBtnLabel = inProg
    ? `${t(lang, 'resumeStep')} ${inProg.number}`
    : completedIds.length === 0
      ? t(lang, 'startLesson1')
      : `${t(lang, 'continueLesson')} ${nextLesson.number})`;

  const html = `
    <div class="map-layout">
      <div class="map-main">
        <!-- Hero Banner -->
        <section class="hero-card">
          <div class="hero-mascot">
            ${renderMascot(dailyPct >= 100 ? 'excited' : 'idle', 72)}
          </div>
          <div class="hero-body">
            <div class="hero-kicker">
              ${icon(rank.icon, 14)}
              <span>${profile.name} • ${rank.title} • A0–A2</span>
            </div>
            <h1 class="hero-title">${dailyPct >= 100 ? t(lang, 'goalDone') : `${t(lang, 'nextStep')} ${nextLesson.number}`}</h1>
            <p class="hero-sub">${pick(nextLesson.title, lang)} — ${pick(nextLesson.subtitle, lang)}</p>
            <div class="hero-actions">
              <button class="btn btn-primary" id="btn-continue-lesson">
                ${icon('play', 16)}
                <span>${heroBtnLabel}</span>
              </button>
              ${srsSummary.dueCount > 0 ? `
                <button class="btn btn-secondary" id="btn-hero-review">
                  ${icon('brain', 16)}
                  <span>${t(lang, 'reviewBtn')} (${srsSummary.dueCount})</span>
                </button>
              ` : ''}
            </div>
          </div>
        </section>

        <!-- Units & S-Curve Path -->
        ${renderUnitsHtml(lessons, profile, lang)}
      </div>

      <!-- Right Info Rail (Desktop) -->
      <aside class="map-rail">
        <!-- Couple Duo Card -->
        <div class="card rail-card">
          <div class="card-head">
            <div class="card-head-title">
              <span class="icon-badge">${icon('users', 17)}</span>
              <h3>${t(lang, 'coupleBannerTitle')}</h3>
            </div>
            <span class="pill-soft">${icon('bolt', 13)} ${coupleXp} XP</span>
          </div>
          <div class="duo-list">
            ${allProfiles.map((p) => {
              const isMe = p.id === profile.id;
              return `
                <button class="duo-chip ${isMe ? 'duo-active' : ''}" data-map-card="${isMe ? 'me' : 'partner'}">
                  ${avatarBadge(p, 36)}
                  <div class="duo-info">
                    <div class="duo-name">
                      <span>${p.name}</span>
                      ${flagIcon(p.lang, 17)}
                    </div>
                    <div class="duo-meta">
                      <span class="duo-stat">${icon('flame', 13)} ${p.streak}</span>
                      <span class="duo-stat">${icon('bolt', 13)} ${p.xp} XP</span>
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Daily Goal Card -->
        <div class="card rail-card">
          <div class="card-head">
            <div class="card-head-title">
              <span class="icon-badge icon-badge-amber">${icon('target', 17)}</span>
              <h3>${t(lang, 'dailyGoalTitle')}</h3>
            </div>
            <span class="pill-soft">${profile.todayXp} / ${profile.dailyGoal} XP</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${dailyPct}%"></div>
          </div>
          <p class="muted-sm">${dailyPct >= 100 ? t(lang, 'dailyGoalDoneMsg') : t(lang, 'dailyGoalLeftMsg', Math.max(0, profile.dailyGoal - profile.todayXp))}</p>
        </div>

        <!-- SRS Memory Card -->
        <div class="card rail-card">
          <div class="card-head">
            <div class="card-head-title">
              <span class="icon-badge icon-badge-green">${icon('brain', 17)}</span>
              <h3>${t(lang, 'srsCardTitle')}</h3>
            </div>
            <span class="pill-soft">${srsSummary.mastered} / ${srsSummary.total}</span>
          </div>
          <p class="muted-sm">
            ${srsSummary.dueCount > 0 ? t(lang, 'srsDueMsg', srsSummary.dueCount) : t(lang, 'srsEmptyMsg')}
          </p>
          <button class="btn btn-outline btn-block" id="btn-rail-review">
            ${srsSummary.dueCount > 0 ? t(lang, 'srsRepeatNow', srsSummary.dueCount) : t(lang, 'srsOpenCenter')}
          </button>
        </div>

        <!-- Video Sources Card -->
        <div class="card rail-card">
          <div class="card-head">
            <div class="card-head-title">
              <span class="icon-badge icon-badge-blue">${icon('book', 17)}</span>
              <h3>${t(lang, 'sourcesTitle')}</h3>
            </div>
            ${flagIcon(lang, 20)}
          </div>
          <p class="muted-sm">${t(lang, 'sourcesDesc')}</p>
          <div class="rail-links">
            <a href="${PLAYLIST_URLS[lang] || PLAYLIST_URLS.ru}" target="_blank" rel="noopener noreferrer" class="rail-link-btn">
              <span class="rail-link-left">${icon('play', 15)} <span>${t(lang, 'openPlaylist')}</span></span>
              ${icon('external', 14)}
            </a>
            ${lang === 'vi' ? `
              <a href="${VI_ELIGHT_URL}" target="_blank" rel="noopener noreferrer" class="rail-link-btn">
                <span class="rail-link-left">${icon('play', 15)} <span>${t(lang, 'openElight')}</span></span>
                ${icon('external', 14)}
              </a>
            ` : ''}
          </div>
        </div>
      </aside>
    </div>
  `;

  container.innerHTML = html;

  container.querySelector('#btn-continue-lesson')?.addEventListener('click', () => onStartLesson(nextLesson));
  container.querySelector('#btn-hero-review')?.addEventListener('click', onOpenReview);
  container.querySelector('#btn-rail-review')?.addEventListener('click', onOpenReview);

  container.querySelectorAll('[data-map-card]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchProfile(btn.dataset.mapCard));
  });

  container.querySelectorAll('.path-node-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lesson = lessons.find((l) => l.id === btn.dataset.lessonId);
      if (lesson) onStartLesson(lesson);
    });
  });
}

function renderUnitsHtml(lessons, profile, lang) {
  const customLessons = lessons.filter((l) => l.unit === 'custom');
  const allUnits = [...UNITS];
  if (customLessons.length > 0) {
    allUnits.push({
      id: 'custom',
      number: 5,
      title: { ru: 'Импортированные уроки', vi: 'Bài học đã nhập' },
      subtitle: { ru: 'Загружены из JSON / YouTube-скрипта', vi: 'Được nhập từ JSON / YouTube' },
      color: '#10B981'
    });
  }

  const unitIcons = ['target', 'bolt', 'crown', 'plane', 'download'];
  const firstUncompletedIdx = lessons.findIndex((l) => !profile.completedLessons[l.id]);
  const activeId = firstUncompletedIdx >= 0 ? lessons[firstUncompletedIdx].id : lessons[lessons.length - 1]?.id;

  return allUnits.map((unit, uIdx) => {
    const unitLessons = lessons.filter((l) => l.unit === unit.id);
    if (!unitLessons.length) return '';
    const unitDone = unitLessons.filter((l) => profile.completedLessons[l.id]).length;
    const offsets = [0, 52, 78, 44, -22, -64, -38, 12];

    const nodesHtml = unitLessons.map((lesson, idx) => {
      const done = profile.completedLessons[lesson.id];
      const isCurrent = lesson.id === activeId;
      const offsetX = offsets[idx % offsets.length];
      const stars = done ? done.stars : 0;
      const statusClass = done ? 'node-done' : isCurrent ? 'node-current' : 'node-open';

      return `
        <div class="path-row" style="--offset-x: ${offsetX}px">
          <div class="path-node-wrap">
            ${isCurrent ? `<div class="current-pill">${t(lang, 'startPill')}</div>` : ''}
            <button
              class="path-node-btn ${statusClass} ${lesson.isBoss ? 'node-boss' : ''}"
              data-lesson-id="${lesson.id}"
              style="--unit-color: ${unit.color}"
              aria-label="${pick(lesson.title, lang)}"
            >
              <span class="node-icon">${lessonIcon(lesson.number, lesson.isBoss)}</span>
              <span class="node-num">${lesson.isBoss ? t(lang, 'boss') : `${t(lang, 'lessonWord')} ${lesson.number}`}</span>
            </button>
            <div class="node-stars">
              ${[1, 2, 3].map((n) => `<span class="${n <= stars ? 'star-on' : 'star-off'}">${icon('star', 14)}</span>`).join('')}
            </div>
            <div class="node-caption">
              <div class="node-title">${pick(lesson.title, lang)}</div>
              <div class="node-sub">${pick(lesson.subtitle, lang)}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <section class="unit-section">
        <div class="unit-banner" style="--unit-color: ${unit.color}">
          <div>
            <div class="unit-kicker">${icon(unitIcons[uIdx] || 'sparkles', 14)} ${t(lang, 'unitLabel')} ${unit.number} • ${unitDone}/${unitLessons.length} ${t(lang, 'passed')}</div>
            <h2 class="unit-title">${pick(unit.title, lang)}</h2>
            <p class="unit-sub">${pick(unit.subtitle, lang)}</p>
          </div>
          <div class="unit-progress-ring">${Math.round((unitDone / unitLessons.length) * 100)}%</div>
        </div>
        <div class="path-track">${nodesHtml}</div>
      </section>
    `;
  }).join('');
}
