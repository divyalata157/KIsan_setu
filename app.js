const API = "/api";

let crops = [];
let mandis = [];
let allAlerts = [];
let allSchemes = [];
let currentLang = "hi";
let isMobileVerified = false;
let adminToken = "";
let lastTrackedBooking = null;
let currentAlertFilter = "all";
let currentSchemeFilter = "all";

const STAGES = [
    { key: "Booking Confirmed", icon: "🎫", hi: "बुकिंग कन्फर्म", rj: "टोकन पक्को", en: "Booking Confirmed" },
    { key: "Vehicle Arrived", icon: "🚜", hi: "वाहन मंडी पहुंचा", rj: "गाड़ी मंडी पूगी", en: "Vehicle Arrived" },
    { key: "Crop Weighment", icon: "⚖️", hi: "फसल तुलाई", rj: "तोल-कांटो", en: "Crop Weighment" },
    { key: "Quality Check", icon: "🔬", hi: "क्वालिटी जांच", rj: "गुणवत्ता जांच", en: "Quality Check" },
    { key: "Procurement Completed", icon: "📦", hi: "खरीद पूर्ण", rj: "खरीद पूरी", en: "Procurement Completed" },
    { key: "Payment Processed", icon: "💳", hi: "DBT भुगतान पूर्ण", rj: "पइसा खाता में", en: "Payment Processed" }
];

