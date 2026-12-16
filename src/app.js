import { BUILTIN_LESSONS, PLAYLIST_URLS } from './data/lessons.js';
import {
  loadRootState,
  saveRootState,
  pullStateFromServer,
  mergeRootsClient,
  onExternalSync,
  getActiveProfile,
  createProfile,
  touchDailyActivity,
  encodeSyncCode,
  decodeSyncCode
} from './engine/state.js';
import { getSrsSummary, getAllCards } from './engine/srs.js';
import { sendPresencePing, getPartnerStatus, subscribePresence } from './engine/presence.js';
import { setSoundEnabled, playClick, playVictory, playCombo } from './engine/audio.js';
import { t } from './i18n/translations.js';
import { icon, flagIcon, avatarBadge } from './ui/icons.js';
import { renderProfileGate } from './ui/gate.js';
import { renderHomeView } from './ui/home.js';
import { renderMapView } from './ui/map.js';
import { renderStoriesAndPhonetics } from './ui/stories.js';
import { launchConfetti } from './ui/confetti.js';
import { renderDuoView } from './ui/duo.js';
import { renderChatView } from './ui/chat.js';
import { renderReviewView } from './ui/review.js';
import { renderDictionaryView } from './ui/dictionary.js';
import { renderProfileView } from './ui/profile.js';
import { startLessonArena } from './ui/lesson.js';
import { startBlitz60 } from './ui/blitz.js';
import { openCommandPalette } from './ui/palette.js';
import { openPartnerProfileModal } from './ui/partner_modal.js';

let root = loadRootState();
const urlTab = new URLSearchParams(window.location.search).get('tab');
let currentTab = ['home', 'map', 'stories', 'duo', 'chat', 'review', 'dictionary', 'profile'].includes(urlTab) ? urlTab : 'home';
let lessonOpen = false;
let lastSeenChatTs = Number(localStorage.getItem('lumaspeak_last_chat_ts') || Date.now());
let unreadChatCount = 0;
let notifOpen = false;
let notifications = loadNotifications();

function loadNotifications() {
  try { return JSON.parse(localStorage.getItem('lumaspeak_notifs_v1') || '[]'); } catch { return []; }
}

function saveNotifications() {
  try { localStorage.setItem('lumaspeak_notifs_v1', JSON.stringify(notifications.slice(0, 30))); } catch {}
}

function pushNotificationItem({ id, ico = 'bell', title, body, tab = 'home', ts = Date.now() }) {
  if (notifications.some((n) => n.id === id)) return;
  notifications.unshift({ id, ico, title, body, tab, ts, read: false });
  notifications = notifications.slice(0, 30);
  saveNotifications();
  updateNotifBadge();
  if (notifOpen) renderNotifDropdown();
}

