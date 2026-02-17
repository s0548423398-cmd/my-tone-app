export interface Tone {
  id: string;
  label: string;
  hebrewLabel: string;
  icon: string;
  prompt: string;
}

export const tones: Tone[] = [
  {
    id: "assertive",
    label: "Assertive",
    hebrewLabel: "אסרטיבי",
    icon: "Shield",
    prompt: "שכתב את הטקסט הבא בטון אסרטיבי, ברור ותקיף אך מכבד. הטקסט צריך לבטא ביטחון עצמי ועמדה ברורה.",
  },
  {
    id: "professional",
    label: "Professional",
    hebrewLabel: "מקצועי",
    icon: "Briefcase",
    prompt: "שכתב את הטקסט הבא בטון מקצועי ועסקי. השתמש בשפה פורמלית, מדויקת ומכובדת המתאימה לסביבה עסקית.",
  },
  {
    id: "empathetic",
    label: "Empathetic",
    hebrewLabel: "אמפתי / רגיש",
    icon: "Heart",
    prompt: "שכתב את הטקסט הבא בטון אמפתי ורגיש. הבע הבנה, חמלה ורגישות לרגשות הצד השני.",
  },
  {
    id: "funny",
    label: "Funny",
    hebrewLabel: "מצחיק",
    icon: "Laugh",
    prompt: "שכתב את הטקסט הבא בטון מצחיק והומוריסטי. הוסף הומור, משחקי מילים ונימה קלילה תוך שמירה על המסר.",
  },
  {
    id: "formal",
    label: "Serious / Formal",
    hebrewLabel: "רציני / פורמלי",
    icon: "GraduationCap",
    prompt: "שכתב את הטקסט הבא בטון רציני ופורמלי. השתמש בשפה מכובדת, מדויקת וחגיגית.",
  },
  {
    id: "firm",
    label: "Firm & Strict",
    hebrewLabel: "תקיף / סמכותי",
    icon: "Gavel",
    prompt: "שכתב את הטקסט הבא בטון תקיף וסמכותי. הטקסט צריך לשדר כוח, החלטיות ואי-סובלנות כלפי התנהגות לא ראויה.",
  },
  {
    id: "apologetic",
    label: "Apologetic",
    hebrewLabel: "מתנצל",
    icon: "HandHeart",
    prompt: "שכתב את הטקסט הבא בטון מתנצל. הבע חרטה, אחריות ורצון לתקן את המצב.",
  },
  {
    id: "sarcastic",
    label: "Sarcastic / Witty",
    hebrewLabel: "ציני / שנון",
    icon: "Sparkles",
    prompt: "שכתב את הטקסט הבא בטון ציני ושנון. השתמש באירוניה, סרקזם חכם ומילים חדות.",
  },
  {
    id: "succinct",
    label: "Short & Succinct",
    hebrewLabel: "קצר ולעניין",
    icon: "Minimize2",
    prompt: "שכתב את הטקסט הבא בצורה קצרה ותמציתית. לך ישר לעניין, ללא מילים מיותרות.",
  },
  {
    id: "flattering",
    label: "Flattering",
    hebrewLabel: "מחמיא",
    icon: "Crown",
    prompt: "שכתב את הטקסט הבא בטון מחמיא ומתחנף. הוסף מחמאות, הערכה מוגזמת והאדרה.",
  },
  {
    id: "romantic",
    label: "Romantic / Poetic",
    hebrewLabel: "פיוטי / רומנטי",
    icon: "Feather",
    prompt: "שכתב את הטקסט הבא בטון פיוטי ורומנטי. השתמש בדימויים, מטאפורות ושפה ציורית.",
  },
  {
    id: "casual",
    label: "Casual / Slang",
    hebrewLabel: "קליל / סלנג",
    icon: "Coffee",
    prompt: "שכתב את הטקסט הבא בטון קליל ולא פורמלי. השתמש בסלנג ישראלי, שפה יומיומית ונימה חברית.",
  },
  {
    id: "academic",
    label: "Academic",
    hebrewLabel: "אקדמי / שפה גבוהה",
    icon: "BookOpen",
    prompt: "שכתב את הטקסט הבא בשפה אקדמית גבוהה. השתמש במונחים מקצועיים, משפטים מורכבים וסגנון מדעי.",
  },
  {
    id: "diplomatic",
    label: "Diplomatic",
    hebrewLabel: "דיפלומטי",
    icon: "Scale",
    prompt: "שכתב את הטקסט הבא בטון דיפלומטי ופוליטי. היה מאוזן, זהיר ומכבד את כל הצדדים.",
  },
  {
    id: "persuasive",
    label: "Persuasive",
    hebrewLabel: "משכנע / מכירתי",
    icon: "Target",
    prompt: "שכתב את הטקסט הבא בטון משכנע ומכירתי. השתמש בטכניקות שכנוע, הדגש יתרונות וצור תחושת דחיפות.",
  },
  {
    id: "passive-aggressive",
    label: "Passive-Aggressive",
    hebrewLabel: "פסיבי-אגרסיבי",
    icon: "Smile",
    prompt: "שכתב את הטקסט הבא בטון פסיבי-אגרסיבי. הסתר ביקורת מאחורי מילים נחמדות לכאורה, עם עוקץ סמוי.",
  },
  {
    id: "simplistic",
    label: "Simplistic",
    hebrewLabel: "שפה פשוטה מאוד",
    icon: "Baby",
    prompt: "שכתב את הטקסט הבא בשפה פשוטה מאוד. השתמש במילים קצרות, משפטים פשוטים ושפה שכולם יכולים להבין.",
  },
  {
    id: "elegant",
    label: "Elegant",
    hebrewLabel: "אלגנטי ומכובד",
    icon: "Gem",
    prompt: "שכתב את הטקסט הבא בטון אלגנטי ומכובד. השתמש בשפה מעודנת, מלוטשת ומכובדת.",
  },
  {
    id: "vent-cleanup",
    label: "Vent Cleanup",
    hebrewLabel: "ניקוי כעסים",
    icon: "Wind",
    prompt: "קח את הטקסט הזועם הזה והפוך אותו לטקסט ענייני, מכובד ובונה. הסר את הכעס אבל שמור על המסר המרכזי.",
  },
  {
    id: "motivational",
    label: "Motivational",
    hebrewLabel: "מעודד ומדרבן",
    icon: "Rocket",
    prompt: "שכתב את הטקסט הבא בטון מעודד ומדרבן. הוסף אנרגיה חיובית, השראה ותחושת \'אפשר הכל\'.",
  },
];
