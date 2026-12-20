/**
 * English and Nepali copy.
 *
 * Blood Link serves Nepal, and the person opening a shared link at 2am is
 * often a patient's older relative who does not read English comfortably.
 * They are exactly the person the app must not turn away.
 *
 * The Nepali here is a working translation and should be reviewed by a native
 * speaker before launch — particularly the medical wording.
 *
 * Keys are flat and dotted. Add a key to BOTH dictionaries: `Translations`
 * is typed from the English one, so a missing Nepali key fails the build.
 */

export const en = {
  /* Brand and language */
  "brand.name": "Blood Link",
  "lang.toggleTo": "नेपालीमा हेर्नुहोस्",
  "lang.current": "English",

  /* Navigation */
  "nav.howItWorks": "How it works",
  "nav.features": "Features",
  "nav.whyDonate": "Why donate",
  "nav.getStarted": "Get started",
  "nav.login": "Log in",
  "nav.becomeDonor": "Become a donor",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",

  /* Dashboard navigation */
  "dash.home": "Home",
  "dash.donate": "Donate",
  "dash.donors": "Donors",
  "dash.history": "History",
  "dash.account": "Account",
  "dash.admin": "Admin",
  "dash.logout": "Log out",
  "dash.welcomeBack": "Welcome back",
  "dash.currentDonation": "Current donation",

  /* Landing hero */
  "hero.badge": "Connecting donors, recipients and hospitals",
  "hero.titleLead": "Someone nearby needs",
  "hero.titleHighlight": "your blood type",
  "hero.titleTail": "right now.",
  "hero.body":
    "Blood Link turns the frantic search for a donor into a single search. Post a request, get matched with verified donors by blood group and distance, and follow the donation through to done.",
  "hero.findDonor": "Find a donor",
  "hero.howItWorks": "See how it works",
  "hero.trustVerified": "Email-verified donors",
  "hero.trustDistance": "Matched by distance",
  "hero.trustRated": "Rated after every donation",
  "hero.searchByGroup": "Search by blood group",

  /* Auth */
  "auth.welcomeBack": "Welcome back",
  "auth.loginSubtitle": "Sign in to post a request or respond to one near you.",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.rememberMe": "Remember me",
  "auth.forgotPassword": "Forgot password?",
  "auth.loginAction": "Log in",
  "auth.signingIn": "Signing in…",
  "auth.noAccount": "New to Blood Link?",
  "auth.createAccount": "Create an account",
  "auth.haveAccount": "Already have an account?",

  /* Core domain words */
  "blood.group": "Blood group",
  "blood.hospital": "Hospital",
  "blood.condition": "Condition",
  "blood.donorStatus": "Donor status",
  "blood.available": "Available to donate",
  "blood.resting": "Resting",
  "blood.inProgress": "Donation in progress",
  "blood.needBlood": "I need blood",
  "blood.wantDonate": "I want to donate",
  "blood.findDonors": "Find donors",
  "blood.postRequest": "Post a request",
  "blood.donateBlood": "Donate blood",
  "blood.acceptRequest": "Accept request",
  "blood.finishDonation": "Finish donation",

  /* Urgency */
  "urgency.critical": "Critical",
  "urgency.urgent": "Urgent",
  "urgency.routine": "Planned",

  /* Common actions */
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.share": "Share",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.retry": "Try again",
  "common.loading": "Loading…",
} as const;

export type TranslationKey = keyof typeof en;
export type Translations = Record<TranslationKey, string>;