function updateNotifBadge() {
  const badge = document.getElementById('notif-badge');
  if (!badge) return;
  const unread = notifications.filter((n) => !n.read).length;
  if (unread > 0) {
    badge.textContent = unread > 9 ? '9+' : unread;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function renderNotifDropdown() {
  const box = document.getElementById('notif-dropdown');
  if (!box) return;
  const profile = activeProfile();
  const lang = profile.lang || 'ru';
  const srs = getSrsSummary(profile, getAllLessons());
  const pushSupported = typeof Notification !== 'undefined';
  const pushGranted = pushSupported && Notification.permission === 'granted';

  // Include live SRS reminder if due > 0
  const items = [...notifications];
  if (srs.dueCount > 0 && !items.some((n) => n.id === `srs-${srs.dueCount}`)) {
    items.unshift({
      id: `srs-${srs.dueCount}`,
      ico: 'brain',
      title: lang === 'vi' ? 'Đến giờ ôn tập SRS' : 'Пора повторить фразы (SRS)',
      body: lang === 'vi' ? `Có ${srs.dueCount} câu đang chờ bạn ôn lại` : `К повторению готово ${srs.dueCount} фраз`,
      tab: 'review',
      ts: Date.now(),
      read: false
    });
  }

  box.innerHTML = `
    <div class="notif-head">
      <strong>${lang === 'vi' ? 'Thông báo' : 'Уведомления'}</strong>
      ${notifications.length ? `<button class="notif-clear-btn" id="btn-notif-read-all">${lang === 'vi' ? 'Đã đọc hết' : 'Прочитать все'}</button>` : ''}
    </div>

    ${pushSupported && !pushGranted ? `
      <div class="notif-push-banner">
        <span>${lang === 'vi' ? 'Bật thông báo đẩy kể cả khi đóng app' : 'Включи пуши, чтобы приходили при закрытом сайте'}</span>
        <button class="btn btn-primary btn-sm" id="btn-notif-enable-push">${lang === 'vi' ? 'Bật' : 'Включить'}</button>
      </div>
    ` : ''}

    <div class="notif-list">
      ${items.length === 0 ? `
        <div class="notif-empty">
          ${icon('bell', 22)}
          <span>${lang === 'vi' ? 'Chưa có thông báo mới' : 'Пока нет новых уведомлений'}</span>
        </div>
      ` : items.map((n) => {
        const timeStr = new Date(n.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return `
          <button class="notif-item ${n.read ? '' : 'notif-unread'}" data-notif-id="${n.id}" data-notif-tab="${n.tab}">
            <span class="icon-badge">${icon(n.ico, 15)}</span>
            <div class="notif-item-body">
              <div class="notif-item-top">
                <span class="notif-item-title">${n.title}</span>
                <span class="notif-item-time">${timeStr}</span>
              </div>
              <div class="notif-item-text">${n.body}</div>
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `;

  box.querySelector('#btn-notif-read-all')?.addEventListener('click', (e) => {
    e.stopPropagation();
    notifications.forEach((n) => { n.read = true; });
    saveNotifications();
    updateNotifBadge();
    renderNotifDropdown();
  });

  box.querySelector('#btn-notif-enable-push')?.addEventListener('click', async (e) => {
    e.stopPropagation();
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      await subscribeToWebPush(profile.id);
      showToast(lang === 'vi' ? 'Đã bật thông báo đẩy!' : 'Пуш-уведомления включены!', 'success');
      renderNotifDropdown();
    }
  });

  box.querySelectorAll('[data-notif-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = notifications.find((x) => x.id === btn.dataset.notifId);
      if (target) target.read = true;
      saveNotifications();
      updateNotifBadge();
      notifOpen = false;
      box.classList.add('hidden');
      currentTab = btn.dataset.notifTab;
      if (currentTab === 'chat') {
        unreadChatCount = 0;
        updateChatBadges();
      }
      renderCurrentTab();
    });
  });
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

async function subscribeToWebPush(profileId) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    const keyRes = await fetch('./api/push/public-key', { cache: 'no-store' });
    if (!keyRes.ok) return false;
    const { publicKey } = await keyRes.json();
    if (!publicKey) return false;

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
    }
    const saveRes = await fetch('./api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, subscription: sub.toJSON() })
    });
    return saveRes.ok;
  } catch {
    return false;
  }
}

// Study Focus Timer state (10-min Pomodoro sprint)
let focusRunning = false;
let focusSeconds = 600;
let focusInterval = null;

const viewRoot = document.getElementById('view-root');
const lessonOverlay = document.getElementById('lesson-overlay');
const gateOverlay = document.getElementById('gate-overlay');
const paletteOverlay = document.getElementById('palette-overlay');
const toastContainer = document.getElementById('toast-container');

function activeProfile() {
  return getActiveProfile(root);
}

function getAllLessons() {
  return [...BUILTIN_LESSONS, ...(root.customLessons || [])];
}

function showToast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.classList.add('toast-hide');
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

function hydrateStaticIcons() {
  document.querySelectorAll('[data-ico]').forEach((el) => {
    const name = el.dataset.ico;
    const size = el.classList.contains('stat-ico') ? 15 : el.classList.contains('playlist-ext') ? 14 : 18;
    el.innerHTML = icon(name, size);
  });
}

function applyTheme() {
  document.documentElement.dataset.theme = root.theme;
  const btn = document.getElementById('btn-theme');
  if (btn) btn.innerHTML = icon(root.theme === 'dark' ? 'sun' : 'moon', 17);
}

function applySound() {
  setSoundEnabled(root.soundEnabled);
  const btn = document.getElementById('btn-sound');
  if (btn) btn.innerHTML = icon(root.soundEnabled ? 'volume' : 'mute', 17);
}

function applySidebarState() {
  const shell = document.getElementById('app');
  if (shell) shell.classList.toggle('sidebar-collapsed', Boolean(root.sidebarCollapsed));
}

function updatePartnerTopbarPill() {
  const pill = document.getElementById('btn-partner-topbar');
  if (!pill) return;
  const me = activeProfile();
  const lang = me.lang || 'ru';
  const partner = Object.values(root.profiles).find((p) => p.id !== me.id);
  if (!partner) { pill.classList.add('hidden'); return; }
  const st = getPartnerStatus(partner.id);
  pill.classList.remove('hidden');
  pill.classList.toggle('partner-online', st.online);
  pill.innerHTML = `
    <span class="presence-dot"></span>
    <span>${partner.name}</span>
    <small>${st.typing
      ? (lang === 'vi' ? 'đang nhập...' : 'печатает...')
      : st.online
        ? (lang === 'vi' ? 'Online' : 'В сети')
        : (lang === 'vi' ? 'Offline' : 'Офлайн')}</small>
  `;
}

function applyChromeTranslations() {
  const profile = activeProfile();
  const lang = profile.lang || 'ru';
  document.documentElement.lang = lang;

  const sub = document.getElementById('brand-sub');
  if (sub) sub.textContent = t(lang, 'brandSub');

  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) langBtn.innerHTML = `${flagIcon(lang, 17)} <span>${lang === 'vi' ? 'VI' : 'RU'}</span>`;

  const plLink = document.getElementById('sidebar-playlist-link') || document.querySelector('.playlist-card');
  const plTitle = document.getElementById('sidebar-playlist-title') || document.querySelector('.playlist-title');
  const plSub = document.getElementById('sidebar-playlist-sub') || document.querySelector('.playlist-sub');
  if (plLink) plLink.href = PLAYLIST_URLS[lang] || PLAYLIST_URLS.ru;
  if (plTitle) plTitle.textContent = t(lang, 'sidebarPlaylistTitle');
  if (plSub) plSub.textContent = t(lang, 'sidebarPlaylistSub');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const label = t(lang, el.dataset.i18n);
    el.textContent = label;
    const navBtn = el.closest('.nav-item');
    if (navBtn) navBtn.setAttribute('data-tooltip', label);
  });

  const activeBox = document.getElementById('sidebar-active-user');
  if (activeBox) {
    activeBox.innerHTML = `
      <div class="sau-row">
        ${avatarBadge(profile, 32, { showOnline: true, online: true })}
        <div class="sau-info">
          <div class="sau-name">${profile.name} ${flagIcon(profile.lang, 14)}</div>
          <div class="sau-sub">${profile.xp} XP • ${profile.streak}d</div>
        </div>
      </div>
    `;
  }
  updatePartnerTopbarPill();
}

function updateTopbarAndBadges() {
  const profile = activeProfile();
  const lessons = getAllLessons();
  const srs = getSrsSummary(profile, lessons);

  document.getElementById('stat-streak').textContent = profile.streak;
  document.getElementById('stat-xp').textContent = profile.xp;
  document.getElementById('stat-hearts').textContent = profile.unlimitedHearts ? '∞' : profile.hearts;

  const navBadge = document.getElementById('nav-review-badge');
  if (navBadge) {
    if (srs.dueCount > 0) {
      navBadge.textContent = srs.dueCount;
      navBadge.classList.remove('hidden');
    } else {
      navBadge.classList.add('hidden');
    }
  }
}

function setActiveNav(tab) {
  document.querySelectorAll('[data-tab]').forEach((el) => {
    el.classList.toggle('active', el.dataset.tab === tab);
  });
}

function switchProfile(profileId) {
  if (!root.profiles[profileId]) return;
  playClick();
  root.activeProfileId = profileId;
  saveRootState(root);
  sendPresencePing({ profileId, typing: false, tab: currentTab });
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    subscribeToWebPush(profileId);
  }
  renderCurrentTab();
}

function openProfileGate() {
  renderProfileGate(gateOverlay, {
    root,
    onSelectProfile: (pid) => {
      sessionStorage.setItem('lumaspeak_gate_picked', '1');
      switchProfile(pid);
    },
    onCreateProfile: ({ name, lang, avatarColor }) => {
      const id = `p-${Date.now().toString(36)}`;
      root.profiles[id] = createProfile({ id, name, lang, avatarColor });
      root.activeProfileId = id;
      saveRootState(root);
      sessionStorage.setItem('lumaspeak_gate_picked', '1');
      renderCurrentTab();
    }
  });
}

function saveToPersonalVocab(item) {
  const p = activeProfile();
  const lang = p.lang || 'ru';
  if (!Array.isArray(p.savedVocab)) p.savedVocab = [];
  if (p.savedVocab.some((v) => v.en === item.en)) {
    showToast(lang === 'vi' ? 'Câu này đã có trong sổ tay' : 'Уже есть в личном словаре', 'info');
    return;
  }
  p.savedVocab.unshift({ id: `sv-${Date.now()}`, ...item });
  saveRootState(root);
  showToast(lang === 'vi' ? 'Đã lưu vào sổ tay cá nhân!' : 'Сохранено в личный словарь!', 'success');
}

function removeFromPersonalVocab(enText) {
  const p = activeProfile();
  p.savedVocab = (p.savedVocab || []).filter((v) => v.en !== enText);
  saveRootState(root);
}

function launchLesson(lesson) {
  lessonOpen = true;
  const profile = activeProfile();
  startLessonArena(lessonOverlay, {
    lesson,
    profile,
    onStateChange: () => {
      saveRootState(root);
      updateTopbarAndBadges();
    },
    onComplete: ({ lesson: completedLesson, accuracy, stars, totalXp }) => {
      if (completedLesson.isReview) {
        profile.todayReviews = (profile.todayReviews || 0) + 1;
      } else {
        const prev = profile.completedLessons[completedLesson.id];
        profile.completedLessons[completedLesson.id] = {
          stars: Math.max(prev?.stars || 0, stars),
          bestAccuracy: Math.max(prev?.bestAccuracy || 0, accuracy),
          attempts: (prev?.attempts || 0) + 1,
          completedAt: Date.now()
        };
      }
      const unlocked = touchDailyActivity(profile, totalXp);
      saveRootState(root);
      updateTopbarAndBadges();
      return unlocked;
    },
    onClose: () => {
      lessonOpen = false;
      renderCurrentTab();
    }
  });
}

function launchBlitz60() {
  lessonOpen = true;
  const profile = activeProfile();
  startBlitz60(lessonOverlay, {
    lessons: getAllLessons(),
    profile,
    onFinish: ({ score, xpEarned, isNewRecord }) => {
      if (isNewRecord) profile.bestBlitzScore = score;
      touchDailyActivity(profile, xpEarned);
      saveRootState(root);
      updateTopbarAndBadges();
    },
    onClose: () => {
      lessonOpen = false;
      renderCurrentTab();
    }
  });
}

function startQuickWarmup() {
  const cards = getAllCards(getAllLessons());
  const shuffled = [...cards].sort(() => Math.random() - 0.5).slice(0, 6);
  launchLesson({
    id: 'daily-warmup',
    number: '2m',
    title: { ru: 'Быстрая разминка', vi: 'Khởi động 2 phút' },
    isBoss: false,
    isReview: true,
    xpReward: 30,
    exercises: shuffled.map((c, idx) => ({ ...c, type: idx % 2 === 0 ? 'tiles' : 'typing' }))
  });
}

function launchPalette() {
  const lang = activeProfile().lang || 'ru';
  openCommandPalette(paletteOverlay, {
    lessons: getAllLessons(),
    lang,
    onSelectLesson: (l) => launchLesson(l),
    onNavigate: (tab) => { currentTab = tab; renderCurrentTab(); },
    onStartBlitz: () => launchBlitz60(),
    onOpenGate: () => openProfileGate()
  });
}

function renderCurrentTab() {
  const profile = activeProfile();
  const lang = profile.lang || 'ru';
  const lessons = getAllLessons();
  const srsSummary = getSrsSummary(profile, lessons);

  applyChromeTranslations();
  updateTopbarAndBadges();
  setActiveNav(currentTab);
  document.body.classList.toggle('tab-chat-locked', currentTab === 'chat');

  if (currentTab === 'home') {
    renderHomeView(viewRoot, {
      root,
      profile,
      lessons,
      srsSummary,
      onStartLesson: (lesson) => { playClick(); launchLesson(lesson); },
      onNavigate: (tab) => { playClick(); currentTab = tab; renderCurrentTab(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
      onStartWarmup: () => { playClick(); startQuickWarmup(); },
      onStartBlitz60: () => { playClick(); launchBlitz60(); },
      onSaveVocab: (item) => { saveToPersonalVocab(item); renderCurrentTab(); },
      onClaimQuests: () => {
        const d = new Date();
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (profile.questClaimedDate === key) return;
        profile.questClaimedDate = key;
        touchDailyActivity(profile, 50);
        playVictory();
        launchConfetti(42);
        saveRootState(root);
        showToast(lang === 'vi' ? 'Nhận thành công +50 XP!' : 'Награда +50 XP получена!', 'success');
        renderCurrentTab();
      },
      onSendNudge: async (partner) => {
        playClick();
        const msg = {
          id: `nudge-${Date.now()}`,
          senderId: profile.id,
          senderName: profile.name,
          senderLang: lang,
          text: lang === 'vi' ? `Cố lên ${partner?.name || ''}! Cùng học tiếng Anh nhé!` : `Ты молодец, ${partner?.name || ''}! Пойдём учить английский вместе!`,
          partnerLang: lang === 'vi' ? 'ru' : 'vi',
          partnerTrans: lang === 'vi' ? `Ты молодец, ${partner?.name || ''}! Пойдём учить английский вместе!` : `Cố lên ${partner?.name || ''}! Cùng học tiếng Anh nhé!`,
          enTrans: `You've got this, ${partner?.name || ''}! Let's practice English together!`,
          reactions: { heart: [profile.id] },
          ts: Date.now()
        };
        try {
          await fetch('./api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(msg) });
        } catch {}
        showToast(lang === 'vi' ? `Đã gửi lời cổ vũ tới ${partner?.name || ''}!` : `Поддержка отправлена ${partner?.name || ''} в чат!`, 'success');
      },
      onOpenGate: () => { playClick(); openProfileGate(); },
      onSwitchProfile: switchProfile,
      onViewPartner: (partnerObj) => {
        playClick();
        openPartnerProfileModal(paletteOverlay, {
          partner: partnerObj,
          lessons,
          lang,
          onOpenChat: () => { currentTab = 'chat'; renderCurrentTab(); },
          onNudge: (p) => {
            const btn = document.getElementById('home-btn-nudge');
            if (btn) btn.click();
          }
        });
      }
    });
  } else if (currentTab === 'map') {
    renderMapView(viewRoot, {
      root,
      profile,
      lessons,
      srsSummary,
      onStartLesson: (lesson) => { playClick(); launchLesson(lesson); },
      onOpenReview: () => { playClick(); currentTab = 'review'; renderCurrentTab(); },
      onSwitchProfile: (who) => {
        playClick();
        if (who === 'partner') {
          const partnerObj = Object.values(root.profiles).find((p) => p.id !== profile.id);
          openPartnerProfileModal(paletteOverlay, {
            partner: partnerObj,
            lessons,
            lang,
            onOpenChat: () => { currentTab = 'chat'; renderCurrentTab(); },
            onNudge: () => { currentTab = 'home'; renderCurrentTab(); }
          });
        } else {
          currentTab = 'profile';
          renderCurrentTab();
        }
      }
    });
  } else if (currentTab === 'stories') {
    renderStoriesAndPhonetics(viewRoot, {
      profile,
      onEarnXp: (amount) => {
        touchDailyActivity(profile, amount);
        saveRootState(root);
        updateTopbarAndBadges();
      },
      onSaveVocab: saveToPersonalVocab
    });
  } else if (currentTab === 'duo') {
    renderDuoView(viewRoot, {
      root,
      profile,
      onCompleteDuoStep: (lessonId, stepIdx, totalSteps) => {
        if (!root.duoProgress) root.duoProgress = {};
        const prev = root.duoProgress[lessonId] || { completedSteps: [], completed: false };
        const set = new Set(prev.completedSteps);
        set.add(stepIdx);
        const completed = set.size >= totalSteps;
        root.duoProgress[lessonId] = {
          completedSteps: [...set].sort((a, b) => a - b),
          completed,
          updatedAt: Date.now()
        };
        profile.todayAnswered = (profile.todayAnswered || 0) + 1;
        touchDailyActivity(profile, 10);
        saveRootState(root);
        updateTopbarAndBadges();
        return completed;
      },
      onCompleteDuoLesson: (lesson) => {
        touchDailyActivity(profile, lesson.xpReward || 50);
        saveRootState(root);
        updateTopbarAndBadges();
        showToast(lang === 'vi' ? 'Hoàn thành bài học đôi! +XP' : 'Совместный урок пройден! +XP', 'success');
      }
    });
  } else if (currentTab === 'chat') {
    renderChatView(viewRoot, { root, profile, onSaveVocab: saveToPersonalVocab });
  } else if (currentTab === 'review') {
    renderReviewView(viewRoot, {
      profile,
      lessons,
      srsSummary,
      onStartCustomSession: (session) => { playClick(); launchLesson(session); }
    });
  } else if (currentTab === 'dictionary') {
    renderDictionaryView(viewRoot, {
      profile,
      lessons,
      lang,
      onSaveVocab: saveToPersonalVocab,
      onRemoveVocab: removeFromPersonalVocab,
      onPracticeSaved: () => {
        const saved = profile.savedVocab || [];
        if (!saved.length) return;
        launchLesson({
          id: 'saved-vocab-drill',
          number: '★',
          title: { ru: 'Мой личный словарь', vi: 'Sổ tay cá nhân' },
          isBoss: false,
          isReview: true,
          xpReward: 40,
          exercises: saved.slice(0, 12).map((s, i) => ({
            id: s.id || `sv-${i}`,
            type: i % 2 === 0 ? 'tiles' : 'typing',
            en: s.en,
            ru: s.ru || s.en,
            vi: s.vi || s.en
          }))
        });
      }
    });
  } else if (currentTab === 'profile') {
    renderProfileView(viewRoot, {
      root,
      profile,
      lessons,
      onOpenGate: () => { playClick(); openProfileGate(); },
      onUpdateProfileMeta: (pid, patch) => {
        if (root.profiles[pid]) {
          Object.assign(root.profiles[pid], patch);
          root.profiles[pid].updatedAt = Date.now();
          saveRootState(root);
          showToast(t(activeProfile().lang, 'toastSaved'), 'success');
          renderCurrentTab();
        }
      },
      onUpdateSettings: async (patch) => {
        if ('_requestNotifs' in patch) {
          if (typeof Notification === 'undefined') {
            showToast(lang === 'vi' ? 'Trình duyệt không hỗ trợ thông báo' : 'Браузер не поддерживает уведомления', 'error');
            return;
          }
          const perm = await Notification.requestPermission();
          if (perm === 'granted') {
            const subscribed = await subscribeToWebPush(profile.id);
            showToast(
              subscribed
                ? (lang === 'vi' ? 'Đã bật thông báo nền (Push)!' : 'Фоновые пуш-уведомления включены!')
                : (lang === 'vi' ? 'Đã bật thông báo!' : 'Уведомления включены!'),
              'success'
            );
            renderCurrentTab();
          } else {
            showToast(lang === 'vi' ? 'Bạn đã chặn quyền thông báo' : 'Доступ к уведомлениям отклонён', 'error');
          }
          return;
        }
        if ('_rootShowGate' in patch) root.showProfileGate = patch._rootShowGate;
        else if ('_rootSound' in patch) { root.soundEnabled = patch._rootSound; applySound(); }
        else Object.assign(profile, patch);
        saveRootState(root);
        updateTopbarAndBadges();
        showToast(t(lang, 'toastSaved'), 'success');
      },
      onExportBackup: () => {
        const blob = new Blob([JSON.stringify(root, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lumaspeak-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(t(lang, 'toastBackupExported'), 'success');
      },
      onImportBackup: (rawText) => {
        try {
          const parsed = JSON.parse(rawText);
          if (!parsed || !parsed.profiles) throw new Error('Invalid');
          root = parsed;
          saveRootState(root);
          applyTheme();
          applySound();
          showToast(t(activeProfile().lang, 'toastBackupRestored'), 'success');
          renderCurrentTab();
        } catch {
          showToast(t(lang, 'toastCodeInvalid'), 'error');
        }
      },
      onCopySyncCode: async () => {
        const code = encodeSyncCode(root);
        try {
          await navigator.clipboard.writeText(code);
          showToast(t(lang, 'toastCodeCopied'), 'success');
        } catch {
          prompt('Copy sync code:', code);
        }
      },
      onPasteSyncCode: () => {
        const code = prompt(lang === 'vi' ? 'Dán mã đồng bộ (LUMA2:...):' : 'Вставь код переноса (LUMA2:...):');
        if (!code) return;
        try {
          const parsed = decodeSyncCode(code);
          root = parsed;
          saveRootState(root);
          applyTheme();
          applySound();
          showToast(t(activeProfile().lang, 'toastBackupRestored'), 'success');
          renderCurrentTab();
        } catch {
          showToast(t(lang, 'toastCodeInvalid'), 'error');
        }
      },
      onImportLessonJson: (rawText) => {
        try {
          const parsed = JSON.parse(rawText);
          const list = Array.isArray(parsed) ? parsed : [parsed];
          let added = 0;
          for (const item of list) {
            if (item && item.id && item.title && Array.isArray(item.exercises) && item.exercises.length) {
              const normalized = { ...item, unit: 'custom', xpReward: item.xpReward || 50 };
              const idx = root.customLessons.findIndex((l) => l.id === normalized.id);
              if (idx >= 0) root.customLessons[idx] = normalized;
              else root.customLessons.push(normalized);
              added += 1;
            }
          }
          if (added > 0) {
            saveRootState(root);
            showToast(`+${added} JSON`, 'success');
            renderCurrentTab();
          }
        } catch {
          showToast('JSON error', 'error');
        }
      },
      onResetProgress: () => {
        const p = activeProfile();
        root.profiles[p.id] = createProfile({ id: p.id, name: p.name, lang: p.lang, avatarColor: p.avatarColor });
        saveRootState(root);
        showToast(t(lang, 'toastReset'), 'info');
        currentTab = 'home';
        renderCurrentTab();
      }
    });
  }
}

// Focus Timer (10-min sprint in topbar)
function updateFocusTimerUI() {
  const lbl = document.getElementById('focus-timer-label');
  const btn = document.getElementById('btn-focus-timer');
  if (lbl) {
    const m = String(Math.floor(focusSeconds / 60)).padStart(2, '0');
    const s = String(focusSeconds % 60).padStart(2, '0');
    lbl.textContent = `${m}:${s}`;
  }
  if (btn) btn.classList.toggle('timer-active', focusRunning);
}

document.getElementById('btn-focus-timer')?.addEventListener('click', () => {
  playClick();
  if (focusRunning) {
    clearInterval(focusInterval);
    focusRunning = false;
    updateFocusTimerUI();
    return;
  }
  if (focusSeconds <= 0) focusSeconds = 600;
  focusRunning = true;
  updateFocusTimerUI();
  focusInterval = setInterval(() => {
    focusSeconds -= 1;
    if (focusSeconds <= 0) {
      clearInterval(focusInterval);
      focusRunning = false;
      focusSeconds = 600;
      playVictory();
      const p = activeProfile();
      touchDailyActivity(p, 25);
      saveRootState(root);
      updateTopbarAndBadges();
      showToast(p.lang === 'vi' ? 'Hoàn thành 10 phút tập trung! +25 XP' : '10 минут фокуса завершены! +25 XP', 'success');
    }
    updateFocusTimerUI();
  }, 1000);
});

// Live Sync + Presence Heartbeat
onExternalSync((incomingRoot) => {
  root = mergeRootsClient(root, incomingRoot);
  if (!lessonOpen && currentTab !== 'chat') renderCurrentTab();
  else updateTopbarAndBadges();
});

subscribePresence(() => {
  updatePartnerTopbarPill();
});

async function syncFromServer() {
  const merged = await pullStateFromServer(root);
  if (merged) {
    root = merged;
    if (!lessonOpen && currentTab !== 'chat') renderCurrentTab();
    else updateTopbarAndBadges();
  }
}

function updateChatBadges() {
  const navB = document.getElementById('nav-chat-badge');
  const mobB = document.getElementById('mobile-chat-badge');
  [navB, mobB].forEach((b) => {
    if (!b) return;
    if (unreadChatCount > 0) {
      b.textContent = unreadChatCount;
      b.classList.remove('hidden');
    } else {
      b.classList.add('hidden');
    }
  });
}

async function pollChatNotifications() {
  try {
    const res = await fetch('./api/chat', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    const msgs = data.messages || [];
    const me = activeProfile();
    const fresh = msgs.filter((m) => m.senderId !== me.id && (m.ts || 0) > lastSeenChatTs);
    if (fresh.length > 0) {
      const latest = fresh[fresh.length - 1];
      lastSeenChatTs = latest.ts || Date.now();
      localStorage.setItem('lumaspeak_last_chat_ts', String(lastSeenChatTs));
      if (currentTab !== 'chat') {
        unreadChatCount += fresh.length;
        updateChatBadges();
        playCombo();
        const preview = latest.partnerTrans || latest.text;
        pushNotificationItem({
          id: latest.id || `msg-${latest.ts}`,
          ico: 'chat',
          title: latest.senderName || 'Partner',
          body: preview,
          tab: 'chat',
          ts: latest.ts || Date.now()
        });
        showToast(`${latest.senderName}: ${preview}`, 'info');
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification(`LumaSpeak • ${latest.senderName}`, {
            body: preview,
            icon: './assets/icon.svg'
          });
        }
      }
    }
  } catch {}
}

setInterval(syncFromServer, 8000);
setInterval(pollChatNotifications, 5000);
setInterval(() => {
  sendPresencePing({ profileId: activeProfile().id, typing: false, tab: currentTab });
}, 4000);

// Navigation & Shortcuts
document.querySelectorAll('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    playClick();
    currentTab = btn.dataset.tab;
    if (currentTab === 'chat') {
      unreadChatCount = 0;
      lastSeenChatTs = Date.now();
      localStorage.setItem('lumaspeak_last_chat_ts', String(lastSeenChatTs));
      updateChatBadges();
    }
    sendPresencePing({ profileId: activeProfile().id, typing: false, tab: currentTab });
    renderCurrentTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

document.getElementById('btn-partner-topbar')?.addEventListener('click', () => {
  playClick();
  currentTab = 'chat';
  renderCurrentTab();
});

document.getElementById('btn-cmd-palette')?.addEventListener('click', () => {
  playClick();
  launchPalette();
});

document.getElementById('btn-sidebar-toggle')?.addEventListener('click', () => {
  playClick();
  root.sidebarCollapsed = !root.sidebarCollapsed;
  saveRootState(root, { skipRemote: true });
  applySidebarState();
});

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
    e.preventDefault();
    root.sidebarCollapsed = !root.sidebarCollapsed;
    saveRootState(root, { skipRemote: true });
    applySidebarState();
  } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    launchPalette();
  }
});

document.getElementById('btn-notifs')?.addEventListener('click', (e) => {
  e.stopPropagation();
  playClick();
  notifOpen = !notifOpen;
  const box = document.getElementById('notif-dropdown');
  if (box) {
    box.classList.toggle('hidden', !notifOpen);
    if (notifOpen) renderNotifDropdown();
  }
});

document.addEventListener('click', (e) => {
  if (!notifOpen) return;
  const wrap = document.querySelector('.notif-wrap');
  if (wrap && !wrap.contains(e.target)) {
    notifOpen = false;
    document.getElementById('notif-dropdown')?.classList.add('hidden');
  }
});

document.getElementById('btn-open-gate')?.addEventListener('click', () => { playClick(); openProfileGate(); });

document.getElementById('btn-lang-toggle')?.addEventListener('click', () => {
  playClick();
  const profile = activeProfile();
  profile.lang = profile.lang === 'ru' ? 'vi' : 'ru';
  saveRootState(root);
  renderCurrentTab();
});

document.getElementById('btn-theme')?.addEventListener('click', () => {
  playClick();
  root.theme = root.theme === 'dark' ? 'light' : 'dark';
  saveRootState(root);
  applyTheme();
});

document.getElementById('btn-sound')?.addEventListener('click', () => {
  root.soundEnabled = !root.soundEnabled;
  saveRootState(root);
  applySound();
  if (root.soundEnabled) playClick();
});

document.getElementById('btn-hearts-info')?.addEventListener('click', () => {
  const p = activeProfile();
  showToast(p.unlimitedHearts ? '∞' : `${p.hearts}/${p.maxHearts}`, 'info');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js?v=30').then((reg) => {
      reg.update();
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        subscribeToWebPush(activeProfile().id);
      }
    }).catch(() => {});
  });
  navigator.serviceWorker.addEventListener('message', (ev) => {
    if (ev.data?.type === 'open-tab' && ev.data.tab) {
      currentTab = ev.data.tab;
      unreadChatCount = 0;
      updateChatBadges();
      renderCurrentTab();
    }
  });
}

hydrateStaticIcons();
applyTheme();
applySound();
applySidebarState();
updateNotifBadge();
renderCurrentTab();
syncFromServer();
sendPresencePing({ profileId: activeProfile().id, typing: false, tab: currentTab });

if (root.showProfileGate !== false && !sessionStorage.getItem('lumaspeak_gate_picked')) {
  openProfileGate();
}
