import { icon, flagIcon, avatarBadge, AVATAR_COLORS } from './icons.js';
import { getRank } from '../engine/state.js';

export function renderProfileGate(overlay, { root, onSelectProfile, onCreateProfile }) {
  overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  let creating = false;
  let newName = '';
  let newLang = 'ru';
  let newColor = 'emerald';

  function draw() {
    const profiles = Object.values(root.profiles);

    overlay.innerHTML = `
      <div class="gate-shell">
        <div class="gate-card">
          <div class="gate-brand">
            <img src="./assets/icon.svg" alt="LumaSpeak" class="gate-logo" />
            <div>
              <div class="gate-brand-name">Luma<span>Speak</span></div>
              <div class="gate-brand-sub">Английский для любимых • Tiếng Anh cho người thương</div>
            </div>
          </div>

          <h1 class="gate-title">Кто сегодня учится? / Hôm nay ai học?</h1>
          <p class="gate-sub">Выбери свой профиль — прогресс сохраняется автоматически для каждого</p>

          ${!creating ? `
            <div class="gate-profiles">
              ${profiles.map((p) => {
                const { current: rank } = getRank(p.xp, p.lang);
                const doneCount = Object.keys(p.completedLessons || {}).length;
                return `
                  <button class="gate-profile-tile" data-gate-pick="${p.id}">
                    <div class="gate-tile-top">
                      ${avatarBadge(p, 56)}
                      <span class="gate-flag-wrap">${flagIcon(p.lang, 22)}</span>
                    </div>
                    <div class="gate-tile-name">${escapeHtml(p.name)}</div>
                    <div class="gate-tile-rank">${rank.title}</div>
                    <div class="gate-tile-stats">
                      <span>${icon('flame', 13)} ${p.streak}</span>
                      <span>${icon('bolt', 13)} ${p.xp} XP</span>
                      <span>${icon('check', 13)} ${doneCount}/18</span>
                    </div>
                    <div class="gate-tile-cta">
                      <span>${p.lang === 'vi' ? 'Vào học ngay' : 'Начать'}</span>
                      ${icon('chevronRight', 16)}
                    </div>
                  </button>
                `;
              }).join('')}

              ${profiles.length < 4 ? `
                <button class="gate-profile-tile gate-add-tile" id="btn-gate-add">
                  <div class="gate-add-circle">${icon('plus', 24)}</div>
                  <div class="gate-tile-name">Новый профиль</div>
                  <div class="gate-tile-rank">Thêm hồ sơ mới</div>
                </button>
              ` : ''}
            </div>
          ` : `
            <div class="gate-create-form">
              <input type="text" id="gate-new-name" class="search-input" placeholder="Имя / Tên của bạn..." value="${escapeHtml(newName)}" maxlength="18" />
              <div class="gate-create-row">
                <select id="gate-new-lang" class="select-input">
                  <option value="ru" ${newLang === 'ru' ? 'selected' : ''}>Русский (RU → EN)</option>
                  <option value="vi" ${newLang === 'vi' ? 'selected' : ''}>Tiếng Việt (VI → EN)</option>
                </select>
                <div class="color-dots">
                  ${Object.entries(AVATAR_COLORS).map(([k, grad]) => `
                    <button class="color-dot ${newColor === k ? 'active' : ''}" data-pick-color="${k}" style="background:${grad}" aria-label="${k}"></button>
                  `).join('')}
                </div>
              </div>
              <div class="gate-create-actions">
                <button class="btn btn-outline" id="btn-gate-cancel">Назад</button>
                <button class="btn btn-primary" id="btn-gate-save">Создать и войти</button>
              </div>
            </div>
          `}
        </div>
      </div>
    `;

    overlay.querySelectorAll('[data-gate-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        overlay.classList.add('hidden');
        overlay.innerHTML = '';
        document.body.style.overflow = '';
        onSelectProfile(btn.dataset.gatePick);
      });
    });

    overlay.querySelector('#btn-gate-add')?.addEventListener('click', () => {
      creating = true;
      draw();
      overlay.querySelector('#gate-new-name')?.focus();
    });

    overlay.querySelector('#btn-gate-cancel')?.addEventListener('click', () => {
      creating = false;
      draw();
    });

    overlay.querySelector('#gate-new-name')?.addEventListener('input', (e) => { newName = e.target.value; });
    overlay.querySelector('#gate-new-lang')?.addEventListener('change', (e) => { newLang = e.target.value; });
    overlay.querySelectorAll('[data-pick-color]').forEach((btn) => {
      btn.addEventListener('click', () => { newColor = btn.dataset.pickColor; draw(); });
    });

    overlay.querySelector('#btn-gate-save')?.addEventListener('click', () => {
      const clean = newName.trim();
      if (!clean) return;
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
      document.body.style.overflow = '';
      onCreateProfile({ name: clean, lang: newLang, avatarColor: newColor });
    });
  }

  draw();
}

function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
