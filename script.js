/* =========================================================
   MediXora Core Architecture
   - OOP: Abstraction, Encapsulation (#private), Composition
   - AI Classification & Cosine Similarity Vector Matching
   - Shared Relational Database (Users, Patients, Doctors, Orgs...)
   - n8n Webhook Event Dispatcher Simulation
   - Bilingual Support (AR RTL / EN LTR)
   - Paid Elderly & Family Care Subscription + AI Lab Image Scan
========================================================= */

// 1) ABSTRACTION: Base abstract class
class BaseEntity {
    #id;
    #createdAt;
    constructor(id, createdAt = new Date().toISOString()) {
        if (new.target === BaseEntity) {
            throw new Error("BaseEntity is abstract and cannot be instantiated directly.");
        }
        this.#id = id;
        this.#createdAt = createdAt;
    }
    get id() { return this.#id; }
    get createdAt() { return this.#createdAt; }
    toJSON() { throw new Error("Subclasses must implement toJSON()"); }
}

// 2) ENCAPSULATION: User class with private fields
class UserAccount extends BaseEntity {
    #password;
    constructor({ id, name, email, password, role, phone }) {
        super(id);
        this.name = name;
        this.email = email;
        this.#password = password;
        this.role = role; // patient | doctor | org | admin
        this.phone = phone;
    }
    verifyPassword(pw) { return this.#password === pw; }
    getPublicProfile() {
        return { id: this.id, name: this.name, email: this.email, role: this.role, phone: this.phone };
    }
    toJSON() { return this.getPublicProfile(); }
}

// 3) AI CLASSIFICATION & VECTOR MATCHING ENGINE
const MedicalAIEngine = {
    // Keyword vectors: [Cardiology, Diabetes/Endocrine, Lab/Blood, Radiology/Bone]
    categoryVectors: {
        cardiology:    [1.0, 0.1, 0.2, 0.0],
        endocrinology: [0.1, 1.0, 0.4, 0.0],
        laboratory:    [0.2, 0.4, 1.0, 0.1],
        orthopedics:   [0.0, 0.0, 0.1, 1.0]
    },

    // Convert text report/symptoms into feature vector
    textToVector(text = "") {
        const t = text.toLowerCase();
        const v = [0.1, 0.1, 0.1, 0.1];
        if (/(قلب|ضغط|رسم قلب|ecg|heart|bp|cardio|chest)/.test(t)) v[0] += 1.2;
        if (/(سكر|تراكمي|انسولين|hba1c|sugar|diabetes|glucose|thyroid)/.test(t)) v[1] += 1.2;
        if (/(تحليل|دم|صورة دم|cbc|lab|blood|vitamin|فيتامين|كوليسترول)/.test(t)) v[2] += 1.2;
        if (/(أشعة|عظام|كسر|مفصل|x-ray|mri|bone|ortho|spine)/.test(t)) v[3] += 1.2;
        return v;
    },

    // Cosine Similarity Algorithm
    cosineSimilarity(vecA, vecB) {
        let dot = 0, magA = 0, magB = 0;
        for (let i = 0; i < vecA.length; i++) {
            dot += vecA[i] * vecB[i];
            magA += vecA[i] ** 2;
            magB += vecB[i] ** 2;
        }
        return (magA && magB) ? +(dot / (Math.sqrt(magA) * Math.sqrt(magB))).toFixed(2) : 0;
    },

    // Classify report & generate demo extracted data
    classifyReport(title, content) {
        const vec = this.textToVector(`${title} ${content}`);
        let bestCat = "laboratory", bestScore = -1;
        for (const [cat, cVec] of Object.entries(this.categoryVectors)) {
            const score = this.cosineSimilarity(vec, cVec);
            if (score > bestScore) { bestScore = score; bestCat = cat; }
        }
        const summaries = {
            cardiology: "تحليل تجريبي: رصد مؤشرات تتعلق بصحة القلب وضغط الدم. يُنصح بمراجعة طبيب قلب.",
            endocrinology: "تحليل تجريبي: رصد قيم متعلقة بمستوى السكر أو الغدد. يتطلب تقييم استشاري باطنة/سكر.",
            laboratory: "تحليل تجريبي: بيانات مخبرية عامة (مثل صورة الدم). يرجى عرضها على الطبيب المختص.",
            orthopedics: "تحليل تجريبي: ملاحظات مرتبطة بالعظام أو الأشعة. يتطلب فحصاً سريرياً."
        };
        return {
            category: bestCat,
            confidence: Math.round(bestScore * 100),
            vector: vec,
            extractedData: { detectedKeywords: bestCat, estimatedPriority: bestScore > 0.75 ? "High" : "Normal" },
            demoExplanation: summaries[bestCat] + " (هذا نموذج تجريبي للتوضيح، ولا يمثل تشخيصاً أو تحليلاً طبياً حقيقياً.)"
        };
    },

    // Match best doctor to patient using Vector Similarity
    matchDoctors(patientText, doctors) {
        const pVec = this.textToVector(patientText);
        return doctors.map(d => ({
            doctor: d,
            score: Math.round(this.cosineSimilarity(pVec, d.vector || [0.5, 0.5, 0.5, 0.5]) * 100)
        })).sort((a, b) => b.score - a.score);
    }
};

// 4) COMPOSITION: Composed MedicalCase object combining related records
class MedicalCase {
    constructor(patient, doctor, org, records = [], plans = [], medications = []) {
        this.patient = patient;
        this.doctor = doctor;
        this.organization = org;
        this.records = records;
        this.plans = plans;
        this.medications = medications;
    }
    getSummary() {
        return {
            patientName: this.patient?.name,
            doctorName: this.doctor?.name || "Unassigned",
            orgName: this.organization?.name || "Unassigned",
            recordsCount: this.records.length,
            activePlans: this.plans.length,
            medsCount: this.medications.length
        };
    }
}

// 5) n8n Webhook Dispatcher (Simulation)
function triggerN8nWebhook(eventName, payload) {
    const db = getDB();
    const log = {
        id: "EVT-" + Date.now(),
        event: eventName,
        webhookUrl: "https://n8n.medixora-demo.local/webhook/" + eventName,
        payload,
        timestamp: new Date().toLocaleString()
    };
    db.activityLogs.unshift(log);
    saveDB(db);
    console.log("[n8n Webhook Dispatched]", log);
}

// 6) SHARED RELATIONAL DATABASE (Seeded Demo Data)
const DB_KEY = "medixora_db_v1";
const SESSION_KEY = "medixora_session_v1";
const LANG_KEY = "medixora_lang_v1";

function seedDatabase() {
    return {
        users: [
            { id: "U-PAT-1", name: "أحمد محمود (تجريبي)", email: "patient@medixora.demo", role: "patient", phone: "01000000001" },
            { id: "U-DOC-1", name: "د. سارة خالد", email: "doctor@medixora.demo", role: "doctor", phone: "01000000002" },
            { id: "U-DOC-2", name: "د. كريم حسن", email: "karim@medixora.demo", role: "doctor", phone: "01000000003" },
            { id: "U-ORG-1", name: "مستشفى النور التخصصي", email: "org@medixora.demo", role: "org", phone: "0653000000" },
            { id: "U-ADM-1", name: "مدير النظام", email: "admin@medixora.demo", role: "admin", phone: "01000000099" }
        ],
        patients: [
            {
                id: "P-1",
                userId: "U-PAT-1",
                name: "أحمد محمود",
                age: 58,
                gender: "Male",
                medicalHistory: "ضغط دم مرتفع، متابعة سكر تراكمي HbA1c",
                conditionText: "قلب ضغط سكر تحليل دم",
                elderlySubActive: false,
                familyMembers: [{ name: "يوسف أحمد", relation: "ابن", phone: "01012345678" }]
            }
        ],
        doctors: [
            { id: "D-1", userId: "U-DOC-1", name: "د. سارة خالد", specialty: "القلب والأوعية الدموية", vector: [1.0, 0.3, 0.4, 0.0], orgId: "O-1" },
            { id: "D-2", userId: "U-DOC-2", name: "د. كريم حسن", specialty: "الباطنة والسكري", vector: [0.3, 1.0, 0.6, 0.0], orgId: "O-1" }
        ],
        organizations: [
            { id: "O-1", userId: "U-ORG-1", name: "مستشفى النور التخصصي", type: "Hospital", phone: "0653000000", city: "الغردقة", status: "Approved" }
        ],
        patientOrganizations: [{ patientId: "P-1", orgId: "O-1", status: "Linked" }],
        patientDoctors: [{ patientId: "P-1", doctorId: "D-1", status: "Linked" }],
        medicalRecords: [
            {
                id: "R-101",
                patientId: "P-1",
                title: "تحليل سكر تراكمي وضغط دم",
                type: "Lab Report",
                fileName: "lab_hba1c_demo.pdf",
                content: "تحليل سكر تراكمي HbA1c 6.8 وقياس ضغط دم 135/85",
                uploadDate: "2026-12-10",
                status: "Waiting Doctor Review",
                aiResult: MedicalAIEngine.classifyReport("تحليل سكر تراكمي", "HbA1c 6.8 ضغط دم")
            }
        ],
        medicalReviews: [],
        treatmentPlans: [
            {
                id: "TP-1",
                patientId: "P-1",
                doctorId: "D-1",
                name: "خطة متابعة الضغط الدورية",
                instructions: "قياس الضغط صباحاً ومساءً وتقليل الملح.",
                startDate: "2026-12-01",
                nextReviewDate: "2026-12-30",
                status: "Active"
            }
        ],
        medications: [
            {
                id: "M-1",
                patientId: "P-1",
                name: "Concor 5mg (تجريبي)",
                dose: "قرص واحد",
                frequency: "مرة يومياً صباحاً",
                startDate: "2026-12-01",
                endDate: "2027-03-01",
                instructions: "بعد الإفطار",
                takenToday: false
            }
        ],
        appointments: [
            {
                id: "A-1",
                patientId: "P-1",
                doctorId: "D-1",
                orgId: "O-1",
                date: "2026-12-22 10:30",
                status: "Confirmed",
                reason: "مراجعة دورية للضغط"
            }
        ],
        notifications: [
            { id: "N-1", role: "doctor", message: "تم رفع تقرير طبي جديد من المريض أحمد محمود.", date: "2026-12-10", read: false },
            { id: "N-2", role: "patient", message: "تذكير: موعدك القادم في مستشفى النور يوم 2026-12-22.", date: "2026-12-18", read: false }
        ],
        activityLogs: [
            { id: "EVT-1", event: "system_initialized", webhookUrl: "local", payload: { status: "ok" }, timestamp: "2026-12-18" }
        ]
    };
}

function getDB() {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
        const seeded = seedDatabase();
        localStorage.setItem(DB_KEY, JSON.stringify(seeded));
        return seeded;
    }
    return JSON.parse(raw);
}

function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function resetDemoDB() {
    localStorage.setItem(DB_KEY, JSON.stringify(seedDatabase()));
    alert(getLang() === "ar" ? "تمت إعادة ضبط البيانات التجريبية بنجاح." : "Demo database reset successfully.");
    location.reload();
}

function addNotification(role, message) {
    const db = getDB();
    db.notifications.unshift({
        id: "N-" + Date.now(),
        role,
        message,
        date: new Date().toISOString().split("T")[0],
        read: false
    });
    saveDB(db);
}

// 7) AUTHENTICATION & SESSION
function loginAs(userId) {
    const db = getDB();
    const user = db.users.find(u => u.id === userId);
    if (!user) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    window.location.href = "dashboard.html";
}

function getCurrentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
}

// 8) BILINGUAL (RTL / LTR) SYSTEM
const I18N = {
    ar: {
        tagline: "الرعاية الذكية، كل شيء في مكان واحد",
        heroDesc: "منصة ذكية مترابطة لإدارة رحلة المريض الصحية، تربط المرضى والأطباء والعيادات والمستشفيات مع نموذج ذكاء اصطناعي تجريبي وتكامل جاهز لـ n8n.",
        loginBtn: "تسجيل الدخول السريع",
        langBtn: "English",
        logout: "تسجيل الخروج"
    },
    en: {
        tagline: "Smart Care. All in One Place.",
        heroDesc: "A connected smart platform managing the full patient journey, linking patients, doctors, clinics & hospitals with demo AI and n8n automation hooks.",
        loginBtn: "Quick Demo Login",
        langBtn: "العربية",
        logout: "Logout"
    }
};

function getLang() { return localStorage.getItem(LANG_KEY) || "ar"; }

function toggleLanguage() {
    const next = getLang() === "ar" ? "en" : "ar";
    localStorage.setItem(LANG_KEY, next);
    applyLanguage();
    if (typeof renderDashboard === "function") renderDashboard();
}

function applyLanguage() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (I18N[lang][key]) el.textContent = I18N[lang][key];
    });
}

