import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Edit3,
  HelpCircle,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  CIVIC_CATEGORIES,
  buildAnalysisReadbackText,
  buildReviewReadbackText,
  getCategoryDisplay,
  getDepartmentForCategory,
  getRegionalLanguageName,
  getSmartDepartmentRecommendation,
  resolveComplaintAudioTarget,
  type CivicCategory,
  type ComplaintLocation,
  type ComplaintRecord,
  type SpeechLanguageCode,
  type StructuredComplaintAnalysis,
  type UiLanguage,
  type UrgencyLevel,
  validateComplaintSubmission,
} from '../lib/civic';
import { UI_COPY } from '../lib/i18n';
import {
  getSpeechRecognitionConstructor,
  speakGuidance,
  stopSpeaking,
} from '../lib/speech';
import { LeafletMapPicker } from './LeafletMapPicker';
import { IssuePhotoUploader } from './IssuePhotoUploader';

export type WorkflowStage = 'understand' | 'location' | 'review' | 'submitted';

interface ComplaintWorkflowProps {
  uiLang: UiLanguage;
  speechLang: SpeechLanguageCode;
  stage: WorkflowStage;
  onStageChange: (stage: WorkflowStage) => void;
  transcript: string;
  recordedAudioUrl: string | null;
  photoDataUrl: string;
  photoCaption: string;
  onPhotoChange: (next: { photoDataUrl: string; photoCaption: string }) => void;
  analysis: StructuredComplaintAnalysis;
  onAnalysisChange: (next: StructuredComplaintAnalysis) => void;
  location: ComplaintLocation;
  onLocationChange: (next: ComplaintLocation) => void;
  onRefineWithFollowUp: (answer: string) => Promise<void>;
  isRefining: boolean;
  onSubmitComplaint: () => Promise<ComplaintRecord | null>;
  isSubmitting: boolean;
  submitError: string | null;
  submittedRecord: ComplaintRecord | null;
  registryNotice: string | null;
  complaints?: ComplaintRecord[];
  onBackToVoice: () => void;
  onGoToDashboard: () => void;
  onStartNew: () => void;
}

const URGENCY_OPTIONS: UrgencyLevel[] = ['Low', 'Medium', 'High', 'Critical'];

