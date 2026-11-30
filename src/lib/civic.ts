export type UiLanguage = 'en' | 'ta' | 'hi' | 'kn' | 'te' | 'ml';

export type SpeechLanguageCode =
  | 'auto'
  | 'en-IN'
  | 'ta-IN'
  | 'hi-IN'
  | 'kn-IN'
  | 'te-IN'
  | 'ml-IN';

export type SpeechLocale = 'en-IN' | 'ta-IN' | 'hi-IN' | 'kn-IN' | 'te-IN' | 'ml-IN';

export type RegionalLanguageName = 'Tamil' | 'Hindi' | 'Kannada' | 'Telugu' | 'Malayalam';

export const UI_LANGUAGES: {
  code: UiLanguage;
  label: string;
  englishName: string;
  speechLocale: SpeechLocale;
  speechLangCode: SpeechLanguageCode;
}[] = [
  { code: 'en', label: 'English', englishName: 'English', speechLocale: 'en-IN', speechLangCode: 'auto' },
  { code: 'ta', label: 'தமிழ்', englishName: 'Tamil', speechLocale: 'ta-IN', speechLangCode: 'ta-IN' },
  { code: 'hi', label: 'हिन्दी', englishName: 'Hindi', speechLocale: 'hi-IN', speechLangCode: 'hi-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', englishName: 'Kannada', speechLocale: 'kn-IN', speechLangCode: 'kn-IN' },
  { code: 'te', label: 'తెలుగు', englishName: 'Telugu', speechLocale: 'te-IN', speechLangCode: 'te-IN' },
  { code: 'ml', label: 'മലയാളം', englishName: 'Malayalam', speechLocale: 'ml-IN', speechLangCode: 'ml-IN' },
];

export function isUiLanguage(val: unknown): val is UiLanguage {
  return (
    val === 'en' ||
    val === 'ta' ||
    val === 'hi' ||
    val === 'kn' ||
    val === 'te' ||
    val === 'ml'
  );
}

export function getSpeechLocaleForUiLang(uiLang: UiLanguage): SpeechLocale {
  const found = UI_LANGUAGES.find((l) => l.code === uiLang);
  return found ? found.speechLocale : 'en-IN';
}

export function uiLangFromSpeechLocale(locale: SpeechLocale): UiLanguage {
  switch (locale) {
    case 'ta-IN':
      return 'ta';
    case 'hi-IN':
      return 'hi';
    case 'kn-IN':
      return 'kn';
    case 'te-IN':
      return 'te';
    case 'ml-IN':
      return 'ml';
    default:
      return 'en';
  }
}

export function getSpeechLangCodeForUiLang(uiLang: UiLanguage): SpeechLanguageCode {
  const found = UI_LANGUAGES.find((l) => l.code === uiLang);
  return found ? found.speechLangCode : 'auto';
}

export function getRegionalLanguageName(
  uiLang: UiLanguage,
  speechLang?: SpeechLanguageCode,
): RegionalLanguageName {
  if (speechLang === 'hi-IN') return 'Hindi';
  if (speechLang === 'kn-IN') return 'Kannada';
  if (speechLang === 'te-IN') return 'Telugu';
  if (speechLang === 'ml-IN') return 'Malayalam';
  if (speechLang === 'ta-IN') return 'Tamil';
  if (uiLang === 'hi') return 'Hindi';
  if (uiLang === 'kn') return 'Kannada';
  if (uiLang === 'te') return 'Telugu';
  if (uiLang === 'ml') return 'Malayalam';
  return 'Tamil';
}

export function detectSpeechLocaleFromText(text: string): SpeechLocale | null {
  const raw = (text || '').trim();
  if (!raw) return null;

  // 1. Native Unicode script detection (unambiguous)
  if (/[\u0B80-\u0BFF]/.test(raw)) return 'ta-IN';
  if (/[\u0900-\u097F]/.test(raw)) return 'hi-IN';
  if (/[\u0C80-\u0CFF]/.test(raw)) return 'kn-IN';
  if (/[\u0C00-\u0C7F]/.test(raw)) return 'te-IN';
  if (/[\u0D00-\u0D7F]/.test(raw)) return 'ml-IN';

  // 2. Romanized Indian dialect cues (Tanglish / Hinglish / Kanglish / Tenglish / Manglish)
  const lower = raw.toLowerCase();
  if (
    /\b(enga|unga|namma|theru|theruvula|moonu|naala|aagala|irukku|pakkathula|munnadi|kuppai|thanni|mazhai|romba|varuthu|vaanga|illai|aaguthu|ninnu|vilakku|kuzhi|saalai|roddula)\b/.test(
      lower,
    ) ||
    /[a-z]+-(?:la|oda|kku|le)\b/.test(lower)
  ) {
    return 'ta-IN';
  }
  if (
    /\b(hamari|humari|hamare|gali|paani|nahi|raha|rahi|rahe|mein|hai|hain|bahut|sadak|gaddha|kachra|bijli|kharaab|kharab|peene|naali|sewer)\b/.test(
      lower,
    )
  ) {
    return 'hi-IN';
  }
  if (
    /\b(beedi|beediyalli|neeru|illa|idhe|bandilla|munde|gundi|kasa|barutilla|tumbane|hattira|raste)\b/.test(
      lower,
    )
  ) {
    return 'kn-IN';
  }
  if (
    /\b(veedhi|veedhilo|neellu|ledu|undi|raavatam|chetha|guntha|chala|daggarlo|velagatam|deepam|bandi)\b/.test(
      lower,
    )
  ) {
    return 'te-IN';
  }
  if (
    /\b(njangalude|njagalude|nammude|vellam|malinyam|theruvuvilakku|kathunnilla|divasamayi|aduthulla|varunnilla|vazhiyil|kudivellam|roddil)\b/.test(
      lower,
    )
  ) {
    return 'ml-IN';
  }

  return null;
}

export function resolveComplaintAudioTarget(options: {
  transcript?: string;
  speechLang?: SpeechLanguageCode;
  detectedLanguage?: string;
  uiLang?: UiLanguage;
}): { uiLang: UiLanguage; speechLocale: SpeechLocale } {
  const detected = (options.detectedLanguage || '').toLowerCase();
  if (detected && !detected.includes('manual')) {
    if (detected.includes('tamil') || detected.includes('tanglish')) {
      return { uiLang: 'ta', speechLocale: 'ta-IN' };
    }
    if (detected.includes('hindi') || detected.includes('hinglish')) {
      return { uiLang: 'hi', speechLocale: 'hi-IN' };
    }
    if (detected.includes('kannada') || detected.includes('kanglish')) {
      return { uiLang: 'kn', speechLocale: 'kn-IN' };
    }
    if (detected.includes('telugu') || detected.includes('tenglish')) {
      return { uiLang: 'te', speechLocale: 'te-IN' };
    }
    if (detected.includes('malayalam') || detected.includes('manglish')) {
      return { uiLang: 'ml', speechLocale: 'ml-IN' };
    }
    if (detected.includes('english')) {
      return { uiLang: 'en', speechLocale: 'en-IN' };
    }
  }

  const fromText = detectSpeechLocaleFromText(options.transcript || '');
  if (fromText) {
    return { uiLang: uiLangFromSpeechLocale(fromText), speechLocale: fromText };
  }

  // If the text itself is purely English/Latin (no regional script or dialect cues), speak in Indian English
  if ((options.transcript || '').trim() && /[a-zA-Z]/.test(options.transcript || '')) {
    return { uiLang: 'en', speechLocale: 'en-IN' };
  }

  if (options.speechLang && options.speechLang !== 'auto') {
    const locale = options.speechLang as SpeechLocale;
    return { uiLang: uiLangFromSpeechLocale(locale), speechLocale: locale };
  }

  const fallbackUiLang = options.uiLang || 'en';
  return {
    uiLang: fallbackUiLang,
    speechLocale: getSpeechLocaleForUiLang(fallbackUiLang),
  };
}

export type CivicCategory =
  | 'Streetlights and electricity'
  | 'Garbage collection and sanitation'
  | 'Roads and potholes'
  | 'Water supply'
  | 'Drainage and sewage'
  | 'Public infrastructure'
  | 'Other civic issues';

export type UrgencyLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved';

export interface ComplaintLocation {
  address: string;
  landmark: string;
  lat: number | null;
  lng: number | null;
  source: 'gps' | 'map' | 'manual';
}

export interface StructuredComplaintAnalysis {
  detectedLanguage: string;
  title: string;
  regionalTitle?: string;
  category: CivicCategory;
  department: string;
  recommendedDepartmentRegional?: string;
  departmentReasoning?: string;
  departmentReasoningEnglish?: string;
  departmentConfidence?: 'High' | 'Medium';
  locationMentioned: string;
  durationMentioned: string;
  urgency: UrgencyLevel;
  englishDescription: string;
  regionalDescription: string;
  regionalLanguageName: RegionalLanguageName;
  missingInformation: string[];
  followUpQuestion: string;
  followUpQuestionTamil: string;
}

export interface EscalationEntry {
  id: string;
  createdAt: string;
  note: string;
  message: string;
}

export interface ComplaintRecord {
  id: string;
  title: string;
  category: CivicCategory;
  department: string;
  originalTranscript: string;
  detectedLanguage: string;
  englishDescription: string;
  regionalDescription: string;
  regionalLanguageName: RegionalLanguageName;
  location: ComplaintLocation;
  durationMentioned: string;
  urgency: UrgencyLevel;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  resolvedByCitizen: boolean;
  isSample?: boolean;
  photoDataUrl?: string;
  photoCaption?: string;
  escalations: EscalationEntry[];
}

export interface OfflineDraft {
  draftId: string;
  savedAt: string;
  transcript: string;
  speechLang: SpeechLanguageCode;
  analysis?: StructuredComplaintAnalysis;
  location: ComplaintLocation;
  photoDataUrl?: string;
  photoCaption?: string;
}

export interface CategoryLocaleLabels {
  short: string;
  full: string;
  department: string;
  sampleVoice: string;
}

export interface CategoryMeta {
  id: CivicCategory;
  shortEn: string;
  shortTa: string;
  fullEn: string;
  fullTa: string;
  departmentEn: string;
  departmentTa: string;
  sampleVoice: string;
  labels: Record<UiLanguage, CategoryLocaleLabels>;
}

