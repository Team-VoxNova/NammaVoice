import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Modality, Type, ThinkingLevel, type LiveServerMessage } from '@google/genai';
import {
  ALL_STATUSES,
  CIVIC_CATEGORIES,
  SAMPLE_COMPLAINTS,
  generateComplaintId,
  getDepartmentForCategory,
  getSmartDepartmentRecommendation,
  isUiLanguage,
  isValidImageDataUrl,
  normalizeCivicCategory,
  validateComplaintSubmission,
  type ComplaintRecord,
  type ComplaintStatus,
  type StructuredComplaintAnalysis,
  type UiLanguage,
} from './src/lib/civic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_DIR = process.env.VERCEL ? '/tmp/data' : path.resolve(__dirname, 'data');
const COMPLAINTS_FILE = path.join(DATA_DIR, 'complaints.json');

function ensureComplaintsStore(): ComplaintRecord[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(COMPLAINTS_FILE)) {
    fs.writeFileSync(COMPLAINTS_FILE, JSON.stringify(SAMPLE_COMPLAINTS, null, 2), 'utf-8');
    return [...SAMPLE_COMPLAINTS];
  }
  try {
    const raw = fs.readFileSync(COMPLAINTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const existing = parsed as ComplaintRecord[];
      const existingIds = new Set(existing.map((c) => c.id));
      const missingSamples = SAMPLE_COMPLAINTS.filter((s) => !existingIds.has(s.id));
      if (missingSamples.length > 0) {
        const merged = [...existing, ...missingSamples];
        fs.writeFileSync(COMPLAINTS_FILE, JSON.stringify(merged, null, 2), 'utf-8');
        return merged;
      }
      return existing;
    }
  } catch {
    // Re-seed if file corrupted
  }
  fs.writeFileSync(COMPLAINTS_FILE, JSON.stringify(SAMPLE_COMPLAINTS, null, 2), 'utf-8');
  return [...SAMPLE_COMPLAINTS];
}

