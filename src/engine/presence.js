// Real-Time Partner Online Presence & Typing Indicator (server.py + BroadcastChannel)

const presenceChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('lumaspeak_presence') : null;
let presenceMap = {};
let listeners = [];

export function subscribePresence(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter((x) => x !== fn); };
}

function notify() {
  for (const fn of listeners) {
    try { fn(presenceMap); } catch {}
  }
}

export function getPresenceMap() {
  return presenceMap;
}

export function getPartnerStatus(profileId) {
  const info = presenceMap[profileId];
  if (!info) return { online: false, typing: false, tab: 'home' };
  const ageSec = (Date.now() / 1000) - (info.lastSeen || 0);
  return {
    online: Boolean(info.online) && ageSec < 18,
    typing: Boolean(info.typing) && ageSec < 7,
    tab: info.tab || 'home'
  };
}

export async function sendPresencePing({ profileId, typing = false, tab = 'home' }) {
  const nowSec = Date.now() / 1000;
  presenceMap[profileId] = { online: true, typing, tab, lastSeen: nowSec };

  if (presenceChannel) {
    try {
      presenceChannel.postMessage({ profileId, online: true, typing, tab, lastSeen: nowSec });
    } catch {}
  }

  try {
    const res = await fetch('./api/presence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, typing, tab })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.presence) {
        presenceMap = { ...presenceMap, ...data.presence };
        notify();
      }
    }
  } catch {}
}

if (presenceChannel) {
  presenceChannel.onmessage = (ev) => {
    const d = ev.data;
    if (d && d.profileId) {
      presenceMap[d.profileId] = d;
      notify();
    }
  };
}