export const CIVIC_CATEGORIES: CategoryMeta[] = [
  {
    id: 'Streetlights and electricity',
    shortEn: 'Streetlights',
    shortTa: 'தெருவிளக்கு',
    fullEn: 'Streetlights and electricity',
    fullTa: 'தெருவிளக்கு மற்றும் மின்சாரம்',
    departmentEn: 'Electrical & Street Lighting Wing',
    departmentTa: 'மின்சாரம் மற்றும் தெருவிளக்குப் பிரிவு',
    sampleVoice: 'Enga street-la moonu naala streetlight work aagala, bus stop pakkathula irukku.',
    labels: {
      en: {
        short: 'Streetlights',
        full: 'Streetlights and electricity',
        department: 'Electrical & Street Lighting Wing',
        sampleVoice: 'Enga street-la moonu naala streetlight work aagala, bus stop pakkathula irukku.',
      },
      ta: {
        short: 'தெருவிளக்கு',
        full: 'தெருவிளக்கு மற்றும் மின்சாரம்',
        department: 'மின்சாரம் மற்றும் தெருவிளக்குப் பிரிவு',
        sampleVoice: 'எங்கள் தெருவில் பஸ் ஸ்டாப் அருகே மூன்று நாட்களாக தெருவிளக்கு எரியவில்லை.',
      },
      hi: {
        short: 'स्ट्रीट लाइट',
        full: 'स्ट्रीट लाइट और बिजली',
        department: 'विद्युत एवं स्ट्रीट लाइटिंग विभाग',
        sampleVoice: 'हमारी गली में बस स्टॉप के पास तीन दिन से स्ट्रीट लाइट खराब है।',
      },
      kn: {
        short: 'ಬೀದಿ ದೀಪಗಳು',
        full: 'ಬೀದಿ ದೀಪಗಳು ಮತ್ತು ವಿದ್ಯುತ್',
        department: 'ವಿದ್ಯುತ್ ಮತ್ತು ಬೀದಿ ದೀಪ ವಿಭಾಗ',
        sampleVoice: 'ನಮ್ಮ ಬೀದಿಯಲ್ಲಿ ಬಸ್ ನಿಲ್ದಾಣದ ಹತ್ತಿರ ಮೂರು ದಿನಗಳಿಂದ ಬೀದಿ ದೀಪ ಉರಿಯುತ್ತಿಲ್ಲ.',
      },
      te: {
        short: 'వీధి దీపాలు',
        full: 'వీధి దీపాలు మరియు విద్యుత్',
        department: 'విద్యుత్ మరియు వీధి దీపాల విభాగం',
        sampleVoice: 'మా వీధిలో బస్ స్టాప్ దగ్గర మూడు రోజులుగా వీధి దీపం వెలగడం లేదు.',
      },
      ml: {
        short: 'തെരുവുവിളക്കുകൾ',
        full: 'തെരുവുവിളക്കുകളും വൈദ്യുതിയും',
        department: 'വൈദ്യുതി & തെരുവുവിളക്ക് വിഭാഗം',
        sampleVoice: 'ഞങ്ങളുടെ തെരുവിൽ ബസ് സ്റ്റോപ്പിന് സമീപം മൂന്ന് ദിവസമായി തെരുവുവിളക്ക് കത്തുന്നില്ല.',
      },
    },
  },
  {
    id: 'Roads and potholes',
    shortEn: 'Roads',
    shortTa: 'சாலைகள்',
    fullEn: 'Roads and potholes',
    fullTa: 'சாலைகள் மற்றும் குழிகள்',
    departmentEn: 'Roads & Highways Maintenance Dept',
    departmentTa: 'சாலைப் பராமரிப்புத் துறை',
    sampleVoice: 'School gate munnadi periya pothole irukku, mazhai thanni ninnu two-wheeler ellam skid aaguthu.',
    labels: {
      en: {
        short: 'Roads',
        full: 'Roads and potholes',
        department: 'Roads & Highways Maintenance Dept',
        sampleVoice: 'School gate munnadi periya pothole irukku, mazhai thanni ninnu two-wheeler ellam skid aaguthu.',
      },
      ta: {
        short: 'சாலைகள்',
        full: 'சாலைகள் மற்றும் குழிகள்',
        department: 'சாலைப் பராமரிப்புத் துறை',
        sampleVoice: 'பள்ளி வாசல் முன் பெரிய குழி உள்ளது, மழைநீர் தேங்கி வாகனங்கள் சறுக்குகின்றன.',
      },
      hi: {
        short: 'सड़कें',
        full: 'सड़कें और गड्ढे',
        department: 'सड़क एवं राजमार्ग अनुरक्षण विभाग',
        sampleVoice: 'स्कूल गेट के सामने सड़क पर बड़ा गड्ढा है, बारिश का पानी भरने से बाइक फिसल रही हैं।',
      },
      kn: {
        short: 'ರಸ್ತೆಗಳು',
        full: 'ರಸ್ತೆಗಳು ಮತ್ತು ಗುಂಡಿಗಳು',
        department: 'ರಸ್ತೆ ಮತ್ತು ಹೆದ್ದಾರಿ ನಿರ್ವಹಣಾ ಇಲಾಖೆ',
        sampleVoice: 'ಶಾಲೆಯ ಗೇಟ್ ಮುಂದೆ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ, ಮಳೆ ನೀರು ನಿಂತು ಬೈಕ್‌ಗಳು ಜಾರುತ್ತಿವೆ.',
      },
      te: {
        short: 'రోడ్లు',
        full: 'రోడ్లు మరియు గుంతలు',
        department: 'రోడ్లు మరియు రహదారుల నిర్వహణ శాఖ',
        sampleVoice: 'స్కూల్ గేట్ ముందు రోడ్డుపై పెద్ద గుంత ఉంది, వర్షపు నీరు నిలిచి బైకులు జారుతున్నాయి.',
      },
      ml: {
        short: 'റോഡുകൾ',
        full: 'റോഡുകളും കുഴികളും',
        department: 'റോഡ് & ഹൈവേ പരിപാലന വിഭാഗം',
        sampleVoice: 'സ്കൂൾ ഗേറ്റിന് മുന്നിൽ വലിയ കുഴിയുണ്ട്, മഴവെള്ളം കെട്ടിനിന്ന് ബൈക്കുകൾ തെന്നി വീഴുന്നു.',
      },
    },
  },
  {
    id: 'Garbage collection and sanitation',
    shortEn: 'Garbage',
    shortTa: 'குப்பை',
    fullEn: 'Garbage collection and sanitation',
    fullTa: 'குப்பை சேகரிப்பு மற்றும் சுகாதாரம்',
    departmentEn: 'Solid Waste Management & Sanitation Dept',
    departmentTa: 'திடக்கழிவு மேலாண்மை மற்றும் சுகாதாரத் துறை',
    sampleVoice: 'எங்கள் தெருவில் கடந்த நான்கு நாட்களாக குப்பை வண்டி வரவில்லை, குப்பைத் தொட்டி நிரம்பி வழிகிறது.',
    labels: {
      en: {
        short: 'Garbage',
        full: 'Garbage collection and sanitation',
        department: 'Solid Waste Management & Sanitation Dept',
        sampleVoice: 'Garbage bin overflowing near market corner and waste truck has not come for four days.',
      },
      ta: {
        short: 'குப்பை',
        full: 'குப்பை சேகரிப்பு மற்றும் சுகாதாரம்',
        department: 'திடக்கழிவு மேலாண்மை மற்றும் சுகாதாரத் துறை',
        sampleVoice: 'எங்கள் தெருவில் கடந்த நான்கு நாட்களாக குப்பை வண்டி வரவில்லை, குப்பைத் தொட்டி நிரம்பி வழிகிறது.',
      },
      hi: {
        short: 'कचरा',
        full: 'कचरा संग्रहण और स्वच्छता',
        department: 'ठोस अपशिष्ट प्रबंधन एवं स्वच्छता विभाग',
        sampleVoice: 'हमारी गली में चार दिन से कचरा गाड़ी नहीं आई है और कूड़ेदान भरकर बाहर बह रहा है।',
      },
      kn: {
        short: 'ಕಸ',
        full: 'ಕಸ ಸಂಗ್ರಹಣೆ ಮತ್ತು ನೈರ್ಮಲ್ಯ',
        department: 'ಘನತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆ ಮತ್ತು ನೈರ್ಮಲ್ಯ ಇಲಾಖೆ',
        sampleVoice: 'ನಮ್ಮ ಬೀದಿಯಲ್ಲಿ ನಾಲ್ಕು ದಿನಗಳಿಂದ ಕಸದ ಗಾಡಿ ಬಂದಿಲ್ಲ, ಕಸದ ತೊಟ್ಟಿ ತುಂಬಿ ಹರಿಯುತ್ತಿದೆ.',
      },
      te: {
        short: 'చెత్త',
        full: 'చెత్త సేకరణ మరియు పారిశుధ్యం',
        department: 'ఘన వ్యర్థాల నిర్వహణ మరియు పారిశుధ్య శాఖ',
        sampleVoice: 'మా వీధిలో నాలుగు రోజులుగా చెత్త బండి రాలేదు, చెత్తకుండి నిండి రోడ్డుపై పడుతోంది.',
      },
      ml: {
        short: 'മാലിന്യം',
        full: 'മാലിന്യ ശേഖരണവും ശുചീകരണവും',
        department: 'ശുചീകരണ & മാലിന്യ നിർമ്മാർജ്ജന വിഭാഗം',
        sampleVoice: 'ഞങ്ങളുടെ തെരുവിൽ നാല് ദിവസമായി മാലിന്യ വണ്ടി വന്നിട്ടില്ല, ചവറ്റുകുട്ട നിറഞ്ഞു കവിയുന്നു.',
      },
    },
  },
  {
    id: 'Water supply',
    shortEn: 'Water',
    shortTa: 'குடிநீர்',
    fullEn: 'Water supply',
    fullTa: 'குடிநீர் விநியோகம்',
    departmentEn: 'Metro Water Supply & Pipeline Board',
    departmentTa: 'குடிநீர் வழங்கல் மற்றும் குழாய் வாரியம்',
    sampleVoice: 'Indiranagar 4th cross mein do din se peene ka paani nahi aa raha hai, pipeline leak ho rahi hai.',
    labels: {
      en: {
        short: 'Water',
        full: 'Water supply',
        department: 'Metro Water Supply & Pipeline Board',
        sampleVoice: 'No drinking water supply for two days on 4th Cross because the main water pipeline is leaking.',
      },
      ta: {
        short: 'குடிநீர்',
        full: 'குடிநீர் விநியோகம்',
        department: 'குடிநீர் வழங்கல் மற்றும் குழாய் வாரியம்',
        sampleVoice: 'எங்கள் பகுதியில் இரண்டு நாட்களாக குடிநீர் வரவில்லை, குழாயில் நீர் கசிகிறது.',
      },
      hi: {
        short: 'पानी',
        full: 'पेयजल आपूर्ति',
        department: 'मेट्रो जल आपूर्ति एवं पाइपलाइन बोर्ड',
        sampleVoice: 'इंदिरानगर चौथे क्रॉस में दो दिन से पीने का पानी नहीं आ रहा है और पाइपलाइन लीक हो रही है।',
      },
      kn: {
        short: 'ಕುಡಿಯುವ ನೀರು',
        full: 'ಕುಡಿಯುವ ನೀರು ಸರಬರಾಜು',
        department: 'ಮೆಟ್ರೋ ನೀರು ಸರಬರಾಜು ಮತ್ತು ಪೈಪ್‌ಲೈನ್ ಮಂಡಳಿ',
        sampleVoice: 'ಇಂದಿರಾನಗರ 4ನೇ ಕ್ರಾಸ್‌ನಲ್ಲಿ ಎರಡು ದಿನಗಳಿಂದ ಕುಡಿಯುವ ನೀರು ಬರುತ್ತಿಲ್ಲ, ಪೈಪ್‌ಲೈನ್ ಸೋರುತ್ತಿದೆ.',
      },
      te: {
        short: 'తాగునీరు',
        full: 'తాగునీటి సరఫరా',
        department: 'మెట్రో నీటి సరఫరా మరియు పైపులైన్ బోర్డు',
        sampleVoice: 'ఇందిరానగర్ 4వ క్రాస్‌లో రెండు రోజులుగా తాగునీరు రావడం లేదు, పైపులైన్ లీక్ అవుతోంది.',
      },
      ml: {
        short: 'കുടിവെള്ളം',
        full: 'കുടിവെള്ള വിതരണം',
        department: 'കുടിവെള്ള വിതരണ & പൈപ്പ്‌ലൈൻ വിഭാഗം',
        sampleVoice: 'ഞങ്ങളുടെ പ്രദേശത്ത് രണ്ട് ദിവസമായി കുടിവെള്ളം വരുന്നില്ല, പൈപ്പ്‌ലൈൻ ചോർച്ചയുണ്ട്.',
      },
    },
  },
  {
    id: 'Drainage and sewage',
    shortEn: 'Drainage',
    shortTa: 'வடிகால்',
    fullEn: 'Drainage and sewage',
    fullTa: 'வடிகால் மற்றும் கழிவுநீர்',
    departmentEn: 'Stormwater Drain & Sewerage Board',
    departmentTa: 'கழிவுநீர் மற்றும் வடிகால் வாரியம்',
    sampleVoice: 'Drainage block aagi road full-a sewage water overflow aaguthu, romba smell varuthu.',
    labels: {
      en: {
        short: 'Drainage',
        full: 'Drainage and sewage',
        department: 'Stormwater Drain & Sewerage Board',
        sampleVoice: 'Drainage block aagi road full-a sewage water overflow aaguthu, romba smell varuthu.',
      },
      ta: {
        short: 'வடிகால்',
        full: 'வடிகால் மற்றும் கழிவுநீர்',
        department: 'கழிவுநீர் மற்றும் வடிகால் வாரியம்',
        sampleVoice: 'வடிகால் அடைப்பால் கழிவுநீர் சாலையில் வழிந்து கடும் துர்நாற்றம் வீசுகிறது.',
      },
      hi: {
        short: 'नाली और सीवर',
        full: 'नाली और सीवेज',
        department: 'बरसाती नाली एवं सीवरेज बोर्ड',
        sampleVoice: 'नाली जाम होने से पूरी सड़क पर गंदा पानी बह रहा है और बहुत बदबू आ रही है।',
      },
      kn: {
        short: 'ಒಳಚರಂಡಿ',
        full: 'ಒಳಚರಂಡಿ ಮತ್ತು ಕೊಳಚೆ ನೀರು',
        department: 'ಮಳೆನೀರು ಚರಂಡಿ ಮತ್ತು ಒಳಚರಂಡಿ ಮಂಡಳಿ',
        sampleVoice: 'ಚರಂಡಿ ಕಟ್ಟಿಕೊಂಡು ರಸ್ತೆಯೆಲ್ಲಾ ಕೊಳಚೆ ನೀರು ಹರಿಯುತ್ತಿದೆ, ತುಂಬಾ ದುರ್ವಾಸನೆ ಬರುತ್ತಿದೆ.',
      },
      te: {
        short: 'డ్రైనేజీ',
        full: 'డ్రైనేజీ మరియు మురుగునీరు',
        department: 'వర్షపు నీటి కాలువ మరియు మురుగునీటి బోర్డు',
        sampleVoice: 'డ్రైనేజీ మూసుకుపోయి రోడ్డు అంతా మురుగునీరు పారుతోంది, చాలా దుర్వాసన వస్తోంది.',
      },
      ml: {
        short: 'ഡ്രെയിനേജ്',
        full: 'ഡ്രെയിനേജും മലിനജലവും',
        department: 'മഴവെള്ള ഓട & സ്വീവറേജ് വിഭാഗം',
        sampleVoice: 'ഓട അടഞ്ഞതിനാൽ റോഡിൽ മുഴുവൻ മലിനജലം ഒഴുകുകയാണ്, കടുത്ത ദുർഗന്ധമുണ്ട്.',
      },
    },
  },
  {
    id: 'Public infrastructure',
    shortEn: 'Public Spaces',
    shortTa: 'பொது கட்டமைப்பு',
    fullEn: 'Public infrastructure',
    fullTa: 'பொதுக் கட்டமைப்பு வசதிகள்',
    departmentEn: 'Civic Infrastructure & Parks Division',
    departmentTa: 'பொதுக் கட்டமைப்பு மற்றும் பூங்காப் பிரிவு',
    sampleVoice: 'Bus shelter roof broken near Gandhi Market, elderly people have nowhere to sit in the rain.',
    labels: {
      en: {
        short: 'Public Spaces',
        full: 'Public infrastructure',
        department: 'Civic Infrastructure & Parks Division',
        sampleVoice: 'Bus shelter roof broken near Gandhi Market, elderly people have nowhere to sit in the rain.',
      },
      ta: {
        short: 'பொது கட்டமைப்பு',
        full: 'பொதுக் கட்டமைப்பு வசதிகள்',
        department: 'பொதுக் கட்டமைப்பு மற்றும் பூங்காப் பிரிவு',
        sampleVoice: 'காந்தி சந்தை அருகே பேருந்து நிழற்குடை கூரை உடைந்துள்ளது, முதியவர்கள் நிற்க இடமில்லை.',
      },
      hi: {
        short: 'सार्वजनिक सुविधाएं',
        full: 'सार्वजनिक बुनियादी ढांचा',
        department: 'नागरिक अवसंरचना एवं उद्यान प्रभाग',
        sampleVoice: 'गांधी मार्केट के पास बस शेल्टर की छत टूटी हुई है, बारिश में बुजुर्गों के बैठने की जगह नहीं है।',
      },
      kn: {
        short: 'ಸಾರ್ವಜನಿಕ ಸೌಲಭ್ಯ',
        full: 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ',
        department: 'ನಾಗರಿಕ ಮೂಲಸೌಕರ್ಯ ಮತ್ತು ಉದ್ಯಾನ ವಿಭಾಗ',
        sampleVoice: 'ಗಾಂಧಿ ಮಾರುಕಟ್ಟೆ ಹತ್ತಿರ ಬಸ್ ತಂಗುದಾಣದ ಛಾವಣಿ ಮುರಿದಿದ್ದು, ವೃದ್ಧರಿಗೆ ಕುಳಿತುಕೊಳ್ಳಲು ಜಾಗವಿಲ್ಲ.',
      },
      te: {
        short: 'ప్రజా సౌకర్యాలు',
        full: 'ప్రజా మౌలిక సదుపాయాలు',
        department: 'పౌర మౌలిక సదుపాయాలు మరియు ఉద్యానవన విభాగం',
        sampleVoice: 'గాంధీ మార్కెట్ దగ్గర బస్ షెల్టర్ పైకప్పు విరిగిపోయింది, వర్షంలో వృద్ధులు కూర్చోవడానికి చోటు లేదు.',
      },
      ml: {
        short: 'പൊതു സൗകര്യങ്ങൾ',
        full: 'പൊതു അടിസ്ഥാന സൗകര്യങ്ങൾ',
        department: 'പൊതു അടിസ്ഥാന സൗകര്യ & പാർക്ക് വിഭാഗം',
        sampleVoice: 'ഗാന്ധി മാർക്കറ്റിന് സമീപം ബസ് ഷെൽട്ടർ മേൽക്കൂര തകർന്നിരിക്കുന്നു, പ്രായമായവർക്ക് ഇരിക്കാൻ സ്ഥലമില്ല.',
      },
    },
  },
  {
    id: 'Other civic issues',
    shortEn: 'Other Civic',
    shortTa: 'பிற புகார்கள்',
    fullEn: 'Other civic issues',
    fullTa: 'பிற நகராட்சி புகார்கள்',
    departmentEn: 'Municipal General Grievance Cell',
    departmentTa: 'நகராட்சி பொதுக் குறைதீர் பிரிவு',
    sampleVoice: 'Stray cattle blocking traffic near the railway crossing every evening.',
    labels: {
      en: {
        short: 'Other Civic',
        full: 'Other civic issues',
        department: 'Municipal General Grievance Cell',
        sampleVoice: 'Stray cattle blocking traffic near the railway crossing every evening.',
      },
      ta: {
        short: 'பிற புகார்கள்',
        full: 'பிற நகராட்சி புகார்கள்',
        department: 'நகராட்சி பொதுக் குறைதீர் பிரிவு',
        sampleVoice: 'ரயில்வே கேட் அருகே மாலை நேரத்தில் கால்நடைகளால் போக்குவரத்து நெரிசல் ஏற்படுகிறது.',
      },
      hi: {
        short: 'अन्य शिकायतें',
        full: 'अन्य नागरिक समस्याएं',
        department: 'नगरपालिका सामान्य शिकायत प्रकोष्ठ',
        sampleVoice: 'रेलवे क्रॉसिंग के पास हर शाम आवारा मवेशियों के कारण ट्रैफिक जाम लग जाता है।',
      },
      kn: {
        short: 'ಇತರ ದೂರುಗಳು',
        full: 'ಇತರ ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳು',
        department: 'ಪುರಸಭೆ ಸಾಮಾನ್ಯ ದೂರು ವಿಭಾಗ',
        sampleVoice: 'ರೈಲ್ವೆ ಕ್ರಾಸಿಂಗ್ ಹತ್ತಿರ ಪ್ರತಿದಿನ ಸಂಜೆ ಬಿಡಾಡಿ ದನಗಳಿಂದ ಟ್ರಾಫಿಕ್ ಜಾಮ್ ಆಗುತ್ತಿದೆ.',
      },
      te: {
        short: 'ఇతర ఫిర్యాదులు',
        full: 'ఇతర పౌర సమస్యలు',
        department: 'మున్సిపల్ సాధారణ ఫిర్యాదుల విభాగం',
        sampleVoice: 'రైల్వే క్రాసింగ్ దగ్గర ప్రతి సాయంత్రం పశువుల వల్ల ట్రాఫిక్ జామ్ అవుతోంది.',
      },
      ml: {
        short: 'മറ്റ് പരാതികൾ',
        full: 'മറ്റ് നഗരസഭാ പരാതികൾ',
        department: 'മുനിസിപ്പൽ പൊതു പരാതി പരിഹാര വിഭാഗം',
        sampleVoice: 'റെയിൽവേ ക്രോസിംഗിന് സമീപം എല്ലാ വൈകുന്നേരവും അലഞ്ഞുതിരിയുന്ന കന്നുകാലികൾ കാരണം ഗതാഗതക്കുരുക്കുണ്ട്.',
      },
    },
  },
];

