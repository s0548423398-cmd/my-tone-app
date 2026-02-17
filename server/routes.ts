import type { Express } from "express";
import { createServer, type Server } from "http";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const tonePrompts: Record<string, string> = {
  professional: "שכתב את הטקסט הבא בטון מקצועי ועסקי. השתמש בשפה פורמלית, מדויקת ומכובדת המתאימה לסביבה עסקית.",
  formal: "שכתב את הטקסט הבא בטון רציני ופורמלי. השתמש בשפה מכובדת, מדויקת וחגיגית.",
  academic: "שכתב את הטקסט הבא בשפה אקדמית גבוהה. השתמש במונחים מקצועיים, משפטים מורכבים וסגנון מדעי.",
  diplomatic: "שכתב את הטקסט הבא בטון דיפלומטי ופוליטי. היה מאוזן, זהיר ומכבד את כל הצדדים.",
  elegant: "שכתב את הטקסט הבא בטון אלגנטי ומכובד. השתמש בשפה מעודנת, מלוטשת ומכובדת.",
  legal: "שכתב את הטקסט הבא בשפה משפטית מקצועית. השתמש במונחים משפטיים, ניסוח זהיר ומדויק, וסגנון רשמי המתאים למסמכים משפטיים.",
  scientific: "שכתב את הטקסט הבא בשפה מדעית מדויקת. השתמש בטרמינולוגיה מדעית, ניסוח אובייקטיבי, והצגת עובדות בצורה שיטתית.",
  corporate: "שכתב את הטקסט הבא בשפה תאגידית-ארגונית. השתמש בז'רגון עסקי, ביטויים ניהוליים, וטון שמתאים לתקשורת פנים-ארגונית מקצועית.",
  "customer-support": "שכתב את הטקסט הבא בסגנון שירות לקוחות מקצועי. היה אדיב, סבלני, ממוקד פתרון, והצע עזרה בצורה חמה ומכבדת.",
  "interview-prep": "שכתב את הטקסט הבא כתשובה מקצועית לראיון עבודה. נסח בצורה ברורה, ביטחונית ומשכנעת, תוך הדגשת יכולות וניסיון.",
  funny: "שכתב את הטקסט הבא בטון מצחיק והומוריסטי. הוסף הומור, משחקי מילים ונימה קלילה תוך שמירה על המסר.",
  sarcastic: "שכתב את הטקסט הבא בטון ציני ושנון. השתמש באירוניה, סרקזם חכם ומילים חדות.",
  romantic: "שכתב את הטקסט הבא בטון פיוטי ורומנטי. השתמש בדימויים, מטאפורות ושפה ציורית.",
  storyteller: "שכתב את הטקסט הבא בסגנון סיפורי מרתק. הפוך אותו לנרטיב עם פתיחה, אמצע וסוף, תוך שימוש בתיאורים חיים ודמויות.",
  dramatic: "שכתב את הטקסט הבא בטון דרמטי ותיאטרלי. הגזם בתיאורים, הוסף מתח ורגש, וכתוב כאילו זה מונולוג על הבמה.",
  biblical: "שכתב את הטקסט הבא בעברית מקראית עתיקה. השתמש בלשון התנ\"ך, ניסוחים ארכאיים, ומבנה משפטים תנ\"כי.",
  rhyming: "שכתב את הטקסט הבא בצורה מחורזת. צור חרוזים בעברית, קצב שירי, ומבנה של שיר או פזמון תוך שמירה על המסר.",
  minimalist: "שכתב את הטקסט הבא בסגנון מינימליסטי קיצוני. כל מילה חייבת להיות הכרחית. צור אפקט מקסימלי עם מינימום מילים.",
  "news-reporter": "שכתב את הטקסט הבא בסגנון דיווח חדשותי. כתוב בגוף שלישי, בצורה עובדתית ואובייקטיבית, עם כותרת וליד כמו בכתבה.",
  philosophical: "שכתב את הטקסט הבא בטון פילוסופי עמוק. הוסף שאלות קיומיות, הרהורים, ונקודת מבט רחבה על המשמעות העמוקה.",
  empathetic: "שכתב את הטקסט הבא בטון אמפתי ורגיש. הבע הבנה, חמלה ורגישות לרגשות הצד השני.",
  apologetic: "שכתב את הטקסט הבא בטון מתנצל. הבע חרטה, אחריות ורצון לתקן את המצב.",
  assertive: "שכתב את הטקסט הבא בטון אסרטיבי, ברור ותקיף אך מכבד. הטקסט צריך לבטא ביטחון עצמי ועמדה ברורה.",
  firm: "שכתב את הטקסט הבא בטון תקיף וסמכותי. הטקסט צריך לשדר כוח, החלטיות ואי-סובלנות כלפי התנהגות לא ראויה.",
  motivational: "שכתב את הטקסט הבא בטון מעודד ומדרבן. הוסף אנרגיה חיובית, השראה ותחושת 'אפשר הכל'.",
  "vent-cleanup": "קח את הטקסט הזועם הזה והפוך אותו לטקסט ענייני, מכובד ובונה. הסר את הכעס אבל שמור על המסר המרכזי.",
  coaching: "שכתב את הטקסט הבא בסגנון מאמן אישי. שאל שאלות מכוונות, עודד חשיבה עצמאית, והצע כיווני פעולה מעצימים.",
  spiritual: "שכתב את הטקסט הבא בטון רוחני ומעורר השראה. הוסף עומק רגשי, חוכמה פנימית, ותחושת שלווה ומשמעות.",
  skeptical: "שכתב את הטקסט הבא בטון ספקני וביקורתי. הטל ספק, שאל שאלות קשות, ודרוש הוכחות - אבל בצורה מכבדת.",
  simplistic: "שכתב את הטקסט הבא בשפה פשוטה מאוד. השתמש במילים קצרות, משפטים פשוטים ושפה שכולם יכולים להבין.",
  casual: "שכתב את הטקסט הבא בטון קליל ולא פורמלי. השתמש בסלנג ישראלי, שפה יומיומית ונימה חברית.",
  persuasive: "שכתב את הטקסט הבא בטון משכנע ומכירתי. השתמש בטכניקות שכנוע, הדגש יתרונות וצור תחושת דחיפות.",
  flattering: "שכתב את הטקסט הבא בטון מחמיא ומתחנף. הוסף מחמאות, הערכה מוגזמת והאדרה.",
  "passive-aggressive": "שכתב את הטקסט הבא בטון פסיבי-אגרסיבי. הסתר ביקורת מאחורי מילים נחמדות לכאורה, עם עוקץ סמוי.",
  succinct: "שכתב את הטקסט הבא בצורה קצרה ותמציתית. לך ישר לעניין, ללא מילים מיותרות.",
  "sales-marketing": "שכתב את הטקסט הבא בסגנון שיווקי ומכירתי מקצועי. השתמש בכותרות מושכות, קריאות לפעולה, והדגשת ערך ייחודי.",
  "gen-z": "שכתב את הטקסט הבא בסלנג של דור Z. השתמש בביטויים עכשוויים, קיצורים, ושפה צעירה ואינטרנטית בעברית.",
  "kids-friendly": "שכתב את הטקסט הבא בשפה מתאימה לילדים. השתמש במילים פשוטות, משפטים קצרים, ונימה חמה ומעודדת שילדים יבינו.",
  influencer: "שכתב את הטקסט הבא בסגנון אינפלואנסר ברשתות חברתיות. כתוב בצורה אישית, מרגשת, עם קריאה למעורבות ושיתוף.",
  debating: "שכתב את הטקסט הבא בסגנון דיבייט משכנע. בנה טיעונים חזקים, השתמש בראיות, הפרך טענות נגד, והצג עמדה ברורה.",
};

