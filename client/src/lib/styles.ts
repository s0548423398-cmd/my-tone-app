export interface WritingStyle {
  id: string;
  label: string;
  prompt: string;
}

export const writingStyles: WritingStyle[] = [
  { id: "funny", label: "מצחיק", prompt: "הוסף הומור, משחקי מילים ונימה קלילה" },
  { id: "diplomatic", label: "דיפלומטי", prompt: "היה מאוזן, זהיר ומכבד את כל הצדדים" },
  { id: "spiritual", label: "רוחני", prompt: "הוסף עומק רגשי, חוכמה פנימית ותחושת משמעות" },
  { id: "professional", label: "מקצועי", prompt: "השתמש בשפה פורמלית, מדויקת ומכובדת" },
  { id: "romantic", label: "רומנטי", prompt: "השתמש בדימויים, מטאפורות ושפה ציורית" },
  { id: "empathetic", label: "אמפתי", prompt: "הבע הבנה, חמלה ורגישות לרגשות" },
  { id: "persuasive", label: "משכנע", prompt: "השתמש בטכניקות שכנוע והדגש יתרונות" },
  { id: "casual", label: "קליל", prompt: "השתמש בשפה יומיומית, חברית ולא פורמלית" },
  { id: "assertive", label: "אסרטיבי", prompt: "בטא ביטחון עצמי ועמדה ברורה אך מכבדת" },
  { id: "formal", label: "פורמלי", prompt: "השתמש בשפה רשמית, מכובדת וחגיגית" },
  { id: "motivational", label: "מעודד", prompt: "הוסף אנרגיה חיובית, השראה ותחושת אפשר הכל" },
  { id: "sarcastic", label: "ציני", prompt: "השתמש באירוניה, סרקזם חכם ומילים חדות" },
  { id: "simple", label: "פשוט", prompt: "השתמש במילים קצרות ומשפטים פשוטים שכולם מבינים" },
  { id: "dramatic", label: "דרמטי", prompt: "הגזם בתיאורים, הוסף מתח ורגש" },
  { id: "elegant", label: "אלגנטי", prompt: "השתמש בשפה מעודנת, מלוטשת ומכובדת" },
  { id: "storytelling", label: "סיפורי", prompt: "כתוב בסגנון נרטיבי עם תיאורים חיים ודמויות" },
];

export const lengthOptions = [
  { id: "short" as const, label: "קצר" },
  { id: "normal" as const, label: "רגיל" },
  { id: "detailed" as const, label: "מפורט" },
] as const;

export type LengthOption = "short" | "normal" | "detailed";