export function getCategoryDisplay(
  cat: CategoryMeta,
  uiLang: UiLanguage,
): CategoryLocaleLabels {
  return cat.labels[uiLang] ?? cat.labels.en;
}

export const SPEECH_LANGUAGES: {
  code: SpeechLanguageCode;
  recognitionLocale: string;
  labelEn: string;
  labelNative: string;
}[] = [
  { code: 'auto', recognitionLocale: 'en-IN', labelEn: 'Auto / English', labelNative: 'en-IN' },
  { code: 'ta-IN', recognitionLocale: 'ta-IN', labelEn: 'Tamil', labelNative: 'தமிழ்' },
  { code: 'hi-IN', recognitionLocale: 'hi-IN', labelEn: 'Hindi', labelNative: 'हिन्दी' },
  { code: 'kn-IN', recognitionLocale: 'kn-IN', labelEn: 'Kannada', labelNative: 'ಕನ್ನಡ' },
  { code: 'te-IN', recognitionLocale: 'te-IN', labelEn: 'Telugu', labelNative: 'తెలుగు' },
  { code: 'ml-IN', recognitionLocale: 'ml-IN', labelEn: 'Malayalam', labelNative: 'മലയാളം' },
];

export const CITY_PRESETS: { name: string; lat: number; lng: number }[] = [
  { name: 'Chennai', lat: 13.058, lng: 80.255 },
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Kochi', lat: 9.96, lng: 76.28 },
  { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
  { name: 'Madurai', lat: 9.9252, lng: 78.1198 },
  { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
];

export const ALL_STATUSES: ComplaintStatus[] = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
];

export function getDepartmentForCategory(category: CivicCategory): string {
  const found = CIVIC_CATEGORIES.find((c) => c.id === category);
  return found ? found.departmentEn : 'Municipal General Grievance Cell';
}

export function normalizeCivicCategory(raw: string): CivicCategory {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('street') || lower.includes('light') || lower.includes('electric')) {
    return 'Streetlights and electricity';
  }
  if (lower.includes('garbage') || lower.includes('waste') || lower.includes('sanitation') || lower.includes('trash')) {
    return 'Garbage collection and sanitation';
  }
  if (lower.includes('road') || lower.includes('pothole')) {
    return 'Roads and potholes';
  }
  if (lower.includes('water')) {
    return 'Water supply';
  }
  if (lower.includes('drain') || lower.includes('sewage') || lower.includes('gutter')) {
    return 'Drainage and sewage';
  }
  if (lower.includes('public') || lower.includes('park') || lower.includes('bus') || lower.includes('infra')) {
    return 'Public infrastructure';
  }
  return 'Other civic issues';
}

