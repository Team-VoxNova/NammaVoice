import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Droplets,
  HelpCircle,
  LampFloor,
  Mic,
  Route,
  Trash2,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import {
  CIVIC_CATEGORIES,
  buildQuickCategoryAnalysis,
  getCategoryDisplay,
  getDepartmentForCategory,
  getRegionalLanguageName,
  getSmartDepartmentRecommendation,
  getSpeechLangCodeForUiLang,
  getSpeechLocaleForUiLang,
  loadOfflineDrafts,
  normalizeCivicCategory,
  removeOfflineDraft,
  saveOfflineDraft,
  validateTranscriptInput,
  type CivicCategory,
  type ComplaintLocation,
  type ComplaintRecord,
  type ComplaintStatus,
  type OfflineDraft,
  type QuickCommandAction,
  type SpeechLanguageCode,
  type StructuredComplaintAnalysis,
  type UiLanguage,
} from './lib/civic';
import { UI_COPY } from './lib/i18n';
import { speakGuidance, stopSpeaking } from './lib/speech';
import { Header } from './components/Header';
import { VoiceHeroCard } from './components/VoiceHeroCard';
import { ComplaintWorkflow, type WorkflowStage } from './components/ComplaintWorkflow';
import { TrackingDashboard } from './components/TrackingDashboard';

const INITIAL_LOCATION: ComplaintLocation = {
  address: '',
  landmark: '',
  lat: null,
  lng: null,
  source: 'manual',
};

function renderCategoryIcon(category: CivicCategory) {
  switch (category) {
    case 'Streetlights and electricity':
      return <LampFloor className="h-7 w-7 text-[#1E3A8A]" aria-hidden="true" />;
    case 'Roads and potholes':
      return <Route className="h-7 w-7 text-[#1E3A8A]" aria-hidden="true" />;
    case 'Garbage collection and sanitation':
      return <Trash2 className="h-7 w-7 text-[#1E3A8A]" aria-hidden="true" />;
    case 'Water supply':
      return <Droplets className="h-7 w-7 text-[#1E3A8A]" aria-hidden="true" />;
    case 'Drainage and sewage':
      return <Waves className="h-7 w-7 text-[#1E3A8A]" aria-hidden="true" />;
    case 'Public infrastructure':
      return <Building2 className="h-7 w-7 text-[#1E3A8A]" aria-hidden="true" />;
    default:
      return <HelpCircle className="h-7 w-7 text-[#1E3A8A]" aria-hidden="true" />;
  }
}

