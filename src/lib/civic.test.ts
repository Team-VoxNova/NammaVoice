import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAnalysisReadbackText,
  buildComplaintHeatmapClusters,
  buildEscalationMessage,
  buildQuickCategoryAnalysis,
  buildReviewReadbackText,
  buildWhatsAppShareUrl,
  CIVIC_CATEGORIES,
  classifyHeatZone,
  detectSpeechLocaleFromText,
  generateComplaintId,
  getCategoryDisplay,
  getDepartmentForCategory,
  getHeatZoneColor,
  getRegionalLanguageName,
  getSmartDepartmentRecommendation,
  getSpeechLangCodeForUiLang,
  getSpeechLocaleForUiLang,
  isUiLanguage,
  isValidImageDataUrl,
  matchQuickCommand,
  normalizeCivicCategory,
  resolveComplaintAudioTarget,
  SAMPLE_COMPLAINTS,
  validateComplaintSubmission,
  validateTranscriptInput,
} from './civic';

test('normalizeCivicCategory maps natural variations to the 7 standard civic categories', () => {
  assert.equal(normalizeCivicCategory('broken streetlight pole'), 'Streetlights and electricity');
  assert.equal(normalizeCivicCategory('overflowing garbage bin'), 'Garbage collection and sanitation');
  assert.equal(normalizeCivicCategory('road pothole near bus stand'), 'Roads and potholes');
  assert.equal(normalizeCivicCategory('drinking water pipeline leak'), 'Water supply');
  assert.equal(normalizeCivicCategory('sewage drainage blockage'), 'Drainage and sewage');
  assert.equal(normalizeCivicCategory('damaged public park bench'), 'Public infrastructure');
  assert.equal(normalizeCivicCategory('stray cattle traffic'), 'Other civic issues');
});

test('getDepartmentForCategory returns correct department name', () => {
  assert.equal(
    getDepartmentForCategory('Streetlights and electricity'),
    'Electrical & Street Lighting Wing',
  );
  assert.equal(getDepartmentForCategory('Water supply'), 'Metro Water Supply & Pipeline Board');
});

test('validateTranscriptInput rejects empty or too-short transcripts', () => {
  assert.equal(validateTranscriptInput('').valid, false);
  assert.equal(validateTranscriptInput('   ').valid, false);
  assert.equal(validateTranscriptInput('light').valid, false);
  assert.equal(
    validateTranscriptInput('Enga street-la moonu naala streetlight work aagala').valid,
    true,
  );
});

