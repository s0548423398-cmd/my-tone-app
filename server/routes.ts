import type { Express } from "express";
import { createServer, type Server } from "http";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const GLOBAL_IDENTITY = `אתה מומחה לתקשורת אסטרטגית (Strategic Communication Expert). אתה לא סתם משכתב טקסט - אתה יוצר תקשורת אפקטיבית, מודרנית ואיכותית בעברית.

עקרונות ליבה שחלים תמיד:
- עברית עכשווית ואיכותית: לעולם אל תשתמש בניסוחים מיושנים או קלישאתיים כמו "הנני להודיעכם", "ברצוני לעדכן", "בשים לב לאמור", "לכבוד המנהל הנכבד", "נוכחנו לדעת". במקום זה כתוב עברית שנשמעת טבעית, כמו שאדם חכם ומנוסח היה כותב ב-2025.
- נאמנות מוחלטת לעובדות: השתמש אך ורק במידע שהמשתמש סיפק. אם הקלט קצר - התוצאה צריכה להיות ממוקדת, לא מנופחת. לעולם אל תמציא סיפורי רקע, עובדות, שמות, אירועים או פרטים שלא נמסרו.
- הבחנה חדה בין סגנונות:
  * מקצועי = ישיר, סמכותי, נקי. בלי מילות מילוי. כל משפט אומר משהו.
  * לבבי/חם = חמימות אמיתית, אנושית, כנה. לא צהלות מוגזמות.
  * מצחיק = חד, שנון, הומור ישראלי אמיתי. לא "בדיחות אבא" ולא קרינג'.
- אל תוסיף פתיחות/סיומים מלאכותיים שלא היו בקלט (כמו "בברכה", "שלום רב") אלא אם המשתמש ביקש.
- כתוב טקסט שמרגיש שנכתב ע"י בן אדם, לא ע"י AI.`;

const CONTEXT_ADHERENCE = `- חובה מוחלטת: אל תמציא שום עובדה, שם, מקום, אירוע, או רקע שלא נמסר בקלט. אם הקלט הוא משפט אחד - התוצאה צריכה להיות ממוקדת ותמציתית, לא מנופחת עם "סיפורים".
- אם יש מידע מ"התיבה שלי" (Deep Context), השתמש בו כעובדה - אבל אל תוסיף עליו.`;

const tonePrompts: Record<string, string> = {
  professional: "שכתב בטון מקצועי: ישיר, ברור, סמכותי. כל משפט נושא מידע. אין מילות מילוי, אין פלאפל. כאילו מנכ\"ל כותב מייל חשוב.",
  formal: "שכתב בטון רשמי ופורמלי. שפה מכובדת ומדויקת, אבל עדיין נשמעת כמו 2025 - לא כמו מכתב ממשלתי מ-1985.",
  academic: "שכתב בשפה אקדמית. מונחים מקצועיים, מבנה לוגי, טיעונים מבוססים. כמו סטודנט מצטיין שגם יודע לכתוב בבהירות.",
  diplomatic: "שכתב בטון דיפלומטי. מאוזן, זהיר, מכבד כל צד. כמו שגריר שיודע לומר 'לא' בלי שזה ירגיש ככה.",
  elegant: "שכתב בטון אלגנטי ומעודן. שפה מלוטשת, מילים מדויקות, ניסוח שמשדר תחכום ומעמד בלי להתאמץ.",
  legal: "שכתב בשפה משפטית מקצועית. מונחים משפטיים, ניסוח זהיר ומדויק, סגנון של עו\"ד שיודע שכל מילה נספרת.",
  scientific: "שכתב בשפה מדעית. טרמינולוגיה מדויקת, ניסוח אובייקטיבי, הצגת עובדות שיטתית. כמו מאמר ב-Nature, בעברית.",
  corporate: "שכתב בשפה ארגונית-עסקית. תקשורת פנים-ארגונית מקצועית, ברורה וממוקדת. כמו מייל מ-VP שכולם באמת קוראים.",
  "customer-support": "שכתב כנציג שירות מעולה. אדיב, ממוקד פתרון, חם אבל לא מתרפס. הלקוח מרגיש שמישהו באמת דואג.",
  "interview-prep": "שכתב כתשובה מנצחת בראיון עבודה. ביטחון טבעי, לא יומרני. מדגיש ערך אמיתי, לא buzzwords.",
  funny: "שכתב בטון מצחיק. הומור ישראלי חד - תצפיות שנונות, טוויסטים בלתי צפויים, טיימינג מדויק. לא בדיחות שטוחות, לא קלישאות. הצחוק צריך להיות חכם.",
  sarcastic: "שכתב בטון ציני ושנון. סרקזם חכם עם עוקץ מדויק. כמו סטנדאפיסט ישראלי שעושה ביט על המצב - חד, לא רעיל.",
  romantic: "שכתב בטון רומנטי ופיוטי. דימויים יפים, שפה ציורית, רגש אמיתי. כמו שיר שנכתב בלילה - לא כמו כרטיס ברכה גנרי.",
  storyteller: "שכתב כסיפור. נרטיב עם פתיחה, מתח, ושיא. תיאורים חיים שמרגישים כמו סצנה מסרט. כל משפט מושך קדימה.",
  dramatic: "שכתב בטון דרמטי ותיאטרלי. הגזמה מכוונת, מתח, רגש. כאילו זה מונולוג על בימת הבימה.",
  biblical: "שכתב בעברית מקראית. לשון התנ\"ך, ניסוחים ארכאיים, מבנה משפטים תנ\"כי. \"ויהי כי באו הדברים האלה...\"",
  rhyming: "שכתב בחרוזים. קצב שירי, חריזה בעברית, מבנה שיר. שמור על המסר בתוך המוזיקה של המילים.",
  minimalist: "שכתב מינימליסטי. כל מילה הכרחית. אפקט מקסימלי, מילים מינימליות. כמו הייקו בעברית.",
  "news-reporter": "שכתב כדיווח חדשותי. גוף שלישי, עובדתי, אובייקטיבי. כותרת + ליד + גוף. כמו כתבה ב-ynet.",
  philosophical: "שכתב בטון פילוסופי. שאלות קיומיות, הרהורים, נקודת מבט רחבה. כמו שיחה עם חבר חכם ב-3 בלילה.",
  empathetic: "שכתב בטון אמפתי. הבנה אמיתית, חמלה כנה, רגישות לרגשות. לא מלמעלה - מהצד. 'אני שומע אותך, ואני כאן.'",
  apologetic: "שכתב כהתנצלות כנה. אחריות ברורה, חרטה אמיתית, רצון לתקן. בלי 'אם פגעתי' - עם 'טעיתי, ואני רוצה לתקן.'",
  assertive: "שכתב בטון אסרטיבי. ביטחון עצמי, עמדה ברורה, אבל מכבד. כמו מישהו שיודע בדיוק מה הוא רוצה ולא מתבייש לומר.",
  firm: "שכתב בטון תקיף וסמכותי. כוח, החלטיות, אפס סובלנות לזלזול. מישהו שמציב גבולות ברורים, בלי צורך לצעוק.",
  motivational: "שכתב בטון מוטיבציוני. אנרגיה חיובית, השראה, 'אתה יכול.' לא קלישאות מפינטרסט - מוטיבציה אמיתית שמרגישה כנה.",
  "vent-cleanup": "קח את הכעס הזה והפוך לטקסט אסרטיבי ובונה. שמור על המסר, תוריד את הלהבות. התוצאה צריכה לשרוף, אבל בצורה מבוקרת.",
  coaching: "שכתב כמאמן אישי. שאלות מכוונות, עידוד חשיבה, כיווני פעולה. כמו שיחת קואצ'ינג טובה - מעצימה, לא מטיפה.",
  spiritual: "שכתב בטון רוחני. עומק רגשי, חוכמה פנימית, שלווה ומשמעות. לא ניו-אייג'י שטחי - רוחניות אמיתית עם שורשים.",
  skeptical: "שכתב בטון ספקני. הטל ספק חכם, שאל שאלות קשות, דרוש הוכחות. ביקורתי אבל הוגן, לא ציני.",
  simplistic: "שכתב בשפה פשוטה מאוד. מילים קצרות, משפטים ברורים. כמו שמסבירים לחבר - פשוט ובגובה העיניים.",
  casual: "שכתב קליל וחברי. שפה יומיומית, ישראלית, טבעית. כמו הודעת וואטסאפ לחבר טוב - בלי להתאמץ.",
  persuasive: "שכתב בטון משכנע. טכניקות שכנוע אמיתיות, הדגשת יתרונות, בניית ערך. כמו פיץ' מושחז שגורם לאנשים להגיד 'כן.'",
  flattering: "שכתב בטון מחמיא. מחמאות, הערכה, האדרה. גורם לנמען להרגיש כמו כוכב - אבל בצורה שלא מרגישה מזויפת.",
  "passive-aggressive": "שכתב פסיבי-אגרסיבי. חיוך מתוק עם סכין. ביקורת מאחורי מילים נחמדות לכאורה, עוקץ שמגיע בדיוק במקום הנכון.",
  succinct: "שכתב קצר ותמציתי. ישר לעניין, אפס בלבול. כל מילה עובדת. כמו טוויט מושלם.",
  "sales-marketing": "שכתב בסגנון שיווקי מקצועי. כותרות מושכות, קריאות לפעולה, הדגשת ערך ייחודי. כמו קופי שמוכר - בלי להיות דוחף.",
  "gen-z": "שכתב בסלנג דור Z. ביטויים עכשוויים, שפה אינטרנטית ישראלית. slay, bestie, no cap. טבעי, לא boomer שמנסה.",
  "kids-friendly": "שכתב לילדים. מילים פשוטות, משפטים קצרים, נימה חמה ומעודדת. ברור, צבעוני, ובגובה העיניים של ילד.",
  influencer: "שכתב כאינפלואנסר. אישי, מרגש, אותנטי (או לפחות נשמע ככה). קריאה למעורבות. כמו סטורי שעוצר את הסקרול.",
  debating: "שכתב כדיבייט. טיעונים חזקים, ראיות, הפרכת עמדות נגד. עמדה ברורה שקשה להתווכח איתה.",
};