function syncElderlyModeFromDB() {
    const db = getDB();
    const active = !!db.patients?.[0]?.elderlySubActive;
    document.body.classList.toggle("elderly-mode", active);
}

// 9) PAID SUBSCRIPTION: ELDERLY & FAMILY CARE
function toggleElderlySubscription() {
    const db = getDB();
    const p = db.patients[0];
    p.elderlySubActive = !p.elderlySubActive;
    saveDB(db);
    syncElderlyModeFromDB();
    triggerN8nWebhook(
        p.elderlySubActive ? "subscription_activated" : "subscription_cancelled",
        { plan: "Elderly & Family Care", patientId: p.id }
    );
    if (typeof renderDashboard === "function") renderDashboard();
}

// 10) AI LAB IMAGE SCAN (DEMO OCR / VISION)
function handleLabImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById("labPreview");
        if (preview) {
            preview.src = e.target.result;
            preview.style.display = "block";
        }
        const statusEl = document.getElementById("aiImageResult");
        if (statusEl) {
            statusEl.innerHTML = `
                <div style="padding:1rem; background:#fff; border-radius:8px; border:1px solid var(--border); margin-top:10px;">
                    <b>🔍 قراءة الصورة (${file.name}) عبر AI Vision (تجريبي)</b>
                    <hr style="margin:8px 0; border-color:var(--border);">
                    <p><b>البيانات المستخرجة (Demo OCR):</b></p>
                    <ul style="margin-inline-start:1.2rem; font-size:0.92rem;">
                        <li><b>HbA1c (السكر التراكمي):</b> 6.4% — مؤشر يحتاج متابعة بسيطة.</li>
                        <li><b>Blood Pressure (ضغط الدم):</b> 130/85 mmHg — طبيعي مائل للارتفاع.</li>
                    </ul>
                    <p style="margin-top:8px; color:var(--primary); font-size:0.9rem;">
                        <b>معناه المبدئي:</b> ده شرح تجريبي يوضح شكل قراءة التحليل عند ربط Vision API حقيقي؛ يُنصح بعرض الصورة على الطبيب المشرف.
                    </p>
                </div>
            `;
            triggerN8nWebhook("ai_lab_image_scanned", { fileName: file.name, type: file.type });
        }
    };
    reader.readAsDataURL(file);
}

document.addEventListener("DOMContentLoaded", () => {
    applyLanguage();
    syncElderlyModeFromDB();
});