const I18N = {
    hi: {
        brand_sub: "स्मार्ट मंडी प्रोक्योरमेंट और डायरेक्ट DBT पोर्टल",
        voice_btn: "सुनें",
        system_online: "ऑनलाइन",
        hero_kicker: "🚀 डिजिटल मंडी क्रांति • e-NAM & MSP Ready",
        hero_title: "सीधी मंडी बुकिंग, पारदर्शी तुलाई और 48 घंटे में DBT भुगतान",
        hero_desc: "बिना लंबी कतार के मंडी स्लॉट बुक करें, लाइव क्वालिटी व तौल रसीद डाउनलोड करें और सरकारी योजनाओं का लाभ पाएं।",
        cta_book: "अभी स्लॉट बुक करें",
        cta_track: "टोकन ट्रैक करें",
        cta_farmer: "मेरा डैशबोर्ड",
        hm_mandis: "सक्रिय मंडियां",
        hm_farmers: "पंजीकृत किसान",
        hm_dbt: "कुल DBT भुगतान",
        hm_payout: "DBT स्पीड",
        nav_farmer: "किसान डैशबोर्ड",
        nav_booking: "स्लॉट बुकिंग",
        nav_tracking: "लाइव ट्रैकिंग व रसीद",
        nav_alerts: "मौसम व अलर्ट",
        nav_schemes: "सरकारी योजनाएं",
        nav_calc: "MSP कैलकुलेटर",
        nav_admin: "मंडी एडमिन",
        fd_title: "👨‍🌾 किसान पर्सनल डैशबोर्ड",
        fd_sub: "अपना मोबाइल नंबर डालकर अपनी सभी बुकिंग, पेंडिंग टोकन और DBT पेमेंट हिस्ट्री देखें।",
        demo_farmer_lbl: "डेमो किसान:",
        fd_load_btn: "डैशबोर्ड खोलें",
        fd_total_bookings: "कुल बुकिंग",
        fd_pending_tokens: "पेंडिंग टोकन",
        fd_completed: "पूर्ण खरीद",
        fd_total_paid: "प्राप्त DBT राशि",
        fd_active_tokens_title: "🎫 मेरे टोकन और स्लॉट्स",
        fd_payment_history_title: "💰 DBT पेमेंट हिस्ट्री",
        bk_title: "📅 एडवांस मंडी स्लॉट बुकिंग",
        bk_sub: "मंडी-वार लाइव स्लॉट देखें, डेली लिमिट चेक करें और PDF टोकन डाउनलोड करें।",
        bk_gps_btn: "नज़दीकी मंडी खोजें (GPS)",
        lbl_name: "किसान का नाम *",
        lbl_mobile: "मोबाइल नंबर *",
        lbl_kisan_id: "किसान ID / जन आधार (Optional)",
        lbl_mandi: "खरीद मंडी चुनें *",
        lbl_crop: "फसल (Crop) *",
        lbl_qty: "अनुमानित मात्रा (Quintals) *",
        lbl_village: "गांव / तहसील *",
        lbl_vtype: "वाहन प्रकार *",
        lbl_vnum: "वाहन नंबर *",
        lbl_date: "स्लॉट तारीख *",
        lbl_bank: "आधार बैंक खाते के अंतिम 4 अंक *",
        bk_slots_title: "🕒 मंडी-वार उपलब्ध टाइम स्लॉट्स और डेली बुकिंग लिमिट",
        bk_est_msp: "अनुमानित MSP भुगतान",
        bk_submit: "स्लॉट कन्फर्म करें व टोकन पाएं",
        tr_title: "🚚 लाइव प्रोक्योरमेंट ट्रैकिंग व क्वालिटी रसीद",
        tr_sub: "6-स्टेज लाइव स्टेटस, तुलाई रसीद, क्वालिटी रिपोर्ट और प्रोक्योरमेंट रसीद (PDF) देखें।",
        sample_tokens_lbl: "डेमो टोकन:",
        tr_search_btn: "ट्रैक करें",
        al_title: "🌤️ मौसम अपडेट और मंडी अलर्ट्स",
        al_sub: "राजस्थान की मंडियों का मौसम, मंडी शेड्यूल सूचना, स्लॉट रिमाइंडर और पेमेंट अलर्ट्स।",
        al_all: "सभी",
        al_weather: "मौसम",
        al_schedule: "मंडी शेड्यूल",
        al_reminder: "स्लॉट रिमाइंडर",
        al_payment: "पेमेंट अलर्ट",
        al_weather_heading: "☀️ मंडी-वार मौसम व फसल सलाह",
        al_feed_heading: "📢 लाइव नोटिफिकेशन व अलर्ट फीड",
        sc_title: "🏛️ किसान सरकारी योजनाएं व MSP जानकारी",
        sc_sub: "PM-KISAN, न्यूनतम समर्थन मूल्य (MSP), e-NAM और राजस्थान कृषि योजनाओं की पूरी जानकारी।",
        sc_msp_table: "🌾 वर्तमान MSP दरें (Rabi & Kharif)",
        calc_title: "🧮 MSP व मंडी भाव कैलकुलेटर",
        calc_sub: "सरकारी MSP और खुले बाजार भाव की तुलना करके अपनी उपज की सही कीमत जानें।",
        calc_msp_val: "अनुमानित MSP मूल्य",
        calc_mkt_val: "खुला मंडी भाव अनुमान",
        calc_benefit: "MSP पर अतिरिक्त लाभ",
        ad_title: "🛡️ मंडी एडमिन व प्रोक्योरमेंट कंट्रोल",
        ad_sub: "पंजीकृत किसान, आज की बुकिंग, फसल-वार खरीद, उपलब्ध स्लॉट्स और पेंडिंग पेमेंट मैनेज करें।",
        ad_pin_prompt: "मंडी ऑपरेटर पैनल अनलॉक करने के लिए Admin PIN डालें (Demo PIN: 1234):",
        ad_reg_farmers: "पंजीकृत किसान",
        ad_today_bk: "आज की बुकिंग",
        ad_avail_slots: "उपलब्ध स्लॉट्स (आज)",
        ad_pend_pay: "पेंडिंग पेमेंट",
        ad_disbursed: "कुल DBT भुगतान",
        ad_crop_proc: "🌾 फसल-वार प्रोक्योरमेंट (Crop-wise)",
        ad_mandi_slots: "🏛️ मंडी-वार उपलब्ध स्लॉट्स (आज)",
        ad_queue_title: "🚚 लाइव मंडी कतार, क्वालिटी व पेमेंट एक्शन",
        ad_broadcast_title: "📢 नया मंडी शेड्यूल / मौसम अलर्ट भेजें",
        footer_desc: "किसानों को पारदर्शी मंडी बुकिंग, डिजिटल तुलाई और त्वरित MSP भुगतान से जोड़ने की पहल।",
        mod_confirmed: "स्लॉट कन्फर्म हो गया!",
        mod_sub: "आपका डिजिटल मंडी टोकन तैयार है। मंडी गेट पर यह QR कोड दिखाएं।"
    },
    rj: {
        brand_sub: "म्हारो राजस्थान डिजिटल मंडी अर सीधो DBT पोर्टल",
        voice_btn: "सुणो सा",
        system_online: "चालू है",
        hero_kicker: "🌾 राम-राम सा! राजस्थान री डिजिटल मंडी",
        hero_title: "बिना लाइन में लाग्या मंडी बुकिंग, साचो तोल अर 48 घंटा में पइसा",
        hero_desc: "घरे बैठ्या मंडी रो स्लॉट बुक करो, तोल अर क्वालिटी री रसीद PDF में पाओ अर सरकारी योजना रो लाभ उठाओ।",
        cta_book: "स्लॉट बुक करो",
        cta_track: "टोकन देखो",
        cta_farmer: "म्हारो डैशबोर्ड",
        hm_mandis: "चालू मंडियां",
        hm_farmers: "जुड्या किसान",
        hm_dbt: "कुल DBT पइसा",
        hm_payout: "भुगतान टेम",
        nav_farmer: "म्हारो डैशबोर्ड",
        nav_booking: "स्लॉट बुकिंग",
        nav_tracking: "लाइव ट्रैकिंग व रसीद",
        nav_alerts: "मौसम अर सूचना",
        nav_schemes: "सरकारी योजना",
        nav_calc: "MSP हिसाब",
        nav_admin: "मंडी एडमिन",
        fd_title: "👨‍🌾 किसान भायां रो पर्सनल डैशबोर्ड",
        fd_sub: "थांको मोबाइल नंबर घाल ने सगळी बुकिंग, टोकन अर पइसां री हिस्ट्री देखो सा।",
        demo_farmer_lbl: "डेमो किसान:",
        fd_load_btn: "डैशबोर्ड खोलो",
        fd_total_bookings: "कुल बुकिंग",
        fd_pending_tokens: "बाकी टोकन",
        fd_completed: "पूरी हुई तुलाई",
        fd_total_paid: "खाते में आया पइसा",
        fd_active_tokens_title: "🎫 म्हारा टोकन अर स्लॉट",
        fd_payment_history_title: "💰 पइसां री हिस्ट्री (DBT)",
        bk_title: "📅 मंडी स्लॉट बुकिंग (एडवांस)",
        bk_sub: "मंडी-वार खाली स्लॉट देखो, डेली लिमिट जांचो अर टोकन PDF डाउनलोड करो।",
        bk_gps_btn: "नेड़े री मंडी खोजो (GPS)",
        lbl_name: "किसान रो नाम *",
        lbl_mobile: "मोबाइल नंबर *",
        lbl_kisan_id: "किसान ID / जन आधार",
        lbl_mandi: "मंडी चुनो *",
        lbl_crop: "फसल (धान/अनाज) *",
        lbl_qty: "अनुमानित वजन (क्विंटल) *",
        lbl_village: "गांव / तहसील *",
        lbl_vtype: "गाड़ी / ट्रैक्टर रो प्रकार *",
        lbl_vnum: "गाड़ी नंबर *",
        lbl_date: "तारीख *",
        lbl_bank: "बैंक खाता रा आखरी 4 अंक *",
        bk_slots_title: "🕒 मंडी में आज रा खाली टेम स्लॉट अर डेली लिमिट",
        bk_est_msp: "अनुमानित सरकारी पइसा (MSP)",
        bk_submit: "स्लॉट पक्को करो अर टोकन पाओ",
        tr_title: "🚚 मंडी लाइव ट्रैकिंग अर तोल रसीद",
        tr_sub: "गाड़ी मंडी पूगणे से लेर खाते में पइसा आवण तक 6 स्टेप में पूरी जानकारी अर रसीद पाओ।",
        sample_tokens_lbl: "डेमो टोकन:",
        tr_search_btn: "खोजो सा",
        al_title: "🌤️ मौसम री जानकारी अर मंडी अलर्ट",
        al_sub: "राजस्थान री मंडियां रो मौसम, मंडी खुलण रो टेम, स्लॉट याद दिलावण अर पइसा रो मैसेज।",
        al_all: "सगळा",
        al_weather: "मौसम",
        al_schedule: "मंडी सूचना",
        al_reminder: "स्लॉट याद",
        al_payment: "पइसा सूचना",
        al_weather_heading: "☀️ मंडी-वार आज रो मौसम अर सलाह",
        al_feed_heading: "📢 ताजा सूचना अर अलर्ट",
        sc_title: "🏛️ किसान सरकारी योजना अर MSP भाव",
        sc_sub: "पीएम-किसान, MSP खरीद, e-NAM अर राजस्थान सरकार री सगळी खेती योजना री जाणकारी।",
        sc_msp_table: "🌾 आज रा सरकारी MSP भाव",
        calc_title: "🧮 MSP अर मंडी भाव हिसाब",
        calc_sub: "सरकारी MSP अर बाजार भाव रो फर्क देख ने सही मुनाफो जांणो।",
        calc_msp_val: "सरकारी MSP मूल्य",
        calc_mkt_val: "खुला मंडी भाव",
        calc_benefit: "MSP में ज्यादा मुनाफो",
        ad_title: "🛡️ मंडी एडमिन कंट्रोल पैनल",
        ad_sub: "पंजीकृत किसान, आज री बुकिंग, फसल-वार खरीद, खाली स्लॉट अर बाकी भुगतान देखो।",
        ad_pin_prompt: "मंडी ऑपरेटर पैनल खोलण खातिर Admin PIN घालो (Demo PIN: 1234):",
        ad_reg_farmers: "कुल जुड़्या किसान",
        ad_today_bk: "आज री बुकिंग",
        ad_avail_slots: "आज रा खाली स्लॉट",
        ad_pend_pay: "बाकी पइसा (Pending)",
        ad_disbursed: "कुल DBT भुगतान",
        ad_crop_proc: "🌾 फसल-वार खरीद (Crop-wise)",
        ad_mandi_slots: "🏛️ मंडी-वार खाली स्लॉट",
        ad_queue_title: "🚚 मंडी लाइन, क्वालिटी एंट्री अर पेमेंट",
        ad_broadcast_title: "📢 किसान भायां ने नयो अलर्ट भेजो",
        footer_desc: "राजस्थान रा किसान भायां ने सीधो मंडी टोकन, साचो तोल अर 48 घंटा में भुगतान देवण री पहल।",
        mod_confirmed: "थांको स्लॉट पक्को हो गयो सा!",
        mod_sub: "डिजिटल मंडी टोकन तैयार है। मंडी गेट माथे यो QR कोड दिखाजो।"
    },
    en: {
        brand_sub: "Smart Mandi Procurement & Direct DBT Portal",
        voice_btn: "Listen",
        system_online: "Online",
        hero_kicker: "🚀 Digital Agri-Procurement • e-NAM & MSP Ready",
        hero_title: "Smart Mandi Slot Booking, Transparent Weighment & 48h DBT",
        hero_desc: "Skip mandi queues with live slot capacity, digital quality & weighment PDF receipts, weather alerts, and Rajasthan farmer schemes.",
        cta_book: "Book Mandi Slot",
        cta_track: "Track Token",
        cta_farmer: "Farmer Dashboard",
        hm_mandis: "Active Mandis",
        hm_farmers: "Registered Farmers",
        hm_dbt: "DBT Disbursed",
        hm_payout: "DBT Speed",
        nav_farmer: "Farmer Dashboard",
        nav_booking: "Slot Booking",
        nav_tracking: "Live Tracking & Receipts",
        nav_alerts: "Weather & Alerts",
        nav_schemes: "Govt Schemes",
        nav_calc: "MSP Calculator",
        nav_admin: "Mandi Admin",
        fd_title: "👨‍🌾 Farmer Personal Dashboard",
        fd_sub: "Enter your mobile number to view total bookings, pending tokens, completed procurement, and DBT payment history.",
        demo_farmer_lbl: "Demo Farmer:",
        fd_load_btn: "Load Dashboard",
        fd_total_bookings: "Total Bookings",
        fd_pending_tokens: "Pending Tokens",
        fd_completed: "Completed Procurement",
        fd_total_paid: "DBT Received",
        fd_active_tokens_title: "🎫 My Tokens & Bookings",
        fd_payment_history_title: "💰 DBT Payment History",
        bk_title: "📅 Advanced Mandi Slot Booking",
        bk_sub: "Check mandi-wise slot availability, daily booking limits, and download your token as PDF.",
        bk_gps_btn: "Find Nearest Mandi (GPS)",
        lbl_name: "Farmer Name *",
        lbl_mobile: "Mobile Number *",
        lbl_kisan_id: "Kisan ID / Jan Aadhaar (Optional)",
        lbl_mandi: "Purchase Mandi *",
        lbl_crop: "Crop *",
        lbl_qty: "Estimated Quantity (Quintals) *",
        lbl_village: "Village / Tehsil *",
        lbl_vtype: "Vehicle Type *",
        lbl_vnum: "Vehicle Plate No. *",
        lbl_date: "Slot Date *",
        lbl_bank: "Aadhaar Bank A/C Last 4 Digits *",
        bk_slots_title: "🕒 Mandi-wise Available Time Slots & Daily Booking Limit",
        bk_est_msp: "Estimated MSP Payment",
        bk_submit: "Confirm Slot & Generate PDF Token",
        tr_title: "🚚 Live Procurement Tracking & Quality Receipts",
        tr_sub: "Track all 6 procurement stages and download official Weighment & Procurement Receipts (PDF).",
        sample_tokens_lbl: "Sample Tokens:",
        tr_search_btn: "Track Token",
        al_title: "🌤️ Weather & Mandi Alerts",
        al_sub: "Live Rajasthan mandi weather, mandi schedule notices, slot reminders, and payment notifications.",
        al_all: "All",
        al_weather: "Weather",
        al_schedule: "Mandi Schedule",
        al_reminder: "Slot Reminders",
        al_payment: "Payment Alerts",
        al_weather_heading: "☀️ Mandi-wise Weather & Harvest Advisory",
        al_feed_heading: "📢 Live Notifications & Alert Feed",
        sc_title: "🏛️ Government Schemes & MSP Information",
        sc_sub: "Complete details on PM-KISAN, MSP Procurement, e-NAM, and Rajasthan State Agriculture Schemes.",
        sc_msp_table: "🌾 Current MSP Rates (Rabi & Kharif)",
        calc_title: "🧮 MSP & Market Rate Calculator",
        calc_sub: "Compare government MSP payout against open mandi market rates.",
        calc_msp_val: "Estimated MSP Value",
        calc_mkt_val: "Open Market Value",
        calc_benefit: "Extra MSP Advantage",
        ad_title: "🛡️ Mandi Admin & Operations Dashboard",
        ad_sub: "Monitor registered farmers, today's bookings, crop-wise procurement, available slots, and pending payments.",
        ad_pin_prompt: "Enter Mandi Admin PIN to unlock operator controls (Demo PIN: 1234):",
        ad_reg_farmers: "Registered Farmers",
        ad_today_bk: "Today's Bookings",
        ad_avail_slots: "Available Slots (Today)",
        ad_pend_pay: "Pending Payments",
        ad_disbursed: "Total DBT Disbursed",
        ad_crop_proc: "🌾 Crop-wise Procurement",
        ad_mandi_slots: "🏛️ Mandi-wise Available Slots (Today)",
        ad_queue_title: "🚚 Live Mandi Queue, Quality Entry & Payment Actions",
        ad_broadcast_title: "📢 Broadcast Mandi Schedule / Weather Alert",
        footer_desc: "Empowering Rajasthan farmers with transparent mandi slots, digital weighment, and rapid DBT payouts.",
        mod_confirmed: "Slot Confirmed!",
        mod_sub: "Your digital procurement token is ready. Show this QR code at the mandi gate."
    }
};

