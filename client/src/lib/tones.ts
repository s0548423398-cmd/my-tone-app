export type ToneTab = "professional" | "creative" | "personal" | "social";

export interface Tone {
  id: string;
  label: string;
  hebrewLabel: string;
  icon: string;
  prompt: string;
  tab: ToneTab;
}

export const tabLabels: Record<ToneTab, string> = {
  professional: "מקצועי",
  creative: "יצירתי",
  personal: "אישי",
  social: "חברתי",
};

export type MosaicColor = "blue" | "rose" | "amber" | "emerald" | "indigo" | "violet" | "pink";

export const mosaicColors: MosaicColor[] = ["blue", "rose", "amber", "emerald", "indigo", "violet", "pink"];

export const mosaicStyles: Record<MosaicColor, { bg: string; border: string; text: string; darkBg: string; darkBorder: string; darkText: string }> = {
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    darkBg: "dark:bg-blue-950/40",
    darkBorder: "dark:border-blue-700/50",
    darkText: "dark:text-blue-300",
  },
  rose: {
    bg: "bg-rose-50",
    border: "border-rose-200",
    text: "text-rose-700",
    darkBg: "dark:bg-rose-950/40",
    darkBorder: "dark:border-rose-700/50",
    darkText: "dark:text-rose-300",
  },
  amber: {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    darkBg: "dark:bg-amber-950/40",
    darkBorder: "dark:border-amber-700/50",
    darkText: "dark:text-amber-300",
  },
  emerald: {
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    darkBg: "dark:bg-emerald-950/40",
    darkBorder: "dark:border-emerald-700/50",
    darkText: "dark:text-emerald-300",
  },
  indigo: {
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    text: "text-indigo-700",
    darkBg: "dark:bg-indigo-950/40",
    darkBorder: "dark:border-indigo-700/50",
    darkText: "dark:text-indigo-300",
  },
  violet: {
    bg: "bg-violet-50",
    border: "border-violet-200",
    text: "text-violet-700",
    darkBg: "dark:bg-violet-950/40",
    darkBorder: "dark:border-violet-700/50",
    darkText: "dark:text-violet-300",
  },
  pink: {
    bg: "bg-pink-50",
    border: "border-pink-200",
    text: "text-pink-700",
    darkBg: "dark:bg-pink-950/40",
    darkBorder: "dark:border-pink-700/50",
    darkText: "dark:text-pink-300",
  },
};

const tabMosaicPatterns: Record<ToneTab, number[]> = {
  professional: [0, 1, 2, 3, 4, 5, 6, 0, 1, 2],
  creative:     [3, 4, 5, 6, 0, 1, 2, 3, 4, 5],
  personal:     [6, 0, 1, 2, 3, 4, 5, 6, 0, 1],
  social:       [2, 5, 0, 4, 6, 1, 3, 5, 0, 6],
};

export function getMosaicColor(tab: ToneTab, index: number): MosaicColor {
  const pattern = tabMosaicPatterns[tab];
  return mosaicColors[pattern[index % pattern.length]];
}