function writeComplaintsStore(records: ComplaintRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(COMPLAINTS_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function createServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Ensure store initialized at startup
  ensureComplaintsStore();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(getGeminiClient()) });
  });

  app.get('/api/complaints', (_req, res) => {
    const complaints = ensureComplaintsStore();
    res.json({ complaints });
  });

  app.post('/api/complaints', (req, res) => {
    const body = req.body ?? {};
    const title = String(body.title ?? '').trim();
    const englishDescription = String(body.englishDescription ?? '').trim();
    const regionalDescription = String(body.regionalDescription ?? '').trim();
    const originalTranscript = String(body.originalTranscript ?? '').trim();
    const detectedLanguage = String(body.detectedLanguage ?? 'English').trim();
    const category = normalizeCivicCategory(String(body.category ?? ''));
    const department = String(body.department ?? '').trim() || getDepartmentForCategory(category);
    const location = body.location ?? {};
    const address = String(location.address ?? '').trim();
    const landmark = String(location.landmark ?? '').trim();
    const photoDataUrl = typeof body.photoDataUrl === 'string' ? body.photoDataUrl.trim() : '';
    const photoCaption = String(body.photoCaption ?? '').trim();

    if (!isValidImageDataUrl(photoDataUrl)) {
      res.status(400).json({ error: 'Attached photo must be a valid JPG, PNG, WebP, or GIF image under 2.5MB.' });
      return;
    }

    const validation = validateComplaintSubmission({
      title,
      englishDescription,
      locationAddress: address || landmark,
    });

    if (!validation.valid) {
      res.status(400).json({ error: validation.errors.join(' ') });
      return;
    }

    const complaints = ensureComplaintsStore();
    const now = new Date();
    let newId = generateComplaintId(now);
    const existingIds = new Set(complaints.map((c) => c.id));
    let attempts = 0;
    while (existingIds.has(newId) && attempts < 20) {
      newId = generateComplaintId(now);
      attempts++;
    }

    const record: ComplaintRecord = {
      id: newId,
      title,
      category,
      department,
      originalTranscript: originalTranscript || englishDescription,
      detectedLanguage,
      englishDescription,
      regionalDescription: regionalDescription || englishDescription,
      regionalLanguageName:
        body.regionalLanguageName === 'Hindi' ||
          body.regionalLanguageName === 'Kannada' ||
          body.regionalLanguageName === 'Telugu' ||
          body.regionalLanguageName === 'Malayalam'
          ? body.regionalLanguageName
          : 'Tamil',
      location: {
        address: address || landmark,
        landmark,
        lat: typeof location.lat === 'number' ? location.lat : null,
        lng: typeof location.lng === 'number' ? location.lng : null,
        source:
          location.source === 'gps' || location.source === 'map' ? location.source : 'manual',
      },
      durationMentioned: String(body.durationMentioned ?? '').trim() || 'Not specified',
      urgency:
        body.urgency === 'Low' ||
          body.urgency === 'Medium' ||
          body.urgency === 'High' ||
          body.urgency === 'Critical'
          ? body.urgency
          : 'Medium',
      status: 'Submitted',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      resolvedByCitizen: false,
      isSample: false,
      ...(photoDataUrl ? { photoDataUrl } : {}),
      ...(photoCaption ? { photoCaption } : {}),
      escalations: [],
    };

    const updated = [record, ...complaints];
    writeComplaintsStore(updated);

    res.status(201).json({
      complaint: record,
      registryNotice:
        'Saved in NammaVoice local civic prototype registry. Official municipal portal transmission is simulated in this hackathon prototype.',
    });
  });

  app.patch('/api/complaints/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body ?? {};
    const complaints = ensureComplaintsStore();
    const idx = complaints.findIndex((c) => c.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'Complaint not found.' });
      return;
    }

    const current = complaints[idx];
    let nextStatus: ComplaintStatus = current.status;
    if (typeof body.status === 'string' && ALL_STATUSES.includes(body.status as ComplaintStatus)) {
      nextStatus = body.status as ComplaintStatus;
    }

    const nextResolved =
      typeof body.resolvedByCitizen === 'boolean'
        ? body.resolvedByCitizen
        : current.resolvedByCitizen;

    if (nextResolved && nextStatus !== 'Resolved') {
      nextStatus = 'Resolved';
    } else if (body.resolvedByCitizen === false && current.status === 'Resolved') {
      nextStatus = 'Under Review';
    }

    const nextEscalations = [...current.escalations];
    if (body.escalationEntry && typeof body.escalationEntry.message === 'string') {
      nextEscalations.unshift({
        id: `ESC-${Date.now()}`,
        createdAt: new Date().toISOString(),
        note: String(body.escalationEntry.note ?? '').trim(),
        message: String(body.escalationEntry.message).trim(),
      });
    }

    const updatedRecord: ComplaintRecord = {
      ...current,
      status: nextStatus,
      resolvedByCitizen: nextResolved,
      updatedAt: new Date().toISOString(),
      escalations: nextEscalations,
    };

    complaints[idx] = updatedRecord;
    writeComplaintsStore(complaints);
    res.json({ complaint: updatedRecord });
  });

  app.post('/api/analyze-complaint', async (req, res) => {
    const body = req.body ?? {};
    const transcript = String(body.transcript ?? '').trim();
    const speechLang = String(body.speechLang ?? 'auto').trim();
    const uiLang = isUiLanguage(body.uiLang) ? body.uiLang : 'en';
    const followUpAnswer = String(body.followUpAnswer ?? '').trim();
    const previousAnalysis = body.previousAnalysis as StructuredComplaintAnalysis | undefined;

    if (!transcript || transcript.length < 5) {
      res.status(400).json({
        error: 'Please speak or enter at least a short sentence describing the civic issue.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets to enable AI complaint understanding.',
      });
      return;
    }

    const uiLanguageFullName =
      uiLang === 'ta'
        ? 'Tamil'
        : uiLang === 'hi'
          ? 'Hindi'
          : uiLang === 'kn'
            ? 'Kannada'
            : uiLang === 'te'
              ? 'Telugu'
              : uiLang === 'ml'
                ? 'Malayalam'
                : 'English';

    const validCategoriesList = CIVIC_CATEGORIES.map((c) => `"${c.id}"`).join(', ');
    const combinedContext = followUpAnswer
      ? `Original citizen speech: "${transcript}"\nPrevious extracted title: "${previousAnalysis?.title ?? ''}"\nCitizen follow-up answer: "${followUpAnswer}"`
      : `Citizen speech transcript: "${transcript}"`;

    const prompt = `
You are NammaVoice, a civic grievance intake AI helping Indian citizens report municipal issues through natural everyday speech (including Tamil, Tanglish, English, Hindi, Hinglish, Kannada, Kanglish, Telugu, Tenglish, Malayalam, and Manglish).

Input context (preferred speech selector: ${speechLang}, UI language: ${uiLang} [${uiLanguageFullName}]):
${combinedContext}

Rules:
1. NEVER invent, guess, or fabricate street names, landmarks, durations, or details the citizen did not actually mention. If location or duration was not mentioned, return "" (empty string) for locationMentioned / durationMentioned.
2. Detect the spoken language or code-mixed dialect accurately (e.g. "Tanglish (Tamil + English)", "Tamil", "English", "Hindi", "Hinglish (Hindi + English)", "Kannada", "Kanglish (Kannada + English)", "Telugu", "Tenglish (Telugu + English)", "Malayalam", "Manglish (Malayalam + English)").
3. Map category strictly to one of: ${validCategoriesList}.
4. Smart Department Recommendation: Identify the exact municipal department responsible:
   - Broken streetlights / dark poles -> "Electrical & Street Lighting Wing" (Electricity Department)
   - Garbage accumulation / overflowing bins -> "Solid Waste Management & Sanitation Dept" (Sanitation Department)
   - Road damage / potholes -> "Roads & Highways Maintenance Dept" (Roads Department)
   - Water leakage / disruption -> "Metro Water Supply & Pipeline Board" (Water Supply Department)
   - Drainage blockage / sewage -> "Stormwater Drain & Sewerage Board" (Drainage & Sewerage Department)
   - Public park / bus shelter / footpath -> "Civic Infrastructure & Parks Division" (Public Infrastructure Department)
   - Other -> "Municipal General Grievance Cell"
   Also output:
   - "recommendedDepartmentRegional": the recommended department name written in the citizen's regional language (Malayalam/Tamil/Hindi/Kannada/Telugu; if pure English on English UI, use clear English like "Electricity Department").
   - "departmentReasoning": 1 clear sentence in the citizen's language explaining WHY this department is responsible for the issue.
   - "departmentReasoningEnglish": 1 clear sentence in English explaining WHY this department is responsible.
   - "departmentConfidence": "High" or "Medium".
5. Generate "title" (concise 5-10 word English title) and "englishDescription" (clear, polite, formal 2-3 sentence complaint description in English using ONLY facts stated by the citizen).
6. Generate "regionalTitle" (concise 5-10 word title in the citizen's regional language) and "regionalDescription" (natural, respectful 2-3 sentence complaint description in the citizen's regional language):
   - If the citizen spoke Hindi or Hinglish (or speechLang="hi-IN") -> write both in Hindi (Devanagari script) and set regionalLanguageName = "Hindi".
   - If the citizen spoke Kannada or Kanglish (or speechLang="kn-IN") -> write both in Kannada script and set regionalLanguageName = "Kannada".
   - If the citizen spoke Telugu or Tenglish (or speechLang="te-IN") -> write both in Telugu script and set regionalLanguageName = "Telugu".
   - If the citizen spoke Malayalam or Manglish (or speechLang="ml-IN") -> write both in Malayalam script and set regionalLanguageName = "Malayalam".
   - If the citizen spoke Tamil or Tanglish (or speechLang="ta-IN") -> write both in Tamil script and set regionalLanguageName = "Tamil".
   - If the citizen spoke pure English and uiLang is "hi", "kn", "te", "ml", or "ta" -> write both in that UI language's script and set regionalLanguageName accordingly (default "Tamil" if uiLang="en").
7. Check if critical actionable information is missing (especially a specific street/area/nearby landmark, or how long the issue has persisted if urgency is unclear).
   - If critical info is missing (and not answered yet), list it in missingInformation and ask ONE simple, polite, jargon-free follow-up question in "followUpQuestion" written in the SAME language the citizen used to input the complaint:
     * Hindi (Devanagari) if Hindi/Hinglish
     * Kannada script if Kannada/Kanglish
     * Telugu script if Telugu/Tenglish
     * Malayalam script if Malayalam/Manglish
     * Tamil script if Tamil/Tanglish
     * Clear Indian English if pure English
     Also populate "followUpQuestionTamil" in Tamil if the input was Tamil/Tanglish (otherwise "").
   - If location and core problem are clear enough, return [] for missingInformation and "" for followUpQuestion and followUpQuestionTamil.
`;

    try {
      const schema = {
        type: Type.OBJECT,
        properties: {
          detectedLanguage: { type: Type.STRING },
          title: { type: Type.STRING },
          regionalTitle: { type: Type.STRING },
          category: { type: Type.STRING },
          department: { type: Type.STRING },
          recommendedDepartmentRegional: { type: Type.STRING },
          departmentReasoning: { type: Type.STRING },
          departmentReasoningEnglish: { type: Type.STRING },
          departmentConfidence: { type: Type.STRING },
          locationMentioned: { type: Type.STRING },
          durationMentioned: { type: Type.STRING },
          urgency: { type: Type.STRING },
          englishDescription: { type: Type.STRING },
          regionalDescription: { type: Type.STRING },
          regionalLanguageName: { type: Type.STRING },
          missingInformation: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          followUpQuestion: { type: Type.STRING },
          followUpQuestionTamil: { type: Type.STRING },
        },
        required: [
          'detectedLanguage',
          'title',
          'regionalTitle',
          'category',
          'department',
          'recommendedDepartmentRegional',
          'departmentReasoning',
          'departmentReasoningEnglish',
          'departmentConfidence',
          'locationMentioned',
          'durationMentioned',
          'urgency',
          'englishDescription',
          'regionalDescription',
          'regionalLanguageName',
          'missingInformation',
          'followUpQuestion',
          'followUpQuestionTamil',
        ],
      };

      const callModel = async (model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite') =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            responseMimeType: 'application/json',
            responseSchema: schema,
          },
        });

      let response;
      try {
        response = await callModel('gemini-4-hydrogen');
      } catch (primaryErr: unknown) {
        const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
        const isTransient =
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('429') ||
          msg.includes('high demand');
        if (!isTransient) {
          throw primaryErr;
        }
        await new Promise((r) => setTimeout(r, 450));
        try {
          response = await callModel('gemini-3.1-flash-lite');
        } catch {
          response = await callModel('gemini-4-hydrogen');
        }
      }

      const parsed = JSON.parse((response.text ?? '{}').trim()) as StructuredComplaintAnalysis;
      const category = normalizeCivicCategory(parsed.category);
      const urgency =
        parsed.urgency === 'Low' ||
          parsed.urgency === 'Medium' ||
          parsed.urgency === 'High' ||
          parsed.urgency === 'Critical'
          ? parsed.urgency
          : 'Medium';

      const regionalLanguageName =
        parsed.regionalLanguageName === 'Hindi' ||
          parsed.regionalLanguageName === 'Kannada' ||
          parsed.regionalLanguageName === 'Telugu' ||
          parsed.regionalLanguageName === 'Malayalam'
          ? parsed.regionalLanguageName
          : 'Tamil';

      const regionalTargetUiLang: UiLanguage =
        regionalLanguageName === 'Hindi'
          ? 'hi'
          : regionalLanguageName === 'Kannada'
            ? 'kn'
            : regionalLanguageName === 'Telugu'
              ? 'te'
              : regionalLanguageName === 'Malayalam'
                ? 'ml'
                : 'ta';

      const smartFallback = getSmartDepartmentRecommendation(category, regionalTargetUiLang);

      const normalized: StructuredComplaintAnalysis = {
        detectedLanguage: parsed.detectedLanguage || 'English',
        title: parsed.title || 'Civic Infrastructure Complaint',
        regionalTitle: parsed.regionalTitle || parsed.title || 'Civic Infrastructure Complaint',
        category,
        department: parsed.department || getDepartmentForCategory(category),
        recommendedDepartmentRegional:
          parsed.recommendedDepartmentRegional || smartFallback.departmentRegional,
        departmentReasoning:
          parsed.departmentReasoning || smartFallback.reasoningRegional,
        departmentReasoningEnglish:
          parsed.departmentReasoningEnglish || smartFallback.reasoningEn,
        departmentConfidence:
          parsed.departmentConfidence === 'Medium' ? 'Medium' : 'High',
        locationMentioned: parsed.locationMentioned || '',
        durationMentioned: parsed.durationMentioned || '',
        urgency,
        englishDescription: parsed.englishDescription || transcript,
        regionalDescription: parsed.regionalDescription || transcript,
        regionalLanguageName,
        missingInformation: Array.isArray(parsed.missingInformation)
          ? parsed.missingInformation
          : [],
        followUpQuestion: parsed.followUpQuestion || '',
        followUpQuestionTamil: parsed.followUpQuestionTamil || '',
      };

      res.json({ analysis: normalized });
    } catch (err: unknown) {
      const rawMessage =
        err instanceof Error ? err.message : 'Unable to analyze complaint with Gemini AI.';
      console.error('Gemini analyze-complaint error:', err);
      let friendly = 'AI service is temporarily busy. Please try again in a moment, or continue manually below.';
      try {
        const parsedErr = JSON.parse(rawMessage);
        if (parsedErr?.error?.message) {
          friendly = `${parsedErr.error.message} You can retry or continue manually below.`;
        }
      } catch {
        if (!rawMessage.startsWith('{')) {
          friendly = rawMessage;
        }
      }
      res.status(502).json({ error: friendly });
    }
  });

  const ttsWavCache = new Map<string, Buffer>();
  const pendingTtsMap = new Map<string, Promise<Buffer>>();

  app.post('/api/tts', async (req, res) => {
    const body = req.body ?? {};
    const text = String(body.text ?? '').trim();
    const rawLang = String(body.lang ?? 'en-IN').trim();
    const lang =
      rawLang === 'ta-IN' ||
        rawLang === 'hi-IN' ||
        rawLang === 'kn-IN' ||
        rawLang === 'te-IN' ||
        rawLang === 'ml-IN' ||
        rawLang === 'en-IN'
        ? rawLang
        : 'en-IN';

    if (!text) {
      res.status(400).json({ error: 'Text is required for audio synthesis.' });
      return;
    }

    const clippedText = text.slice(0, 2000);
    const cacheKey = `${lang}::${clippedText}`;
    const cachedWav = ttsWavCache.get(cacheKey);
    if (cachedWav) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'no-store');
      res.send(cachedWav);
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server for multilingual speech playback.',
      });
      return;
    }

    const styleMap: Record<'en-IN' | 'ta-IN' | 'hi-IN' | 'kn-IN' | 'te-IN' | 'ml-IN', string> = {
      'en-IN':
        'Authentic Indian English speaker (en-IN). Speak every English word with a clear, unmistakable Indian English accent, Indian pronunciation, retroflex consonants, and natural Indian cadence at a steady pace for elderly citizens—never use an American or British accent.',
      'ta-IN':
        'Natural, warm, clear Indian Tamil (ta-IN) voice speaking at a steady pace; pronounce any Tanglish or English terms in a natural Tamil Indian English accent',
      'hi-IN':
        'Natural, warm, clear Indian Hindi (hi-IN) voice speaking at a steady pace; pronounce any Hinglish or English terms in a natural Hindi Indian English accent',
      'kn-IN':
        'Natural, warm, clear Indian Kannada (kn-IN) voice speaking at a steady pace; pronounce any Kanglish or English terms in a natural Kannada Indian English accent',
      'te-IN':
        'Natural, warm, clear Indian Telugu (te-IN) voice speaking at a steady pace; pronounce any Tenglish or English terms in a natural Telugu Indian English accent',
      'ml-IN':
        'Natural, warm, clear Indian Malayalam (ml-IN) voice speaking at a steady pace; pronounce any Manglish or English terms in a natural Malayalam Indian English accent',
    };

    const callTts = (
      model: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts',
      includeLanguageCode = true,
    ) =>
      ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: clippedText,
                speechMetadata: {
                  style: styleMap[lang],
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            ...(includeLanguageCode ? { languageCode: lang } : {}),
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

    const isTransientError = (err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      return (
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('high demand')
      );
    };

    const pcmToWavBuffer = (pcmBuffer: Buffer, sampleRate = 24000): Buffer => {
      const header = Buffer.alloc(44);
      const byteRate = sampleRate * 2;
      header.write('RIFF', 0);
      header.writeUInt32LE(36 + pcmBuffer.length, 4);
      header.write('WAVE', 8);
      header.write('fmt ', 12);
      header.writeUInt32LE(16, 16); // PCM chunk size
      header.writeUInt16LE(1, 20); // PCM format
      header.writeUInt16LE(1, 22); // mono
      header.writeUInt32LE(sampleRate, 24);
      header.writeUInt32LE(byteRate, 28);
      header.writeUInt16LE(2, 32); // block align
      header.writeUInt16LE(16, 34); // bits per sample
      header.write('data', 36);
      header.writeUInt32LE(pcmBuffer.length, 40);
      return Buffer.concat([header, pcmBuffer]);
    };

    const connectLiveOnce = (
      targetText: string,
      targetLang: typeof lang,
      includeLanguageCode: boolean,
    ): Promise<Buffer> =>
      new Promise((resolve, reject) => {
        const pcmChunks: Buffer[] = [];
        let settled = false;
        let sessionRef: { close: () => void } | null = null;

        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          try {
            sessionRef?.close();
          } catch {
            // Ignore close error
          }
          if (pcmChunks.length > 0) {
            resolve(pcmToWavBuffer(Buffer.concat(pcmChunks), 24000));
          } else {
            reject(new Error('Gemini Live TTS timed out.'));
          }
        }, 12000);

        const done = (err?: Error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          try {
            sessionRef?.close();
          } catch {
            // Ignore close error
          }
          if (err) {
            reject(err);
          } else if (pcmChunks.length === 0) {
            reject(new Error('Gemini Live returned empty audio.'));
          } else {
            resolve(pcmToWavBuffer(Buffer.concat(pcmChunks), 24000));
          }
        };

        void ai.live
          .connect({
            model: 'gemini-3.8-live',
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                ...(includeLanguageCode ? { languageCode: targetLang } : {}),
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
              },
              systemInstruction: `You are a strict verbatim Text-to-Speech reader for an Indian civic app. Voice style: ${styleMap[targetLang]}. When the user sends a message starting with "SPEAK_VERBATIM:", speak ONLY the exact words after "SPEAK_VERBATIM:" aloud word for word in an unmistakable ${targetLang} Indian accent. Never answer questions, never add greetings, and never add extra words.`,
            },
            callbacks: {
              onmessage: (message: LiveServerMessage) => {
                for (const part of message.serverContent?.modelTurn?.parts ?? []) {
                  if (part.inlineData?.data) {
                    pcmChunks.push(Buffer.from(part.inlineData.data, 'base64'));
                  }
                }
                if (message.serverContent?.turnComplete) {
                  done();
                }
              },
              onerror: (e: unknown) => {
                done(e instanceof Error ? e : new Error(String(e)));
              },
              onclose: (e: { code?: number; reason?: string } | undefined) => {
                if (!settled) {
                  if (pcmChunks.length > 0) {
                    done();
                  } else {
                    const reason = e?.reason || `code ${e?.code ?? 'unknown'}`;
                    done(new Error(`Gemini Live closed (${reason})`));
                  }
                }
              },
            },
          })
          .then((session) => {
            if (settled) {
              try {
                session.close();
              } catch {
                // Ignore
              }
              return;
            }
            sessionRef = session;
            session.sendClientContent({
              turns: [
                {
                  role: 'user',
                  parts: [{ text: `SPEAK_VERBATIM:\n${targetText}` }],
                },
              ],
              turnComplete: true,
            });
          })
          .catch((err: unknown) => {
            done(err instanceof Error ? err : new Error(String(err)));
          });
      });

    const synthesizeViaGeminiLive = async (
      targetText: string,
      targetLang: typeof lang,
    ): Promise<Buffer> => {
      try {
        return await connectLiveOnce(targetText, targetLang, true);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('invalid') ||
          msg.includes('languageCode') ||
          msg.includes('closed') ||
          msg.includes('1007')
        ) {
          return connectLiveOnce(targetText, targetLang, false);
        }
        throw err;
      }
    };

    const synthesizeBuffer = async (): Promise<Buffer> => {
      let response;
      let wavBuffer: Buffer | null = null;
      const retryDelays = [600];
      let lastPrimaryErr: unknown = null;

      for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
        try {
          response = await callTts('gemini-3.8-flash-lite-tts', true);
          break;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          // Fallback without languageCode if API rejects region subtag
          if (msg.includes('INVALID_ARGUMENT') || msg.includes('languageCode')) {
            try {
              response = await callTts('gemini-3.8-flash-lite-tts', false);
              break;
            } catch (noLangErr: unknown) {
              lastPrimaryErr = noLangErr;
            }
          } else {
            lastPrimaryErr = err;
          }

          if (!isTransientError(lastPrimaryErr) || attempt === retryDelays.length) {
            break;
          }
          await new Promise((r) => setTimeout(r, retryDelays[attempt]));
        }
      }

      if (response) {
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
          wavBuffer = Buffer.from(base64Audio, 'base64');
        }
      }

      if (!wavBuffer) {
        const primaryMsg =
          lastPrimaryErr instanceof Error ? lastPrimaryErr.message : String(lastPrimaryErr);
        console.warn('gemini-3.8-flash-lite-tts unavailable, trying gemini-3.8-live:', primaryMsg);
        try {
          wavBuffer = await synthesizeViaGeminiLive(clippedText, lang);
        } catch (liveErr: unknown) {
          console.warn('gemini-3.8-live TTS failed, trying gemini-3.8-flash-tts:', liveErr);
          if (isTransientError(lastPrimaryErr)) {
            const fallbackRes = await callTts('gemini-3.8-flash-tts', false);
            const fallbackAudio = fallbackRes.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (fallbackAudio) {
              wavBuffer = Buffer.from(fallbackAudio, 'base64');
            }
          }
        }
      }

      if (!wavBuffer) {
        throw lastPrimaryErr instanceof Error
          ? lastPrimaryErr
          : new Error('TTS model returned empty audio.');
      }

      if (ttsWavCache.size >= 200) {
        const firstKey = ttsWavCache.keys().next().value;
        if (firstKey) ttsWavCache.delete(firstKey);
      }
      ttsWavCache.set(cacheKey, wavBuffer);
      return wavBuffer;
    };

    try {
      let pending = pendingTtsMap.get(cacheKey);
      if (!pending) {
        pending = synthesizeBuffer().finally(() => {
          pendingTtsMap.delete(cacheKey);
        });
        pendingTtsMap.set(cacheKey, pending);
      }

      const wavBuffer = await pending;
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'no-store');
      res.send(wavBuffer);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to synthesize speech audio.';
      console.error('Gemini TTS error:', err);
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/escalation-message', async (req, res) => {
    const body = req.body ?? {};
    const complaint = body.complaint as ComplaintRecord | undefined;
    const citizenNote = String(body.citizenNote ?? '').trim();

    if (!complaint || !complaint.id) {
      res.status(400).json({ error: 'Complaint record is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Using standard escalation template instead.',
      });
      return;
    }

    try {
      const regionalLabel = complaint.regionalLanguageName || 'Tamil';
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Draft a concise, respectful, firm municipal escalation notice for a citizen whose civic complaint remains unresolved. Use ONLY the provided facts (do not invent dates, officer names, or false government receipts). Include an English version and a ${regionalLabel} summary at the bottom.
Reference ID: ${complaint.id}
Category: ${complaint.category}
Department: ${complaint.department}
Location: ${complaint.location.address} ${complaint.location.landmark ? `(${complaint.location.landmark})` : ''}
Logged Date: ${complaint.createdAt}
Current Status: ${complaint.status}
Original Issue: ${complaint.englishDescription}
Citizen Follow-Up Note: ${citizenNote || 'Issue is still unresolved on the ground.'}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      res.json({ message: (response.text ?? '').trim() });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to generate escalation draft.';
      res.status(502).json({ error: message });
    }
  });


  if (!process.env.VERCEL) {
    const isProd = process.env.NODE_ENV === 'production';
    if (isProd) {
      const distPath = path.resolve(__dirname, 'dist');
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    }

    const port = Number(process.env.PORT) || 3000;
    app.listen(port, '0.0.0.0', () => {
      console.log(`NammaVoice server running at http://localhost:${port}`);
    });
  }

  return app;
}

if (!process.env.VERCEL) {
  createServer().catch((err) => {
    console.error('Failed to start NammaVoice server:', err);
    process.exit(1);
  });
}