document.addEventListener("DOMContentLoaded", async () => {
    setMinimumDate();
    await Promise.all([loadMandis(), loadCrops()]);
    setupEvents();
    setupVoice();
    setLanguage("hi");
    await Promise.all([
        loadFarmerDashboard("9812345678"),
        loadAlerts(),
        loadSchemes(),
        syncHeroStats(),
        quickTrack("KS-260929-001", false)
    ]);
});

// =========================================================
// TOASTS, LANGUAGE & VOICE ASSISTANT
// =========================================================

function showToast(msg, type = "success") {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4200);
}

function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang === "en" ? "en" : "hi";
    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.lang === lang);
    });
    const dict = I18N[lang] || I18N.hi;
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict[key]) el.textContent = dict[key];
    });
    populateCropSelects();
    calculateBookingAmount();
    calculateMSP();
    if (lastTrackedBooking) renderTokenStatus(lastTrackedBooking);
}

function setupVoice() {
    const btn = document.getElementById("voiceBtn");
    if (!btn) return;
    btn.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) {
            showToast("Browser voice synthesis supported nahi hai.", "info");
            return;
        }
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            btn.classList.remove("speaking");
            document.getElementById("voiceIcon").textContent = "🔊";
            return;
        }
        const texts = {
            hi: "किसान सेतु पोर्टल में आपका स्वागत है। यहां आप अपना किसान डैशबोर्ड देख सकते हैं, मंडी स्लॉट बुक कर सकते हैं, लाइव तुलाई और क्वालिटी रसीद डाउनलोड कर सकते हैं और सरकारी योजनाओं की जानकारी पा सकते हैं।",
            rj: "राम-राम सा! किसान सेतु पोर्टल में थांको स्वागत है। अठे थे मंडी स्लॉट बुक कर सको हो, लाइव तोल अर क्वालिटी रसीद डाउनलोड कर सको हो, अर सीधे खाते में MSP पइसा पा सको हो।",
            en: "Welcome to Kisan Setu Portal. Book mandi slots, track 6-stage procurement live, download weighment and procurement PDF receipts, and check Rajasthan farmer schemes."
        };
        const utt = new SpeechSynthesisUtterance(texts[currentLang] || texts.hi);
        utt.lang = currentLang === "en" ? "en-IN" : "hi-IN";
        utt.rate = 0.92;
        btn.classList.add("speaking");
        document.getElementById("voiceIcon").textContent = "⏹️";
        utt.onend = () => {
            btn.classList.remove("speaking");
            document.getElementById("voiceIcon").textContent = "🔊";
        };
        window.speechSynthesis.speak(utt);
    });
}

function showSection(id) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    document.querySelectorAll(".nav-tab").forEach(t => {
        t.classList.toggle("active", t.dataset.section === id);
    });
    if (id === "alerts") loadAlerts();
    if (id === "admin" && adminToken) loadAdminDashboard();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// =========================================================
// INITIAL LOADERS & HERO SYNC
// =========================================================

function setMinimumDate() {
    const input = document.getElementById("booking_date");
    if (!input) return;
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const iso = `${yyyy}-${mm}-${dd}`;
    input.min = iso;
    input.value = iso;
}

async function loadMandis() {
    try {
        const res = await fetch(`${API}/mandis`);
        const result = await res.json();
        mandis = result.mandis || [];
        const select = document.getElementById("mandi");
        select.innerHTML = `<option value="">Select Purchase Mandi</option>`;
        mandis.forEach(m => {
            select.innerHTML += `<option value="${m.id}">${m.name} (${m.district})</option>`;
        });
        document.getElementById("heroMandis").textContent = mandis.length;
        if (mandis.length) {
            select.value = mandis[0].id;
            loadSlots();
        }
    } catch (err) { console.error(err); }
}

async function loadCrops() {
    try {
        const res = await fetch(`${API}/crops`);
        const result = await res.json();
        crops = result.crops || [];
        populateCropSelects();
        if (crops.length) {
            document.getElementById("crop").value = crops[0].id;
            document.getElementById("calcCrop").value = crops[0].id;
            calculateBookingAmount();
            calculateMSP();
        }
    } catch (err) { console.error(err); }
}

function getCropDisplayName(c) {
    if (currentLang === "rj" && c.name_rj) return c.name_rj;
    if (currentLang === "hi" && c.name_hi) return `${c.name_hi} (${c.name})`;
    return `${c.name} (${c.name_hi})`;
}