export function generateComplaintId(date: Date = new Date(), randomSuffix?: number): string {
  const year = date.getFullYear();
  const suffix = randomSuffix ?? Math.floor(1000 + Math.random() * 9000);
  return `NV-${year}-${suffix}`;
}

export function validateTranscriptInput(transcript: string): { valid: boolean; reason?: string } {
  const trimmed = (transcript || '').trim();
  if (!trimmed) {
    return { valid: false, reason: 'Please speak or type your civic issue before analyzing.' };
  }
  if (trimmed.length < 8) {
    return {
      valid: false,
      reason: 'Please share a few more words about what happened and where it is located.',
    };
  }
  return { valid: true };
}

export function validateComplaintSubmission(input: {
  title: string;
  englishDescription: string;
  locationAddress: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!input.title.trim()) {
    errors.push('Complaint title is required.');
  }
  if (!input.englishDescription.trim()) {
    errors.push('Complaint description is required.');
  }
  if (!input.locationAddress.trim()) {
    errors.push('Please select or enter a street, area, or nearby landmark.');
  }
  return { valid: errors.length === 0, errors };
}

export function isValidImageDataUrl(dataUrl?: string): boolean {
  if (!dataUrl || !dataUrl.trim()) return true;
  if (dataUrl.length > 3_500_000) return false;
  return /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(dataUrl.trim());
}

export const LOCALIZED_URGENCY: Record<UiLanguage, Record<UrgencyLevel, string>> = {
  en: { Low: 'Low', Medium: 'Medium', High: 'High', Critical: 'Critical' },
  ta: { Low: 'குறைவு', Medium: 'நடுத்தரம்', High: 'அதிகம்', Critical: 'மிக அவசரம்' },
  hi: { Low: 'कम', Medium: 'मध्यम', High: 'उच्च', Critical: 'अति आवश्यक' },
  kn: { Low: 'ಕಡಿಮೆ', Medium: 'ಮಧ್ಯಮ', High: 'ಹೆಚ್ಚು', Critical: 'ಅತ್ಯಂತ ತುರ್ತು' },
  te: { Low: 'తక్కువ', Medium: 'మధ్యస్థం', High: 'అధికం', Critical: 'అత్యవసరం' },
  ml: { Low: 'കുറഞ്ഞത്', Medium: 'മിതമായത്', High: 'ഉയർന്നത്', Critical: 'അടിയന്തരം' },
};

export interface SmartDepartmentRecommendation {
  category: CivicCategory;
  departmentEn: string;
  departmentShortEn: string;
  departmentRegional: string;
  reasoningEn: string;
  reasoningRegional: string;
  confidence: 'High' | 'Medium';
}

const SMART_DEPARTMENT_META: Record<
  CivicCategory,
  {
    shortEn: string;
    reasons: Record<UiLanguage, string>;
  }
