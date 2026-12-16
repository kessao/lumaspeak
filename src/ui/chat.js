import { speakEnglish, playClick } from '../engine/audio.js';
import { sendPresencePing, getPartnerStatus, subscribePresence } from '../engine/presence.js';
import { icon, avatarBadge, flagIcon } from './icons.js';

const CHAT_STORAGE_KEY = 'lumaspeak_chat_v1';
const chatChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('lumaspeak_chat') : null;

const COUPLE_PHRASES_P1 = [
  { ru: 'Привет! Как ты?', vi: 'Chào em! Hôm nay em thế nào?', en: 'Hi! How are you doing?' },
  { ru: 'Пойдём учить английский вместе!', vi: 'Cùng anh học tiếng Anh nhé em!', en: "Let's study English together!" },
  { ru: 'Я тебя люблю', vi: 'Anh yêu em', en: 'I love you' },
  { ru: 'Скучаю по тебе', vi: 'Anh nhớ em lắm', en: 'I miss you so much' },
  { ru: 'Ты большая молодец!', vi: 'Em giỏi lắm!', en: 'You are doing amazing!' }
];

const COUPLE_PHRASES_P2 = [
  { vi: 'Chào anh! Hôm nay anh thế nào?', ru: 'Привет! Как у тебя сегодня дела?', en: 'Hi! How are you doing today?' },
  { vi: 'Cùng em học tiếng Anh nhé!', ru: 'Пойдём учить английский вместе!', en: "Let's study English together!" },
  { vi: 'Em yêu anh', ru: 'Я тебя люблю', en: 'I love you' },
  { vi: 'Em nhớ anh', ru: 'Я скучаю по тебе', en: 'I miss you' },
  { vi: 'Anh giỏi lắm!', ru: 'Ты большой молодец!', en: 'You are doing amazing!' }
];