function populateCropSelects() {
    const sel = document.getElementById("crop");
    const calcSel = document.getElementById("calcCrop");
    if (!sel || !calcSel) return;
    const prevSel = sel.value;
    const prevCalc = calcSel.value;

    sel.innerHTML = `<option value="">Select Fasal</option>`;
    calcSel.innerHTML = `<option value="">Select Crop</option>`;
    crops.forEach(c => {
        const label = `${c.icon || "🌾"} ${getCropDisplayName(c)}`;
        sel.innerHTML += `<option value="${c.id}">${label} — ₹${c.msp}/Qtl</option>`;
        calcSel.innerHTML += `<option value="${c.id}">${label} — ₹${c.msp}/Qtl</option>`;
    });
    if (prevSel) sel.value = prevSel;
    if (prevCalc) calcSel.value = prevCalc;
}

async function syncHeroStats() {
    try {
        const res = await fetch(`${API}/admin/dashboard`);
        const d = await res.json();
        if (d.success) {
            document.getElementById("heroFarmers").textContent = d.total_registered_farmers;
            document.getElementById("heroDbt").textContent = formatCurrency(d.dbt_disbursed);
        }
    } catch (err) { console.error(err); }
}

function setupEvents() {
    document.getElementById("crop").addEventListener("change", calculateBookingAmount);
    document.getElementById("quantity").addEventListener("input", calculateBookingAmount);
    document.getElementById("mandi").addEventListener("change", loadSlots);
    document.getElementById("booking_date").addEventListener("change", loadSlots);
    document.getElementById("calcCrop").addEventListener("change", calculateMSP);
    document.getElementById("calcQuantity").addEventListener("input", calculateMSP);
    document.getElementById("bookingForm").addEventListener("submit", submitBooking);
}

// =========================================================
// 1. FARMER PERSONAL DASHBOARD
// =========================================================

async function loadFarmerDashboard(overrideMobile) {
    const input = document.getElementById("farmerMobileSearch");
    if (overrideMobile) input.value = overrideMobile;
    const mobile = input.value.trim();

    if (!/^[0-9]{10}$/.test(mobile)) {
        showToast("Sahi 10-digit mobile number darj karein.", "error");
        return;
    }

    try {
        const res = await fetch(`${API}/farmer/dashboard?mobile=${encodeURIComponent(mobile)}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
            showToast(data.message || "Dashboard load error", "error");
            return;
        }

        document.getElementById("fdTotalBookings").textContent = data.total_bookings;
        document.getElementById("fdPendingTokens").textContent = data.pending_tokens_count;
        document.getElementById("fdCompleted").textContent = data.completed_procurement_count;
        document.getElementById("fdTotalPaid").textContent = formatCurrency(data.total_received);

        const banner = document.getElementById("farmerProfileBanner");
        if (data.farmer) {
            banner.style.display = "flex";
            banner.innerHTML = `
                <div>
                    <strong>👨‍🌾 ${escapeHtml(data.farmer.name)}</strong>
                    <span class="muted"> • Kisan ID: ${escapeHtml(data.farmer.kisan_id || "N/A")} • 📍 ${escapeHtml(data.farmer.village || "Rajasthan")}</span>
                </div>
                <span class="pill-badge">🏦 A/c ****${escapeHtml(data.farmer.bank_last4 || "0000")} • Pending: ${formatCurrency(data.pending_amount)}</span>
            `;
        } else {
            banner.style.display = "flex";
            banner.innerHTML = `<span>📱 Mobile <strong>${escapeHtml(mobile)}</strong> ke liye abhi koi booking nahi mili. Naya slot book karein!</span>
                <button class="sm-btn" onclick="showSection('booking')">+ Book Slot</button>`;
        }

        const listEl = document.getElementById("farmerBookingsList");
        if (!data.bookings.length) {
            listEl.innerHTML = `<p class="muted">No bookings found for this number.</p>`;
        } else {
            listEl.innerHTML = data.bookings.map(b => {
                const isDone = b.status === "Payment Processed" || b.status === "Procurement Completed";
                return `
                <div class="booking-row-card">
                    <div>
                        <strong>${escapeHtml(b.token)}</strong> • ${escapeHtml(b.crop_name)} (${b.quantity} Qtl)
                        <div class="muted">${escapeHtml(b.mandi_name)} • ${formatDate(b.date)} (${escapeHtml(b.slot)})</div>
                    </div>
                    <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                        <span class="status-badge ${isDone ? "completed" : ""}">${escapeHtml(b.status)}</span>
                        <button type="button" class="sm-btn" onclick="quickTrack('${escapeHtml(b.token)}')">🚚 Track</button>
                        <button type="button" class="sm-btn" onclick='downloadTokenPDFByToken("${escapeHtml(b.token)}")'>📄 PDF</button>
                    </div>
                </div>`;
            }).join("");
        }

        const payEl = document.getElementById("farmerPaymentHistory");
        if (!data.payment_history.length) {
            payEl.innerHTML = `<p class="muted">No payment records yet.</p>`;
        } else {
            payEl.innerHTML = `
                <table>
                    <thead><tr><th>Token</th><th>Crop</th><th>Amount</th><th>Status / Ref</th></tr></thead>
                    <tbody>
                        ${data.payment_history.map(p => `
                            <tr>
                                <td><strong>${escapeHtml(p.token)}</strong><br><small class="muted">${formatDate(p.date)}</small></td>
                                <td>${escapeHtml(p.crop_name)}<br><small>${p.quantity} Qtl</small></td>
                                <td><strong>${formatCurrency(p.amount)}</strong><br><small>A/c ****${escapeHtml(p.bank_last4)}</small></td>
                                <td>
                                    <span class="status-badge ${p.status === "Paid" ? "paid" : ""}">${p.status === "Paid" ? "✅ Paid" : "⏳ Pending"}</span>
                                    ${p.ref_no ? `<br><small class="muted">${escapeHtml(p.ref_no)}</small>` : ""}
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>`;
        }
    } catch (err) {
        console.error(err);
        showToast("Farmer dashboard load failed", "error");
    }
}

// =========================================================
// 2. ADVANCED SLOT BOOKING, GPS, OTP & PDF TOKEN
// =========================================================

async function detectNearestMandi() {
    const banner = document.getElementById("gpsResultBanner");
    const runLookup = async (lat, lng, note = "") => {
        const res = await fetch(`${API}/nearest-mandi?lat=${lat}&lng=${lng}`);
        const data = await res.json();
        if (data.success && data.nearest_mandi) {
            document.getElementById("mandi").value = data.nearest_mandi.id;
            await loadSlots();
            banner.style.display = "block";
            banner.innerHTML = `📍 Nearest Mandi Selected: <strong>${escapeHtml(data.nearest_mandi.name)}</strong> (${data.nearest_mandi.distance_km} km away) ${note}`;
            showToast(`Nearest Mandi: ${data.nearest_mandi.name}`);
        }
    };

    if (!navigator.geolocation) {
        await runLookup(28.0229, 73.3119, "(Default Rajasthan Demo Location)");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        pos => runLookup(pos.coords.latitude, pos.coords.longitude),
        () => runLookup(28.0229, 73.3119, "(Location denied — Bikaner region fallback)")
    );
}

async function sendOTP() {
    const mobile = document.getElementById("mobile").value.trim();
    if (!/^[0-9]{10}$/.test(mobile)) {
        showToast("Please enter a valid 10-digit mobile number.", "error");
        return;
    }
    const sendBtn = document.getElementById("sendOtpBtn");
    sendBtn.disabled = true;
    try {
        const res = await fetch(`${API}/send-otp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mobile })
        });
        const result = await res.json();
        if (!res.ok || !result.success) {
            showToast(result.message || "OTP error", "error");
            sendBtn.disabled = false;
            return;
        }
        document.getElementById("otpSection").style.display = "block";
        document.getElementById("demoOtpHint").textContent = `📩 Demo OTP: ${result.otp} (auto-filled for quick test)`;
        document.getElementById("otp_input").value = result.otp;
        showToast(`OTP sent! Demo OTP: ${result.otp}`, "info");
        sendBtn.textContent = "🔄 Resend";
        sendBtn.disabled = false;
    } catch (err) {
        showToast("Server connection error", "error");
        sendBtn.disabled = false;
    }
}

async function verifyOTP() {
    const mobile = document.getElementById("mobile").value.trim();
    const otp = document.getElementById("otp_input").value.trim();
    if (!/^[0-9]{4}$/.test(otp)) {
        showToast("4-digit OTP darj karein.", "error");
        return;
    }
    try {
        const res = await fetch(`${API}/verify-otp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mobile, otp })
        });
        const result = await res.json();
        if (!res.ok || !result.success) {
            showToast(result.message || "Invalid OTP", "error");
            return;
        }
        isMobileVerified = true;
        document.getElementById("otpBadge").textContent = "✅ Verified";
        document.getElementById("otpSection").style.display = "none";
        document.getElementById("mobile").readOnly = true;
        const sendBtn = document.getElementById("sendOtpBtn");
        sendBtn.textContent = "✅ Verified";
        sendBtn.disabled = true;
        showToast("Mobile verified successfully!");
    } catch (err) {
        showToast("OTP verification error", "error");
    }
}

