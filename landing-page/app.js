/* ==========================================
   BUILDER DIARY - PREMIUM LANDING PAGE JS
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
  
  /* ==========================================
     1. THEME SWITCHER (LIGHT/DARK)
     ========================================== */
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const htmlElement = document.documentElement;

  // Load theme preference from localStorage or default to system
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    htmlElement.setAttribute("data-theme", savedTheme);
  } else {
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    htmlElement.setAttribute("data-theme", systemPrefersDark ? "dark" : "light");
  }

  themeToggleBtn.addEventListener("click", () => {
    const currentTheme = htmlElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    htmlElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  });


  /* ==========================================
     2. MOBILE NAVIGATION MENU
     ========================================== */
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const navLinksMenu = document.getElementById("header-nav-menu");

  mobileMenuToggle.addEventListener("click", () => {
    navLinksMenu.classList.toggle("active");
    mobileMenuToggle.classList.toggle("open");
  });

  // Close nav menu when clicking a link
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navLinksMenu.classList.remove("active");
      mobileMenuToggle.classList.remove("open");
    });
  });


  /* ==========================================
     3. APP SIMULATOR DATA & TRANSLATIONS
     ========================================== */
  let currentLanguage = "en"; // en, hi, gu

  // Simulated App Localizations (Direct alignment with translations.ts)
  const simTranslations = {
    en: {
      appName: "Builder Diary",
      welcomeBack: "Welcome back",
      enterPinToContinue: "Enter your PIN to continue",
      createPin: "Create PIN",
      confirmPin: "Confirm PIN",
      setPinDesc: "Set a 4-digit PIN to secure your data",
      confirmPinDesc: "Enter the same PIN again to confirm",
      incorrectPin: "Incorrect PIN",
      projects: "Projects",
      newProject: "New Project",
      soldLabel: "Sold",
      units: "Units",
      received: "Received",
      totalAmt: "Total Amt.",
      balanceDue: "Balance Due",
      totalExpense: "Total Expense",
      investment: "Investment",
      started: "Started",
      expenses: "Expenses",
      investors: "Investors",
      price: "Price",
      due: "Due",
      sold: "SOLD",
      unsold: "UNSOLD",
      paymentHistory: "Payment History",
      recordPayment: "Record Payment",
      noPaymentsYet: "No payments yet",
      addUnit: "Add Unit",
      addExpense: "Add Expense",
      addInvestor: "Add Investor",
      searchByUnitRef: "Search by title, customer, ref…",
      searchByExpense: "Search by title, category, note…",
      licenseSection: "LICENSE",
      securitySection: "SECURITY",
      dataSection: "DATA",
      languageSection: "LANGUAGE",
      appInfoSection: "APP INFO",
      changePin: "Change PIN",
      lockApp: "Lock App",
      exportDatabase: "Export Database",
      importDatabase: "Import Database",
      importProject: "Import Project",
      activityLog: "Activity Log",
      infoPage: "About & Privacy",
      versionLabel: "Version",
      storageLabel: "Storage",
      localOnly: "Local only",
      infoPrivacyTitle: "Your data stays on your phone",
      infoPrivacyDesc: "All data is stored only on local storage. Your data will always be on your phone.",
      infoServerTitle: "No server storage",
      infoServerDesc: "No data is stored on any server. We don't have any access to your data.",
      infoLicenseTitle: "License — Per Device",
      infoLicenseDesc: "For each device you will need to buy a license. To buy a license, please contact:",
      contactNumber: "+91 99046 43000",
      licensedAllLimitsRemoved: "Licensed — All limits removed",
      freeVersionLimits: "Free Version Limits",
      flat: "Flat",
      shop: "Shop",
      office: "Office",
      materials: "materials",
      labor: "labor",
      permits: "permits",
      backer: "Investor",
      share: "Share",
      added: "added",
      updated: "updated",
      deleted: "deleted",
      english: "English",
      hindi: "हिंदी",
      gujarati: "ગુજરાતી",
      currency: "₹"
    },
    hi: {
      appName: "बिल्डर डायरी",
      welcomeBack: "वापस स्वागत है",
      enterPinToContinue: "जारी रखने के लिए PIN दर्ज करें",
      createPin: "PIN बनाएं",
      confirmPin: "PIN की पुष्टि करें",
      setPinDesc: "अपना डेटा सुरक्षित करने के लिए 4-अंकीय PIN सेट करें",
      confirmPinDesc: "पुष्टि के लिए वही PIN दोबारा दर्ज करें",
      incorrectPin: "गलत PIN",
      projects: "प्रोजेक्ट्स",
      newProject: "नया प्रोजेक्ट",
      soldLabel: "बेचा",
      units: "यूनिट्स",
      received: "प्राप्त",
      totalAmt: "कुल राशि",
      balanceDue: "बकाया",
      totalExpense: "कुल खर्च",
      investment: "निवेश",
      started: "शुरू",
      expenses: "खर्चे",
      investors: "निवेशक",
      price: "कीमत",
      due: "बकाया",
      sold: "बेचा",
      unsold: "अनबिका",
      paymentHistory: "भुगतान इतिहास",
      recordPayment: "भुगतान दर्ज करें",
      noPaymentsYet: "अभी कोई भुगतान नहीं",
      addUnit: "यूनिट जोड़ें",
      addExpense: "खर्च जोड़ें",
      addInvestor: "निवेशक जोड़ें",
      searchByUnitRef: "शीर्षक, ग्राहक, संदर्भ से खोजें…",
      searchByExpense: "शीर्षक, श्रेणी, नोट से खोजें…",
      licenseSection: "लाइसेंस",
      securitySection: "सुरक्षा",
      dataSection: "डेटा",
      languageSection: "भाषा",
      appInfoSection: "ऐप जानकारी",
      changePin: "पिन बदलें",
      lockApp: "ऐप लॉक करें",
      exportDatabase: "डेटाबेस निर्यात करें",
      importDatabase: "डेटाबेस आयात करें",
      importProject: "प्रोजेक्ट आयात करें",
      activityLog: "गतिविधि लॉग",
      infoPage: "जानकारी और गोपनीयता",
      versionLabel: "संस्करण",
      storageLabel: "संग्रहण",
      localOnly: "केवल स्थानीय",
      infoPrivacyTitle: "आपका डेटा आपके फोन पर रहता है",
      infoPrivacyDesc: "सभी डेटा केवल लोकल स्टोरेज में संग्रहीत है। आपका डेटा हमेशा आपके फोन पर रहेगा।",
      infoServerTitle: "कोई सर्वर स्टोरेज नहीं",
      infoServerDesc: "कोई डेटा किसी सर्वर पर संग्रहीत नहीं है। हमारे पास आपके डेटा तक कोई पहुंच नहीं है।",
      infoLicenseTitle: "लाइसेंस — प्रति डिवाइस",
      infoLicenseDesc: "प्रत्येक डिवाइस के लिए आपको लाइसेंस खरीदना होगा। लाइसेंस खरीदने के लिए कृपया संपर्क करें:",
      contactNumber: "+91 99046 43000",
      licensedAllLimitsRemoved: "लाइसेंस प्राप्त — सभी सीमाएं हटाई गईं",
      freeVersionLimits: "मुफ्त संस्करण सीमाएं",
      flat: "फ्लैट",
      shop: "दुकान",
      office: "कार्यालय",
      materials: "सामग्री",
      labor: "मजदूरी",
      permits: "अनुमति",
      backer: "निवेशक",
      share: "हिस्सा",
      added: "जोड़ा",
      updated: "अपडेट",
      deleted: "हटाया",
      english: "English",
      hindi: "हिंदी",
      gujarati: "ગુજરાતી",
      currency: "₹"
    },
    gu: {
      appName: "બિલ્ડર ડાયરી",
      welcomeBack: "પાછા સ્વાગત છે",
      enterPinToContinue: "ચાલુ રાખવા PIN દાખલ કરો",
      createPin: "PIN બનાવો",
      confirmPin: "PIN ની ખાતરી કરો",
      setPinDesc: "તમારો ડેટા સુરક્ષિત કરવા 4-અંકનો PIN સેટ કરો",
      confirmPinDesc: "ખાતરી માટે એ જ PIN ફરીથી દાખલ કરો",
      incorrectPin: "ખોટો PIN",
      projects: "પ્રોજેક્ટ્સ",
      newProject: "નવો પ્રોજેક્ટ",
      soldLabel: "વેચ્યો",
      units: "યુનિટ્સ",
      received: "પ્રાપ્ત",
      totalAmt: "કુલ રકમ",
      balanceDue: "બાકી",
      totalExpense: "કુલ ખર્ચ",
      investment: "રોકાણ",
      started: "શરૂ",
      expenses: "ખર્ચ",
      investors: "રોકાણકારો",
      price: "કિંમત",
      due: "બાકી",
      sold: "વેચ્યો",
      unsold: "ન વેચ્યો",
      paymentHistory: "ચુકવણી ઇતિહાસ",
      recordPayment: "ચુકવણી નોંધો",
      noPaymentsYet: "હજી કોઈ ચુકવણી નથી",
      addUnit: "યુનિટ ઉમેરો",
      addExpense: "ખર્ચ ઉમેરો",
      addInvestor: "રોકાણકાર ઉમેરો",
      searchByUnitRef: "શીર્ષક, ગ્રાહક, સંદર્ભ દ્વારા શોધો…",
      searchByExpense: "શીર્ષક, શ્રેણી, નોંધ દ્વારા શોધો…",
      licenseSection: "લાઇસન્સ",
      securitySection: "સુરક્ષા",
      dataSection: "ડેટા",
      languageSection: "ભાષા",
      appInfoSection: "એપ માહિતી",
      changePin: "PIN બદલો",
      lockApp: "એપ લૉક કરો",
      exportDatabase: "ડેટાબેઝ નિકાસ કરો",
      importDatabase: "ડેટાબેઝ આયાત કરો",
      importProject: "પ્રોજેક્ટ આયાત કરો",
      activityLog: "પ્રવૃત્તિ લૉગ",
      infoPage: "જાણકારી અને ગોપનીયતા",
      versionLabel: "સંસ્કરણ",
      storageLabel: "સ્ટોરેજ",
      localOnly: "માત્ર સ્થાનિક",
      infoPrivacyTitle: "તમારો ડેટા તમારા ફોન પર જ રહે છે",
      infoPrivacyDesc: "બધો ડેટા ફક્ત સ્થાનિક સ્ટોરેજ પર સ્ટોર થાય છે. તમારો ડેટા હંમેશા તમારા ફોન પર જ રહેશે.",
      infoServerTitle: "કોઈ સર્વર સ્ટોરેજ નથી",
      infoServerDesc: "કોઈ ડેટા કોઈ સર્વર પર સ્ટોર નથી. અમને તમારા ડેટા સુધી કોઈ ઍક્સેસ નથી.",
      infoLicenseTitle: "લાઇસન્સ — પ્રતિ ઉપકરણ",
      infoLicenseDesc: "દરેક ઉપકરણ માટે તમારે લાઇસન્સ ખરીદવું પડશે. લાઇસન્સ ખરીદવા, કૃપા કરીને સંપર્ક કરો:",
      contactNumber: "+91 99046 43000",
      licensedAllLimitsRemoved: "લાઇસન્સ પ્રાપ્ત — બધી મર્યાદા દૂર",
      freeVersionLimits: "મફત આવૃત્તિ મર્યાદા",
      flat: "ફ્લેટ",
      shop: "દુકાન",
      office: "ઓફિસ",
      materials: "મટીરીયલ્સ",
      labor: "મજૂરી",
      permits: "મંજૂરી",
      backer: "રોકાણકાર",
      share: "ભાગ",
      added: "ઉમેરાયો",
      updated: "અપડેટ",
      deleted: "ભૂંસાયો",
      english: "English",
      hindi: "हिंदी",
      gujarati: "ગુજરાતી",
      currency: "₹"
    }
  };

  // Mock Database for Mockup Simulator (Direct codebase alignment)
  const mockDb = {
    projects: [
      { id: 1, name: "Shreemad Heights", location: "Ahmedabad", numUnits: 72, projectType: "Residential", startDate: "2026-01-10", soldCount: 48, total: 324000000, rec: 216000000 },
      { id: 2, name: "Radhe Commercial Hub", location: "Gandhinagar", numUnits: 24, projectType: "Commercial", startDate: "2026-03-15", soldCount: 24, total: 180000000, rec: 180000000 },
      { id: 3, name: "Gokul Residency", location: "Surat", numUnits: 48, projectType: "Residential", startDate: "2026-05-01", soldCount: 12, total: 144000000, rec: 36000000 }
    ],
    units: [
      { id: 1, projectId: 1, title: "A-101", type: "flat", price: 4500000, balance: 1200000, customerName: "Ramesh Patel", customerNumber: "98250 12345", customerRef: "Broker Amit", status: "sold" },
      { id: 2, projectId: 1, title: "A-102", type: "flat", price: 4500000, balance: 0, customerName: "Suresh Shah", customerNumber: "99099 54321", customerRef: "Direct Client", status: "sold" },
      { id: 3, projectId: 1, title: "B-201", type: "flat", price: 4800000, balance: 4800000, customerName: "", customerNumber: "", customerRef: "", status: "unsold" },
      { id: 4, projectId: 1, title: "S-5", type: "shop", price: 7500000, balance: 2500000, customerName: "Jigar Mehta", customerNumber: "98790 98790", customerRef: "Broker Jahir", status: "sold" },
      { id: 5, projectId: 1, title: "O-304", type: "office", price: 6000000, balance: 6000000, customerName: "", customerNumber: "", customerRef: "", status: "unsold" }
    ],
    expenses: [
      { projectId: 1, title: "Ultratech Cement (300 bags)", category: "materials", amount: 135000, date: "12 June 2026", hasBill: true },
      { projectId: 1, title: "Foundation Excavation Labor", category: "labor", amount: 85000, date: "10 June 2026", hasBill: false },
      { projectId: 1, title: "Municipal RERA License", category: "permits", amount: 45000, date: "08 June 2026", hasBill: true },
      { projectId: 2, title: "Steel Structural Beams", category: "materials", amount: 580000, date: "05 June 2026", hasBill: true }
    ],
    investors: [
      { projectId: 1, name: "Jahir Khan", amount: 5000000, pct: "30%", date: "10 Jan 2026", note: "Initial Capital" },
      { projectId: 1, name: "Harsh Gami", amount: 4000000, pct: "25%", date: "12 Jan 2026", note: "Second Round" },
      { projectId: 2, name: "Amit Patel", amount: 3000000, pct: "20%", date: "15 Mar 2026", note: "Commercial share" }
    ],
    payments: [
      { id: 101, unitId: 1, amount: 2000000, date: "2026-02-15", method: "UPI", note: "Booking Advance", hasReceipt: true },
      { id: 102, unitId: 1, amount: 1300000, date: "2026-04-10", method: "Cheque", note: "Plinth Level installment", hasReceipt: true },
      { id: 103, unitId: 2, amount: 4500000, date: "2026-03-01", method: "Bank Transfer", note: "Full Payment", hasReceipt: true },
      { id: 104, unitId: 4, amount: 5000000, date: "2026-04-20", method: "Cash", note: "First Installment", hasReceipt: false }
    ],
    activities: [
      { action: "added", item: "Unit A-101 payment of ₹20,00,000", time: "10 mins ago" },
      { action: "updated", item: "Project Shreemad Heights details", time: "1 hour ago" },
      { action: "added", item: "Expense 'Ultratech Cement' (₹1,35,000)", time: "3 hours ago" }
    ]
  };

  // State objects for interactive simulation trackers
  const phoneStates = {
    "hero-phone": {
      currentScreen: "projects",
      history: [],
      projectId: 1,
      tab: "units",
      unitId: 1,
      langExpanded: false
    },
    "showcase-phone": {
      currentScreen: "pin",
      history: [],
      projectId: 1,
      tab: "units",
      unitId: 1,
      langExpanded: false
    }
  };

  // Format currencies nicely in Indian style (Rs.)
  function formatINR(number) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(number);
  }

  function formatDate(isoStr) {
    if (!isoStr) return "";
    const parts = isoStr.split("-");
    if (parts.length !== 3) return isoStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }


  /* ==========================================
     4. SIMULATOR NAVIGATION CONTROLLER
     ========================================== */
  function navigateTo(targetMockupId, screenType, params = {}) {
    const state = phoneStates[targetMockupId];
    if (!state) return;

    // Push previous state details into history stack
    state.history.push({
      screen: state.currentScreen,
      projectId: state.projectId,
      tab: state.tab,
      unitId: state.unitId
    });

    state.currentScreen = screenType;
    if (params.projectId !== undefined) state.projectId = params.projectId;
    if (params.tab !== undefined) state.tab = params.tab;
    if (params.unitId !== undefined) state.unitId = params.unitId;

    renderScreen(targetMockupId, screenType);
  }

  function goBack(targetMockupId) {
    const state = phoneStates[targetMockupId];
    if (!state || state.history.length === 0) return;

    const prev = state.history.pop();
    state.currentScreen = prev.screen;
    state.projectId = prev.projectId;
    state.tab = prev.tab;
    state.unitId = prev.unitId;

    renderScreen(targetMockupId, state.currentScreen);
  }

  function resetToTab(targetMockupId, screenType) {
    const state = phoneStates[targetMockupId];
    if (!state) return;
    state.history = []; // reset stack
    state.currentScreen = screenType;
    renderScreen(targetMockupId, screenType);
  }


  /* ==========================================
     5. MAIN SCREEN RENDERING DISPATCHER
     ========================================== */
  function renderScreen(targetMockupId, screenType, options = {}) {
    const appContentArea = document.getElementById(`${targetMockupId}-app-content-area`);
    const metaBar = document.getElementById(`${targetMockupId}-meta`);
    const footerBar = document.getElementById(`${targetMockupId}-app-footer-bar`);
    
    // Select correct state structure (fallback to static parameters if not interactive)
    const state = phoneStates[targetMockupId] || {
      projectId: options.projectId || 1,
      tab: options.tab || "units",
      unitId: options.unitId || 1,
      langExpanded: false
    };

    const t = simTranslations[currentLanguage];
    appContentArea.innerHTML = "";

    // Manage status bar colors dynamically depending on screen header backgrounds
    const screenElement = appContentArea.parentElement;
    const statusBar = screenElement.querySelector(".sim-status-bar");
    const isHeaderOrange = (screenType === "project-detail" || screenType === "unit-details");
    
    if (statusBar) {
      if (isHeaderOrange) {
        statusBar.style.backgroundColor = "var(--primary)";
        statusBar.style.color = "#FFFFFF";
        statusBar.style.borderBottomColor = "rgba(255, 255, 255, 0.15)";
      } else {
        statusBar.style.backgroundColor = "#FFFFFF";
        statusBar.style.color = "#1F2937";
        statusBar.style.borderBottomColor = "#F3F4F6";
      }
    }

    // Hide/show project details sub-header bar
    if (metaBar) {
      if (screenType === "project-detail") {
        metaBar.style.display = "flex";
        const project = mockDb.projects.find(p => p.id === state.projectId) || mockDb.projects[0];
        metaBar.innerHTML = `
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:80px;">${project.location}</span>
          <span style="opacity:0.5;">·</span>
          <span>${t.started} ${formatDate(project.startDate)}</span>
          <span style="opacity:0.5;">·</span>
          <span>${project.projectType}</span>
        `;
      } else {
        metaBar.style.display = "none";
      }
    }

    // Configure Bottom Tab Footer bar
    if (footerBar) {
      const tabs = ["projects", "activity", "settings"];
      const tabFooterScreens = ["projects", "activity", "settings"];
      
      if (tabFooterScreens.includes(screenType)) {
        footerBar.style.display = "flex";
        
        // Highlight active button
        const footerBtns = footerBar.querySelectorAll(".sim-footer-btn");
        footerBtns.forEach((btn, idx) => {
          if (tabs[idx] === screenType) {
            btn.classList.add("active");
          } else {
            btn.classList.remove("active");
          }
        });
      } else {
        footerBar.style.display = "none";
      }
    }

    // Configure headers dynamically (Themes & Buttons matching Expo app layouts)
    const headerElement = screenElement.querySelector(".sim-app-header");
    if (headerElement) {
      if (screenType === "pin" || screenType === "pin-login" || screenType === "pin-setup") {
        headerElement.style.display = "none";
      } else {
        headerElement.style.display = "flex";
        
        if (screenType === "projects") {
          headerElement.className = "sim-app-header";
          headerElement.innerHTML = `
            <div class="sim-app-title">
              <div class="sim-app-title-dot"></div>
              <span>${t.appName}</span>
            </div>
            <div class="sim-header-actions">
              <span class="sim-lang-selector" style="cursor:pointer;">${currentLanguage.toUpperCase()}</span>
              <svg class="sim-settings-cog" style="cursor:pointer;" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2.5"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            </div>
          `;
          
          // Bind clicks (interactive simulation only)
          if (phoneStates[targetMockupId]) {
            headerElement.querySelector(".sim-settings-cog").addEventListener("click", () => navigateTo(targetMockupId, "settings"));
            headerElement.querySelector(".sim-lang-selector").addEventListener("click", toggleLanguage);
          }
        }
        else if (screenType === "project-detail") {
          headerElement.className = "sim-app-header orange";
          const project = mockDb.projects.find(p => p.id === state.projectId) || mockDb.projects[0];
          headerElement.innerHTML = `
            <div class="sim-back-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            </div>
            <div class="sim-app-title" style="flex:1; margin-left:6px; color:#FFFFFF;">
              <span>${project.name}</span>
            </div>
            <div class="sim-header-actions">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              <span class="sim-lang-selector" style="cursor:pointer;">${currentLanguage.toUpperCase()}</span>
            </div>
          `;
          
          if (phoneStates[targetMockupId]) {
            headerElement.querySelector(".sim-back-btn").addEventListener("click", () => goBack(targetMockupId));
            headerElement.querySelector(".sim-lang-selector").addEventListener("click", toggleLanguage);
          }
        }
        else if (screenType === "unit-details") {
          headerElement.className = "sim-app-header orange";
          const unit = mockDb.units.find(u => u.id === state.unitId) || mockDb.units[0];
          headerElement.innerHTML = `
            <div class="sim-back-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            </div>
            <div class="sim-app-title" style="flex:1; margin-left:6px; color:#FFFFFF;">
              <span>${t.flat} ${unit.title}</span>
            </div>
            <div class="sim-header-actions">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              <span class="sim-lang-selector" style="cursor:pointer;">${currentLanguage.toUpperCase()}</span>
            </div>
          `;
          
          if (phoneStates[targetMockupId]) {
            headerElement.querySelector(".sim-back-btn").addEventListener("click", () => goBack(targetMockupId));
            headerElement.querySelector(".sim-lang-selector").addEventListener("click", toggleLanguage);
          }
        }
        else {
          // Standard white header with orange back button (Settings, Activity, Info)
          headerElement.className = "sim-app-header";
          let screenTitle = t.settings;
          if (screenType === "activity") screenTitle = t.activityLog;
          if (screenType === "info") screenTitle = t.infoPage;
          
          headerElement.innerHTML = `
            <div class="sim-back-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            </div>
            <div class="sim-app-title" style="flex:1; margin-left:6px;">
              <span>${screenTitle}</span>
            </div>
            <div class="sim-header-actions">
              <span class="sim-lang-selector" style="cursor:pointer;">${currentLanguage.toUpperCase()}</span>
            </div>
          `;
          
          if (phoneStates[targetMockupId]) {
            headerElement.querySelector(".sim-back-btn").addEventListener("click", () => goBack(targetMockupId));
            headerElement.querySelector(".sim-lang-selector").addEventListener("click", toggleLanguage);
          }
        }
      }
    }

    // Render screen contents
    switch(screenType) {
      case "pin":
      case "pin-login":
        renderPinScreen(appContentArea, t, targetMockupId);
        break;
      case "pin-setup":
        renderPinSetupScreen(appContentArea, t, targetMockupId);
        break;
      case "projects":
        renderProjectsScreen(appContentArea, t, targetMockupId);
        break;
      case "project-detail":
        renderProjectDetailScreen(appContentArea, t, targetMockupId, state);
        break;
      case "unit-details":
        renderUnitDetailsScreen(appContentArea, t, targetMockupId, state);
        break;
      case "activity":
        renderActivityScreen(appContentArea, t, targetMockupId);
        break;
      case "settings":
        renderSettingsScreen(appContentArea, t, targetMockupId, state);
        break;
      case "info":
        renderInfoScreen(appContentArea, t, targetMockupId);
        break;
    }
  }

  // --- PIN Login Screen Renderer ---
  let enteredPin = "";
  function renderPinScreen(container, t, targetMockupId) {
    container.innerHTML = `
      <div class="sim-screen-pin">
        <div class="sim-pin-logo">B</div>
        <div class="sim-pin-title">${t.welcomeBack}</div>
        <div class="sim-pin-desc" id="${targetMockupId}-pin-desc">${t.enterPinToContinue}</div>
        
        <div class="sim-pin-dots">
          <div class="sim-pin-dot" id="${targetMockupId}-dot-1"></div>
          <div class="sim-pin-dot" id="${targetMockupId}-dot-2"></div>
          <div class="sim-pin-dot" id="${targetMockupId}-dot-3"></div>
          <div class="sim-pin-dot" id="${targetMockupId}-dot-4"></div>
        </div>

        <div class="sim-keyboard-grid">
          <div class="sim-key key-num" data-num="1">1</div>
          <div class="sim-key key-num" data-num="2">2</div>
          <div class="sim-key key-num" data-num="3">3</div>
          <div class="sim-key key-num" data-num="4">4</div>
          <div class="sim-key key-num" data-num="5">5</div>
          <div class="sim-key key-num" data-num="6">6</div>
          <div class="sim-key key-num" data-num="7">7</div>
          <div class="sim-key key-num" data-num="8">8</div>
          <div class="sim-key key-num" data-num="9">9</div>
          <div class="sim-key key-back">⌫</div>
          <div class="sim-key key-num" data-num="0">0</div>
          <div class="sim-key key-unlock" style="font-size: 11px; font-weight:700; color:var(--primary);">KEY</div>
        </div>
      </div>
    `;

    // Keyboard action hooks (Only for active mockups)
    if (!phoneStates[targetMockupId]) return;

    const keys = container.querySelectorAll(".sim-key");
    keys.forEach(key => {
      key.addEventListener("click", () => {
        if (key.classList.contains("key-num")) {
          const num = key.getAttribute("data-num");
          if (enteredPin.length < 4) {
            enteredPin += num;
            updatePinDots(enteredPin.length, targetMockupId);
          }

          if (enteredPin.length === 4) {
            setTimeout(() => {
              enteredPin = "";
              updatePinDots(0, targetMockupId);
              navigateTo(targetMockupId, "projects");
            }, 200);
          }
        } else if (key.classList.contains("key-back")) {
          if (enteredPin.length > 0) {
            enteredPin = enteredPin.slice(0, -1);
            updatePinDots(enteredPin.length, targetMockupId);
          }
        } else if (key.classList.contains("key-unlock")) {
          enteredPin = "";
          updatePinDots(0, targetMockupId);
          navigateTo(targetMockupId, "projects");
        }
      });
    });
  }

  function updatePinDots(length, targetMockupId) {
    for (let i = 1; i <= 4; i++) {
      const dot = document.getElementById(`${targetMockupId}-dot-${i}`);
      if (dot) {
        if (i <= length) {
          dot.classList.add("filled");
        } else {
          dot.classList.remove("filled");
        }
      }
    }
  }

  // --- PIN Setup Screen Renderer ---
  function renderPinSetupScreen(container, t, targetMockupId) {
    container.innerHTML = `
      <div class="sim-screen-pin">
        <div class="sim-pin-logo" style="background-color: var(--secondary); color: var(--primary);">B</div>
        <div class="sim-pin-title">${t.createPin}</div>
        <div class="sim-pin-desc">${t.setPinDesc}</div>
        
        <div class="sim-pin-dots">
          <div class="sim-pin-dot"></div>
          <div class="sim-pin-dot"></div>
          <div class="sim-pin-dot"></div>
          <div class="sim-pin-dot"></div>
        </div>

        <div class="sim-keyboard-grid">
          <div class="sim-key">1</div>
          <div class="sim-key">2</div>
          <div class="sim-key">3</div>
          <div class="sim-key">4</div>
          <div class="sim-key">5</div>
          <div class="sim-key">6</div>
          <div class="sim-key">7</div>
          <div class="sim-key">8</div>
          <div class="sim-key">9</div>
          <div class="sim-key">⌫</div>
          <div class="sim-key">0</div>
          <div class="sim-key key-unlock" style="font-size: 11px; font-weight:700; color:var(--primary);">BYPASS</div>
        </div>
      </div>
    `;

    if (phoneStates[targetMockupId]) {
      container.querySelector(".key-unlock").addEventListener("click", () => navigateTo(targetMockupId, "projects"));
    }
  }

  // --- Projects list Screen Renderer ---
  function renderProjectsScreen(container, t, targetMockupId) {
    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; flex-shrink:0;">
        <span style="font-size:10px; font-weight:800; color:#4B5563; text-transform:uppercase;">${t.projects} (${mockDb.projects.length})</span>
        <span class="sim-add-row-btn" style="padding: 4px 8px; border-radius: 20px; font-size: 9px; cursor:default;">+ ${t.newProject}</span>
      </div>
      <div class="sim-projects-list" style="display:flex; flex-direction:column; gap:10px; overflow-y:auto; flex:1;"></div>
    `;

    const listContainer = container.querySelector(".sim-projects-list");

    mockDb.projects.forEach(project => {
      const card = document.createElement("div");
      card.className = "sim-project-card";
      card.style.cursor = phoneStates[targetMockupId] ? "pointer" : "default";
      
      const soldPct = Math.round((project.soldCount / project.numUnits) * 100);
      const balanceDue = project.total - project.rec;

      card.innerHTML = `
        <div class="sim-project-header">
          <div>
            <div class="sim-project-name">${project.name}</div>
            <div style="font-size:9px; color:#9CA3AF; display:flex; align-items:center; gap:2px; margin-top:2px;">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <span>${project.location}</span>
            </div>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </div>
        <div class="sim-project-info" style="border:none; margin:0; padding:0;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="sim-project-badge" style="background-color: var(--primary-light); color: var(--primary); font-size:9px;">${project.soldCount} / ${project.numUnits} ${t.soldLabel}</span>
            <span class="sim-project-badge" style="background-color: #F3F4F6; color: #6B7280; font-size:9px;">${project.numUnits} ${t.units}</span>
            ${project.rec > 0 ? `<span class="sim-project-badge" style="background-color:#E8F5E9; color:#2E7D32; font-size:9px;">₹${(project.rec / 10000000).toFixed(2)} Cr</span>` : ''}
          </div>
        </div>
      `;

      if (phoneStates[targetMockupId]) {
        card.addEventListener("click", () => navigateTo(targetMockupId, "project-detail", { projectId: project.id, tab: "units" }));
      }
      listContainer.appendChild(card);
    });
  }

  // --- Project Details Screen Renderer ---
  function renderProjectDetailScreen(container, t, targetMockupId, state) {
    container.style.backgroundColor = "var(--primary)"; // orange wrapper matches layout.tsx
    
    const project = mockDb.projects.find(p => p.id === state.projectId) || mockDb.projects[0];
    const totalReceivable = mockDb.units.filter(u => u.projectId === project.id).reduce((s, u) => s + u.price, 0);
    const received = project.rec;
    const due = totalReceivable - received;
    const expenses = mockDb.expenses.filter(e => e.projectId === project.id);
    const expenseTotal = expenses.reduce((s, e) => s + e.amount, 0);
    const investors = mockDb.investors.filter(i => i.projectId === project.id);
    const investmentTotal = investors.reduce((s, i) => s + i.amount, 0);

    // Summary swipe carousel
    const summaryHtml = `
      <div class="sim-summary-scroll">
        <div class="sim-summary-item">
          <span class="sim-summary-lbl">${t.totalAmt}</span>
          <span class="sim-summary-val" style="color:#D8B4FE;">₹${(totalReceivable/100000).toFixed(1)} L</span>
        </div>
        <div class="sim-summary-item">
          <span class="sim-summary-lbl">${t.received}</span>
          <span class="sim-summary-val" style="color:#4ADE80;">₹${(received/100000).toFixed(1)} L</span>
        </div>
        <div class="sim-summary-item">
          <span class="sim-summary-lbl">${t.balanceDue}</span>
          <span class="sim-summary-val" style="color:#FCA5A5;">₹${(due/100000).toFixed(1)} L</span>
        </div>
        <div class="sim-summary-item">
          <span class="sim-summary-lbl">${t.totalExpense}</span>
          <span class="sim-summary-val" style="color:#FDBA74;">₹${(expenseTotal/100000).toFixed(1)} L</span>
        </div>
        <div class="sim-summary-item">
          <span class="sim-summary-lbl">${t.investment}</span>
          <span class="sim-summary-val" style="color:#93C5FD;">₹${(investmentTotal/100000).toFixed(1)} L</span>
        </div>
      </div>
    `;

    // Segmented tab row
    const tabsHtml = `
      <div class="sim-tab-row">
        <div class="sim-tab-btn-pill ${state.tab === 'units' ? 'active' : ''}" data-tab="units">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
          <span>${t.units}</span>
        </div>
        <div class="sim-tab-btn-pill ${state.tab === 'expenses' ? 'active' : ''}" data-tab="expenses">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
          <span>${t.expenses}</span>
        </div>
        <div class="sim-tab-btn-pill ${state.tab === 'investors' ? 'active' : ''}" data-tab="investors">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          <span>${t.investors}</span>
        </div>
      </div>
    `;

    container.innerHTML = `
      ${summaryHtml}
      ${tabsHtml}
      <div class="sim-detail-tab-content" style="background-color:#F9FAFB; border-radius:12px; padding:10px; display:flex; flex-direction:column; gap:10px; margin:0 -12px -12px; flex:1; overflow-y:auto;"></div>
    `;

    const tabContent = container.querySelector(".sim-detail-tab-content");

    // Bind tab clicks (interactive simulation only)
    if (phoneStates[targetMockupId]) {
      container.querySelectorAll(".sim-tab-btn-pill").forEach(pill => {
        pill.addEventListener("click", () => {
          state.tab = pill.getAttribute("data-tab");
          renderScreen(targetMockupId, "project-detail");
        });
      });
    }

    // Render tab components
    if (state.tab === "units") {
      const projUnits = mockDb.units.filter(u => u.projectId === project.id);
      tabContent.innerHTML = `
        <span class="sim-add-row-btn">+ ${t.addUnit}</span>
        <div class="sim-search-bar">🔍 ${t.searchByUnitRef}</div>
        <div class="sim-filter-chips">
          <div class="sim-filter-chip active">All (${projUnits.length})</div>
          <div class="sim-filter-chip">Unsold (${projUnits.filter(u=>u.status==='unsold').length})</div>
          <div class="sim-filter-chip">Sold (${projUnits.filter(u=>u.status==='sold').length})</div>
        </div>
        <div class="sim-items-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      `;

      const itemsList = tabContent.querySelector(".sim-items-list");
      projUnits.forEach(unit => {
        const item = document.createElement("div");
        item.className = "sim-list-item";
        item.style.cursor = phoneStates[targetMockupId] ? "pointer" : "default";
        
        const isSold = unit.status === "sold";
        const statusText = isSold ? t.sold : t.unsold;
        const statusClass = isSold ? "sim-badge-sold" : "sim-badge-unsold";
        const subText = isSold ? unit.customerName : "—";

        item.innerHTML = `
          <div class="sim-list-left">
            <div style="display:flex; align-items:center; gap:6px;">
              <span class="sim-item-title">${unit.title} (${t[unit.type] || unit.type})</span>
              <span class="${statusClass}" style="font-size:7px; padding:1px 3px;">${statusText}</span>
            </div>
            <span class="sim-item-subtitle">${subText}</span>
          </div>
          <div class="sim-list-right" style="flex-direction:row; align-items:center; gap:4px;">
            <span class="sim-item-amount">₹${(unit.price/100000).toFixed(1)} L</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </div>
        `;

        if (phoneStates[targetMockupId]) {
          item.addEventListener("click", () => navigateTo(targetMockupId, "unit-details", { unitId: unit.id }));
        }
        itemsList.appendChild(item);
      });
    }
    else if (state.tab === "expenses") {
      tabContent.innerHTML = `
        <span class="sim-add-row-btn">+ ${t.addExpense}</span>
        <div class="sim-search-bar">🔍 ${t.searchByExpense}</div>
        <div class="sim-items-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      `;

      const itemsList = tabContent.querySelector(".sim-items-list");
      expenses.forEach(exp => {
        const item = document.createElement("div");
        item.className = "sim-list-item";
        item.innerHTML = `
          <div class="sim-list-left">
            <span class="sim-item-title">${exp.title}</span>
            <span class="sim-item-subtitle">${t[exp.category] || exp.category} · ${exp.date}</span>
          </div>
          <div class="sim-list-right">
            <span class="sim-item-amount" style="color:#EF4444;">-₹${exp.amount.toLocaleString("en-IN")}</span>
            ${exp.hasBill ? '<span style="font-size:7px; color:var(--success); border:1px solid var(--success); padding:0px 3px; border-radius:3px; font-weight:700;">BILL</span>' : ''}
          </div>
        `;
        itemsList.appendChild(item);
      });
    }
    else if (state.tab === "investors") {
      tabContent.innerHTML = `
        <span class="sim-add-row-btn">+ ${t.addInvestor}</span>
        <div class="sim-items-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      `;

      const itemsList = tabContent.querySelector(".sim-items-list");
      investors.forEach(inv => {
        const item = document.createElement("div");
        item.className = "sim-list-item";
        item.innerHTML = `
          <div class="sim-list-left">
            <span class="sim-item-title">${inv.name}</span>
            <span class="sim-item-subtitle">${inv.date} · ${inv.note}</span>
          </div>
          <div class="sim-list-right">
            <span class="sim-item-amount">₹${inv.amount.toLocaleString("en-IN")}</span>
            <span style="font-size:8px; color:#4B5563; font-weight:600;">${inv.pct} ${t.share}</span>
          </div>
        `;
        itemsList.appendChild(item);
      });
    }
  }

  // --- Unit Details Screen Renderer ---
  function renderUnitDetailsScreen(container, t, targetMockupId, state) {
    container.style.backgroundColor = "var(--primary)"; // orange background matches layout.tsx
    
    const unit = mockDb.units.find(u => u.id === state.unitId) || mockDb.units[0];
    const project = mockDb.projects.find(p => p.id === unit.projectId) || mockDb.projects[0];
    const payments = mockDb.payments.filter(p => p.unitId === unit.id);
    const received = payments.reduce((s, p) => s + p.amount, 0);
    const due = unit.price - received;
    const progress = unit.price > 0 ? Math.min(received / unit.price, 1) : 0;
    const isSold = unit.status === "sold";

    // Subtitle project name
    const projLabel = `<span style="font-size:10px; color:rgba(255, 255, 255, 0.7); font-weight:600; flex-shrink:0; display:block; padding:0 4px; margin-top:-6px;">${project.name}</span>`;

    // Customer info card
    let customerCardHtml = "";
    if (isSold) {
      customerCardHtml = `
        <div class="sim-cust-card">
          <div class="sim-cust-row">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            <span style="font-weight:700;">${unit.customerName}</span>
          </div>
          <div class="sim-cust-row">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            <span class="sim-cust-phone">${unit.customerNumber}</span>
          </div>
          <div class="sim-cust-row">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            <span>Ref: ${unit.customerRef}</span>
          </div>
        </div>
      `;
    }

    // Progress Bar
    const progressBarHtml = `
      <div class="sim-progress-wrap">
        <div class="sim-progress-bar">
          <div class="sim-progress-fill" style="width:${Math.round(progress*100)}%; background-color:${isSold ? '#4ADE80' : '#F59E0B'}"></div>
        </div>
        <div class="sim-progress-labels">
          <span>${Math.round(progress*100)}% ${t.received}</span>
          ${isSold ? `<span class="sim-sold-badge">${t.sold}</span>` : ''}
        </div>
      </div>
    `;

    // Stats Row Price / Received / Due
    const statsHtml = `
      <div class="sim-unit-stats">
        <div class="sim-unit-stat-col">
          <span class="sim-unit-stat-lbl">${t.price}</span>
          <span class="sim-unit-stat-val">₹${(unit.price/100000).toFixed(1)} L</span>
        </div>
        <div class="sim-unit-stat-divider"></div>
        <div class="sim-unit-stat-col">
          <span class="sim-unit-stat-lbl">${t.received}</span>
          <span class="sim-unit-stat-val" style="color:#4ADE80;">₹${(received/100000).toFixed(1)} L</span>
        </div>
        <div class="sim-unit-stat-divider"></div>
        <div class="sim-unit-stat-col">
          <span class="sim-unit-stat-lbl">${t.due}</span>
          <span class="sim-unit-stat-val" style="color:${due > 0 ? '#FCA5A5' : '#4ADE80'};">₹${(due/100000).toFixed(1)} L</span>
        </div>
      </div>
    `;

    // Payments history
    let paymentsListHtml = "";
    if (payments.length === 0) {
      paymentsListHtml = `<div style="text-align:center; padding:20px; font-size:10px; color:#9CA3AF;">${t.noPaymentsYet}</div>`;
    } else {
      payments.forEach(pay => {
        paymentsListHtml += `
          <div class="sim-list-item" style="padding: 8px 10px;">
            <div class="sim-list-left" style="gap:2px;">
              <span class="sim-item-title" style="font-size:10px;">₹${pay.amount.toLocaleString("en-IN")}</span>
              <span class="sim-item-subtitle" style="font-size:8px;">${formatDate(pay.date)} · ${pay.method} ${pay.note ? '· ' + pay.note : ''}</span>
            </div>
            <div class="sim-list-right" style="flex-direction:row; align-items:center; gap:6px;">
              ${pay.hasReceipt ? '<span style="font-size:6px; color:#2563EB; border:1px solid #2563EB; padding:1px 2px; border-radius:3px; font-weight:700;">PROVE</span>' : ''}
              <div class="sim-pay-actions">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </div>
            </div>
          </div>
        `;
      });
    }

    container.innerHTML = `
      ${projLabel}
      ${customerCardHtml}
      ${progressBarHtml}
      ${statsHtml}
      <div style="background-color:#F9FAFB; border-radius:12px; padding:10px; display:flex; flex-direction:column; gap:8px; margin:4px -12px -12px; flex:1; overflow-y:auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">
          <span style="font-size:10px; font-weight:700; color:#374151;">${t.paymentHistory}</span>
          <span class="sim-add-row-btn" style="padding:3px 6px; font-size:8px; border-radius:20px; background-color:#16A34A;">+ ${t.recordPayment}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${paymentsListHtml}
        </div>
      </div>
    `;
  }

  // --- Settings Screen Renderer ---
  function renderSettingsScreen(container, t, targetMockupId, state) {
    let langGroupHtml = "";
    if (state.langExpanded) {
      langGroupHtml = `
        <div style="background-color:#F9FAFB; border-top:1px solid #F3F4F6;">
          <div class="sim-lang-option ${currentLanguage === 'en' ? 'selected' : ''}" data-lang="en">
            <span>English</span>
            ${currentLanguage === 'en' ? '✓' : ''}
          </div>
          <div class="sim-lang-option ${currentLanguage === 'hi' ? 'selected' : ''}" data-lang="hi">
            <span>हिंदी</span>
            ${currentLanguage === 'hi' ? '✓' : ''}
          </div>
          <div class="sim-lang-option ${currentLanguage === 'gu' ? 'selected' : ''}" data-lang="gu">
            <span>ગુજરાતી</span>
            ${currentLanguage === 'gu' ? '✓' : ''}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="sim-settings-group">
        <div class="sim-settings-group-title">${t.licenseSection}</div>
        <div class="sim-settings-row">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="color:#16A34A;">🛡️</span>
            <span style="font-weight:600; color:#16A34A;">Activated (Pro)</span>
          </div>
        </div>
        <div class="sim-settings-row" style="padding: 6px 12px; font-size: 9px; color:#6B7280; display:flex; flex-direction:column; align-items:flex-start; gap:2px;">
          <span>Key: BD-PRO-99046-XXXX</span>
          <span>Phone: +91 99046 XXXXX</span>
        </div>
      </div>

      <div class="sim-settings-group">
        <div class="sim-settings-group-title">${t.securitySection}</div>
        <div class="sim-settings-row">
          <span>${t.changePin}</span>
          <span class="sim-settings-chevron">›</span>
        </div>
        <div class="sim-settings-row danger" id="${targetMockupId}-btn-lock">
          <span>${t.lockApp}</span>
          <span style="font-size:10px; font-weight:700;">LOCK</span>
        </div>
      </div>

      <div class="sim-settings-group">
        <div class="sim-settings-group-title">${t.dataSection}</div>
        <div class="sim-settings-row">
          <span>${t.exportDatabase}</span>
          <span>💾</span>
        </div>
        <div class="sim-settings-row">
          <span>${t.importDatabase}</span>
          <span>📥</span>
        </div>
        <div class="sim-settings-row">
          <span>${t.importProject}</span>
          <span>📂</span>
        </div>
        <div class="sim-settings-row" id="${targetMockupId}-btn-actlog">
          <span>${t.activityLog}</span>
          <span class="sim-settings-chevron">›</span>
        </div>
      </div>

      <div class="sim-settings-group">
        <div class="sim-settings-group-title">${t.languageSection}</div>
        <div class="sim-settings-row" id="${targetMockupId}-btn-langexpand">
          <span>${currentLanguage === 'en' ? t.english : currentLanguage === 'hi' ? t.hindi : t.gujarati}</span>
          <span class="sim-settings-chevron" style="transform:${state.langExpanded ? 'rotate(90deg)' : 'none'}; transition: transform 0.2s;">›</span>
        </div>
        ${langGroupHtml}
      </div>

      <div class="sim-settings-group">
        <div class="sim-settings-group-title">${t.appInfoSection}</div>
        <div class="sim-settings-row" id="${targetMockupId}-btn-info">
          <span>${t.infoPage}</span>
          <span class="sim-settings-chevron">›</span>
        </div>
        <div class="sim-settings-row">
          <span>${t.versionLabel}</span>
          <span style="color:#6B7280;">1.0.0</span>
        </div>
        <div class="sim-settings-row">
          <span>${t.storageLabel}</span>
          <span style="color:#6B7280;">${t.localOnly}</span>
        </div>
      </div>
    `;

    // Bind event hooks (interactive simulation only)
    if (phoneStates[targetMockupId]) {
      container.querySelector(`#${targetMockupId}-btn-lock`).addEventListener("click", () => navigateTo(targetMockupId, "pin-login"));
      container.querySelector(`#${targetMockupId}-btn-actlog`).addEventListener("click", () => navigateTo(targetMockupId, "activity"));
      container.querySelector(`#${targetMockupId}-btn-info`).addEventListener("click", () => navigateTo(targetMockupId, "info"));
      
      container.querySelector(`#${targetMockupId}-btn-langexpand`).addEventListener("click", () => {
        state.langExpanded = !state.langExpanded;
        renderScreen(targetMockupId, "settings");
      });

      if (state.langExpanded) {
        container.querySelectorAll(".sim-lang-option").forEach(opt => {
          opt.addEventListener("click", () => {
            const newLang = opt.getAttribute("data-lang");
            currentLanguage = newLang;
            state.langExpanded = false;
            
            // Re-render everything globally
            document.querySelectorAll(".sim-lang-selector, .gal-lang-badge").forEach(badge => {
              badge.classList.add("highlight-pulse");
              setTimeout(() => badge.classList.remove("highlight-pulse"), 1000);
            });
            
            renderScreen("hero-phone", phoneStates["hero-phone"].currentScreen);
            renderScreen("showcase-phone", phoneStates["showcase-phone"].currentScreen);
            renderAllGalleryScreens();
          });
        });
      }
    }
  }

  // --- Activity Log Screen Renderer ---
  function renderActivityScreen(container, t, targetMockupId) {
    container.innerHTML = `
      <div style="font-size:10px; font-weight:800; color:#4B5563; text-transform:uppercase; margin-bottom:4px; flex-shrink:0;">${t.activityLog}</div>
      <div class="sim-activity-list" style="display:flex; flex-direction:column; gap:8px; overflow-y:auto; flex:1;"></div>
    `;

    const list = container.querySelector(".sim-activity-list");
    mockDb.activities.forEach(act => {
      const item = document.createElement("div");
      item.className = "sim-list-item";
      item.style.padding = "8px 10px";
      item.innerHTML = `
        <div class="sim-list-left" style="gap:2px;">
          <div style="font-size:9.5px; color:#1F2937; line-height:1.3;">
            <span style="color:${act.action === 'added' ? '#16A34A' : '#D97706'}; font-weight:700; text-transform:capitalize;">${t[act.action] || act.action}</span>
            ${act.item}
          </div>
          <span class="sim-item-subtitle" style="font-size:7.5px;">${act.time}</span>
        </div>
      `;
      list.appendChild(item);
    });
  }

  // --- App Info/Privacy Screen Renderer ---
  function renderInfoScreen(container, t, targetMockupId) {
    container.innerHTML = `
      <div class="sim-info-card">
        <div class="sim-info-icon-wrap" style="background-color:#EFF6FF;">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path></svg>
        </div>
        <div class="sim-info-body">
          <span class="sim-info-title">${t.infoPrivacyTitle}</span>
          <span class="sim-info-desc">${t.infoPrivacyDesc}</span>
        </div>
      </div>

      <div class="sim-info-card">
        <div class="sim-info-icon-wrap" style="background-color:#EFFDF5;">
          <svg viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
        </div>
        <div class="sim-info-body">
          <span class="sim-info-title">${t.infoServerTitle}</span>
          <span class="sim-info-desc">${t.infoServerDesc}</span>
        </div>
      </div>

      <div class="sim-info-card">
        <div class="sim-info-icon-wrap" style="background-color:#FEF9EE;">
          <svg viewBox="0 0 24 24" fill="none" stroke="#C9A84C" stroke-width="2.5"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>
        </div>
        <div class="sim-info-body">
          <span class="sim-info-title">${t.infoLicenseTitle}</span>
          <span class="sim-info-desc">${t.infoLicenseDesc}</span>
          <span class="sim-info-contact-btn">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            <span>${t.contactNumber}</span>
          </span>
        </div>
      </div>
    `;
  }


  /* ==========================================
     6. INITIALIZATION & EVENTS FOR PHONES
     ========================================== */
  function renderAllGalleryScreens() {
    renderScreen("gal-phone-pin-login", "pin-login");
    renderScreen("gal-phone-pin-setup", "pin-setup");
    renderScreen("gal-phone-home", "projects");
    renderScreen("gal-phone-proj-units", "project-detail", { projectId: 1, tab: "units" });
    renderScreen("gal-phone-proj-expenses", "project-detail", { projectId: 1, tab: "expenses" });
    renderScreen("gal-phone-proj-investors", "project-detail", { projectId: 1, tab: "investors" });
    renderScreen("gal-phone-unit-details", "unit-details", { unitId: 1 });
    renderScreen("gal-phone-activity-log", "activity");
    renderScreen("gal-phone-settings", "settings");
    renderScreen("gal-phone-info", "info");
  }

  // Toggle Language Handler
  function toggleLanguage() {
    currentLanguage = currentLanguage === "en" ? "hi" : currentLanguage === "hi" ? "gu" : "en";
    
    // Animate badge flash
    document.querySelectorAll(".sim-lang-selector, .gal-lang-badge").forEach(badge => {
      badge.classList.add("highlight-pulse");
      setTimeout(() => badge.classList.remove("highlight-pulse"), 1000);
    });

    // Re-render everything
    renderScreen("hero-phone", phoneStates["hero-phone"].currentScreen);
    renderScreen("showcase-phone", phoneStates["showcase-phone"].currentScreen);
    renderAllGalleryScreens();
  }

  // Initialize interactive preview phones
  renderScreen("hero-phone", "projects");
  renderScreen("showcase-phone", "pin");
  renderAllGalleryScreens();


  /* ==========================================
     7. INTERACTIVE TAB NAVIGATION (SHOWCASE CONTROLS)
     ========================================== */
  const showcaseTabs = document.querySelectorAll(".showcase-tab");
  
  showcaseTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      showcaseTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      
      const targetScreen = tab.getAttribute("data-screen");
      
      // Clean history for simple tab navigation
      const state = phoneStates["showcase-phone"];
      state.history = [];

      if (targetScreen === "projects" || targetScreen === "pin") {
        navigateTo("showcase-phone", targetScreen);
      } else {
        // Direct jump to a specific tab of project details (Units, Expenses, Investors)
        navigateTo("showcase-phone", "project-detail", { projectId: 1, tab: targetScreen });
      }
    });
  });

  // Showcase Simulator Bottom Footer Tab Clicks
  const showcaseHomeTab = document.getElementById("showcase-footer-tab-home");
  const showcaseActivityTab = document.getElementById("showcase-footer-tab-activity");
  const showcaseSettingsTab = document.getElementById("showcase-footer-tab-settings");

  showcaseHomeTab.addEventListener("click", () => resetToTab("showcase-phone", "projects"));
  showcaseActivityTab.addEventListener("click", () => resetToTab("showcase-phone", "activity"));
  showcaseSettingsTab.addEventListener("click", () => resetToTab("showcase-phone", "settings"));


  /* ==========================================
     8. HERO SIMULATOR BOTTOM FOOTER TAB CLICKS
     ========================================== */
  const heroHomeTab = document.getElementById("sim-footer-tab-home");
  const heroActivityTab = document.getElementById("sim-footer-tab-activity");
  const heroSettingsTab = document.getElementById("sim-footer-tab-settings");

  if (heroHomeTab) heroHomeTab.addEventListener("click", () => resetToTab("hero-phone", "projects"));
  if (heroActivityTab) heroActivityTab.addEventListener("click", () => resetToTab("hero-phone", "activity"));
  if (heroSettingsTab) heroSettingsTab.addEventListener("click", () => resetToTab("hero-phone", "settings"));


  /* ==========================================
     9. SCROLL INTERSECTION OBSERVER ANIMATIONS
     ========================================== */
  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.15
  };

  const scrollObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        observer.unobserve(entry.target); // Animates once
      }
    });
  }, observerOptions);

  // Apply animations to elements
  const animatedElements = document.querySelectorAll(".feature-card, .showcase-tab, .price-card, .privacy-item, .contact-widget");
  animatedElements.forEach(el => {
    el.style.opacity = "0";
    el.style.transform = "translateY(30px)";
    el.style.transition = "opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)";
    scrollObserver.observe(el);
  });

});
