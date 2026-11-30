import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Sparkles,
  Save,
  AlertCircle,
  Play,
  Pause,
  Zap,
} from 'lucide-react';
import {
  SPEECH_LANGUAGES,
  getSpeechLocaleForUiLang,
  matchQuickCommand,
  resolveComplaintAudioTarget,
  type QuickCommandAction,
  type SpeechLanguageCode,
  type UiLanguage,
} from '../lib/civic';
import { UI_COPY } from '../lib/i18n';
import {
  getSpeechRecognitionConstructor,
  speakGuidance,
  stopSpeaking,
  type BrowserSpeechRecognition,
} from '../lib/speech';
import { IssuePhotoUploader } from './IssuePhotoUploader';

interface VoiceHeroCardProps {
  uiLang: UiLanguage;
  transcript: string;
  onTranscriptChange: (value: string) => void;
  speechLang: SpeechLanguageCode;
  onSpeechLangChange: (lang: SpeechLanguageCode) => void;
  recordedAudioUrl: string | null;
  onRecordedAudioChange: (url: string | null) => void;
  photoDataUrl: string;
  photoCaption: string;
  onPhotoChange: (next: { photoDataUrl: string; photoCaption: string }) => void;
  onAnalyze: () => void;
  onContinueManual: () => void;
  onSaveOffline: () => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  offlineSavedNotice: string | null;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  quickCommandsEnabled: boolean;
  onQuickCommandsEnabledChange: (enabled: boolean) => void;
  onQuickCommand: (action: QuickCommandAction) => void;
  quickCommandNotice: string | null;
  startRecordingSignal?: number;
}

const WAVE_HEIGHTS_LEFT = [14, 26, 40, 22, 48, 30, 18, 36, 20];
const WAVE_HEIGHTS_RIGHT = [20, 36, 18, 30, 48, 22, 40, 26, 14];

const SAMPLE_INPUTS: { label: string; lang: SpeechLanguageCode; text: string }[] = [
  {
    label: 'Tanglish (Streetlight)',
    lang: 'auto',
    text: 'Enga street-la moonu naala streetlight work aagala, bus stop pakkathula irukku.',
  },
  {
    label: 'தமிழ் (குப்பை)',
    lang: 'ta-IN',
    text: 'எங்கள் தெருவில் கடந்த நான்கு நாட்களாக குப்பை வண்டி வரவில்லை, குப்பைத் தொட்டி நிரம்பி வழிகிறது.',
  },
  {
    label: 'हिन्दी (पानी)',
    lang: 'hi-IN',
    text: 'इंदिरानगर चौथे क्रॉस में दो दिन से पीने का पानी नहीं आ रहा है, पाइपलाइन लीक हो रही है।',
  },
  {
    label: 'ಕನ್ನಡ (ರಸ್ತೆ)',
    lang: 'kn-IN',
    text: 'ಶಾಲೆಯ ಗೇಟ್ ಮುಂದೆ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ, ಮಳೆ ನೀರು ನಿಂತು ಬೈಕ್‌ಗಳು ಜಾರುತ್ತಿವೆ.',
  },
  {
    label: 'తెలుగు (వీధి దీపం)',
    lang: 'te-IN',
    text: 'మా వీధిలో బస్ స్టాప్ దగ్గర మూడు రోజులుగా వీధి దీపం వెలగడం లేదు.',
  },
  {
    label: 'മലയാളം (റോഡ്)',
    lang: 'ml-IN',
    text: 'സ്കൂൾ ഗേറ്റിന് മുന്നിൽ വലിയ കുഴിയുണ്ട്, മഴവെള്ളം കെട്ടിനിന്ന് ബൈക്കുകൾ തെന്നി വീഴുന്നു.',
  },
];

