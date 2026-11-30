import type { SpeechLocale } from './civic';

export type { SpeechLocale };

export interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: {
        transcript: string;
      };
    };
  };
}

export interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const ttsAudioCache = new Map<string, string>();
let activeAbortController: AbortController | null = null;
let activeTtsAudio: HTMLAudioElement | null = null;
let activeCallbacks: { onEnd?: () => void } | null = null;
let activeSpeechToken = 0;

function pickPreferredBrowserVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: SpeechLocale,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const targetLower = targetLang.toLowerCase();
  const baseLang = targetLower.split('-')[0];
  const isIndianEnglishName = (name: string) => {
    const n = name.toLowerCase();
    return (
      n.includes('india') ||
      n.includes('indian') ||
      n.includes('ravi') ||
      n.includes('heera') ||
      n.includes('neerja') ||
      n.includes('prabhat') ||
      n.includes('rishi') ||
      n.includes('veena') ||
      n.includes('lekha') ||
      n.includes('isha') ||
      n.includes('swara') ||
      n.includes('kiran') ||
      n.includes('ananya') ||
      n.includes('sangeeta')
    );
  };

  // Exact locale match (e.g. en-IN, ta-IN, hi-IN, kn-IN, te-IN, ml-IN)
  const exactMatches = voices.filter(
    (v) => v.lang.toLowerCase().replace('_', '-') === targetLower,
  );
  if (exactMatches.length > 0) {
    if (targetLang === 'en-IN') {
      const named = exactMatches.find((v) => isIndianEnglishName(v.name));
      if (named) return named;
    }
    return exactMatches[0];
  }

  // Indian English name clues if voice lang tag omits -IN
  if (targetLang === 'en-IN') {
    const indianEnglishVoice = voices.find(
      (v) => v.lang.toLowerCase().startsWith('en') && isIndianEnglishName(v.name),
    );
    if (indianEnglishVoice) return indianEnglishVoice;

    // If no en-IN voice is installed on browser, prefer hi-IN if available before en-US
    const hiInVoice = voices.find(
      (v) => v.lang.toLowerCase().replace('_', '-') === 'hi-in',
    );
    if (hiInVoice) return hiInVoice;
  }

  // Same base language family (e.g. ta, hi, kn, te, ml, en)
  const baseMatches = voices.filter(
    (v) =>
      v.lang.toLowerCase().replace('_', '-').startsWith(`${baseLang}-`) ||
      v.lang.toLowerCase() === baseLang,
  );
  if (baseMatches.length > 0) {
    return baseMatches[0];
  }

  return null;
}

async function getBrowserVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSynthesisSupported()) return [];
  const immediate = window.speechSynthesis.getVoices();
  if (immediate.length > 0) return immediate;
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
    setTimeout(finish, 180);
  });
}

async function speakWithBrowserFallback(
  text: string,
  lang: SpeechLocale,
  token: number,
  callbacks?: { onStart?: () => void; onEnd?: () => void },
): Promise<void> {
  if (!isSpeechSynthesisSupported() || token !== activeSpeechToken) {
    callbacks?.onEnd?.();
    return;
  }
  try {
    const voices = await getBrowserVoicesAsync();
    if (token !== activeSpeechToken) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.95;

    const matchedVoice = pickPreferredBrowserVoice(voices, lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => {
      if (token === activeSpeechToken) {
        activeCallbacks = null;
        callbacks?.onEnd?.();
      }
    };
    utterance.onerror = () => {
      if (token === activeSpeechToken) {
        activeCallbacks = null;
        callbacks?.onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    if (token === activeSpeechToken) {
      activeCallbacks = null;
      callbacks?.onEnd?.();
    }
  }
}

function playAudioUrl(
  url: string,
  token: number,
  callbacks?: { onStart?: () => void; onEnd?: () => void },
): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== activeSpeechToken || typeof Audio === 'undefined') {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    activeTtsAudio = audio;

    const finish = (ok: boolean) => {
      if (activeTtsAudio === audio) {
        activeTtsAudio = null;
      }
      if (token === activeSpeechToken) {
        activeCallbacks = null;
        callbacks?.onEnd?.();
      }
      resolve(ok);
    };

    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);

    void audio.play().catch(() => {
      if (activeTtsAudio === audio) {
        activeTtsAudio = null;
      }
      resolve(false);
    });
  });
}

export function stopSpeaking(): void {
  activeSpeechToken += 1;
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // Ignore abort errors
    }
    activeAbortController = null;
  }
  if (activeTtsAudio) {
    try {
      activeTtsAudio.pause();
      activeTtsAudio.src = '';
    } catch {
      // Ignore audio cleanup errors
    }
    activeTtsAudio = null;
  }
  if (activeCallbacks?.onEnd) {
    const endCb = activeCallbacks.onEnd;
    activeCallbacks = null;
    endCb();
  }
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function speakGuidance(
  text: string,
  lang: SpeechLocale = 'en-IN',
  callbacks?: { onStart?: () => void; onEnd?: () => void },
): void {
  const cleanText = (text || '').trim();
  stopSpeaking();

  if (!cleanText) {
    callbacks?.onEnd?.();
    return;
  }

  const token = ++activeSpeechToken;
  activeCallbacks = callbacks ?? null;
  callbacks?.onStart?.();

  const cacheKey = `${lang}::${cleanText}`;
  const cachedUrl = ttsAudioCache.get(cacheKey);

  if (cachedUrl) {
    void playAudioUrl(cachedUrl, token, callbacks).then((played) => {
      if (!played && token === activeSpeechToken) {
        void speakWithBrowserFallback(cleanText, lang, token, callbacks);
      }
    });
    return;
  }

  const controller = new AbortController();
  activeAbortController = controller;

  void (async () => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, lang }),
        signal: controller.signal,
      });

      if (token !== activeSpeechToken) return;

      if (!res.ok) {
        throw new Error(`TTS endpoint returned ${res.status}`);
      }

      const wavBlob = await res.blob();
      if (token !== activeSpeechToken || wavBlob.size === 0) return;

      const objectUrl = URL.createObjectURL(wavBlob);
      ttsAudioCache.set(cacheKey, objectUrl);

      const played = await playAudioUrl(objectUrl, token, callbacks);
      if (!played && token === activeSpeechToken) {
        await speakWithBrowserFallback(cleanText, lang, token, callbacks);
      }
    } catch (err) {
      if (controller.signal.aborted || token !== activeSpeechToken) return;
      void err;
      await speakWithBrowserFallback(cleanText, lang, token, callbacks);
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    }
  })();
}
