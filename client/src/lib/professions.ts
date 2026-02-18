export interface ProfessionTool {
  id: string;
  label: string;
  placeholder: string;
  needsInput: boolean;
}

export interface Profession {
  id: string;
  label: string;
  icon: string;
  tools: ProfessionTool[];
}

export const professions: Profession[] = [
  {
    id: "lawyer",
    label: 'עו"ד',
    icon: "Scale",
    tools: [
      { id: "summarize-legal", label: "סיכום מסמך משפטי", placeholder: "הדביקו כאן את המסמך המשפטי לסיכום...", needsInput: true },
      { id: "demand-letter", label: "ניסוח מכתב דרישה", placeholder: "תארו את הנושא, הצדדים המעורבים והדרישה...", needsInput: true },
      { id: "client-update", label: "עדכון ללקוח (שפה פשוטה)", placeholder: "תארו את ההתפתחות המשפטית שרוצים לעדכן עליה...", needsInput: true },
      { id: "settlement-proposal", label: "הצעת פשרה", placeholder: "תארו את המחלוקת ואת תנאי הפשרה המוצעים...", needsInput: true },
      { id: "clause-explanation", label: "הסבר סעיף", placeholder: "הדביקו כאן את הסעיף שצריך להסביר...", needsInput: true },
    ],
  },
  {
    id: "journalist",
    label: "עיתונאי",
    icon: "Newspaper",
    tools: [
      { id: "headline", label: "מחולל כותרות", placeholder: "תארו בקצרה את נושא הכתבה...", needsInput: true },
      { id: "lead-paragraph", label: "כתיבת פסקת פתיחה", placeholder: "תנו את הפרטים העיקריים: מי, מה, מתי, איפה, למה...", needsInput: true },
      { id: "interview-questions", label: "שאלות לראיון", placeholder: "מי המרואיין ומה הנושא?", needsInput: true },
      { id: "fact-summary", label: "סיכום עובדות", placeholder: "הדביקו כאן את חומר הגלם לסיכום...", needsInput: true },
      { id: "social-teaser", label: "טיזר לרשתות חברתיות", placeholder: "תארו את הכתבה שרוצים לקדם...", needsInput: true },
    ],
  },
  {
    id: "blogger",
    label: "בלוגר / יוצר תוכן",
    icon: "PenLine",
    tools: [
      { id: "content-ideas", label: "רעיונות לפוסט הבא", placeholder: "מה הנישה או הנושא שלכם?", needsInput: true },
      { id: "seo-title", label: "כותרת מותאמת SEO", placeholder: "מה נושא הפוסט?", needsInput: true },
      { id: "intro-paragraph", label: "פסקת פתיחה", placeholder: "מה הנושא המרכזי של הפוסט?", needsInput: true },
      { id: "listicle", label: "מחולל ליסטיקל", placeholder: "מה הנושא? (למשל: 10 טיפים ל...)", needsInput: true },
      { id: "cta", label: "קריאה לפעולה (CTA)", placeholder: "מה הפעולה שאתם רוצים שהקורא יעשה?", needsInput: true },
    ],
  },
  {
    id: "realtor",
    label: 'מתווך נדל"ן',
    icon: "Home",
    tools: [
      { id: "property-description", label: "תיאור נכס למודעה", placeholder: "פרטו: סוג נכס, גודל, מיקום, מאפיינים בולטים...", needsInput: true },
      { id: "viewing-followup", label: "פולו-אפ אחרי סיור", placeholder: "שם הלקוח, הנכס שראו, ורשמים...", needsInput: true },
      { id: "price-negotiation", label: "תסריט משא ומתן", placeholder: "מחיר מבוקש, הצעה נגדית, ונקודות חוזק...", needsInput: true },
      { id: "neighborhood", label: "הצגת שכונה", placeholder: "שם השכונה ומאפיינים עיקריים...", needsInput: true },
      { id: "open-house", label: "הזמנה ליום פתוח", placeholder: "כתובת, תאריך, שעות ופרטים נוספים...", needsInput: true },
    ],
  },
  {
    id: "teacher",
    label: "מורה / מחנך",
    icon: "GraduationCap",
    tools: [
      { id: "lesson-plan", label: "סיכום מערך שיעור", placeholder: "נושא השיעור, גיל התלמידים, ומטרות...", needsInput: true },
      { id: "parent-update", label: "עדכון להורים", placeholder: "שם התלמיד/ה, נושא העדכון (חיובי/בונה)...", needsInput: true },
      { id: "student-feedback", label: "משוב לתלמיד", placeholder: "שם התלמיד/ה, הישגים ונקודות לשיפור...", needsInput: true },
      { id: "quiz-generator", label: "מחולל שאלות", placeholder: "נושא, רמת קושי, מספר שאלות...", needsInput: true },
      { id: "field-trip", label: "הנחיות לטיול", placeholder: "יעד, תאריך, ציוד נדרש...", needsInput: true },
    ],
  },
  {
    id: "developer",
    label: "מפתח תוכנה",
    icon: "Monitor",
    tools: [
      { id: "explain-code", label: "הסבר קוד לאנשים רגילים", placeholder: "הדביקו כאן את הקוד או תארו את הפיצ'ר...", needsInput: true },
      { id: "commit-message", label: "כתיבת Commit Message", placeholder: "מה השינויים שעשיתם?", needsInput: true },
      { id: "feature-request", label: "טיוטת Feature Request", placeholder: "תארו את הפיצ'ר המבוקש ואת הצורך...", needsInput: true },
      { id: "bug-report", label: "סיכום באג", placeholder: "מה קרה, מה ציפיתם שיקרה, צעדים לשחזור...", needsInput: true },
      { id: "docs-intro", label: "פתיחה לדוקומנטציה", placeholder: "שם הפרויקט ומה הוא עושה...", needsInput: true },
    ],
  },
  {
    id: "doctor",
    label: "רופא / מטפל",
    icon: "Stethoscope",
    tools: [
      { id: "post-visit", label: "הנחיות אחרי ביקור", placeholder: "סוג הטיפול והנחיות עיקריות...", needsInput: true },
      { id: "appointment-reminder", label: "תזכורת לתור", placeholder: "שם המטופל, תאריך, שעה, הכנות נדרשות...", needsInput: true },
      { id: "medical-blog", label: "רעיון לבלוג רפואי", placeholder: "תחום התמחות או נושא שמעניין...", needsInput: true },
      { id: "referral-summary", label: "סיכום הפניה", placeholder: "סיבת ההפניה, ממצאים, רקע רפואי רלוונטי...", needsInput: true },
      { id: "empathetic-followup", label: "פולו-אפ אמפתי", placeholder: "שם המטופל ומצבו...", needsInput: true },
    ],
  },
  {
    id: "hr",
    label: "מנהל משאבי אנוש",
    icon: "Users",
    tools: [
      { id: "job-description", label: "טיוטת תיאור משרה", placeholder: "שם התפקיד, דרישות, ותחומי אחריות...", needsInput: true },
      { id: "rejection-letter", label: "מכתב דחייה מנומס", placeholder: "שם המועמד/ת, התפקיד, וסיבה כללית...", needsInput: true },
      { id: "internal-announcement", label: "הודעה פנים-ארגונית", placeholder: "מה ההודעה? (מינוי, שינוי, אירוע...)", needsInput: true },
      { id: "interview-feedback", label: "משוב ראיון", placeholder: "שם המועמד/ת, תפקיד, רשמים מהראיון...", needsInput: true },
      { id: "team-building", label: "הזמנה לגיבוש צוות", placeholder: "סוג הפעילות, תאריך, מיקום...", needsInput: true },
    ],
  },
  {
    id: "salesperson",
    label: "איש מכירות",
    icon: "Target",
    tools: [
      { id: "cold-outreach", label: "מייל פנייה קרה", placeholder: "מי הלקוח הפוטנציאלי? מה המוצר/שירות?", needsInput: true },
      { id: "objection-handler", label: "תסריט התמודדות עם התנגדויות", placeholder: "מה ההתנגדות הנפוצה? (יקר, לא צריך, לא עכשיו...)", needsInput: true },
      { id: "post-demo-followup", label: "פולו-אפ אחרי דמו", placeholder: "שם הלקוח, מה הוצג, נקודות מפתח...", needsInput: true },
      { id: "pitch-summary", label: "סיכום פיץ'", placeholder: "מה המוצר/שירות? מה הבעיה שהוא פותר?", needsInput: true },
      { id: "referral-request", label: "בקשת הפניה", placeholder: "מי הלקוח הקיים ומה ההצלחה שחווה...", needsInput: true },
    ],
  },
  {
    id: "chef",
    label: "שף / מסעדן",
    icon: "UtensilsCrossed",
    tools: [
      { id: "menu-description", label: "תיאור מנה לתפריט", placeholder: "שם המנה, רכיבים, טכניקת הכנה...", needsInput: true },
      { id: "daily-special", label: "פוסט ספיישל יומי", placeholder: "מה הספיישל של היום? מרכיבים בולטים...", needsInput: true },
      { id: "bad-review-response", label: "תגובה לביקורת שלילית", placeholder: "הדביקו כאן את הביקורת...", needsInput: true },
      { id: "supplier-order", label: "רשימת הזמנה מספק", placeholder: "מה צריך להזמין? כמויות משוערות...", needsInput: true },
      { id: "recipe-story", label: "סיפור מאחורי המתכון", placeholder: "שם המתכון ומה מיוחד בו...", needsInput: true },
    ],
  },
  {
    id: "trainer",
    label: "מאמן כושר",
    icon: "Dumbbell",
    tools: [
      { id: "motivational-message", label: "הודעת מוטיבציה", placeholder: "מה המטרה או האתגר של המתאמן?", needsInput: true },
      { id: "nutrition-tip", label: "טיפ תזונה יומי", placeholder: "נושא (למשל: חלבון, שתייה, ארוחת בוקר...)", needsInput: true },
      { id: "progress-checkin", label: "צ'ק-אין התקדמות", placeholder: "שם המתאמן/ת, הישגים אחרונים...", needsInput: true },
      { id: "workout-summary", label: "סיכום אימון", placeholder: "סוג אימון, תרגילים, משך זמן...", needsInput: true },
      { id: "new-client-onboarding", label: "קליטת לקוח חדש", placeholder: "שם, מטרות כושר, רקע רפואי רלוונטי...", needsInput: true },
    ],
  },
  {
    id: "accountant",
    label: 'רו"ח',
    icon: "Calculator",
    tools: [
      { id: "tax-reminder", label: "תזכורת דדליין מס", placeholder: "סוג הדוח, תאריך יעד...", needsInput: true },
      { id: "financial-summary", label: "סיכום כספי בשפה פשוטה", placeholder: "הדביקו נתונים כספיים או תארו את המצב...", needsInput: true },
      { id: "document-request", label: "רשימת מסמכים נדרשים", placeholder: "סוג הלקוח ומטרה (דוח שנתי, החזר מס...)", needsInput: true },
      { id: "business-tip", label: "טיפ עסקי", placeholder: "נושא (למשל: ניכויים, הוצאות מוכרות, תכנון מס...)", needsInput: true },
      { id: "meeting-summary", label: "סיכום פגישה", placeholder: "מה נדון? החלטות עיקריות...", needsInput: true },
    ],
  },
  {
    id: "architect",
    label: "אדריכל / מעצב פנים",
    icon: "Palette",
    tools: [
      { id: "design-concept", label: "תיאור קונספט עיצובי", placeholder: "סגנון, חומרים, צבעים, השראה...", needsInput: true },
      { id: "client-brief", label: "סיכום בריף לקוח", placeholder: "דרישות הלקוח, תקציב, לוחות זמנים...", needsInput: true },
      { id: "permit-update", label: "עדכון סטטוס היתר", placeholder: "שלב בתהליך, מה נותר, מועדים...", needsInput: true },
      { id: "material-rationale", label: "נימוק בחירת חומרים", placeholder: "מה החומרים שנבחרו ולמה...", needsInput: true },
      { id: "design-feedback", label: "בקשת משוב עיצוב", placeholder: "מה מוצג ומה רוצים לשמוע...", needsInput: true },
    ],
  },
  {
    id: "artist",
    label: "אמן / מוזיקאי",
    icon: "Music",
    tools: [
      { id: "press-release", label: "הודעה לעיתונות", placeholder: "שם היצירה/אלבום, תאריך השקה, פרטים...", needsInput: true },
      { id: "gig-announcement", label: "הכרזה על הופעה", placeholder: "מקום, תאריך, שעה, מחיר כרטיסים...", needsInput: true },
      { id: "fan-newsletter", label: "ניוזלטר למעריצים", placeholder: "מה חדש? הופעות קרובות, יצירות חדשות...", needsInput: true },
      { id: "bio", label: "ביו / אודות", placeholder: "רקע, סגנון, הישגים, השראות...", needsInput: true },
      { id: "grant-application", label: "סיכום לבקשת מענק", placeholder: "שם הפרויקט, מטרות, תקציב...", needsInput: true },
    ],
  },
  {
    id: "ecommerce",
    label: "מוכר אונליין",
    icon: "ShoppingBag",
    tools: [
      { id: "product-description", label: "תיאור מוצר", placeholder: "שם המוצר, מאפיינים, יתרונות...", needsInput: true },
      { id: "shipping-update", label: "עדכון משלוח", placeholder: "מספר הזמנה, סטטוס, זמן אספקה צפוי...", needsInput: true },
      { id: "review-request", label: "בקשת ביקורת", placeholder: "שם המוצר ומתי נרכש...", needsInput: true },
      { id: "discount-announcement", label: "הכרזה על מבצע", placeholder: "סוג ההנחה, מוצרים, תקופת המבצע...", needsInput: true },
      { id: "return-policy", label: "הסבר מדיניות החזרות", placeholder: "תנאי ההחזרה העיקריים...", needsInput: true },
    ],
  },
];
