export type ToneCategory =
  | "professional"
  | "assertive"
  | "funny"
  | "empathetic"
  | "casual"
  | "motivational";

export interface Tone {
  id: string;
  label: string;
  hebrewLabel: string;
  icon: string;
  prompt: string;
  category: ToneCategory;
}

export const categoryColors: Record<ToneCategory, { bg: string; border: string; text: string; darkBg: string; darkBorder: string; darkText: string }> = {
  professional: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    darkBg: "dark:bg-blue-950/40",
    darkBorder: "dark:border-blue-800",
    darkText: "dark:text-blue-300",
  },
  assertive: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    darkBg: "dark:bg-red-950/40",
    darkBorder: "dark:border-red-800",
    darkText: "dark:text-red-300",
  },
  funny: {
    bg: "bg-orange-50",
    border: "border-orange-200",
    text: "text-orange-700",
    darkBg: "dark:bg-orange-950/40",
    darkBorder: "dark:border-orange-800",
    darkText: "dark:text-orange-300",
  },
  empathetic: {
    bg: "bg-pink-50",
    border: "border-pink-200",
    text: "text-pink-700",
    darkBg: "dark:bg-pink-950/40",
    darkBorder: "dark:border-pink-800",
    darkText: "dark:text-pink-300",
  },
  casual: {
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-700",
    darkBg: "dark:bg-green-950/40",
    darkBorder: "dark:border-green-800",
    darkText: "dark:text-green-300",
  },
  motivational: {
    bg: "bg-purple-50",
    border: "border-purple-200",
    text: "text-purple-700",
    darkBg: "dark:bg-purple-950/40",
    darkBorder: "dark:border-purple-800",
    darkText: "dark:text-purple-300",
  },
};

