import { t } from '../i18n/translations.js';

const STORAGE_KEY = 'lumaspeak_root_v2';
const LEGACY_KEY = 'orange_english_state_v1';

export const RANK_THRESHOLDS = [
  { minXp: 0, icon: 'sparkles' },
  { minXp: 150, icon: 'rocket' },
  { minXp: 400, icon: 'bolt' },
  { minXp: 800, icon: 'book' },
  { minXp: 1400, icon: 'flame' },
  { minXp: 2200, icon: 'crown' },
  { minXp: 3500, icon: 'trophy' }
];

export const ACHIEVEMENTS = [
  {
    id: 'first_lesson',
    title: { ru: 'Первый шаг', vi: 'Bước khởi đầu' },
    desc: { ru: 'Пройти свой первый урок', vi: 'Hoàn thành bài học đầu tiên' },
    icon: 'target',
    check: (p) => Object.keys(p.completedLessons).length >= 1
  },
  {
    id: 'perfect_lesson',
    title: { ru: 'Идеальный автоматизм', vi: 'Phản xạ hoàn hảo' },
    desc: { ru: 'Пройти урок со 100% точностью', vi: 'Đạt độ chính xác 100% trong 1 bài' },
    icon: 'sparkles',
    check: (p) => Object.values(p.completedLessons).some((l) => l.bestAccuracy === 100)
  },
  {
    id: 'streak_3',
    title: { ru: 'В ритме', vi: 'Giữ vững nhịp độ' },
    desc: { ru: 'Заниматься 3 дня подряд', vi: 'Học liên tục 3 ngày' },
    icon: 'flame',
    check: (p) => p.streak >= 3
  },
  {
    id: 'xp_500',
    title: { ru: 'Полтысячи XP', vi: 'Cột mốc 500 XP' },
    desc: { ru: 'Набрать 500 очков опыта', vi: 'Tích luỹ đủ 500 XP' },
    icon: 'bolt',
    check: (p) => p.xp >= 500
  },
  {
    id: 'boss_slayer',
    title: { ru: 'Победитель контрольной', vi: 'Chinh phục bài thi' },
    desc: { ru: 'Пройти любой Босс-уровень', vi: 'Vượt qua bất kỳ bài thi thử nào' },
    icon: 'crown',
    check: (p) => Boolean(p.completedLessons['l7-boss-ps'] || p.completedLessons['l15-final-boss'] || p.completedLessons['l18-a2-boss'])
  },
  {
    id: 'srs_master',
    title: { ru: 'Железная память', vi: 'Trí nhớ siêu phàm' },
    desc: { ru: 'Довести 20 фраз до уровня 3+ в SRS', vi: 'Đưa 20 câu lên cấp độ 3+ trong SRS' },
    icon: 'brain',
    check: (p) => Object.values(p.srs).filter((c) => c.level >= 3).length >= 20
  },
  {
    id: 'block_complete',
    title: { ru: 'Мастер A0–A2!', vi: 'Chinh phục A0–A2!' },
    desc: { ru: 'Завершить все 18 уроков курса', vi: 'Hoàn thành cả 18 bài học của khoá' },
    icon: 'trophy',
    check: (p) => Object.keys(p.completedLessons).length >= 18
  }
];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayStr() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createProfile({ id, name, lang = 'ru', avatarColor = null, goalText = '' }) {
  return {
    id,
    name,
    lang,
    avatarColor: avatarColor || (lang === 'vi' ? 'rose' : 'cobalt'),
    avatarUrl: null,
    goalText,
    xp: 0,
    todayXp: 0,
    todayAnswered: 0,
    todayReviews: 0,
    questClaimedDate: null,
    bestBlitzScore: 0,
    todayDate: todayStr(),
    dailyGoal: 100,
    streak: 0,
    lastActiveDate: null,
    activityDays: [],
    hearts: 5,
    maxHearts: 5,
    unlimitedHearts: false,
    autoSpeak: true,
    ttsRate: 0.95,
    savedVocab: [],
    completedLessons: {},
    inProgressLesson: null,
    srs: {},
    unlockedAchievements: [],
    totalCorrect: 0,
    totalAnswered: 0,
    updatedAt: Date.now()
  };
}

export function createDefaultRoot() {
  return {
    version: 4,
    activeProfileId: 'p1',
    showProfileGate: true,
    soundEnabled: true,
    theme: 'light',
    customLessons: [],
    duoProgress: {},
    profiles: {
      p1: createProfile({ id: 'p1', name: 'Alex', lang: 'ru', avatarColor: 'cobalt', goalText: 'Свободный английский' }),
      p2: createProfile({ id: 'p2', name: 'Miu', lang: 'vi', avatarColor: 'rose', goalText: 'Giao tiếp tự tin mỗi ngày' })
    }
  };
}

