export type Language = "en" | "hi" | "gu";

const translations = {
  en: {
    // App
    appName: "Builder Diary",
    settings: "Settings",
    settingsTitle: "Settings",

    // Auth / PIN
    welcomeBack: "Welcome back",
    enterPinToContinue: "Enter your PIN to continue",
    createPin: "Create PIN",
    confirmPin: "Confirm PIN",
    setPinDesc: "Set a 4-digit PIN to secure your data",
    confirmPinDesc: "Enter the same PIN again to confirm",
    enterCurrentPin: "Enter Current PIN",
    enterNewPin: "Enter New PIN",
    confirmNewPin: "Confirm New PIN",
    incorrectPin: "Incorrect PIN",
    enterPinToConfirm: "Enter your PIN to confirm.",

    // Common actions
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    close: "Close",
    record: "Record",

    // Language
    language: "Language",
    appLanguage: "App Language",
    languageSection: "LANGUAGE",
    english: "English",
    hindi: "हिंदी",
    gujarati: "ગુજરાતી",

    // Home
    projects: "Projects",
    newProject: "New Project",
    noProjectsYet: "No projects yet",
    addFirstProject: "Tap 'New Project' to start tracking your real estate projects",
    upgradePro: "⭐ Upgrade to Pro — Unlimited projects & accounting. Call: +91 99046 43000",

    // Project card badges
    soldLabel: "Sold",
    unitsBadge: "Units",

    // Project detail — summary cards
    received: "Received",
    totalAmt: "Total Amt.",
    balanceDue: "Balance Due",
    totalExpense: "Total Expense",
    investment: "Investment",
    started: "Started",

    // Tabs
    units: "Units",
    expenses: "Expenses",
    investors: "Investors",

    // Unit detail
    price: "Price",
    due: "Due",
    sold: "SOLD",
    unsold: "UNSOLD",
    soldLabel2: "Sold",
    unsoldLabel2: "Unsold",

    // Payment
    paymentHistory: "Payment History",
    recordPayment: "Record Payment",
    noPaymentsYet: "No payments yet",
    tapToRecordPayment: "Tap 'Record Payment' to add one",

    // Not found
    projectNotFound: "Project not found",
    unitNotFound: "Unit not found",

    // Empty states
    noUnitsYet: "No units yet",
    noExpensesYet: "No expenses yet",
    noInvestorsYet: "No investors yet",
    noMatchingUnits: "No matching units",
    noMatchingExpenses: "No matching expenses",
    noMatchingInvestors: "No matching investors",
    addUnitsToTrack: "Add units to track payments",
    trackProjectExpenses: "Track project expenses here",
    addInvestorsToTrack: "Add investors to track funding",
    tryDifferentSearch: "Try a different search",
    tryDifferentFilter: "Try a different search or filter",

    // Search / add buttons
    addUnit: "Add Unit",
    addExpense: "Add Expense",
    addInvestor: "Add Investor",
    searchByUnitRef: "Search by title, customer, ref…",
    searchByExpense: "Search by title, category, note…",

    // Delete dialogs
    deleteProject: "Delete Project",
    deleteUnit: "Delete Unit",
    deleteExpense: "Delete Expense",
    deletePayment: "Delete Payment",
    deleteInvestor: "Delete Investor",

    // Settings sections
    licenseSection: "LICENSE",
    securitySection: "SECURITY",
    dataSection: "DATA",
    appInfoSection: "APP INFO",

    // Settings rows
    security: "Security",
    changePin: "Change PIN",
    resetPin: "Reset PIN",
    darkMode: "Dark Mode",
    license: "License",
    licenseStatus: "License Status",
    activateLicense: "Activate",
    activateLicenseKey: "Activate License Key",
    licensedAllLimitsRemoved: "Licensed — All limits removed",
    freeVersionLimits: "Free Version Limits",
    lockApp: "Lock App",
    lockAppMessage: "Lock the app and return to PIN screen?",
    exportDatabase: "Export Database",
    importDatabase: "Import Database",
    exporting: "Exporting...",
    importing: "Importing...",
    importProject: "Import Project",
    importingProject: "Importing...",
    importProjectSuccess: "Project synced",
    payments: "Payments",
    added: "added",
    updated: "updated",
    activityLog: "Activity Log",

    // APP INFO section
    about: "About",
    versionLabel: "Version",
    storageLabel: "Storage",
    localOnly: "Local only",
    version: "Version",
    infoPage: "About & Privacy",

    // Info/About screen
    infoPrivacyTitle: "Your data stays on your phone",
    infoPrivacyDesc: "All data is stored only on local storage. Your data will always be on your phone.",
    infoServerTitle: "No server storage",
    infoServerDesc: "No data is stored on any server. We don't have any access to your data.",
    infoLicenseTitle: "License — Per Device",
    infoLicenseDesc: "For each device you will need to buy a license. To buy a license, please contact:",
    contactNumber: "+91 99046 43000",

    // Modal — AddProject (edit)
    editProject: "Edit Project",

    // Modal — AddUnit
    editUnit: "Edit Unit",
    unitTitleLabel: "Unit Title",
    priceLabel: "Price (₹)",
    statusLabel: "Status",
    customerDetails: "Customer Details",
    customerDetailsHint: "Optional — fill in if the unit is sold or reserved.",
    customerNameLabel: "Customer Name",
    customerNumberLabel: "Customer Number",
    referenceLabel: "Reference (Ref)",
    invalidPhone: "Enter a valid phone number (at least 10 digits).",

    // Modal — AddExpense
    editExpense: "Edit Expense",
    titleLabel: "Title",
    categoryLabel: "Category",
    amountLabel: "Amount (₹)",
    notesLabel: "Notes (optional)",
    dateLabel: "Date",
    noteLabel: "Note (optional)",
    documentAttached: "Document attached",
    attachDocument: "Attach document / photo",

    // Modal — AddProject
    newProjectTitle: "New Project",
    projectNameLabel: "Project Name",
    numberOfUnitsLabel: "Number of Units",
    locationLabel: "Location",
    startDateLabel: "Start Date",
    projectTypeLabel: "Project Type",
    projectTypePlaceholder: "Select type (optional)",

    // Modal — AddPayment
    editPayment: "Edit Payment",
    amountReceivedLabel: "Amount Received (₹)",
    paymentViaLabel: "Payment Via",
    proofPhotoAttached: "Proof photo attached",
    attachPaymentProof: "Attach payment proof photo",

    // Modal — AddInvestor
    editInvestor: "Edit Investor",
    investorNameLabel: "Investor Name",
    amountInvestedLabel: "Amount Invested (₹)",
    proofAttached: "Proof attached",
    attachProofPhoto: "Attach proof photo",

    // Cloud / Auth / Sync
    loginTitle: "Sign in with WhatsApp",
    loginPhoneDesc: "Enter your mobile number. We'll send a one-time code via WhatsApp.",
    loginOtpDesc: "Enter the 6-digit code sent to your WhatsApp.",
    phonePlaceholder: "10-digit mobile number",
    sendOtp: "Send WhatsApp OTP",
    verifyOtp: "Verify & Continue",
    changePhone: "Change phone number",
    noInternet: "No internet connection",
    updateRequired: "Update Required",
    updateAvailable: "Update Available",
    latestVersion: "Latest version",
    updateNow: "Update Now",
    later: "Later",
    shareProject: "Share Project",
    shareProjectDesc: "Invite another user by phone number to access this project.",
    share: "Share",
    canEdit: "Can Edit",
    viewOnly: "View Only",
    cloudSync: "Cloud Sync",
    syncNow: "Sync Now",
    syncing: "Syncing...",
    lastSynced: "Last synced",
    pendingShares: "Pending Invites",
    acceptInvite: "Accept",
    account: "Account",
    logout: "Log Out",
    loggedInAs: "Logged in as",

    // Free limit
    freeLimitReached: "Free Limit Reached",
  },

  hi: {
    // App
    appName: "बिल्डर डायरी",
    settings: "सेटिंग्स",
    settingsTitle: "सेटिंग्स",

    // Auth / PIN
    welcomeBack: "वापस स्वागत है",
    enterPinToContinue: "जारी रखने के लिए PIN दर्ज करें",
    createPin: "PIN बनाएं",
    confirmPin: "PIN की पुष्टि करें",
    setPinDesc: "अपना डेटा सुरक्षित करने के लिए 4-अंकीय PIN सेट करें",
    confirmPinDesc: "पुष्टि के लिए वही PIN दोबारा दर्ज करें",
    enterCurrentPin: "वर्तमान PIN दर्ज करें",
    enterNewPin: "नया PIN दर्ज करें",
    confirmNewPin: "नया PIN की पुष्टि करें",
    incorrectPin: "गलत PIN",
    enterPinToConfirm: "पुष्टि करने के लिए PIN दर्ज करें।",

    // Common actions
    save: "सहेजें",
    saving: "सहेजा जा रहा है...",
    cancel: "रद्द करें",
    delete: "हटाएं",
    edit: "संपादित करें",
    add: "जोड़ें",
    close: "बंद करें",
    record: "दर्ज करें",

    // Language
    language: "भाषा",
    appLanguage: "ऐप भाषा",
    languageSection: "भाषा",
    english: "English",
    hindi: "हिंदी",
    gujarati: "ગુજরાતી",

    // Home
    projects: "प्रोजेक्ट्स",
    newProject: "नया प्रोजेक्ट",
    noProjectsYet: "अभी कोई प्रोजेक्ट नहीं",
    addFirstProject: "अपने रियल एस्टेट प्रोजेक्ट ट्रैक करने के लिए 'नया प्रोजेक्ट' टैप करें",
    upgradePro: "⭐ प्रो में अपग्रेड करें — असीमित प्रोजेक्ट और अकाउंटिंग। कॉल करें: +91 99046 43000",

    // Project card badges
    soldLabel: "बेचा",
    unitsBadge: "यूनिट्स",

    // Project detail — summary cards
    received: "प्राप्त",
    totalAmt: "कुल राशि",
    balanceDue: "बकाया",
    totalExpense: "कुल खर्च",
    investment: "निवेश",
    started: "शुरू",

    // Tabs
    units: "यूनिट्स",
    expenses: "खर्चे",
    investors: "निवेशक",

    // Unit detail
    price: "कीमत",
    due: "बकाया",
    sold: "बेचा",
    unsold: "अनबिका",
    soldLabel2: "बेचा",
    unsoldLabel2: "अनबिका",

    // Payment
    paymentHistory: "भुगतान इतिहास",
    recordPayment: "भुगतान दर्ज करें",
    noPaymentsYet: "अभी कोई भुगतान नहीं",
    tapToRecordPayment: "एक जोड़ने के लिए 'भुगतान दर्ज करें' टैप करें",

    // Not found
    projectNotFound: "प्रोजेक्ट नहीं मिला",
    unitNotFound: "यूनिट नहीं मिली",

    // Empty states
    noUnitsYet: "अभी कोई यूनिट नहीं",
    noExpensesYet: "अभी कोई खर्च नहीं",
    noInvestorsYet: "अभी कोई निवेशक नहीं",
    noMatchingUnits: "कोई मिलान यूनिट नहीं",
    noMatchingExpenses: "कोई मिलान खर्च नहीं",
    noMatchingInvestors: "कोई मिलान निवेशक नहीं",
    addUnitsToTrack: "भुगतान ट्रैक करने के लिए यूनिट जोड़ें",
    trackProjectExpenses: "यहां प्रोजेक्ट खर्चे ट्रैक करें",
    addInvestorsToTrack: "फंडिंग ट्रैक करने के लिए निवेशक जोड़ें",
    tryDifferentSearch: "अलग खोज करें",
    tryDifferentFilter: "अलग खोज या फ़िल्टर करें",

    // Search / add buttons
    addUnit: "यूनिट जोड़ें",
    addExpense: "खर्च जोड़ें",
    addInvestor: "निवेशक जोड़ें",
    searchByUnitRef: "शीर्षक, ग्राहक, संदर्भ से खोजें…",
    searchByExpense: "शीर्षक, श्रेणी, नोट से खोजें…",

    // Delete dialogs
    deleteProject: "प्रोजेक्ट हटाएं",
    deleteUnit: "यूनिट हटाएं",
    deleteExpense: "खर्च हटाएं",
    deletePayment: "भुगतान हटाएं",
    deleteInvestor: "निवेशक हटाएं",

    // Settings sections
    licenseSection: "लाइसेंस",
    securitySection: "सुरक्षा",
    dataSection: "डेटा",
    appInfoSection: "ऐप जानकारी",

    // Settings rows
    security: "सुरक्षा",
    changePin: "पिन बदलें",
    resetPin: "पिन रीसेट करें",
    darkMode: "डार्क मोड",
    license: "लाइसेंस",
    licenseStatus: "लाइसेंस स्थिति",
    activateLicense: "सक्रिय करें",
    activateLicenseKey: "लाइसेंस की सक्रिय करें",
    licensedAllLimitsRemoved: "लाइसेंस प्राप्त — सभी सीमाएं हटाई गईं",
    freeVersionLimits: "मुफ्त संस्करण सीमाएं",
    lockApp: "ऐप लॉक करें",
    lockAppMessage: "ऐप लॉक करके PIN स्क्रीन पर वापस जाएं?",
    exportDatabase: "डेटाबेस निर्यात करें",
    importDatabase: "डेटाबेस आयात करें",
    exporting: "निर्यात हो रहा है...",
    importing: "आयात हो रहा है...",
    importProject: "प्रोजेक्ट आयात करें",
    importingProject: "आयात हो रहा है...",
    importProjectSuccess: "प्रोजेक्ट सिंक हुआ",
    payments: "भुगतान",
    added: "जोड़े",
    updated: "अपडेट",
    activityLog: "गतिविधि लॉग",

    // APP INFO section
    about: "जानकारी",
    versionLabel: "संस्करण",
    storageLabel: "संग्रहण",
    localOnly: "केवल स्थानीय",
    version: "संस्करण",
    infoPage: "जानकारी और गोपनीयता",

    // Info/About screen
    infoPrivacyTitle: "आपका डेटा आपके फोन पर रहता है",
    infoPrivacyDesc: "सभी डेटा केवल लोकल स्टोरेज में संग्रहीत है। आपका डेटा हमेशा आपके फोन पर रहेगा।",
    infoServerTitle: "कोई सर्वर स्टोरेज नहीं",
    infoServerDesc: "कोई डेटा किसी सर्वर पर संग्रहीत नहीं है। हमारे पास आपके डेटा तक कोई पहुंच नहीं है।",
    infoLicenseTitle: "लाइसेंस — प्रति डिवाइस",
    infoLicenseDesc: "प्रत्येक डिवाइस के लिए आपको लाइसेंस खरीदना होगा। लाइसेंस खरीदने के लिए कृपया संपर्क करें:",
    contactNumber: "+91 99046 43000",

    // Modal — AddProject (edit)
    editProject: "प्रोजेक्ट संपादित करें",

    // Modal — AddUnit
    editUnit: "यूनिट संपादित करें",
    unitTitleLabel: "यूनिट शीर्षक",
    priceLabel: "कीमत (₹)",
    statusLabel: "स्थिति",
    customerDetails: "ग्राहक विवरण",
    customerDetailsHint: "वैकल्पिक — यदि यूनिट बेची या आरक्षित है तो भरें।",
    customerNameLabel: "ग्राहक नाम",
    customerNumberLabel: "ग्राहक नंबर",
    referenceLabel: "संदर्भ (Ref)",
    invalidPhone: "वैध फोन नंबर दर्ज करें (कम से कम 10 अंक)।",

    // Modal — AddExpense
    editExpense: "खर्च संपादित करें",
    titleLabel: "शीर्षक",
    categoryLabel: "श्रेणी",
    amountLabel: "राशि (₹)",
    notesLabel: "नोट्स (वैकल्पिक)",
    dateLabel: "तारीख",
    noteLabel: "नोट (वैकल्पिक)",
    documentAttached: "दस्तावेज़ जोड़ा गया",
    attachDocument: "दस्तावेज़ / फ़ोटो जोड़ें",

    // Modal — AddProject
    newProjectTitle: "नया प्रोजेक्ट",
    projectNameLabel: "प्रोजेक्ट नाम",
    numberOfUnitsLabel: "यूनिट की संख्या",
    locationLabel: "स्थान",
    startDateLabel: "शुरुआत की तारीख",
    projectTypeLabel: "प्रोजेक्ट प्रकार",
    projectTypePlaceholder: "प्रकार चुनें (वैकल्पिक)",

    // Modal — AddPayment
    editPayment: "भुगतान संपादित करें",
    amountReceivedLabel: "प्राप्त राशि (₹)",
    paymentViaLabel: "भुगतान माध्यम",
    proofPhotoAttached: "प्रमाण फोटो जोड़ा गया",
    attachPaymentProof: "भुगतान प्रमाण फोटो जोड़ें",

    // Modal — AddInvestor
    editInvestor: "निवेशक संपादित करें",
    investorNameLabel: "निवेशक नाम",
    amountInvestedLabel: "निवेशित राशि (₹)",
    proofAttached: "प्रमाण जोड़ा गया",
    attachProofPhoto: "प्रमाण फोटो जोड़ें",

    loginTitle: "WhatsApp से साइन इन करें",
    loginPhoneDesc: "अपना मोबाइल नंबर दर्ज करें। हम WhatsApp पर OTP भेजेंगे।",
    loginOtpDesc: "WhatsApp पर भेजा गया 6 अंकों का कोड दर्ज करें।",
    phonePlaceholder: "10 अंकों का मोबाइल नंबर",
    sendOtp: "WhatsApp OTP भेजें",
    verifyOtp: "सत्यापित करें",
    changePhone: "नंबर बदलें",
    noInternet: "इंटरनेट कनेक्शन नहीं है",
    updateRequired: "अपडेट आवश्यक",
    updateAvailable: "अपडेट उपलब्ध",
    latestVersion: "नवीनतम संस्करण",
    updateNow: "अभी अपडेट करें",
    later: "बाद में",
    shareProject: "प्रोजेक्ट साझा करें",
    shareProjectDesc: "फोन नंबर से अन्य उपयोगकर्ता को आमंत्रित करें।",
    share: "साझा करें",
    canEdit: "संपादन",
    viewOnly: "केवल देखें",
    cloudSync: "क्लाउड सिंक",
    syncNow: "अभी सिंक करें",
    syncing: "सिंक हो रहा है...",
    lastSynced: "अंतिम सिंक",
    pendingShares: "लंबित निमंत्रण",
    acceptInvite: "स्वीकारें",
    account: "खाता",
    logout: "लॉग आउट",
    loggedInAs: "लॉग इन",

    // Free limit
    freeLimitReached: "मुफ्त सीमा पहुंची",
  },

  gu: {
    // App
    appName: "બિલ્ડર ડાયરી",
    settings: "સેટિંગ્સ",
    settingsTitle: "સેટિંગ્સ",

    // Auth / PIN
    welcomeBack: "પાછા સ્વાગત છે",
    enterPinToContinue: "ચાલુ રાખવા PIN દાખલ કરો",
    createPin: "PIN બનાવો",
    confirmPin: "PIN ની ખાતરી કરો",
    setPinDesc: "તમારો ડેટા સુરક્ષિત કરવા 4-અંકનો PIN સેટ કરો",
    confirmPinDesc: "ખાતરી માટે એ જ PIN ફરીથી દાખલ કરો",
    enterCurrentPin: "વર્તમાન PIN દાખલ કરો",
    enterNewPin: "નવો PIN દાખલ કરો",
    confirmNewPin: "નવો PIN ની ખાતરી કરો",
    incorrectPin: "ખોટો PIN",
    enterPinToConfirm: "ખાતરી કરવા PIN દાખલ કરો.",

    // Common actions
    save: "સાચવો",
    saving: "સાચવી રહ્યા છીએ...",
    cancel: "રદ કરો",
    delete: "ભૂંસો",
    edit: "ફેરફાર",
    add: "ઉમેરો",
    close: "બંધ કરો",
    record: "નોંધો",

    // Language
    language: "ભાષા",
    appLanguage: "એપ ભાષા",
    languageSection: "ભાષા",
    english: "English",
    hindi: "हिंदी",
    gujarati: "ગુજરાતી",

    // Home
    projects: "પ્રોજેક્ટ્સ",
    newProject: "નવો પ્રોજેક્ટ",
    noProjectsYet: "હજી કોઈ પ્રોજેક્ટ નથી",
    addFirstProject: "તમારા રિયલ એસ્ટેટ પ્રોજેક્ટ ટ્રૅક કરવા 'નવો પ્રોજેક્ટ' ટૅપ કરો",
    upgradePro: "⭐ પ્રો માં અપગ્રેડ કરો — અમર્યાદિત પ્રોજેક્ટ અને એકાઉન્ટિંગ. કૉલ કરો: +91 99046 43000",

    // Project card badges
    soldLabel: "વેચ્યો",
    unitsBadge: "યુનિટ્સ",

    // Project detail — summary cards
    received: "પ્રાપ્ત",
    totalAmt: "કુલ રકમ",
    balanceDue: "બાકી",
    totalExpense: "કુલ ખર્ચ",
    investment: "રોકાણ",
    started: "શરૂ",

    // Tabs
    units: "યુનિટ્સ",
    expenses: "ખર્ચ",
    investors: "રોકાણકારો",

    // Unit detail
    price: "કિંમત",
    due: "બાકી",
    sold: "વેચ્યો",
    unsold: "ન વેચ્યો",
    soldLabel2: "વેચ્યો",
    unsoldLabel2: "ન વેચ્યો",

    // Payment
    paymentHistory: "ચુકવણી ઇતિહાસ",
    recordPayment: "ચુકવણી નોંધો",
    noPaymentsYet: "હજી કોઈ ચુકવણી નથી",
    tapToRecordPayment: "એક ઉમેરવા 'ચુકવણી નોંધો' ટૅપ કરો",

    // Not found
    projectNotFound: "પ્રોજેક્ટ મળ્યો નથી",
    unitNotFound: "યુનિટ મળી નથી",

    // Empty states
    noUnitsYet: "હજી કોઈ યુનિટ નથી",
    noExpensesYet: "હજી કોઈ ખર્ચ નથી",
    noInvestorsYet: "હજી કોઈ રોકાણકાર નથી",
    noMatchingUnits: "કોઈ મળતી યુનિટ નથી",
    noMatchingExpenses: "કોઈ મળતો ખર્ચ નથી",
    noMatchingInvestors: "કોઈ મળતો રોકાણકાર નથી",
    addUnitsToTrack: "ચુકવણી ટ્રૅક કરવા યુનિટ ઉમેરો",
    trackProjectExpenses: "અહીં પ્રોજેક્ટ ખર્ચ ટ્રૅક કરો",
    addInvestorsToTrack: "ફંડિંગ ટ્રૅક કરવા રોકાણકાર ઉમેરો",
    tryDifferentSearch: "અલગ શોધ કરો",
    tryDifferentFilter: "અલગ શોધ અથવા ફિલ્ટર કરો",

    // Search / add buttons
    addUnit: "યુનિટ ઉમેરો",
    addExpense: "ખર્ચ ઉમેરો",
    addInvestor: "રોકાણકાર ઉમેરો",
    searchByUnitRef: "શીર્ષક, ગ્રાહક, સંદર્ભ દ્વારા શોધો…",
    searchByExpense: "શીર્ષક, શ્રેણી, નોંધ દ્વારા શોધો…",

    // Delete dialogs
    deleteProject: "પ્રોજેક્ટ ભૂંસો",
    deleteUnit: "યુનિટ ભૂંસો",
    deleteExpense: "ખર્ચ ભૂંસો",
    deletePayment: "ચુકવણી ભૂંસો",
    deleteInvestor: "રોકાણકાર ભૂંસો",

    // Settings sections
    licenseSection: "લાઇસન્સ",
    securitySection: "સુરક્ષા",
    dataSection: "ડેટા",
    appInfoSection: "એપ માહિતી",

    // Settings rows
    security: "સુરક્ષા",
    changePin: "PIN બદલો",
    resetPin: "PIN રીસેટ કરો",
    darkMode: "ડાર્ક મોડ",
    license: "લાઇસન્સ",
    licenseStatus: "લાઇસન્સ સ્થિતિ",
    activateLicense: "સક્રિય કરો",
    activateLicenseKey: "લાઇસન્સ ચાવી સક્રિય કરો",
    licensedAllLimitsRemoved: "લાઇસન્સ પ્રાપ્ત — બધી મર્યાદા દૂર",
    freeVersionLimits: "મફત આવૃત્તિ મર્યાદા",
    lockApp: "એપ લૉક કરો",
    lockAppMessage: "એપ લૉક કરીને PIN સ્ક્રીન પર પાછા જવું?",
    exportDatabase: "ડેટાબેઝ નિકાસ કરો",
    importDatabase: "ડેટાબેઝ આયાત કરો",
    exporting: "નિકાસ થઈ રહ્યું છે...",
    importing: "આયાત થઈ રહ્યું છે...",
    importProject: "પ્રોજેક્ટ આયાત કરો",
    importingProject: "આયાત થઈ રહ્યું છે...",
    importProjectSuccess: "પ્રોજેક્ટ સિંક થયો",
    payments: "ચુકવણી",
    added: "ઉમેર્યા",
    updated: "અપડેટ",
    activityLog: "પ્રવૃત્તિ લૉગ",

    // APP INFO section
    about: "વિશે",
    versionLabel: "સંસ્કરણ",
    storageLabel: "સ્ટોરેજ",
    localOnly: "માત્ર સ્થાનિક",
    version: "સંસ્કરણ",
    infoPage: "જાણકારી અને ગોપનીયતા",

    // Info/About screen
    infoPrivacyTitle: "તમારો ડેટા તમારા ફોન પર જ રહે છે",
    infoPrivacyDesc: "બધો ડેટા ફક્ત સ્થાનિક સ્ટોરેજ પર સ્ટોર થાય છે. તમારો ડેટા હંમેશા તમારા ફોન પર જ રહેશે.",
    infoServerTitle: "કોઈ સર્વર સ્ટોરેજ નથી",
    infoServerDesc: "કોઈ ડેટા કોઈ સર્વર પર સ્ટોર નથી. અમને તમારા ડેટા સુધી કોઈ ઍક્સેસ નથી.",
    infoLicenseTitle: "લાઇસન્સ — પ્રતિ ઉપકરણ",
    infoLicenseDesc: "દરેક ઉપકરણ માટે તમારે લાઇસન્સ ખરીદવું પડશે. લાઇસન્સ ખરીદવા, કૃપા કરીને સંપર્ક કરો:",
    contactNumber: "+91 99046 43000",

    // Modal — AddUnit
    editUnit: "યુનિટ ફેરફાર",
    unitTitleLabel: "યુનિટ શીર્ષક",
    priceLabel: "કિંમત (₹)",
    statusLabel: "સ્થિતિ",
    customerDetails: "ગ્રાહક વિગત",
    customerDetailsHint: "વૈકલ્પિક — જો યુનિટ વેચ્યો અથવા આરક્ષિત હોય તો ભરો.",
    customerNameLabel: "ગ્રાહકનું નામ",
    customerNumberLabel: "ગ્રાહકનો નંબર",
    referenceLabel: "સંદર્ભ (Ref)",
    invalidPhone: "માન્ય ફોન નંબર દાખલ કરો (ઓછામાં ઓછા 10 અંક).",

    // Modal — AddExpense
    editExpense: "ખર્ચ ફેરફાર",
    titleLabel: "શીર્ષક",
    categoryLabel: "શ્રેણી",
    amountLabel: "રકમ (₹)",
    notesLabel: "નોંધ (વૈકલ્પિક)",
    dateLabel: "તારીખ",
    noteLabel: "નોંધ (વૈકલ્પિક)",
    documentAttached: "દસ્તાવેજ ઉમેરાયો",
    attachDocument: "દસ્તાવેજ / ફોટો ઉમેરો",

    // Modal — AddProject
    newProjectTitle: "નવો પ્રોજેક્ટ",
    projectNameLabel: "પ્રોજેક્ટ નામ",
    numberOfUnitsLabel: "યુનિટ્સની સંખ્યા",
    locationLabel: "સ્થળ",
    startDateLabel: "શરૂ તારીખ",
    projectTypeLabel: "પ્રોજેક્ટ પ્રકાર",
    projectTypePlaceholder: "પ્રકાર પસંદ કરો (વૈકલ્પિક)",

    // Modal — AddPayment
    editPayment: "ચુકવણી ફેરફાર",
    amountReceivedLabel: "પ્રાપ્ત રકમ (₹)",
    paymentViaLabel: "ચુકવણી માધ્યમ",
    proofPhotoAttached: "પ્રૂફ ફોટો ઉમેરાયો",
    attachPaymentProof: "ચુકવણી પ્રૂફ ફોટો ઉમેરો",

    // Modal — AddInvestor
    editProject: "પ્રોજેક્ટ ફેરફાર",
    editInvestor: "રોકાણકાર ફેરફાર",
    investorNameLabel: "રોકાણકારનું નામ",
    amountInvestedLabel: "રોકાણ રકમ (₹)",
    proofAttached: "પ્રૂફ ઉમેરાયો",
    attachProofPhoto: "પ્રૂફ ફોટો ઉમેરો",

    loginTitle: "WhatsApp થી સાઇન ઇન",
    loginPhoneDesc: "તમારો મોબાઇલ નંબર દાખલ કરો. અમે WhatsApp પર OTP મોકલીશું.",
    loginOtpDesc: "WhatsApp પર મોકલેલ 6 અંકનો કોડ દાખલ કરો.",
    phonePlaceholder: "10 અંકનો મોબાઇલ નંબર",
    sendOtp: "WhatsApp OTP મોકલો",
    verifyOtp: "ચકાસો",
    changePhone: "નંબર બદલો",
    noInternet: "ઇન્ટરનેટ કનેક્શન નથી",
    updateRequired: "અપડેટ જરૂરી",
    updateAvailable: "અપડેટ ઉપલબ્ધ",
    latestVersion: "નવીનતમ સંસ્કરણ",
    updateNow: "હમણાં અપડેટ કરો",
    later: "પછી",
    shareProject: "પ્રોજેક્ટ શેર કરો",
    shareProjectDesc: "ફોન નંબરથી અન્ય વપરાશકર્તાને આમંત્રિત કરો.",
    share: "શેર",
    canEdit: "સંપાદન",
    viewOnly: "ફક્ત જુઓ",
    cloudSync: "ક્લાઉડ સિંક",
    syncNow: "હમણાં સિંક કરો",
    syncing: "સિંક થઈ રહ્યું છે...",
    lastSynced: "છેલ્લું સિંક",
    pendingShares: "બાકી આમંત્રણો",
    acceptInvite: "સ્વીકારો",
    account: "એકાઉન્ટ",
    logout: "લૉગ આઉટ",
    loggedInAs: "લૉગ ઇન",

    // Free limit
    freeLimitReached: "મફત મર્યાદા પહોંચી",
  },
};

export type TranslationKey = keyof typeof translations.en;
export default translations;
