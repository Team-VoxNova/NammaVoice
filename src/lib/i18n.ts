import type { UiLanguage } from './civic';

export interface TranslationCopy {
  navReport: string;
  navTrack: string;
  navHow: string;
  kicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroIntro: string;
  ctaReport: string;
  ctaTrack: string;
  micTapToSpeak: string;
  micListening: string;
  micStopAndReview: string;
  speakInLabel: string;
  dictationBadge: string;
  transcriptPlaceholder: string;
  trySampleLabel: string;
  readAloudLabel: string;
  listenBackLabel: string;
  stopAudioLabel: string;
  playRecordingLabel: string;
  pauseRecordingLabel: string;
  discardAudioLabel: string;
  clearLabel: string;
  analyzeBtn: string;
  analyzingBtn: string;
  saveOfflineBtn: string;
  categoriesHeading: string;
  categoriesSub: string;
  stepsHeading: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  footerTagline: string;
  footerNotice: string;
  // Photo uploader
  photoOptionalPrompt: string;
  photoAddBtn: string;
  photoLoading: string;
  photoNoteLabel: string;
  photoNotePlaceholder: string;
  photoChangeBtn: string;
  photoRemoveBtn: string;
  // Location picker
  useGpsBtn: string;
  requestingGps: string;
  centerMapOn: string;
  mapHint: string;
  streetAreaLabel: string;
  streetAreaPlaceholder: string;
  landmarkLabel: string;
  landmarkPlaceholder: string;
  // Workflow
  backToVoice: string;
  step1Nav: string;
  step2Nav: string;
  step3Nav: string;
  detectedSpeechLabel: string;
  readAloudBtn: string;
  civicCategoryLabel: string;
  departmentLabel: string;
  urgencyLabel: string;
  locationMentionedLabel: string;
  notMentionedYet: string;
  durationMentionedLabel: string;
  notMentioned: string;
  followUpHeading: string;
  followUpPlaceholder: string;
  speakReplyBtn: string;
  listeningBtn: string;
  updateBtn: string;
  updatingBtn: string;
  nextConfirmLocation: string;
  locationTitle: string;
  locationSub: string;
  photoEvidenceHeading: string;
  backToSummary: string;
  nextReviewSubmit: string;
  reviewTitle: string;
  reviewSub: string;
  editDetailsBtn: string;
  doneEditingBtn: string;
  audioFeedbackTitle: string;
  audioFeedbackSpeaking: string;
  audioFeedbackIdle: string;
  readSummaryAloud: string;
  stopReading: string;
  autoReadLabel: string;
  recordedAudioTitle: string;
  recordedAudioPlaying: string;
  recordedAudioIdle: string;
  playOriginalRecording: string;
  pauseRecording: string;
  restartRecording: string;
  listenBackResponse: string;
  stopPlayback: string;
  attachedPhotoHeading: string;
  modifyLocation: string;
  confirmSubmitBtn: string;
  submittingBtn: string;
  complaintRegistered: string;
  refIdLabel: string;
  routedDeptLabel: string;
  locationLabel: string;
  statusLabel: string;
  trackMyComplaintsBtn: string;
  reportAnotherBtn: string;
  // Tracking Dashboard
  dashboardTitle: string;
  dashboardSub: string;
  searchPlaceholder: string;
  backToHome: string;
  noComplaintsMatch: string;
  followUpEscalationTitle: string;
  followUpEscalationSub: string;
  markAsFixedBtn: string;
  // Quick Commands
  quickCommandsLabel: string;
  quickCommandsListening: string;
  quickCommandsOff: string;
  quickCommandsPaused: string;
  quickCommandsHint: string;
  quickCommandsHeard: string;
  quickCmdPothole: string;
  quickCmdStatus: string;
  quickCmdStreetlight: string;
  quickCmdGarbage: string;
  // GPS Heatmap
  heatmapToggleLabel: string;
  heatmapHigh: string;
  heatmapModerate: string;
  heatmapLow: string;
  heatmapSummary: string;
  // Smart Department Recommendation
  smartDeptTitle: string;
  smartDeptAiBadge: string;
  smartDeptSwitchHint: string;
}