function normalizeProfile(raw, fallback) {
  const merged = { ...fallback, ...raw };
  if (merged.id === 'p1' && merged.name === 'Я') merged.name = 'Alex';
  if (merged.id === 'p2' && merged.name === 'Em yêu') merged.name = 'Miu';
  const today = todayStr();
  if (merged.todayDate !== today) {
    merged.todayDate = today;
    merged.todayXp = 0;
    merged.todayAnswered = 0;
    merged.todayReviews = 0;
    if (merged.hearts < merged.maxHearts) merged.hearts = merged.maxHearts;
  }
  if (merged.lastActiveDate && merged.lastActiveDate !== today && merged.lastActiveDate !== yesterdayStr()) {
    merged.streak = 0;
  }
  if (remoteRoot.duoProgress) {
    merged.duoProgress = { ...(merged.duoProgress || {}) };
    for (const [lid, rVal] of Object.entries(remoteRoot.duoProgress)) {
      const lVal = merged.duoProgress[lid];
      if (!lVal) {
        merged.duoProgress[lid] = rVal;
      } else {
        const union = [...new Set([...(lVal.completedSteps || []), ...(rVal.completedSteps || [])])];
        merged.duoProgress[lid] = {
          completedSteps: union,
          completed: Boolean(lVal.completed || rVal.completed),
          updatedAt: Math.max(lVal.updatedAt || 0, rVal.updatedAt || 0)
        };
      }
    }
  }
  return merged;
}

export function mergeRootsClient(localRoot, remoteRoot) {
  if (!remoteRoot || !remoteRoot.profiles) return localRoot;
  const merged = { ...localRoot, profiles: { ...localRoot.profiles } };
  for (const [pid, rProf] of Object.entries(remoteRoot.profiles)) {
    const lProf = merged.profiles[pid];
    if (!lProf) {
      merged.profiles[pid] = normalizeProfile(rProf, createProfile({ id: pid, name: rProf.name || 'User', lang: rProf.lang || 'ru' }));
      continue;
    }
    const rTs = rProf.updatedAt || 0;
    const lTs = lProf.updatedAt || 0;
    if (rTs > lTs || (rTs === lTs && (rProf.xp || 0) > (lProf.xp || 0))) {
      merged.profiles[pid] = normalizeProfile(rProf, lProf);
    }
  }
  if (Array.isArray(remoteRoot.customLessons) && remoteRoot.customLessons.length) {
    const map = new Map((merged.customLessons || []).map((l) => [l.id, l]));
    remoteRoot.customLessons.forEach((l) => { if (l?.id) map.set(l.id, l); });
    merged.customLessons = [...map.values()];
  }
  if (remoteRoot.duoProgress) {
    merged.duoProgress = { ...(merged.duoProgress || {}) };
    for (const [lid, rVal] of Object.entries(remoteRoot.duoProgress)) {
      const lVal = merged.duoProgress[lid];
      if (!lVal) {
        merged.duoProgress[lid] = rVal;
      } else {
        const union = [...new Set([...(lVal.completedSteps || []), ...(rVal.completedSteps || [])])];
        merged.duoProgress[lid] = {
          completedSteps: union,
          completed: Boolean(lVal.completed || rVal.completed),
          updatedAt: Math.max(lVal.updatedAt || 0, rVal.updatedAt || 0)
        };
      }
    }
  }
  return merged;
}

export function loadRootState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const def = createDefaultRoot();
      const root = { ...def, ...parsed, profiles: {} };
      const rawProfiles = parsed.profiles || def.profiles;
      for (const [id, prof] of Object.entries(rawProfiles)) {
        const fb = def.profiles[id] || createProfile({ id, name: prof.name || 'User', lang: prof.lang || 'ru' });
        root.profiles[id] = normalizeProfile(prof, fb);
      }
      if (!root.profiles[root.activeProfileId]) {
        root.activeProfileId = Object.keys(root.profiles)[0] || 'p1';
      }
      return root;
    }

    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    const root = createDefaultRoot();
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      root.soundEnabled = legacy.soundEnabled ?? true;
      root.theme = legacy.theme || 'light';
      root.customLessons = legacy.customLessons || [];
      root.profiles.p1 = normalizeProfile(
        {
          xp: legacy.xp || 0,
          todayXp: legacy.todayXp || 0,
          todayDate: legacy.todayDate || todayStr(),
          dailyGoal: legacy.dailyGoal || 100,
          streak: legacy.streak || 0,
          lastActiveDate: legacy.lastActiveDate || null,
          hearts: legacy.hearts ?? 5,
          unlimitedHearts: legacy.unlimitedHearts ?? false,
          autoSpeak: legacy.autoSpeak ?? true,
          completedLessons: legacy.completedLessons || {},
          srs: legacy.srs || {},
          unlockedAchievements: legacy.unlockedAchievements || [],
          totalCorrect: legacy.totalCorrect || 0,
          totalAnswered: legacy.totalAnswered || 0
        },
        root.profiles.p1
      );
      saveRootState(root);
    }
    return root;
  } catch {
    return createDefaultRoot();
  }
}