async function loadSlots() {
    const mandi = document.getElementById("mandi").value;
    const dateVal = document.getElementById("booking_date").value;
    const grid = document.getElementById("slotCardsGrid");
    const slotHidden = document.getElementById("slot");
    slotHidden.value = "";

    if (!mandi || !dateVal) {
        grid.innerHTML = `<p class="muted">Select mandi & date to view live slots.</p>`;
        return;
    }
    try {
        const res = await fetch(`${API}/slots?mandi=${encodeURIComponent(mandi)}&date=${encodeURIComponent(dateVal)}`);
        const data = await res.json();
        const usedPct = data.daily_limit ? Math.min(100, Math.round((data.daily_booked / data.daily_limit) * 100)) : 0;

        document.getElementById("dailyLimitText").textContent =
            `Daily Limit: ${data.daily_remaining} bookings remaining today (${data.daily_booked} / ${data.daily_limit} booked)`;
        document.getElementById("dailyLimitBadge").textContent = `${data.daily_booked} / ${data.daily_limit} Used`;
        document.getElementById("dailyLimitBar").style.width = `${usedPct}%`;

        grid.innerHTML = (data.slots || []).map((s, idx) => `
            <button type="button" class="slot-card ${!s.is_available ? "disabled" : ""}" ${!s.is_available ? "disabled" : ""}
                onclick="selectSlot('${escapeHtml(s.slot)}', this)">
                <strong>🕒 ${escapeHtml(s.slot)}</strong>
                <span>${s.is_available ? `✅ ${s.available} / ${s.capacity} slots open` : "❌ FULL"}</span>
            </button>
        `).join("");

        const firstAvail = (data.slots || []).find(s => s.is_available);
        if (firstAvail) {
            const firstBtn = grid.querySelector(".slot-card:not(.disabled)");
            if (firstBtn) selectSlot(firstAvail.slot, firstBtn);
        }
    } catch (err) { console.error(err); }
}

function selectSlot(slotVal, btnEl) {
    document.getElementById("slot").value = slotVal;
    document.querySelectorAll(".slot-card").forEach(c => c.classList.remove("selected"));
    if (btnEl) btnEl.classList.add("selected");
}

function calculateBookingAmount() {
    const cropId = document.getElementById("crop").value;
    const qty = Number(document.getElementById("quantity").value);
    const crop = crops.find(c => c.id === cropId);
    if (!crop || !qty) {
        document.getElementById("amount").textContent = "₹ 0";
        document.getElementById("mspText").textContent = "Select crop to calculate MSP";
        return;
    }
    document.getElementById("amount").textContent = formatCurrency(qty * crop.msp);
    document.getElementById("mspText").textContent = `${qty} Qtl × ₹${crop.msp.toLocaleString("en-IN")}/Qtl (MSP)`;
}