export function VoiceHeroCard({
  uiLang,
  transcript,
  onTranscriptChange,
  speechLang,
  onSpeechLangChange,
  recordedAudioUrl,
  onRecordedAudioChange,
  photoDataUrl,
  photoCaption,
  onPhotoChange,
  onAnalyze,
  onContinueManual,
  onSaveOffline,
  isAnalyzing,
  errorMessage,
  offlineSavedNotice,
  textareaRef,
  quickCommandsEnabled,
  onQuickCommandsEnabledChange,
  onQuickCommand,
  quickCommandNotice,
  startRecordingSignal = 0,
}: VoiceHeroCardProps) {
  const copy = UI_COPY[uiLang];
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [micStatusNote, setMicStatusNote] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isSpeakingTranscript, setIsSpeakingTranscript] = useState(false);
  const [quickHeardText, setQuickHeardText] = useState('');
  const [quickMicNote, setQuickMicNote] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const quickRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const transcriptSnapshotRef = useRef(transcript);
  const isRecordingRef = useRef(isRecording);
  const quickCommandsEnabledRef = useRef(quickCommandsEnabled);
  const onQuickCommandRef = useRef(onQuickCommand);
  const onQuickCommandsEnabledChangeRef = useRef(onQuickCommandsEnabledChange);
  const lastTriggerAtRef = useRef(0);
  const prevStartSignalRef = useRef(startRecordingSignal);

  useEffect(() => {
    transcriptSnapshotRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    quickCommandsEnabledRef.current = quickCommandsEnabled;
  }, [quickCommandsEnabled]);

  useEffect(() => {
    onQuickCommandRef.current = onQuickCommand;
    onQuickCommandsEnabledChangeRef.current = onQuickCommandsEnabledChange;
  }, [onQuickCommand, onQuickCommandsEnabledChange]);

  const stopQuickListener = () => {
    if (quickRecRef.current) {
      const rec = quickRecRef.current;
      quickRecRef.current = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // Ignore abort errors
      }
    }
  };

  const stopMediaCapture = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
        return;
      } catch {
        // Fall through to track cleanup if stop fails
      }
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
      stopQuickListener();
      stopMediaCapture();
    };
  }, []);

  useEffect(() => {
    if (!quickCommandsEnabled || isRecording) {
      stopQuickListener();
      return;
    }

    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      setQuickMicNote(
        'Live voice triggers require browser speech recognition. Tap any Quick Command chip below instead.',
      );
      return;
    }

    let disposed = false;
    let restartTimer: ReturnType<typeof setTimeout> | null = null;
    setQuickMicNote(null);

    const startQuickSession = () => {
      if (disposed || !quickCommandsEnabledRef.current || isRecordingRef.current) return;
      stopQuickListener();

      try {
        const rec = new SpeechRec();
        const selected = SPEECH_LANGUAGES.find((l) => l.code === speechLang);
        rec.lang = selected?.recognitionLocale || getSpeechLocaleForUiLang(uiLang);
        rec.continuous = true;
        rec.interimResults = true;

        rec.onresult = (event) => {
          if (disposed || isRecordingRef.current) return;
          let latestText = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const segment = event.results[i][0]?.transcript || '';
            if (segment) {
              latestText = segment.trim();
            }
          }
          if (!latestText) return;
          setQuickHeardText(latestText);
          const matched = matchQuickCommand(latestText);
          if (matched && Date.now() - lastTriggerAtRef.current > 1800) {
            lastTriggerAtRef.current = Date.now();
            setQuickHeardText('');
            stopQuickListener();
            onQuickCommandRef.current(matched);
          }
        };

        rec.onerror = (event) => {
          if (disposed) return;
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            stopQuickListener();
            onQuickCommandsEnabledChangeRef.current(false);
            setQuickMicNote(
              'Microphone permission was blocked for Quick Commands. Allow mic access or tap any Quick Command chip below.',
            );
          }
        };

        rec.onend = () => {
          if (disposed) return;
          if (quickCommandsEnabledRef.current && !isRecordingRef.current) {
            restartTimer = setTimeout(() => {
              startQuickSession();
            }, 350);
          }
        };

        quickRecRef.current = rec;
        rec.start();
      } catch {
        // Ignore transient recognition restart error
      }
    };

    startQuickSession();

    return () => {
      disposed = true;
      if (restartTimer) clearTimeout(restartTimer);
      stopQuickListener();
    };
  }, [quickCommandsEnabled, isRecording, speechLang, uiLang]);

  const startMediaCapture = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      recorder.onstop = () => {
        if (audioChunksRef.current.length > 0) {
          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          const url = URL.createObjectURL(blob);
          onRecordedAudioChange(url);
        }
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start(250);
    } catch {
      // Mic audio recording optional if SpeechRecognition handles permission/fallback
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    stopMediaCapture();
    setIsRecording(false);
    setInterimText('');
  };

  const startRecording = () => {
    setMicStatusNote(null);
    setQuickMicNote(null);
    stopQuickListener();
    stopSpeaking();
    setIsSpeakingTranscript(false);
    const SpeechRec = getSpeechRecognitionConstructor();

    if (!SpeechRec) {
      setMicStatusNote(
        uiLang === 'ta'
          ? 'இந்த உலாவியில் நேரடி மைக் பேச்சு ஆதரவு இல்லை. Wispr Flow அல்லது கீழே உள்ள பெட்டியில் தட்டச்சு செய்யவும்.'
          : 'Live browser speech recognition is not available here. You can dictate directly using Wispr Flow or type in the box below.',
      );
      textareaRef.current?.focus();
      return;
    }

    try {
      const recognition = new SpeechRec();
      const selected = SPEECH_LANGUAGES.find((l) => l.code === speechLang);
      recognition.lang = selected?.recognitionLocale || 'en-IN';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const segment = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalChunk += segment + ' ';
          } else {
            interimChunk += segment;
          }
        }
        if (finalChunk.trim()) {
          const base = transcriptSnapshotRef.current.trim();
          const combined = base ? `${base} ${finalChunk.trim()}` : finalChunk.trim();
          onTranscriptChange(combined);
        }
        setInterimText(interimChunk);
      };

      recognition.onerror = (event) => {
        setIsRecording(false);
        setInterimText('');
        stopMediaCapture();
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicStatusNote(
            uiLang === 'ta'
              ? 'மைக் அனுமதி மறுக்கப்பட்டது. Wispr Flow மூலம் பேசவும் அல்லது கீழே தட்டச்சு செய்யவும்.'
              : 'Microphone permission was blocked. Please allow mic access, dictate via Wispr Flow, or type your complaint in the box below.',
          );
        } else if (event.error === 'no-speech') {
          setMicStatusNote(
            uiLang === 'ta'
              ? 'குரல் கேட்கவில்லை. மீண்டும் மைக்கைத் தட்டிப் பேசவும் அல்லது தட்டச்சு செய்யவும்.'
              : 'No speech detected. Tap the microphone again or type in the box below.',
          );
        } else {
          setMicStatusNote(
            uiLang === 'ta'
              ? 'மைக் இணைப்பில் சிக்கல். Wispr Flow அல்லது தட்டச்சு மூலம் தொடரலாம்.'
              : `Voice capture interrupted (${event.error}). You can dictate via Wispr Flow or type directly below.`,
          );
        }
        textareaRef.current?.focus();
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimText('');
        stopMediaCapture();
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
      void startMediaCapture();
    } catch {
      setIsRecording(false);
      stopMediaCapture();
      setMicStatusNote(
        'Could not start browser microphone capture. Dictate via Wispr Flow or type in the box below.',
      );
      textareaRef.current?.focus();
    }
  };

  useEffect(() => {
    if (startRecordingSignal && startRecordingSignal !== prevStartSignalRef.current) {
      prevStartSignalRef.current = startRecordingSignal;
      if (!isRecordingRef.current) {
        startRecording();
      }
    }
  });

  const handleReadGuidance = () => {
    const guidanceMap: Record<UiLanguage, string> = {
      en: 'Welcome to NammaVoice. Tap the microphone button and describe your street or neighbourhood issue in your own words.',
      ta: 'வணக்கம். நம்ம வாய்ஸ் மூலம் புகார் அளிக்க மைக் பொத்தானைத் தட்டி உங்கள் தெருப் பிரச்சனையைப் பேசுங்கள்.',
      hi: 'नमस्ते। NammaVoice में शिकायत दर्ज करने के लिए माइक बटन दबाएं और अपनी गली की समस्या बताएं।',
      kn: 'ನಮಸ್ಕಾರ. NammaVoice ಮೂಲಕ ದೂರು ನೀಡಲು ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ಬೀದಿಯ ಸಮಸ್ಯೆಯನ್ನು ತಿಳಿಸಿ.',
      te: 'నమస్కారం. NammaVoice ద్వారా ఫిర్యాదు చేయడానికి మైక్ నొక్కి మీ వీధి సమస్యను చెప్పండి.',
      ml: 'നമസ്കാരം. NammaVoice വഴി പരാതി നൽകാൻ മൈക്ക് ബട്ടൺ അമർത്തി നിങ്ങളുടെ തെരുവിലെ പ്രശ്നം പറയൂ.',
    };
    speakGuidance(guidanceMap[uiLang], getSpeechLocaleForUiLang(uiLang));
  };

  const handleToggleRecordedPlayback = () => {
    const el = audioElementRef.current;
    if (!el || !recordedAudioUrl) return;
    if (isPlayingAudio) {
      el.pause();
      setIsPlayingAudio(false);
    } else {
      void el.play().then(
        () => setIsPlayingAudio(true),
        () => setIsPlayingAudio(false),
      );
    }
  };

  const handleListenBackTranscript = () => {
    if (!transcript.trim()) return;
    if (isSpeakingTranscript) {
      stopSpeaking();
      setIsSpeakingTranscript(false);
      return;
    }
    const target = resolveComplaintAudioTarget({
      transcript,
      speechLang,
      uiLang,
    });
    speakGuidance(transcript, target.speechLocale, {
      onStart: () => setIsSpeakingTranscript(true),
      onEnd: () => setIsSpeakingTranscript(false),
    });
  };

  const displayValue = interimText
    ? `${transcript}${transcript ? ' ' : ''}${interimText}`
    : transcript;

  return (
    <section
      aria-label="Voice Complaint Recorder"
      className="nv-voice-card-surface relative flex h-full flex-col justify-between rounded-2xl p-4 shadow-sm sm:p-6"
    >
      {/* Top row: status + Voice Guidance */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
          <span
            aria-hidden="true"
            className={`inline-block h-3 w-3 rounded-full ${
              isRecording ? 'bg-[#DC2626]' : 'bg-[#B47B32]'
            }`}
          />
          <span>{isRecording ? copy.micListening : copy.micTapToSpeak}</span>
        </div>

        <button
          type="button"
          onClick={handleReadGuidance}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border-2 border-[#0F172A]/20 bg-white/85 px-3 py-1.5 text-sm font-bold text-[#0F172A] transition-colors hover:bg-white"
        >
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{copy.readAloudLabel}</span>
        </button>
      </div>

      {/* Central Mic + Waveform Visualizer */}
      <div className="my-3.5 flex flex-col items-center justify-center gap-3">
        <div className="flex w-full items-center justify-center gap-3 sm:gap-5">
          {/* Left Waveform Bars */}
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            {WAVE_HEIGHTS_LEFT.map((h, idx) => (
              <span
                key={`wl-${idx}`}
                style={{
                  height: `${h}px`,
                  animationDelay: `${idx * 75}ms`,
                }}
                className={`nv-wave-bar w-1.5 rounded-full ${
                  isRecording
                    ? 'nv-wave-bar-live bg-[#DC2626]'
                    : 'bg-[#C89246]'
                }`}
              />
            ))}
          </div>

          {/* Primary Microphone Button */}
          <div className="relative flex items-center justify-center">
            {isRecording && (
              <>
                <span
                  aria-hidden="true"
                  className="nv-animate-ring absolute h-20 w-20 rounded-full border-4 border-[#DC2626]/50"
                />
                <span
                  aria-hidden="true"
                  className="nv-animate-ring-delayed absolute h-20 w-20 rounded-full border-4 border-[#DC2626]/35"
                />
              </>
            )}

            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              aria-label={isRecording ? copy.micStopAndReview : copy.micTapToSpeak}
              aria-pressed={isRecording}
              className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] ${
                isRecording ? 'nv-mic-recording' : 'nv-mic-idle'
              }`}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/80">
                {isRecording ? (
                  <Square className="h-7 w-7 fill-white text-white" aria-hidden="true" />
                ) : (
                  <Mic className="h-8 w-8 text-white" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>

          {/* Right Waveform Bars */}
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            {WAVE_HEIGHTS_RIGHT.map((h, idx) => (
              <span
                key={`wr-${idx}`}
                style={{
                  height: `${h}px`,
                  animationDelay: `${idx * 85}ms`,
                }}
                className={`nv-wave-bar w-1.5 rounded-full ${
                  isRecording
                    ? 'nv-wave-bar-live bg-[#DC2626]'
                    : 'bg-[#C89246]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* High-contrast Stop & Review Pill when recording */}
        {isRecording && (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex min-h-[60px] items-center gap-2 rounded-full bg-[#1E293B] px-7 py-3 text-lg font-bold text-white shadow-md transition-colors hover:bg-[#0F172A]"
          >
            <Square className="h-5 w-5 fill-white" aria-hidden="true" />
            <span>{copy.micStopAndReview}</span>
          </button>
        )}

        {/* Speech Input Language Selector */}
        <div className="w-full">
          <div
            role="radiogroup"
            aria-label={copy.speakInLabel}
            className="flex flex-wrap items-center justify-center gap-1.5"
          >
            {SPEECH_LANGUAGES.map((lang) => {
              const selected = speechLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSpeechLangChange(lang.code)}
                  className={`min-h-[40px] whitespace-nowrap rounded-full border-2 px-3 py-1 text-sm font-bold transition-colors ${
                    selected
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#CBD5E1] bg-white/90 text-[#0F172A] hover:bg-white'
                  }`}
                >
                  {lang.labelEn} {lang.code !== 'auto' ? `· ${lang.labelNative}` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Commands Idle Voice Trigger Bar */}
        <div className="w-full rounded-xl border-2 border-[#CBD5E1] bg-white/95 px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={quickCommandsEnabled}
              onClick={() => {
                setQuickMicNote(null);
                setQuickHeardText('');
                onQuickCommandsEnabledChange(!quickCommandsEnabled);
              }}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border-2 px-3 py-1 text-xs font-extrabold transition-colors ${
                quickCommandsEnabled
                  ? 'border-[#15803D] bg-[#DCFCE7] text-[#15803D]'
                  : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F172A]'
              }`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.quickCommandsLabel}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                  isRecording
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : quickCommandsEnabled
                      ? 'bg-[#15803D] text-white'
                      : 'bg-slate-200 text-[#334155]'
                }`}
              >
                {isRecording
                  ? copy.quickCommandsPaused
                  : quickCommandsEnabled
                    ? copy.quickCommandsListening
                    : copy.quickCommandsOff}
              </span>
            </button>

            {quickCommandsEnabled && !isRecording && quickHeardText && (
              <span className="truncate text-xs font-semibold text-[#334155]">
                {copy.quickCommandsHeard}{' '}
                <span className="font-bold text-[#0F172A]">“{quickHeardText}”</span>
              </span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#334155]">{copy.quickCommandsHint}</span>
            <button
              type="button"
              onClick={() =>
                onQuickCommand({
                  type: 'report_category',
                  category: 'Roads and potholes',
                  label: 'Roads & Potholes',
                  matchedTrigger: 'report a pothole',
                  spokenText: 'Report a pothole',
                })
              }
              className="min-h-[32px] whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#1D4ED8] hover:bg-blue-50"
            >
              “{copy.quickCmdPothole}”
            </button>
            <button
              type="button"
              onClick={() =>
                onQuickCommand({
                  type: 'open_dashboard',
                  label: 'Track Complaints Dashboard',
                  matchedTrigger: 'check my status',
                })
              }
              className="min-h-[32px] whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#1D4ED8] hover:bg-blue-50"
            >
              “{copy.quickCmdStatus}”
            </button>
            <button
              type="button"
              onClick={() =>
                onQuickCommand({
                  type: 'report_category',
                  category: 'Streetlights and electricity',
                  label: 'Streetlights',
                  matchedTrigger: 'report streetlight',
                  spokenText: 'Report streetlight',
                })
              }
              className="min-h-[32px] whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#1D4ED8] hover:bg-blue-50"
            >
              “{copy.quickCmdStreetlight}”
            </button>
            <button
              type="button"
              onClick={() =>
                onQuickCommand({
                  type: 'report_category',
                  category: 'Garbage collection and sanitation',
                  label: 'Garbage & Sanitation',
                  matchedTrigger: 'report garbage',
                  spokenText: 'Report garbage',
                })
              }
              className="min-h-[32px] whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#1D4ED8] hover:bg-blue-50"
            >
              “{copy.quickCmdGarbage}”
            </button>
          </div>
        </div>
      </div>

      {/* Frosted Transcript / Wispr Flow Dictation Box */}
      <div className="nv-frosted-transcript rounded-2xl p-3.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="nv-voice-transcript"
            className="text-sm font-bold text-[#0F172A]"
          >
            🎙️ {copy.dictationBadge}
          </label>
          <div className="flex items-center gap-3">
            {transcript.trim() && (
              <button
                type="button"
                onClick={handleListenBackTranscript}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-bold text-[#0F172A] hover:border-[#0F172A]"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                <span>
                  {isSpeakingTranscript ? copy.stopAudioLabel : copy.listenBackLabel}
                </span>
              </button>
            )}
            {transcript && (
              <button
                type="button"
                onClick={() => {
                  onTranscriptChange('');
                  onRecordedAudioChange(null);
                  stopSpeaking();
                  setIsSpeakingTranscript(false);
                }}
                className="text-sm font-semibold text-[#334155] underline hover:text-[#0F172A]"
              >
                {copy.clearLabel}
              </button>
            )}
          </div>
        </div>

        <textarea
          ref={textareaRef}
          id="nv-voice-transcript"
          rows={2}
          value={displayValue}
          onChange={(e) => onTranscriptChange(e.target.value)}
          placeholder={copy.transcriptPlaceholder}
          className="w-full resize-y rounded-xl border border-slate-300 bg-white/95 p-3 text-lg font-medium leading-snug text-[#0F172A] placeholder:text-[#475569] focus:border-[#1D4ED8] focus:outline-none"
        />

        {/* Recorded Microphone Audio Playback */}
        {recordedAudioUrl && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9A75C] bg-[#F5E6D3]/60 px-3 py-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleRecordedPlayback}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E293B]"
              >
                {isPlayingAudio ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {isPlayingAudio ? copy.pauseRecordingLabel : copy.playRecordingLabel}
                </span>
              </button>
              <audio
                ref={audioElementRef}
                src={recordedAudioUrl}
                controls
                onEnded={() => setIsPlayingAudio(false)}
                onPause={() => setIsPlayingAudio(false)}
                onPlay={() => setIsPlayingAudio(true)}
                className="h-9 max-w-[200px]"
                aria-label="Recorded voice response playback"
              />
            </div>
            <button
              type="button"
              onClick={() => onRecordedAudioChange(null)}
              className="text-xs font-bold text-[#334155] underline hover:text-[#0F172A]"
            >
              {copy.discardAudioLabel}
            </button>
          </div>
        )}

        {/* Sample Voice Helpers (clearly labelled for testing) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-[#334155]">
            {copy.trySampleLabel}:
          </span>
          {SAMPLE_INPUTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                onSpeechLangChange(sample.lang);
                onTranscriptChange(sample.text);
                setMicStatusNote(null);
              }}
              className="min-h-[36px] whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-slate-50"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Issue Photo Uploader */}
      <div className="mt-2.5">
        <IssuePhotoUploader
          uiLang={uiLang}
          photoDataUrl={photoDataUrl}
          photoCaption={photoCaption}
          onChange={onPhotoChange}
          compact
        />
      </div>

      {/* Honest Microphone / Quick Command / Validation / Offline Notices */}
      {quickCommandNotice && (
        <div
          role="status"
          className="mt-2.5 flex items-start gap-2 rounded-xl border-2 border-[#1D4ED8]/35 bg-[#DBEAFE] p-3 text-sm font-semibold text-[#0F172A]"
        >
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
          <span>{quickCommandNotice}</span>
        </div>
      )}

      {quickMicNote && (
        <div
          role="status"
          className="mt-2.5 flex items-start gap-2 rounded-xl border-2 border-[#B45309]/40 bg-[#FEF3C7] p-3 text-sm font-semibold text-[#0F172A]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
          <span>{quickMicNote}</span>
        </div>
      )}

      {micStatusNote && (
        <div
          role="status"
          className="mt-2.5 flex items-start gap-2 rounded-xl border-2 border-[#B45309]/40 bg-[#FEF3C7] p-3 text-sm font-semibold text-[#0F172A]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
          <span>{micStatusNote}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-2.5 flex flex-col gap-2 rounded-xl border-2 border-[#DC2626]/40 bg-red-50 p-3 text-sm font-semibold text-[#991B1B]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          {transcript.trim().length >= 8 && (
            <div>
              <button
                type="button"
                onClick={onContinueManual}
                className="min-h-[40px] rounded-lg border border-[#0F172A] bg-white px-3 py-1.5 text-sm font-bold text-[#0F172A] hover:bg-slate-50"
              >
                Continue to Location &amp; Manual Review →
              </button>
            </div>
          )}
        </div>
      )}

      {offlineSavedNotice && (
        <div
          role="status"
          className="mt-2.5 rounded-xl border-2 border-[#15803D]/40 bg-[#DCFCE7] p-3 text-sm font-semibold text-[#15803D]"
        >
          {offlineSavedNotice}
        </div>
      )}

      {/* Primary Action Row */}
      <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="inline-flex min-h-[60px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1D4ED8] px-5 py-3 text-lg font-bold text-white shadow-sm transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-65"
        >
          <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{isAnalyzing ? copy.analyzingBtn : copy.analyzeBtn}</span>
        </button>

        <button
          type="button"
          onClick={onSaveOffline}
          className="inline-flex min-h-[60px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#0F172A] bg-white px-5 py-3 text-base font-bold text-[#0F172A] transition-colors hover:bg-slate-50"
        >
          <Save className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{copy.saveOfflineBtn}</span>
        </button>
      </div>
    </section>
  );
}