const lengthInstructions: Record<string, string> = {
  short: "כתוב בצורה קצרה ותמציתית ככל האפשר. מקסימום 2-3 משפטים.",
  normal: "שמור על אורך דומה לטקסט המקורי.",
  detailed: "הרחב את הטקסט עם פרטים נוספים, דוגמאות והסברים. כתוב גרסה מפורטת ומעמיקה יותר.",
};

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
      const { text, toneId, length = "normal", audience, mode = "rewrite", persona = "general", gender = "neutral", intent, style_examples } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      if (!toneId || !tonePrompts[toneId]) {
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

      const isReplyMode = mode === "reply";
      const tonePrompt = tonePrompts[toneId];

      let systemPrompt: string;
      let userContent: string;

      const intentInstruction = intent && typeof intent === "string" && intent.trim().length > 0
        ? `\n- חשוב מאוד: כוונת המשתמש לתגובה: "${intent.trim()}". עקוב אחרי כוונה זו בדיוק ושלב אותה בתשובה בצורה טבעית.`
        : "";

      if (isReplyMode) {
        systemPrompt = `אתה עוזר כתיבה מקצועי בעברית. תפקידך לעזור למשתמש להגיב להודעה שקיבל.
כללים:
- כתוב אך ורק בעברית
- אל תשכתב את ההודעה שהתקבלה - במקום זאת, כתוב תשובה ישירה אליה
- צור תשובה טבעית ואנושית שנשמעת כמו בן אדם אמיתי, לא כמו רובוט
- התשובה צריכה להיות בטון שנבחר
- החזר רק את התשובה, ללא הסברים או הערות
- ${lengthInstruction}${audienceInstruction}${personaInstruction}${genderInstruction}${intentInstruction}${styleInstruction}`;

        userContent = intent && intent.trim().length > 0
          ? `כתוב תשובה להודעה הבאה בטון המבוקש.\n\nהטון: ${tonePrompt}\n\nההודעה שהתקבלה:\n${text}\n\nהמטרה שלי בתגובה: ${intent.trim()}`
          : `כתוב תשובה להודעה הבאה בטון המבוקש.\n\nהטון: ${tonePrompt}\n\nההודעה שהתקבלה:\n${text}`;
      } else {
        systemPrompt = `אתה עוזר כתיבה מקצועי בעברית. תפקידך לשכתב טקסטים בטונים שונים.
כללים:
- כתוב אך ורק בעברית
- שמור על המסר המקורי של הטקסט
- החזר רק את הטקסט המשוכתב, ללא הסברים או הערות
- ${lengthInstruction}${audienceInstruction}${personaInstruction}${genderInstruction}${styleInstruction}`;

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

      const systemPrompt = `אתה מנוע אינטליגנציה חברתית מומחה. ${contextDescription} במבנה JSON בלבד.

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
      const { previousOutput, refinementRequest, toneId, persona = "general", gender = "neutral" } = req.body;

      if (!previousOutput || typeof previousOutput !== "string" || previousOutput.trim().length === 0) {
        return res.status(400).json({ message: "אין טקסט לשיפור" });
      }

      if (!refinementRequest || typeof refinementRequest !== "string" || refinementRequest.trim().length === 0) {
        return res.status(400).json({ message: "נא לכתוב מה לשנות" });
      }

      const tonePrompt = toneId && tonePrompts[toneId] ? tonePrompts[toneId] : "";
      const personaInstruction = persona && personaInstructions[persona] ? `\n- ${personaInstructions[persona]}` : "";
      const genderInstruction = gender && genderInstructions[gender] ? `\n- חובה: ${genderInstructions[gender]}` : "";

      const systemPrompt = `אתה עוזר כתיבה מקצועי בעברית. אתה כרגע במצב "שיפור" (Refinement Mode).
כללים:
- כתוב אך ורק בעברית
- קיבלת טקסט שכבר נוצר קודם. תפקידך לערוך ולשפר אותו לפי בקשת המשתמש
- אל תתחיל מחדש - עבוד על הטקסט הקיים ושנה רק את מה שהמשתמש מבקש
- שמור על הטון והסגנון הקיימים אלא אם המשתמש מבקש במפורש לשנות אותם${tonePrompt ? `\n- הטון הנוכחי: ${tonePrompt}` : ""}${personaInstruction}${genderInstruction}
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

      const systemPrompt = `אתה עוזר כתיבה מקצועי בעברית. תפקידך לשדרג טקסטים.
כללים:
- כתוב אך ורק בעברית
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

  return httpServer;
}