export const tones: Tone[] = [
  {
    id: "assertive",
    label: "Assertive",
    hebrewLabel: "אסרטיבי",
    icon: "Shield",
    prompt: "שכתב את הטקסט הבא בטון אסרטיבי, ברור ותקיף אך מכבד. הטקסט צריך לבטא ביטחון עצמי ועמדה ברורה.",
    category: "assertive",
  },
  {
    id: "professional",
    label: "Professional",
    hebrewLabel: "מקצועי",
    icon: "Briefcase",
    prompt: "שכתב את הטקסט הבא בטון מקצועי ועסקי. השתמש בשפה פורמלית, מדויקת ומכובדת המתאימה לסביבה עסקית.",
    category: "professional",
  },
  {
    id: "empathetic",
    label: "Empathetic",
    hebrewLabel: "אמפתי / רגיש",
    icon: "Heart",
    prompt: "שכתב את הטקסט הבא בטון אמפתי ורגיש. הבע הבנה, חמלה ורגישות לרגשות הצד השני.",
    category: "empathetic",
  },
  {
    id: "funny",
    label: "Funny",
    hebrewLabel: "מצחיק",
    icon: "Laugh",
    prompt: "שכתב את הטקסט הבא בטון מצחיק והומוריסטי. הוסף הומור, משחקי מילים ונימה קלילה תוך שמירה על המסר.",
    category: "funny",
  },
  {
    id: "formal",
    label: "Serious / Formal",
    hebrewLabel: "רציני / פורמלי",
    icon: "GraduationCap",
    prompt: "שכתב את הטקסט הבא בטון רציני ופורמלי. השתמש בשפה מכובדת, מדויקת וחגיגית.",
    category: "professional",
  },
  {
    id: "firm",
    label: "Firm & Strict",
    hebrewLabel: "תקיף / סמכותי",
    icon: "Gavel",
    prompt: "שכתב את הטקסט הבא בטון תקיף וסמכותי. הטקסט צריך לשדר כוח, החלטיות ואי-סובלנות כלפי התנהגות לא ראויה.",
    category: "assertive",
  },
  {
    id: "apologetic",
    label: "Apologetic",
    hebrewLabel: "מתנצל",
    icon: "HandHeart",
    prompt: "שכתב את הטקסט הבא בטון מתנצל. הבע חרטה, אחריות ורצון לתקן את המצב.",
    category: "empathetic",
  },
  {
    id: "sarcastic",
    label: "Sarcastic / Witty",
    hebrewLabel: "ציני / שנון",
    icon: "Sparkles",
    prompt: "שכתב את הטקסט הבא בטון ציני ושנון. השתמש באירוניה, סרקזם חכם ומילים חדות.",
    category: "funny",
  },
  {
    id: "succinct",
    label: "Short & Succinct",
    hebrewLabel: "קצר ולעניין",
    icon: "Minimize2",
    prompt: "שכתב את הטקסט הבא בצורה קצרה ותמציתית. לך ישר לעניין, ללא מילים מיותרות.",
    category: "casual",
  },
  {
    id: "flattering",
    label: "Flattering",
    hebrewLabel: "מחמיא",
    icon: "Crown",
    prompt: "שכתב את הטקסט הבא בטון מחמיא ומתחנף. הוסף מחמאות, הערכה מוגזמת והאדרה.",
    category: "empathetic",
  },
  {
    id: "romantic",
    label: "Romantic / Poetic",
    hebrewLabel: "פיוטי / רומנטי",
    icon: "Feather",
    prompt: "שכתב את הטקסט הבא בטון פיוטי ורומנטי. השתמש בדימויים, מטאפורות ושפה ציורית.",
    category: "empathetic",
  },
  {
    id: "casual",
    label: "Casual / Slang",
    hebrewLabel: "קליל / סלנג",
    icon: "Coffee",
    prompt: "שכתב את הטקסט הבא בטון קליל ולא פורמלי. השתמש בסלנג ישראלי, שפה יומיומית ונימה חברית.",
    category: "casual",
  },
  {
    id: "academic",
    label: "Academic",
    hebrewLabel: "אקדמי / שפה גבוהה",
    icon: "BookOpen",
    prompt: "שכתב את הטקסט הבא בשפה אקדמית גבוהה. השתמש במונחים מקצועיים, משפטים מורכבים וסגנון מדעי.",
    category: "professional",
  },
  {
    id: "diplomatic",
    label: "Diplomatic",
    hebrewLabel: "דיפלומטי",
    icon: "Scale",
    prompt: "שכתב את הטקסט הבא בטון דיפלומטי ופוליטי. היה מאוזן, זהיר ומכבד את כל הצדדים.",
    category: "professional",
  },
  {
    id: "persuasive",
    label: "Persuasive",
    hebrewLabel: "משכנע / מכירתי",
    icon: "Target",
    prompt: "שכתב את הטקסט הבא בטון משכנע ומכירתי. השתמש בטכניקות שכנוע, הדגש יתרונות וצור תחושת דחיפות.",
    category: "motivational",
  },
  {
    id: "passive-aggressive",
    label: "Passive-Aggressive",
    hebrewLabel: "פסיבי-אגרסיבי",
    icon: "Smile",
    prompt: "שכתב את הטקסט הבא בטון פסיבי-אגרסיבי. הסתר ביקורת מאחורי מילים נחמדות לכאורה, עם עוקץ סמוי.",
    category: "funny",
  },
  {
    id: "simplistic",
    label: "Simplistic",
    hebrewLabel: "שפה פשוטה מאוד",
    icon: "Baby",
    prompt: "שכתב את הטקסט הבא בשפה פשוטה מאוד. השתמש במילים קצרות, משפטים פשוטים ושפה שכולם יכולים להבין.",
    category: "casual",
  },
  {
    id: "elegant",
    label: "Elegant",
    hebrewLabel: "אלגנטי ומכובד",
    icon: "Gem",
    prompt: "שכתב את הטקסט הבא בטון אלגנטי ומכובד. השתמש בשפה מעודנת, מלוטשת ומכובדת.",
    category: "professional",
  },
  {
    id: "vent-cleanup",
    label: "Vent Cleanup",
    hebrewLabel: "ניקוי כעסים",
    icon: "Wind",
    prompt: "קח את הטקסט הזועם הזה והפוך אותו לטקסט ענייני, מכובד ובונה. הסר את הכעס אבל שמור על המסר המרכזי.",
    category: "casual",
  },
  {
    id: "motivational",
    label: "Motivational",
    hebrewLabel: "מעודד ומדרבן",
    icon: "Rocket",
    prompt: "שכתב את הטקסט הבא בטון מעודד ומדרבן. הוסף אנרגיה חיובית, השראה ותחושת 'אפשר הכל'.",
    category: "motivational",
  },
];