// Instant BroadcastChannel + Server Sync
const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('lumaspeak_sync') : null;
let serverSyncAvailable = true;
let syncTimer = null;

export function saveRootState(root, { skipRemote = false } = {}) {
  const active = getActiveProfile(root);
  if (active) active.updatedAt = Date.now();

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(root));
  } catch {}

  if (syncChannel && !skipRemote) {
    try { syncChannel.postMessage({ type: 'state-update', root }); } catch {}
  }

  if (serverSyncAvailable && !skipRemote) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => pushStateToServer(root), 180);
  }
}

async function pushStateToServer(root) {
  try {
    const res = await fetch('./api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(root)
    });
    if (!res.ok) {
      if (res.status === 404 || res.status === 405) serverSyncAvailable = false;
      return;
    }
    const merged = await res.json();
    if (merged && merged.profiles) {
      const updated = mergeRootsClient(root, merged);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  } catch {
    // Offline or static hosting — silently keep localStorage
  }
}

export async function pullStateFromServer(currentRoot) {
  if (!serverSyncAvailable) return null;
  try {
    const res = await fetch('./api/state', { cache: 'no-store' });
    if (!res.ok) {
      if (res.status === 404) serverSyncAvailable = false;
      return null;
    }
    const remote = await res.json();
    if (remote && remote.profiles) {
      const merged = mergeRootsClient(currentRoot, remote);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      if (remoteRoot.duoProgress) {
    merged.duoProgress = { ...(merged.duoProgress || {}) };
    for (const [lid, rVal] of Object.entries(remoteRoot.duoProgress)) {
      const lVal = merged.duoProgress[lid];
      if (!lVal) {
        merged.duoProgress[lid] = rVal;
      } else {
        const union = [...new Set([...(lVal.completedSteps || []), ...(rVal.completedSteps || [])])];
        merged.duoProgress[lid] = {
          completedSteps: union,
          completed: Boolean(lVal.completed || rVal.completed),
          updatedAt: Math.max(lVal.updatedAt || 0, rVal.updatedAt || 0)
        };
      }
    }
  }
  return merged;
    }
    // Server empty -> seed it with our local state
    await pushStateToServer(currentRoot);
    return null;
  } catch {
    return null;
  }
}

export function onExternalSync(callback) {
  if (syncChannel) {
    syncChannel.onmessage = (ev) => {
      if (ev.data?.type === 'state-update' && ev.data.root) {
        callback(ev.data.root);
      }
    };
  }
  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEY && ev.newValue) {
      try { callback(JSON.parse(ev.newValue)); } catch {}
    }
  });
}

export function getActiveProfile(root) {
  return root.profiles[root.activeProfileId] || Object.values(root.profiles)[0];
}

export function touchDailyActivity(profile, xpEarned = 0) {
  const today = todayStr();
  if (profile.todayDate !== today) {
    profile.todayDate = today;
    profile.todayXp = 0;
  }
  profile.xp += xpEarned;
  profile.todayXp += xpEarned;
  profile.updatedAt = Date.now();

  if (xpEarned > 0) {
    if (profile.lastActiveDate === yesterdayStr()) {
      profile.streak += 1;
    } else if (profile.lastActiveDate !== today) {
      profile.streak = Math.max(1, profile.streak);
    }
    profile.lastActiveDate = today;
    if (!Array.isArray(profile.activityDays)) profile.activityDays = [];
    if (!profile.activityDays.includes(today)) {
      profile.activityDays.push(today);
      profile.activityDays = profile.activityDays.slice(-30);
    }
  }
  return checkAchievements(profile);
}

export function checkAchievements(profile) {
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if (!profile.unlockedAchievements.includes(ach.id) && ach.check(profile)) {
      profile.unlockedAchievements.push(ach.id);
      newlyUnlocked.push(ach);
    }
  }
  return newlyUnlocked;
}

export function getRank(xp, lang = 'ru') {
  const names = t(lang, 'ranks');
  let idx = 0;
  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (xp >= RANK_THRESHOLDS[i].minXp) idx = i;
  }
  const current = { ...RANK_THRESHOLDS[idx], title: names[idx] || names[0] };
  const next = RANK_THRESHOLDS[idx + 1]
    ? { ...RANK_THRESHOLDS[idx + 1], title: names[idx + 1] }
    : null;
  return { current, next };
}

export function encodeSyncCode(root) {
  const json = JSON.stringify(root);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return 'LUMA2:' + btoa(bin);
}

export function decodeSyncCode(code) {
  const trimmed = (code || '').trim();
  if (!trimmed.startsWith('LUMA2:')) throw new Error('Invalid prefix');
  const bin = atob(trimmed.slice(6));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json);
  if (!parsed || !parsed.profiles) throw new Error('Invalid payload');
  return parsed;
}