async function submitBooking(event) {
    event.preventDefault();
    if (!isMobileVerified) {
        showToast("Pehle Mobile OTP verify karein!", "error");
        return;
    }
    const slotVal = document.getElementById("slot").value;
    if (!slotVal) {
        showToast("Kripya ek available Time Slot select karein.", "error");
        return;
    }

    const payload = {
        farmer_name: document.getElementById("farmer_name").value.trim(),
        mobile: document.getElementById("mobile").value.trim(),
        kisan_id: document.getElementById("kisan_id").value.trim(),
        mandi_id: document.getElementById("mandi").value,
        crop_id: document.getElementById("crop").value,
        quantity: document.getElementById("quantity").value,
        village: document.getElementById("village").value.trim(),
        vehicle_type: document.getElementById("vehicle_type").value,
        vehicle_number: document.getElementById("vehicle_number").value.trim(),
        date: document.getElementById("booking_date").value,
        slot: slotVal,
        bank_last4: document.getElementById("bank_last4").value.trim()
    };

    try {
        const res = await fetch(`${API}/bookings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await res.json();
        if (!res.ok || !result.success) {
            showToast(result.message || "Booking failed", "error");
            return;
        }
        showToast(`Booking Confirmed! Token: ${result.booking.token}`);
        showTokenModal(result.booking);

        document.getElementById("bookingForm").reset();
        isMobileVerified = false;
        document.getElementById("otpBadge").textContent = "";
        document.getElementById("mobile").readOnly = false;
        const sendBtn = document.getElementById("sendOtpBtn");
        sendBtn.textContent = "📲 OTP";
        sendBtn.disabled = false;

        setMinimumDate();
        if (mandis.length) document.getElementById("mandi").value = mandis[0].id;
        if (crops.length) document.getElementById("crop").value = crops[0].id;
        calculateBookingAmount();
        loadSlots();
        loadFarmerDashboard(result.booking.mobile);
        syncHeroStats();
        loadAlerts();
    } catch (err) {
        showToast("Server error while booking", "error");
    }
}

function showTokenModal(booking) {
    document.getElementById("tokenDetails").innerHTML = `
        <div class="token-card" style="text-align:left; margin-top:12px;">
            <div style="text-align:center;">
                <div class="token-number">${escapeHtml(booking.token)}</div>
                <div class="qr-box">${generateQRCodeSVG(booking.token)}<small class="muted">Scan at Mandi Gate</small></div>
            </div>
            <div class="kv-grid" style="margin-top:10px;">
                <div class="kv-item"><span>Farmer</span><strong>${escapeHtml(booking.farmer_name)}</strong></div>
                <div class="kv-item"><span>Crop & Qty</span><strong>${escapeHtml(booking.crop_name)} (${booking.quantity} Qtl)</strong></div>
                <div class="kv-item"><span>Mandi</span><strong>${escapeHtml(booking.mandi_name)}</strong></div>
                <div class="kv-item"><span>Date & Slot</span><strong>${formatDate(booking.date)} • ${escapeHtml(booking.slot)}</strong></div>
            </div>
        </div>`;

    document.getElementById("modalPdfBtn").onclick = () => generatePDFReceipt(booking, "token");
    document.getElementById("modalTrackBtn").onclick = () => {
        closeModal();
        quickTrack(booking.token);
    };
    document.getElementById("tokenModal").classList.add("show");
}

function closeModal() { document.getElementById("tokenModal").classList.remove("show"); }

// =========================================================
// 3 & 7. LIVE PROCUREMENT TRACKING + QUALITY & WEIGHMENT
// =========================================================

async function quickTrack(token, switchTab = true) {
    document.getElementById("tokenSearch").value = token;
    if (switchTab) showSection("status");
    await searchToken();
}

async function searchToken() {
    const token = document.getElementById("tokenSearch").value.trim().toUpperCase();
    if (!token) {
        showToast("Token number darj karein.", "error");
        return;
    }
    try {
        const res = await fetch(`${API}/token/${encodeURIComponent(token)}`);
        const result = await res.json();
        if (!res.ok || !result.success) {
            document.getElementById("tokenResult").innerHTML =
                `<div class="info-banner" style="background:#fee2e2; border-color:#fecaca; color:#991b1b; margin-top:14px;">❌ Token <strong>${escapeHtml(token)}</strong> nahi mila. Kripya token number check karein.</div>`;
            return;
        }
        lastTrackedBooking = result.booking;
        renderTokenStatus(result.booking);
    } catch (err) { console.error(err); }
}

function renderTokenStatus(b) {
    const legacy = { "Booked": "Booking Confirmed", "DBT Paid": "Payment Processed" };
    const normalizedStatus = legacy[b.status] || b.status;
    const currentIndex = STAGES.findIndex(s => s.key === normalizedStatus);

    const w = b.weighment || {};
    const q = b.quality || {};
    const j = b.jform || {};
    const dbt = b.dbt || {};
    const isPaid = normalizedStatus === "Payment Processed" || dbt.status === "Paid";

    const stepHtml = STAGES.map((st, idx) => {
        const cls = idx < currentIndex ? "done" : idx === currentIndex ? (isPaid ? "done" : "current") : "";
        const label = st[currentLang] || st.en;
        return `<div class="step-item ${cls}"><span class="step-ico">${idx <= currentIndex ? "✅" : st.icon}</span><strong>${label}</strong></div>`;
    }).join("");

    document.getElementById("tokenResult").innerHTML = `
        <div class="token-card">
            <div class="token-top-row">
                <div>
                    <span class="muted">Digital Mandi Token</span>
                    <div class="token-number">${escapeHtml(b.token)}</div>
                </div>
                <div class="receipt-btn-row">
                    <button type="button" class="sm-btn" onclick="downloadCurrentReceipt('token')">🎫 Token PDF</button>
                    <button type="button" class="sm-btn" onclick="downloadCurrentReceipt('weighment')">⚖️ Weighment Receipt PDF</button>
                    <button type="button" class="sm-btn" onclick="downloadCurrentReceipt('procurement')">📜 Procurement Receipt PDF</button>
                </div>
            </div>

            <div class="kv-grid" style="background:#fff; padding:12px; border-radius:12px; border:1px solid var(--border);">
                <div class="kv-item"><span>Farmer</span><strong>${escapeHtml(b.farmer_name)} (${escapeHtml(b.mobile)})</strong></div>
                <div class="kv-item"><span>Mandi & Slot</span><strong>${escapeHtml(b.mandi_name)} • ${formatDate(b.date)} (${escapeHtml(b.slot)})</strong></div>
                <div class="kv-item"><span>Crop & Booked Qty</span><strong>${escapeHtml(b.crop_name)} — ${b.quantity} Qtl @ ₹${b.msp}/Qtl</strong></div>
                <div class="kv-item"><span>Vehicle</span><strong>${escapeHtml(b.vehicle_type)} (${escapeHtml(b.vehicle_number)})</strong></div>
            </div>

            <!-- 6-STAGE LIVE TRACKING -->
            <h4 style="margin-top:18px; color:var(--primary-dark);">🚚 Live Procurement Stage Tracker</h4>
            <div class="stepper">${stepHtml}</div>

            <!-- 7. CROP QUALITY & WEIGHMENT DETAILS -->
            <div class="info-cards-2">
                <div class="detail-box">
                    <h4>🔬 Crop Quality Details</h4>
                    <div class="kv-grid">
                        <div class="kv-item"><span>Lab Status</span><strong>${escapeHtml(q.status || "Pending")}</strong></div>
                        <div class="kv-item"><span>Quality Grade</span><strong>${escapeHtml(q.grade || "Awaiting Lab")}</strong></div>
                        <div class="kv-item"><span>Moisture (%)</span><strong>${q.moisture != null ? q.moisture + "%" : "--"}</strong></div>
                        <div class="kv-item"><span>Foreign Matter</span><strong>${q.foreign_matter != null ? q.foreign_matter + "%" : "--"}</strong></div>
                        <div class="kv-item"><span>Inspector</span><strong>${escapeHtml(q.inspector || "--")}</strong></div>
                        <div class="kv-item"><span>Remarks</span><strong>${escapeHtml(q.remarks || "Pending inspection")}</strong></div>
                    </div>
                </div>

                <div class="detail-box">
                    <h4>⚖️ Weighment & Accepted/Rejected Qty</h4>
                    <div class="kv-grid">
                        <div class="kv-item"><span>Weighment Receipt</span><strong>${escapeHtml(w.receipt_no || "Pending")}</strong></div>
                        <div class="kv-item"><span>Weighbridge ID</span><strong>${escapeHtml(w.weighbridge_id || "--")}</strong></div>
                        <div class="kv-item"><span>Gross / Tare / Net</span><strong>${w.gross_weight != null ? `${w.gross_weight} / ${w.tare_weight} / ${w.net_weight} Qtl` : "Pending"}</strong></div>
                        <div class="kv-item"><span>Accepted vs Rejected</span>
                            <strong style="color:#15803d;">${w.accepted_qty != null ? `${w.accepted_qty} Qtl Accepted` : "--"}</strong>
                            ${w.rejected_qty > 0 ? `<span style="color:#dc2626; font-weight:700;"> (${w.rejected_qty} Qtl Rejected)</span>` : ""}
                        </div>
                        <div class="kv-item"><span>Rejection Note</span><strong>${escapeHtml(w.rejection_reason || "None")}</strong></div>
                        <div class="kv-item"><span>Procurement Receipt</span><strong>${escapeHtml(j.receipt_no || "Generated after Procurement")}</strong></div>
                    </div>
                </div>
            </div>

            <!-- DBT PAYMENT STATUS -->
            <div class="payment-status-card ${isPaid ? "paid" : ""}">
                <strong>${isPaid ? "💳 Payment Processed (DBT Credited ✅)" : "⏳ DBT Payment Pending"}</strong>
                <div class="payment-details-grid">
                    <div><span class="muted">Payable Amount</span><br><strong>${formatCurrency(dbt.amount || b.estimated_amount)}</strong></div>
                    <div><span class="muted">Bank Account</span><br><strong>Aadhaar Linked (****${escapeHtml(b.bank_last4 || "0000")})</strong></div>
                    <div><span class="muted">DBT Ref No.</span><br><strong>${escapeHtml(dbt.ref_no || "Generated upon payout")}</strong></div>
                </div>
            </div>
        </div>
    `;
}

function downloadCurrentReceipt(type) {
    if (lastTrackedBooking) generatePDFReceipt(lastTrackedBooking, type);
}

async function downloadTokenPDFByToken(token) {
    try {
        const res = await fetch(`${API}/token/${encodeURIComponent(token)}`);
        const data = await res.json();
        if (data.success) generatePDFReceipt(data.booking, "token");
    } catch (err) { showToast("PDF download failed", "error"); }
}

// =========================================================
// 4. MANDI ADMIN DASHBOARD
// =========================================================

async function unlockAdmin() {
    const pin = document.getElementById("adminPinInput").value.trim();
    try {
        const res = await fetch(`${API}/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pin })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            showToast(data.message || "Wrong PIN", "error");
            return;
        }
        adminToken = data.admin_token;
        document.getElementById("adminLoginBox").style.display = "none";
        document.getElementById("adminContent").style.display = "block";
        document.getElementById("adminLockBadge").textContent = "🔓 Operator Unlocked";
        showToast("Mandi Admin unlocked!");
        loadAdminDashboard();
    } catch (err) { showToast("Admin login failed", "error"); }
}