// Living everyday couple phrasebook (flexible match ignoring punctuation/case)
const COUPLE_LIVE_DICT = [
  { ru: ['привет', 'прив', 'приветик', 'хай'], vi_p1: 'Chào em yêu!', vi_p2: 'Chào anh yêu!', ru_out: 'Привет, родной!', en: 'Hey, babe!' },
  { ru: ['как дела', 'как ты', 'как у тебя дела', 'ты как'], vi_p1: 'Em thế nào rồi?', vi_p2: 'Anh thế nào rồi?', ru_out: 'Как ты? Как дела?', en: 'How are you doing?' },
  { ru: ['что делаешь', 'чем занимаешься', 'че делаешь'], vi_p1: 'Em đang làm gì thế?', vi_p2: 'Anh đang làm gì thế?', ru_out: 'Что делаешь?', en: 'What are you up to?' },
  { ru: ['доброе утро', 'с добрым утром'], vi_p1: 'Chào buổi sáng em yêu!', vi_p2: 'Chào buổi sáng anh yêu!', ru_out: 'Доброе утро, любимый!', en: 'Good morning, love!' },
  { ru: ['спокойной ночи', 'сладких снов'], vi_p1: 'Ngủ ngon nha em yêu!', vi_p2: 'Ngủ ngon nha anh yêu!', ru_out: 'Спокойной ночи, сладких снов!', en: 'Good night, sweet dreams!' },
  { ru: ['я люблю тебя', 'люблю тебя', 'люблю'], vi_p1: 'Anh yêu em nhiều lắm', vi_p2: 'Em yêu anh nhiều lắm', ru_out: 'Я тебя очень люблю', en: 'I love you so much' },
  { ru: ['я скучаю', 'скучаю', 'очень скучаю', 'я скучаю по тебе'], vi_p1: 'Anh nhớ em quá', vi_p2: 'Em nhớ anh quá', ru_out: 'Я так по тебе скучаю', en: 'I miss you so much' },
  { ru: ['ты поела', 'ты поел', 'покушала', 'ела уже'], vi_p1: 'Em ăn cơm chưa?', vi_p2: 'Anh ăn cơm chưa?', ru_out: 'Ты уже поел?', en: 'Have you eaten yet?' },
  { ru: ['я дома', 'уже дома', 'пришел домой', 'пришла домой'], vi_p1: 'Anh về nhà rồi nè', vi_p2: 'Em về nhà rồi nè', ru_out: 'Я уже дома', en: "I'm home now" },
  { ru: ['я устал', 'я устала', 'очень устал', 'очень устала'], vi_p1: 'Anh mệt quá à', vi_p2: 'Em mệt quá à', ru_out: 'Я так устала', en: "I'm so tired" },
  { ru: ['не грусти', 'все будет хорошо', 'не переживай'], vi_p1: 'Đừng buồn nha em, có anh đây rồi', vi_p2: 'Đừng buồn nha anh, có em đây rồi', ru_out: 'Не грусти, всё будет хорошо!', en: "Don't be sad, everything will be okay" },
  { ru: ['прости', 'извини', 'прости меня'], vi_p1: 'Anh xin lỗi em nha', vi_p2: 'Em xin lỗi anh nha', ru_out: 'Прости меня, пожалуйста', en: "I'm sorry" },
  { ru: ['спасибо', 'спасибо тебе', 'благодарю'], vi_p1: 'Cảm ơn em nhiều nhé', vi_p2: 'Cảm ơn anh nhiều nhé', ru_out: 'Спасибо тебе большое!', en: 'Thank you so much!' },
  { ru: ['ты красивая', 'ты очень красивая', 'красотка'], vi_p1: 'Em xinh quá đi mất', vi_p2: 'Anh đẹp trai quá', ru_out: 'Ты такой красивый', en: 'You are so beautiful' },
  { ru: ['целую', 'целую тебя'], vi_p1: 'Hôn em một cái nè', vi_p2: 'Hôn anh một cái nè', ru_out: 'Целую тебя!', en: 'Sending you a kiss!' },
  { ru: ['обнимаю', 'обнимаю тебя'], vi_p1: 'Ôm em thật chặt nè', vi_p2: 'Ôm anh thật chặt nè', ru_out: 'Крепко тебя обнимаю!', en: 'Sending you a big hug!' },
  { ru: ['ты где', 'где ты'], vi_p1: 'Em đang ở đâu thế?', vi_p2: 'Anh đang ở đâu thế?', ru_out: 'Ты сейчас где?', en: 'Where are you right now?' },
  { ru: ['хорошо', 'ок', 'окей', 'ладно', 'давай'], vi_p1: 'Được rồi nha em', vi_p2: 'Dạ được rồi anh', ru_out: 'Хорошо, договорились!', en: 'Okay, sounds good!' },
  { ru: ['удачи', 'удачи тебе'], vi_p1: 'Chúc em may mắn nhé, cố lên!', vi_p2: 'Chúc anh may mắn nhé, cố lên!', ru_out: 'Удачи тебе, держу кулачки!', en: 'Good luck, you got this!' }
];

