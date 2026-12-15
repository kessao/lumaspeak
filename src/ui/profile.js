import { ACHIEVEMENTS, getRank } from '../engine/state.js';
import { t, pick } from '../i18n/translations.js';
import { icon, avatarBadge, AVATAR_COLORS } from './icons.js';
import { renderMascot } from './mascot.js';

function resizeImageToDataUrl(file, maxSize = 200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function renderProfileView(container, {
  root,
  profile,
  lessons,
  onOpenGate,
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

  container.innerHTML = `
    <div class="page-narrow">
      <section class="card profile-hero">
        <div class="profile-hero-left" style="justify-content:space-between;width:100%;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:16px">
            ${avatarBadge(profile, 72)}
            <div>
              <div class="tag-sm">${icon(rank.icon, 13)} ${t(lang, 'rankLabel')}</div>
              <h1 style="margin-top:4px">${escapeHtml(profile.name)} • ${rank.title}</h1>
              <p class="muted-sm">
                ${nextRank ? t(lang, 'rankNext', nextRank.title, nextRank.minXp - profile.xp) : t(lang, 'rankMax')}
              </p>
              <div class="progress-track" style="max-width: 260px; margin-top: 8px;">
                <div class="progress-fill" style="width: ${rankPct}%"></div>
              </div>
            </div>
          </div>
          <button class="btn btn-outline btn-sm" id="btn-switch-account">
            ${icon('switchUser', 15)} ${lang === 'vi' ? 'Đổi hồ sơ' : 'Сменить профиль'}
          </button>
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

      <!-- Edit ONLY your own active profile -->
      <section class="section-block">
        <h2><span class="icon-badge">${icon('edit', 18)}</span> ${lang === 'vi' ? 'Chỉnh sửa hồ sơ của bạn' : 'Редактировать свой профиль'}</h2>
        <div class="card profile-switch-card prof-active">
          <div class="prof-top">
            ${avatarBadge(profile, 44)}
            <input type="text" class="prof-name-input" id="my-name-input" value="${escapeHtml(profile.name)}" maxlength="18" placeholder="Name" />
            <select class="select-input select-sm" id="my-lang-select">
              <option value="ru" ${profile.lang === 'ru' ? 'selected' : ''}>Русский</option>
              <option value="vi" ${profile.lang === 'vi' ? 'selected' : ''}>Tiếng Việt</option>
            </select>
          </div>

          <div class="prof-photo-row">
            <label class="btn btn-outline btn-sm">
              ${icon('upload', 14)} ${lang === 'vi' ? 'Tải ảnh đại diện' : 'Загрузить своё фото'}
              <input type="file" id="my-avatar-upload" accept="image/*" hidden />
            </label>
            ${profile.avatarUrl ? `
              <button class="btn btn-outline btn-sm" id="btn-reset-avatar">${lang === 'vi' ? 'Dùng ảnh 3D mặc định' : 'Вернуть 3D-аватар'}</button>
            ` : ''}
            <div class="color-dots" style="margin-left:auto">
              ${Object.entries(AVATAR_COLORS).map(([ck, grad]) => `
                <button class="color-dot ${(profile.avatarColor || 'rose') === ck ? 'active' : ''}" data-my-color="${ck}" style="background:${grad}" aria-label="${ck}"></button>
              `).join('')}
            </div>
          </div>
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
              <div class="setting-title">${lang === 'vi' ? 'Thông báo tin nhắn mới' : 'Уведомления о сообщениях'}</div>
              <div class="muted-sm">${lang === 'vi' ? 'Hiện thông báo khi người ấy nhắn tin hoặc cổ vũ' : 'Показывать пуш-уведомление, когда партнёр пишет или подбадривает'}</div>
            </div>
            <button class="btn btn-outline btn-sm" id="btn-enable-notifs">
              ${typeof Notification !== 'undefined' && Notification.permission === 'granted'
                ? (lang === 'vi' ? 'Đã bật' : 'Включены')
                : (lang === 'vi' ? 'Bật thông báo' : 'Включить')}
            </button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-title">${lang === 'vi' ? 'Âm thanh hiệu ứng' : 'Звуковые эффекты'}</div>
              <div class="muted-sm">${lang === 'vi' ? 'Bật / tắt âm thanh khi trả lời đúng hoặc sai' : 'Включить или отключить звуки ответов'}</div>
            </div>
            <input type="checkbox" class="toggle" id="set-sound" ${root.soundEnabled ? 'checked' : ''} />
          </div>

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

  container.querySelector('#btn-switch-account').addEventListener('click', onOpenGate);

  container.querySelector('#my-name-input').addEventListener('change', (e) => {
    const val = e.target.value.trim();
    if (val) onUpdateProfileMeta(profile.id, { name: val });
  });

  container.querySelector('#my-lang-select').addEventListener('change', (e) => {
    onUpdateProfileMeta(profile.id, { lang: e.target.value });
  });

  container.querySelectorAll('[data-my-color]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdateProfileMeta(profile.id, { avatarColor: btn.dataset.myColor }));
  });

  container.querySelector('#my-avatar-upload').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 200);
      onUpdateProfileMeta(profile.id, { avatarUrl: dataUrl });
    } catch {}
  });

  container.querySelector('#btn-reset-avatar')?.addEventListener('click', () => {
    onUpdateProfileMeta(profile.id, { avatarUrl: null });
  });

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

  container.querySelector('#btn-enable-notifs')?.addEventListener('click', () => onUpdateSettings({ _requestNotifs: true }));
  container.querySelector('#set-sound').addEventListener('change', (e) => onUpdateSettings({ _rootSound: e.target.checked }));
  container.querySelector('#set-gate').addEventListener('change', (e) => onUpdateSettings({ _rootShowGate: e.target.checked }));
  container.querySelector('#set-tts-rate').addEventListener('change', (e) => onUpdateSettings({ ttsRate: Number(e.target.value) }));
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
