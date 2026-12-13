// Small dictionary for the main interface. Reading content is never translated here.
const dict = {
  en: {
    tagline: "Your Content. Your Way. Accessible to Everyone.",
    "nav.home": "Home",
    "nav.dashboard": "Dashboard",
    "nav.upload": "Upload",
    "nav.reader": "Smart Reader",
    "nav.focus": "Focus Tools",
    "nav.audio": "Audio Player",
    "nav.accessibility": "Accessibility",
    "nav.preferences": "Preferences",
    "cta.start": "Get Started",
    "cta.login": "Log in",
    "cta.signup": "Sign up",
    "hero.title": "Make Reading Easier. Make Understanding Clearer.",
    "hero.sub":
      "Clarity Studio adapts any document to the way you read: adjustable text, focus tools, read-aloud with word highlighting and an assistant that stays beside your document.",
    "dash.welcome": "Welcome back",
    "dash.sub": "Pick up where you left off or open a reading tool.",
  },
  ar: {
    tagline: "محتواك. بطريقتك. متاح للجميع.",
    "nav.home": "الرئيسية",
    "nav.dashboard": "لوحة التحكم",
    "nav.upload": "رفع مستند",
    "nav.reader": "القارئ الذكي",
    "nav.focus": "أدوات التركيز",
    "nav.audio": "مشغّل الصوت",
    "nav.accessibility": "سهولة الوصول",
    "nav.preferences": "التفضيلات",
    "cta.start": "ابدأ الآن",
    "cta.login": "تسجيل الدخول",
    "cta.signup": "إنشاء حساب",
    "hero.title": "اجعل القراءة أسهل. اجعل الفهم أوضح.",
    "hero.sub":
      "يكيّف كلاريتي ستوديو أي مستند مع طريقتك في القراءة: نص قابل للتخصيص، أدوات تركيز، قراءة بصوت عالٍ مع تمييز الكلمات، ومساعد بجانب مستندك.",
    "dash.welcome": "مرحباً بعودتك",
    "dash.sub": "أكمل من حيث توقفت أو افتح إحدى أدوات القراءة.",
  },
};

export const makeT = (lang) => (key) => dict[lang]?.[key] ?? dict.en[key] ?? key;
