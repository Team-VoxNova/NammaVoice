import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  MessageSquareShare,
  Mic,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  Wrench,
} from 'lucide-react';
import {
  ALL_STATUSES,
  buildEscalationMessage,
  buildWhatsAppShareUrl,
  getSpeechLocaleForUiLang,
  type ComplaintRecord,
  type ComplaintStatus,
  type OfflineDraft,
  type UiLanguage,
} from '../lib/civic';
import { UI_COPY } from '../lib/i18n';
import { getSpeechRecognitionConstructor } from '../lib/speech';

interface TrackingDashboardProps {
  uiLang: UiLanguage;
  complaints: ComplaintRecord[];
  isLoading: boolean;
  offlineDrafts: OfflineDraft[];
  onSyncOfflineDraft: (draft: OfflineDraft) => void;
  onDeleteOfflineDraft: (draftId: string) => void;
  onUpdateComplaint: (
    id: string,
    payload: {
      status?: ComplaintStatus;
      resolvedByCitizen?: boolean;
      escalationEntry?: { note: string; message: string };
    },
  ) => Promise<void>;
  onBackHome: () => void;
}

export function TrackingDashboard({
  uiLang,
  complaints,
  isLoading,
  offlineDrafts,
  onSyncOfflineDraft,
  onDeleteOfflineDraft,
  onUpdateComplaint,
  onBackHome,
}: TrackingDashboardProps) {
  const copy = UI_COPY[uiLang];
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    complaints[0]?.id ?? null,
  );
  const [followUpNote, setFollowUpNote] = useState('');
  const [escalationMessage, setEscalationMessage] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [isGeneratingAiEscalation, setIsGeneratingAiEscalation] = useState(false);
  const [aiEscalationError, setAiEscalationError] = useState<string | null>(null);
  const [isListeningNote, setIsListeningNote] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.location.address.toLowerCase().includes(q) ||
        c.location.landmark.toLowerCase().includes(q)
      );
    });
  }, [complaints, statusFilter, searchQuery]);

  const selectedComplaint =
    complaints.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const counts = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    const active = total - resolved;
    return { total, active, resolved };
  }, [complaints]);

  const renderStatusPill = (status: ComplaintStatus) => {
    if (status === 'Submitted' || status === 'Resolved') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-sm font-bold text-[#15803D]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    }
    if (status === 'Under Review') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-sm font-bold text-[#B45309]">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1 text-sm font-bold text-[#1D4ED8]">
        <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  };

  const handleOpenComplaint = (complaint: ComplaintRecord) => {
    setSelectedId(complaint.id);
    setFollowUpNote('');
    setEscalationMessage('');
    setCopiedNotice(false);
    setAiEscalationError(null);
  };

  const handleVoiceFollowUpNote = () => {
    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) return;
    try {
      const rec = new SpeechRec();
      rec.lang = getSpeechLocaleForUiLang(uiLang);
      rec.interimResults = false;
      rec.onresult = (e) => {
        const spoken = e.results[0]?.[0]?.transcript || '';
        if (spoken) {
          setFollowUpNote((prev) => (prev ? `${prev} ${spoken}` : spoken));
        }
      };
      rec.onerror = () => setIsListeningNote(false);
      rec.onend = () => setIsListeningNote(false);
      setIsListeningNote(true);
      rec.start();
    } catch {
      setIsListeningNote(false);
    }
  };

  const handleGenerateEscalation = async (complaint: ComplaintRecord, useAi: boolean) => {
    setAiEscalationError(null);
    setCopiedNotice(false);
    if (!useAi) {
      const msg = buildEscalationMessage(complaint, followUpNote);
      setEscalationMessage(msg);
      await onUpdateComplaint(complaint.id, {
        resolvedByCitizen: false,
        escalationEntry: { note: followUpNote, message: msg },
      });
      return;
    }

    setIsGeneratingAiEscalation(true);
    try {
      const res = await fetch('/api/escalation-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ complaint, citizenNote: followUpNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiEscalationError(data.error || 'Could not generate AI escalation draft.');
        const fallback = buildEscalationMessage(complaint, followUpNote);
        setEscalationMessage(fallback);
        return;
      }
      const msg = data.message || buildEscalationMessage(complaint, followUpNote);
      setEscalationMessage(msg);
      await onUpdateComplaint(complaint.id, {
        resolvedByCitizen: false,
        escalationEntry: { note: followUpNote, message: msg },
      });
    } catch {
      setAiEscalationError('Network error while drafting AI escalation. Standard notice generated.');
      setEscalationMessage(buildEscalationMessage(complaint, followUpNote));
    } finally {
      setIsGeneratingAiEscalation(false);
    }
  };

  const handleCopyEscalation = async () => {
    if (!escalationMessage) return;
    try {
      await navigator.clipboard.writeText(escalationMessage);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      setCopiedNotice(false);
    }
  };

  return (
    <section aria-label="Complaint Tracking Dashboard" className="mx-auto max-w-6xl space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#CBD5E1] bg-white p-6">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="mb-2 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.backToHome}</span>
          </button>
          <h1 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            {copy.dashboardTitle}
          </h1>
          <p className="mt-1 text-base text-[#334155]">{copy.dashboardSub}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="rounded-xl border-2 border-[#CBD5E1] bg-slate-50 px-4 py-2.5 text-center">
            <p className="text-xs font-bold uppercase text-[#334155]">Total Logged</p>
            <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">{counts.total}</p>
          </div>
          <div className="rounded-xl border-2 border-[#CBD5E1] bg-[#FEF3C7]/60 px-4 py-2.5 text-center">
            <p className="text-xs font-bold uppercase text-[#B45309]">Active</p>
            <p className="text-2xl font-extrabold text-[#B45309] tabular-nums">{counts.active}</p>
          </div>
          <div className="rounded-xl border-2 border-[#CBD5E1] bg-[#DCFCE7]/70 px-4 py-2.5 text-center">
            <p className="text-xs font-bold uppercase text-[#15803D]">Resolved</p>
            <p className="text-2xl font-extrabold text-[#15803D] tabular-nums">
              {counts.resolved}
            </p>
          </div>
        </div>
      </div>

      {/* Offline Drafts Banner (Phase 3) */}
      {offlineDrafts.length > 0 && (
        <div className="rounded-2xl border-2 border-[#D9A75C] bg-[#F5E6D3] p-5">
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Saved Offline Drafts ({offlineDrafts.length})
          </h2>
          <p className="mt-0.5 text-sm font-medium text-[#334155]">
            These voice complaints were saved locally on your device. Resume or submit them when ready.
          </p>
          <div className="mt-3 space-y-2">
            {offlineDrafts.map((draft) => (
              <div
                key={draft.draftId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBD5E1] bg-white p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold text-[#0F172A]">
                    {draft.transcript}
                  </p>
                  <p className="text-xs font-semibold text-[#334155]">
                    Saved {new Date(draft.savedAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSyncOfflineDraft(draft)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-sm font-bold text-white hover:bg-[#1E40AF]"
                  >
                    <UploadCloud className="h-4 w-4" aria-hidden="true" />
                    <span>Resume & Analyze</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteOfflineDraft(draft.draftId)}
                    aria-label="Delete offline draft"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#CBD5E1] bg-white px-3 text-[#334155] hover:border-red-300 hover:text-[#DC2626]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border-2 border-[#CBD5E1] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-[#334155]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="min-h-[48px] w-full rounded-xl border-2 border-[#CBD5E1] bg-white py-2 pl-11 pr-4 text-base font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {(['All', ...ALL_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={statusFilter === status}
              onClick={() => setStatusFilter(status)}
              className={`min-h-[44px] whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
                statusFilter === status
                  ? 'bg-[#0F172A] text-white'
                  : 'border border-[#CBD5E1] bg-slate-50 text-[#0F172A] hover:bg-slate-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Complaint List + Detail & Escalation */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Complaint List */}
        <div className="space-y-3 lg:col-span-5">
          {isLoading ? (
            <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 text-base font-semibold text-[#334155]">
              Loading registered complaints…
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 text-base font-semibold text-[#334155]">
              {copy.noComplaintsMatch}
            </div>
          ) : (
            filtered.map((c) => {
              const isSelected = selectedComplaint?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleOpenComplaint(c)}
                  className={`w-full rounded-2xl border-2 p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#1D4ED8] bg-blue-50/70'
                      : 'border-[#CBD5E1] bg-white hover:border-[#0F172A]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">
                      {c.id}
                    </span>
                    {renderStatusPill(c.status)}
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#0F172A]">{c.title}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#334155]">
                    {c.category} · {c.location.address}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-[#475569] tabular-nums">
                    Logged {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    {c.isSample ? ' · Sample Demonstration Record' : ''}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Complaint Detail & Escalation View */}
        <div className="lg:col-span-7">
          {selectedComplaint ? (
            <div className="space-y-5 rounded-2xl border-2 border-[#CBD5E1] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <p className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">
                    {selectedComplaint.id}
                    {selectedComplaint.isSample ? ' · Sample Data' : ''}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {selectedComplaint.title}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-[#334155]">
                    {selectedComplaint.category} · {selectedComplaint.department}
                  </p>
                </div>
                {renderStatusPill(selectedComplaint.status)}
              </div>

              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">Location</p>
                  <p className="mt-0.5 text-base font-semibold text-[#0F172A]">
                    {selectedComplaint.location.address}
                    {selectedComplaint.location.landmark
                      ? ` (${selectedComplaint.location.landmark})`
                      : ''}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#334155]">
                    Submitted & Urgency
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-[#0F172A] tabular-nums">
                    {new Date(selectedComplaint.createdAt).toLocaleString('en-IN')} ·{' '}
                    {selectedComplaint.urgency}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-[#334155]">
                  Original Citizen Speech ({selectedComplaint.detectedLanguage})
                </p>
                <p className="mt-1 text-base italic text-[#0F172A]">
                  “{selectedComplaint.originalTranscript}”
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-bold text-[#1D4ED8]">English Description</p>
                  <p className="mt-1 text-base text-[#0F172A]">
                    {selectedComplaint.englishDescription}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-sm font-bold text-[#B47B32]">
                    {selectedComplaint.regionalLanguageName} Description
                  </p>
                  <p className="mt-1 text-base text-[#0F172A]">
                    {selectedComplaint.regionalDescription}
                  </p>
                </div>
              </div>

              {selectedComplaint.photoDataUrl && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase text-[#334155]">
                    Citizen Issue Photo
                  </p>
                  <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <img
                      src={selectedComplaint.photoDataUrl}
                      alt={selectedComplaint.photoCaption || selectedComplaint.title}
                      referrerPolicy="no-referrer"
                      className="max-h-64 w-full object-cover"
                    />
                    {selectedComplaint.photoCaption && (
                      <p className="border-t border-slate-200 px-3 py-2 text-sm font-semibold text-[#334155]">
                        {selectedComplaint.photoCaption}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Citizen Follow-Up & Escalation Section */}
              <div className="rounded-2xl border-2 border-[#CBD5E1] bg-slate-50 p-5">
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  {copy.followUpEscalationTitle}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#334155]">
                  {copy.followUpEscalationSub}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateComplaint(selectedComplaint.id, {
                        status: 'Resolved',
                        resolvedByCitizen: true,
                      })
                    }
                    className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-base font-bold text-white hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span>{copy.markAsFixedBtn}</span>
                  </button>

                  {selectedComplaint.status === 'Resolved' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateComplaint(selectedComplaint.id, {
                          status: 'Under Review',
                          resolvedByCitizen: false,
                        })
                      }
                      className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border-2 border-[#B45309] bg-[#FEF3C7] px-5 py-2.5 text-base font-bold text-[#B45309]"
                    >
                      <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                      <span>Reopen as Unresolved</span>
                    </button>
                  )}
                </div>

                {selectedComplaint.status !== 'Resolved' && (
                  <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                    <label
                      htmlFor="nv-followup-note"
                      className="block text-sm font-bold text-[#0F172A]"
                    >
                      Add a voice or text update (e.g. “Still dark after 5 days”):
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        id="nv-followup-note"
                        type="text"
                        value={followUpNote}
                        onChange={(e) => setFollowUpNote(e.target.value)}
                        placeholder="Describe what is still unresolved…"
                        className="min-h-[50px] flex-1 rounded-xl border-2 border-[#CBD5E1] bg-white px-4 py-2 text-base font-medium text-[#0F172A]"
                      />
                      <button
                        type="button"
                        onClick={handleVoiceFollowUpNote}
                        className={`inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white ${
                          isListeningNote ? 'bg-[#DC2626]' : 'bg-[#B47B32] hover:bg-[#996524]'
                        }`}
                      >
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        <span>{isListeningNote ? 'Listening…' : 'Voice Note'}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleGenerateEscalation(selectedComplaint, false)}
                        className="inline-flex min-h-[54px] items-center gap-2 rounded-xl border-2 border-[#0F172A] bg-white px-5 py-2.5 text-base font-bold text-[#0F172A] hover:bg-slate-100"
                      >
                        <AlertTriangle className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
                        <span>Mark Unresolved & Generate Escalation</span>
                      </button>

                      <button
                        type="button"
                        disabled={isGeneratingAiEscalation}
                        onClick={() => handleGenerateEscalation(selectedComplaint, true)}
                        className="inline-flex min-h-[54px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-base font-bold text-white hover:bg-[#1E40AF] disabled:opacity-60"
                      >
                        <Sparkles className="h-5 w-5" aria-hidden="true" />
                        <span>
                          {isGeneratingAiEscalation ? 'Drafting…' : 'Draft Escalation with AI'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {aiEscalationError && (
                  <p className="mt-3 text-sm font-semibold text-[#B45309]">{aiEscalationError}</p>
                )}

                {escalationMessage && (
                  <div className="mt-4 space-y-3 rounded-xl border-2 border-[#CBD5E1] bg-white p-4">
                    <p className="text-sm font-bold text-[#0F172A]">
                      Ready-to-Share Escalation Message
                    </p>
                    <textarea
                      rows={7}
                      value={escalationMessage}
                      onChange={(e) => setEscalationMessage(e.target.value)}
                      aria-label="Escalation message"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-sm text-[#0F172A]"
                    />
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleCopyEscalation}
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#0F172A] bg-white px-4 py-2 text-sm font-bold text-[#0F172A] hover:bg-slate-50"
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>{copiedNotice ? 'Copied!' : 'Copy Message'}</span>
                      </button>

                      <a
                        href={buildWhatsAppShareUrl(escalationMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800"
                      >
                        <MessageSquareShare className="h-4 w-4" aria-hidden="true" />
                        <span>Share on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                )}

                <p className="mt-4 text-xs font-semibold text-[#475569]">
                  Transparency Note: Statuses shown here reflect the NammaVoice prototype registry. Official municipal authority receipt or resolution is not claimed without a live municipal API integration.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-[#CBD5E1] bg-white p-8 text-center text-base font-semibold text-[#334155]">
              Select a complaint on the left to inspect its bilingual details and follow-up options.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