export const tones: Tone[] = [
  // === PROFESSIONAL TAB ===
  {
    id: "professional",
    label: "Professional",
    hebrewLabel: "מקצועי",
    icon: "Briefcase",
    prompt: "שכתב את הטקסט הבא בטון מקצועי ועסקי. השתמש בשפה פורמלית, מדויקת ומכובדת המתאימה לסביבה עסקית.",
    tab: "professional",
  },
  {
    id: "formal",
    label: "Serious / Formal",
    hebrewLabel: "רציני / פורמלי",
    icon: "GraduationCap",
    prompt: "שכתב את הטקסט הבא בטון רציני ופורמלי. השתמש בשפה מכובדת, מדויקת וחגיגית.",
    tab: "professional",
  },
  {
    id: "academic",
    label: "Academic",
    hebrewLabel: "אקדמי",
    icon: "BookOpen",
    prompt: "שכתב את הטקסט הבא בשפה אקדמית גבוהה. השתמש במונחים מקצועיים, משפטים מורכבים וסגנון מדעי.",
    tab: "professional",
  },
  {
    id: "diplomatic",
    label: "Diplomatic",
    hebrewLabel: "דיפלומטי",
    icon: "Scale",
    prompt: "שכתב את הטקסט הבא בטון דיפלומטי ופוליטי. היה מאוזן, זהיר ומכבד את כל הצדדים.",
    tab: "professional",
  },
  {
    id: "elegant",
    label: "Elegant",
    hebrewLabel: "אלגנטי",
    icon: "Gem",
    prompt: "שכתב את הטקסט הבא בטון אלגנטי ומכובד. השתמש בשפה מעודנת, מלוטשת ומכובדת.",
    tab: "professional",
  },
  {
    id: "legal",
    label: "Legal",
    hebrewLabel: "משפטי",
    icon: "Gavel",
    prompt: "שכתב את הטקסט הבא בשפה משפטית מקצועית. השתמש במונחים משפטיים, ניסוח זהיר ומדויק, וסגנון רשמי המתאים למסמכים משפטיים.",
    tab: "professional",
  },
  {
    id: "scientific",
    label: "Scientific",
    hebrewLabel: "מדעי",
    icon: "FlaskConical",
    prompt: "שכתב את הטקסט הבא בשפה מדעית מדויקת. השתמש בטרמינולוגיה מדעית, ניסוח אובייקטיבי, והצגת עובדות בצורה שיטתית.",
    tab: "professional",
  },
  {
    id: "corporate",
    label: "Corporate",
    hebrewLabel: "תאגידי",
    icon: "Building2",
    prompt: "שכתב את הטקסט הבא בשפה תאגידית-ארגונית. השתמש בז'רגון עסקי, ביטויים ניהוליים, וטון שמתאים לתקשורת פנים-ארגונית מקצועית.",
    tab: "professional",
  },
  {
    id: "customer-support",
    label: "Customer Support",
    hebrewLabel: "שירות לקוחות",
    icon: "Headphones",
    prompt: "שכתב את הטקסט הבא בסגנון שירות לקוחות מקצועי. היה אדיב, סבלני, ממוקד פתרון, והצע עזרה בצורה חמה ומכבדת.",
    tab: "professional",
  },
  {
    id: "interview-prep",
    label: "Interview Prep",
    hebrewLabel: "הכנה לראיון",
    icon: "UserCheck",
    prompt: "שכתב את הטקסט הבא כתשובה מקצועית לראיון עבודה. נסח בצורה ברורה, ביטחונית ומשכנעת, תוך הדגשת יכולות וניסיון.",
    tab: "professional",
  },

  // === CREATIVE TAB ===
  {
    id: "funny",
    label: "Funny",
    hebrewLabel: "מצחיק",
    icon: "Laugh",
    prompt: "שכתב את הטקסט הבא בטון מצחיק והומוריסטי. הוסף הומור, משחקי מילים ונימה קלילה תוך שמירה על המסר.",
    tab: "creative",
  },
  {
    id: "sarcastic",
    label: "Sarcastic / Witty",
    hebrewLabel: "ציני / שנון",
    icon: "Sparkles",
    prompt: "שכתב את הטקסט הבא בטון ציני ושנון. השתמש באירוניה, סרקזם חכם ומילים חדות.",
    tab: "creative",
  },
  {
    id: "romantic",
    label: "Romantic / Poetic",
    hebrewLabel: "פיוטי / רומנטי",
    icon: "Feather",
    prompt: "שכתב את הטקסט הבא בטון פיוטי ורומנטי. השתמש בדימויים, מטאפורות ושפה ציורית.",
    tab: "creative",
  },
  {
    id: "storyteller",
    label: "Storyteller",
    hebrewLabel: "מספר סיפורים",
    icon: "BookText",
    prompt: "שכתב את הטקסט הבא בסגנון סיפורי מרתק. הפוך אותו לנרטיב עם פתיחה, אמצע וסוף, תוך שימוש בתיאורים חיים ודמויות.",
    tab: "creative",
  },
  {
    id: "dramatic",
    label: "Dramatic",
    hebrewLabel: "דרמטי",
    icon: "Theater",
    prompt: "שכתב את הטקסט הבא בטון דרמטי ותיאטרלי. הגזם בתיאורים, הוסף מתח ורגש, וכתוב כאילו זה מונולוג על הבמה.",
    tab: "creative",
  },
  {
    id: "biblical",
    label: "Biblical Hebrew",
    hebrewLabel: "עברית מקראית",
    icon: "ScrollText",
    prompt: "שכתב את הטקסט הבא בעברית מקראית עתיקה. השתמש בלשון התנ\"ך, ניסוחים ארכאיים, ומבנה משפטים תנ\"כי.",
    tab: "creative",
  },
  {
    id: "rhyming",
    label: "Rhyming",
    hebrewLabel: "מחורז",
    icon: "Music",
    prompt: "שכתב את הטקסט הבא בצורה מחורזת. צור חרוזים בעברית, קצב שירי, ומבנה של שיר או פזמון תוך שמירה על המסר.",
    tab: "creative",
  },
  {
    id: "minimalist",
    label: "Minimalist",
    hebrewLabel: "מינימליסטי",
    icon: "Minus",
    prompt: "שכתב את הטקסט הבא בסגנון מינימליסטי קיצוני. כל מילה חייבת להיות הכרחית. צור אפקט מקסימלי עם מינימום מילים.",
    tab: "creative",
  },
  {
    id: "news-reporter",
    label: "News Reporter",
    hebrewLabel: "כתב חדשות",
    icon: "Newspaper",
    prompt: "שכתב את הטקסט הבא בסגנון דיווח חדשותי. כתוב בגוף שלישי, בצורה עובדתית ואובייקטיבית, עם כותרת וליד כמו בכתבה.",
    tab: "creative",
  },
  {
    id: "philosophical",
    label: "Philosophical",
    hebrewLabel: "פילוסופי",
    icon: "Brain",
    prompt: "שכתב את הטקסט הבא בטון פילוסופי עמוק. הוסף שאלות קיומיות, הרהורים, ונקודת מבט רחבה על המשמעות העמוקה.",
    tab: "creative",
  },

  // === PERSONAL TAB ===
  {
    id: "empathetic",
    label: "Empathetic",
    hebrewLabel: "אמפתי / רגיש",
    icon: "Heart",
    prompt: "שכתב את הטקסט הבא בטון אמפתי ורגיש. הבע הבנה, חמלה ורגישות לרגשות הצד השני.",
    tab: "personal",
  },
  {
    id: "apologetic",
    label: "Apologetic",
    hebrewLabel: "מתנצל",
    icon: "HandHeart",
    prompt: "שכתב את הטקסט הבא בטון מתנצל. הבע חרטה, אחריות ורצון לתקן את המצב.",
    tab: "personal",
  },
  {
    id: "assertive",
    label: "Assertive",
    hebrewLabel: "אסרטיבי",
    icon: "Shield",
    prompt: "שכתב את הטקסט הבא בטון אסרטיבי, ברור ותקיף אך מכבד. הטקסט צריך לבטא ביטחון עצמי ועמדה ברורה.",
    tab: "personal",
  },
  {
    id: "firm",
    label: "Firm & Strict",
    hebrewLabel: "תקיף / סמכותי",
    icon: "ShieldAlert",
    prompt: "שכתב את הטקסט הבא בטון תקיף וסמכותי. הטקסט צריך לשדר כוח, החלטיות ואי-סובלנות כלפי התנהגות לא ראויה.",
    tab: "personal",
  },
  {
    id: "motivational",
    label: "Motivational",
    hebrewLabel: "מעודד ומדרבן",
    icon: "Rocket",
    prompt: "שכתב את הטקסט הבא בטון מעודד ומדרבן. הוסף אנרגיה חיובית, השראה ותחושת 'אפשר הכל'.",
    tab: "personal",
  },
  {
    id: "vent-cleanup",
    label: "Vent Cleanup",
    hebrewLabel: "ניקוי כעסים",
    icon: "Wind",
    prompt: "קח את הטקסט הזועם הזה והפוך אותו לטקסט ענייני, מכובד ובונה. הסר את הכעס אבל שמור על המסר המרכזי.",
    tab: "personal",
  },
  {
    id: "coaching",
    label: "Coaching",
    hebrewLabel: "אימון אישי",
    icon: "Compass",
    prompt: "שכתב את הטקסט הבא בסגנון מאמן אישי. שאל שאלות מכוונות, עודד חשיבה עצמאית, והצע כיווני פעולה מעצימים.",
    tab: "personal",
  },
  {
    id: "spiritual",
    label: "Spiritual",
    hebrewLabel: "רוחני",
    icon: "Sunrise",
    prompt: "שכתב את הטקסט הבא בטון רוחני ומעורר השראה. הוסף עומק רגשי, חוכמה פנימית, ותחושת שלווה ומשמעות.",
    tab: "personal",
  },
  {
    id: "skeptical",
    label: "Skeptical",
    hebrewLabel: "ספקני",
    icon: "SearchCheck",
    prompt: "שכתב את הטקסט הבא בטון ספקני וביקורתי. הטל ספק, שאל שאלות קשות, ודרוש הוכחות - אבל בצורה מכבדת.",
    tab: "personal",
  },
  {
    id: "simplistic",
    label: "Simplistic",
    hebrewLabel: "שפה פשוטה",
    icon: "Baby",
    prompt: "שכתב את הטקסט הבא בשפה פשוטה מאוד. השתמש במילים קצרות, משפטים פשוטים ושפה שכולם יכולים להבין.",
    tab: "personal",
  },

  // === SOCIAL TAB ===
  {
    id: "casual",
    label: "Casual / Slang",
    hebrewLabel: "קליל / סלנג",
    icon: "Coffee",
    prompt: "שכתב את הטקסט הבא בטון קליל ולא פורמלי. השתמש בסלנג ישראלי, שפה יומיומית ונימה חברית.",
    tab: "social",
  },
  {
    id: "persuasive",
    label: "Persuasive",
    hebrewLabel: "משכנע / מכירתי",
    icon: "Target",
    prompt: "שכתב את הטקסט הבא בטון משכנע ומכירתי. השתמש בטכניקות שכנוע, הדגש יתרונות וצור תחושת דחיפות.",
    tab: "social",
  },
  {
    id: "flattering",
    label: "Flattering",
    hebrewLabel: "מחמיא",
    icon: "Crown",
    prompt: "שכתב את הטקסט הבא בטון מחמיא ומתחנף. הוסף מחמאות, הערכה מוגזמת והאדרה.",
    tab: "social",
  },
  {
    id: "passive-aggressive",
    label: "Passive-Aggressive",
    hebrewLabel: "פסיבי-אגרסיבי",
    icon: "Smile",
    prompt: "שכתב את הטקסט הבא בטון פסיבי-אגרסיבי. הסתר ביקורת מאחורי מילים נחמדות לכאורה, עם עוקץ סמוי.",
    tab: "social",
  },
  {
    id: "succinct",
    label: "Short & Succinct",
    hebrewLabel: "קצר ולעניין",
    icon: "Minimize2",
    prompt: "שכתב את הטקסט הבא בצורה קצרה ותמציתית. לך ישר לעניין, ללא מילים מיותרות.",
    tab: "social",
  },
  {
    id: "sales-marketing",
    label: "Sales / Marketing",
    hebrewLabel: "שיווקי / מכירות",
    icon: "Megaphone",
    prompt: "שכתב את הטקסט הבא בסגנון שיווקי ומכירתי מקצועי. השתמש בכותרות מושכות, קריאות לפעולה, והדגשת ערך ייחודי.",
    tab: "social",
  },
  {
    id: "gen-z",
    label: "Gen Z Slang",
    hebrewLabel: "דור Z / סלנג",
    icon: "Zap",
    prompt: "שכתב את הטקסט הבא בסלנג של דור Z. השתמש בביטויים עכשוויים, קיצורים, ושפה צעירה ואינטרנטית בעברית.",
    tab: "social",
  },
  {
    id: "kids-friendly",
    label: "Kids-friendly",
    hebrewLabel: "ידידותי לילדים",
    icon: "Star",
    prompt: "שכתב את הטקסט הבא בשפה מתאימה לילדים. השתמש במילים פשוטות, משפטים קצרים, ונימה חמה ומעודדת שילדים יבינו.",
    tab: "social",
  },
  {
    id: "influencer",
    label: "Influencer",
    hebrewLabel: "אינפלואנסר",
    icon: "Smartphone",
    prompt: "שכתב את הטקסט הבא בסגנון אינפלואנסר ברשתות חברתיות. כתוב בצורה אישית, מרגשת, עם קריאה למעורבות ושיתוף.",
    tab: "social",
  },
  {
    id: "debating",
    label: "Debating",
    hebrewLabel: "ויכוח / דיבייט",
    icon: "Swords",
    prompt: "שכתב את הטקסט הבא בסגנון דיבייט משכנע. בנה טיעונים חזקים, השתמש בראיות, הפרך טענות נגד, והצג עמדה ברורה.",
    tab: "social",
  },
];