const VI_LIVE_MAP = {
  'anh ơi': { ru: 'Любимый, ау!', en: 'Hey, babe!' },
  'em ơi': { ru: 'Любимая, ау!', en: 'Hey, babe!' },
  'em nhớ anh': { ru: 'Я скучаю по тебе', en: 'I miss you' },
  'em nhớ anh nhiều lắm': { ru: 'Я так сильно по тебе скучаю', en: 'I miss you so much' },
  'em yêu anh': { ru: 'Я тебя люблю', en: 'I love you' },
  'em yêu anh nhiều lắm': { ru: 'Я тебя очень-очень люблю', en: 'I love you so much' },
  'thương anh': { ru: 'Очень тебя люблю и ценю', en: 'I adore you' },
  'anh ăn cơm chưa': { ru: 'Ты уже поел?', en: 'Have you eaten yet?' },
  'anh đang làm gì đó': { ru: 'Чем ты сейчас занимаешься?', en: 'What are you doing right now?' },
  'anh đang làm gì thế': { ru: 'Чем ты сейчас занимаешься?', en: 'What are you doing right now?' },
  'ngủ ngon nha': { ru: 'Спокойной ночи, сладких снов!', en: 'Good night, sleep well!' },
  'ngủ ngon nha anh': { ru: 'Спокойной ночи, родной!', en: 'Good night, my love!' },
  'chào buổi sáng anh': { ru: 'Доброе утро, любимый!', en: 'Good morning, love!' },
  'em mệt quá': { ru: 'Я так устала...', en: "I'm so tired..." },
  'em về nhà rồi': { ru: 'Я уже дома!', en: "I'm home now!" },
  'cố lên nha': { ru: 'Держись, у тебя всё получится!', en: "You've got this!" },
  'cố lên anh': { ru: 'Давай, родной, у тебя всё получится!', en: "You've got this, love!" },
  'đừng buồn nha': { ru: 'Не грусти, пожалуйста!', en: "Don't be sad!" },
  'cảm ơn anh': { ru: 'Спасибо тебе, любимый!', en: 'Thank you, love!' },
  'xin lỗi anh': { ru: 'Прости меня, пожалуйста', en: "I'm sorry, love" }
};

function normKey(str) {
  return (str || '').toLowerCase().replace(/[!?.,…~❤️🥰😘😊]+/g, '').replace(/\s+/g, ' ').trim();
}