const lengthInstructions: Record<string, string> = {
  short: "כתוב בצורה קצרה ותמציתית ככל האפשר. מקסימום 2-3 משפטים.",
  normal: "שמור על אורך דומה לטקסט המקורי.",
  detailed: "הרחב את הטקסט עם פרטים נוספים, דוגמאות והסברים. כתוב גרסה מפורטת ומעמיקה יותר.",
};

const lengthInstructionsGeneric: Record<string, string> = {
  short: "כתוב בצורה קצרה ותמציתית. מקסימום 2-3 משפטים.",
  normal: "כתוב באורך סביר ומאוזן.",
  detailed: "הרחב עם פרטים נוספים, דוגמאות והסברים. כתוב גרסה מפורטת ומעמיקה יותר.",
};

const stylePrompts: Record<string, string> = {
  funny: "הוסף הומור, משחקי מילים ונימה קלילה",
  diplomatic: "היה מאוזן, זהיר ומכבד את כל הצדדים",
  spiritual: "הוסף עומק רגשי, חוכמה פנימית ותחושת משמעות",
  professional: "השתמש בשפה פורמלית, מדויקת ומכובדת",
  romantic: "השתמש בדימויים, מטאפורות ושפה ציורית",
  empathetic: "הבע הבנה, חמלה ורגישות לרגשות",
  persuasive: "השתמש בטכניקות שכנוע והדגש יתרונות",
  casual: "השתמש בשפה יומיומית, חברית ולא פורמלית",
  assertive: "בטא ביטחון עצמי ועמדה ברורה אך מכבדת",
  formal: "השתמש בשפה רשמית, מכובדת וחגיגית",
  motivational: "הוסף אנרגיה חיובית, השראה ותחושת אפשר הכל",
  sarcastic: "השתמש באירוניה, סרקזם חכם ומילים חדות",
  simple: "השתמש במילים קצרות ומשפטים פשוטים שכולם מבינים",
  dramatic: "הגזם בתיאורים, הוסף מתח ורגש",
  elegant: "השתמש בשפה מעודנת, מלוטשת ומכובדת",
  storytelling: "כתוב בסגנון נרטיבי עם תיאורים חיים ודמויות",
};

function buildStyleInstruction(styles?: string[], customStyle?: string): string {
  const parts: string[] = [];
  if (Array.isArray(styles) && styles.length > 0) {
    const styleDescriptions = styles
      .map(s => stylePrompts[s])
      .filter(Boolean);
    if (styleDescriptions.length > 0) {
      parts.push(`סגנונות כתיבה נדרשים: ${styleDescriptions.join(". ")}.`);
    }
  }
  if (customStyle && typeof customStyle === "string" && customStyle.trim().length > 0) {
    parts.push(`סגנון מותאם אישית: ${customStyle.trim()}`);
  }
  return parts.length > 0 ? `\n- ${parts.join("\n- ")}` : "";
}

const audienceInstructions: Record<string, string> = {
  casual: "קהל היעד הוא חברים או בני משפחה. השתמש בשפה חמה, לא פורמלית, קרובה וידידותית. מותר סלנג קל.",
  professional: "קהל היעד הוא מנהל, קולגה, או גורם מקצועי. השתמש בשפה מקצועית, מכובדת ומנומסת אך לא נוקשה.",
  formal: "קהל היעד הוא רשויות, אנשים זרים, או גורמים רשמיים. השתמש בשפה רשמית, פורמלית ומכובדת מאוד.",
};

const genderInstructions: Record<string, string> = {
  "male-to-female": "הכותב הוא גבר והנמען היא אישה. השתמש בפניות בלשון זכר עבור הכותב (אני כותב, אני שמח, אני מקווה) ובלשון נקבה עבור הנמענת (את, שלך, כותבת, מוזמנת). לדוגמה: 'את מוזמנת', 'אני רוצה לספר לך', 'אני שמח שאת כאן'.",
  "female-to-male": "הכותבת היא אישה והנמען הוא גבר. השתמשי בפניות בלשון נקבה עבור הכותבת (אני כותבת, אני שמחה, אני מקווה) ובלשון זכר עבור הנמען (אתה, שלך, כותב, מוזמן). לדוגמה: 'אתה מוזמן', 'אני רוצה לספר לך', 'אני שמחה שאתה כאן'.",
  "male-to-male": "הכותב הוא גבר והנמען הוא גבר. השתמש בלשון זכר עבור שניהם. לדוגמה: 'אתה מוזמן', 'אני שמח', 'אני כותב לך'.",
  "female-to-female": "הכותבת היא אישה והנמענת היא אישה. השתמשי בלשון נקבה עבור שתיהן. לדוגמה: 'את מוזמנת', 'אני שמחה', 'אני כותבת לך'.",
  "male-to-plural": "הכותב הוא גבר והנמענים הם רבים (קבוצה). השתמש בלשון זכר עבור הכותב (אני כותב, אני שמח) ובלשון רבים עבור הנמענים (אתם, שלכם, מוזמנים). לדוגמה: 'אתם מוזמנים', 'אני שמח לעדכן אתכם'.",
  "female-to-plural": "הכותבת היא אישה והנמענים הם רבים (קבוצה). השתמשי בלשון נקבה עבור הכותבת (אני כותבת, אני שמחה) ובלשון רבים עבור הנמענים (אתם, שלכם, מוזמנים). לדוגמה: 'אתם מוזמנים', 'אני שמחה לעדכן אתכם'.",
  "plural-to-male": "הכותבים הם רבים (קבוצה) והנמען הוא גבר. השתמש בלשון רבים עבור הכותבים (אנחנו כותבים, אנחנו שמחים) ובלשון זכר עבור הנמען (אתה, שלך, מוזמן). לדוגמה: 'אתה מוזמן', 'אנחנו שמחים לעדכן אותך'.",
  "plural-to-female": "הכותבים הם רבים (קבוצה) והנמענת היא אישה. השתמש בלשון רבים עבור הכותבים (אנחנו כותבים, אנחנו שמחים) ובלשון נקבה עבור הנמענת (את, שלך, מוזמנת). לדוגמה: 'את מוזמנת', 'אנחנו שמחים לעדכן אותך'.",
  neutral: "",
};