> = {
  'Streetlights and electricity': {
    shortEn: 'Electricity Department',
    reasons: {
      en: 'Broken streetlights, dark poles, and electrical supply issues are handled by the Electricity Department.',
      ta: 'தெருவிளக்கு பழுது மற்றும் மின் கம்ப பிரச்சனைகளை மின்சாரத் துறை சரிசெய்கிறது.',
      hi: 'खराब स्ट्रीट लाइट और बिजली के खंभों की मरम्मत विद्युत विभाग द्वारा की जाती है।',
      kn: 'ಹಾಳಾದ ಬೀದಿ ದೀಪಗಳು ಮತ್ತು ವಿದ್ಯುತ್ ಸಮಸ್ಯೆಗಳನ್ನು ವಿದ್ಯುತ್ ಇಲಾಖೆ ನಿರ್ವಹಿಸುತ್ತದೆ.',
      te: 'పాడైన వీధి దీపాలు మరియు విద్యుత్ సమస్యలను విద్యుత్ శాఖ పరిష్కరిస్తుంది.',
      ml: 'കേടായ തെരുവുവിളക്കുകളും വൈദ്യുതി തകരാറുകളും വൈദ്യുതി വിഭാഗം പരിഹരിക്കുന്നു.',
    },
  },
  'Garbage collection and sanitation': {
    shortEn: 'Sanitation Department',
    reasons: {
      en: 'Garbage accumulation, missed waste pickup, and overflowing bins belong to the Sanitation Department.',
      ta: 'குப்பைத் தேக்கம் மற்றும் சுகாதாரப் பிரச்சனைகளைத் திடக்கழிவு மற்றும் சுகாதாரத் துறை கையாள்கிறது.',
      hi: 'कचरा जमा होने, कूड़ा न उठने और सफाई की समस्याओं के लिए स्वच्छता विभाग जिम्मेदार है।',
      kn: 'ಕಸ ಸಂಗ್ರಹಣೆ ವಿಳಂಬ ಮತ್ತು ನೈರ್ಮಲ್ಯ ಸಮಸ್ಯೆಗಳನ್ನು ನೈರ್ಮಲ್ಯ ಇಲಾಖೆ ನೋಡಿಕೊಳ್ಳುತ್ತದೆ.',
      te: 'చెత్త పేరుకుపోవడం మరియు పారిశుధ్య సమస్యలను పారిశుధ్య శాఖ పర్యవేక్షిస్తుంది.',
      ml: 'മാലിന്യം കുന്നുകൂടുന്നതും ശുചീകരണ പ്രശ്നങ്ങളും ശുചീകരണ വിഭാഗം കൈകാര്യം ചെയ്യുന്നു.',
    },
  },
  'Roads and potholes': {
    shortEn: 'Roads Department',
    reasons: {
      en: 'Road damage, deep potholes, and unsafe street surfaces are maintained by the Roads Department.',
      ta: 'சாலைப் பழுதுகள் மற்றும் குழிகளைச் சாலைப் பராமரிப்புத் துறை சரிசெய்கிறது.',
      hi: 'टूटी सड़कें और गड्ढों की मरम्मत सड़क एवं राजमार्ग विभाग द्वारा की जाती है।',
      kn: 'ಹಾಳಾದ ರಸ್ತೆಗಳು ಮತ್ತು ಗುಂಡಿಗಳ ದುರಸ್ತಿಯನ್ನು ರಸ್ತೆ ನಿರ್ವಹಣಾ ಇಲಾಖೆ ಮಾಡುತ್ತದೆ.',
      te: 'దెబ్బతిన్న రోడ్లు మరియు గుంతల మరమ్మతులను రోడ్లు మరియు రహదారుల శాఖ చేపడుతుంది.',
      ml: 'തകർന്ന റോഡുകളും കുഴികളും റോഡ് പരിപാലന വിഭാഗം നന്നാക്കുന്നു.',
    },
  },
  'Water supply': {
    shortEn: 'Water Supply Department',
    reasons: {
      en: 'Water pipe leakage, low pressure, and drinking water disruptions are handled by the Water Supply Department.',
      ta: 'குடிநீர் குழாய் கசிவு மற்றும் நீர் விநியோகத் தடையைக் குடிநீர் வழங்கல் வாரியம் சரிசெய்கிறது.',
      hi: 'पानी के पाइप लीकेज और पेयजल आपूर्ति की बाधाओं के लिए जल आपूर्ति विभाग जिम्मेदार है।',
      kn: 'ನೀರಿನ ಪೈಪ್ ಸೋರಿಕೆ ಮತ್ತು ಕುಡಿಯುವ ನೀರಿನ ಸಮಸ್ಯೆಯನ್ನು ನೀರು ಸರಬರಾಜು ಮಂಡಳಿ ಸರಿಪಡಿಸುತ್ತದೆ.',
      te: 'నీటి పైపు లీకేజీ మరియు తాగునీటి సరఫరా సమస్యలను నీటి సరఫరా శాఖ పరిష్కరిస్తుంది.',
      ml: 'കുടിവെള്ള പൈപ്പ് ചോർച്ചയും ജലവിതരണ തടസ്സങ്ങളും കുടിവെള്ള വിതരണ വിഭാഗം പരിഹരിക്കുന്നു.',
    },
  },
  'Drainage and sewage': {
    shortEn: 'Drainage & Sewerage Department',
    reasons: {
      en: 'Blocked stormwater drains and sewage overflows are cleared by the Drainage & Sewerage Department.',
      ta: 'வடிகால் அடைப்பு மற்றும் கழிவுநீர் வழிந்தோடுதலை வடிகால் வாரியம் சரிசெய்கிறது.',
      hi: 'बंद नाली और सीवर ओवरफ्लो की समस्या का समाधान सीवरेज एवं जल निकासी बोर्ड करता है।',
      kn: 'ಚರಂಡಿ ಕಟ್ಟಿಕೊಳ್ಳುವುದು ಮತ್ತು ಕೊಳಚೆ ನೀರಿನ ಸಮಸ್ಯೆಯನ್ನು ಒಳಚರಂಡಿ ಮಂಡಳಿ ನಿವಾರಿಸುತ್ತದೆ.',
      te: 'డ్రైనేజీ అడ్డంకులు మరియు మురుగునీటి సమస్యలను డ్రైనేజీ మరియు మురుగునీటి బోర్డు క్లియర్ చేస్తుంది.',
      ml: 'ഓട അടയുന്നതും മലിനജല ഒഴുക്കും സ്വീവറേജ് & ഡ്രെയിനേജ് വിഭാഗം പരിഹരിക്കുന്നു.',
    },
  },
  'Public infrastructure': {
    shortEn: 'Public Infrastructure Department',
    reasons: {
      en: 'Damaged bus shelters, footpaths, and public park facilities fall under the Public Infrastructure Department.',
      ta: 'பேருந்து நிழற்குடை, நடைபாதை மற்றும் பூங்கா பராமரிப்பைப் பொதுக் கட்டமைப்புப் பிரிவு கையாள்கிறது.',
      hi: 'टूटे बस शेल्टर, फुटपाथ और पार्क सुविधाओं की देखरेख नागरिक अवसंरचना प्रभाग करता है।',
      kn: 'ಬಸ್ ತಂಗುದಾಣ, ಪಾದಚಾರಿ ಮಾರ್ಗ ಮತ್ತು ಉದ್ಯಾನ ಸೌಲಭ್ಯಗಳನ್ನು ನಾಗರಿಕ ಮೂಲಸೌಕರ್ಯ ವಿಭಾಗ ನಿರ್ವಹಿಸುತ್ತದೆ.',
      te: 'బస్ షెల్టర్లు, ఫుట్‌పాత్‌లు మరియు పార్క్ సదుపాయాలను పౌర మౌలిక సదుపాయాల విభాగం నిర్వహిస్తుంది.',
      ml: 'ബസ് ഷെൽട്ടറുകൾ, നടപ്പാതകൾ, പാർക്കുകൾ എന്നിവയുടെ അറ്റകുറ്റപ്പണികൾ പൊതു അടിസ്ഥാന സൗകര്യ വിഭാഗം നടത്തുന്നു.',
    },
  },
  'Other civic issues': {
    shortEn: 'Municipal Grievance Department',
    reasons: {
      en: 'General neighborhood hazards and uncategorized civic concerns are routed to the Municipal Grievance Cell.',
      ta: 'பிற நகராட்சிப் புகார்கள் பொதுக் குறைதீர் பிரிவுக்கு அனுப்பப்படுகின்றன.',
      hi: 'अन्य सामान्य नागरिक समस्याएं नगरपालिका शिकायत प्रकोष्ठ को भेजी जाती हैं।',
      kn: 'ಇತರ ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳನ್ನು ಪುರಸಭೆ ಸಾಮಾನ್ಯ ದೂರು ವಿಭಾಗಕ್ಕೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.',
      te: 'ఇతర పౌర సమస్యలను మున్సిపల్ సాధారణ ఫిర్యాదుల విభాగానికి పంపిస్తారు.',
      ml: 'മറ്റ് പൊതു നഗരസഭാ പരാതികൾ മുനിസിപ്പൽ പരാതി പരിഹാര വിഭാഗത്തിലേക്ക് അയക്കുന്നു.',
    },
  },
};

export function getSmartDepartmentRecommendation(
  category: CivicCategory,
  targetLang: UiLanguage,
  customReasoningRegional?: string,
  customReasoningEn?: string,
  customDepartmentRegional?: string,
  confidence: 'High' | 'Medium' = 'High',
): SmartDepartmentRecommendation {
  const catMeta = CIVIC_CATEGORIES.find((c) => c.id === category) ?? CIVIC_CATEGORIES[6];
  const deptMeta = SMART_DEPARTMENT_META[category] ?? SMART_DEPARTMENT_META['Other civic issues'];
  const localizedDisplay = getCategoryDisplay(catMeta, targetLang);

  return {
    category,
    departmentEn: catMeta.departmentEn,
    departmentShortEn: deptMeta.shortEn,
    departmentRegional: customDepartmentRegional?.trim() || localizedDisplay.department,
    reasoningEn: customReasoningEn?.trim() || deptMeta.reasons.en,
    reasoningRegional:
      customReasoningRegional?.trim() || deptMeta.reasons[targetLang] || deptMeta.reasons.en,
    confidence,
  };
}

function getLocalizedAnalysisLabels(
  analysis: StructuredComplaintAnalysis,
  targetLang: UiLanguage,
) {
  const catMeta = CIVIC_CATEGORIES.find((c) => c.id === analysis.category);
  const localizedCat = catMeta ? getCategoryDisplay(catMeta, targetLang) : null;
  const title =
    targetLang === 'en'
      ? analysis.title
      : analysis.regionalTitle?.trim() || analysis.title;
  const category = localizedCat ? localizedCat.full : analysis.category;
  const department =
    targetLang === 'en'
      ? analysis.department
      : analysis.recommendedDepartmentRegional?.trim() ||
        (localizedCat ? localizedCat.department : analysis.department);
  const urgency = LOCALIZED_URGENCY[targetLang]?.[analysis.urgency] ?? analysis.urgency;
  const summary =
    targetLang === 'en'
      ? analysis.englishDescription
      : analysis.regionalDescription || analysis.englishDescription;

  return { title, category, department, urgency, summary };
}

export function buildAnalysisReadbackText(
  analysis: StructuredComplaintAnalysis,
  targetLang: UiLanguage,
): string {
  const { title, department, summary } = getLocalizedAnalysisLabels(analysis, targetLang);
  const followUp =
    targetLang === 'ta' && analysis.followUpQuestionTamil
      ? analysis.followUpQuestionTamil
      : analysis.followUpQuestion;

  if (targetLang === 'ta') {
    const qPart = followUp ? ` கூடுதல் கேள்வி: ${followUp}` : '';
    return `புகார் விவரம்: ${title}. பரிந்துரைக்கப்பட்ட துறை: ${department}. சுருக்கம்: ${summary}.${qPart}`;
  }
  if (targetLang === 'hi') {
    const qPart = followUp ? ` अगला प्रश्न: ${followUp}` : '';
    return `शिकायत विवरण: ${title}। अनुशंसित विभाग: ${department}। सारांश: ${summary}।${qPart}`;
  }
  if (targetLang === 'kn') {
    const qPart = followUp ? ` ಹೆಚ್ಚುವರಿ ಪ್ರಶ್ನೆ: ${followUp}` : '';
    return `ದೂರು ವಿವರ: ${title}. ಶಿಫಾರಸು ಮಾಡಿದ ಇಲಾಖೆ: ${department}. ಸಾರಾಂಶ: ${summary}.${qPart}`;
  }
  if (targetLang === 'te') {
    const qPart = followUp ? ` అదనపు ప్రశ్న: ${followUp}` : '';
    return `ఫిర్యాదు వివరాలు: ${title}. సిఫార్సు చేసిన శాఖ: ${department}. సారాంశం: ${summary}.${qPart}`;
  }
  if (targetLang === 'ml') {
    const qPart = followUp ? ` തുടർ ചോദ്യം: ${followUp}` : '';
    return `പരാതി വിവരങ്ങൾ: ${title}. നിർദ്ദേശിച്ച വിഭാഗം: ${department}. സംഗ്രഹം: ${summary}.${qPart}`;
  }
  const qPart = followUp ? ` Follow-up question: ${followUp}` : '';
  return `${title}. Recommended department: ${department}. Summary: ${summary}.${qPart}`;
}