async function loadAdminDashboard() {
    try {
        const res = await fetch(`${API}/admin/dashboard`);
        const d = await res.json();
        if (!d.success) return;

        document.getElementById("adFarmers").textContent = d.total_registered_farmers;
        document.getElementById("adToday").textContent = d.todays_bookings;
        document.getElementById("adAvailSlots").textContent = d.available_slots_today;
        document.getElementById("adPendingPay").textContent = `${formatCurrency(d.pending_payments_amount)} (${d.pending_payments_count})`;
        document.getElementById("adDisbursed").textContent = formatCurrency(d.dbt_disbursed);

        const maxQty = Math.max(1, ...d.crop_wise_procurement.map(c => c.quantity_qtl));
        document.getElementById("adminCropBars").innerHTML = d.crop_wise_procurement.map(c => `
            <div>
                <div class="bar-row-head">
                    <span>${c.icon} ${escapeHtml(c.crop_name)} (${c.bookings_count} bookings)</span>
                    <span>${c.quantity_qtl} Qtl • ${formatCurrency(c.amount)}</span>
                </div>
                <div class="progress-track" style="margin:4px 0;"><div class="progress-fill" style="width:${Math.round((c.quantity_qtl / maxQty) * 100)}%"></div></div>
            </div>
        `).join("");

        document.getElementById("adminMandiSlots").innerHTML = d.mandi_slots_summary.map(m => {
            const pct = Math.round((m.booked_today / m.daily_limit) * 100);
            return `
            <div>
                <div class="bar-row-head">
                    <span>🏛️ ${escapeHtml(m.mandi_name)}</span>
                    <span>${m.available_today} / ${m.daily_limit} slots free</span>
                </div>
                <div class="progress-track" style="margin:4px 0;"><div class="progress-fill" style="width:${pct}%"></div></div>
            </div>`;
        }).join("");

        document.getElementById("adminBookingsTable").innerHTML = `
            <table>
                <thead><tr><th>Token / Farmer</th><th>Mandi & Crop</th><th>Stage</th><th>Payable / DBT</th><th>Actions</th></tr></thead>
                <tbody>
                    ${d.bookings.map(b => {
                        const idx = STAGES.findIndex(s => s.key === b.status);
                        const nextStage = idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1].key : null;
                        return `
                        <tr>
                            <td><strong>${escapeHtml(b.token)}</strong><br><small>${escapeHtml(b.farmer_name)} (${escapeHtml(b.mobile)})</small></td>
                            <td>${escapeHtml(b.mandi_name)}<br><small>${escapeHtml(b.crop_name)} • ${b.quantity} Qtl</small></td>
                            <td><span class="status-badge ${b.status === "Payment Processed" ? "paid" : ""}">${escapeHtml(b.status)}</span></td>
                            <td><strong>${formatCurrency(b.dbt?.amount || b.estimated_amount)}</strong><br><small>${b.dbt?.status === "Paid" ? "✅ Paid" : "⏳ Pending"}</small></td>
                            <td style="display:flex; gap:6px; flex-wrap:wrap;">
                                <button type="button" class="sm-btn" onclick='openInspectionModal(${JSON.stringify(b)})'>⚖️ Quality/Weight</button>
                                ${nextStage ? `<button type="button" class="sm-btn" onclick="adminAdvanceStage('${escapeHtml(b.booking_id)}', '${escapeHtml(nextStage)}')">▶️ ${escapeHtml(nextStage)}</button>` : ""}
                            </td>
                        </tr>`;
                    }).join("")}
                </tbody>
            </table>`;
    } catch (err) { console.error(err); }
}

async function adminAdvanceStage(bookingId, nextStage) {
    try {
        const res = await fetch(`${API}/bookings/${bookingId}/status`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", "X-Admin-Token": adminToken },
            body: JSON.stringify({ status: nextStage })
        });
        const data = await res.json();
        if (!res.ok) { showToast(data.message || "Update failed", "error"); return; }
        showToast(`Stage updated to: ${nextStage}`);
        loadAdminDashboard();
        syncHeroStats();
        if (lastTrackedBooking && lastTrackedBooking.booking_id === bookingId) {
            lastTrackedBooking = data.booking;
            renderTokenStatus(data.booking);
        }
    } catch (err) { showToast("Stage update failed", "error"); }
}

function openInspectionModal(b) {
    document.getElementById("inspBookingId").value = b.booking_id;
    document.getElementById("inspTokenLabel").textContent = `Token: ${b.token} • ${b.farmer_name} (${b.crop_name} - ${b.quantity} Qtl)`;
    const w = b.weighment || {};
    const q = b.quality || {};
    document.getElementById("inspGross").value = w.gross_weight || (Number(b.quantity) + 24);
    document.getElementById("inspTare").value = w.tare_weight || 24;
    document.getElementById("inspAccepted").value = w.accepted_qty != null ? w.accepted_qty : b.quantity;
    document.getElementById("inspRejected").value = w.rejected_qty != null ? w.rejected_qty : 0;
    document.getElementById("inspMoisture").value = q.moisture || 10.5;
    document.getElementById("inspForeign").value = q.foreign_matter || 0.5;
    document.getElementById("inspGrade").value = q.grade || "Grade A (FAQ)";
    document.getElementById("inspReason").value = w.rejection_reason || "Clean FAQ grain";
    document.getElementById("inspectionModal").classList.add("show");
}

function closeInspectionModal() { document.getElementById("inspectionModal").classList.remove("show"); }

