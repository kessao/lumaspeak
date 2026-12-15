import { WORDS_OF_DAY, DUO_LESSONS } from '../data/duo_lessons.js';
import { getDailyQuests } from '../data/extras.js';
import { getRank } from '../engine/state.js';
import { getPartnerStatus } from '../engine/presence.js';
import { speakEnglish, playClick } from '../engine/audio.js';
import { t, pick } from '../i18n/translations.js';
import { icon, flagIcon, avatarBadge } from './icons.js';
import { renderMascot } from './mascot.js';

let wodOffset = 0;

function getLast7Days() {
  const days = [];
  const labelsRu = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const labelsVi = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    days.push({ key, ru: labelsRu[d.getDay()], vi: labelsVi[d.getDay()], isToday: i === 0 });
  }
  return days;
}

export function renderHomeView(container, {
  root,
  profile,
  lessons,
  srsSummary,
  onStartLesson,
  onNavigate,
  onStartWarmup,
  onStartBlitz60,
  onSaveVocab,
  onClaimQuests,
  onSendNudge,
  onOpenGate,
  onSwitchProfile,
  onViewPartner
}) {
  const lang = profile.lang || 'ru';
  const { current: rank } = getRank(profile.xp, lang);
  const dailyPct = Math.min(100, Math.round((profile.todayXp / profile.dailyGoal) * 100));
  const completedCount = Object.keys(profile.completedLessons || {}).length;
  const coursePct = Math.round((completedCount / lessons.length) * 100);

  const inProg = profile.inProgressLesson
    ? lessons.find((l) => l.id === profile.inProgressLesson.lessonId)
    : null;
  const nextLesson = inProg || lessons.find((l) => !profile.completedLessons[l.id]) || lessons[lessons.length - 1];

  const allProfiles = Object.values(root.profiles);
  const partner = allProfiles.find((p) => p.id !== profile.id);
  const partnerStatus = partner ? getPartnerStatus(partner.id) : { online: false, typing: false };
  const coupleXp = allProfiles.reduce((s, p) => s + (p.xp || 0), 0);
  const duoCompleted = DUO_LESSONS.filter((d) => root.duoProgress?.[d.id]?.completed).length;

  const baseIdx = Math.floor(Date.now() / 86400000) % WORDS_OF_DAY.length;
  const wod = WORDS_OF_DAY[(baseIdx + wodOffset) % WORDS_OF_DAY.length];
  const isWodSaved = (profile.savedVocab || []).some((v) => v.en === wod.example || v.en === wod.word);

  const days = getLast7Days();
  const activeSet = new Set(profile.activityDays || []);
  const quests = getDailyQuests(profile);
  const allQuestsDone = quests.every((q) => q.done);
  const todayKey = days[days.length - 1].key;
  const questsClaimed = profile.questClaimedDate === todayKey;

  const greeting = lang === 'vi'
    ? `Chào mừng trở lại, ${profile.name}!`
    : `С возвращением, ${profile.name}!`;

  container.innerHTML = `
    <div class="home-shell">
      <!-- Flagship Welcome Hero -->
      <section class="hero-card hero-flagship">
        <div class="hero-mascot">
          ${renderMascot(dailyPct >= 100 ? 'excited' : 'idle', 76)}
        </div>
        <div class="hero-body">
          <div class="hero-kicker">
            ${icon(rank.icon, 14)}
            <span>${rank.title} • ${completedCount}/${lessons.length} ${lang === 'vi' ? 'bài đã xong' : 'уроков пройдено'} (${coursePct}%)</span>
          </div>
          <h1 class="hero-title">${greeting}</h1>
          <p class="hero-sub">
            ${inProg
              ? `${t(lang, 'resumeStep')} ${inProg.number}: ${pick(inProg.title, lang)}`
              : `${t(lang, 'nextStep')} ${nextLesson.number}: ${pick(nextLesson.title, lang)}`}
          </p>
          <div class="hero-actions">
            <button class="btn btn-primary" id="home-btn-continue">
              ${icon('play', 16)}
              <span>${inProg ? `${t(lang, 'resumeStep')} ${inProg.number}` : `${t(lang, 'continueLesson')} ${nextLesson.number})`}</span>
            </button>
            <button class="btn btn-secondary" id="home-btn-blitz60">
              ${icon('timer', 16)}
              <span>${lang === 'vi' ? 'Đua tốc độ 60s' : 'Спринт 60 сек'}</span>
            </button>
            <button class="btn btn-secondary" id="home-btn-warmup">
              ${icon('bolt', 16)}
              <span>${t(lang, 'warmupBtn')}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Mobile & Quick Feature Strip -->
      <div class="quick-strip-4">
        <button class="qs-pill" data-qs-go="stories">${icon('sparkles', 15)} <span>${lang === 'vi' ? 'Truyện & Phát âm' : 'Истории и Звуки'}</span></button>
        <button class="qs-pill" data-qs-go="review">${icon('brain', 15)} <span>${lang === 'vi' ? `Ôn SRS${srsSummary.dueCount ? ` (${srsSummary.dueCount})` : ''}` : `Повтор SRS${srsSummary.dueCount ? ` (${srsSummary.dueCount})` : ''}`}</span></button>
        <button class="qs-pill" data-qs-go="dictionary">${icon('book', 15)} <span>${lang === 'vi' ? 'Bảng thì & BQT' : 'Времена и Глаголы'}</span></button>
        <button class="qs-pill" data-qs-go="duo">${icon('users', 15)} <span>${lang === 'vi' ? 'Bài học đôi' : 'Уроки вдвоём'}</span></button>
      </div>

      <!-- Bento Grid -->
      <div class="bento-grid">
        <!-- 1. Word of the Day (TWO separate speak buttons + cycle + save!) -->
        <div class="card bento-card wod-card">
          <div class="card-head">
            <div class="card-head-title">
              <span class="icon-badge icon-badge-blue">${icon('sparkles', 17)}</span>
              <h3>${lang === 'vi' ? 'Từ vựng hôm nay' : 'Слово дня'}</h3>
            </div>
            <div class="wod-head-actions">
              <span class="tag-sm">Oxford 3000</span>
              <button class="icon-btn icon-btn-sm" id="btn-wod-next" title="${lang === 'vi' ? 'Từ khác' : 'Другое слово'}">${icon('refresh', 14)}</button>
            </div>
          </div>

          <div class="wod-word-row">
            <div>
              <div class="wod-word">${wod.word} <span class="wod-pos">${wod.pos}</span></div>
              <div class="wod-ipa">${wod.ipa}</div>
            </div>
            <div class="wod-btn-group">
              <button class="icon-btn ${isWodSaved ? 'btn-saved-active' : ''}" id="btn-wod-save" title="${lang === 'vi' ? 'Lưu vào sổ tay' : 'Сохранить в словарь'}">${icon('bookmark', 16)}</button>
              <button class="icon-btn" id="btn-wod-speak-word" title="${lang === 'vi' ? 'Nghe từ vựng' : 'Озвучить слово'}">${icon('volume', 17)}</button>
            </div>
          </div>

          <div class="wod-meaning">${lang === 'vi' ? wod.vi : wod.ru}</div>

          <div class="wod-example wod-example-flex">
            <div class="wod-example-text">
              <div class="ex-en">${wod.example}</div>
              <div class="muted-sm">${lang === 'vi' ? wod.exVi : wod.exRu}</div>
            </div>
            <button class="icon-btn" id="btn-wod-speak-example" title="${lang === 'vi' ? 'Nghe câu ví dụ' : 'Озвучить пример'}">${icon('volume', 16)}</button>
          </div>
        </div>

        <!-- 2. Couple Together Card with Live Online Status & Nudge -->
        <div class="card bento-card">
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
              const st = isMe ? { online: true, typing: false } : getPartnerStatus(p.id);
              return `
                <button class="duo-chip ${isMe ? 'duo-active' : ''}" data-partner-card="${isMe ? 'me' : 'partner'}">
                  ${avatarBadge(p, 40, { showOnline: true, online: st.online })}
                  <div class="duo-info">
                    <div class="duo-name">
                      <span>${p.name}</span>
                      ${flagIcon(p.lang, 16)}
                      <span class="presence-tag ${st.online ? 'tag-on' : 'tag-off'}">
                        ${st.typing
                          ? (lang === 'vi' ? 'đang nhập...' : 'печатает...')
                          : st.online
                            ? (lang === 'vi' ? 'Trực tuyến' : 'В сети')
                            : (lang === 'vi' ? 'Ngoại tuyến' : 'Не в сети')}
                      </span>
                    </div>
                    <div class="duo-meta">
                      <span class="duo-stat">${icon('flame', 12)} ${p.streak}</span>
                      <span class="duo-stat">${icon('bolt', 12)} ${p.xp} XP</span>
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
          <div class="bento-mini-actions">
            <button class="btn btn-outline btn-sm" id="home-go-duo">${icon('users', 14)} ${lang === 'vi' ? `Học đôi (${duoCompleted}/${DUO_LESSONS.length})` : `Вместе (${duoCompleted}/${DUO_LESSONS.length})`}</button>
            <button class="btn btn-outline btn-sm" id="home-btn-nudge">${icon('heart', 14)} ${lang === 'vi' ? `Cổ vũ ${partner?.name || ''}` : `Подбодрить ${partner?.name || ''}`}</button>
          </div>
        </div>

        <!-- 3. Daily Quests Card (+50 XP Chest) -->
        <div class="card bento-card">
          <div class="card-head">
            <div class="card-head-title">
              <span class="icon-badge icon-badge-amber">${icon('gift', 17)}</span>
              <h3>${lang === 'vi' ? 'Nhiệm vụ hàng ngày' : 'Ежедневные квесты'}</h3>
            </div>
            <span class="pill-soft">+50 XP</span>
          </div>
          <div class="quests-list">
            ${quests.map((q) => {
              const pct = Math.min(100, Math.round((q.current / q.target) * 100));
              return `
                <div class="quest-row">
                  <div class="quest-top">
                    <span class="quest-title ${q.done ? 'quest-done' : ''}">${pick(q.title, lang)}</span>
                    <span class="quest-num">${q.current}/${q.target}</span>
                  </div>
                  <div class="progress-track progress-sm">
                    <div class="progress-fill ${q.done ? 'fill-green' : ''}" style="width:${pct}%"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <button class="btn ${allQuestsDone && !questsClaimed ? 'btn-primary' : 'btn-outline'} btn-sm btn-block" id="btn-claim-quests" ${!allQuestsDone || questsClaimed ? 'disabled' : ''}>
            ${icon('gift', 15)}
            <span>${questsClaimed ? (lang === 'vi' ? 'Đã nhận thưởng hôm nay' : 'Награда получена!') : (lang === 'vi' ? 'Nhận thưởng +50 XP' : 'Забрать награду +50 XP')}</span>
          </button>
        </div>

        <!-- 4. Daily Goal, 7-Day Streak & Quick Modules -->
        <div class="card bento-card">
          <div class="card-head">
            <div class="card-head-title">
              <span class="icon-badge icon-badge-green">${icon('flame', 17)}</span>
              <h3>${t(lang, 'dailyGoalTitle')}</h3>
            </div>
            <span class="pill-soft">${profile.todayXp} / ${profile.dailyGoal} XP</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${dailyPct}%"></div>
          </div>
          <div class="week-strip">
            ${days.map((d) => {
              const hit = activeSet.has(d.key);
              return `
                <div class="day-col ${d.isToday ? 'day-today' : ''}">
                  <div class="day-dot ${hit ? 'day-hit' : ''}">${hit ? icon('check', 13) : ''}</div>
                  <span>${lang === 'vi' ? d.vi : d.ru}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="bento-mini-actions" style="margin-top:4px">
            <button class="btn btn-outline btn-sm" id="home-go-chat">${icon('chat', 14)} ${lang === 'vi' ? 'Chat dịch tự động' : 'Чат-переводчик'}</button>
            <button class="btn btn-outline btn-sm" id="home-go-dict">${icon('book', 14)} ${lang === 'vi' ? 'Động từ & Thì' : 'Глаголы и Времена'}</button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#home-btn-continue')?.addEventListener('click', () => onStartLesson(nextLesson));
  container.querySelector('#home-btn-blitz60')?.addEventListener('click', onStartBlitz60);
  container.querySelector('#home-btn-warmup')?.addEventListener('click', onStartWarmup);
  container.querySelector('#home-go-duo')?.addEventListener('click', () => onNavigate('duo'));
  container.querySelector('#home-go-chat')?.addEventListener('click', () => onNavigate('chat'));
  container.querySelector('#home-go-dict')?.addEventListener('click', () => onNavigate('dictionary'));
  container.querySelector('#home-btn-nudge')?.addEventListener('click', () => onSendNudge(partner));
  container.querySelector('#btn-claim-quests')?.addEventListener('click', onClaimQuests);

  // Two SEPARATE speak buttons for Word of the Day!
  container.querySelector('#btn-wod-speak-word')?.addEventListener('click', () => {
    speakEnglish(wod.word, profile.ttsRate || 0.92);
  });
  container.querySelector('#btn-wod-speak-example')?.addEventListener('click', () => {
    speakEnglish(wod.example, profile.ttsRate || 0.92);
  });
  container.querySelector('#btn-wod-next')?.addEventListener('click', () => {
    playClick();
    wodOffset = (wodOffset + 1) % WORDS_OF_DAY.length;
    renderHomeView(container, arguments[1]);
  });
  container.querySelector('#btn-wod-save')?.addEventListener('click', () => {
    onSaveVocab({ en: wod.example, ru: wod.exRu, vi: wod.exVi, note: `${wod.word} — ${lang === 'vi' ? wod.vi : wod.ru}` });
  });

  container.querySelectorAll('[data-qs-go]').forEach((btn) => {
    btn.addEventListener('click', () => onNavigate(btn.dataset.qsGo));
  });

  container.querySelectorAll('[data-partner-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.partnerCard === 'partner') onViewPartner?.(partner);
      else onNavigate('profile');
    });
  });
}