export function buildReviewReadbackText(
  analysis: StructuredComplaintAnalysis,
  location: ComplaintLocation,
  targetLang: UiLanguage,
): string {
  const loc = [location.address, location.landmark].filter(Boolean).join(', ');
  const { title, category, department, urgency, summary } = getLocalizedAnalysisLabels(
    analysis,
    targetLang,
  );

  if (targetLang === 'ta') {
    const locPart = loc ? `இடம்: ${loc}.` : 'இடம் இன்னும் குறிப்பிடப்படவில்லை.';
    return `புகார் சரிபார்ப்பு. தலைப்பு: ${title}. பிரிவு: ${category}. துறை: ${department}. அவசர நிலை: ${urgency}. ${locPart} சுருக்கம்: ${summary}`;
  }
  if (targetLang === 'hi') {
    const locPart = loc ? `स्थान: ${loc}।` : 'स्थान अभी दर्ज नहीं किया गया है।';
    return `शिकायत समीक्षा। शीर्षक: ${title}। श्रेणी: ${category}। विभाग: ${department}। प्राथमिकता: ${urgency}। ${locPart} विवरण: ${summary}`;
  }
  if (targetLang === 'kn') {
    const locPart = loc ? `ಸ್ಥಳ: ${loc}.` : 'ಸ್ಥಳವನ್ನು ಇನ್ನೂ ನಮೂದಿಸಲಾಗಿಲ್ಲ.';
    return `ದೂರು ಪರಿಶೀಲನೆ. ಶೀರ್ಷಿಕೆ: ${title}. ವಿಭಾಗ: ${category}. ಇಲಾಖೆ: ${department}. ತುರ್ತು ಮಟ್ಟ: ${urgency}. ${locPart} ಸಾರಾಂಶ: ${summary}`;
  }
  if (targetLang === 'te') {
    const locPart = loc ? `స్థలం: ${loc}.` : 'స్థలం ఇంకా నమోదు చేయలేదు.';
    return `ఫిర్యాదు సమీక్ష. శీర్షిక: ${title}. విభాగం: ${category}. శాఖ: ${department}. అత్యవసర స్థాయి: ${urgency}. ${locPart} సారాంశం: ${summary}`;
  }
  if (targetLang === 'ml') {
    const locPart = loc ? `സ്ഥലം: ${loc}.` : 'സ്ഥലം ഇതുവരെ നൽകിയിട്ടില്ല.';
    return `പരാതി പരിശോധന. ശീർഷകം: ${title}. വിഭാഗം: ${category}. വകുപ്പ്: ${department}. അടിയന്തര നില: ${urgency}. ${locPart} സംഗ്രഹം: ${summary}`;
  }
  const locPart = loc ? `Location: ${loc}.` : 'Location not yet entered.';
  return `Reviewing your complaint. Title: ${title}. Category: ${category}. Routed to: ${department}. Urgency: ${urgency}. ${locPart} Summary: ${summary}`;
}