function naturalizeCoupleTranslation(translated, targetLang, senderId) {
  if (!translated) return translated;
  let out = translated.trim();

  if (targetLang === 'vi') {
    const selfPronoun = senderId === 'p1' ? 'anh' : 'em';
    const otherPronoun = senderId === 'p1' ? 'em' : 'anh';
    const capSelf = selfPronoun[0].toUpperCase() + selfPronoun.slice(1);
    const capOther = otherPronoun[0].toUpperCase() + otherPronoun.slice(1);

    // Replace stiff machine-translated pronouns & textbook greetings with warm couple Vietnamese
    out = out
      .replace(/^Xin chào\b/i, `Chào ${otherPronoun}`)
      .replace(/\bChúc ngủ ngon\b/gi, `Ngủ ngon nha ${otherPronoun}`)
      .replace(/\bChào buổi sáng\b/gi, `Chào buổi sáng ${otherPronoun} yêu`)
      .replace(/\bCảm ơn bạn\b/gi, `Cảm ơn ${otherPronoun} nhé`)
      .replace(/\bXin lỗi bạn\b/gi, `${capSelf} xin lỗi ${otherPronoun} nha`)
      .replace(/(^|[^\p{L}])Tôi(?=[^\p{L}]|$)/gu, `$1${capSelf}`)
      .replace(/(^|[^\p{L}])tôi(?=[^\p{L}]|$)/gu, `$1${selfPronoun}`)
      .replace(/(^|[^\p{L}])Mình(?=[^\p{L}]|$)/gu, `$1${capSelf}`)
      .replace(/(^|[^\p{L}])mình(?=[^\p{L}]|$)/gu, `$1${selfPronoun}`)
      .replace(/(^|[^\p{L}])Bạn(?=[^\p{L}]|$)/gu, `$1${capOther}`)
      .replace(/(^|[^\p{L}])bạn(?=[^\p{L}]|$)/gu, `$1${otherPronoun}`)
      .replace(/(^|[^\p{L}])Cậu(?=[^\p{L}]|$)/gu, `$1${capOther}`)
      .replace(/(^|[^\p{L}])cậu(?=[^\p{L}]|$)/gu, `$1${otherPronoun}`)
      .replace(/\bngười yêu ơi\b/gi, `${otherPronoun} yêu ơi`);
  } else if (targetLang === 'ru') {
    // Fix Google Translate's literal Vietnamese kinship translations ("старший брат" / "младшая сестра") & stiff "Вы"
    out = out
      .replace(/\b[Ээ]й,?\s+старший брат\b/g, 'Родной')
      .replace(/\b[Сс]таршего брата\b/g, 'тебя')
      .replace(/\b[Сс]таршему брату\b/g, 'тебе')
      .replace(/\b[Сс]тарший брат\b/g, 'ты')
      .replace(/\b[Мм]ладшая сестра\b/g, 'я')
      .replace(/\b[Мм]ладшую сестру\b/g, 'меня')
      .replace(/\b[Мм]ладшей сестре\b/g, 'мне')
      .replace(/(^|[^\p{L}])Вы(?=[^\p{L}]|$)/gu, '$1Ты')
      .replace(/(^|[^\p{L}])вы(?=[^\p{L}]|$)/gu, '$1ты')
      .replace(/(^|[^\p{L}])Вас(?=[^\p{L}]|$)/gu, '$1Тебя')
      .replace(/(^|[^\p{L}])вас(?=[^\p{L}]|$)/gu, '$1тебя')
      .replace(/(^|[^\p{L}])Вам(?=[^\p{L}]|$)/gu, '$1Тебе')
      .replace(/(^|[^\p{L}])вам(?=[^\p{L}]|$)/gu, '$1тебе')
      .replace(/(^|[^\p{L}])Ваш(?=[^\p{L}]|$)/gu, '$1Твой')
      .replace(/(^|[^\p{L}])ваш(?=[^\p{L}]|$)/gu, '$1твой')
      .replace(/(^|[^\p{L}])Ваша(?=[^\p{L}]|$)/gu, '$1Твоя')
      .replace(/(^|[^\p{L}])ваша(?=[^\p{L}]|$)/gu, '$1твоя')
      .replace(/(^|[^\p{L}])Ваше(?=[^\p{L}]|$)/gu, '$1Твоё')
      .replace(/(^|[^\p{L}])ваше(?=[^\p{L}]|$)/gu, '$1твоё')
      .replace(/(^|[^\p{L}])Вами(?=[^\p{L}]|$)/gu, '$1Тобой')
      .replace(/(^|[^\p{L}])вами(?=[^\p{L}]|$)/gu, '$1тобой')
      .replace(/\b(Ты|ты) делаете\b/g, '$1 делаешь')
      .replace(/\b(Ты|ты) хотите\b/g, '$1 хочешь')
      .replace(/\b(Ты|ты) можете\b/g, '$1 можешь')
      .replace(/\b(Ты|ты) знаете\b/g, '$1 знаешь')
      .replace(/\b(Ты|ты) ели\b/g, '$1 ел');
    // Capitalize first letter cleanly
    if (out.length > 0) out = out[0].toUpperCase() + out.slice(1);
  }
  return out;
}

function detectLang(text) {
  if (/[а-яА-ЯёЁ]/.test(text)) return 'ru';
  if (/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(text)) return 'vi';
  return 'en';
}

async function freeTranslateText(text, source, target, senderId = 'p1') {
  if (!text.trim() || source === target) return text;
  const low = text.trim().toLowerCase();
  const key = normKey(text);

  // 1. Check living couple phrasebook for ultra-natural daily phrases
  if (source === 'vi' && VI_LIVE_MAP[key] && VI_LIVE_MAP[key][target]) {
    return VI_LIVE_MAP[key][target];
  }
  const liveHit = COUPLE_LIVE_DICT.find((item) => item.ru.includes(key));
  if (liveHit) {
    if (target === 'vi') return senderId === 'p2' ? liveHit.vi_p2 : liveHit.vi_p1;
    if (target === 'en') return liveHit.en;
    if (target === 'ru') return liveHit.ru_out;
  }

  const bank = senderId === 'p2' ? [...COUPLE_PHRASES_P2, ...COUPLE_PHRASES_P1] : [...COUPLE_PHRASES_P1, ...COUPLE_PHRASES_P2];
  const hit = bank.find((p) =>
    p.ru.toLowerCase() === low || p.vi.toLowerCase() === low || p.en.toLowerCase() === low
  );
  if (hit && hit[target]) return hit[target];

  try {
    const res = await fetch('./api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source, target })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.translated) return naturalizeCoupleTranslation(data.translated, target, senderId);
    }
  } catch {}

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const tText = data?.responseData?.translatedText || '';
      if (tText && !tText.toUpperCase().includes('MYMEMORY WARNING')) {
        return naturalizeCoupleTranslation(tText.trim(), target, senderId);
      }
    }
  } catch {}

  return '';
}