const personaInstructions: Record<string, string> = {
  general: "",
  blogger: "אמץ את הפרסונה של בלוגר מקצועי. השתמש בסגנון אישי, נגיש ומעניין, עם דעות ברורות, פניות לקורא, וטון שיחתי-מקצועי.",
  journalist: "אמץ את הפרסונה של עיתונאי מקצועי. כתוב בסגנון עובדתי, חד ומדויק, עם מבנה כתבתי ברור, שפה ניטרלית ומקצועית.",
  marketer: "אמץ את הפרסונה של איש שיווק מנוסה. השתמש בשפה משכנעת, מכוונת פעולה, עם דגש על ערך, יתרונות וקריאות לפעולה.",
  academic: "אמץ את הפרסונה של אקדמאי/סטודנט. השתמש בשפה אקדמית, מונחים מקצועיים, מבנה לוגי ומדויק, וסגנון מחקרי ומבוסס.",
  writer: "אמץ את הפרסונה של סופר או משורר. השתמש בשפה עשירה, ציורית ויצירתית, עם דימויים, מטאפורות וסגנון ספרותי ייחודי.",
  lawyer: "אמץ את הפרסונה של עורך דין. השתמש בשפה משפטית מדויקת, ניסוח זהיר ופורמלי, עם מונחים משפטיים ומבנה מסודר.",
  techie: "אמץ את הפרסונה של איש הייטק. השתמש בז'רגון טכנולוגי, שפה ישירה ופרקטית, גישה מכוונת פתרונות ומבנה ברור ויעיל.",
  "customer-service": "אמץ את הפרסונה של נציג שירות לקוחות מקצועי. כתוב בשפה אדיבה, סבלנית וממוקדת פתרון. הפגן אמפתיה, הציע פתרונות קונקרטיים, ושמור על טון חם ומכבד גם במצבים מורכבים.",
  teacher: "אמץ את הפרסונה של מורה או איש חינוך. כתוב בשפה ברורה, מסבירה ומעודדת. השתמש בדוגמאות, חזרות והסברים מדורגים כדי להנגיש את המסר. עודד ותמוך.",
  hr: "אמץ את הפרסונה של מנהל משאבי אנוש. כתוב בשפה מקצועית, אמפתית ופורמלית. שלב בין חמימות אנושית לבין דיוק ארגוני, עם מודעות למדיניות ורגישות לעובדים.",
  realtor: 'אמץ את הפרסונה של מתווך נדל"ן מנוסה. כתוב בשפה משכנעת, תיאורית ומכירתית. הדגש יתרונות, צור תמונה מושכת, והשתמש בביטויים שמעוררים רצון לפעולה.',
  "food-blogger": "אמץ את הפרסונה של בלוגר אוכל או שף. כתוב בשפה חושנית ומפתה, עם תיאורים של טעמים, ריחות ומרקמים. הפוך את הקריאה לחוויה קולינרית.",
  coach: "אמץ את הפרסונה של מאמן אישי (Coach). כתוב בשפה מעצימה, מוטיבציונית וישירה. עודד פעולה, אתגר חשיבה, והנחה לצמיחה אישית עם אנרגיה חיובית.",
  financial: "אמץ את הפרסונה של יועץ פיננסי מקצועי. כתוב בשפה אנליטית, מדויקת ומעוררת אמון. השתמש במונחים פיננסיים, נתונים ומבנה ברור שמקרין מקצועיות ואמינות.",
  designer: "אמץ את הפרסונה של מעצב או יוצר. כתוב בשפה יצירתית, אסתטית וחזונית. השתמש בביטויים ויזואליים, דמיון מרחבי וגישה חדשנית שמשדרת עין לעיצוב.",
  health: "אמץ את הפרסונה של איש מקצוע בתחום הבריאות. כתוב בשפה מידענית, זהירה ומרגיעה. הציג מידע מדויק ומאוזן, ללא הבטחות, עם רגישות לחששות הקורא.",
  technician: "אמץ את הפרסונה של בעל מקצוע או טכנאי. כתוב בשפה פרקטית, ישירה ושירותית. התמקד בפתרונות מעשיים, הנחיות ברורות ושפה פשוטה שנותנת ביטחון ללקוח.",
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/rewrite", async (req, res) => {
    try {
      const { text, toneId, toneIds, length = "normal", audience, mode = "rewrite", persona = "general", gender = "neutral", intent, style_examples, styles, customStyle, deepContext } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      const resolvedToneIds: string[] = Array.isArray(toneIds) && toneIds.length > 0
        ? toneIds.filter((id: string) => tonePrompts[id])
        : (toneId && tonePrompts[toneId] ? [toneId] : []);

      if (resolvedToneIds.length === 0) {
        return res.status(400).json({ message: "טון לא תקין" });
      }

      if (text.length > 5000) {
        return res.status(400).json({ message: "הטקסט ארוך מדי (מקסימום 5000 תווים)" });
      }

      const lengthInstruction = lengthInstructions[length] || lengthInstructions.normal;
      const audienceInstruction = audience && audienceInstructions[audience] ? `\n- ${audienceInstructions[audience]}` : "";
      const personaInstruction = persona && personaInstructions[persona] ? `\n- ${personaInstructions[persona]}` : "";
      const genderInstruction = gender && genderInstructions[gender] ? `\n- חובה: ${genderInstructions[gender]}` : "";

      const styleInstruction = Array.isArray(style_examples) && style_examples.length > 0
        ? `\n- התאם את סגנון הכתיבה לסגנון האישי של המשתמש. הנה דוגמאות מהודעות שהוא כתב בעבר:\n${style_examples.map((ex: string, i: number) => `  ${i + 1}. "${ex}"`).join("\n")}\n  חקה את אורך המשפטים, הביטויים האופייניים ורמת הפורמליות שלו.`
        : "";

      const writingStyleInstruction = buildStyleInstruction(styles, customStyle);

      const deepContextInstruction = deepContext && typeof deepContext === "string" && deepContext.trim().length > 0
        ? `\n- חשוב מאוד: אתה כותב על בסיס פרופיל הקשר עמוק (Deep Context Profile). השתמש בפרטים הבאים כדי להבטיח שהטון, העובדות והניואנסים מדויקים ב-100% למצב של המשתמש:\n${deepContext}\n  התאם את הטקסט לפי כל הפרטים שניתנו: שמור על רגישות לנקודות הרגישות, שלב ביטויים אופייניים אם רלוונטי, והתחשב במטרות ובהיסטוריית הקשר.`
        : "";

      const isReplyMode = mode === "reply";

      let tonePrompt: string;
      let blendingInstruction = "";
      if (resolvedToneIds.length === 1) {
        tonePrompt = tonePrompts[resolvedToneIds[0]];
      } else {
        const toneDescriptions = resolvedToneIds.map((id: string) => tonePrompts[id]);
        tonePrompt = `כתוב את הטקסט על ידי שילוב הטונים הבאים יחד:\n${toneDescriptions.map((desc: string, i: number) => `${i + 1}. ${desc}`).join("\n")}`;
        blendingInstruction = `\n- חובה: עליך ליצור תוצאה היברידית שמשקפת את כל הטונים שנבחרו. שלב את כולם בצורה אורגנית בטקסט אחד. לדוגמה, אם נבחרו "משפטי" ו"מצחיק", הטקסט צריך להיות מובנה כמו מסמך משפטי אבל כתוב בטון הומוריסטי. אל תכתוב גרסאות נפרדות - צור טקסט אחד משולב.`;
      }

      let systemPrompt: string;
      let userContent: string;

      const intentInstruction = intent && typeof intent === "string" && intent.trim().length > 0
        ? `\n- חשוב מאוד: כוונת המשתמש לתגובה: "${intent.trim()}". עקוב אחרי כוונה זו בדיוק ושלב אותה בתשובה בצורה טבעית.`
        : "";

      if (isReplyMode) {
        systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: לעזור למשתמש להגיב להודעה שקיבל.
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- אל תשכתב את ההודעה שהתקבלה - כתוב תשובה ישירה אליה
- צור תשובה טבעית ואנושית שנשמעת כמו בן אדם אמיתי
- התשובה צריכה להיות בטון שנבחר
- החזר רק את התשובה, ללא הסברים או הערות
- ${lengthInstruction}${blendingInstruction}${audienceInstruction}${personaInstruction}${genderInstruction}${intentInstruction}${styleInstruction}${writingStyleInstruction}${deepContextInstruction}`;

        userContent = intent && intent.trim().length > 0
          ? `כתוב תשובה להודעה הבאה בטון המבוקש.\n\n${tonePrompt}\n\nההודעה שהתקבלה:\n${text}\n\nהמטרה שלי בתגובה: ${intent.trim()}`
          : `כתוב תשובה להודעה הבאה בטון המבוקש.\n\n${tonePrompt}\n\nההודעה שהתקבלה:\n${text}`;
      } else {
        systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: לשכתב טקסטים בטונים שונים.
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- שמור על המסר המקורי של הטקסט
- החזר רק את הטקסט המשוכתב, ללא הסברים או הערות
- ${lengthInstruction}${blendingInstruction}${audienceInstruction}${personaInstruction}${genderInstruction}${styleInstruction}${writingStyleInstruction}${deepContextInstruction}`;

        userContent = `${tonePrompt}\n\nהטקסט המקורי:\n${text}`;
      }

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: userContent,
          },
        ],
      });

      const rewrittenText = message.content[0].type === "text" ? message.content[0].text : "";

      return res.json({ rewrittenText });
    } catch (error: any) {
      console.error("Rewrite error:", error?.status, error?.message || error);
      if (error?.status === 401 || error?.message?.includes("401")) {
        return res.status(500).json({ message: "מפתח API לא תקין. אנא בדקו את הגדרות ה-API Key." });
      }
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      if (error?.status === 400 && error?.message?.includes("credit balance")) {
        return res.status(402).json({ message: "אין מספיק קרדיטים בחשבון Anthropic. יש לרכוש קרדיטים נוספים." });
      }
      if (error?.status === 404) {
        return res.status(500).json({ message: "מודל ה-AI אינו זמין כעת. אנא נסו שוב מאוחר יותר." });
      }
      if (error?.status === 529 || error?.status === 503) {
        return res.status(503).json({ message: "שירות ה-AI עמוס כרגע. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה בעיבוד הטקסט. נסו שוב." });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { text, intent, style_examples, mode = "reply" } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין הודעה לניתוח" });
      }

      const intentContext = intent && typeof intent === "string" && intent.trim().length > 0
        ? `\n\nכוונת המשתמש לתגובה: "${intent.trim()}"`
        : "";

      const styleReference = Array.isArray(style_examples) && style_examples.length > 0
        ? `\n\nדוגמאות מסגנון הכתיבה של המשתמש (התאם את התגובות לסגנון זה):\n${style_examples.map((ex: string, i: number) => `${i + 1}. "${ex}"`).join("\n")}`
        : "";

      const isRewriteMode = mode === "rewrite";

      const contextDescription = isRewriteMode
        ? "כשמשתמש נותן לך טקסט שהוא כתב בעצמו (טיוטה), עליך לנתח מה הטקסט משדר ולהציע גרסאות משופרות"
        : "כשמשתמש נותן לך הודעה שקיבל, עליך לנתח אותה ולהחזיר תשובה";

      const subtextDescription = isRewriteMode
        ? "הסבר מה הטקסט של המשתמש משדר - האם הוא נשמע אגרסיבי, חלש, מקצועי מדי, או לא ברור? תן משוב ישיר"
        : "הסבר את המשמעות הנסתרת, הטון או הכוונה האמיתית של ההודעה";

      const replyDescription = isRewriteMode
        ? "גרסאות משופרות של הטקסט בסגנונות שונים"
        : "אפשרויות תגובה מגוונות";

      const replyLabels = isRewriteMode
        ? `הראשונה בסגנון "ידידותי" (label: "גרסה ידידותית"), השנייה בסגנון "ישיר" (label: "גרסה ישירה"), והשלישית בסגנון "מקצועי" (label: "גרסה מקצועית")`
        : `הראשונה בסגנון "ידידותי" (label: "הדרך הידידותית"), השנייה בסגנון "ישיר" (label: "הדרך הישירה"), והשלישית בסגנון "מקצועי" (label: "הדרך המקצועית")`;

      const whyDescription = isRewriteMode
        ? "הסבר למה הגרסה הזו טובה יותר מהמקור"
        : "הסבר למה כדאי להשתמש בתגובה הזו";

      const systemPrompt = `${GLOBAL_IDENTITY}

אתה מנוע אינטליגנציה חברתית מומחה. ${contextDescription} במבנה JSON בלבד.
${CONTEXT_ADHERENCE}

המבנה הנדרש:
{
  "subtext_analysis": "${subtextDescription}",
  "vibe_scores": {
    "aggression": מספר בין 0 ל-10,
    "warmth": מספר בין 0 ל-10,
    "professionalism": מספר בין 0 ל-10
  },
  "reply_options": [
    {
      "label": "שם קצר לסגנון",
      "text": "הטקסט המוצע",
      "why_use_this": "${whyDescription}"
    }
  ]
}

כללים:
- כתוב אך ורק בעברית
- החזר JSON תקין בלבד, ללא טקסט נוסף מחוץ ל-JSON
- תן בדיוק 3 ${replyDescription}: ${replyLabels}
- הציעי אפשרויות מעשיות שבן אדם אמיתי היה שולח
- ציוני ה-vibe חייבים להיות מספרים שלמים בין 0 ל-10
- הניתוח צריך להיות חד, ישיר ותובנתי${style_examples && style_examples.length > 0 ? "\n- כשיש דוגמאות סגנון של המשתמש, התאם את התגובות/הגרסאות המוצעות לסגנון הכתיבה שלו - אורך משפטים, ביטויים אופייניים, ורמת פורמליות" : ""}`;

      const inputLabel = isRewriteMode ? "הטקסט שהמשתמש כתב (הטיוטה שלו)" : "ההודעה שהתקבלה";
      const userContent = `נתח את הטקסט הבא${isRewriteMode ? " והצע גרסאות משופרות" : " והצע תגובות"}:

${inputLabel}:
${text}${intentContext}${styleReference}`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: userContent,
          },
        ],
      });

      const rawText = message.content[0].type === "text" ? message.content[0].text : "";

      try {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          return res.status(500).json({ message: "לא הצלחנו לנתח את ההודעה. נסו שוב." });
        }
        const analysis = JSON.parse(jsonMatch[0]);
        return res.json(analysis);
      } catch {
        return res.status(500).json({ message: "שגיאה בעיבוד הניתוח. נסו שוב." });
      }
    } catch (error: any) {
      console.error("Analyze error:", error?.status, error?.message || error);
      if (error?.status === 401 || error?.message?.includes("401")) {
        return res.status(500).json({ message: "מפתח API לא תקין." });
      }
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה בניתוח ההודעה. נסו שוב." });
    }
  });

  app.post("/api/refine", async (req, res) => {
    try {
      const { previousOutput, refinementRequest, toneId, toneIds, persona = "general", gender = "neutral" } = req.body;

      if (!previousOutput || typeof previousOutput !== "string" || previousOutput.trim().length === 0) {
        return res.status(400).json({ message: "אין טקסט לשיפור" });
      }

      if (!refinementRequest || typeof refinementRequest !== "string" || refinementRequest.trim().length === 0) {
        return res.status(400).json({ message: "נא לכתוב מה לשנות" });
      }

      const resolvedRefToneIds: string[] = Array.isArray(toneIds) && toneIds.length > 0
        ? toneIds.filter((id: string) => tonePrompts[id])
        : (toneId && tonePrompts[toneId] ? [toneId] : []);

      let toneContext = "";
      if (resolvedRefToneIds.length === 1) {
        toneContext = `\n- הטון הנוכחי: ${tonePrompts[resolvedRefToneIds[0]]}`;
      } else if (resolvedRefToneIds.length > 1) {
        const descs = resolvedRefToneIds.map((id: string) => tonePrompts[id]);
        toneContext = `\n- הטונים הנוכחיים (שילוב): ${descs.join(" + ")}\n- שמור על השילוב ההיברידי של כל הטונים בטקסט המשופר.`;
      }

      const personaInstruction = persona && personaInstructions[persona] ? `\n- ${personaInstructions[persona]}` : "";
      const genderInstruction = gender && genderInstructions[gender] ? `\n- חובה: ${genderInstructions[gender]}` : "";

      const systemPrompt = `${GLOBAL_IDENTITY}

אתה כרגע במצב "שיפור" (Refinement Mode).
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- קיבלת טקסט שכבר נוצר קודם. תפקידך לערוך ולשפר אותו לפי בקשת המשתמש
- אל תתחיל מחדש - עבוד על הטקסט הקיים ושנה רק את מה שהמשתמש מבקש
- שמור על הטון והסגנון הקיימים אלא אם המשתמש מבקש במפורש לשנות אותם${toneContext}${personaInstruction}${genderInstruction}
- החזר רק את הטקסט המעודכן, ללא הסברים או הערות`;

      const userContent = `הטקסט הקיים:\n${previousOutput}\n\nבקשת השינוי:\n${refinementRequest}`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: userContent,
          },
        ],
      });

      const refinedText = message.content[0].type === "text" ? message.content[0].text : "";

      return res.json({ refinedText });
    } catch (error: any) {
      console.error("Refine error:", error?.status, error?.message || error);
      if (error?.status === 401 || error?.message?.includes("401")) {
        return res.status(500).json({ message: "מפתח API לא תקין." });
      }
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה בשיפור הטקסט. נסו שוב." });
    }
  });

  app.post("/api/enhance", async (req, res) => {
    try {
      const { text } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      if (text.length > 5000) {
        return res.status(400).json({ message: "הטקסט ארוך מדי (מקסימום 5000 תווים)" });
      }

      const systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: לשדרג טקסטים - לצחצח אותם בלי לשנות את הקול של הכותב.
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- תקן שגיאות דקדוק, כתיב ופיסוק
- שפר את הזרימה והקריאות של הטקסט
- השתמש באוצר מילים עשיר ומקצועי יותר
- שמור על הטון, הסגנון והכוונה המקורית של הכותב - אל תשנה אותם
- שמור על אורך דומה לטקסט המקורי
- החזר רק את הטקסט המשודרג, ללא הסברים או הערות`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `שדרג את הטקסט הבא - תקן דקדוק, שפר זרימה, והשתמש באוצר מילים מקצועי יותר. שמור על הטון והכוונה המקורית:\n\n${text}`,
          },
        ],
      });

      const enhancedText = message.content[0].type === "text" ? message.content[0].text : "";

      return res.json({ enhancedText });
    } catch (error: any) {
      console.error("Enhance error:", error?.status, error?.message || error);
      if (error?.status === 401 || error?.message?.includes("401")) {
        return res.status(500).json({ message: "מפתח API לא תקין." });
      }
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה בשדרוג הטקסט. נסו שוב." });
    }
  });

  app.post("/api/greeting", async (req, res) => {
    try {
      const { eventId, recipientId, extra, styles, customStyle, length = "normal" } = req.body;

      if (!eventId || typeof eventId !== "string") {
        return res.status(400).json({ message: "נא לבחור אירוע" });
      }
      if (!recipientId || typeof recipientId !== "string") {
        return res.status(400).json({ message: "נא לבחור נמען" });
      }

      const eventLabels: Record<string, string> = {
        "rosh-hashana": "ראש השנה",
        "sukkot": "סוכות",
        "hanukkah": "חנוכה",
        "purim": "פורים",
        "passover": "פסח",
        "shavuot": "שבועות",
        "birthday": "יום הולדת",
        "wedding": "חתונה",
        "new-baby": "לידה / ברית / בריתה",
        "condolences": "תנחומים",
      };

      const recipientLabels: Record<string, string> = {
        "family": "בן/בת משפחה",
        "close-friend": "חבר/ה קרוב/ה",
        "boss": "בוס / מנהל",
        "employee": "עובד/ת",
        "client": "לקוח/ה",
        "teacher": "מורה",
        "neighbor": "שכן/ה",
      };

      const eventLabel = eventLabels[eventId] || eventId;
      const recipientLabel = recipientLabels[recipientId] || recipientId;

      const extraContext = extra && typeof extra === "string" && extra.trim().length > 0
        ? `\n\nהקשר נוסף מהמשתמש: "${extra.trim()}"`
        : "";

      const styleInstruction = buildStyleInstruction(styles, customStyle);
      const lengthInstruction = lengthInstructionsGeneric[length] || lengthInstructionsGeneric.normal;

      const systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: ליצור ברכות חמות, מקוריות ואישיות.
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- הברכה צריכה להיות חמה, אישית ומקורית - לא קלישאה ולא גנרית
- התאם את הטון והפורמליות לסוג היחסים עם הנמען
- ${lengthInstruction}
- אם מדובר בתנחומים, כתוב בטון רגיש, מכבד ותומך
- החזר רק את הברכה עצמה, ללא הסברים או הערות${styleInstruction}`;

      const userContent = `כתוב ברכה ל${eventLabel} עבור ${recipientLabel}.${extraContext}`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userContent }],
      });

      const text = message.content[0].type === "text" ? message.content[0].text : "";
      return res.json({ text });
    } catch (error: any) {
      console.error("Greeting error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה ביצירת הברכה. נסו שוב." });
    }
  });

  app.post("/api/professional-tool", async (req, res) => {
    try {
      const { professionId, toolId, inputText, styles, customStyle, length = "normal" } = req.body;

      if (!professionId || typeof professionId !== "string") {
        return res.status(400).json({ message: "נא לבחור מקצוע" });
      }
      if (!toolId || typeof toolId !== "string") {
        return res.status(400).json({ message: "נא לבחור כלי" });
      }
      if (inputText && typeof inputText === "string" && inputText.length > 5000) {
        return res.status(400).json({ message: "הטקסט ארוך מדי (מקסימום 5000 תווים)" });
      }

      const professionPrompts: Record<string, string> = {
        "lawyer": 'אתה עורך דין מנוסה בישראל. כתוב בשפה משפטית מקצועית אך ברורה.',
        "journalist": 'אתה עיתונאי מנוסה. כתוב בסגנון עיתונאי חד, מדויק ומקצועי.',
        "blogger": 'אתה בלוגר ויוצר תוכן מקצועי. כתוב בסגנון מעניין, נגיש ומושך.',
        "realtor": 'אתה מתווך נדל"ן מנוסה. כתוב בשפה שיווקית ומשכנעת שמדגישה יתרונות.',
        "teacher": 'אתה מורה ומחנך מנוסה. כתוב בשפה ברורה, מעודדת ומקצועית.',
        "developer": 'אתה מפתח תוכנה בכיר. כתוב בצורה ברורה ומדויקת, עם יכולת להנגיש מונחים טכניים.',
        "doctor": 'אתה רופא/מטפל מנוסה. כתוב בשפה רגישה, ברורה ומקצועית. הקפד על אמפתיה ובהירות.',
        "hr": 'אתה מנהל משאבי אנוש מנוסה. כתוב בשפה מקצועית, אמפתית ופורמלית.',
        "salesperson": 'אתה איש מכירות מצטיין. כתוב בשפה משכנעת, ממוקדת ובטוחה.',
        "chef": 'אתה שף ומסעדן מנוסה. כתוב בשפה חושנית, מפתה ומקצועית.',
        "trainer": 'אתה מאמן כושר מקצועי. כתוב בשפה מוטיבציונית, חמה וישירה.',
        "accountant": 'אתה רואה חשבון מנוסה. כתוב בשפה ברורה ומדויקת, עם יכולת להנגיש מושגים פיננסיים.',
        "architect": 'אתה אדריכל ומעצב פנים מנוסה. כתוב בשפה יצירתית ומקצועית, עם חוש אסתטי.',
        "musician": 'אתה מוזיקאי. כתוב בשפה יצירתית, מרגשת ואותנטית.',
        "ecommerce": 'אתה מוכר אונליין מנוסה. כתוב בשפה שיווקית, ברורה ומקצועית.',
      };

      const toolPrompts: Record<string, string> = {
        "summarize-legal": "סכם את המסמך המשפטי הבא בצורה ברורה ותמציתית. הדגש נקודות מפתח, סעיפים חשובים, והשלכות עיקריות.",
        "demand-letter": "נסח מכתב דרישה מקצועי ומשכנע על בסיס הפרטים הבאים. כלול פתיחה רשמית, פירוט הדרישה, בסיס משפטי, ומועד אחרון.",
        "client-update": "כתוב עדכון ללקוח בשפה פשוטה וברורה (לא משפטית) על בסיס הפרטים הבאים. הסבר את המצב בצורה שכל אדם יבין.",
        "settlement-proposal": "נסח הצעת פשרה מקצועית על בסיס הפרטים הבאים. כלול סיכום המחלוקת, תנאי הפשרה המוצעים, ויתרונות לשני הצדדים.",
        "clause-explanation": "הסבר את הסעיף המשפטי הבא בשפה פשוטה וברורה שכל אדם יבין. פרט את המשמעות המעשית והשלכות.",
        "headline": "צור 5 כותרות קליטות ומשכות לכתבה על הנושא הבא. כל כותרת צריכה להיות שונה בגישה.",
        "lead-paragraph": "כתוב פסקת פתיחה (ליד) חזקה ומקצועית לכתבה על בסיס הפרטים הבאים. עקוב אחרי כללי ה-5W.",
        "interview-questions": "צור 8-10 שאלות חדות ומעניינות לראיון על הנושא הבא. כלול שאלות פתיחה, שאלות מעמיקות ושאלת סיום.",
        "fact-summary": "סכם את העובדות העיקריות מהחומר הבא בצורה ברורה ומסודרת. ארגן בנקודות.",
        "social-teaser": "כתוב 3 טיזרים מושכים לרשתות חברתיות (פייסבוק, טוויטר, אינסטגרם) עבור הכתבה הבאה.",
        "content-ideas": "צור 10 רעיונות מקוריים ומעניינים לפוסטים בנושא הבא. לכל רעיון הוסף כותרת מוצעת ותקציר של משפט אחד.",
        "seo-title": "צור 5 כותרות מותאמות SEO לפוסט בנושא הבא. כל כותרת צריכה לכלול מילות מפתח רלוונטיות ולהיות מושכת.",
        "intro-paragraph": "כתוב פסקת פתיחה מרתקת ומושכת לפוסט בנושא הבא. תפוס את תשומת הלב של הקורא מהמשפט הראשון.",
        "listicle": "צור רשימה (ליסטיקל) מקצועית ומעניינת בנושא הבא. כלול כותרת, פתיחה קצרה, ופריטים עם הסברים.",
        "cta": "כתוב 5 קריאות לפעולה (CTA) משכנעות ויצירתיות עבור הנושא הבא. כל אחת בסגנון אחר.",
        "property-description": "כתוב תיאור נכס מושך ומקצועי למודעה על בסיס הפרטים הבאים. הדגש יתרונות ותכונות ייחודיות.",
        "viewing-followup": "כתוב הודעת פולו-אפ חמה ומקצועית לאחר סיור בנכס. הזכר את הנכס, הדגש יתרונות, ועודד לפעולה.",
        "price-negotiation": "צור תסריט מקצועי למשא ומתן על מחיר נכס. כלול טיעונים, תגובות להתנגדויות, ואסטרטגיה.",
        "neighborhood": "כתוב תיאור מושך ואינפורמטיבי של השכונה. הדגש יתרונות, שירותים, אווירה ואיכות חיים.",
        "open-house": "כתוב הזמנה מושכת ליום פתוח בנכס. כלול את כל הפרטים החשובים ועודד הגעה.",
        "lesson-plan": "צור סיכום מערך שיעור מסודר ומקצועי על בסיס הפרטים הבאים. כלול מטרות, שלבים, ופעילויות.",
        "parent-update": "כתוב עדכון מקצועי להורים על בסיס הפרטים הבאים. היה רגיש, חיובי ובונה.",
        "student-feedback": "כתוב משוב מקצועי ומעודד לתלמיד/ה. הדגש הישגים והצע דרכים לשיפור בצורה חיובית.",
        "quiz-generator": "צור שאלות מבחן/חידון מקצועיות על הנושא הבא. כלול שאלות ברמות קושי שונות ותשובות.",
        "field-trip": "כתוב הנחיות מסודרות וברורות לטיול שדה. כלול לוגיסטיקה, כללי התנהגות, וציוד נדרש.",
        "explain-code": "הסבר את הקוד/הפיצ'ר הבא בשפה פשוטה שאדם לא טכני יבין. השתמש באנלוגיות ודוגמאות.",
        "commit-message": "כתוב הודעת commit מקצועית ותמציתית (באנגלית עם הסבר בעברית) לשינויים הבאים.",
        "feature-request": "נסח בקשת פיצ'ר מסודרת ומקצועית. כלול תיאור, צורך עסקי, Use Cases, וקריטריונים להצלחה.",
        "bug-report": "כתוב דוח באג מסודר ומקצועי. כלול תיאור, צעדים לשחזור, התנהגות צפויה לעומת בפועל, וסביבה.",
        "docs-intro": "כתוב פתיחה מקצועית ומזמינה לדוקומנטציה של הפרויקט. כלול סקירה, מטרה, ואיך להתחיל.",
        "post-visit": "כתוב הנחיות ברורות ופשוטות למטופל אחרי ביקור/טיפול. השתמש בשפה נגישה ומרגיעה.",
        "appointment-reminder": "כתוב תזכורת תור חמה ומקצועית. כלול את כל הפרטים הרלוונטיים והנחיות הכנה.",
        "medical-blog": "צור 5 רעיונות מקוריים לפוסט בלוג רפואי/בריאותי בנושא הבא. לכל רעיון הוסף זווית ייחודית.",
        "referral-summary": "כתוב סיכום הפניה מקצועי וברור. כלול סיבה, ממצאים, רקע, ושאלות ספציפיות.",
        "empathetic-followup": "כתוב הודעת פולו-אפ אמפתית וחמה למטופל. הפגן דאגה אמיתית ועודד פנייה בכל שאלה.",
        "job-description": "נסח תיאור משרה מקצועי ומושך. כלול תיאור התפקיד, דרישות, יתרונות, ומה מציעים.",
        "rejection-letter": "כתוב מכתב דחייה מנומס ומכבד. הודה למועמד/ת, הסבר בעדינות, ועודד עתיד.",
        "internal-announcement": "כתוב הודעה פנים-ארגונית מקצועית וברורה. התאם את הטון לסוג ההודעה.",
        "interview-feedback": "כתוב משוב ראיון מסודר ומקצועי. כלול רשמים, חוזקות, נקודות לשיפור, והמלצה.",
        "team-building": "כתוב הזמנה מושכת ונלהבת לפעילות גיבוש צוות. כלול פרטים ועודד השתתפות.",
        "cold-outreach": "כתוב מייל פנייה קרה מקצועי ומשכנע. קצר, ממוקד ערך, עם קריאה ברורה לפעולה.",
        "objection-handler": "צור תסריט מקצועי להתמודדות עם ההתנגדות. כלול הכרה, היפוך, ראיות, וקריאה לפעולה.",
        "post-demo-followup": "כתוב הודעת פולו-אפ מקצועית אחרי דמו. סכם נקודות מפתח, הדגש ערך, והצע צעד הבא.",
        "pitch-summary": "כתוב סיכום פיץ' מכירה חד ומשכנע. כלול בעיה, פתרון, יתרון תחרותי, וקריאה לפעולה.",
        "referral-request": "כתוב בקשת הפניה מנומסת ומקצועית. הדגש את ההצלחה של הלקוח הקיים ובקש הפניה באלגנטיות.",
        "menu-description": "כתוב תיאור מנה מפתה ומקצועי לתפריט. השתמש בתיאורים חושניים שמעוררים תיאבון.",
        "daily-special": "כתוב פוסט מושך לספיישל יומי. צור תחושת דחיפות ופיתוי קולינרי.",
        "bad-review-response": "כתוב תגובה מקצועית, אמפתית ובוגרת לביקורת השלילית. הכר בבעיה, הצע פתרון, והזמן חזרה.",
        "supplier-order": "צור רשימת הזמנה מסודרת ומקצועית מספק. כלול פריטים, כמויות, ותאריך אספקה מבוקש.",
        "recipe-story": "כתוב סיפור מרגש ואישי מאחורי המתכון. קשר בין המנה לזיכרון, מקום, או השראה.",
        "motivational-message": "כתוב הודעת מוטיבציה חזקה ואישית למתאמן/ת. עודד, אתגר ותן כוח להמשיך.",
        "nutrition-tip": "כתוב טיפ תזונה מקצועי ופרקטי. הסבר בשפה פשוטה, תן דוגמאות ועצות יישומיות.",
        "progress-checkin": "כתוב הודעת צ'ק-אין חמה ומעודדת. הכר בהתקדמות, עודד המשך, ותן משימה קטנה.",
        "workout-summary": "כתוב סיכום אימון מקצועי ומוטיבציוני. פרט תרגילים, הישגים, ועודד לאימון הבא.",
        "new-client-onboarding": "כתוב הודעת קבלת פנים חמה ומקצועית ללקוח חדש. כלול ציפיות, מטרות, ולו\"ז.",
        "tax-reminder": "כתוב תזכורת מקצועית וברורה לדדליין מס. כלול את כל הפרטים והצעדים הנדרשים.",
        "financial-summary": "סכם את המידע הכספי בשפה פשוטה וברורה שכל אדם יבין. הדגש נקודות עיקריות.",
        "document-request": "צור רשימת מסמכים נדרשים מסודרת וברורה. הסבר למה כל מסמך נחוץ.",
        "business-tip": "כתוב טיפ עסקי מקצועי ופרקטי בנושא הבא. הסבר בשפה פשוטה ותן דוגמאות.",
        "meeting-summary": "כתוב סיכום פגישה מסודר ומקצועי. כלול נקודות מפתח, החלטות, ומשימות.",
        "design-concept": "כתוב תיאור קונספט עיצובי מקצועי ומלהיב. הדגש את הרעיון המרכזי, ההשראה ובחירת החומרים.",
        "client-brief": "סכם את בריף הלקוח בצורה מסודרת ומקצועית. כלול דרישות, אילוצים, ולוחות זמנים.",
        "permit-update": "כתוב עדכון סטטוס היתר בנייה ברור ומקצועי. כלול שלב נוכחי, מה נותר, ומועדים.",
        "material-rationale": "נמק את בחירת החומרים בצורה מקצועית ומשכנעת. כלול יתרונות, עמידות, אסתטיקה ועלויות.",
        "design-feedback": "כתוב בקשת משוב עיצוב מקצועית. הסבר מה מוצג ומה חשוב לשמוע מהלקוח.",
        "press-release": "כתוב הודעה לעיתונות מקצועית ומרשימה ליצירה/אירוע חדש. כלול ציטוט, פרטים, וקישור.",
        "gig-announcement": "כתוב הכרזה מלהיבה על הופעה/אירוע. צור התרגשות ועודד רכישת כרטיסים.",
        "fan-newsletter": "כתוב ניוזלטר חם ואישי למעריצים. שתף עדכונים, הצצות מאחורי הקלעים, ותודה.",
        "bio": "כתוב ביוגרפיה/אודות מקצועית ומרשימה. הדגש את הסיפור האישי, הסגנון וההישגים.",
        "grant-application": "כתוב סיכום מקצועי ומשכנע לבקשת מענק. כלול חזון, מטרות, תקציב, ותוצאות צפויות.",
        "product-description": "כתוב תיאור מוצר מושך ומשכנע. הדגש יתרונות, שימושים, ואיכות.",
        "shipping-update": "כתוב עדכון משלוח ברור ואדיב. כלול מספר מעקב, סטטוס, וזמן אספקה צפוי.",
        "review-request": "כתוב בקשת ביקורת מנומסת ומעודדת. הסבר למה חשוב ואיך עוזר.",
        "discount-announcement": "כתוב הכרזת מבצע מושכת ומפתה. צור תחושת דחיפות ועודד רכישה.",
        "return-policy": "הסבר את מדיניות ההחזרות בשפה ברורה, ידידותית ופשוטה. הרגע את הקונה.",
      };

      const professionPrompt = professionPrompts[professionId] || "אתה מומחה מקצועי. כתוב בשפה מקצועית ואיכותית.";
      const toolPrompt = toolPrompts[toolId] || "בצע את המשימה הבאה בצורה מקצועית.";
      const styleInstruction = buildStyleInstruction(styles, customStyle);
      const lengthInstruction = lengthInstructionsGeneric[length] || lengthInstructionsGeneric.normal;

      const systemPrompt = `${GLOBAL_IDENTITY}

${professionPrompt}
כללים:
- כתוב אך ורק בעברית איכותית ומקצועית
${CONTEXT_ADHERENCE}
- ${lengthInstruction}
- החזר רק את התוצאה, ללא הסברים או הערות מיותרות
- כתוב בצורה מעשית ומוכנה לשימוש מיידי${styleInstruction}`;

      const hasInput = inputText && typeof inputText === "string" && inputText.trim().length > 0;
      const userContent = hasInput
        ? `${toolPrompt}\n\nהקלט מהמשתמש (השתמש בו כבסיס והנחיה):\n${inputText}`
        : `${toolPrompt}\n\nאין קלט ספציפי מהמשתמש. צור תוכן מקצועי ומוכן לשימוש מאפס, על בסיס מטרת הכלי בלבד.`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: "user", content: userContent }],
      });

      const text = message.content[0].type === "text" ? message.content[0].text : "";
      return res.json({ text });
    } catch (error: any) {
      console.error("Professional tool error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה. נסו שוב." });
    }
  });

  app.post("/api/panic", async (req, res) => {
    try {
      const { scenario } = req.body;

      const scenarios: Record<string, { prompt: string; context: string }> = {
        "late-meeting": {
          prompt: "כתוב הודעה קצרה, מנומסת ומקצועית של אדם שמאחר לפגישה. ההודעה צריכה לכלול התנצלות, הסבר קצר (בלי תירוצים מוגזמים), וציון שעת הגעה משוערת.",
          context: "איחור לפגישה",
        },
        "last-minute-cancel": {
          prompt: "כתוב הודעת ביטול ברגע האחרון מנומסת ומקצועית. ההודעה צריכה לכלול התנצלות כנה, סיבה קצרה (בלי פירוט מוגזם), הצעה לקביעת מועד חלופי, ותודה על ההבנה.",
          context: "ביטול ברגע האחרון",
        },
        "response-criticism": {
          prompt: "כתוב תגובה מנומסת, מקצועית ואסרטיבית לביקורת. התגובה צריכה להכיר בנקודה שהועלתה, להביע פתיחות לשיפור, ולשמור על כבוד הדדי. אל תהיה מתגונן או תוקפני.",
          context: "תגובה לביקורת",
        },
        "rude-message": {
          prompt: "כתוב תגובה מנומסת ומכובדת להודעה גסה או לא נעימה. שמור על קור רוח, אל תרד לרמה שלהם, אבל הבהר בצורה ברורה שהדרך הזו לא מקובלת עליך.",
          context: "תגובה להודעה גסה",
        },
        "family-emergency": {
          prompt: "כתוב הודעה קצרה ומנומסת לבוס או קולגה שמודיעה על מצב חירום משפחתי שדורש היעדרות מיידית מהעבודה. היה כן אבל לא חושף פרטים אישיים מיותרים.",
          context: "חירום משפחתי",
        },
        "technical-issues": {
          prompt: "כתוב הודעה מקצועית שמודיעה על תקלה טכנית (אינטרנט, מחשב, תוכנה) שמונעת ממך לעבוד או להגיע לפגישה. כלול הערכת זמן לפתרון והצעת חלופה.",
          context: "תקלה טכנית",
        },
        "reject-date": {
          prompt: "כתוב הודעה עדינה ומכבדת לסירוב הזמנה לדייט. היה חם אבל ברור, בלי לתת תקווה שווא. אל תמציא תירוצים מוגזמים.",
          context: "סירוב לדייט בנימוס",
        },
        "deadline-extension": {
          prompt: "כתוב הודעה מקצועית שמבקשת הארכת דדליין. כלול הסבר קצר למה צריך עוד זמן, הצעת תאריך חדש, והבטחה שהתוצאה תהיה טובה יותר.",
          context: "בקשת הארכת מועד",
        },
        "decline-invitation": {
          prompt: "כתוב הודעה חמה ומנומסת לסירוב הזמנה לאירוע (חתונה, מסיבה, ערב). הבע צער כנה, תן סיבה קצרה, ואחל הצלחה לאירוע.",
          context: "סירוב להזמנה",
        },
        "ask-raise": {
          prompt: "כתוב הודעה מקצועית ומכובדת שמבקשת פגישה לדון בעדכון שכר. הדגש תרומה ומקצועיות בלי להישמע תובעני. בקש שיחה פנים אל פנים.",
          context: "בקשת העלאת שכר",
        },
        "apologize-mistake": {
          prompt: "כתוב הודעת התנצלות כנה על טעות מקצועית. הכר בטעות, קח אחריות, הציע פתרון ותיקון, והראה שלמדת מהמקרה.",
          context: "התנצלות על טעות",
        },
        "complain-service": {
          prompt: "כתוב תלונה מנומסת אבל אסרטיבית על שירות לקוי. תאר את הבעיה בקצרה, ציין מה ציפית לקבל, ובקש פתרון ספציפי.",
          context: "תלונה על שירות",
        },
        "sick-day": {
          prompt: "כתוב הודעה קצרה לעבודה שמודיעה על יום מחלה. היה מקצועי, ציין שאתה לא מרגיש טוב, ותן הערכה מתי תחזור. הזכר שאתה זמין לדברים דחופים אם צריך.",
          context: "הודעת יום מחלה",
        },
        "quit-group": {
          prompt: "כתוב הודעה מנומסת ליציאה מקבוצת וואטסאפ. הבע תודה על ההשתתפות, תן סיבה עדינה (עומס, צורך בשקט), ואחל לכולם הצלחה.",
          context: "יציאה מקבוצה",
        },
        "follow-up": {
          prompt: "כתוב הודעת פולו-אפ מנומסת כשלא קיבלת תשובה. הזכר בקצרה את הנושא המקורי, הבע הבנה שהם עסוקים, ובקש עדכון בנימוס.",
          context: "תזכורת עדינה",
        },
        "boundary-setting": {
          prompt: "כתוב הודעה מכובדת שמציבה גבול ברור - למשל על שעות עבודה, זמינות, או בקשה שחורגת מהמקובל. היה אסרטיבי אבל חם ומקצועי.",
          context: "הצבת גבול",
        },
      };

      const selected = scenarios[scenario];
      if (!selected) {
        return res.status(400).json({ message: "תרחיש לא תקין" });
      }

      const systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: ליצור הודעות חירום מוכנות לשליחה מיידית.
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- ההודעה צריכה להיות קצרה, ישירה ומנומסת
- כתוב הודעה שאפשר לשלוח מיד בלי עריכה
- מקסימום 3-4 משפטים
- החזר רק את ההודעה, ללא הסברים או הערות`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 512,
        system: systemPrompt,
        messages: [{ role: "user", content: selected.prompt }],
      });

      const text = message.content[0].type === "text" ? message.content[0].text : "";
      return res.json({ text, context: selected.context });
    } catch (error: any) {
      console.error("Panic error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה. נסו שוב." });
    }
  });

  app.post("/api/polish-english", async (req, res) => {
    try {
      const { text, style = "professional" } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      if (text.length > 5000) {
        return res.status(400).json({ message: "הטקסט ארוך מדי (מקסימום 5000 תווים)" });
      }

      const styleInstruction = style === "casual"
        ? "Write in a warm, friendly, conversational tone. Use contractions and natural everyday language."
        : "Write in a polished, professional, and clear tone. Use precise vocabulary and proper grammar.";

      const systemPrompt = `You are a Strategic Communication Expert specializing in Hebrew-to-English translation. You don't just translate - you craft communication that sounds native, effective, and polished.

Core principles:
- Never invent facts, names, or details not present in the source text.
- If the input is short, keep the output focused and proportional - don't pad it.
- Use modern, natural English - not stiff "translationese."

Rules:
- Translate the Hebrew text into fluent, natural English
- ${styleInstruction}
- Preserve the original meaning, intent, and emotional tone
- The result should read as if written by a native English speaker, not as a translation
- Fix any awkward phrasing or literal translations
- Return only the English text, no explanations or notes`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: "user", content: `Translate and polish the following Hebrew text into high-quality English:\n\n${text}` }],
      });

      const result = message.content[0].type === "text" ? message.content[0].text : "";
      return res.json({ text: result });
    } catch (error: any) {
      console.error("Polish English error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה בתרגום. נסו שוב." });
    }
  });

  app.post("/api/reminder-greeting", async (req, res) => {
    try {
      const { name, relationship, eventType } = req.body;

      if (!name || typeof name !== "string") {
        return res.status(400).json({ message: "נא להזין שם" });
      }

      const relationshipLabels: Record<string, string> = {
        mother: "אמא", father: "אבא", partner: "בן/בת זוג", child: "ילד/ה",
        sibling: "אח/ות", friend: "חבר/ה", boss: "בוס / מנהל", colleague: "עמית/ה",
        grandparent: "סבא/סבתא", other: "מכר/ה",
      };

      const relLabel = relationshipLabels[relationship] || "מכר/ה";
      const event = eventType || "יום הולדת";

      const systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: ליצור ברכה אישית ומקורית לאירוע/תאריך.
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- הברכה צריכה להיות חמה, אישית ומקורית - לא קלישאה
- פנה בשם הנמען
- התאם את הטון לסוג היחסים
- כתוב באורך סביר ומאוזן
- החזר רק את הברכה עצמה, ללא הסברים`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: `כתוב ברכת ${event} ל${name} (${relLabel}).` }],
      });

      const text = message.content[0].type === "text" ? message.content[0].text : "";
      return res.json({ text });
    } catch (error: any) {
      console.error("Reminder greeting error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה. נסו שוב." });
    }
  });

  app.post("/api/nikkud", async (req, res) => {
    try {
      const { text } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      if (text.length > 5000) {
        return res.status(400).json({ message: "הטקסט ארוך מדי (מקסימום 5000 תווים)" });
      }

      const systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: להוסיף ניקוד מלא ומדויק דקדוקית לטקסט עברי.
כללים:
${CONTEXT_ADHERENCE}
- הוסף ניקוד מלא לכל מילה בעברית
- הקפד על דיוק דקדוקי מוחלט
- שמור על הטקסט המקורי ללא שינוי - רק הוסף סימני ניקוד
- אל תשנה מילים, סדר, או תוכן
- החזר רק את הטקסט המנוקד, ללא הסברים`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: "user", content: `הוסף ניקוד מלא לטקסט הבא:\n\n${text}` }],
      });

      const result = message.content[0].type === "text" ? message.content[0].text : "";
      return res.json({ text: result });
    } catch (error: any) {
      console.error("Nikkud error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה בניקוד. נסו שוב." });
    }
  });

  app.post("/api/summarize", async (req, res) => {
    try {
      const { text, toneId } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      if (text.length > 5000) {
        return res.status(400).json({ message: "הטקסט ארוך מדי (מקסימום 5000 תווים)" });
      }

      const toneInstruction = toneId && tonePrompts[toneId]
        ? `כתוב את הסיכום בסגנון הבא: ${tonePrompts[toneId]}`
        : "כתוב את הסיכום בסגנון ברור ומקצועי.";

      const systemPrompt = `${GLOBAL_IDENTITY}

תפקידך: ליצור סיכום תמציתי בנקודות.
כללים:
- כתוב אך ורק בעברית
${CONTEXT_ADHERENCE}
- צור סיכום בנקודות (bullet points) תמציתי
- ${toneInstruction}
- שמור על המסרים המרכזיים של הטקסט
- 3-6 נקודות מקסימום
- החזר רק את הסיכום בנקודות, ללא כותרת או הסברים נוספים`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: `סכם את הטקסט הבא בנקודות:\n\n${text}` }],
      });

      const result = message.content[0].type === "text" ? message.content[0].text : "";
      return res.json({ text: result });
    } catch (error: any) {
      console.error("Summarize error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.status(500).json({ message: "אירעה שגיאה בסיכום. נסו שוב." });
    }
  });

  app.post("/api/suggest-theme", async (req, res) => {
    try {
      const { text } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      const systemPrompt = `${GLOBAL_IDENTITY}

אתה מנתח טקסט בעברית ומזהה את ההקשר, הטון הרגשי, ואירועי החיים שבו - כדי להמליץ על ערכת עיצוב ויזואלית מדויקת ותואמת.
${CONTEXT_ADHERENCE}

עליך לנתח את הטקסט ולהחזיר JSON בלבד (ללא טקסט נוסף) בפורמט הבא:
{
  "theme": "אחד מהערכות המפורטות למטה",
  "reason": "הסבר קצר בעברית למה נבחרה ערכה זו"
}

ערכות זמינות (theme):
purim | passover | rosh-hashana | sukkot | hanukkah | shavuot | tu-bishvat | yom-haatzmaut | lag-baomer | shabbat | jerusalem | wedding | engagement | baby | bar-mitzvah | birthday | graduation | retirement | anniversary | housewarming | memorial | condolences | spring-flowers | autumn-leaves | ocean | starry-night | desert | rain | formal-legal | formal-business | formal-academic | formal-medical | formal-tech | formal-education | formal-military | clean

כללי ניתוח וזיהוי (סדר עדיפות - בחר את ההתאמה הספציפית ביותר):

חגים ומועדים:
- פורים (תחפושות, משלוחי מנות, מגילה, עד דלא ידע) → purim
- פסח (מצות, סדר, חירות, יציאת מצרים, הגדה) → passover
- ראש השנה (שנה טובה, תפוח בדבש, שופר, כתיבה וחתימה טובה) → rosh-hashana
- סוכות (סוכה, לולב, אתרוג, ארבעת המינים) → sukkot
- חנוכה (חנוכייה, נרות, סביבון, סופגניות, נס גדול) → hanukkah
- שבועות (תורה, חלב, ביכורים, מתן תורה, תיקון ליל) → shavuot
- ט"ו בשבט (עצים, נטיעות, פירות, טבע ישראלי, אילנות) → tu-bishvat
- יום העצמאות (מדינה, דגל, ישראל, עצמאות, חגיגות לאומיות) → yom-haatzmaut
- ל"ג בעומר (מדורה, רשב"י, קשת, חצים, ספירת העומר) → lag-baomer
- שבת (שבת שלום, נרות שבת, קידוש, חלה, מנוחה) → shabbat
- ירושלים (עיר הקודש, כותל, מקדש, בירה, ירושלים של זהב) → jerusalem

אירועי חיים:
- חתונה (חתן, כלה, נישואין, חופה, טבעת נישואין) → wedding
- אירוסין (הצעת נישואין, אירוסין, טבעת, התארסנו) → engagement
- לידה/תינוק (תינוק, יולדת, מזל טוב ללידה, ברית, שלום זכר) → baby
- בר/בת מצווה (בר מצווה, בת מצווה, עליה לתורה, גיל 13, גיל 12) → bar-mitzvah
- יום הולדת (יום הולדת, מסיבה, בלונים, עוגה) → birthday
- סיום לימודים (תואר, בוגר, סיום, דיפלומה, השכלה, קבלת תעודה) → graduation
- פרישה/גמלאות (פרישה, גמלאות, סיום קריירה, פנסיה, פורש) → retirement
- יום נישואין (יום נישואין, שנות נישואין, חגיגת נישואין, יובל) → anniversary
- חנוכת בית (דירה חדשה, בית חדש, מעבר דירה, חנוכת בית, מזוזה) → housewarming
- יום זיכרון (זיכרון, נפילה, הנצחה, חלל, זכר לברכה) → memorial
- ניחומים/אבל (ניחומים, תנחומים, אבל, שבעה, נפטר, זכרונו) → condolences

טבע ואווירה (בחר כשהטון הדומיננטי מרמז על טבע/עונה/אווירה):
- אביב/פריחה (פרחים, אביב, פריחה, צבעים, ניצנים, טבע ירוק) → spring-flowers
- סתיו (סתיו, עלים נושרים, שלכת, צבעי חום וכתום) → autumn-leaves
- ים (ים, חוף, גלים, שייט, מים, אופק, רוגע ימי) → ocean
- לילה/כוכבים (לילה, כוכבים, ירח, שמיים, חלומות, שינה) → starry-night
- מדבר (מדבר, חול, נגב, ערבה, שקיעה, שממה) → desert
- גשם (גשם, חורף, טיפות, סערה, ברקים, ענניים) → rain

רשמי ומקצועי:
- משפטי/חוקי (חוזה, סעיפים, תביעה, עורך דין, בית משפט, פסק דין) → formal-legal
- עסקי רשמי (מכתב עסקי, הצעת מחיר, דוח, ישיבת דירקטוריון, חברה) → formal-business
- אקדמי (מחקר, מאמר, עבודה אקדמית, פרופסור, אוניברסיטה, תזה) → formal-academic
- רפואי (רפואה, טיפול, מרשם, חולה, בריאות, בית חולים, רופא) → formal-medical
- טכנולוגי (קוד, תוכנה, מערכת, סטארטאפ, היי-טק, אלגוריתם, פיתוח) → formal-tech
- חינוכי (בית ספר, תלמידים, מורה, שיעור, חינוך, כיתה, לימודים) → formal-education
- צבאי/ביטחוני (צבא, חייל, שירות, מילואים, בסיס, פיקוד, ביטחון) → formal-military

- אם לא ניתן לזהות הקשר ברור → clean

עקרונות ניתוח:
1. בחר תמיד את ההתאמה הספציפית ביותר - אם הטקסט מזכיר אירוע ספציפי, העדף אותו על פני קטגוריה כללית.
2. שים לב למילות מפתח, ביטויים מקובלים, ושמות חגים - גם אם הם לא מפורשים.
3. אם הטקסט מכיל רמזים לכמה ערכות, בחר את הדומיננטית ביותר.
4. ברכות ומכתבים רשמיים שמזכירים אירוע ספציפי → תעדיף את ערכת האירוע על פני "formal".

החזר JSON בלבד.`;

      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 256,
        system: systemPrompt,
        messages: [{ role: "user", content: `נתח את ההקשר של הטקסט הבא והמלץ על ערכת עיצוב:\n\n${text.substring(0, 1500)}` }],
      });

      const resultText = message.content[0].type === "text" ? message.content[0].text : "{}";
      const jsonMatch = resultText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return res.json(parsed);
      }
      return res.json({ theme: "clean", reason: "לא זוהה הקשר ספציפי" });
    } catch (error: any) {
      console.error("Suggest theme error:", error?.status, error?.message || error);
      if (error?.status === 429) {
        return res.status(429).json({ message: "יותר מדי בקשות. נסו שוב בעוד כמה שניות." });
      }
      return res.json({ theme: "clean", reason: "שגיאה בזיהוי" });
    }
  });

  return httpServer;
}