export const ne: Translations = {
  /* Brand and language */
  "brand.name": "ब्लड लिंक",
  "lang.toggleTo": "View in English",
  "lang.current": "नेपाली",

  /* Navigation */
  "nav.howItWorks": "कसरी काम गर्छ",
  "nav.features": "सुविधाहरू",
  "nav.whyDonate": "किन रक्तदान",
  "nav.getStarted": "सुरु गर्नुहोस्",
  "nav.login": "लग इन",
  "nav.becomeDonor": "रक्तदाता बन्नुहोस्",
  "nav.openMenu": "मेनु खोल्नुहोस्",
  "nav.closeMenu": "मेनु बन्द गर्नुहोस्",

  /* Dashboard navigation */
  "dash.home": "गृहपृष्ठ",
  "dash.donate": "रक्तदान",
  "dash.donors": "दाताहरू",
  "dash.history": "इतिहास",
  "dash.account": "खाता",
  "dash.admin": "प्रशासन",
  "dash.logout": "लग आउट",
  "dash.welcomeBack": "स्वागत छ",
  "dash.currentDonation": "हालको रक्तदान",

  /* Landing hero */
  "hero.badge": "दाता, बिरामी र अस्पताललाई जोड्दै",
  "hero.titleLead": "तपाईंको नजिकै कसैलाई अहिले",
  "hero.titleHighlight": "तपाईंको रक्त समूह",
  "hero.titleTail": "चाहिएको छ।",
  "hero.body":
    "ब्लड लिंकले रक्तदाता खोज्ने हतारलाई एउटै खोजमा बदल्छ। अनुरोध राख्नुहोस्, रक्त समूह र दूरीका आधारमा प्रमाणित दाताहरूसँग जोडिनुहोस्, र रक्तदान पूरा नभएसम्म हेर्नुहोस्।",
  "hero.findDonor": "दाता खोज्नुहोस्",
  "hero.howItWorks": "कसरी काम गर्छ हेर्नुहोस्",
  "hero.trustVerified": "इमेल प्रमाणित दाताहरू",
  "hero.trustDistance": "दूरीका आधारमा मिलान",
  "hero.trustRated": "हरेक रक्तदानपछि मूल्याङ्कन",
  "hero.searchByGroup": "रक्त समूहबाट खोज्नुहोस्",

  /* Auth */
  "auth.welcomeBack": "पुनः स्वागत छ",
  "auth.loginSubtitle":
    "अनुरोध राख्न वा नजिकैको अनुरोधमा सहयोग गर्न लग इन गर्नुहोस्।",
  "auth.email": "इमेल",
  "auth.password": "पासवर्ड",
  "auth.rememberMe": "मलाई सम्झनुहोस्",
  "auth.forgotPassword": "पासवर्ड बिर्सनुभयो?",
  "auth.loginAction": "लग इन",
  "auth.signingIn": "लग इन हुँदै…",
  "auth.noAccount": "ब्लड लिंकमा नयाँ हुनुहुन्छ?",
  "auth.createAccount": "खाता खोल्नुहोस्",
  "auth.haveAccount": "पहिले नै खाता छ?",

  /* Core domain words */
  "blood.group": "रक्त समूह",
  "blood.hospital": "अस्पताल",
  "blood.condition": "अवस्था",
  "blood.donorStatus": "दाताको स्थिति",
  "blood.available": "रक्तदान गर्न तयार",
  "blood.resting": "विश्राममा",
  "blood.inProgress": "रक्तदान चलिरहेको",
  "blood.needBlood": "मलाई रगत चाहिन्छ",
  "blood.wantDonate": "म रक्तदान गर्न चाहन्छु",
  "blood.findDonors": "दाता खोज्नुहोस्",
  "blood.postRequest": "अनुरोध राख्नुहोस्",
  "blood.donateBlood": "रक्तदान गर्नुहोस्",
  "blood.acceptRequest": "अनुरोध स्वीकार गर्नुहोस्",
  "blood.finishDonation": "रक्तदान सम्पन्न गर्नुहोस्",

  /* Urgency */
  "urgency.critical": "अत्यावश्यक",
  "urgency.urgent": "जरुरी",
  "urgency.routine": "योजनाबद्ध",

  /* Common actions */
  "common.close": "बन्द गर्नुहोस्",
  "common.cancel": "रद्द गर्नुहोस्",
  "common.save": "सुरक्षित गर्नुहोस्",
  "common.share": "सेयर गर्नुहोस्",
  "common.delete": "मेटाउनुहोस्",
  "common.edit": "सम्पादन",
  "common.retry": "फेरि प्रयास गर्नुहोस्",
  "common.loading": "लोड हुँदै…",
};

export const dictionaries = { en, ne } as const;
export type Language = keyof typeof dictionaries;

export const languageNames: Record<Language, string> = {
  en: "English",
  ne: "नेपाली",
};