export const UI_COPY: Record<UiLanguage, TranslationCopy> = {
  en: {
    navReport: 'Report Issue',
    navTrack: 'Track Complaints',
    navHow: 'How It Works',
    kicker: 'Voice-First Civic AI – தமிழ், हिन्दी, ಕನ್ನಡ, తెలుగు, മലയാളം & English',
    heroTitle: "Speak a civic complaint, don't battle a form.",
    heroSubtitle: 'A Voice for Every Citizen.',
    heroIntro:
      'Report broken streetlights, potholes, overflowing garbage, water disruptions, or drainage leaks in Tamil, English, Tanglish, Hindi, Kannada, Telugu, or Malayalam.',
    ctaReport: 'Report an Issue',
    ctaTrack: 'Track My Complaints',
    micTapToSpeak: 'Tap mic & speak your issue',
    micListening: 'Listening live… Speak naturally',
    micStopAndReview: 'Stop & Review',
    speakInLabel: 'Voice Input Language',
    dictationBadge: 'Voice / Wispr Flow Dictation Ready',
    transcriptPlaceholder:
      'Speak using the mic, dictate with Wispr Flow, or type here — e.g. "Enga street-la moonu naala streetlight work aagala, bus stop pakkathula irukku."',
    trySampleLabel: 'Try Sample Voice Input',
    readAloudLabel: 'Voice Guide',
    listenBackLabel: 'Listen Back',
    stopAudioLabel: 'Stop Audio',
    playRecordingLabel: 'Play My Recording',
    pauseRecordingLabel: 'Pause My Recording',
    discardAudioLabel: 'Discard Audio',
    clearLabel: 'Clear',
    analyzeBtn: 'Analyze Complaint',
    analyzingBtn: 'Analyzing…',
    saveOfflineBtn: 'Save Offline',
    categoriesHeading: 'All 7 Civic Categories Supported',
    categoriesSub:
      'You do not need to know government department names. Speak naturally and NammaVoice routes your issue.',
    stepsHeading: 'Three Simple Steps: Speak → Review → Submit',
    step1Title: '01. Speak',
    step1Desc:
      'Tap the microphone and describe the street problem in everyday Tamil, Tanglish, Hindi, Kannada, Telugu, Malayalam, or English speech.',
    step2Title: '02. Review',
    step2Desc:
      'Check the AI-structured summary in English and your regional language, answer one simple follow-up if needed, and confirm your location on the map.',
    step3Title: '03. Submit',
    step3Desc:
      'Receive a complaint reference number, track progress anytime, and escalate via WhatsApp if unresolved.',
    footerTagline: 'NammaVoice · A Voice for Every Citizen',
    footerNotice:
      'Prototype civic grievance intake — official government portal integration is simulated.',
    photoOptionalPrompt: 'Optional: Add a photo of the civic issue',
    photoAddBtn: 'Add Issue Photo',
    photoLoading: 'Loading…',
    photoNoteLabel: 'Photo Note (Optional)',
    photoNotePlaceholder: 'e.g. Dark streetlight pole near bus stop',
    photoChangeBtn: 'Change Photo',
    photoRemoveBtn: 'Remove Photo',
    useGpsBtn: 'Use My Current GPS Location',
    requestingGps: 'Requesting GPS Location…',
    centerMapOn: 'Center map on:',
    mapHint: 'Tap anywhere on the map or drag the blue pin to mark the exact spot',
    streetAreaLabel: 'Street Name & Area *',
    streetAreaPlaceholder: 'e.g. Luz Church Road, Mylapore, Chennai',
    landmarkLabel: 'Nearby Landmark',
    landmarkPlaceholder: 'e.g. Near bus stop, opposite temple gate',
    backToVoice: 'Edit Voice Input',
    step1Nav: '1. AI Summary',
    step2Nav: '2. Location',
    step3Nav: '3. Review & Submit',
    detectedSpeechLabel: 'Detected Speech',
    readAloudBtn: 'Read Aloud',
    civicCategoryLabel: 'Civic Category',
    departmentLabel: 'Department Routing',
    urgencyLabel: 'Urgency',
    locationMentionedLabel: 'Location Mentioned',
    notMentionedYet: 'Not mentioned yet',
    durationMentionedLabel: 'Duration Mentioned',
    notMentioned: 'Not mentioned',
    followUpHeading: 'One Quick Follow-Up Question',
    followUpPlaceholder: 'Speak or type your answer (e.g. near Anna Nagar bus depot)…',
    speakReplyBtn: 'Speak Reply',
    listeningBtn: 'Listening…',
    updateBtn: 'Update',
    updatingBtn: 'Updating…',
    nextConfirmLocation: 'Next: Confirm Location',
    locationTitle: 'Confirm Issue Location',
    locationSub:
      'Share your GPS location if permitted, tap the interactive map, or type a nearby landmark.',
    photoEvidenceHeading: 'Issue Photo Evidence (Optional)',
    backToSummary: 'Back to Summary',
    nextReviewSubmit: 'Next: Review & Submit',
    reviewTitle: 'Review & Submit Complaint',
    reviewSub:
      'Verify the details below or click Edit Details to make changes before submitting.',
    editDetailsBtn: 'Edit Details',
    doneEditingBtn: 'Done Editing',
    audioFeedbackTitle: 'Audio Summary Feedback',
    audioFeedbackSpeaking: 'Reading your AI-generated complaint summary aloud…',
    audioFeedbackIdle:
      'Reads back the AI-generated complaint summary for hands-free verification.',
    readSummaryAloud: 'Read Summary Aloud',
    stopReading: 'Stop Reading',
    autoReadLabel: 'Auto-Read',
    recordedAudioTitle: 'Original Recorded Voice Audio',
    recordedAudioPlaying: 'Playing back your original voice recording…',
    recordedAudioIdle:
      'Listen again to the original audio captured when you spoke this complaint.',
    playOriginalRecording: 'Play Original Recording',
    pauseRecording: 'Pause Recording',
    restartRecording: 'Restart',
    listenBackResponse: 'Listen Back to My Response',
    stopPlayback: 'Stop Playback',
    attachedPhotoHeading: 'Attached Photo Evidence (Optional)',
    modifyLocation: 'Modify Location',
    confirmSubmitBtn: 'Confirm & Submit Complaint',
    submittingBtn: 'Submitting…',
    complaintRegistered: 'Complaint Registered',
    refIdLabel: 'Complaint Reference ID',
    routedDeptLabel: 'Routed Department',
    locationLabel: 'Location',
    statusLabel: 'Status',
    trackMyComplaintsBtn: 'Track My Complaints',
    reportAnotherBtn: 'Report Another Issue',
    dashboardTitle: 'Complaint Tracking Dashboard',
    dashboardSub:
      'Track citizen grievance progress, confirm fixes, or generate an escalation notice for unresolved issues.',
    searchPlaceholder: 'Search by ID, street, landmark, or category…',
    backToHome: 'Back to Voice Home',
    noComplaintsMatch: 'No complaints match your current search or filter.',
    followUpEscalationTitle: 'Citizen Follow-Up & Escalation',
    followUpEscalationSub:
      'Let us know if this issue was fixed on your street, or generate a ready-to-share escalation notice.',
    markAsFixedBtn: 'Mark as Fixed',
    quickCommandsLabel: 'Quick Commands',
    quickCommandsListening: 'Idle Listening',
    quickCommandsOff: 'Off',
    quickCommandsPaused: 'Paused while recording',
    quickCommandsHint: 'Say a trigger while mic is idle:',
    quickCommandsHeard: 'Heard:',
    quickCmdPothole: 'Report a pothole',
    quickCmdStatus: 'Check my status',
    quickCmdStreetlight: 'Report streetlight',
    quickCmdGarbage: 'Report garbage',
    heatmapToggleLabel: 'Complaint Heat Map',
    heatmapHigh: 'High (4+)',
    heatmapModerate: 'Moderate (2–3)',
    heatmapLow: 'Few (1)',
    heatmapSummary: 'Hotspot zones from logged complaints',
    smartDeptTitle: 'Smart Department Recommendation',
    smartDeptAiBadge: 'AI Department Match',
    smartDeptSwitchHint: 'Switch department if needed:',
  },
  ta: {
    navReport: 'புகார் அளிக்க',
    navTrack: 'புகார்களைக் கண்காணிக்க',
    navHow: 'எப்படி இயங்குகிறது',
    kicker: 'குரல் வழி மக்கள் சேவை – தமிழ், हिन्दी, ಕನ್ನಡ, తెలుగు, മലയാളം & English',
    heroTitle: 'படிவங்களைத் தவிர்த்து, குரலால் புகார் அளியுங்கள்.',
    heroSubtitle: 'ஒவ்வொரு குடிமகனுக்கும் ஒரு குரல்.',
    heroIntro:
      'தெருவிளக்கு பழுது, சாலைக் குழிகள், குப்பைத் தேக்கம், குடிநீர் தட்டுப்பாடு அல்லது கழிவுநீர் அடைப்பை தமிழ், ஆங்கிலம், தங்கிலீஷ், இந்தி, கன்னடம், தெலுங்கு அல்லது மலையாளத்தில் புகார் செய்யுங்கள்.',
    ctaReport: 'புகார் பதிவு செய்க',
    ctaTrack: 'என் புகார்களைக் காண்க',
    micTapToSpeak: 'மைக்கைத் தட்டிப் பேசுங்கள்',
    micListening: 'கேட்டுக்கொண்டிருக்கிறது… இயல்பாகப் பேசுங்கள்',
    micStopAndReview: 'பேச முடிந்தது / நிறுத்து',
    speakInLabel: 'பேசும் மொழி',
    dictationBadge: 'குரல் / Wispr Flow தட்டச்சு தயார்',
    transcriptPlaceholder:
      'மைக்கில் பேசவும் அல்லது இங்கே உள்ளிடவும் — எ.கா: "எங்கள் தெருவில் மூன்று நாளாக தெருவிளக்கு எரியவில்லை, பஸ் ஸ்டாப் பக்கத்தில் உள்ளது."',
    trySampleLabel: 'மாதிரி குரலை முயற்சிக்கவும்',
    readAloudLabel: 'குரல் வழிகாட்டி',
    listenBackLabel: 'மீண்டும் கேட்க',
    stopAudioLabel: 'நிறுத்து',
    playRecordingLabel: 'என் குரலைக் கேட்க',
    pauseRecordingLabel: 'இடைநிறுத்து',
    discardAudioLabel: 'ஒலியை நீக்கு',
    clearLabel: 'அழி',
    analyzeBtn: 'புகாரை ஆய்வு செய்க',
    analyzingBtn: 'ஆய்வு செய்கிறது…',
    saveOfflineBtn: 'ஆஃப்லைன் சேமி',
    categoriesHeading: 'ஆதரிக்கப்படும் 7 நகராட்சிப் புகார் பிரிவுகள்',
    categoriesSub:
      'அரசுத் துறை பெயர்களை நீங்கள் தெரிந்துகொள்ளத் தேவையில்லை. இயல்பாகப் பேசினால் NammaVoice சரியான துறையைத் தேர்ந்தெடுக்கும்.',
    stepsHeading: 'எளிய மூன்று படிகள்: பேசுக → சரிபார்க்க → சமர்ப்பிக்க',
    step1Title: '01. பேசுக',
    step1Desc:
      'மைக் பொத்தானைத் தட்டி உங்கள் தெருப் பிரச்சனையைத் தமிழ், இந்தி, கன்னடம், தெலுங்கு, மலையாளம் அல்லது ஆங்கிலத்தில் சொல்லுங்கள்.',
    step2Title: '02. சரிபார்க்க',
    step2Desc:
      'தமிழ் மற்றும் ஆங்கிலச் சுருக்கத்தைச் சரிபார்த்து, வரைபடத்தில் இடத்தை உறுதிசெய்யுங்கள்.',
    step3Title: '03. சமர்ப்பிக்க',
    step3Desc:
      'புகார் எண் பெற்று நிலையைக் கண்காணிக்கவும். தீர்வு கிடைக்காவிட்டால் WhatsApp வழியாக மேல்முறையீடு செய்யவும்.',
    footerTagline: 'NammaVoice · ஒவ்வொரு குடிமகனுக்கும் ஒரு குரல்',
    footerNotice:
      'மாதிரி குடிமக்கள் புகார் பதிவு தளம் — அரசுத் துறை இணையதள இணைப்பு மாதிரியாக வடிவமைக்கப்பட்டுள்ளது.',
    photoOptionalPrompt: 'பிரச்சனையின் புகைப்படத்தைச் சேர்க்கலாம் (விரும்பினால்)',
    photoAddBtn: 'புகைப்படம் சேர்க்க',
    photoLoading: 'ஏற்றுகிறது…',
    photoNoteLabel: 'புகைப்பட விளக்கம் (விரும்பினால்)',
    photoNotePlaceholder: 'எ.கா: பஸ் நிறுத்தம் அருகே உடைந்த தெருவிளக்கு',
    photoChangeBtn: 'புகைப்படத்தை மாற்று',
    photoRemoveBtn: 'நீக்கு',
    useGpsBtn: 'என் தற்போதைய GPS இடத்தைப் பயன்படுத்து',
    requestingGps: 'GPS இடம் தேடப்படுகிறது…',
    centerMapOn: 'நகரத்திற்கு நகர்:',
    mapHint: 'வரைபடத்தில் தட்டி அல்லது ஊசியை நகர்த்தி இடத்தை உறுதிசெய்யவும்',
    streetAreaLabel: 'தெரு / பகுதி பெயர் *',
    streetAreaPlaceholder: 'எ.கா: லஸ் சர்ச் சாலை, மயிலாப்பூர்',
    landmarkLabel: 'அருகிலுள்ள அடையாளம்',
    landmarkPlaceholder: 'எ.கா: பேருந்து நிறுத்தம் அருகில்',
    backToVoice: 'குரல் பதிவுக்குத் திரும்பு',
    step1Nav: '1. AI சுருக்கம்',
    step2Nav: '2. இடம்',
    step3Nav: '3. சரிபார்க்க',
    detectedSpeechLabel: 'கண்டறியப்பட்ட மொழி',
    readAloudBtn: 'வாசித்துக் காட்டு',
    civicCategoryLabel: 'புகார் வகை',
    departmentLabel: 'துறை',
    urgencyLabel: 'அவசர நிலை',
    locationMentionedLabel: 'குறிப்பிடப்பட்ட இடம்',
    notMentionedYet: 'இன்னும் குறிப்பிடப்படவில்லை',
    durationMentionedLabel: 'பிரச்சனை நீடிக்கும் காலம்',
    notMentioned: 'குறிப்பிடப்படவில்லை',
    followUpHeading: 'ஒரு சிறிய கேள்வி (விரும்பினால்)',
    followUpPlaceholder: 'இங்கே பதில் சொல்லவும் அல்லது தட்டச்சு செய்யவும்…',
    speakReplyBtn: 'பதில் பேச',
    listeningBtn: 'கேட்கிறது…',
    updateBtn: 'புதுப்பி',
    updatingBtn: 'புதுப்பிக்கிறது…',
    nextConfirmLocation: 'அடுத்து: இடத்தைத் தேர்ந்தெடுக்க',
    locationTitle: 'பிரச்சனை உள்ள இடத்தை உறுதிசெய்யவும்',
    locationSub:
      'GPS இடத்தைப் பயன்படுத்தலாம் அல்லது வரைபடத்தில் தட்டி தெருவின் பெயரைச் சேர்க்கலாம்.',
    photoEvidenceHeading: 'பிரச்சனையின் புகைப்படம் (விரும்பினால்)',
    backToSummary: 'முந்தைய படி',
    nextReviewSubmit: 'அடுத்து: புகாரைச் சரிபார்க்க',
    reviewTitle: 'புகாரைச் சரிபார்த்து சமர்ப்பிக்கவும்',
    reviewSub: 'சமர்ப்பிக்கும் முன் விவரங்களைச் சரிபார்க்கவும் அல்லது திருத்தவும்.',
    editDetailsBtn: 'விவரங்களைத் திருத்து',
    doneEditingBtn: 'திருத்தத்தை முடி',
    audioFeedbackTitle: 'குரல் வழியாக புகார் சுருக்கத்தைக் கேளுங்கள்',
    audioFeedbackSpeaking: 'AI புகார் சுருக்கம் இப்போது வாசிக்கப்படுகிறது…',
    audioFeedbackIdle: 'கண்பார்வை சவால் உள்ளவர்களுக்காக AI சுருக்கம் வாசிக்கப்படும்.',
    readSummaryAloud: 'சுருக்கத்தைக் கேட்க',
    stopReading: 'வாசிப்பை நிறுத்து',
    autoReadLabel: 'தானாக வாசிக்க',
    recordedAudioTitle: 'பதிவு செய்த உங்கள் அசல் குரல்',
    recordedAudioPlaying: 'உங்கள் அசல் குரல் இப்போது ஒலிக்கிறது…',
    recordedAudioIdle: 'புகாரின் போது நீங்கள் பேசிய குரலை மீண்டும் கேட்கவும்.',
    playOriginalRecording: 'என் குரலைக் கேட்க',
    pauseRecording: 'இடைநிறுத்து',
    restartRecording: 'மீண்டும்',
    listenBackResponse: 'என் பதிலைக் கேட்க',
    stopPlayback: 'நிறுத்து',
    attachedPhotoHeading: 'இணைக்கப்பட்ட புகைப்படம் (விரும்பினால்)',
    modifyLocation: 'இடத்தை மாற்று',
    confirmSubmitBtn: 'உறுதிசெய்து சமர்ப்பிக்கவும்',
    submittingBtn: 'சமர்ப்பிக்கப்படுகிறது…',
    complaintRegistered: 'புகார் பதிவு செய்யப்பட்டது',
    refIdLabel: 'புகார் எண்',
    routedDeptLabel: 'அனுப்பப்பட்ட துறை',
    locationLabel: 'இடம்',
    statusLabel: 'தற்போதைய நிலை',
    trackMyComplaintsBtn: 'என் புகார்களைக் கண்காணிக்க',
    reportAnotherBtn: 'புதிய புகார் அளிக்க',
    dashboardTitle: 'புகார் கண்காணிப்புப் பலகை',
    dashboardSub:
      'உங்கள் புகார்களின் நிலையைப் பார்க்கவும், தீர்வுகளை உறுதிப்படுத்தவும் அல்லது மேல்முறையீடு செய்யவும்.',
    searchPlaceholder: 'புகார் எண், தெரு அல்லது வகையைத் தேடுக…',
    backToHome: 'முகப்புக்குத் திரும்பு',
    noComplaintsMatch: 'தேடலுக்குப் பொருந்தும் புகார்கள் இல்லை.',
    followUpEscalationTitle: 'பின் தொடர்தல் மற்றும் மேல்முறையீடு',
    followUpEscalationSub:
      'உங்கள் தெருவில் பிரச்சனை சரிசெய்யப்பட்டதா எனத் தெரிவிக்கவும் அல்லது மேல்முறையீட்டுச் செய்தியை உருவாக்கவும்.',
    markAsFixedBtn: 'சரிசெய்யப்பட்டது எனக் குறி',
    quickCommandsLabel: 'விரைவு கட்டளைகள்',
    quickCommandsListening: 'காத்திருந்து கேட்கிறது',
    quickCommandsOff: 'நிறுத்தம்',
    quickCommandsPaused: 'பதிவின் போது இடைநிறுத்தம்',
    quickCommandsHint: 'மைக் ஓய்வில் இருக்கும்போது சொல்லவும்:',
    quickCommandsHeard: 'கேட்டது:',
    quickCmdPothole: 'Report a pothole',
    quickCmdStatus: 'Check my status',
    quickCmdStreetlight: 'Report streetlight',
    quickCmdGarbage: 'Report garbage',
    heatmapToggleLabel: 'புகார் வெப்ப வரைபடம்',
    heatmapHigh: 'அதிகம் (4+)',
    heatmapModerate: 'நடுத்தரம் (2–3)',
    heatmapLow: 'குறைவு (1)',
    heatmapSummary: 'பதிவான புகார்களின் அடர்த்தி மண்டலங்கள்',
    smartDeptTitle: 'ஸ்மார்ட் துறை பரிந்துரை',
    smartDeptAiBadge: 'AI துறை தேர்வு',
    smartDeptSwitchHint: 'தேவைப்பட்டால் துறையை மாற்றவும்:',
  },
  hi: {
    navReport: 'शिकायत दर्ज करें',
    navTrack: 'शिकायतें ट्रैक करें',
    navHow: 'यह कैसे काम करता है',
    kicker: 'आवाज़ से नागरिक सेवा – हिन्दी, தமிழ், ಕನ್ನಡ, తెలుగు, മലയാളം & English',
    heroTitle: 'फॉर्म से न जूझें, बोलकर अपनी शिकायत दर्ज करें।',
    heroSubtitle: 'हर नागरिक की एक आवाज़।',
    heroIntro:
      'खराब स्ट्रीट लाइट, गड्ढे, कचरा, पानी की समस्या या नाली रिसाव की शिकायत हिन्दी, कन्नड़, तेलुगु, मलयालम, तमिल, हिंग्लिश या अंग्रेज़ी में बोलकर दर्ज करें।',
    ctaReport: 'शिकायत दर्ज करें',
    ctaTrack: 'मेरी शिकायतें देखें',
    micTapToSpeak: 'माइक दबाएं और अपनी समस्या बोलें',
    micListening: 'सुन रहा है… सामान्य रूप से बोलें',
    micStopAndReview: 'रोकें और समीक्षा करें',
    speakInLabel: 'बोलने की भाषा',
    dictationBadge: 'आवाज़ / Wispr Flow डिक्टेशन तैयार',
    transcriptPlaceholder:
      'माइक से बोलें या यहाँ लिखें — जैसे: "हमारी गली में तीन दिन से स्ट्रीट लाइट खराब है, बस स्टॉप के पास।"',
    trySampleLabel: 'नमूना आवाज़ आज़माएं',
    readAloudLabel: 'आवाज़ गाइड',
    listenBackLabel: 'सुनकर जांचें',
    stopAudioLabel: 'रोकें',
    playRecordingLabel: 'मेरी रिकॉर्डिंग सुनें',
    pauseRecordingLabel: 'रोकें',
    discardAudioLabel: 'ऑडियो हटाएं',
    clearLabel: 'साफ़ करें',
    analyzeBtn: 'शिकायत का विश्लेषण करें',
    analyzingBtn: 'विश्लेषण हो रहा है…',
    saveOfflineBtn: 'ऑफ़लाइन सहेजें',
    categoriesHeading: 'सभी 7 नागरिक शिकायत श्रेणियाँ उपलब्ध हैं',
    categoriesSub:
      'सरकारी विभाग का नाम जानने की ज़रूरत नहीं है। बस बोलें और NammaVoice सही विभाग चुन लेगा।',
    stepsHeading: 'तीन आसान चरण: बोलें → जांचें → जमा करें',
    step1Title: '01. बोलें',
    step1Desc:
      'माइक दबाएं और हिन्दी, कन्नड़, तेलुगु, मलयालम, तमिल या अंग्रेज़ी में अपनी गली की समस्या बताएं।',
    step2Title: '02. जांचें',
    step2Desc:
      'AI द्वारा तैयार सारांश देखें, ज़रूरी हो तो एक छोटा जवाब दें, और मानचित्र पर स्थान की पुष्टि करें।',
    step3Title: '03. जमा करें',
    step3Desc:
      'शिकायत संदर्भ संख्या प्राप्त करें, प्रगति ट्रैक करें, और समाधान न होने पर WhatsApp से आगे भेजें।',
    footerTagline: 'NammaVoice · हर नागरिक की एक आवाज़',
    footerNotice:
      'प्रोटोटाइप नागरिक शिकायत पोर्टल — आधिकारिक नगर निगम एकीकरण अनुकरण (simulated) है।',
    photoOptionalPrompt: 'वैकल्पिक: समस्या की फोटो जोड़ें',
    photoAddBtn: 'फोटो जोड़ें',
    photoLoading: 'लोड हो रहा है…',
    photoNoteLabel: 'फोटो विवरण (वैकल्पिक)',
    photoNotePlaceholder: 'उदा. बस स्टॉप के पास बंद स्ट्रीट लाइट',
    photoChangeBtn: 'फोटो बदलें',
    photoRemoveBtn: 'फोटो हटाएं',
    useGpsBtn: 'मेरा वर्तमान GPS स्थान उपयोग करें',
    requestingGps: 'GPS स्थान खोजा जा रहा है…',
    centerMapOn: 'शहर चुनें:',
    mapHint: 'सटीक जगह चुनने के लिए मानचित्र पर टैप करें या पिन खींचें',
    streetAreaLabel: 'गली और क्षेत्र का नाम *',
    streetAreaPlaceholder: 'उदा. इंदिरानगर चौथा क्रॉस, बेंगलुरु',
    landmarkLabel: 'पास की पहचान (लैंडमार्क)',
    landmarkPlaceholder: 'उदा. बस स्टॉप के पास, मंदिर के सामने',
    backToVoice: 'आवाज़ इनपुट पर वापस जाएं',
    step1Nav: '1. AI सारांश',
    step2Nav: '2. स्थान',
    step3Nav: '3. जांचें और जमा करें',
    detectedSpeechLabel: 'पहचानी गई भाषा',
    readAloudBtn: 'सुनकर पढ़ें',
    civicCategoryLabel: 'शिकायत श्रेणी',
    departmentLabel: 'संबंधित विभाग',
    urgencyLabel: 'प्राथमिकता',
    locationMentionedLabel: 'बताया गया स्थान',
    notMentionedYet: 'अभी तक नहीं बताया गया',
    durationMentionedLabel: 'अवधि',
    notMentioned: 'उल्लेख नहीं किया गया',
    followUpHeading: 'एक छोटा अतिरिक्त प्रश्न',
    followUpPlaceholder: 'बोलकर या लिखकर उत्तर दें…',
    speakReplyBtn: 'बोलकर उत्तर दें',
    listeningBtn: 'सुन रहा है…',
    updateBtn: 'अपडेट करें',
    updatingBtn: 'अपडेट हो रहा है…',
    nextConfirmLocation: 'आगे: स्थान की पुष्टि करें',
    locationTitle: 'समस्या का स्थान चुनें',
    locationSub:
      'अपना GPS स्थान साझा करें, मानचित्र पर टैप करें या गली का नाम लिखें।',
    photoEvidenceHeading: 'समस्या की फोटो (वैकल्पिक)',
    backToSummary: 'सारांश पर वापस',
    nextReviewSubmit: 'आगे: समीक्षा और जमा करें',
    reviewTitle: 'शिकायत की समीक्षा करें और जमा करें',
    reviewSub:
      'जमा करने से पहले विवरण जांचें या बदलाव करने के लिए विवरण संपादित करें पर क्लिक करें।',
    editDetailsBtn: 'विवरण संपादित करें',
    doneEditingBtn: 'संपादन पूरा करें',
    audioFeedbackTitle: 'ऑडियो सारांश सहायता',
    audioFeedbackSpeaking: 'आपकी शिकायत का सारांश पढ़कर सुनाया जा रहा है…',
    audioFeedbackIdle:
      'दृष्टिबाधित नागरिकों के लिए शिकायत का AI सारांश पढ़कर सुनाता है।',
    readSummaryAloud: 'सारांश सुनें',
    stopReading: 'पढ़ना रोकें',
    autoReadLabel: 'स्वतः पढ़ें',
    recordedAudioTitle: 'आपकी रिकॉर्ड की गई मूल आवाज़',
    recordedAudioPlaying: 'आपकी मूल आवाज़ चल रही है…',
    recordedAudioIdle: 'शिकायत दर्ज करते समय रिकॉर्ड हुई अपनी आवाज़ फिर से सुनें।',
    playOriginalRecording: 'मूल रिकॉर्डिंग सुनें',
    pauseRecording: 'रिकॉर्डिंग रोकें',
    restartRecording: 'फिर से',
    listenBackResponse: 'मेरा उत्तर सुनें',
    stopPlayback: 'रोकें',
    attachedPhotoHeading: 'संलग्न फोटो (वैकल्पिक)',
    modifyLocation: 'स्थान बदलें',
    confirmSubmitBtn: 'पुष्टि करें और शिकायत जमा करें',
    submittingBtn: 'जमा हो रहा है…',
    complaintRegistered: 'शिकायत दर्ज हो गई',
    refIdLabel: 'शिकायत संदर्भ संख्या',
    routedDeptLabel: 'संबंधित विभाग',
    locationLabel: 'स्थान',
    statusLabel: 'स्थिति',
    trackMyComplaintsBtn: 'मेरी शिकायतें ट्रैक करें',
    reportAnotherBtn: 'नई शिकायत दर्ज करें',
    dashboardTitle: 'शिकायत ट्रैकिंग डैशबोर्ड',
    dashboardSub:
      'अपनी शिकायतों की स्थिति देखें, समाधान की पुष्टि करें या अनुस्मारक संदेश बनाएं।',
    searchPlaceholder: 'ID, गली, लैंडमार्क या श्रेणी से खोजें…',
    backToHome: 'मुख्य पृष्ठ पर वापस',
    noComplaintsMatch: 'आपकी खोज से मेल खाने वाली कोई शिकायत नहीं मिली।',
    followUpEscalationTitle: 'नागरिक फॉलो-अप और एस्केलेशन',
    followUpEscalationSub:
      'बताएं कि समस्या ठीक हुई या नहीं, या साझा करने योग्य एस्केलेशन संदेश बनाएं।',
    markAsFixedBtn: 'ठीक हो गया चिह्नित करें',
    quickCommandsLabel: 'त्वरित कमांड',
    quickCommandsListening: 'सुनने के लिए तैयार',
    quickCommandsOff: 'बंद',
    quickCommandsPaused: 'रिकॉर्डिंग के दौरान रुका हुआ',
    quickCommandsHint: 'माइक खाली होने पर बोलें:',
    quickCommandsHeard: 'सुना:',
    quickCmdPothole: 'Report a pothole',
    quickCmdStatus: 'Check my status',
    quickCmdStreetlight: 'Report streetlight',
    quickCmdGarbage: 'Report garbage',
    heatmapToggleLabel: 'शिकायत हीट मैप',
    heatmapHigh: 'अधिक (4+)',
    heatmapModerate: 'मध्यम (2–3)',
    heatmapLow: 'कम (1)',
    heatmapSummary: 'दर्ज शिकायतों के आधार पर सघन क्षेत्र',
    smartDeptTitle: 'स्मार्ट विभाग अनुशंसा',
    smartDeptAiBadge: 'AI विभाग पहचान',
    smartDeptSwitchHint: 'आवश्यकता हो तो विभाग बदलें:',
  },
  kn: {
    navReport: 'ದೂರು ದಾಖಲಿಸಿ',
    navTrack: 'ದೂರುಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    navHow: 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    kicker: 'ಧ್ವನಿ ಆಧಾರಿತ ನಾಗರಿಕ ಸೇವೆ – ಕನ್ನಡ, தமிழ், हिन्दी, తెలుగు, മലയാളം & English',
    heroTitle: 'ಫಾರ್ಮ್ ತುಂಬುವ ಬದಲು, ಮಾತನಾಡಿ ದೂರು ನೀಡಿ.',
    heroSubtitle: 'ಪ್ರತಿ ನಾಗರಿಕನಿಗೂ ಒಂದು ಧ್ವನಿ.',
    heroIntro:
      'ಹಾಳಾದ ಬೀದಿ ದೀಪಗಳು, ರಸ್ತೆ ಗುಂಡಿಗಳು, ಕಸದ ರಾಶಿ, ಕುಡಿಯುವ ನೀರಿನ ತೊಂದರೆ ಅಥವಾ ಚರಂಡಿ ಸೋರಿಕೆಯನ್ನು ಕನ್ನಡ, ಹಿಂದಿ, ತೆಲುಗು, ಮಲಯಾಳಂ, ತಮಿಳು ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ ವರದಿ ಮಾಡಿ.',
    ctaReport: 'ದೂರು ದಾಖಲಿಸಿ',
    ctaTrack: 'ನನ್ನ ದೂರುಗಳನ್ನು ನೋಡಿ',
    micTapToSpeak: 'ಮೈಕ್ ಒತ್ತಿ ನಿಮ್ಮ ಸಮಸ್ಯೆ ಹೇಳಿ',
    micListening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ… ಸಹಜವಾಗಿ ಮಾತನಾಡಿ',
    micStopAndReview: 'ನಿಲ್ಲಿಸಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ',
    speakInLabel: 'ಮಾತನಾಡುವ ಭಾಷೆ',
    dictationBadge: 'ಧ್ವನಿ / Wispr Flow ಡಿಕ್ಟೇಷನ್ ಸಿದ್ಧ',
    transcriptPlaceholder:
      'ಮೈಕ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ — ಉದಾ: "ನಮ್ಮ ಬೀದಿಯಲ್ಲಿ ಮೂರು ದಿನಗಳಿಂದ ಬೀದಿ ದೀಪ ಉರಿಯುತ್ತಿಲ್ಲ, ಬಸ್ ನಿಲ್ದಾಣದ ಹತ್ತಿರ ಇದೆ."',
    trySampleLabel: 'ಮಾದರಿ ಧ್ವನಿ ಪ್ರಯತ್ನಿಸಿ',
    readAloudLabel: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶಿ',
    listenBackLabel: 'ಮತ್ತೆ ಕೇಳಿ',
    stopAudioLabel: 'ನಿಲ್ಲಿಸಿ',
    playRecordingLabel: 'ನನ್ನ ಧ್ವನಿ ಕೇಳಿ',
    pauseRecordingLabel: 'ವಿರಾಮ',
    discardAudioLabel: 'ಆಡಿಯೋ ಅಳಿಸಿ',
    clearLabel: 'ತೆರವುಗೊಳಿಸಿ',
    analyzeBtn: 'ದೂರು ವಿಶ್ಲೇಷಿಸಿ',
    analyzingBtn: 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ…',
    saveOfflineBtn: 'ಆಫ್‌ಲೈನ್ ಉಳಿಸಿ',
    categoriesHeading: 'ಎಲ್ಲಾ 7 ನಾಗರಿಕ ದೂರು ವಿಭಾಗಗಳು ಲಭ್ಯವಿವೆ',
    categoriesSub:
      'ಸರ್ಕಾರಿ ಇಲಾಖೆಯ ಹೆಸರು ತಿಳಿದಿರಬೇಕಾಗಿಲ್ಲ. ಸಹಜವಾಗಿ ಮಾತನಾಡಿ, NammaVoice ಸರಿಯಾದ ಇಲಾಖೆಗೆ ಕಳುಹಿಸುತ್ತದೆ.',
    stepsHeading: 'ಮೂರು ಸರಳ ಹಂತಗಳು: ಮಾತನಾಡಿ → ಪರಿಶೀಲಿಸಿ → ಸಲ್ಲಿಸಿ',
    step1Title: '01. ಮಾತನಾಡಿ',
    step1Desc:
      'ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ಕನ್ನಡ, ಹಿಂದಿ, ತೆಲುಗು, ಮಲಯಾಳಂ, ತಮಿಳು ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಬೀದಿಯ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ.',
    step2Title: '02. ಪರಿಶೀಲಿಸಿ',
    step2Desc:
      'AI ಸಿದ್ಧಪಡಿಸಿದ ಸಾರಾಂಶವನ್ನು ಪರಿಶೀಲಿಸಿ, ಅಗತ್ಯವಿದ್ದರೆ ಒಂದು ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಿ, ಮತ್ತು ನಕ್ಷೆಯಲ್ಲಿ ಸ್ಥಳವನ್ನು ದೃಢೀಕರಿಸಿ.',
    step3Title: '03. ಸಲ್ಲಿಸಿ',
    step3Desc:
      'ದೂರು ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯನ್ನು ಪಡೆಯಿರಿ, ಪ್ರಗತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ, ಮತ್ತು ಪರಿಹಾರವಾಗದಿದ್ದರೆ WhatsApp ಮೂಲಕ ಹಂಚಿಕೊಳ್ಳಿ.',
    footerTagline: 'NammaVoice · ಪ್ರತಿ ನಾಗರಿಕನಿಗೂ ಒಂದು ಧ್ವನಿ',
    footerNotice:
      'ಮಾದರಿ ನಾಗರಿಕ ದೂರು ಪೋರ್ಟಲ್ — ಅಧಿಕೃತ ಪುರಸಭೆ ಪೋರ್ಟಲ್ ಏಕೀಕರಣವು ಪ್ರಾಯೋಗಿಕವಾಗಿದೆ.',
    photoOptionalPrompt: 'ಐಚ್ಛಿಕ: ಸಮಸ್ಯೆಯ ಫೋಟೋ ಸೇರಿಸಿ',
    photoAddBtn: 'ಫೋಟೋ ಸೇರಿಸಿ',
    photoLoading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
    photoNoteLabel: 'ಫೋಟೋ ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)',
    photoNotePlaceholder: 'ಉದಾ. ಬಸ್ ನಿಲ್ದಾಣದ ಹತ್ತಿರ ಕೆಟ್ಟ ಬೀದಿ ದೀಪ',
    photoChangeBtn: 'ಫೋಟೋ ಬದಲಿಸಿ',
    photoRemoveBtn: 'ತೆಗೆದುಹಾಕಿ',
    useGpsBtn: 'ನನ್ನ ಪ್ರಸ್ತುತ GPS ಸ್ಥಳ ಬಳಸಿ',
    requestingGps: 'GPS ಸ್ಥಳ ಹುಡುಕಲಾಗುತ್ತಿದೆ…',
    centerMapOn: 'ನಗರ ಆರಿಸಿ:',
    mapHint: 'ನಿಖರವಾದ ಸ್ಥಳ ಗುರುತಿಸಲು ನಕ್ಷೆಯ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ ಅಥವಾ ಪಿನ್ ಎಳೆಯಿರಿ',
    streetAreaLabel: 'ಬೀದಿ ಮತ್ತು ಪ್ರದೇಶದ ಹೆಸರು *',
    streetAreaPlaceholder: 'ಉದಾ. ಇಂದಿರಾನಗರ 4ನೇ ಕ್ರಾಸ್, ಬೆಂಗಳೂರು',
    landmarkLabel: 'ಹತ್ತಿರದ ಗುರುತು (ಲ್ಯಾಂಡ್‌ಮಾರ್ಕ್)',
    landmarkPlaceholder: 'ಉದಾ. ಬಸ್ ನಿಲ್ದಾಣದ ಹತ್ತಿರ, ದೇವಸ್ಥಾನದ ಎದುರು',
    backToVoice: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    step1Nav: '1. AI ಸಾರಾಂಶ',
    step2Nav: '2. ಸ್ಥಳ',
    step3Nav: '3. ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸಲ್ಲಿಸಿ',
    detectedSpeechLabel: 'ಗುರುತಿಸಿದ ಭಾಷೆ',
    readAloudBtn: 'ಓದಿ ಕೇಳಿಸಿ',
    civicCategoryLabel: 'ದೂರು ವಿಭಾಗ',
    departmentLabel: 'ಇಲಾಖೆ',
    urgencyLabel: 'ತುರ್ತು ಮಟ್ಟ',
    locationMentionedLabel: 'ತಿಳಿಸಿದ ಸ್ಥಳ',
    notMentionedYet: 'ಇನ್ನೂ ನಮೂದಿಸಲಾಗಿಲ್ಲ',
    durationMentionedLabel: 'ಸಮಸ್ಯೆಯ ಅವಧಿ',
    notMentioned: 'ತಿಳಿಸಲಾಗಿಲ್ಲ',
    followUpHeading: 'ಒಂದು ಚಿಕ್ಕ ಪ್ರಶ್ನೆ',
    followUpPlaceholder: 'ಮಾತನಾಡಿ ಅಥವಾ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ…',
    speakReplyBtn: 'ಮಾತನಾಡಿ ಉತ್ತರಿಸಿ',
    listeningBtn: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ…',
    updateBtn: 'ನವೀಕರಿಸಿ',
    updatingBtn: 'ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ…',
    nextConfirmLocation: 'ಮುಂದೆ: ಸ್ಥಳ ದೃಢೀಕರಿಸಿ',
    locationTitle: 'ಸಮಸ್ಯೆಯ ಸ್ಥಳವನ್ನು ದೃಢೀಕರಿಸಿ',
    locationSub:
      'ನಿಮ್ಮ GPS ಸ್ಥಳವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ, ನಕ್ಷೆಯಲ್ಲಿ ಟ್ಯಾಪ್ ಮಾಡಿ ಅಥವಾ ಬೀದಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    photoEvidenceHeading: 'ಸಮಸ್ಯೆಯ ಫೋಟೋ ಪುರಾವೆ (ಐಚ್ಛಿಕ)',
    backToSummary: 'ಸಾರಾಂಶಕ್ಕೆ ಹಿಂತಿರುಗಿ',
    nextReviewSubmit: 'ಮುಂದೆ: ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸಲ್ಲಿಸಿ',
    reviewTitle: 'ದೂರನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸಲ್ಲಿಸಿ',
    reviewSub:
      'ಸಲ್ಲಿಸುವ ಮೊದಲು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಬದಲಾಯಿಸಲು ವಿವರಗಳನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ ಕ್ಲಿಕ್ ಮಾಡಿ.',
    editDetailsBtn: 'ವಿವರ ತಿದ್ದುಪಡಿ ಮಾಡಿ',
    doneEditingBtn: 'ತಿದ್ದುಪಡಿ ಮುಗಿಸಿ',
    audioFeedbackTitle: 'ಧ್ವನಿ ಸಾರಾಂಶ ಪ್ರತಿಕ್ರಿಯೆ',
    audioFeedbackSpeaking: 'ನಿಮ್ಮ ದೂರಿನ AI ಸಾರಾಂಶವನ್ನು ಓದಲಾಗುತ್ತಿದೆ…',
    audioFeedbackIdle:
      'ದೃಷ್ಟಿ ದೋಷವುಳ್ಳ ನಾಗರಿಕರಿಗಾಗಿ AI ಸಾರಾಂಶವನ್ನು ಧ್ವನಿಯಲ್ಲಿ ಓದಿ ಹೇಳುತ್ತದೆ.',
    readSummaryAloud: 'ಸಾರಾಂಶ ಕೇಳಿ',
    stopReading: 'ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    autoReadLabel: 'ಸ್ವಯಂ-ಓದು',
    recordedAudioTitle: 'ನಿಮ್ಮ ಮೂಲ ಧ್ವನಿ ಮುದ್ರಣ',
    recordedAudioPlaying: 'ನಿಮ್ಮ ಮೂಲ ಧ್ವನಿ ಮುದ್ರಣ ಕೇಳಿಸುತ್ತಿದೆ…',
    recordedAudioIdle: 'ದೂರು ನೀಡುವಾಗ ನೀವು ಮಾತನಾಡಿದ ಮೂಲ ಧ್ವನಿಯನ್ನು ಮತ್ತೆ ಕೇಳಿ.',
    playOriginalRecording: 'ಮೂಲ ಧ್ವನಿ ಕೇಳಿ',
    pauseRecording: 'ನಿಲ್ಲಿಸಿ',
    restartRecording: 'ಮತ್ತೆ',
    listenBackResponse: 'ನನ್ನ ಉತ್ತರ ಕೇಳಿ',
    stopPlayback: 'ನಿಲ್ಲಿಸಿ',
    attachedPhotoHeading: 'ಲಗತ್ತಿಸಿದ ಫೋಟೋ (ಐಚ್ಛಿಕ)',
    modifyLocation: 'ಸ್ಥಳ ಬದಲಿಸಿ',
    confirmSubmitBtn: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ಸಲ್ಲಿಸಿ',
    submittingBtn: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…',
    complaintRegistered: 'ದೂರು ದಾಖಲಾಗಿದೆ',
    refIdLabel: 'ದೂರು ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ',
    routedDeptLabel: 'ಸಂಬಂಧಪಟ್ಟ ಇಲಾಖೆ',
    locationLabel: 'ಸ್ಥಳ',
    statusLabel: 'ಸ್ಥಿತಿ',
    trackMyComplaintsBtn: 'ನನ್ನ ದೂರುಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    reportAnotherBtn: 'ಹೊಸ ದೂರು ನೀಡಿ',
    dashboardTitle: 'ದೂರು ಟ್ರ್ಯಾಕಿಂಗ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    dashboardSub:
      'ದೂರಿನ ಪ್ರಗತಿ ಪರಿಶೀಲಿಸಿ, ಪರಿಹಾರ ದೃಢೀಕರಿಸಿ ಅಥವಾ ಮೇಲ್ಮನವಿ ಸಂದೇಶ ರಚಿಸಿ.',
    searchPlaceholder: 'ID, ಬೀದಿ, ಗುರುತು ಅಥವಾ ವಿಭಾಗದ ಮೂಲಕ ಹುಡುಕಿ…',
    backToHome: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
    noComplaintsMatch: 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ದೂರುಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    followUpEscalationTitle: 'ನಾಗರಿಕ ಅನುಸರಣೆ ಮತ್ತು ಮೇಲ್ಮನವಿ',
    followUpEscalationSub:
      'ಸಮಸ್ಯೆ ಪರಿಹಾರವಾಗಿದೆಯೇ ಎಂದು ತಿಳಿಸಿ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳಲು ಸಿದ್ಧವಿರುವ ಮೇಲ್ಮನವಿ ಸಂದೇಶ ರಚಿಸಿ.',
    markAsFixedBtn: 'ಸರಿಯಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ',
    quickCommandsLabel: 'ತ್ವರಿತ ಆದೇಶಗಳು',
    quickCommandsListening: 'ಕೇಳಲು ಸಿದ್ಧವಾಗಿದೆ',
    quickCommandsOff: 'ಆಫ್',
    quickCommandsPaused: 'ರೆಕಾರ್ಡಿಂಗ್ ವೇಳೆ ವಿರಾಮ',
    quickCommandsHint: 'ಮೈಕ್ ಖಾಲಿ ಇದ್ದಾಗ ಹೇಳಿ:',
    quickCommandsHeard: 'ಕೇಳಿಸಿದ್ದು:',
    quickCmdPothole: 'Report a pothole',
    quickCmdStatus: 'Check my status',
    quickCmdStreetlight: 'Report streetlight',
    quickCmdGarbage: 'Report garbage',
    heatmapToggleLabel: 'ದೂರು ಹೀಟ್ ಮ್ಯಾಪ್',
    heatmapHigh: 'ಹೆಚ್ಚು (4+)',
    heatmapModerate: 'ಮಧ್ಯಮ (2–3)',
    heatmapLow: 'ಕಡಿಮೆ (1)',
    heatmapSummary: 'ದಾಖಲಾದ ದೂರುಗಳ ಸಾಂದ್ರತಾ ವಲಯಗಳು',
    smartDeptTitle: 'ಸ್ಮಾರ್ಟ್ ಇಲಾಖೆ ಶಿಫಾರಸು',
    smartDeptAiBadge: 'AI ಇಲಾಖೆ ಗುರುತಿಸುವಿಕೆ',
    smartDeptSwitchHint: 'ಅಗತ್ಯವಿದ್ದರೆ ಇಲಾಖೆಯನ್ನು ಬದಲಿಸಿ:',
  },
  te: {
    navReport: 'ఫిర్యాదు చేయండి',
    navTrack: 'ఫిర్యాదులను ట్రాక్ చేయండి',
    navHow: 'ఇది ఎలా పనిచేస్తుంది',
    kicker: 'వాయిస్-ఫస్ట్ పౌర సేవ – తెలుగు, தமிழ், हिन्दी, ಕನ್ನಡ, മലയാളം & English',
    heroTitle: 'ఫారమ్‌లతో కష్టపడకండి, మాట్లాడి ఫిర్యాదు చేయండి.',
    heroSubtitle: 'ప్రతి పౌరుడికి ఒక గొంతు.',
    heroIntro:
      'పాడైన వీధి దీపాలు, రోడ్డు గుంతలు, చెత్త సమస్య, తాగునీటి కొరత లేదా డ్రైనేజీ లీకేజీపై తెలుగు, కన్నడ, హిందీ, మలయాళం, తమిళం లేదా ఇంగ్లీషులో మాట్లాడి ఫిర్యాదు చేయండి.',
    ctaReport: 'ఫిర్యాదు నమోదు చేయండి',
    ctaTrack: 'నా ఫిర్యాదులను చూడండి',
    micTapToSpeak: 'మైక్ నొక్కి మీ సమస్యను చెప్పండి',
    micListening: 'వింటోంది… సహజంగా మాట్లాడండి',
    micStopAndReview: 'ఆపి సమీక్షించండి',
    speakInLabel: 'మాట్లాడే భాష',
    dictationBadge: 'వాయిస్ / Wispr Flow డిక్టేషన్ సిద్ధంగా ఉంది',
    transcriptPlaceholder:
      'మైక్‌లో మాట్లాడండి లేదా ఇక్కడ టైప్ చేయండి — ఉదా: "మా వీధిలో మూడు రోజులుగా వీధి దీపం వెలగడం లేదు, బస్ స్టాప్ దగ్గర ఉంది."',
    trySampleLabel: 'నమూనా వాయిస్ ప్రయత్నించండి',
    readAloudLabel: 'వాయిస్ గైడ్',
    listenBackLabel: 'మళ్ళీ వినండి',
    stopAudioLabel: 'ఆపండి',
    playRecordingLabel: 'నా రికార్డింగ్ వినండి',
    pauseRecordingLabel: 'ఆపండి',
    discardAudioLabel: 'ఆడియో తొలగించండి',
    clearLabel: 'క్లియర్',
    analyzeBtn: 'ఫిర్యాదును విశ్లేషించండి',
    analyzingBtn: 'విశ్లేషిస్తోంది…',
    saveOfflineBtn: 'ఆఫ్‌లైన్‌లో సేవ్ చేయండి',
    categoriesHeading: 'అన్ని 7 పౌర ఫిర్యాదు విభాగాలు అందుబాటులో ఉన్నాయి',
    categoriesSub:
      'ప్రభుత్వ శాఖల పేర్లు మీకు తెలియాల్సిన అవసరం లేదు. సహజంగా మాట్లాడితే NammaVoice సరైన విభాగానికి పంపుతుంది.',
    stepsHeading: 'మూడు సులభ దశలు: మాట్లాడండి → సమీక్షించండి → సమర్పించండి',
    step1Title: '01. మాట్లాడండి',
    step1Desc:
      'మైక్ నొక్కి తెలుగు, కన్నడ, హిందీ, మలయాళం, తమిళం లేదా ఇంగ్లీషులో మీ వీధి సమస్యను చెప్పండి.',
    step2Title: '02. సమీక్షించండి',
    step2Desc:
      'AI రూపొందించిన సారాంశాన్ని చూసి, అవసరమైతే ఒక చిన్న సమాధానం ఇచ్చి, మ్యాప్‌లో స్థలాన్ని నిర్ధారించండి.',
    step3Title: '03. సమర్పించండి',
    step3Desc:
      'ఫిర్యాదు రిఫరెన్స్ నంబర్ పొంది, స్థితిని ట్రాక్ చేయండి మరియు పరిష్కారం కాకపోతే WhatsApp ద్వారా పంపండి.',
    footerTagline: 'NammaVoice · ప్రతి పౌరుడికి ఒక గొంతు',
    footerNotice:
      'నమూనా పౌర ఫిర్యాదుల పోర్టల్ — అధికారిక మున్సిపల్ పోర్టల్ అనుసంధానం ప్రయోగాత్మకమైనది.',
    photoOptionalPrompt: 'ఐచ్ఛికం: సమస్య ఫోటోను జోడించండి',
    photoAddBtn: 'ఫోటో జోడించండి',
    photoLoading: 'లోడ్ అవుతోంది…',
    photoNoteLabel: 'ఫోటో వివరణ (ఐచ్ఛికం)',
    photoNotePlaceholder: 'ఉదా. బస్ స్టాప్ దగ్గర పాడైన వీధి దీపం',
    photoChangeBtn: 'ఫోటో మార్చండి',
    photoRemoveBtn: 'తొలగించండి',
    useGpsBtn: 'నా ప్రస్తుత GPS స్థలాన్ని ఉపయోగించండి',
    requestingGps: 'GPS స్థలాన్ని కనుగొంటోంది…',
    centerMapOn: 'నగరాన్ని ఎంచుకోండి:',
    mapHint: 'ఖచ్చితమైన ప్రదేశాన్ని గుర్తించడానికి మ్యాప్‌పై నొక్కండి లేదా పిన్ లాగండి',
    streetAreaLabel: 'వీధి మరియు ప్రాంతం పేరు *',
    streetAreaPlaceholder: 'ఉదా. ఇందిరానగర్ 4వ క్రాస్, హైదరాబాద్',
    landmarkLabel: 'దగ్గరలోని గుర్తు (ల్యాండ్‌మార్క్)',
    landmarkPlaceholder: 'ఉదా. బస్ స్టాప్ దగ్గర, గుడి ఎదురుగా',
    backToVoice: 'వాయిస్ ఇన్‌పుట్‌కు తిరిగి వెళ్ళండి',
    step1Nav: '1. AI సారాంశం',
    step2Nav: '2. స్థలం',
    step3Nav: '3. సమీక్ష మరియు సమర్పణ',
    detectedSpeechLabel: 'గుర్తించిన భాష',
    readAloudBtn: 'చదివి వినిపించు',
    civicCategoryLabel: 'ఫిర్యాదు విభాగం',
    departmentLabel: 'సంబంధిత శాఖ',
    urgencyLabel: 'అత్యవసర స్థాయి',
    locationMentionedLabel: 'పేర్కొన్న స్థలం',
    notMentionedYet: 'ఇంకా పేర్కొనలేదు',
    durationMentionedLabel: 'సమస్య కాలం',
    notMentioned: 'పేర్కొనలేదు',
    followUpHeading: 'ఒక చిన్న అదనపు ప్రశ్న',
    followUpPlaceholder: 'మాట్లాడండి లేదా సమాధానం టైప్ చేయండి…',
    speakReplyBtn: 'మాట్లాడి చెప్పండి',
    listeningBtn: 'వింటోంది…',
    updateBtn: 'నవీకరించండి',
    updatingBtn: 'నవీకరిస్తోంది…',
    nextConfirmLocation: 'తదుపరి: స్థలాన్ని నిర్ధారించండి',
    locationTitle: 'సమస్య ఉన్న స్థలాన్ని నిర్ధారించండి',
    locationSub:
      'మీ GPS స్థలాన్ని పంచుకోండి, మ్యాప్‌పై నొక్కండి లేదా వీధి పేరు నమోదు చేయండి.',
    photoEvidenceHeading: 'సమస్య ఫోటో ఆధారం (ఐచ్ఛికం)',
    backToSummary: 'సారాంశానికి తిరిగి',
    nextReviewSubmit: 'తదుపరి: సమీక్షించి సమర్పించండి',
    reviewTitle: 'ఫిర్యాదును సమీక్షించి సమర్పించండి',
    reviewSub:
      'సమర్పించే ముందు వివరాలను సరిచూసుకోండి లేదా మార్చడానికి వివరాలను సవరించండిపై క్లిక్ చేయండి.',
    editDetailsBtn: 'వివరాలను సవరించండి',
    doneEditingBtn: 'సవరణ పూర్తి',
    audioFeedbackTitle: 'ఆడియో సారాంశ సహాయం',
    audioFeedbackSpeaking: 'మీ ఫిర్యాదు AI సారాంశాన్ని చదివి వినిపిస్తోంది…',
    audioFeedbackIdle:
      'దృష్టి లోపం ఉన్న పౌరుల కోసం AI ఫిర్యాదు సారాంశాన్ని చదివి వినిపిస్తుంది.',
    readSummaryAloud: 'సారాంశం వినండి',
    stopReading: 'చదవడం ఆపండి',
    autoReadLabel: 'స్వయంగా చదువు',
    recordedAudioTitle: 'మీ అసలు రికార్డ్ చేసిన వాయిస్ ఆడియో',
    recordedAudioPlaying: 'మీ అసలు వాయిస్ రికార్డింగ్ ప్లే అవుతోంది…',
    recordedAudioIdle: 'ఫిర్యాదు చేసేటప్పుడు మీరు మాట్లాడిన అసలు ఆడియోను మళ్ళీ వినండి.',
    playOriginalRecording: 'అసలు రికార్డింగ్ వినండి',
    pauseRecording: 'ఆపండి',
    restartRecording: 'మళ్ళీ',
    listenBackResponse: 'నా సమాధానం వినండి',
    stopPlayback: 'ఆపండి',
    attachedPhotoHeading: 'జోడించిన ఫోటో (ఐచ్ఛికం)',
    modifyLocation: 'స్థలం మార్చండి',
    confirmSubmitBtn: 'నిర్ధారించి ఫిర్యాదు సమర్పించండి',
    submittingBtn: 'సమర్పిస్తోంది…',
    complaintRegistered: 'ఫిర్యాదు నమోదైంది',
    refIdLabel: 'ఫిర్యాదు రిఫరెన్స్ ID',
    routedDeptLabel: 'పంపిన శాఖ',
    locationLabel: 'స్థలం',
    statusLabel: 'స్థితి',
    trackMyComplaintsBtn: 'నా ఫిర్యాదులను ట్రాక్ చేయండి',
    reportAnotherBtn: 'మరో ఫిర్యాదు చేయండి',
    dashboardTitle: 'ఫిర్యాదుల ట్రాకింగ్ డ్యాష్‌బోర్డ్',
    dashboardSub:
      'పౌర ఫిర్యాదుల పురోగతిని ట్రాక్ చేయండి, పరిష్కారాన్ని నిర్ధారించండి లేదా ఎస్కలేషన్ సందేశాన్ని రూపొందించండి.',
    searchPlaceholder: 'ID, వీధి, ల్యాండ్‌మార్క్ లేదా విభాగం ద్వారా వెతకండి…',
    backToHome: 'హోమ్ పేజీకి తిరిగి వెళ్ళండి',
    noComplaintsMatch: 'మీ శోధనకు సరిపోయే ఫిర్యాదులు లేవు.',
    followUpEscalationTitle: 'పౌర ఫాలో-అప్ మరియు ఎస్కలేషన్',
    followUpEscalationSub:
      'మీ వీధిలో సమస్య పరిష్కారమైందో లేదో తెలియజేయండి లేదా షేర్ చేయగల ఎస్కలేషన్ నోటీసును రూపొందించండి.',
    markAsFixedBtn: 'పరిష్కారమైందని గుర్తించండి',
    quickCommandsLabel: 'త్వరిత ఆదేశాలు',
    quickCommandsListening: 'వినడానికి సిద్ధం',
    quickCommandsOff: 'ఆఫ్',
    quickCommandsPaused: 'రికార్డింగ్ సమయంలో ఆగింది',
    quickCommandsHint: 'మైక్ ఖాళీగా ఉన్నప్పుడు చెప్పండి:',
    quickCommandsHeard: 'విన్నది:',
    quickCmdPothole: 'Report a pothole',
    quickCmdStatus: 'Check my status',
    quickCmdStreetlight: 'Report streetlight',
    quickCmdGarbage: 'Report garbage',
    heatmapToggleLabel: 'ఫిర్యాదుల హీట్ మ్యాప్',
    heatmapHigh: 'అధికం (4+)',
    heatmapModerate: 'మధ్యస్థం (2–3)',
    heatmapLow: 'తక్కువ (1)',
    heatmapSummary: 'నమోదైన ఫిర్యాదుల సాంద్రత ప్రాంతాలు',
    smartDeptTitle: 'స్మార్ట్ శాఖ సిఫార్సు',
    smartDeptAiBadge: 'AI శాఖ గుర్తింపు',
    smartDeptSwitchHint: 'అవసరమైతే శాఖను మార్చండి:',
  },
  ml: {
    navReport: 'പരാതി നൽകുക',
    navTrack: 'പരാതികൾ ട്രാക്ക് ചെയ്യുക',
    navHow: 'ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു',
    kicker: 'വോയ്‌സ്-ഫസ്റ്റ് പൗര സേവനം – മലയാളം, தமிழ், हिन्दी, ಕನ್ನಡ, తెలుగు & English',
    heroTitle: 'ഫോമുകളോട് പൊരുതാതെ, സംസാരിച്ച് പരാതി നൽകൂ.',
    heroSubtitle: 'ഓരോ പൗരനും ഒരു ശബ്ദം.',
    heroIntro:
      'കേടായ തെരുവുവിളക്കുകൾ, റോഡിലെ കുഴികൾ, മാലിന്യക്കൂമ്പാരം, കുടിവെള്ള തടസ്സം, അല്ലെങ്കിൽ ഓട ചോർച്ച എന്നിവ മലയാളം, തമിഴ്, ഹിന്ദി, കന്നഡ, തെലുങ്ക്, അല്ലെങ്കിൽ ഇംഗ്ലീഷിൽ സംസാരിച്ച് അറിയിക്കുക.',
    ctaReport: 'പരാതി രജിസ്റ്റർ ചെയ്യുക',
    ctaTrack: 'എന്റെ പരാതികൾ കാണുക',
    micTapToSpeak: 'മൈക്ക് അമർത്തി പ്രശ്നം പറയുക',
    micListening: 'ശ്രദ്ധിക്കുന്നു… സ്വാഭാവികമായി സംസാരിക്കുക',
    micStopAndReview: 'നിർത്തി പരിശോധിക്കുക',
    speakInLabel: 'സംസാരിക്കുന്ന ഭാഷ',
    dictationBadge: 'വോയ്‌സ് / Wispr Flow ഡിക്ടേഷൻ തയ്യാർ',
    transcriptPlaceholder:
      'മൈക്കിൽ സംസാരിക്കുക അല്ലെങ്കിൽ ഇവിടെ ടൈപ്പ് ചെയ്യുക — ഉദാ: "ഞങ്ങളുടെ തെരുവിൽ മൂന്ന് ദിവസമായി തെരുവുവിളക്ക് കത്തുന്നില്ല, ബസ് സ്റ്റോപ്പിന് സമീപമാണ്."',
    trySampleLabel: 'മാതൃകാ ശബ്ദം പരീക്ഷിക്കുക',
    readAloudLabel: 'വോയ്‌സ് ഗൈഡ്',
    listenBackLabel: 'വീണ്ടും കേൾക്കുക',
    stopAudioLabel: 'നിർത്തുക',
    playRecordingLabel: 'എന്റെ റെക്കോർഡിംഗ് കേൾക്കുക',
    pauseRecordingLabel: 'താൽക്കാലികമായി നിർത്തുക',
    discardAudioLabel: 'ഓഡിയോ നീക്കം ചെയ്യുക',
    clearLabel: 'മായ്ക്കുക',
    analyzeBtn: 'പരാതി വിശകലനം ചെയ്യുക',
    analyzingBtn: 'വിശകലനം ചെയ്യുന്നു…',
    saveOfflineBtn: 'ഓഫ്‌ലൈനായി സേവ് ചെയ്യുക',
    categoriesHeading: 'പിന്തുണയ്ക്കുന്ന 7 പൗര പരാതി വിഭാഗങ്ങൾ',
    categoriesSub:
      'സർക്കാർ വകുപ്പുകളുടെ പേരുകൾ അറിയേണ്ടതില്ല. സ്വാഭാവികമായി സംസാരിച്ചാൽ NammaVoice ശരിയായ വിഭാഗത്തിലേക്ക് അയക്കും.',
    stepsHeading: 'മൂന്ന് ലളിത ഘട്ടങ്ങൾ: സംസാരിക്കുക → പരിശോധിക്കുക → സമർപ്പിക്കുക',
    step1Title: '01. സംസാരിക്കുക',
    step1Desc:
      'മൈക്ക് അമർത്തി മലയാളം, തമിഴ്, ഹിന്ദി, കന്നഡ, തെലുങ്ക്, അല്ലെങ്കിൽ ഇംഗ്ലീഷിൽ നിങ്ങളുടെ തെരുവിലെ പ്രശ്നം പറയുക.',
    step2Title: '02. പരിശോധിക്കുക',
    step2Desc:
      'AI തയ്യാറാക്കിയ സംഗ്രഹം പരിശോധിച്ച്, ആവശ്യമെങ്കിൽ ഒരു ചെറിയ ചോദ്യത്തിന് ഉത്തരം നൽകി, മാപ്പിൽ സ്ഥലം ഉറപ്പിക്കുക.',
    step3Title: '03. സമർപ്പിക്കുക',
    step3Desc:
      'പരാതി റഫറൻസ് നമ്പർ നേടുക, പുരോഗതി ട്രാക്ക് ചെയ്യുക, പരിഹരിക്കപ്പെട്ടില്ലെങ്കിൽ WhatsApp വഴി പങ്കിടുക.',
    footerTagline: 'NammaVoice · ഓരോ പൗരനും ഒരു ശബ്ദം',
    footerNotice:
      'പ്രോട്ടോടൈപ്പ് പൗര പരാതി പോർട്ടൽ — ഔദ്യോഗിക മുനിസിപ്പൽ പോർട്ടൽ ഏകീകരണം പരീക്ഷണാടിസ്ഥാനത്തിലുള്ളതാണ്.',
    photoOptionalPrompt: 'ഐച്ഛികം: പ്രശ്നത്തിന്റെ ഫോട്ടോ ചേർക്കുക',
    photoAddBtn: 'ഫോട്ടോ ചേർക്കുക',
    photoLoading: 'ലോഡ് ചെയ്യുന്നു…',
    photoNoteLabel: 'ഫോട്ടോ കുറിപ്പ് (ഐച്ഛികം)',
    photoNotePlaceholder: 'ഉദാ. ബസ് സ്റ്റോപ്പിന് സമീപമുള്ള കേടായ തെരുവുവിളക്ക്',
    photoChangeBtn: 'ഫോട്ടോ മാറ്റുക',
    photoRemoveBtn: 'നീക്കം ചെയ്യുക',
    useGpsBtn: 'എന്റെ നിലവിലെ GPS സ്ഥലം ഉപയോഗിക്കുക',
    requestingGps: 'GPS സ്ഥലം കണ്ടെത്തുന്നു…',
    centerMapOn: 'നഗരം തിരഞ്ഞെടുക്കുക:',
    mapHint: 'കൃത്യമായ സ്ഥലം അടയാളപ്പെടുത്താൻ മാപ്പിൽ ടാപ്പ് ചെയ്യുക അല്ലെങ്കിൽ പിൻ വലിക്കുക',
    streetAreaLabel: 'തെരുവിന്റെയും പ്രദേശത്തിന്റെയും പേര് *',
    streetAreaPlaceholder: 'ഉദാ. എം.ജി. റോഡ് സൗത്ത്, എറണാകുളം, കൊച്ചി',
    landmarkLabel: 'അടുത്തുള്ള അടയാളം (ലാൻഡ്‌മാർക്ക്)',
    landmarkPlaceholder: 'ഉദാ. ബസ് സ്റ്റോപ്പിന് സമീപം, ക്ഷേത്രത്തിന് എതിർവശം',
    backToVoice: 'വോയ്‌സ് ഇൻപുട്ടിലേക്ക് മടങ്ങുക',
    step1Nav: '1. AI സംഗ്രഹം',
    step2Nav: '2. സ്ഥലം',
    step3Nav: '3. പരിശോധനയും സമർപ്പണവും',
    detectedSpeechLabel: 'തിരിച്ചറിഞ്ഞ ഭാഷ',
    readAloudBtn: 'ഉറക്കെ വായിക്കുക',
    civicCategoryLabel: 'പരാതി വിഭാഗം',
    departmentLabel: 'ബന്ധപ്പെട്ട വകുപ്പ്',
    urgencyLabel: 'അടിയന്തരാവസ്ഥ',
    locationMentionedLabel: 'സൂചിപ്പിച്ച സ്ഥലം',
    notMentionedYet: 'ഇതുവരെ നൽകിയിട്ടില്ല',
    durationMentionedLabel: 'പ്രശ്നത്തിന്റെ കാലാവധി',
    notMentioned: 'സൂചിപ്പിച്ചിട്ടില്ല',
    followUpHeading: 'ഒരു ചെറിയ തുടർ ചോദ്യം',
    followUpPlaceholder: 'സംസാരിക്കുക അല്ലെങ്കിൽ മറുപടി ടൈപ്പ് ചെയ്യുക…',
    speakReplyBtn: 'സംസാരിച്ച് മറുപടി നൽകുക',
    listeningBtn: 'ശ്രദ്ധിക്കുന്നു…',
    updateBtn: 'അപ്ഡേറ്റ് ചെയ്യുക',
    updatingBtn: 'അപ്ഡേറ്റ് ചെയ്യുന്നു…',
    nextConfirmLocation: 'അടുത്തത്: സ്ഥലം ഉറപ്പിക്കുക',
    locationTitle: 'പ്രശ്നമുള്ള സ്ഥലം ഉറപ്പിക്കുക',
    locationSub:
      'നിങ്ങളുടെ GPS സ്ഥലം പങ്കിടുക, മാപ്പിൽ ടാപ്പ് ചെയ്യുക, അല്ലെങ്കിൽ അടുത്തുള്ള അടയാളം നൽകുക.',
    photoEvidenceHeading: 'പ്രശ്നത്തിന്റെ ഫോട്ടോ തെളിവ് (ഐച്ഛികം)',
    backToSummary: 'സംഗ്രഹത്തിലേക്ക് മടങ്ങുക',
    nextReviewSubmit: 'അടുത്തത്: പരിശോധിച്ച് സമർപ്പിക്കുക',
    reviewTitle: 'പരാതി പരിശോധിച്ച് സമർപ്പിക്കുക',
    reviewSub:
      'സമർപ്പിക്കുന്നതിന് മുമ്പ് വിവരങ്ങൾ പരിശോധിക്കുക അല്ലെങ്കിൽ മാറ്റാൻ വിശദാംശങ്ങൾ എഡിറ്റ് ചെയ്യുക ക്ലിക്ക് ചെയ്യുക.',
    editDetailsBtn: 'വിശദാംശങ്ങൾ എഡിറ്റ് ചെയ്യുക',
    doneEditingBtn: 'എഡിറ്റിംഗ് പൂർത്തിയാക്കുക',
    audioFeedbackTitle: 'ഓഡിയോ സംഗ്രഹ സഹായം',
    audioFeedbackSpeaking: 'AI തയ്യാറാക്കിയ പരാതി സംഗ്രഹം വായിച്ചുകൊണ്ടിരിക്കുന്നു…',
    audioFeedbackIdle:
      'കാഴ്ചവൈകല്യമുള്ള പൗരന്മാർക്കായി പരാതിയുടെ AI സംഗ്രഹം വായിച്ചുകേൾപ്പിക്കുന്നു.',
    readSummaryAloud: 'സംഗ്രഹം കേൾക്കുക',
    stopReading: 'വായന നിർത്തുക',
    autoReadLabel: 'സ്വയം വായിക്കുക',
    recordedAudioTitle: 'നിങ്ങൾ റെക്കോർഡ് ചെയ്ത യഥാർത്ഥ ശബ്ദം',
    recordedAudioPlaying: 'നിങ്ങളുടെ യഥാർത്ഥ ശബ്ദ റെക്കോർഡിംഗ് പ്ലേ ചെയ്യുന്നു…',
    recordedAudioIdle: 'പരാതി പറയുമ്പോൾ റെക്കോർഡ് ചെയ്ത ശബ്ദം വീണ്ടും കേൾക്കുക.',
    playOriginalRecording: 'യഥാർത്ഥ റെക്കോർഡിംഗ് കേൾക്കുക',
    pauseRecording: 'താൽക്കാലികമായി നിർത്തുക',
    restartRecording: 'വീണ്ടും',
    listenBackResponse: 'എന്റെ മറുപടി കേൾക്കുക',
    stopPlayback: 'നിർത്തുക',
    attachedPhotoHeading: 'ചേർത്ത ഫോട്ടോ (ഐച്ഛികം)',
    modifyLocation: 'സ്ഥലം മാറ്റുക',
    confirmSubmitBtn: 'ഉറപ്പിച്ച് പരാതി സമർപ്പിക്കുക',
    submittingBtn: 'സമർപ്പിക്കുന്നു…',
    complaintRegistered: 'പരാതി രജിസ്റ്റർ ചെയ്തു',
    refIdLabel: 'പരാതി റഫറൻസ് ID',
    routedDeptLabel: 'അയച്ച വകുപ്പ്',
    locationLabel: 'സ്ഥലം',
    statusLabel: 'നില',
    trackMyComplaintsBtn: 'എന്റെ പരാതികൾ ട്രാക്ക് ചെയ്യുക',
    reportAnotherBtn: 'മറ്റൊരു പരാതി നൽകുക',
    dashboardTitle: 'പരാതി ട്രാക്കിംഗ് ഡാഷ്‌ബോർഡ്',
    dashboardSub:
      'പരാതികളുടെ പുരോഗതി പരിശോധിക്കുക, പരിഹാരം ഉറപ്പിക്കുക, അല്ലെങ്കിൽ എസ്കലേഷൻ സന്ദേശം തയ്യാറാക്കുക.',
    searchPlaceholder: 'ID, തെരുവ്, അടയാളം, അല്ലെങ്കിൽ വിഭാഗം വഴി തിരയുക…',
    backToHome: 'ഹോം പേജിലേക്ക് മടങ്ങുക',
    noComplaintsMatch: 'നിങ്ങളുടെ തിരയലുമായി പൊരുത്തപ്പെടുന്ന പരാതികളൊന്നുമില്ല.',
    followUpEscalationTitle: 'പൗര ഫോളോ-അപ്പും എസ്കലേഷനും',
    followUpEscalationSub:
      'പ്രശ്നം പരിഹരിച്ചോ എന്ന് അറിയിക്കുക, അല്ലെങ്കിൽ പങ്കിടാവുന്ന എസ്കലേഷൻ സന്ദേശം നിർമ്മിക്കുക.',
    markAsFixedBtn: 'പരിഹരിച്ചു എന്ന് രേഖപ്പെടുത്തുക',
    quickCommandsLabel: 'വേഗത്തിലുള്ള കമാൻഡുകൾ',
    quickCommandsListening: 'കേൾക്കാൻ തയ്യാർ',
    quickCommandsOff: 'ഓഫ്',
    quickCommandsPaused: 'റെക്കോർഡിംഗിനിടെ നിർത്തി',
    quickCommandsHint: 'മൈക്ക് ഒഴിവുള്ളപ്പോൾ പറയുക:',
    quickCommandsHeard: 'കേട്ടത്:',
    quickCmdPothole: 'Report a pothole',
    quickCmdStatus: 'Check my status',
    quickCmdStreetlight: 'Report streetlight',
    quickCmdGarbage: 'Report garbage',
    heatmapToggleLabel: 'പരാതി ഹീറ്റ് മാപ്പ്',
    heatmapHigh: 'കൂടുതൽ (4+)',
    heatmapModerate: 'മിതമായത് (2–3)',
    heatmapLow: 'കുറവ് (1)',
    heatmapSummary: 'രേഖപ്പെടുത്തിയ പരാതികളുടെ കേന്ദ്രീകൃത മേഖലകൾ',
    smartDeptTitle: 'സ്മാർട്ട് വകുപ്പ് നിർദ്ദേശം',
    smartDeptAiBadge: 'AI വകുപ്പ് തിരിച്ചറിയൽ',
    smartDeptSwitchHint: 'ആവശ്യമെങ്കിൽ വകുപ്പ് മാറ്റുക:',
  },
};