async function saveInspection() {
    const bookingId = document.getElementById("inspBookingId").value;
    const payload = {
        gross_weight: document.getElementById("inspGross").value,
        tare_weight: document.getElementById("inspTare").value,
        accepted_qty: document.getElementById("inspAccepted").value,
        rejected_qty: document.getElementById("inspRejected").value,
        moisture: document.getElementById("inspMoisture").value,
        foreign_matter: document.getElementById("inspForeign").value,
        grade: document.getElementById("inspGrade").value,
        rejection_reason: document.getElementById("inspReason").value
    };
    try {
        const res = await fetch(`${API}/bookings/${bookingId}/inspection`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", "X-Admin-Token": adminToken },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) { showToast(data.message || "Error saving inspection", "error"); return; }
        showToast("Quality & Weighment Receipt updated!");
        closeInspectionModal();
        loadAdminDashboard();
        if (lastTrackedBooking && lastTrackedBooking.booking_id === bookingId) {
            lastTrackedBooking = data.booking;
            renderTokenStatus(data.booking);
        }
    } catch (err) { showToast("Save failed", "error"); }
}

async function publishAlert() {
    const payload = {
        type: document.getElementById("alertTypeInput").value,
        title: document.getElementById("alertTitleInput").value.trim(),
        message: document.getElementById("alertMsgInput").value.trim(),
        priority: "high"
    };
    try {
        const res = await fetch(`${API}/alerts`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Admin-Token": adminToken },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) { showToast(data.message || "Publish failed", "error"); return; }
        document.getElementById("alertTitleInput").value = "";
        document.getElementById("alertMsgInput").value = "";
        showToast("Alert published to all farmers!");
        loadAlerts();
    } catch (err) { showToast("Publish error", "error"); }
}

// =========================================================
// 5. WEATHER & MANDI ALERTS
// =========================================================

async function loadAlerts() {
    try {
        const mobile = document.getElementById("farmerMobileSearch")?.value.trim() || "";
        const res = await fetch(`${API}/alerts?mobile=${encodeURIComponent(mobile)}`);
        const data = await res.json();
        if (!data.success) return;

        allAlerts = data.alerts || [];
        document.getElementById("alertCount").textContent = allAlerts.length;

        document.getElementById("weatherGrid").innerHTML = (data.weather || []).map(w => `
            <div class="weather-card">
                <div class="weather-top">
                    <div>
                        <strong>${escapeHtml(w.mandi_name)}</strong>
                        <div class="muted">${escapeHtml(w.district)} • ${escapeHtml(w.open_time)}</div>
                    </div>
                    <div class="weather-temp">${w.icon} ${w.temp}°C</div>
                </div>
                <div style="margin-top:8px; font-size:12.5px;">
                    <span>${escapeHtml(w.condition)} • Humidity: ${w.humidity}% • Wind: ${w.wind_kmh} km/h</span>
                    <div style="margin-top:4px; color:#0369a1; font-weight:700;">💡 ${escapeHtml(w.advisory)}</div>
                </div>
            </div>
        `).join("");

        renderAlertsFeed();
    } catch (err) { console.error(err); }
}

function filterAlerts(type, btn) {
    currentAlertFilter = type;
    if (btn) {
        btn.parentElement.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
        btn.classList.add("active");
    }
    renderAlertsFeed();
}

function renderAlertsFeed() {
    const filtered = currentAlertFilter === "all" ? allAlerts : allAlerts.filter(a => a.type === currentAlertFilter);
    const feed = document.getElementById("alertsFeed");
    if (!filtered.length) {
        feed.innerHTML = `<p class="muted">No alerts in this category.</p>`;
        return;
    }
    const badgeMap = { weather: "🌤️ Weather", mandi_schedule: "📢 Mandi Schedule", slot_reminder: "⏰ Slot Reminder", payment: "💳 Payment" };
    feed.innerHTML = filtered.map(a => `
        <div class="alert-item ${escapeHtml(a.priority || "normal")}">
            <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                <strong>${escapeHtml(currentLang === "en" ? a.title : (a.title_hi || a.title))}</strong>
                <span class="pill-badge">${badgeMap[a.type] || "🔔 Alert"}</span>
            </div>
            <p class="muted" style="margin-top:4px;">${escapeHtml(a.message)}</p>
        </div>
    `).join("");
}

// =========================================================
// 8. GOVERNMENT SCHEMES & MSP CALCULATOR
// =========================================================

async function loadSchemes() {
    try {
        const res = await fetch(`${API}/schemes`);
        const data = await res.json();
        allSchemes = data.schemes || [];
        renderSchemes();

        const tableWrap = document.getElementById("mspTableWrap");
        tableWrap.innerHTML = `
            <table>
                <thead><tr><th>Crop</th><th>Season</th><th>MSP (₹/Qtl)</th><th>Market Rate</th><th>Max Moisture</th></tr></thead>
                <tbody>
                    ${(data.crops || []).map(c => `
                        <tr>
                            <td><strong>${c.icon || "🌾"} ${escapeHtml(c.name)} (${escapeHtml(c.name_hi)})</strong></td>
                            <td>${escapeHtml(c.season || "Rabi")}</td>
                            <td><strong style="color:var(--primary);">₹${Number(c.msp).toLocaleString("en-IN")}</strong></td>
                            <td>₹${Number(c.market_rate || c.msp).toLocaleString("en-IN")}</td>
                            <td>${c.max_moisture || 12}%</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>`;
    } catch (err) { console.error(err); }
}

function filterSchemes(cat, btn) {
    currentSchemeFilter = cat;
    if (btn) {
        btn.parentElement.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
        btn.classList.add("active");
    }
    renderSchemes();
}

function renderSchemes() {
    const list = currentSchemeFilter === "all" ? allSchemes : allSchemes.filter(s => s.category === currentSchemeFilter);
    document.getElementById("schemesGrid").innerHTML = list.map(s => `
        <div class="scheme-card">
            <div>
                <span class="scheme-tag ${s.category === "Rajasthan" ? "raj" : ""}">${escapeHtml(s.category)} Scheme</span>
                <h3 style="margin:8px 0 4px; color:var(--primary-dark);">${escapeHtml(currentLang === "en" ? s.name : (s.name_hi || s.name))}</h3>
                <p style="font-size:13px; font-weight:700; color:var(--primary);">${escapeHtml(s.benefit)}</p>
                <p class="muted" style="margin-top:6px;"><strong>Eligibility:</strong> ${escapeHtml(s.eligibility)}</p>
                <p class="muted"><strong>Documents:</strong> ${escapeHtml(s.documents)}</p>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-top:8px; border-top:1px solid var(--border);">
                <small class="muted">📞 Helpline: <strong>${escapeHtml(s.helpline)}</strong></small>
                <a href="${escapeHtml(s.portal)}" target="_blank" rel="noopener noreferrer" class="sm-btn" style="text-decoration:none;">Official Portal ↗</a>
            </div>
        </div>
    `).join("");
}

function calculateMSP() {
    const cropId = document.getElementById("calcCrop").value;
    const qty = Number(document.getElementById("calcQuantity").value);
    const crop = crops.find(c => c.id === cropId);
    if (!crop || !qty) {
        document.getElementById("calcAmount").textContent = "₹0";
        document.getElementById("calcMarketAmount").textContent = "₹0";
        document.getElementById("calcDiff").textContent = "₹0";
        return;
    }
    const mspTotal = crop.msp * qty;
    const mktTotal = (crop.market_rate || crop.msp) * qty;
    document.getElementById("calcAmount").textContent = formatCurrency(mspTotal);
    document.getElementById("calcMarketAmount").textContent = formatCurrency(mktTotal);
    document.getElementById("calcDiff").textContent = `+${formatCurrency(Math.max(0, mspTotal - mktTotal))}`;
}

// =========================================================
// PDF GENERATOR (jsPDF + BUILT-IN FALLBACK) & QR SVG
// =========================================================

function generateQRCodeSVG(seedText) {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
        hash ^= seedText.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    let rects = "";
    const cell = 5;
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const inCorner = (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
            let filled = false;
            if (inCorner) {
                const lr = r >= size - 7 ? r - (size - 7) : r;
                const lc = c >= size - 7 ? c - (size - 7) : c;
                filled = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
            } else {
                const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 31 + c * 17)) & 1;
                filled = bit === 1;
            }
            if (filled) rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#044c35"/>`;
        }
    }
    const px = size * cell;
    return `<svg width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

function generatePDFReceipt(b, type = "token") {
    const w = b.weighment || {};
    const q = b.quality || {};
    const j = b.jform || {};
    const dbt = b.dbt || {};

    const titleMap = {
        token: "KISANSETU - MANDI SLOT TOKEN",
        weighment: "KISANSETU - DIGITAL WEIGHMENT RECEIPT",
        procurement: "KISANSETU - PROCUREMENT & DBT RECEIPT (J-FORM)"
    };
    const lines = [
        titleMap[type] || titleMap.token,
        "Rajasthan Smart e-Procurement Portal",
        "------------------------------------------------------------",
        `Token Number     : ${b.token}`,
        `Booking ID       : ${b.booking_id}`,
        `Current Stage    : ${b.status}`,
        `Farmer Name      : ${b.farmer_name}`,
        `Mobile / Kisan ID: ${b.mobile} / ${b.kisan_id || "N/A"}`,
        `Village          : ${b.village || "Rajasthan"}`,
        `Purchase Mandi   : ${b.mandi_name} (${b.district})`,
        `Date & Time Slot : ${b.date} | ${b.slot}`,
        `Vehicle          : ${b.vehicle_type} (${b.vehicle_number})`,
        `Crop & MSP Rate  : ${b.crop_name} | Rs.${b.msp}/Qtl`,
        `Booked Quantity  : ${b.quantity} Quintals`,
        "------------------------------------------------------------"
    ];

    if (type === "weighment" || type === "procurement") {
        lines.push(
            `Weighment Receipt: ${w.receipt_no || "Pending"} (WB: ${w.weighbridge_id || "N/A"})`,
            `Gross / Tare/ Net: ${w.gross_weight ?? "--"} / ${w.tare_weight ?? "--"} / ${w.net_weight ?? "--"} Qtl`,
            `Accepted Qty     : ${w.accepted_qty ?? b.quantity} Qtl`,
            `Rejected Qty     : ${w.rejected_qty ?? 0} Qtl (${w.rejection_reason || "None"})`,
            `Quality Grade    : ${q.grade || "Pending"} | Moisture: ${q.moisture ?? "--"}%`,
            "------------------------------------------------------------"
        );
    }

    if (type === "procurement") {
        lines.push(
            `Procurement No.  : ${j.receipt_no || "Pending"}`,
            `DBT Status       : ${dbt.status || "Pending"}`,
            `Payable Amount   : Rs. ${Number(dbt.amount || b.estimated_amount).toLocaleString("en-IN")}`,
            `Bank Account     : Aadhaar Linked (****${b.bank_last4 || "0000"})`,
            `DBT Ref Number   : ${dbt.ref_no || "Pending"}`,
            "------------------------------------------------------------"
        );
    }
    lines.push(`Generated On     : ${new Date().toLocaleString("en-IN")}`);

    const filename = `${b.token}_${type}_receipt.pdf`;
    if (window.jspdf && window.jspdf.jsPDF) {
        const doc = new window.jspdf.jsPDF();
        doc.setFillColor(6, 104, 73);
        doc.rect(0, 0, 210, 24, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text(lines[0], 14, 15);
        doc.setTextColor(20, 35, 25);
        doc.setFont("courier", "normal");
        doc.setFontSize(10.5);
        let y = 35;
        lines.slice(1).forEach(line => {
            doc.text(line, 14, y);
            y += 7;
        });
        doc.save(filename);
    } else {
        // Minimal pure-JS PDF fallback when offline
        const escaped = lines.map((l, i) => `BT /F1 11 Tf 40 ${760 - i * 18} Td (${l.replace(/[()\\]/g, "")}) Tj ET`).join("\n");
        const pdf = `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n4 0 obj << /Length ${escaped.length} >> stream\n${escaped}\nendstream endobj\n5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj\nxref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF`;
        const blob = new Blob([pdf], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
    showToast(`Downloaded ${filename}`);
}

// =========================================================
// UTILITIES
// =========================================================

function formatCurrency(val) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(val) || 0);
}

function formatDate(d) {
    if (!d) return "--";
    return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
}
