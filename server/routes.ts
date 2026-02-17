import type { Express } from "express";
import { createServer, type Server } from "http";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const tonePrompts: Record<string, string> = {
  assertive: "שכתב את הטקסט הבא בטון אסרטיבי, ברור ותקיף אך מכבד. הטקסט צריך לבטא ביטחון עצמי ועמדה ברורה.",
  professional: "שכתב את הטקסט הבא בטון מקצועי ועסקי. השתמש בשפה פורמלית, מדויקת ומכובדת המתאימה לסביבה עסקית.",
  empathetic: "שכתב את הטקסט הבא בטון אמפתי ורגיש. הבע הבנה, חמלה ורגישות לרגשות הצד השני.",
  funny: "שכתב את הטקסט הבא בטון מצחיק והומוריסטי. הוסף הומור, משחקי מילים ונימה קלילה תוך שמירה על המסר.",
  formal: "שכתב את הטקסט הבא בטון רציני ופורמלי. השתמש בשפה מכובדת, מדויקת וחגיגית.",
  firm: "שכתב את הטקסט הבא בטון תקיף וסמכותי. הטקסט צריך לשדר כוח, החלטיות ואי-סובלנות כלפי התנהגות לא ראויה.",
  apologetic: "שכתב את הטקסט הבא בטון מתנצל. הבע חרטה, אחריות ורצון לתקן את המצב.",
  sarcastic: "שכתב את הטקסט הבא בטון ציני ושנון. השתמש באירוניה, סרקזם חכם ומילים חדות.",
  succinct: "שכתב את הטקסט הבא בצורה קצרה ותמציתית. לך ישר לעניין, ללא מילים מיותרות.",
  flattering: "שכתב את הטקסט הבא בטון מחמיא ומתחנף. הוסף מחמאות, הערכה מוגזמת והאדרה.",
  romantic: "שכתב את הטקסט הבא בטון פיוטי ורומנטי. השתמש בדימויים, מטאפורות ושפה ציורית.",
  casual: "שכתב את הטקסט הבא בטון קליל ולא פורמלי. השתמש בסלנג ישראלי, שפה יומיומית ונימה חברית.",
  academic: "שכתב את הטקסט הבא בשפה אקדמית גבוהה. השתמש במונחים מקצועיים, משפטים מורכבים וסגנון מדעי.",
  diplomatic: "שכתב את הטקסט הבא בטון דיפלומטי ופוליטי. היה מאוזן, זהיר ומכבד את כל הצדדים.",
  persuasive: "שכתב את הטקסט הבא בטון משכנע ומכירתי. השתמש בטכניקות שכנוע, הדגש יתרונות וצור תחושת דחיפות.",
  "passive-aggressive": "שכתב את הטקסט הבא בטון פסיבי-אגרסיבי. הסתר ביקורת מאחורי מילים נחמדות לכאורה, עם עוקץ סמוי.",
  simplistic: "שכתב את הטקסט הבא בשפה פשוטה מאוד. השתמש במילים קצרות, משפטים פשוטים ושפה שכולם יכולים להבין.",
  elegant: "שכתב את הטקסט הבא בטון אלגנטי ומכובד. השתמש בשפה מעודנת, מלוטשת ומכובדת.",
  "vent-cleanup": "קח את הטקסט הזועם הזה והפוך אותו לטקסט ענייני, מכובד ובונה. הסר את הכעס אבל שמור על המסר המרכזי.",
  motivational: "שכתב את הטקסט הבא בטון מעודד ומדרבן. הוסף אנרגיה חיובית, השראה ותחושת 'אפשר הכל'.",
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/rewrite", async (req, res) => {
    try {
      const { text, toneId } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "נא להזין טקסט" });
      }

      if (!toneId || !tonePrompts[toneId]) {
        return res.status(400).json({ message: "טון לא תקין" });
      }

      if (text.length > 5000) {
        return res.status(400).json({ message: "הטקסט ארוך מדי (מקסימום 5000 תווים)" });
      }

      const systemPrompt = `אתה עוזר כתיבה מקצועי בעברית. תפקידך לשכתב טקסטים בטונים שונים.
כללים:
- כתוב אך ורק בעברית
- שמור על המסר המקורי של הטקסט
- החזר רק את הטקסט המשוכתב, ללא הסברים או הערות
- שמור על אורך דומה לטקסט המקורי (אלא אם הטון דורש קיצור)`;

      const tonePrompt = tonePrompts[toneId];

      // Using claude-sonnet-4-20250514 (latest model per Anthropic integration)
      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `${tonePrompt}\n\nהטקסט המקורי:\n${text}`,
          },
        ],
      });

      const rewrittenText = message.content[0].type === "text" ? message.content[0].text : "";

      return res.json({ rewrittenText });
    } catch (error: any) {
      console.error("Rewrite error:", error?.message || error);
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

  return httpServer;
}