function loadLocalChat() {
  try { return JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '[]'); } catch { return []; }
}

function saveLocalChat(msgs) {
  try { localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(msgs.slice(-150))); } catch {}
}

export function renderChatView(container, { root, profile, onSaveVocab }) {
  const lang = profile.lang || 'ru';
  const partner = Object.values(root.profiles).find((p) => p.id !== profile.id);
  let messages = loadLocalChat();
  let draft = '';
  let sending = false;
  let pollTimer = null;
  let typingTimeout = null;
  let unsubPresence = null;

  async function pullChat() {
    try {
      const res = await fetch('./api/chat', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          const changed = JSON.stringify(data.messages) !== JSON.stringify(messages);
          if (changed) {
            messages = data.messages;
            saveLocalChat(messages);
            drawMessagesOnly();
          }
        }
      }
    } catch {}
  }

  function updatePartnerPresenceUI() {
    const statusEl = container.querySelector('#chat-partner-status');
    const typingEl = container.querySelector('#chat-typing-row');
    if (!partner) return;
    const st = getPartnerStatus(partner.id);
    if (statusEl) {
      statusEl.className = `chat-presence-pill ${st.online ? 'is-online' : ''}`;
      statusEl.innerHTML = `<span class="presence-dot"></span><span>${partner.name} • ${
        st.typing
          ? (lang === 'vi' ? 'đang nhập...' : 'печатает...')
          : st.online
            ? (lang === 'vi' ? 'Đang hoạt động' : 'В сети')
            : (lang === 'vi' ? 'Ngoại tuyến' : 'Не в сети')
      }</span>`;
    }
    if (typingEl) {
      typingEl.classList.toggle('hidden', !st.typing);
    }
  }

  async function reactToMessage(messageId, reaction) {
    playClick();
    // Optimistic local toggle
    messages = messages.map((m) => {
      if (m.id !== messageId) return m;
      const reacts = { ...(m.reactions || {}) };
      const list = [...(reacts[reaction] || [])];
      const idx = list.indexOf(profile.id);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(profile.id);
      reacts[reaction] = list;
      return { ...m, reactions: reacts };
    });
    saveLocalChat(messages);
    drawMessagesOnly();

    try {
      await fetch('./api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'react', messageId, reaction, profileId: profile.id })
      });
    } catch {}
  }

  async function sendMessage(textToSend) {
    const clean = (textToSend ?? draft).trim();
    if (!clean || sending) return;
    sending = true;
    draft = '';
    sendPresencePing({ profileId: profile.id, typing: false, tab: 'chat' });
    draw();

    const srcLang = detectLang(clean);
    const partnerLang = srcLang === 'ru' ? 'vi' : 'ru';

    const [partnerTrans, enTrans] = await Promise.all([
      freeTranslateText(clean, srcLang, partnerLang, profile.id),
      srcLang === 'en' ? Promise.resolve(clean) : freeTranslateText(clean, srcLang, 'en', profile.id)
    ]);

    const msg = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: profile.id,
      senderName: profile.name,
      senderLang: srcLang,
      text: clean,
      partnerLang,
      partnerTrans: partnerTrans || '',
      enTrans: enTrans || '',
      reactions: {},
      ts: Date.now()
    };

    messages = [...messages, msg];
    saveLocalChat(messages);
    if (chatChannel) {
      try { chatChannel.postMessage({ type: 'chat-update', messages }); } catch {}
    }

    try {
      const res = await fetch('./api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msg)
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          messages = data.messages;
          saveLocalChat(messages);
        }
      }
    } catch {}

    sending = false;
    draw();
    scrollToBottom();
  }

  function scrollToBottom() {
    const list = container.querySelector('#chat-messages');
    if (list) list.scrollTop = list.scrollHeight;
  }

  function renderMessagesHtml() {
    if (!messages.length) {
      return `
        <div class="chat-empty">
          <span class="icon-badge">${icon('chat', 22)}</span>
          <h3>${lang === 'vi' ? 'Bắt đầu trò chuyện song ngữ!' : 'Начните общаться на двух языках!'}</h3>
          <p class="muted-sm">
            ${lang === 'vi'
              ? 'Gõ tiếng Việt — tin nhắn tự động dịch sang tiếng Nga cho Alex VÀ kèm câu tiếng Anh chuẩn có phát âm!'
              : 'Пиши по-русски — сообщение автоматически переведётся на вьетнамский для Miu И покажет английский вариант с озвучкой!'}
          </p>
        </div>
      `;
    }

    return messages.map((m) => {
      const isMe = m.senderId === profile.id;
      const senderProf = root.profiles[m.senderId] || { id: m.senderId, name: m.senderName, lang: m.senderLang };
      const timeStr = new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const reacts = m.reactions || {};
      const heartCnt = (reacts.heart || []).length;
      const flameCnt = (reacts.flame || []).length;

      return `
        <div class="chat-row ${isMe ? 'chat-me' : 'chat-other'}">
          ${!isMe ? avatarBadge(senderProf, 32) : ''}
          <div class="chat-bubble ${isMe ? 'bubble-me' : 'bubble-other'}">
            <div class="chat-bubble-top">
              <span class="chat-sender">${escapeHtml(senderProf.name)}</span>
              <span class="chat-time">${timeStr}</span>
            </div>
            <div class="chat-orig">${escapeHtml(m.text)}</div>
            ${m.partnerTrans ? `
              <div class="chat-trans-row">
                ${flagIcon(m.partnerLang, 14)}
                <span>${escapeHtml(m.partnerTrans)}</span>
              </div>
            ` : ''}
            ${m.enTrans ? `
              <div class="chat-en-row">
                <button class="chat-speak-btn" data-chat-speak="${encodeURIComponent(m.enTrans)}" title="Listen">${icon('volume', 13)}</button>
                <span class="chat-en-tag">EN</span>
                <span style="flex:1">${escapeHtml(m.enTrans)}</span>
                <button class="chat-speak-btn" data-chat-save="${encodeURIComponent(JSON.stringify({ en: m.enTrans, ru: m.senderLang === 'ru' ? m.text : m.partnerTrans, vi: m.senderLang === 'vi' ? m.text : m.partnerTrans }))}" title="${lang === 'vi' ? 'Lưu câu này' : 'Сохранить фразу'}">${icon('bookmark', 13)}</button>
              </div>
            ` : ''}
            <div class="chat-react-bar">
              <button class="react-pill ${(reacts.heart || []).includes(profile.id) ? 'react-on' : ''}" data-react-id="${m.id}" data-react-type="heart">
                ${icon('heart', 12)} ${heartCnt || ''}
              </button>
              <button class="react-pill ${(reacts.flame || []).includes(profile.id) ? 'react-on' : ''}" data-react-id="${m.id}" data-react-type="flame">
                ${icon('flame', 12)} ${flameCnt || ''}
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function bindMessageActions(scope) {
    scope.querySelectorAll('[data-chat-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakEnglish(decodeURIComponent(btn.dataset.chatSpeak), profile.ttsRate || 0.95));
    });
    scope.querySelectorAll('[data-chat-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        try { onSaveVocab?.(JSON.parse(decodeURIComponent(btn.dataset.chatSave))); } catch {}
      });
    });
    scope.querySelectorAll('[data-react-id]').forEach((btn) => {
      btn.addEventListener('click', () => reactToMessage(btn.dataset.reactId, btn.dataset.reactType));
    });
  }

  function drawMessagesOnly() {
    const list = container.querySelector('#chat-messages');
    if (!list) return;
    list.innerHTML = renderMessagesHtml();
    bindMessageActions(list);
    scrollToBottom();
  }

  function draw() {
    container.innerHTML = `
      <div class="page-narrow chat-page">
        <div class="page-header chat-head-row">
          <div>
            <h1><span class="icon-badge icon-badge-amber">${icon('chat', 20)}</span> ${lang === 'vi' ? 'Chat đôi + Dịch tự động' : 'Чат для двоих + Автопереводчик'}</h1>
            <p class="muted-sm">${lang === 'vi' ? 'Tự động dịch Nga ↔ Việt + tiếng Anh miễn phí' : 'Бесплатный автоперевод RU ↔ VI + английский вариант с озвучкой'}</p>
          </div>
          <div id="chat-partner-status" class="chat-presence-pill"></div>
        </div>

        <div class="card chat-shell">
          <div class="chat-messages" id="chat-messages">
            ${renderMessagesHtml()}
          </div>

          <div class="chat-typing-banner hidden" id="chat-typing-row">
            <span class="typing-dots"><i></i><i></i><i></i></span>
            <span>${partner?.name || 'Partner'} ${lang === 'vi' ? 'đang nhập tin nhắn...' : 'печатает...'}</span>
          </div>

          <div class="chat-quick-bar">
            ${(profile.id === 'p2' || lang === 'vi' ? COUPLE_PHRASES_P2 : COUPLE_PHRASES_P1).map((p) => {
              const txt = lang === 'vi' ? p.vi : p.ru;
              return `<button class="chat-quick-chip" data-quick="${encodeURIComponent(txt)}">${txt}</button>`;
            }).join('')}
          </div>

          <div class="chat-input-bar">
            <input
              type="text"
              id="chat-input"
              class="search-input"
              placeholder="${lang === 'vi' ? 'Nhắn tin (Việt / Nga / Anh)...' : 'Сообщение (RU / VI / EN)...'}"
              value="${escapeHtml(draft)}"
              ${sending ? 'disabled' : ''}
            />
            <button class="btn btn-primary chat-send-btn" id="chat-send" aria-label="Send" ${sending ? 'disabled' : ''}>
              ${icon('send', 17)}
            </button>
          </div>
        </div>
      </div>
    `;

    bindMessageActions(container);
    updatePartnerPresenceUI();
    scrollToBottom();

    const inp = container.querySelector('#chat-input');
    inp?.addEventListener('input', (e) => {
      draft = e.target.value;
      sendPresencePing({ profileId: profile.id, typing: draft.trim().length > 0, tab: 'chat' });
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {
        sendPresencePing({ profileId: profile.id, typing: false, tab: 'chat' });
      }, 2800);
    });
    inp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); sendMessage(); }
    });

    container.querySelector('#chat-send')?.addEventListener('click', () => sendMessage());
    container.querySelectorAll('[data-quick]').forEach((btn) => {
      btn.addEventListener('click', () => { playClick(); sendMessage(decodeURIComponent(btn.dataset.quick)); });
    });
  }

  if (chatChannel) {
    chatChannel.onmessage = (ev) => {
      if (ev.data?.type === 'chat-update' && Array.isArray(ev.data.messages)) {
        messages = ev.data.messages;
        drawMessagesOnly();
      }
    };
  }

  unsubPresence = subscribePresence(() => updatePartnerPresenceUI());
  draw();
  pullChat();

  pollTimer = setInterval(() => {
    if (!document.getElementById('chat-messages')) {
      clearInterval(pollTimer);
      unsubPresence?.();
      return;
    }
    pullChat();
    updatePartnerPresenceUI();
  }, 3000);
}

function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