export function ComplaintWorkflow({
  uiLang,
  speechLang,
  stage,
  onStageChange,
  transcript,
  recordedAudioUrl,
  photoDataUrl,
  photoCaption,
  onPhotoChange,
  analysis,
  onAnalysisChange,
  location,
  onLocationChange,
  onRefineWithFollowUp,
  isRefining,
  onSubmitComplaint,
  isSubmitting,
  submitError,
  submittedRecord,
  registryNotice,
  complaints = [],
  onBackToVoice,
  onGoToDashboard,
  onStartNew,
}: ComplaintWorkflowProps) {
  const copy = UI_COPY[uiLang];
  const [followUpInput, setFollowUpInput] = useState('');
  const [isListeningFollowUp, setIsListeningFollowUp] = useState(false);
  const [followUpNotice, setFollowUpNotice] = useState<string | null>(null);
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [autoReadReview, setAutoReadReview] = useState(true);
  const [isSpeakingReview, setIsSpeakingReview] = useState(false);
  const [isSpeakingResponse, setIsSpeakingResponse] = useState(false);
  const [isSpeakingAnalysis, setIsSpeakingAnalysis] = useState(false);
  const [isSpeakingFollowUp, setIsSpeakingFollowUp] = useState(false);
  const [isPlayingRecordedAudio, setIsPlayingRecordedAudio] = useState(false);
  const recordedAudioRef = useRef<HTMLAudioElement | null>(null);

  const complaintAudioTarget = resolveComplaintAudioTarget({
    transcript,
    speechLang,
    detectedLanguage: analysis.detectedLanguage,
    uiLang,
  });

  const displayLang: UiLanguage = uiLang;
  const activeRegionalLang: UiLanguage =
    uiLang !== 'en'
      ? uiLang
      : complaintAudioTarget.uiLang !== 'en'
        ? complaintAudioTarget.uiLang
        : 'ta';
  const matchesAnalysisRegional =
    getRegionalLanguageName(displayLang) === analysis.regionalLanguageName;
  const smartDept = getSmartDepartmentRecommendation(
    analysis.category,
    displayLang,
    displayLang !== 'en' && matchesAnalysisRegional ? analysis.departmentReasoning : undefined,
    analysis.departmentReasoningEnglish,
    displayLang !== 'en' && matchesAnalysisRegional
      ? analysis.recommendedDepartmentRegional
      : undefined,
    analysis.departmentConfidence ?? 'High',
  );
  const smartDeptRegionalPair =
    displayLang === 'en'
      ? getSmartDepartmentRecommendation(
          analysis.category,
          activeRegionalLang,
          getRegionalLanguageName(activeRegionalLang) === analysis.regionalLanguageName
            ? analysis.departmentReasoning
            : undefined,
          analysis.departmentReasoningEnglish,
          getRegionalLanguageName(activeRegionalLang) === analysis.regionalLanguageName
            ? analysis.recommendedDepartmentRegional
            : undefined,
          analysis.departmentConfidence ?? 'High',
        )
      : null;

  const handleSelectSmartCategory = (nextCategory: CivicCategory) => {
    const nextSmart = getSmartDepartmentRecommendation(nextCategory, activeRegionalLang);
    onAnalysisChange({
      ...analysis,
      category: nextCategory,
      department: nextSmart.departmentEn,
      recommendedDepartmentRegional: nextSmart.departmentRegional,
      departmentReasoning: nextSmart.reasoningRegional,
      departmentReasoningEnglish: nextSmart.reasoningEn,
      departmentConfidence: 'High',
    });
  };

  const stopRecordedAudio = () => {
    const el = recordedAudioRef.current;
    if (el && !el.paused) {
      el.pause();
    }
    setIsPlayingRecordedAudio(false);
  };

  const triggerReviewSpeech = () => {
    stopRecordedAudio();
    const readback = buildReviewReadbackText(analysis, location, complaintAudioTarget.uiLang);
    speakGuidance(readback, complaintAudioTarget.speechLocale, {
      onStart: () => setIsSpeakingReview(true),
      onEnd: () => setIsSpeakingReview(false),
    });
  };

  useEffect(() => {
    stopRecordedAudio();
    if (stage === 'review' && autoReadReview) {
      triggerReviewSpeech();
    } else if (stage !== 'review') {
      stopSpeaking();
      setIsSpeakingReview(false);
      setIsSpeakingAnalysis(false);
      setIsSpeakingFollowUp(false);
    }
    return () => {
      stopSpeaking();
      stopRecordedAudio();
    };
    // Trigger readback whenever entering the review stage or toggling autoReadReview
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, autoReadReview]);

  useEffect(() => {
    setIsPlayingRecordedAudio(false);
  }, [recordedAudioUrl]);

  const handleToggleReviewSpeech = () => {
    if (isSpeakingReview) {
      stopSpeaking();
      setIsSpeakingReview(false);
    } else {
      triggerReviewSpeech();
    }
  };

  const handlePlayBackUserResponse = () => {
    if (isSpeakingResponse) {
      stopSpeaking();
      setIsSpeakingResponse(false);
      return;
    }
    stopRecordedAudio();
    speakGuidance(transcript, complaintAudioTarget.speechLocale, {
      onStart: () => setIsSpeakingResponse(true),
      onEnd: () => setIsSpeakingResponse(false),
    });
  };

  const handleToggleRecordedAudio = () => {
    const el = recordedAudioRef.current;
    if (!el || !recordedAudioUrl) return;
    if (isPlayingRecordedAudio && !el.paused) {
      el.pause();
      setIsPlayingRecordedAudio(false);
      return;
    }
    stopSpeaking();
    setIsSpeakingReview(false);
    setIsSpeakingResponse(false);
    setIsSpeakingAnalysis(false);
    setIsSpeakingFollowUp(false);
    if (el.ended) {
      el.currentTime = 0;
    }
    void el.play().then(
      () => setIsPlayingRecordedAudio(true),
      () => setIsPlayingRecordedAudio(false),
    );
  };

  const handleReplayRecordedAudio = () => {
    const el = recordedAudioRef.current;
    if (!el || !recordedAudioUrl) return;
    stopSpeaking();
    setIsSpeakingReview(false);
    setIsSpeakingResponse(false);
    setIsSpeakingAnalysis(false);
    setIsSpeakingFollowUp(false);
    el.currentTime = 0;
    void el.play().then(
      () => setIsPlayingRecordedAudio(true),
      () => setIsPlayingRecordedAudio(false),
    );
  };

  const handleVoiceFollowUp = () => {
    setFollowUpNotice(null);
    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      setFollowUpNotice(
        'Browser mic not available. Please type or dictate via Wispr Flow into the reply box.',
      );
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = complaintAudioTarget.speechLocale;
      rec.interimResults = false;
      rec.onresult = (e) => {
        const spoken = e.results[0]?.[0]?.transcript || '';
        if (spoken) {
          setFollowUpInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
        }
      };
      rec.onerror = () => {
        setIsListeningFollowUp(false);
        setFollowUpNotice('Could not capture voice reply. Please type your answer below.');
      };
      rec.onend = () => setIsListeningFollowUp(false);
      setIsListeningFollowUp(true);
      rec.start();
    } catch {
      setIsListeningFollowUp(false);
    }
  };

  const handleReadAnalysis = () => {
    if (isSpeakingAnalysis) {
      stopSpeaking();
      setIsSpeakingAnalysis(false);
      return;
    }
    stopRecordedAudio();
    const text = buildAnalysisReadbackText(analysis, complaintAudioTarget.uiLang);
    speakGuidance(text, complaintAudioTarget.speechLocale, {
      onStart: () => setIsSpeakingAnalysis(true),
      onEnd: () => setIsSpeakingAnalysis(false),
    });
  };

  const localizedClarifyPrefix: Record<UiLanguage, string> = {
    en: 'Could you clarify',
    ta: 'இதைக் கொஞ்சம் தெளிவுபடுத்த முடியுமா',
    hi: 'कृपया यह स्पष्ट करें',
    kn: 'ದಯವಿಟ್ಟು ಇದನ್ನು ಸ್ಪಷ್ಟಪಡಿಸಿ',
    te: 'దయచేసి దీనిని స్పష్టం చేయగలరా',
    ml: 'ദയവായി ഇത് വ്യക്തമാക്കാമോ',
  };

  const followUpDisplayText =
    complaintAudioTarget.uiLang === 'ta' && analysis.followUpQuestionTamil
      ? analysis.followUpQuestionTamil
      : analysis.followUpQuestion ||
        `${localizedClarifyPrefix[complaintAudioTarget.uiLang]}: ${analysis.missingInformation.join(', ')}?`;

  const followUpSpeechLocale =
    !/[\u0900-\u0D7F]/.test(followUpDisplayText) &&
    complaintAudioTarget.uiLang === 'en'
      ? ('en-IN' as const)
      : !/[\u0900-\u0D7F]/.test(followUpDisplayText) && !analysis.followUpQuestion
        ? ('en-IN' as const)
        : complaintAudioTarget.speechLocale;

  const handleSpeakFollowUp = () => {
    if (isSpeakingFollowUp) {
      stopSpeaking();
      setIsSpeakingFollowUp(false);
      return;
    }
    stopRecordedAudio();
    speakGuidance(followUpDisplayText, followUpSpeechLocale, {
      onStart: () => setIsSpeakingFollowUp(true),
      onEnd: () => setIsSpeakingFollowUp(false),
    });
  };

  const handleConfirmAndSubmit = async () => {
    setValidationError(null);
    const check = validateComplaintSubmission({
      title: analysis.title,
      englishDescription: analysis.englishDescription,
      locationAddress: location.address || location.landmark,
    });
    if (!check.valid) {
      setValidationError(check.errors.join(' '));
      return;
    }
    await onSubmitComplaint();
  };

  const urgencyBadgeClasses = (u: UrgencyLevel) => {
    if (u === 'Critical') return 'bg-red-100 text-[#991B1B] border-red-300';
    if (u === 'High') return 'bg-[#FEF3C7] text-[#B45309] border-amber-300';
    if (u === 'Medium') return 'bg-[#DBEAFE] text-[#1D4ED8] border-blue-300';
    return 'bg-[#DCFCE7] text-[#15803D] border-emerald-300';
  };

  if (stage === 'submitted' && submittedRecord) {
    return (
      <section
        aria-label="Complaint Submitted Confirmation"
        className="mx-auto max-w-3xl rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D]">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#15803D]">{copy.complaintRegistered}</p>
            <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              {submittedRecord.title}
            </h2>
          </div>
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-5 sm:grid-cols-2">
          <div>
            <p className="text-sm font-bold text-[#334155]">{copy.refIdLabel}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#1D4ED8] tabular-nums">
              {submittedRecord.id}
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-[#334155]">{copy.routedDeptLabel}</p>
            <p className="mt-1 text-lg font-bold text-[#0F172A]">
              {uiLang === 'en' ? submittedRecord.department : smartDept.departmentRegional}
            </p>
            {uiLang !== 'en' && (
              <p className="text-xs font-semibold text-[#334155]">{submittedRecord.department}</p>
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-[#334155]">{copy.locationLabel}</p>
            <p className="mt-1 text-base font-semibold text-[#0F172A]">
              {submittedRecord.location.address}
              {submittedRecord.location.landmark
                ? ` (${submittedRecord.location.landmark})`
                : ''}
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-[#334155]">{copy.statusLabel}</p>
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-sm font-bold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {submittedRecord.status}
            </span>
          </div>
        </div>

        {submittedRecord.photoDataUrl && (
          <div className="mt-5 overflow-hidden rounded-2xl border-2 border-[#CBD5E1] bg-slate-50">
            <img
              src={submittedRecord.photoDataUrl}
              alt={submittedRecord.photoCaption || submittedRecord.title}
              referrerPolicy="no-referrer"
              className="max-h-60 w-full object-cover"
            />
            {submittedRecord.photoCaption && (
              <p className="border-t border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#334155]">
                {submittedRecord.photoCaption}
              </p>
            )}
          </div>
        )}

        <div className="mt-5 rounded-xl border-2 border-[#CBD5E1] bg-[#FEF3C7]/60 p-4 text-sm font-semibold text-[#0F172A]">
          {registryNotice ||
            'Prototype Notice: This complaint has been saved in the local NammaVoice registry for demonstration. Official municipal government portal transmission is simulated in this prototype.'}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onGoToDashboard}
            className="inline-flex min-h-[60px] flex-1 items-center justify-center rounded-xl bg-[#1D4ED8] px-6 py-3 text-lg font-bold text-white transition-colors hover:bg-[#1E40AF]"
          >
            {copy.trackMyComplaintsBtn}
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex min-h-[60px] flex-1 items-center justify-center rounded-xl border-2 border-[#0F172A] bg-white px-6 py-3 text-lg font-bold text-[#0F172A] transition-colors hover:bg-slate-50"
          >
            {copy.reportAnotherBtn}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      {/* Step Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#CBD5E1] bg-white p-4">
        <button
          type="button"
          onClick={onBackToVoice}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-base font-bold text-[#0F172A] hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{copy.backToVoice}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'understand', label: copy.step1Nav },
              { id: 'location', label: copy.step2Nav },
              { id: 'review', label: copy.step3Nav },
            ] as const
          ).map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={() => onStageChange(step.id)}
              className={`min-h-[44px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                stage === step.id
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-slate-100 text-[#334155] hover:bg-slate-200'
              }`}
            >
              {step.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage 1: AI Understanding & Follow-Up */}
      {stage === 'understand' && (
        <div className="space-y-6 rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#334155]">
                {copy.detectedSpeechLabel}:{' '}
                <span className="text-[#0F172A]">{analysis.detectedLanguage}</span>
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                {analysis.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {recordedAudioUrl && (
                <div className="flex items-center">
                  <audio
                    ref={recordedAudioRef}
                    src={recordedAudioUrl}
                    onPlay={() => setIsPlayingRecordedAudio(true)}
                    onPause={() => setIsPlayingRecordedAudio(false)}
                    onEnded={() => setIsPlayingRecordedAudio(false)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={handleToggleRecordedAudio}
                    className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white transition-colors ${
                      isPlayingRecordedAudio
                        ? 'bg-[#DC2626] hover:bg-red-700'
                        : 'bg-[#0F172A] hover:bg-[#1E293B]'
                    }`}
                  >
                    {isPlayingRecordedAudio ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {isPlayingRecordedAudio
                        ? copy.pauseRecording
                        : copy.playOriginalRecording}
                    </span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleReadAnalysis}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-colors ${
                  isSpeakingAnalysis
                    ? 'border-[#DC2626] bg-[#DC2626] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F172A]'
                }`}
              >
                {isSpeakingAnalysis ? (
                  <>
                    <Square className="h-4 w-4 fill-white" aria-hidden="true" />
                    <span>{copy.stopAudioLabel}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                    <span>{copy.readAloudBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Extracted Metadata Grid */}
          <div className="grid gap-4 rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#334155]">
                {copy.civicCategoryLabel}
              </p>
              <p className="mt-1 text-base font-bold text-[#0F172A]">
                {getCategoryDisplay(
                  CIVIC_CATEGORIES.find((c) => c.id === analysis.category) ?? CIVIC_CATEGORIES[0],
                  uiLang,
                ).full}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#334155]">
                {copy.departmentLabel}
              </p>
              <p className="mt-1 text-base font-bold text-[#0F172A]">
                {uiLang === 'en' ? analysis.department : smartDept.departmentRegional}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#334155]">
                {copy.urgencyLabel}
              </p>
              <span
                className={`mt-1 inline-block rounded-full border px-3 py-0.5 text-sm font-bold ${urgencyBadgeClasses(
                  analysis.urgency,
                )}`}
              >
                {analysis.urgency}
              </span>
            </div>
          </div>

          {/* Smart Department Recommendation Card (Localized per language) */}
          <div
            role="region"
            aria-label={copy.smartDeptTitle}
            className="rounded-2xl border-2 border-[#1D4ED8]/35 bg-[#EFF6FF] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1D4ED8] text-white">
                  <Building2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-extrabold uppercase tracking-wide text-[#1D4ED8]">
                      {copy.smartDeptTitle}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#1D4ED8] px-2.5 py-0.5 text-xs font-bold text-white">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {copy.smartDeptAiBadge} · {smartDept.confidence}
                    </span>
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-[#0F172A]">
                    {smartDept.departmentRegional}
                  </p>
                  {uiLang !== 'en' && (
                    <p className="text-xs font-bold text-[#334155]">
                      {smartDept.departmentEn}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#0F172A]">
                    {smartDept.reasoningRegional}
                  </p>
                  {smartDeptRegionalPair && (
                    <div className="mt-2.5 rounded-xl border border-[#1D4ED8]/25 bg-white/85 px-3 py-2 text-xs text-[#0F172A]">
                      <span className="font-extrabold text-[#B47B32]">
                        {getRegionalLanguageName(activeRegionalLang)}:{' '}
                        {smartDeptRegionalPair.departmentRegional}
                      </span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="font-medium text-[#334155]">
                        {smartDeptRegionalPair.reasoningRegional}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-[#1D4ED8]/20 pt-3">
              <p className="mb-2 text-xs font-bold text-[#334155]">
                {copy.smartDeptSwitchHint}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CIVIC_CATEGORIES.map((cat) => {
                  const localizedCat = getCategoryDisplay(cat, uiLang);
                  const active = analysis.category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectSmartCategory(cat.id)}
                      aria-pressed={active}
                      className={`min-h-[36px] rounded-xl border-2 px-3 py-1 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#0F172A] bg-[#0F172A] text-white'
                          : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1D4ED8]'
                      }`}
                    >
                      {localizedCat.department}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Grounded Extracted Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#334155]">
                {copy.locationMentionedLabel}
              </p>
              <p className="mt-1 text-base font-semibold text-[#0F172A]">
                {analysis.locationMentioned || copy.notMentionedYet}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#334155]">
                {copy.durationMentionedLabel}
              </p>
              <p className="mt-1 text-base font-semibold text-[#0F172A]">
                {analysis.durationMentioned || copy.notMentioned}
              </p>
            </div>
          </div>

          {/* Bilingual Structured Complaint Descriptions */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-4">
              <p className="text-sm font-bold text-[#1D4ED8]">English Complaint Summary</p>
              <p className="mt-2 text-base leading-relaxed text-[#0F172A]">
                {analysis.englishDescription}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-4">
              <p className="text-sm font-bold text-[#B47B32]">
                {analysis.regionalLanguageName} Summary
              </p>
              <p className="mt-2 text-base leading-relaxed text-[#0F172A]">
                {analysis.regionalDescription}
              </p>
            </div>
          </div>

          {/* Smart Follow-Up Question if missing important info */}
          {(analysis.followUpQuestion || analysis.missingInformation.length > 0) && (
            <div className="rounded-2xl border-2 border-[#D9A75C] bg-[#F5E6D3]/45 p-5">
              <div className="flex items-start gap-3">
                <HelpCircle
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#B47B32]"
                  aria-hidden="true"
                />
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#334155]">{copy.followUpHeading}</p>
                      <p className="mt-1 text-lg font-bold text-[#0F172A]">
                        {followUpDisplayText}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSpeakFollowUp}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
                        isSpeakingFollowUp
                          ? 'border-[#DC2626] bg-[#DC2626] text-white'
                          : 'border-[#0F172A]/20 bg-white text-[#0F172A] hover:border-[#0F172A]'
                      }`}
                    >
                      {isSpeakingFollowUp ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
                          <span>{copy.stopAudioLabel}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                          <span>{copy.readAloudBtn}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={followUpInput}
                      onChange={(e) => setFollowUpInput(e.target.value)}
                      placeholder={copy.followUpPlaceholder}
                      className="min-h-[54px] flex-1 rounded-xl border-2 border-[#CBD5E1] bg-white px-4 py-2 text-base font-medium text-[#0F172A]"
                    />
                    <button
                      type="button"
                      onClick={handleVoiceFollowUp}
                      className={`inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-base font-bold text-white ${
                        isListeningFollowUp ? 'bg-[#DC2626]' : 'bg-[#B47B32] hover:bg-[#996524]'
                      }`}
                    >
                      <Mic className="h-5 w-5" aria-hidden="true" />
                      <span>{isListeningFollowUp ? copy.listeningBtn : copy.speakReplyBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isRefining || !followUpInput.trim()}
                      onClick={async () => {
                        await onRefineWithFollowUp(followUpInput);
                        setFollowUpInput('');
                      }}
                      className="inline-flex min-h-[54px] items-center justify-center rounded-xl bg-[#0F172A] px-5 py-2 text-base font-bold text-white disabled:opacity-50"
                    >
                      {isRefining ? copy.updatingBtn : copy.updateBtn}
                    </button>
                  </div>

                  {followUpNotice && (
                    <p className="text-sm font-semibold text-[#334155]">{followUpNotice}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onStageChange('location')}
              className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3.5 text-lg font-bold text-white transition-colors hover:bg-[#1E40AF]"
            >
              <span>{copy.nextConfirmLocation}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Stage 2: Location Identification */}
      {stage === 'location' && (
        <div className="space-y-6 rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              {copy.locationTitle}
            </h2>
            <p className="mt-1 text-base text-[#334155]">{copy.locationSub}</p>
          </div>

          <LeafletMapPicker
            uiLang={uiLang}
            location={location}
            onChange={onLocationChange}
            complaints={complaints}
          />

          <div className="pt-2">
            <p className="mb-2 text-base font-bold text-[#0F172A]">
              {copy.photoEvidenceHeading}
            </p>
            <IssuePhotoUploader
              uiLang={uiLang}
              photoDataUrl={photoDataUrl}
              photoCaption={photoCaption}
              onChange={onPhotoChange}
            />
          </div>

          <div className="flex flex-col justify-between gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => onStageChange('understand')}
              className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-xl border-2 border-[#0F172A] bg-white px-6 py-3 text-base font-bold text-[#0F172A] hover:bg-slate-50"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span>{copy.backToSummary}</span>
            </button>

            <button
              type="button"
              onClick={() => onStageChange('review')}
              className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-7 py-3 text-lg font-bold text-white hover:bg-[#1E40AF]"
            >
              <span>{copy.nextReviewSubmit}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Stage 3: Final Bilingual Review & Submission */}
      {stage === 'review' && (
        <div className="space-y-6 rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
                {copy.reviewTitle}
              </h2>
              <p className="mt-1 text-base text-[#334155]">{copy.reviewSub}</p>
            </div>

            <button
              type="button"
              onClick={() => setIsEditingReview((prev) => !prev)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#0F172A] bg-white px-4 py-2 text-base font-bold text-[#0F172A] hover:bg-slate-50"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>{isEditingReview ? copy.doneEditingBtn : copy.editDetailsBtn}</span>
            </button>
          </div>

          {/* Accessibility Text-to-Speech Readback Banner for Visually Impaired Users */}
          <div
            role="region"
            aria-label="Accessibility Voice Summary"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#1D4ED8]/40 bg-[#DBEAFE]/60 p-4"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1D4ED8] text-white">
                <Volume2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-extrabold text-[#0F172A]">
                  {copy.audioFeedbackTitle}
                </p>
                <p className="text-sm font-medium text-[#334155]">
                  {isSpeakingReview ? copy.audioFeedbackSpeaking : copy.audioFeedbackIdle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleReviewSpeech}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2 text-base font-bold text-white transition-colors ${
                  isSpeakingReview
                    ? 'bg-[#DC2626] hover:bg-red-700'
                    : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                }`}
              >
                {isSpeakingReview ? (
                  <>
                    <Square className="h-4 w-4 fill-white" aria-hidden="true" />
                    <span>{copy.stopReading}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                    <span>{copy.readSummaryAloud}</span>
                  </>
                )}
              </button>

              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm font-bold text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={autoReadReview}
                  onChange={(e) => setAutoReadReview(e.target.checked)}
                  className="h-4 w-4 accent-[#1D4ED8]"
                />
                <span>{copy.autoReadLabel}</span>
              </label>
            </div>
          </div>

          {/* Original Recorded Voice Audio Playback Control (captured during intake) */}
          {recordedAudioUrl && (
            <div
              role="region"
              aria-label="Original Recorded Voice Playback"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9A75C] bg-[#F5E6D3]/60 p-4"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B47B32] text-white">
                  <Mic className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-extrabold text-[#0F172A]">
                    {copy.recordedAudioTitle}
                  </p>
                  <p className="text-sm font-medium text-[#334155]">
                    {isPlayingRecordedAudio
                      ? copy.recordedAudioPlaying
                      : copy.recordedAudioIdle}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleRecordedAudio}
                  className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 py-2 text-base font-bold text-white transition-colors ${
                    isPlayingRecordedAudio
                      ? 'bg-[#DC2626] hover:bg-red-700'
                      : 'bg-[#0F172A] hover:bg-[#1E293B]'
                  }`}
                >
                  {isPlayingRecordedAudio ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.pauseRecording}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.playOriginalRecording}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplayRecordedAudio}
                  aria-label={copy.restartRecording}
                  className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border-2 border-[#0F172A]/25 bg-white px-3.5 py-2 text-sm font-bold text-[#0F172A] hover:border-[#0F172A]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.restartRecording}</span>
                </button>

                <audio
                  ref={recordedAudioRef}
                  src={recordedAudioUrl}
                  controls
                  onPlay={() => setIsPlayingRecordedAudio(true)}
                  onPause={() => setIsPlayingRecordedAudio(false)}
                  onEnded={() => setIsPlayingRecordedAudio(false)}
                  className="h-10 max-w-[220px]"
                  aria-label="Replay your recorded voice complaint"
                />
              </div>
            </div>
          )}

          {isEditingReview ? (
            <div className="space-y-4 rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-5">
              <div>
                <label className="mb-1 block text-sm font-bold text-[#0F172A]">
                  Complaint Title
                </label>
                <input
                  type="text"
                  value={analysis.title}
                  onChange={(e) => onAnalysisChange({ ...analysis, title: e.target.value })}
                  className="min-h-[50px] w-full rounded-xl border-2 border-[#CBD5E1] bg-white px-4 py-2 text-base font-semibold text-[#0F172A]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-bold text-[#0F172A]">Category</label>
                  <select
                    value={analysis.category}
                    onChange={(e) => {
                      const cat = e.target.value as CivicCategory;
                      onAnalysisChange({
                        ...analysis,
                        category: cat,
                        department: getDepartmentForCategory(cat),
                      });
                    }}
                    className="min-h-[50px] w-full rounded-xl border-2 border-[#CBD5E1] bg-white px-3 py-2 text-base font-semibold text-[#0F172A]"
                  >
                    {CIVIC_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.fullEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold text-[#0F172A]">Urgency</label>
                  <select
                    value={analysis.urgency}
                    onChange={(e) =>
                      onAnalysisChange({
                        ...analysis,
                        urgency: e.target.value as UrgencyLevel,
                      })
                    }
                    className="min-h-[50px] w-full rounded-xl border-2 border-[#CBD5E1] bg-white px-3 py-2 text-base font-semibold text-[#0F172A]"
                  >
                    {URGENCY_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-[#0F172A]">
                  English Description
                </label>
                <textarea
                  rows={3}
                  value={analysis.englishDescription}
                  onChange={(e) =>
                    onAnalysisChange({ ...analysis, englishDescription: e.target.value })
                  }
                  className="w-full rounded-xl border-2 border-[#CBD5E1] bg-white p-3 text-base font-medium text-[#0F172A]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-[#0F172A]">
                  {analysis.regionalLanguageName} Description
                </label>
                <textarea
                  rows={3}
                  value={analysis.regionalDescription}
                  onChange={(e) =>
                    onAnalysisChange({ ...analysis, regionalDescription: e.target.value })
                  }
                  className="w-full rounded-xl border-2 border-[#CBD5E1] bg-white p-3 text-base font-medium text-[#0F172A]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">Complaint ID</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-[#0F172A]">
                    Assigned upon submission (NV-2026-XXXX)
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">Date & Time</p>
                  <p className="mt-0.5 text-base font-semibold text-[#0F172A] tabular-nums">
                    {new Date().toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">Title</p>
                  <p className="mt-0.5 text-lg font-bold text-[#0F172A]">{analysis.title}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">
                    {copy.routedDeptLabel}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-[#0F172A]">
                    {uiLang === 'en'
                      ? `${analysis.category} · ${analysis.department}`
                      : `${
                          getCategoryDisplay(
                            CIVIC_CATEGORIES.find((c) => c.id === analysis.category) ??
                              CIVIC_CATEGORIES[0],
                            uiLang,
                          ).full
                        } · ${smartDept.departmentRegional}`}
                  </p>
                  {uiLang !== 'en' && (
                    <p className="text-xs font-medium text-[#334155]">{analysis.department}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">Selected Location</p>
                  <p className="mt-0.5 text-base font-semibold text-[#0F172A]">
                    {location.address || location.landmark || 'Not yet entered'}
                    {location.address && location.landmark ? ` (${location.landmark})` : ''}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">Urgency</p>
                  <span
                    className={`mt-1 inline-block rounded-full border px-3 py-0.5 text-sm font-bold ${urgencyBadgeClasses(
                      analysis.urgency,
                    )}`}
                  >
                    {analysis.urgency}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase text-[#334155]">
                    Original Speech Transcript ({analysis.detectedLanguage})
                  </p>
                  <button
                    type="button"
                    onClick={handlePlayBackUserResponse}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-slate-50 px-3 py-1 text-xs font-bold text-[#0F172A] hover:border-[#0F172A]"
                  >
                    <Volume2 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                    <span>
                      {isSpeakingResponse ? copy.stopPlayback : copy.listenBackResponse}
                    </span>
                  </button>
                </div>
                <p className="mt-1.5 text-base italic text-[#0F172A]">“{transcript}”</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-4">
                  <p className="text-sm font-bold text-[#1D4ED8]">Generated English Description</p>
                  <p className="mt-1.5 text-base text-[#0F172A]">
                    {analysis.englishDescription}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-4">
                  <p className="text-sm font-bold text-[#B47B32]">
                    Generated {analysis.regionalLanguageName} Description
                  </p>
                  <p className="mt-1.5 text-base text-[#0F172A]">
                    {analysis.regionalDescription}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-bold text-[#0F172A]">
                  {copy.attachedPhotoHeading}
                </p>
                <IssuePhotoUploader
                  uiLang={uiLang}
                  photoDataUrl={photoDataUrl}
                  photoCaption={photoCaption}
                  onChange={onPhotoChange}
                />
              </div>
            </div>
          )}

          {(validationError || submitError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border-2 border-red-300 bg-red-50 p-4 text-base font-semibold text-[#991B1B]"
            >
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p>{validationError || submitError}</p>
                {!location.address.trim() && !location.landmark.trim() && (
                  <button
                    type="button"
                    onClick={() => onStageChange('location')}
                    className="mt-2 text-sm font-bold underline"
                  >
                    Go to Location Step
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col justify-between gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => onStageChange('location')}
              className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-xl border-2 border-[#0F172A] bg-white px-6 py-3 text-base font-bold text-[#0F172A] hover:bg-slate-50"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span>{copy.modifyLocation}</span>
            </button>

            <button
              type="button"
              onClick={handleConfirmAndSubmit}
              disabled={isSubmitting}
              className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-8 py-3.5 text-lg font-bold text-white shadow-sm transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
            >
              <Send className="h-5 w-5" aria-hidden="true" />
              <span>{isSubmitting ? copy.submittingBtn : copy.confirmSubmitBtn}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