export default function App() {
  const [uiLang, setUiLang] = useState<UiLanguage>('en');
  const [activeView, setActiveView] = useState<'home' | 'workflow' | 'dashboard'>('home');
  const [workflowStage, setWorkflowStage] = useState<WorkflowStage>('understand');

  const [transcript, setTranscript] = useState('');
  const [speechLang, setSpeechLang] = useState<SpeechLanguageCode>('auto');
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [offlineSavedNotice, setOfflineSavedNotice] = useState<string | null>(null);

  const [analysis, setAnalysis] = useState<StructuredComplaintAnalysis | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [location, setLocation] = useState<ComplaintLocation>(INITIAL_LOCATION);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<ComplaintRecord | null>(null);
  const [registryNotice, setRegistryNotice] = useState<string | null>(null);

  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [isLoadingComplaints, setIsLoadingComplaints] = useState(true);
  const [offlineDrafts, setOfflineDrafts] = useState<OfflineDraft[]>(() => loadOfflineDrafts());
  const [quickCommandsEnabled, setQuickCommandsEnabled] = useState(false);
  const [quickCommandNotice, setQuickCommandNotice] = useState<string | null>(null);
  const [startRecordingSignal, setStartRecordingSignal] = useState(0);

  const handleRecordedAudioChange = (nextUrl: string | null) => {
    setRecordedAudioUrl((prev) => {
      if (prev && prev !== nextUrl) {
        URL.revokeObjectURL(prev);
      }
      return nextUrl;
    });
  };

  const transcriptRef = useRef<HTMLTextAreaElement | null>(null);
  const howItWorksRef = useRef<HTMLElement | null>(null);

  const copy = UI_COPY[uiLang];

  const handleChangeUiLang = (nextLang: UiLanguage) => {
    setUiLang(nextLang);
    setSpeechLang(getSpeechLangCodeForUiLang(nextLang));
  };

  const fetchComplaints = async () => {
    setIsLoadingComplaints(true);
    try {
      const res = await fetch('/api/complaints');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.complaints)) {
          setComplaints(data.complaints);
        }
      }
    } catch {
      // Keep existing list on temporary error
    } finally {
      setIsLoadingComplaints(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const focusVoiceInput = (presetTranscript?: string) => {
    setActiveView('home');
    setAnalyzeError(null);
    setOfflineSavedNotice(null);
    if (presetTranscript && !transcript.trim()) {
      setTranscript(presetTranscript);
    }
    setTimeout(() => {
      transcriptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      transcriptRef.current?.focus();
    }, 60);
  };

  const runAnalysis = async (
    textToAnalyze: string,
    followUpAnswer?: string,
    previousAnalysis?: StructuredComplaintAnalysis,
  ) => {
    const check = validateTranscriptInput(textToAnalyze);
    if (!check.valid) {
      setAnalyzeError(check.reason || 'Please speak or enter your issue first.');
      return;
    }

    setAnalyzeError(null);
    setOfflineSavedNotice(null);
    if (followUpAnswer) {
      setIsRefining(true);
    } else {
      setIsAnalyzing(true);
    }

    try {
      const res = await fetch('/api/analyze-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: textToAnalyze,
          speechLang,
          uiLang,
          followUpAnswer,
          previousAnalysis,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAnalyzeError(data.error || 'Could not understand the complaint right now.');
        return;
      }

      const nextAnalysis = data.analysis as StructuredComplaintAnalysis;
      setAnalysis(nextAnalysis);

      if (nextAnalysis.locationMentioned && !location.address.trim()) {
        setLocation((prev) => ({
          ...prev,
          address: nextAnalysis.locationMentioned,
        }));
      }

      if (!followUpAnswer) {
        setWorkflowStage('understand');
        setActiveView('workflow');
      }
    } catch {
      setAnalyzeError(
        'Network error while connecting to NammaVoice AI. You can still Save Draft Offline.',
      );
    } finally {
      setIsAnalyzing(false);
      setIsRefining(false);
    }
  };

  const handleSaveOffline = () => {
    setAnalyzeError(null);
    const check = validateTranscriptInput(transcript);
    if (!check.valid) {
      setAnalyzeError(check.reason || 'Please speak or type your issue before saving offline.');
      return;
    }
    const draft: OfflineDraft = {
      draftId: `DRAFT-${Date.now()}`,
      savedAt: new Date().toISOString(),
      transcript: transcript.trim(),
      speechLang,
      analysis: analysis ?? undefined,
      location,
      ...(photoDataUrl ? { photoDataUrl } : {}),
      ...(photoCaption ? { photoCaption } : {}),
    };
    const next = saveOfflineDraft(draft);
    setOfflineDrafts(next);
    setOfflineSavedNotice(
      uiLang === 'ta'
        ? 'உங்கள் புகார் ஆஃப்லைனில் சாதனத்தில் சேமிக்கப்பட்டது. Track My Complaints பக்கத்தில் எப்போது வேண்டுமானாலும் தொடரலாம்.'
        : uiLang === 'ml'
          ? 'നിങ്ങളുടെ പരാതി ഈ ഉപകരണത്തിൽ ഓഫ്‌ലൈനായി സേവ് ചെയ്തിട്ടുണ്ട്. Track Complaints പേജിൽ നിന്ന് എപ്പോൾ വേണമെങ്കിലും തുടരാം.'
          : 'Saved offline on this device. You can resume and submit anytime from Track My Complaints.',
    );
  };

  const handleSubmitComplaint = async (): Promise<ComplaintRecord | null> => {
    if (!analysis) return null;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: analysis.title,
          category: analysis.category,
          department: analysis.department,
          originalTranscript: transcript.trim(),
          detectedLanguage: analysis.detectedLanguage,
          englishDescription: analysis.englishDescription,
          regionalDescription: analysis.regionalDescription,
          regionalLanguageName: analysis.regionalLanguageName,
          location,
          durationMentioned: analysis.durationMentioned,
          urgency: analysis.urgency,
          photoDataUrl,
          photoCaption,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit complaint.');
        return null;
      }
      const created = data.complaint as ComplaintRecord;
      setComplaints((prev) => [created, ...prev]);
      setSubmittedRecord(created);
      setRegistryNotice(data.registryNotice || null);
      setWorkflowStage('submitted');
      return created;
    } catch {
      setSubmitError('Network error while submitting complaint.');
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateComplaint = async (
    id: string,
    payload: {
      status?: ComplaintStatus;
      resolvedByCitizen?: boolean;
      escalationEntry?: { note: string; message: string };
    },
  ) => {
    const res = await fetch(`/api/complaints/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c.id === id ? (data.complaint as ComplaintRecord) : c)),
        );
      }
    }
  };

  const handleStartNew = () => {
    setTranscript('');
    handleRecordedAudioChange(null);
    setPhotoDataUrl('');
    setPhotoCaption('');
    setAnalysis(null);
    setLocation(INITIAL_LOCATION);
    setSubmittedRecord(null);
    setRegistryNotice(null);
    setSubmitError(null);
    setAnalyzeError(null);
    setOfflineSavedNotice(null);
    setWorkflowStage('understand');
    setActiveView('home');
  };

  const handleSyncOfflineDraft = (draft: OfflineDraft) => {
    setTranscript(draft.transcript);
    setSpeechLang(draft.speechLang);
    setLocation(draft.location || INITIAL_LOCATION);
    setPhotoDataUrl(draft.photoDataUrl || '');
    setPhotoCaption(draft.photoCaption || '');
    const updated = removeOfflineDraft(draft.draftId);
    setOfflineDrafts(updated);
    setActiveView('home');
    setTimeout(() => {
      runAnalysis(draft.transcript);
    }, 80);
  };

  const handleContinueManual = () => {
    const trimmed = transcript.trim();
    const category = normalizeCivicCategory(trimmed);
    const regionalLang = getRegionalLanguageName(uiLang, speechLang);
    const smartTargetLang: UiLanguage =
      speechLang === 'ta-IN'
        ? 'ta'
        : speechLang === 'hi-IN'
          ? 'hi'
          : speechLang === 'kn-IN'
            ? 'kn'
            : speechLang === 'te-IN'
              ? 'te'
              : speechLang === 'ml-IN'
                ? 'ml'
                : uiLang === 'en'
                  ? 'ta'
                  : uiLang;
    const smartDept = getSmartDepartmentRecommendation(category, smartTargetLang);
    setAnalyzeError(null);
    setAnalysis({
      detectedLanguage:
        speechLang === 'ta-IN'
          ? 'Tamil'
          : speechLang === 'hi-IN'
            ? 'Hindi'
            : speechLang === 'kn-IN'
              ? 'Kannada'
              : speechLang === 'te-IN'
                ? 'Telugu'
                : speechLang === 'ml-IN'
                  ? 'Malayalam'
                  : 'Citizen Input (Manual Mode)',
      title: trimmed.length > 64 ? `${trimmed.slice(0, 61)}...` : trimmed,
      category,
      department: getDepartmentForCategory(category),
      recommendedDepartmentRegional: smartDept.departmentRegional,
      departmentReasoning: smartDept.reasoningRegional,
      departmentReasoningEnglish: smartDept.reasoningEn,
      departmentConfidence: smartDept.confidence,
      locationMentioned: '',
      durationMentioned: '',
      urgency: 'Medium',
      englishDescription: trimmed,
      regionalDescription: trimmed,
      regionalLanguageName: regionalLang,
      missingInformation: [],
      followUpQuestion: '',
      followUpQuestionTamil: '',
    });
    setWorkflowStage('location');
    setActiveView('workflow');
  };

  const handleQuickCommand = (action: QuickCommandAction) => {
    setAnalyzeError(null);
    setOfflineSavedNotice(null);

    if (action.type === 'open_dashboard') {
      setQuickCommandNotice(`Quick Command: “${action.matchedTrigger}” → Opened Track Complaints`);
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action.type === 'report_category') {
      stopSpeaking();
      const spoken = action.spokenText.trim();
      if (!transcript.trim()) {
        setTranscript(spoken);
      }
      const draftAnalysis = buildQuickCategoryAnalysis(action.category, uiLang, spoken);
      setAnalysis(draftAnalysis);
      setQuickCommandNotice(`Quick Command: “${action.matchedTrigger}” → Jumped to ${action.label}`);
      setWorkflowStage('understand');
      setActiveView('workflow');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action.type === 'switch_language') {
      handleChangeUiLang(action.lang);
      setQuickCommandNotice(`Quick Command: “${action.matchedTrigger}” → Language set to ${action.label}`);
      return;
    }

    if (action.type === 'voice_guide') {
      const guidanceMap: Record<UiLanguage, string> = {
        en: 'Welcome to NammaVoice. Tap the microphone button and describe your street or neighbourhood issue in your own words.',
        ta: 'வணக்கம். நம்ம வாய்ஸ் மூலம் புகார் அளிக்க மைக் பொத்தானைத் தட்டி உங்கள் தெருப் பிரச்சனையைப் பேசுங்கள்.',
        hi: 'नमस्ते। NammaVoice में शिकायत दर्ज करने के लिए माइक बटन दबाएं और अपनी गली की समस्या बताएं।',
        kn: 'ನಮಸ್ಕಾರ. NammaVoice ಮೂಲಕ ದೂರು ನೀಡಲು ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ಬೀದಿಯ ಸಮಸ್ಯೆಯನ್ನು ತಿಳಿಸಿ.',
        te: 'నమస్కారం. NammaVoice ద్వారా ఫిర్యాదు చేయడానికి మైక్ నొక్కి మీ వీధి సమస్యను చెప్పండి.',
        ml: 'നമസ്കാരം. NammaVoice വഴി പരാതി നൽകാൻ മൈക്ക് ബട്ടൺ അമർത്തി നിങ്ങളുടെ തെരുവിലെ പ്രശ്നം പറയൂ.',
      };
      speakGuidance(guidanceMap[uiLang], getSpeechLocaleForUiLang(uiLang));
      setQuickCommandNotice('Quick Command: Playing Voice Guide');
      return;
    }

    if (action.type === 'start_dictation') {
      setActiveView('home');
      setQuickCommandNotice(`Quick Command: “${action.matchedTrigger}” → Started Voice Microphone`);
      setStartRecordingSignal((prev) => prev + 1);
    }
  };

  const bentoLeft = CIVIC_CATEGORIES.slice(0, 2); // Streetlights, Roads
  const bentoRight = CIVIC_CATEGORIES.slice(2, 4); // Garbage, Water

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        uiLang={uiLang}
        onChangeLang={handleChangeUiLang}
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onScrollToHowItWorks={() =>
          howItWorksRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
      />

      <main className="flex-1 px-4 py-5 sm:px-6 lg:py-6">
        {activeView !== 'home' && quickCommandNotice && (
          <div className="mx-auto mb-4 flex max-w-5xl items-center justify-between gap-3 rounded-xl border-2 border-[#1D4ED8]/40 bg-[#DBEAFE] px-4 py-2.5 text-sm font-bold text-[#0F172A]">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
              <span>{quickCommandNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setQuickCommandNotice(null)}
              aria-label="Dismiss quick command notice"
              className="rounded-lg p-1 text-[#0F172A] hover:bg-white/70"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {activeView === 'dashboard' && (
          <TrackingDashboard
            uiLang={uiLang}
            complaints={complaints}
            isLoading={isLoadingComplaints}
            offlineDrafts={offlineDrafts}
            onSyncOfflineDraft={handleSyncOfflineDraft}
            onDeleteOfflineDraft={(draftId) => setOfflineDrafts(removeOfflineDraft(draftId))}
            onUpdateComplaint={handleUpdateComplaint}
            onBackHome={() => setActiveView('home')}
          />
        )}

        {activeView === 'workflow' && analysis && (
          <ComplaintWorkflow
            uiLang={uiLang}
            speechLang={speechLang}
            stage={workflowStage}
            onStageChange={setWorkflowStage}
            transcript={transcript}
            recordedAudioUrl={recordedAudioUrl}
            photoDataUrl={photoDataUrl}
            photoCaption={photoCaption}
            onPhotoChange={({ photoDataUrl: nextImg, photoCaption: nextCap }) => {
              setPhotoDataUrl(nextImg);
              setPhotoCaption(nextCap);
            }}
            analysis={analysis}
            onAnalysisChange={setAnalysis}
            location={location}
            onLocationChange={setLocation}
            onRefineWithFollowUp={(answer) => runAnalysis(transcript, answer, analysis)}
            isRefining={isRefining}
            onSubmitComplaint={handleSubmitComplaint}
            isSubmitting={isSubmitting}
            submitError={submitError}
            submittedRecord={submittedRecord}
            registryNotice={registryNotice}
            complaints={complaints}
            onBackToVoice={() => setActiveView('home')}
            onGoToDashboard={() => setActiveView('dashboard')}
            onStartNew={handleStartNew}
          />
        )}

        {activeView === 'home' && (
          <div className="mx-auto max-w-6xl space-y-10">
            {/* Hero Header */}
            <section className="mx-auto max-w-3xl text-center">
              <div className="inline-block rounded-full border border-[#D9A75C] bg-[#F5E6D3] px-4 py-1 text-sm font-bold text-[#0F172A]">
                {copy.kicker}
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:leading-[1.1] [text-wrap:balance]">
                {copy.heroTitle}
              </h1>

              <p className="mt-2 text-lg font-bold text-[#1E293B]">
                {copy.heroSubtitle}
              </p>

              <p className="mx-auto mt-1.5 max-w-2xl text-base leading-relaxed text-[#334155]">
                {copy.heroIntro}
              </p>

              {/* Primary & Secondary Hero CTAs */}
              <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => focusVoiceInput()}
                  className="inline-flex min-h-[60px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-[#1D4ED8] px-7 py-3 text-lg font-bold text-white shadow-sm transition-colors hover:bg-[#1E40AF] sm:w-auto"
                >
                  <Mic className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{copy.ctaReport}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveView('dashboard');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[60px] w-full items-center justify-center whitespace-nowrap rounded-xl border-2 border-[#0F172A] bg-white px-7 py-3 text-lg font-bold text-[#0F172A] transition-colors hover:bg-slate-50 sm:w-auto"
                >
                  {copy.ctaTrack}
                </button>
              </div>
            </section>

            {/* Bento Grid: 2 Left Category Cards | Central Voice Card | 2 Right Category Cards */}
            <section
              aria-label="Voice Reporting Bento Grid"
              className="grid items-stretch gap-5 lg:grid-cols-12"
            >
              {/* Left 2 Category Cards */}
              <div className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-1 lg:grid-rows-2">
                {bentoLeft.map((cat) => {
                  const localized = getCategoryDisplay(cat, uiLang);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => focusVoiceInput(localized.sampleVoice)}
                      className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-[#CBD5E1] bg-white p-5 text-center transition-colors hover:border-[#0F172A] hover:bg-slate-50"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E0E7FF]">
                        {renderCategoryIcon(cat.id)}
                      </span>
                      <div>
                        <p className="text-xl font-extrabold text-[#0F172A]">
                          {localized.short}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#334155]">
                          {uiLang === 'en' ? cat.shortTa : cat.shortEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Central Voice Recording Card (first on mobile for voice-first UX) */}
              <div className="order-first lg:order-none lg:col-span-6">
                <VoiceHeroCard
                  uiLang={uiLang}
                  transcript={transcript}
                  onTranscriptChange={setTranscript}
                  speechLang={speechLang}
                  onSpeechLangChange={setSpeechLang}
                  recordedAudioUrl={recordedAudioUrl}
                  onRecordedAudioChange={handleRecordedAudioChange}
                  photoDataUrl={photoDataUrl}
                  photoCaption={photoCaption}
                  onPhotoChange={({ photoDataUrl: nextImg, photoCaption: nextCap }) => {
                    setPhotoDataUrl(nextImg);
                    setPhotoCaption(nextCap);
                  }}
                  onAnalyze={() => runAnalysis(transcript)}
                  onContinueManual={handleContinueManual}
                  onSaveOffline={handleSaveOffline}
                  isAnalyzing={isAnalyzing}
                  errorMessage={analyzeError}
                  offlineSavedNotice={offlineSavedNotice}
                  textareaRef={transcriptRef}
                  quickCommandsEnabled={quickCommandsEnabled}
                  onQuickCommandsEnabledChange={setQuickCommandsEnabled}
                  onQuickCommand={handleQuickCommand}
                  quickCommandNotice={quickCommandNotice}
                  startRecordingSignal={startRecordingSignal}
                />
              </div>

              {/* Right 2 Category Cards */}
              <div className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-1 lg:grid-rows-2">
                {bentoRight.map((cat) => {
                  const localized = getCategoryDisplay(cat, uiLang);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => focusVoiceInput(localized.sampleVoice)}
                      className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-[#CBD5E1] bg-white p-5 text-center transition-colors hover:border-[#0F172A] hover:bg-slate-50"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E0E7FF]">
                        {renderCategoryIcon(cat.id)}
                      </span>
                      <div>
                        <p className="text-xl font-extrabold text-[#0F172A]">
                          {localized.short}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#334155]">
                          {uiLang === 'en' ? cat.shortTa : cat.shortEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* All 7 Supported Categories */}
            <section
              aria-label={copy.categoriesHeading}
              className="rounded-2xl border-2 border-[#CBD5E1] bg-white/90 p-6 sm:p-8"
            >
              <div className="max-w-3xl">
                <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                  {copy.categoriesHeading}
                </h2>
                <p className="mt-1.5 text-base text-[#334155]">{copy.categoriesSub}</p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {CIVIC_CATEGORIES.map((cat) => {
                  const localized = getCategoryDisplay(cat, uiLang);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => focusVoiceInput(localized.sampleVoice)}
                      className="flex min-h-[116px] flex-col items-start justify-between rounded-2xl border-2 border-[#CBD5E1] bg-white p-4 text-left transition-colors hover:border-[#1D4ED8] hover:bg-blue-50/40"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E0E7FF]">
                          {renderCategoryIcon(cat.id)}
                        </span>
                        <div>
                          <p className="text-base font-extrabold text-[#0F172A]">
                            {localized.full}
                          </p>
                          <p className="text-xs font-semibold text-[#334155]">
                            {uiLang === 'en' ? cat.fullTa : cat.fullEn}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-xs font-bold text-[#1D4ED8]">
                        {localized.department}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Three Simple Steps: Speak -> Review -> Submit */}
            <section
              ref={howItWorksRef}
              id="how-it-works"
              aria-label={copy.stepsHeading}
              className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 sm:p-8"
            >
              <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                {copy.stepsHeading}
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                <div className="rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-5">
                  <h3 className="text-xl font-extrabold text-[#0F172A]">{copy.step1Title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-[#334155]">
                    {copy.step1Desc}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-5">
                  <h3 className="text-xl font-extrabold text-[#0F172A]">{copy.step2Title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-[#334155]">
                    {copy.step2Desc}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-5">
                  <h3 className="text-xl font-extrabold text-[#0F172A]">{copy.step3Title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-[#334155]">
                    {copy.step3Desc}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-300/80 bg-white/80 px-4 py-6 text-center text-sm font-semibold text-[#334155]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
          <p>{copy.footerTagline}</p>
          <p>{copy.footerNotice}</p>
        </div>
      </footer>
    </div>
  );
}
