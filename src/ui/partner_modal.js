import { ACHIEVEMENTS, getRank } from '../engine/state.js';
import { getPartnerStatus } from '../engine/presence.js';
import { t, pick } from '../i18n/translations.js';
import { icon, flagIcon, avatarBadge } from './icons.js';

export function openPartnerProfileModal(overlay, { partner, lessons, lang, onOpenChat, onNudge }) {
  if (!partner) return;
  overlay.classList.remove('hidden');

  const st = getPartnerStatus(partner.id);
  const { current: rank, next: nextRank } = getRank(partner.xp || 0, lang);
  const completedCount = Object.keys(partner.completedLessons || {}).length;
  const accuracy = partner.totalAnswered > 0
    ? Math.round((partner.totalCorrect / partner.totalAnswered) * 100)
    : 0;
  const rankPct = nextRank
    ? Math.min(100, Math.round((((partner.xp || 0) - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100))
    : 100;
  const unlocked = ACHIEVEMENTS.filter((a) => (partner.unlockedAchievements || []).includes(a.id));

  function close() {
    window.removeEventListener('keydown', onKey);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }

  function onKey(e) {
    if (e.key === 'Escape') close();
  }
  window.addEventListener('keydown', onKey);

  overlay.innerHTML = `
    <div class="palette-backdrop partner-modal-bg" id="partner-modal-bg">
      <div class="card partner-modal-card">
        <div class="pm-top-bar">
          <span class="tag-sm">${lang === 'vi' ? 'Hồ sơ đối tác' : 'Профиль партнёра'}</span>
          <button class="icon-btn icon-btn-sm" id="pm-close" aria-label="Close">${icon('x', 16)}</button>
        </div>

        <div class="pm-hero">
          ${avatarBadge(partner, 76, { showOnline: true, online: st.online })}
          <div class="pm-name-row">
            <h2>${escapeHtml(partner.name)}</h2>
            ${flagIcon(partner.lang, 19)}
          </div>
          <div class="pm-status-line">
            <span class="presence-tag ${st.online ? 'tag-on' : 'tag-off'}">
              ${st.online ? (lang === 'vi' ? 'Đang hoạt động' : 'В сети') : (lang === 'vi' ? 'Ngoại tuyến' : 'Не в сети')}
            </span>
            <span class="muted-sm">${rank.title}</span>
          </div>
          <div class="progress-track" style="width:100%;max-width:240px;margin-top:6px">
            <div class="progress-fill" style="width:${rankPct}%"></div>
          </div>
        </div>

        <div class="pm-stats-grid">
          <div class="pm-stat">
            <div class="pm-stat-val text-orange">${partner.xp || 0}</div>
            <div class="pm-stat-lbl">${t(lang, 'statTotalXp')}</div>
          </div>
          <div class="pm-stat">
            <div class="pm-stat-val">${partner.streak || 0}</div>
            <div class="pm-stat-lbl">${t(lang, 'statStreak')}</div>
          </div>
          <div class="pm-stat">
            <div class="pm-stat-val text-green">${accuracy}%</div>
            <div class="pm-stat-lbl">${t(lang, 'statAccuracy')}</div>
          </div>
          <div class="pm-stat">
            <div class="pm-stat-val">${completedCount}/${lessons.length}</div>
            <div class="pm-stat-lbl">${t(lang, 'statLessons')}</div>
          </div>
        </div>

        <div class="pm-ach-row">
          <div class="muted-sm" style="margin-bottom:6px">${t(lang, 'achTitle')} (${unlocked.length}/${ACHIEVEMENTS.length})</div>
          <div class="pm-ach-chips">
            ${unlocked.length === 0
              ? `<span class="muted-sm">${lang === 'vi' ? 'Đang chinh phục thành tích đầu tiên...' : 'Первое достижение уже близко...'}</span>`
              : unlocked.map((a) => `<span class="pill-soft">${icon(a.icon, 13)} ${pick(a.title, lang)}</span>`).join('')}
          </div>
        </div>

        <div class="pm-actions">
          <button class="btn btn-primary" id="pm-open-chat">${icon('chat', 15)} ${lang === 'vi' ? 'Nhắn tin' : 'Написать'}</button>
          <button class="btn btn-outline" id="pm-send-nudge">${icon('heart', 15)} ${lang === 'vi' ? 'Cổ vũ' : 'Подбодрить'}</button>
        </div>
      </div>
    </div>
  `;

  overlay.querySelector('#partner-modal-bg').addEventListener('click', (e) => {
    if (e.target.id === 'partner-modal-bg') close();
  });
  overlay.querySelector('#pm-close').addEventListener('click', close);
  overlay.querySelector('#pm-open-chat').addEventListener('click', () => { close(); onOpenChat?.(); });
  overlay.querySelector('#pm-send-nudge').addEventListener('click', () => { close(); onNudge?.(partner); });
}

function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
