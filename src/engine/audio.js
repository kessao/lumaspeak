// Web Audio Synthesizer (zero external files) + Web Speech API TTS & Recognition

let audioCtx = null;
let soundEnabled = true;

export function setSoundEnabled(val) {
  soundEnabled = Boolean(val);
}

function getCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
  if (!soundEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

  gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.02);
}

export function playClick() {
  playTone(540, 0.05, 'triangle', 0.08);
}

export function playCorrect() {
  playTone(523.25, 0.11, 'sine', 0.14, 0);     // C5
  playTone(659.25, 0.16, 'sine', 0.15, 0.08);  // E5
}

export function playCombo() {
  playTone(523.25, 0.09, 'sine', 0.14, 0);     // C5
  playTone(659.25, 0.09, 'sine', 0.14, 0.07);  // E5
  playTone(783.99, 0.18, 'sine', 0.16, 0.14);  // G5
}

export function playWrong() {
  playTone(230, 0.14, 'sawtooth', 0.09, 0);
  playTone(185, 0.22, 'sawtooth', 0.09, 0.11);
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, 0.22, 'triangle', 0.15, i * 0.1));
}

// Text-to-Speech (English)
let cachedVoice = null;

function pickEnglishVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang === 'en-US' && /samantha|google|alex|natural|aria/i.test(v.name)) ||
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickEnglishVoice();
  };
}

// Real MP3 Audio Playback (from YouTube clips or Edge-TTS) with Web Speech API fallback
let activeAudio = null;
const missingAudioCache = new Set();

export function speakEnglish(text, rate = 0.95, audioHint = null) {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {}
    activeAudio = null;
  }

  // Determine candidate MP3 URL: explicit URL/path OR ./assets/audio/<id>.mp3
  let candidateUrl = null;
  if (audioHint) {
    candidateUrl =
      audioHint.startsWith('http') || audioHint.startsWith('./') || audioHint.startsWith('/') || audioHint.endsWith('.mp3')
        ? audioHint
        : `./assets/audio/${audioHint}.mp3`;
  }

  if (candidateUrl && !missingAudioCache.has(candidateUrl)) {
    const audio = new Audio(candidateUrl);
    audio.playbackRate = rate;
    activeAudio = audio;

    audio.play().catch(() => {
      // File missing or blocked -> cache miss and fall back to browser TTS
      missingAudioCache.add(candidateUrl);
      if (activeAudio === audio) activeAudio = null;
      speakWithBrowserTTS(text, rate);
    });
    return;
  }

  speakWithBrowserTTS(text, rate);
}

function speakWithBrowserTTS(text, rate = 0.95) {
  if (!('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;
    utter.pitch = 1.0;
    if (!cachedVoice) cachedVoice = pickEnglishVoice();
    if (cachedVoice) utter.voice = cachedVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore TTS errors
  }
}

// Speech Recognition (Optional Speaking Practice)
export function isSpeechRecognitionSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startListening({ onResult, onError, onEnd }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    onError?.('Голосовой ввод не поддерживается в этом браузере.');
    return null;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 2;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    onResult?.(transcript);
  };
  recognition.onerror = (event) => {
    onError?.(event.error === 'not-allowed' ? 'Нет доступа к микрофону.' : 'Не удалось распознать речь, попробуй ещё раз.');
  };
  recognition.onend = () => {
    onEnd?.();
  };

  recognition.start();
  return recognition;
}