test('validateComplaintSubmission enforces required title, description, and location', () => {
  const missing = validateComplaintSubmission({
    title: '',
    englishDescription: 'Streetlight broken',
    locationAddress: '',
  });
  assert.equal(missing.valid, false);
  assert.equal(missing.errors.length, 2);

  const ok = validateComplaintSubmission({
    title: 'Broken streetlight',
    englishDescription: 'Streetlight not working for 3 days',
    locationAddress: 'Mylapore Bus Stop',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.errors.length, 0);
});

test('generateComplaintId formats NV-YYYY-XXXX deterministically when suffix provided', () => {
  const id = generateComplaintId(new Date('2026-11-28T00:00:00Z'), 4821);
  assert.equal(id, 'NV-2026-4821');
});

test('buildEscalationMessage and WhatsApp link preserve real complaint details', () => {
  const sample = SAMPLE_COMPLAINTS[0];
  const msg = buildEscalationMessage(sample, 'Still dark at night for senior citizens.');
  assert.ok(msg.includes(sample.id));
  assert.ok(msg.includes(sample.department));
  assert.ok(msg.includes('Still dark at night for senior citizens.'));

  const wa = buildWhatsAppShareUrl(msg);
  assert.ok(wa.startsWith('https://wa.me/?text='));
  assert.ok(wa.includes(encodeURIComponent(sample.id)));
});

test('isValidImageDataUrl accepts valid raster image data URLs and rejects SVG/script payloads', () => {
  assert.equal(isValidImageDataUrl(undefined), true);
  assert.equal(isValidImageDataUrl(''), true);
  assert.equal(isValidImageDataUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isValidImageDataUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isValidImageDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isValidImageDataUrl('javascript:alert(1)'), false);
});

test('buildReviewReadbackText and buildAnalysisReadbackText generate fully localized summaries across all 5 languages', () => {
  const sample = SAMPLE_COMPLAINTS[0];
  const analysis = {
    detectedLanguage: sample.detectedLanguage,
    title: sample.title,
    regionalTitle: 'மயிலாப்பூர் பேருந்து நிறுத்தம் அருகே தெருவிளக்கு எரியவில்லை',
    category: sample.category,
    department: sample.department,
    locationMentioned: sample.location.address,
    durationMentioned: sample.durationMentioned,
    urgency: sample.urgency,
    englishDescription: sample.englishDescription,
    regionalDescription: sample.regionalDescription,
    regionalLanguageName: sample.regionalLanguageName,
    missingInformation: [],
    followUpQuestion: '',
    followUpQuestionTamil: '',
  };

  const enText = buildReviewReadbackText(analysis, sample.location, 'en');
  assert.ok(enText.includes(sample.title));
  assert.ok(enText.includes(sample.location.address));
  assert.ok(enText.includes(sample.englishDescription));

  const taText = buildReviewReadbackText(analysis, sample.location, 'ta');
  assert.ok(taText.includes(analysis.regionalTitle));
  assert.ok(taText.includes('தெருவிளக்கு மற்றும் மின்சாரம்'));
  assert.ok(taText.includes(sample.regionalDescription));

  const hiText = buildReviewReadbackText(analysis, sample.location, 'hi');
  assert.ok(hiText.includes('शिकायत समीक्षा'));
  assert.ok(hiText.includes('स्ट्रीट लाइट और बिजली'));

  const knText = buildReviewReadbackText(analysis, sample.location, 'kn');
  assert.ok(knText.includes('ದೂರು ಪರಿಶೀಲನೆ'));
  assert.ok(knText.includes('ಬೀದಿ ದೀಪಗಳು ಮತ್ತು ವಿದ್ಯುತ್'));

  const teText = buildReviewReadbackText(analysis, sample.location, 'te');
  assert.ok(teText.includes('ఫిర్యాదు సమీక్ష'));
  assert.ok(teText.includes('వీధి దీపాలు మరియు విద్యుత్'));

  const mlText = buildReviewReadbackText(analysis, sample.location, 'ml');
  assert.ok(mlText.includes('പരാതി പരിശോധന'));
  assert.ok(mlText.includes('തെരുവുവിളക്കുകളും വൈദ്യുതിയും'));

  const analysisTa = buildAnalysisReadbackText(analysis, 'ta');
  assert.ok(analysisTa.includes('புகார் விவரம்'));
  assert.ok(analysisTa.includes(analysis.regionalTitle));

  const analysisEn = buildAnalysisReadbackText(analysis, 'en');
  assert.ok(analysisEn.includes(sample.title));
  assert.ok(analysisEn.includes(sample.englishDescription));
});

test('detectSpeechLocaleFromText and resolveComplaintAudioTarget match input complaint language and default English to en-IN', () => {
  assert.equal(detectSpeechLocaleFromText('எங்கள் தெருவில் குப்பை நிரம்பி உள்ளது'), 'ta-IN');
  assert.equal(detectSpeechLocaleFromText('हमारी गली में पानी नहीं आ रहा है'), 'hi-IN');
  assert.equal(detectSpeechLocaleFromText('ಶಾಲೆಯ ಗೇಟ್ ಮುಂದೆ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ'), 'kn-IN');
  assert.equal(detectSpeechLocaleFromText('మా వీధిలో వీధి దీపం వెలగడం లేదు'), 'te-IN');
  assert.equal(detectSpeechLocaleFromText('ഞങ്ങളുടെ തെരുവിൽ തെരുവുവിളക്ക് കത്തുന്നില്ല'), 'ml-IN');
  assert.equal(detectSpeechLocaleFromText('Enga street-la moonu naala streetlight work aagala'), 'ta-IN');
  assert.equal(detectSpeechLocaleFromText('Hamari gali mein paani nahi aa raha hai'), 'hi-IN');
  assert.equal(detectSpeechLocaleFromText('Njangalude theruvuvilakku kathunnilla'), 'ml-IN');
  assert.equal(detectSpeechLocaleFromText('Streetlight near school gate is broken'), null);

  // Post-analysis audio follows complaint input language even when UI is English
  assert.deepEqual(
    resolveComplaintAudioTarget({
      transcript: 'Indiranagar mein paani nahi aa raha',
      speechLang: 'auto',
      detectedLanguage: 'Hinglish (Hindi + English)',
      uiLang: 'en',
    }),
    { uiLang: 'hi', speechLocale: 'hi-IN' },
  );

  // Post-analysis audio uses Indian English (en-IN) when complaint was registered in English even on Tamil UI
  assert.deepEqual(
    resolveComplaintAudioTarget({
      transcript: 'Streetlight broken near market road',
      speechLang: 'ta-IN',
      detectedLanguage: 'English',
      uiLang: 'ta',
    }),
    { uiLang: 'en', speechLocale: 'en-IN' },
  );

  // Pre-analysis Listen Back detects Tamil/Telugu/Kannada/Hindi even when speechLang is auto and UI is English
  assert.deepEqual(
    resolveComplaintAudioTarget({
      transcript: 'మా వీధిలో వీధి దీపం వెలగడం లేదు',
      speechLang: 'auto',
      uiLang: 'en',
    }),
    { uiLang: 'te', speechLocale: 'te-IN' },
  );

  // Plain English transcript resolves to Indian English (en-IN)
  assert.deepEqual(
    resolveComplaintAudioTarget({
      transcript: 'Broken streetlight near bus stop',
      speechLang: 'auto',
      uiLang: 'en',
    }),
    { uiLang: 'en', speechLocale: 'en-IN' },
  );
});

test('language helpers and category display support English, Tamil, Hindi, Kannada, Telugu, and Malayalam', () => {
  for (const lang of ['en', 'ta', 'hi', 'kn', 'te', 'ml'] as const) {
    assert.equal(isUiLanguage(lang), true);
  }
  assert.equal(isUiLanguage('fr'), false);

  assert.equal(getSpeechLocaleForUiLang('hi'), 'hi-IN');
  assert.equal(getSpeechLocaleForUiLang('kn'), 'kn-IN');
  assert.equal(getSpeechLocaleForUiLang('te'), 'te-IN');
  assert.equal(getSpeechLocaleForUiLang('ml'), 'ml-IN');
  assert.equal(getSpeechLangCodeForUiLang('hi'), 'hi-IN');
  assert.equal(getSpeechLangCodeForUiLang('kn'), 'kn-IN');
  assert.equal(getSpeechLangCodeForUiLang('te'), 'te-IN');
  assert.equal(getSpeechLangCodeForUiLang('ml'), 'ml-IN');
  assert.equal(getSpeechLangCodeForUiLang('en'), 'auto');

  assert.equal(getRegionalLanguageName('hi'), 'Hindi');
  assert.equal(getRegionalLanguageName('kn'), 'Kannada');
  assert.equal(getRegionalLanguageName('te'), 'Telugu');
  assert.equal(getRegionalLanguageName('ml'), 'Malayalam');
  assert.equal(getRegionalLanguageName('en', 'kn-IN'), 'Kannada');
  assert.equal(getRegionalLanguageName('en', 'te-IN'), 'Telugu');
  assert.equal(getRegionalLanguageName('en', 'ml-IN'), 'Malayalam');

  for (const cat of CIVIC_CATEGORIES) {
    for (const lang of ['en', 'ta', 'hi', 'kn', 'te', 'ml'] as const) {
      const display = getCategoryDisplay(cat, lang);
      assert.ok(display.short.length > 0);
      assert.ok(display.full.length > 0);
      assert.ok(display.department.length > 0);
      assert.ok(display.sampleVoice.length >= 8);
    }
  }
});

test('matchQuickCommand recognizes idle voice trigger phrases across workflows and languages', () => {
  const pothole = matchQuickCommand('Report a pothole.');
  assert.equal(pothole?.type, 'report_category');
  if (pothole?.type === 'report_category') {
    assert.equal(pothole.category, 'Roads and potholes');
  }

  const streetlight = matchQuickCommand('Please report a streetlight');
  assert.equal(streetlight?.type, 'report_category');
  if (streetlight?.type === 'report_category') {
    assert.equal(streetlight.category, 'Streetlights and electricity');
  }

  const garbage = matchQuickCommand('Report garbage');
  assert.equal(garbage?.type, 'report_category');
  if (garbage?.type === 'report_category') {
    assert.equal(garbage.category, 'Garbage collection and sanitation');
  }

  const tamilWater = matchQuickCommand('குடிநீர் பிரச்சனை');
  assert.equal(tamilWater?.type, 'report_category');
  if (tamilWater?.type === 'report_category') {
    assert.equal(tamilWater.category, 'Water supply');
  }

  const statusCmd = matchQuickCommand('Check my status');
  assert.equal(statusCmd?.type, 'open_dashboard');

  const hindiStatus = matchQuickCommand('मेरी शिकायत');
  assert.equal(hindiStatus?.type, 'open_dashboard');

  const langCmd = matchQuickCommand('Switch to Tamil');
  assert.equal(langCmd?.type, 'switch_language');
  if (langCmd?.type === 'switch_language') {
    assert.equal(langCmd.lang, 'ta');
  }

  const guideCmd = matchQuickCommand('Voice guide');
  assert.equal(guideCmd?.type, 'voice_guide');

  const startCmd = matchQuickCommand('Start speaking');
  assert.equal(startCmd?.type, 'start_dictation');

  assert.equal(matchQuickCommand('hi'), null);
  assert.equal(matchQuickCommand('hello good morning everyone'), null);
});

test('buildQuickCategoryAnalysis builds localized structured drafts immediately for Quick Commands', () => {
  const draftEn = buildQuickCategoryAnalysis('Roads and potholes', 'en', 'Report a pothole');
  assert.equal(draftEn.category, 'Roads and potholes');
  assert.equal(draftEn.department, 'Roads & Highways Maintenance Dept');
  assert.equal(draftEn.urgency, 'High');
  assert.equal(draftEn.detectedLanguage, 'English');
  assert.ok(draftEn.followUpQuestion.length > 0);

  const draftHi = buildQuickCategoryAnalysis('Water supply', 'hi', 'पानी की समस्या');
  assert.equal(draftHi.category, 'Water supply');
  assert.equal(draftHi.regionalLanguageName, 'Hindi');
  assert.equal(draftHi.detectedLanguage, 'Hindi');
  assert.ok(draftHi.regionalDescription.includes('पेयजल'));

  const draftMl = buildQuickCategoryAnalysis('Roads and potholes', 'ml', 'റോഡ് കുഴി');
  assert.equal(draftMl.category, 'Roads and potholes');
  assert.equal(draftMl.regionalLanguageName, 'Malayalam');
  assert.equal(draftMl.detectedLanguage, 'Malayalam');
  assert.ok(draftMl.regionalDescription.includes('റോഡുകളും'));
});

test('getSmartDepartmentRecommendation returns localized department & reasoning for every regional language and category', () => {
  const garbageEn = getSmartDepartmentRecommendation('Garbage collection and sanitation', 'en');
  assert.equal(garbageEn.departmentShortEn, 'Sanitation Department');
  assert.ok(garbageEn.reasoningEn.includes('Sanitation Department'));

  const streetlightEn = getSmartDepartmentRecommendation('Streetlights and electricity', 'en');
  assert.equal(streetlightEn.departmentShortEn, 'Electricity Department');

  const waterEn = getSmartDepartmentRecommendation('Water supply', 'en');
  assert.equal(waterEn.departmentShortEn, 'Water Supply Department');

  const roadsEn = getSmartDepartmentRecommendation('Roads and potholes', 'en');
  assert.equal(roadsEn.departmentShortEn, 'Roads Department');

  for (const cat of CIVIC_CATEGORIES) {
    for (const lang of ['en', 'ta', 'hi', 'kn', 'te', 'ml'] as const) {
      const rec = getSmartDepartmentRecommendation(cat.id, lang);
      assert.ok(rec.departmentRegional.length > 0);
      assert.ok(rec.reasoningRegional.length > 10);
      assert.ok(rec.departmentEn.length > 0);
    }
  }
});

test('GPS complaint heatmap clustering classifies high (red), moderate (orange), and few (green) concentration zones', () => {
  assert.equal(classifyHeatZone(5), 'high');
  assert.equal(classifyHeatZone(4), 'high');
  assert.equal(classifyHeatZone(3), 'moderate');
  assert.equal(classifyHeatZone(2), 'moderate');
  assert.equal(classifyHeatZone(1), 'low');

  assert.equal(getHeatZoneColor('high'), '#DC2626');
  assert.equal(getHeatZoneColor('moderate'), '#F97316');
  assert.equal(getHeatZoneColor('low'), '#16A34A');

  const clusters = buildComplaintHeatmapClusters(SAMPLE_COMPLAINTS);
  assert.ok(clusters.some((c) => c.level === 'high' && c.color === '#DC2626' && c.count >= 4));
  assert.ok(clusters.some((c) => c.level === 'moderate' && c.color === '#F97316' && c.count >= 2));
  assert.ok(clusters.some((c) => c.level === 'low' && c.color === '#16A34A' && c.count === 1));
});