export function buildEscalationMessage(
  complaint: ComplaintRecord,
  citizenNote?: string,
): string {
  const submittedDate = new Date(complaint.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const locText = [complaint.location.address, complaint.location.landmark]
    .filter(Boolean)
    .join(' — ');

  const lines = [
    `CITIZEN FOLLOW-UP & ESCALATION NOTICE`,
    `Reference ID: ${complaint.id}`,
    `Department: ${complaint.department}`,
    `Category: ${complaint.category}`,
    `Location: ${locText || 'Not specified'}`,
    `Originally Logged: ${submittedDate} | Current Status: ${complaint.status}`,
    `Urgency: ${complaint.urgency}`,
    ``,
    `Issue Summary (English): ${complaint.englishDescription}`,
    `Issue Summary (${complaint.regionalLanguageName}): ${complaint.regionalDescription}`,
  ];

  if (citizenNote && citizenNote.trim()) {
    lines.push('', `Citizen Update: ${citizenNote.trim()}`);
  }

  lines.push(
    '',
    `This civic issue remains unresolved. Requesting prompt field inspection and resolution.`,
    `— Reported via NammaVoice (Prototype Civic Registry)`,
  );

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export const SAMPLE_COMPLAINTS: ComplaintRecord[] = [
  {
    id: 'NV-2026-1042',
    title: 'Non-working streetlight near Mylapore bus stop',
    category: 'Streetlights and electricity',
    department: 'Electrical & Street Lighting Wing',
    originalTranscript:
      'Enga street-la moonu naala streetlight work aagala, bus stop pakkathula irukku.',
    detectedLanguage: 'Tanglish (Tamil + English)',
    englishDescription:
      'The streetlight near the bus stop on our street has not been working for the past three days, creating unsafe visibility at night for pedestrians and commuters.',
    regionalDescription:
      'எங்கள் தெருவில் பேருந்து நிறுத்தம் அருகே உள்ள தெருவிளக்கு கடந்த மூன்று நாட்களாக எரியவில்லை. இரவு நேரத்தில் பொதுமக்கள் நடமாடுவதற்கு சிரமமாக உள்ளது.',
    regionalLanguageName: 'Tamil',
    location: {
      address: 'Luz Church Road, Mylapore, Chennai',
      landmark: 'Near Mylapore Bus Stop',
      lat: 13.0368,
      lng: 80.2676,
      source: 'map',
    },
    durationMentioned: '3 days',
    urgency: 'High',
    status: 'Under Review',
    createdAt: '2026-11-24T09:30:00.000Z',
    updatedAt: '2026-11-25T14:15:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1039',
    title: 'Deep pothole outside Government High School gate',
    category: 'Roads and potholes',
    department: 'Roads & Highways Maintenance Dept',
    originalTranscript:
      'School gate munnadi periya pothole irukku, mazhai thanni ninnu two-wheeler ellam skid aaguthu.',
    detectedLanguage: 'Tanglish (Tamil + English)',
    englishDescription:
      'A large pothole filled with rainwater right in front of the school gate is causing two-wheelers to skid and endangering children.',
    regionalDescription:
      'பள்ளி வாயிலின் முன் பெரிய சாலைக் குழியில் மழைநீர் தேங்கியுள்ளதால் இருசக்கர வாகனங்கள் வழுக்கி விழுகின்றன. மாணவர்களுக்கும் ஆபத்தாக உள்ளது.',
    regionalLanguageName: 'Tamil',
    location: {
      address: '2nd Avenue, Anna Nagar, Chennai',
      landmark: 'Opposite Government High School Gate',
      lat: 13.085,
      lng: 80.2101,
      source: 'gps',
    },
    durationMentioned: 'Since recent rains',
    urgency: 'Critical',
    status: 'In Progress',
    createdAt: '2026-11-22T07:45:00.000Z',
    updatedAt: '2026-11-27T11:20:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1031',
    title: 'Overflowing garbage bin and missed collection for 4 days',
    category: 'Garbage collection and sanitation',
    department: 'Solid Waste Management & Sanitation Dept',
    originalTranscript:
      'எங்கள் தெருவில் கடந்த நான்கு நாட்களாக குப்பை வண்டி வரவில்லை, குப்பைத் தொட்டி நிரம்பி வழிகிறது.',
    detectedLanguage: 'Tamil',
    englishDescription:
      'The garbage collection vehicle has not visited our street for the past four days, and the community bin is overflowing onto the road.',
    regionalDescription:
      'எங்கள் தெருவில் கடந்த நான்கு நாட்களாக குப்பை வண்டி வரவில்லை. இதனால் குப்பைத் தொட்டி நிரம்பி சாலையில் சிதறி சுகாதாரக் கேடு ஏற்பட்டுள்ளது.',
    regionalLanguageName: 'Tamil',
    location: {
      address: 'RS Puram East, Coimbatore',
      landmark: 'Near Uzhavar Sandhai Corner',
      lat: 11.0085,
      lng: 76.9512,
      source: 'manual',
    },
    durationMentioned: '4 days',
    urgency: 'High',
    status: 'Assigned',
    createdAt: '2026-11-21T16:10:00.000Z',
    updatedAt: '2026-11-23T10:00:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1018',
    title: 'Drinking water pipeline leakage on Indiranagar 4th Cross',
    category: 'Water supply',
    department: 'Metro Water Supply & Pipeline Board',
    originalTranscript:
      'Indiranagar 4th cross mein do din se peene ka paani nahi aa raha hai, pipeline leak ho rahi hai.',
    detectedLanguage: 'Hinglish (Hindi + English)',
    englishDescription:
      'Residents on Indiranagar 4th Cross have had no drinking water supply for two days due to a leaking main pipeline.',
    regionalDescription:
      'इंदिरानगर 4th क्रॉस में पाइपलाइन लीकेज के कारण पिछले दो दिनों से पीने के पानी की आपूर्ति बंद है। कृपया शीघ्र मरम्मत कराएँ।',
    regionalLanguageName: 'Hindi',
    location: {
      address: '4th Cross, Indiranagar, Bengaluru',
      landmark: 'Near Metro Pillar 74',
      lat: 12.9784,
      lng: 77.6408,
      source: 'gps',
    },
    durationMentioned: '2 days',
    urgency: 'High',
    status: 'Resolved',
    createdAt: '2026-11-18T08:15:00.000Z',
    updatedAt: '2026-11-20T17:30:00.000Z',
    resolvedByCitizen: true,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1012',
    title: 'Blocked stormwater drain causing sewage overflow',
    category: 'Drainage and sewage',
    department: 'Stormwater Drain & Sewerage Board',
    originalTranscript:
      'Drainage block aagi road full-a sewage water overflow aaguthu, romba smell varuthu.',
    detectedLanguage: 'Tanglish (Tamil + English)',
    englishDescription:
      'A blocked drainage line is causing sewage water to overflow across the street with a severe foul odor.',
    regionalDescription:
      'வடிகால் அடைப்பு ஏற்பட்டு கழிவுநீர் சாலை முழுவதும் வழிந்தோடுகிறது. இதனால் கடுமையான துர்நாற்றம் வீசுகிறது.',
    regionalLanguageName: 'Tamil',
    location: {
      address: 'West Masi Street, Madurai',
      landmark: 'Near Town Hall Arch',
      lat: 9.9195,
      lng: 78.1154,
      source: 'map',
    },
    durationMentioned: 'Not specified',
    urgency: 'Critical',
    status: 'Submitted',
    createdAt: '2026-11-26T11:05:00.000Z',
    updatedAt: '2026-11-26T11:05:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1045',
    title: 'Overflowing bin near Kapaleeshwarar Tank North',
    category: 'Garbage collection and sanitation',
    department: 'Solid Waste Management & Sanitation Dept',
    originalTranscript:
      'Mylapore tank pakkathula kuppai thotti nerambi vazhiyuthu.',
    detectedLanguage: 'Tanglish (Tamil + English)',
    englishDescription:
      'Garbage bin near the temple tank is overflowing and attracting stray animals.',
    regionalDescription:
      'மயிலாப்பூர் குளத்தின் அருகே உள்ள குப்பைத் தொட்டி நிரம்பி வழிகிறது.',
    regionalLanguageName: 'Tamil',
    location: {
      address: 'North Mada Street, Mylapore, Chennai',
      landmark: 'Near Kapaleeshwarar Tank',
      lat: 13.0342,
      lng: 80.2698,
      source: 'gps',
    },
    durationMentioned: '2 days',
    urgency: 'High',
    status: 'Submitted',
    createdAt: '2026-11-27T08:00:00.000Z',
    updatedAt: '2026-11-27T08:00:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1046',
    title: 'Broken road patch near Santhome High Road junction',
    category: 'Roads and potholes',
    department: 'Roads & Highways Maintenance Dept',
    originalTranscript:
      'Santhome road junction-la road romba damage aagi irukku.',
    detectedLanguage: 'Tanglish (Tamil + English)',
    englishDescription:
      'Asphalt has eroded near the Santhome High Road junction causing slow traffic.',
    regionalDescription:
      'சாந்தோம் நெடுஞ்சாலை சந்திப்பில் சாலை சேதமடைந்துள்ளது.',
    regionalLanguageName: 'Tamil',
    location: {
      address: 'Santhome High Road, Mylapore, Chennai',
      landmark: 'Near Santhome Bus Stop',
      lat: 13.0339,
      lng: 80.2752,
      source: 'gps',
    },
    durationMentioned: '1 week',
    urgency: 'High',
    status: 'Under Review',
    createdAt: '2026-11-27T12:15:00.000Z',
    updatedAt: '2026-11-27T12:15:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1047',
    title: 'Water logging near Luz Corner signal',
    category: 'Drainage and sewage',
    department: 'Stormwater Drain & Sewerage Board',
    originalTranscript:
      'Luz corner signal kitta drainage water nikkuthu.',
    detectedLanguage: 'Tanglish (Tamil + English)',
    englishDescription:
      'Stagnant drainage water near Luz Corner signal is blocking pedestrian crossing.',
    regionalDescription:
      'லஸ் கார்னர் சிக்னல் அருகே வடிகால் நீர் தேங்கியுள்ளது.',
    regionalLanguageName: 'Tamil',
    location: {
      address: 'RK Mutt Road, Mylapore, Chennai',
      landmark: 'Luz Corner Signal',
      lat: 13.0376,
      lng: 80.2649,
      source: 'map',
    },
    durationMentioned: '3 days',
    urgency: 'Medium',
    status: 'Assigned',
    createdAt: '2026-11-28T06:40:00.000Z',
    updatedAt: '2026-11-28T06:40:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1048',
    title: 'Dark streetlight stretch on Indiranagar 100ft Road',
    category: 'Streetlights and electricity',
    department: 'Electrical & Street Lighting Wing',
    originalTranscript:
      'Indiranagar 100ft road pe street light kharab hai.',
    detectedLanguage: 'Hinglish (Hindi + English)',
    englishDescription:
      'Multiple streetlights along Indiranagar 100ft Road near 4th Cross are unlit.',
    regionalDescription:
      'इंदिरानगर 100ft रोड पर स्ट्रीट लाइट काम नहीं कर रही है।',
    regionalLanguageName: 'Hindi',
    location: {
      address: '100ft Road, Indiranagar, Bengaluru',
      landmark: 'Near CMH Road Junction',
      lat: 12.9765,
      lng: 77.6418,
      source: 'gps',
    },
    durationMentioned: '4 days',
    urgency: 'High',
    status: 'In Progress',
    createdAt: '2026-11-28T10:15:00.000Z',
    updatedAt: '2026-11-28T10:15:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
  {
    id: 'NV-2026-1049',
    title: 'Broken streetlight near Ernakulam South Junction',
    category: 'Streetlights and electricity',
    department: 'Electrical & Street Lighting Wing',
    originalTranscript:
      'ഞങ്ങളുടെ തെരുവിൽ ബസ് സ്റ്റോപ്പിന് സമീപം മൂന്ന് ദിവസമായി തെരുവുവിളക്ക് കത്തുന്നില്ല.',
    detectedLanguage: 'Malayalam',
    englishDescription:
      'Streetlight near the bus stop close to Ernakulam South Junction has been out for three days.',
    regionalDescription:
      'എറണാകുളം സൗത്ത് ജംഗ്ഷന് സമീപം ബസ് സ്റ്റോപ്പിനടുത്തുള്ള തെരുവുവിളക്ക് മൂന്ന് ദിവസമായി കത്തുന്നില്ല.',
    regionalLanguageName: 'Malayalam',
    location: {
      address: 'MG Road South, Ernakulam, Kochi',
      landmark: 'Near Ernakulam South Bus Stop',
      lat: 9.9685,
      lng: 76.2902,
      source: 'gps',
    },
    durationMentioned: '3 days',
    urgency: 'Medium',
    status: 'Under Review',
    createdAt: '2026-11-28T15:20:00.000Z',
    updatedAt: '2026-11-28T15:20:00.000Z',
    resolvedByCitizen: false,
    isSample: true,
    escalations: [],
  },
];

export type HeatLevel = 'high' | 'moderate' | 'low';

export interface ComplaintHeatmapCluster {
  id: string;
  lat: number;
  lng: number;
  count: number;
  level: HeatLevel;
  color: string;
  areaLabel: string;
  categories: CivicCategory[];
}

export function classifyHeatZone(count: number): HeatLevel {
  if (count >= 4) return 'high';
  if (count >= 2) return 'moderate';
  return 'low';
}

export function getHeatZoneColor(level: HeatLevel): string {
  if (level === 'high') return '#DC2626'; // Red
  if (level === 'moderate') return '#F97316'; // Orange
  return '#16A34A'; // Green
}

export function buildComplaintHeatmapClusters(
  complaints: ComplaintRecord[],
  radiusDegrees = 0.025,
): ComplaintHeatmapCluster[] {
  const geoRecords = complaints.filter(
    (c) => typeof c.location?.lat === 'number' && typeof c.location?.lng === 'number',
  );
  const clusters: {
    lats: number[];
    lngs: number[];
    areaLabel: string;
    categories: Set<CivicCategory>;
  }[] = [];

  for (const record of geoRecords) {
    const lat = record.location.lat as number;
    const lng = record.location.lng as number;
    let matchedCluster: (typeof clusters)[number] | null = null;

    for (const cluster of clusters) {
      const avgLat = cluster.lats.reduce((a, b) => a + b, 0) / cluster.lats.length;
      const avgLng = cluster.lngs.reduce((a, b) => a + b, 0) / cluster.lngs.length;
      const dist = Math.hypot(lat - avgLat, lng - avgLng);
      if (dist <= radiusDegrees) {
        matchedCluster = cluster;
        break;
      }
    }

    if (matchedCluster) {
      matchedCluster.lats.push(lat);
      matchedCluster.lngs.push(lng);
      matchedCluster.categories.add(record.category);
    } else {
      clusters.push({
        lats: [lat],
        lngs: [lng],
        areaLabel: record.location.address || 'Municipal Area',
        categories: new Set([record.category]),
      });
    }
  }

  return clusters.map((c, index) => {
    const count = c.lats.length;
    const lat = Number((c.lats.reduce((a, b) => a + b, 0) / count).toFixed(5));
    const lng = Number((c.lngs.reduce((a, b) => a + b, 0) / count).toFixed(5));
    const level = classifyHeatZone(count);
    return {
      id: `heat-${index + 1}`,
      lat,
      lng,
      count,
      level,
      color: getHeatZoneColor(level),
      areaLabel: c.areaLabel,
      categories: Array.from(c.categories),
    };
  });
}

const OFFLINE_DRAFTS_KEY = 'nammavoice_offline_drafts_v1';

export function loadOfflineDrafts(): OfflineDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineDraft(draft: OfflineDraft): OfflineDraft[] {
  const existing = loadOfflineDrafts();
  const next = [draft, ...existing.filter((d) => d.draftId !== draft.draftId)];
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(OFFLINE_DRAFTS_KEY, JSON.stringify(next));
  }
  return next;
}

export function removeOfflineDraft(draftId: string): OfflineDraft[] {
  const next = loadOfflineDrafts().filter((d) => d.draftId !== draftId);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(OFFLINE_DRAFTS_KEY, JSON.stringify(next));
  }
  return next;
}

export type QuickCommandAction =
  | { type: 'open_dashboard'; label: string; matchedTrigger: string }
  | {
      type: 'report_category';
      category: CivicCategory;
      label: string;
      matchedTrigger: string;
      spokenText: string;
    }
  | { type: 'start_dictation'; label: string; matchedTrigger: string }
  | { type: 'voice_guide'; label: string; matchedTrigger: string }
  | { type: 'switch_language'; lang: UiLanguage; label: string; matchedTrigger: string };

const DASHBOARD_TRIGGERS = [
  'check my status',
  'check status',
  'track my complaints',
  'track complaints',
  'track complaint',
  'my complaints',
  'view status',
  'complaint status',
  'show status',
  'open dashboard',
  'புகார் நிலை',
  'புகார்களைக் கண்காணிக்க',
  'என் புகார்',
  'शिकायत स्थिति',
  'मेरी शिकायत',
  'ದೂರು ಸ್ಥಿತಿ',
  'ನನ್ನ ದೂರು',
  'ఫిర్యాదు స్థితి',
  'నా ఫిర్యాదు',
  'പരാതി നില',
  'എന്റെ പരാതി',
];

const CATEGORY_TRIGGERS: { category: CivicCategory; label: string; triggers: string[] }[] = [
  {
    category: 'Roads and potholes',
    label: 'Roads & Potholes',
    triggers: [
      'report a pothole',
      'report pothole',
      'pothole',
      'broken road',
      'damaged road',
      'road damage',
      'road issue',
      'குழி',
      'சாலை',
      'गड्ढा',
      'सड़क',
      'ಗುಂಡಿ',
      'ರಸ್ತೆ',
      'గుంత',
      'రోడ్డు',
      'കുഴി',
      'റോഡ്',
    ],
  },
  {
    category: 'Streetlights and electricity',
    label: 'Streetlights',
    triggers: [
      'report a streetlight',
      'report streetlight',
      'streetlight',
      'street light',
      'dark street',
      'electric pole',
      'தெருவிளக்கு',
      'स्ट्रीट लाइट',
      'ಬೀದಿ ದೀಪ',
      'వీధి దీపం',
      'തെരുവുവിളക്ക്',
    ],
  },
  {
    category: 'Garbage collection and sanitation',
    label: 'Garbage & Sanitation',
    triggers: [
      'report garbage',
      'report trash',
      'garbage',
      'overflowing bin',
      'waste pickup',
      'sanitation',
      'குப்பை',
      'कचरा',
      'ಕಸ',
      'చెత్త',
      'മാലിന്യം',
    ],
  },
  {
    category: 'Water supply',
    label: 'Water Supply',
    triggers: [
      'report water',
      'water issue',
      'water leak',
      'no water',
      'water supply',
      'drinking water',
      'குடிநீர்',
      'पानी',
      'ಕುಡಿಯುವ ನೀರು',
      'ನೀರು',
      'తాగునీరు',
      'నీరు',
      'കുടിവെള്ളം',
      'വെള്ളം',
    ],
  },
  {
    category: 'Drainage and sewage',
    label: 'Drainage & Sewage',
    triggers: [
      'report drainage',
      'drainage',
      'sewage',
      'blocked drain',
      'gutter',
      'வடிகால்',
      'கழிவுநீர்',
      'नाली',
      'सीवर',
      'ಚರಂಡಿ',
      'డ్రైనేజీ',
      'ഓട',
      'ഡ്രെയിനേജ്',
    ],
  },
  {
    category: 'Public infrastructure',
    label: 'Public Infrastructure',
    triggers: [
      'report bus shelter',
      'public bench',
      'park bench',
      'public toilet',
      'footpath',
      'பொது கட்டமைப்பு',
      'सार्वजनिक',
      'ಸಾರ್ವಜನಿಕ',
      'ప్రజా',
      'പൊതു',
    ],
  },
];

const LANGUAGE_TRIGGERS: { lang: UiLanguage; label: string; triggers: string[] }[] = [
  { lang: 'ta', label: 'Tamil (தமிழ்)', triggers: ['switch to tamil', 'tamil mode', 'in tamil'] },
  { lang: 'hi', label: 'Hindi (हिन्दी)', triggers: ['switch to hindi', 'hindi mode', 'in hindi'] },
  { lang: 'kn', label: 'Kannada (ಕನ್ನಡ)', triggers: ['switch to kannada', 'kannada mode', 'in kannada'] },
  { lang: 'te', label: 'Telugu (తెలుగు)', triggers: ['switch to telugu', 'telugu mode', 'in telugu'] },
  { lang: 'ml', label: 'Malayalam (മലയാളം)', triggers: ['switch to malayalam', 'malayalam mode', 'in malayalam'] },
  { lang: 'en', label: 'English', triggers: ['switch to english', 'english mode', 'in english'] },
];

export function matchQuickCommand(rawText: string): QuickCommandAction | null {
  const cleaned = (rawText || '').trim().toLowerCase().replace(/[.!?।,]+$/g, '');
  if (!cleaned || cleaned.length < 3) return null;

  for (const trigger of DASHBOARD_TRIGGERS) {
    if (cleaned.includes(trigger)) {
      return {
        type: 'open_dashboard',
        label: 'Track Complaints Dashboard',
        matchedTrigger: trigger,
      };
    }
  }

  for (const catEntry of CATEGORY_TRIGGERS) {
    for (const trigger of catEntry.triggers) {
      if (cleaned.includes(trigger)) {
        return {
          type: 'report_category',
          category: catEntry.category,
          label: catEntry.label,
          matchedTrigger: trigger,
          spokenText: rawText.trim(),
        };
      }
    }
  }

  for (const langEntry of LANGUAGE_TRIGGERS) {
    for (const trigger of langEntry.triggers) {
      if (cleaned.includes(trigger)) {
        return {
          type: 'switch_language',
          lang: langEntry.lang,
          label: langEntry.label,
          matchedTrigger: trigger,
        };
      }
    }
  }

  if (
    cleaned.includes('voice guide') ||
    cleaned.includes('read instructions') ||
    cleaned.includes('help me speak')
  ) {
    return {
      type: 'voice_guide',
      label: 'Voice Guide',
      matchedTrigger: 'voice guide',
    };
  }

  if (
    cleaned.includes('start speaking') ||
    cleaned.includes('start recording') ||
    cleaned.includes('open mic') ||
    cleaned.includes('report an issue') ||
    cleaned.includes('new complaint') ||
    cleaned.includes('file a complaint')
  ) {
    return {
      type: 'start_dictation',
      label: 'Start Voice Dictation',
      matchedTrigger: cleaned,
    };
  }

  return null;
}

export function buildQuickCategoryAnalysis(
  category: CivicCategory,
  uiLang: UiLanguage,
  spokenText?: string,
): StructuredComplaintAnalysis {
  const catMeta = CIVIC_CATEGORIES.find((c) => c.id === category) ?? CIVIC_CATEGORIES[0];
  const localeTarget = resolveComplaintAudioTarget({
    transcript: spokenText,
    uiLang,
  });
  const effectiveUiLang = localeTarget.uiLang;
  const localizedEn = getCategoryDisplay(catMeta, 'en');
  const regionalLangCode: UiLanguage = effectiveUiLang === 'en' ? 'ta' : effectiveUiLang;
  const localizedRegional = getCategoryDisplay(catMeta, regionalLangCode);
  const regionalLanguageName = getRegionalLanguageName(regionalLangCode);
  const smartDept = getSmartDepartmentRecommendation(category, regionalLangCode);

  const followUps: Record<UiLanguage, string> = {
    en: `Where is this ${localizedEn.short.toLowerCase()} issue located, and how long has it been happening?`,
    ta: `இந்த ${localizedRegional.short} பிரச்சனை எந்த தெருவில் அல்லது அடையாளத்தின் அருகில் உள்ளது?`,
    hi: `यह ${localizedRegional.short} की समस्या किस गली या मुख्य स्थान के पास है?`,
    kn: `ಈ ${localizedRegional.short} ಸಮಸ್ಯೆ ಯಾವ ಬೀದಿ ಅಥವಾ ಗುರುತಿನ ಹತ್ತಿರ ಇದೆ?`,
    te: `ఈ ${localizedRegional.short} సమస్య ఏ వీధి లేదా గుర్తు దగ్గర ఉంది?`,
    ml: `ഈ ${localizedRegional.short} പ്രശ്നം ഏത് തെരുവിലോ അടയാളത്തിന് സമീപമോ ആണ്?`,
  };

  const regionalDescriptions: Record<UiLanguage, string> = {
    en: `Citizen opened a quick ${localizedEn.full.toLowerCase()} report. Please confirm the street location and details.`,
    ta: `குடிமகன் ${localizedRegional.full} தொடர்பான விரைவு புகாரைத் தொடங்கியுள்ளார். சரியான இடம் மற்றும் விவரங்களைச் சேர்க்கவும்.`,
    hi: `नागरिक ने ${localizedRegional.full} की त्वरित शिकायत शुरू की है। कृपया सटीक स्थान और विवरण जोड़ें।`,
    kn: `ನಾಗರಿಕರು ${localizedRegional.full} ಕುರಿತು ತ್ವರಿತ ದೂರು ಪ್ರಾರಂಭಿಸಿದ್ದಾರೆ. ದಯವಿಟ್ಟು ನಿಖರವಾದ ಸ್ಥಳ ಮತ್ತು ವಿವರಗಳನ್ನು ಸೇರಿಸಿ.`,
    te: `పౌరుడు ${localizedRegional.full}పై త్వరిత ఫిర్యాదును ప్రారంభించారు. దయచేసి ఖచ్చితమైన స్థలం మరియు వివరాలను జోడించండి.`,
    ml: `പൗരൻ ${localizedRegional.full} സംബന്ധിച്ച് വേഗത്തിലുള്ള പരാതി ആരംഭിച്ചു. ദയവായി കൃത്യമായ സ്ഥലവും വിവരങ്ങളും നൽകുക.`,
  };

  const detectedLanguage =
    effectiveUiLang === 'ta'
      ? 'Tamil'
      : effectiveUiLang === 'hi'
        ? 'Hindi'
        : effectiveUiLang === 'kn'
          ? 'Kannada'
          : effectiveUiLang === 'te'
            ? 'Telugu'
            : effectiveUiLang === 'ml'
              ? 'Malayalam'
              : 'English';

  return {
    detectedLanguage,
    title: `${localizedEn.short} Issue Report`,
    regionalTitle: `${localizedRegional.short}`,
    category,
    department: getDepartmentForCategory(category),
    recommendedDepartmentRegional: smartDept.departmentRegional,
    departmentReasoning: smartDept.reasoningRegional,
    departmentReasoningEnglish: smartDept.reasoningEn,
    departmentConfidence: 'High',
    locationMentioned: '',
    durationMentioned: '',
    urgency: category === 'Drainage and sewage' || category === 'Roads and potholes' ? 'High' : 'Medium',
    englishDescription: `Citizen started a quick ${localizedEn.full.toLowerCase()} report (${spokenText?.trim() || localizedEn.short}). Please confirm the street location or add more details below.`,
    regionalDescription: regionalDescriptions[regionalLangCode],
    regionalLanguageName,
    missingInformation: ['Exact street or landmark'],
    followUpQuestion: followUps[effectiveUiLang],
    followUpQuestionTamil: effectiveUiLang === 'ta' ? followUps.ta : '',
  };
}
