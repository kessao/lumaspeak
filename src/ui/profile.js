import { ACHIEVEMENTS, getRank } from '../engine/state.js';
import { t, pick } from '../i18n/translations.js';
import { icon, avatarBadge, AVATAR_COLORS } from './icons.js';
import { renderMascot } from './mascot.js';

export function renderProfileView(container, {
  root,
  profile,
  lessons,
  onSwitchProfile,
  onUpdateProfileMeta,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onCopySyncCode,
  onPasteSyncCode,
  onImportLessonJson,
  onResetProgress
}) {
  const lang = profile.lang || 'ru';
  const { current: rank, next: nextRank } = getRank(profile.xp, lang);
  const accuracy = profile.totalAnswered > 0 ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100) : 0;
  const completedCount = Object.keys(profile.completedLessons).length;
  const rankPct = nextRank
    ? Math.min(100, Math.round(((profile.xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100))
    : 100;

  const allProfiles = Object.values(root.profiles);

  container.innerHTML = `
    <div class="page-narrow">
      <section class="card profile-hero">
        <div class="profile-hero-left">
          ${renderMascot('happy', 76)}
          <div>
            <div class="tag-sm">${icon(rank.icon, 13)} ${profile.name} • ${t(lang, 'rankLabel')}</div>
            <h1 style="margin-top:4px">${rank.title}</h1>
            <p class="muted-sm">
              ${nextRank ? t(lang, 'rankNext', nextRank.title, nextRank.minXp - profile.xp) : t(lang, 'rankMax')}
            </p>
            <div class="progress-track" style="max-width: 280px; margin-top: 10px;">
              <div class="progress-fill" style="width: ${rankPct}%"></div>
            </div>
          </div>
        </div>
      </section>

      <div class="stats-grid-4">
        <div class="metric-card">
          <div class="metric-val text-orange">${profile.xp}</div>
          <div class="metric-lbl">${t(lang, 'statTotalXp')}</div>
        </div>
        <div class="metric-card">
          <div class="metric-val">${profile.streak}</div>
          <div class="metric-lbl">${t(lang, 'statStreak')}</div>
        </div>
        <div class="metric-card">
          <div class="metric-val text-green">${accuracy}%</div>
          <div class="metric-lbl">${t(lang, 'statAccuracy')}</div>
        </div>
        <div class="metric-card">
          <div class="metric-val">${completedCount}/${lessons.length}</div>
          <div class="metric-lbl">${t(lang, 'statLessons')}</div>
        </div>
      </div>

      <!-- Dual Couple Profiles -->
      <section class="section-block">
        <h2><span class="icon-badge">${icon('users', 18)}</span> ${t(lang, 'profilesTitle')}</h2>
        <p class="muted-sm">${t(lang, 'profilesDesc')}</p>
        <div class="profiles-grid">
          ${allProfiles.map((p) => `
            <div class="card profile-switch-card ${p.id === profile.id ? 'prof-active' : ''}">
              <div class="prof-top">
                ${avatarBadge(p, 38)}
                <input type="text" class="prof-name-input" data-rename-id="${p.id}" value="${escapeHtml(p.name)}" maxlength="18" />
                <select class="select-input select-sm" data-lang-id="${p.id}">
                  <option value="ru" ${p.lang === 'ru' ? 'selected' : ''}>Русский</option>
                  <option value="vi" ${p.lang === 'vi' ? 'selected' : ''}>Tiếng Việt</option>
                </select>
              </div>
              <div class="prof-colors-row">
                <div class="color-dots">
                  ${Object.entries(AVATAR_COLORS).map(([ck, grad]) => `
                    <button class="color-dot ${(p.avatarColor || (p.lang === 'vi' ? 'rose' : 'cobalt')) === ck ? 'active' : ''}" data-color-prof="${p.id}" data-color-val="${ck}" style="background:${grad}" aria-label="${ck}"></button>
                  `).join('')}
                </div>
              </div>
              <div class="prof-bottom">
                <span class="muted-sm duo-meta" style="margin:0">
                  <span class="duo-stat">${icon('bolt', 13)} ${p.xp} XP</span>
                  <span class="duo-stat">${icon('flame', 13)} ${p.streak}</span>
                </span>
                ${p.id === profile.id
                  ? `<span class="pill-soft">${icon('check', 13)} ${t(lang, 'activeProfile')}</span>`
                  : `<button class="btn btn-primary btn-sm" data-select-prof="${p.id}">${t(lang, 'switchTo')}</button>`}
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Save & Sync Progress -->
      <section class="section-block">
        <h2><span class="icon-badge icon-badge-blue">${icon('cloud', 18)}</span> ${t(lang, 'saveSectionTitle')}</h2>
        <div class="card save-card">
          <p class="muted-sm">${t(lang, 'saveAutoHint')}</p>
          <div class="backup-grid">
            <button class="btn btn-primary" id="btn-export-backup">${icon('download', 15)} ${t(lang, 'btnDownloadBackup')}</button>
            <label class="btn btn-outline">
              ${icon('upload', 15)} ${t(lang, 'btnRestoreBackup')}
              <input type="file" id="input-restore-backup" accept=".json,application/json" hidden />
            </label>
            <button class="btn btn-secondary" id="btn-copy-code">${icon('copy', 15)} ${t(lang, 'btnCopyCode')}</button>
            <button class="btn btn-outline" id="btn-paste-code">${icon('link', 15)} ${t(lang, 'btnPasteCode')}</button>
          </div>
        </div>
      </section>

      <!-- Achievements -->
      <section class="section-block">
        <h2><span class="icon-badge icon-badge-amber">${icon('award', 18)}</span> ${t(lang, 'achTitle')} (${profile.unlockedAchievements.length}/${ACHIEVEMENTS.length})</h2>
        <div class="achievements-grid">
          ${ACHIEVEMENTS.map((a) => {
            const unlocked = profile.unlockedAchievements.includes(a.id);
            return `
              <div class="card ach-card ${unlocked ? 'ach-unlocked' : 'ach-locked'}">
                <span class="icon-badge ${unlocked ? '' : 'icon-badge-blue'}">${icon(a.icon, 18)}</span>
                <div>
                  <div class="ach-title">${pick(a.title, lang)}</div>
                  <div class="muted-sm">${pick(a.desc, lang)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Settings -->
      <section class="section-block">
        <h2><span class="icon-badge">${icon('settings', 18)}</span> ${t(lang, 'settingsTitle')}</h2>
        <div class="card settings-card">
          <div class="setting-row">
            <div>
              <div class="setting-title">${lang === 'vi' ? 'Hỏi chọn hồ sơ khi mở web' : 'Выбор профиля при входе на сайт'}</div>
              <div class="muted-sm">${lang === 'vi' ? 'Hiện màn hình chọn người học mỗi khi mở trang' : 'Показывать экран «Кто сегодня учится?» при открытии'}</div>
            </div>
            <input type="checkbox" class="toggle" id="set-gate" ${root.showProfileGate !== false ? 'checked' : ''} />
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">${lang === 'vi' ? 'Tốc độ phát âm tiếng Anh' : 'Скорость озвучки английского'}</div>
              <div class="muted-sm">${lang === 'vi' ? 'Điều chỉnh tốc độ đọc mẫu câu' : 'Комфортный темп речи диктора'}</div>
            </div>
            <select id="set-tts-rate" class="select-input">
              <option value="0.8" ${(profile.ttsRate || 0.95) === 0.8 ? 'selected' : ''}>0.8x (${lang === 'vi' ? 'Chậm' : 'Медленно'})</option>
              <option value="0.95" ${(profile.ttsRate || 0.95) === 0.95 ? 'selected' : ''}>0.95x (${lang === 'vi' ? 'Chuẩn' : 'Стандарт'})</option>
              <option value="1.1" ${(profile.ttsRate || 0.95) === 1.1 ? 'selected' : ''}>1.1x (${lang === 'vi' ? 'Nhanh' : 'Быстро'})</option>
            </select>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">${t(lang, 'setUnlimitedTitle')}</div>
              <div class="muted-sm">${t(lang, 'setUnlimitedDesc')}</div>
            </div>
            <input type="checkbox" class="toggle" id="set-unlimited" ${profile.unlimitedHearts ? 'checked' : ''} />
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">${t(lang, 'setAutoSpeakTitle')}</div>
              <div class="muted-sm">${t(lang, 'setAutoSpeakDesc')}</div>
            </div>
            <input type="checkbox" class="toggle" id="set-autospeak" ${profile.autoSpeak ? 'checked' : ''} />
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">${t(lang, 'setGoalTitle')}</div>
              <div class="muted-sm">${t(lang, 'setGoalDesc')}</div>
            </div>
            <select id="set-goal" class="select-input">
              <option value="50" ${profile.dailyGoal === 50 ? 'selected' : ''}>50 XP</option>
              <option value="100" ${profile.dailyGoal === 100 ? 'selected' : ''}>100 XP</option>
              <option value="200" ${profile.dailyGoal === 200 ? 'selected' : ''}>200 XP</option>
            </select>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">${t(lang, 'setImportTitle')}</div>
              <div class="muted-sm">${t(lang, 'setImportDesc')}</div>
            </div>
            <label class="btn btn-outline btn-sm">
              ${icon('upload', 14)} ${t(lang, 'btnUploadJson')}
              <input type="file" id="import-json-file" accept=".json,application/json" hidden />
            </label>
          </div>

          <div class="setting-row setting-danger">
            <div>
              <div class="setting-title">${t(lang, 'setResetTitle')}</div>
              <div class="muted-sm">${t(lang, 'setResetDesc')}</div>
            </div>
            <button class="btn btn-danger-outline btn-sm" id="btn-reset">${icon('trash', 14)} ${t(lang, 'btnReset')}</button>
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-select-prof]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchProfile(btn.dataset.selectProf));
  });

  container.querySelectorAll('[data-rename-id]').forEach((inp) => {
    inp.addEventListener('change', (e) => {
      const val = e.target.value.trim();
      if (val) onUpdateProfileMeta(inp.dataset.renameId, { name: val });
    });
  });

  container.querySelectorAll('[data-lang-id]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      onUpdateProfileMeta(sel.dataset.langId, { lang: e.target.value });
    });
  });

  container.querySelectorAll('[data-color-prof]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onUpdateProfileMeta(btn.dataset.colorProf, { avatarColor: btn.dataset.colorVal });
    });
  });

  container.querySelector('#set-gate')?.addEventListener('change', (e) => onUpdateSettings({ _rootShowGate: e.target.checked }));
  container.querySelector('#set-tts-rate')?.addEventListener('change', (e) => onUpdateSettings({ ttsRate: Number(e.target.value) }));

  container.querySelector('#btn-export-backup').addEventListener('click', onExportBackup);
  container.querySelector('#input-restore-backup').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImportBackup(reader.result);
    reader.readAsText(file);
  });
  container.querySelector('#btn-copy-code').addEventListener('click', onCopySyncCode);
  container.querySelector('#btn-paste-code').addEventListener('click', onPasteSyncCode);

  container.querySelector('#set-unlimited').addEventListener('change', (e) => onUpdateSettings({ unlimitedHearts: e.target.checked }));
  container.querySelector('#set-autospeak').addEventListener('change', (e) => onUpdateSettings({ autoSpeak: e.target.checked }));
  container.querySelector('#set-goal').addEventListener('change', (e) => onUpdateSettings({ dailyGoal: Number(e.target.value) }));

  container.querySelector('#import-json-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImportLessonJson(reader.result);
    reader.readAsText(file);
  });

  container.querySelector('#btn-reset').addEventListener('click', () => {
    if (confirm(lang === 'vi' ? 'Bạn chắc chắn muốn đặt lại tiến độ hồ sơ này?' : 'Точно сбросить прогресс этого профиля?')) {
      onResetProgress();
    }
  });
}

function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
