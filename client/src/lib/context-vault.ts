export interface ContextProfile {
  id: string;
  name: string;
  icon: string;
  createdAt: number;
  updatedAt: number;
  fields: ContextFields;
}

export interface ContextFields {
  targetPerson: string;
  relationship: string;
  relationshipHistory: string;
  keyGoals: string;
  sensitivePoints: string;
  importantDates: string;
  recurringPhrases: string;
  tonePreference: string;
  backgroundInfo: string;
  specialNotes: string;
}

export const FIELD_LABELS: Record<keyof ContextFields, string> = {
  targetPerson: "אדם/גורם מטרה",
  relationship: "סוג הקשר",
  relationshipHistory: "היסטוריית הקשר",
  keyGoals: "מטרות מרכזיות",
  sensitivePoints: "נקודות רגישות",
  importantDates: "תאריכים חשובים",
  recurringPhrases: "ביטויים חוזרים / שפה אופיינית",
  tonePreference: "העדפת טון (רשמי/לא רשמי)",
  backgroundInfo: "מידע רקע כללי",
  specialNotes: "הערות מיוחדות",
};

export const FIELD_PLACEHOLDERS: Record<keyof ContextFields, string> = {
  targetPerson: 'לדוגמה: "יוסי כהן, מנהל הפרויקט שלי"',
  relationship: 'לדוגמה: "לקוח עסקי ותיק", "חבר קרוב", "מנהל ישיר"',
  relationshipHistory: 'לדוגמה: "עובדים יחד 3 שנים, היו כמה חיכוכים בפרויקט האחרון"',
  keyGoals: 'לדוגמה: "לשמור על יחסים טובים", "לסגור עסקה", "לבקש העלאה"',
  sensitivePoints: 'לדוגמה: "רגיש לביקורת", "לא אוהב שדוחים אותו", "חשוב לו כבוד"',
  importantDates: 'לדוגמה: "יום הולדת ב-15 במרץ", "תחילת עבודה ב-2022"',
  recurringPhrases: 'לדוגמה: "תמיד אומר בהצלחה", "משתמש במילה מעולה"',
  tonePreference: 'לדוגמה: "רשמי אבל חם", "מקצועי ותמציתי", "ידידותי ולא פורמלי"',
  backgroundInfo: 'לדוגמה: "גר בתל אביב, אוהב טיולים, יש לו 3 ילדים"',
  specialNotes: 'לדוגמה: "להימנע מהזכרת הפרויקט הקודם", "לציין הערכה לעבודתו"',
};

export const PROFILE_ICONS = [
  "Briefcase", "User", "Users", "Heart", "Star", "Building",
  "GraduationCap", "Home", "Coffee", "Globe", "Shield", "Lightbulb",
  "MessageCircle", "Target", "Award", "Bookmark",
];

const STORAGE_KEY = "context-vault-profiles";

export function emptyFields(): ContextFields {
  return {
    targetPerson: "",
    relationship: "",
    relationshipHistory: "",
    keyGoals: "",
    sensitivePoints: "",
    importantDates: "",
    recurringPhrases: "",
    tonePreference: "",
    backgroundInfo: "",
    specialNotes: "",
  };
}

export function createProfile(name: string, icon: string): ContextProfile {
  return {
    id: `ctx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    icon,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    fields: emptyFields(),
  };
}

export function loadProfiles(): ContextProfile[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: ContextProfile[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

export function addProfile(profile: ContextProfile): ContextProfile[] {
  const profiles = loadProfiles();
  profiles.unshift(profile);
  saveProfiles(profiles);
  return profiles;
}

export function updateProfile(id: string, updates: Partial<ContextProfile>): ContextProfile[] {
  const profiles = loadProfiles();
  const idx = profiles.findIndex(p => p.id === id);
  if (idx >= 0) {
    profiles[idx] = { ...profiles[idx], ...updates, updatedAt: Date.now() };
  }
  saveProfiles(profiles);
  return profiles;
}

export function deleteProfile(id: string): ContextProfile[] {
  const profiles = loadProfiles().filter(p => p.id !== id);
  saveProfiles(profiles);
  return profiles;
}

export function getProfile(id: string): ContextProfile | undefined {
  return loadProfiles().find(p => p.id === id);
}

export function buildContextPrompt(fields: ContextFields, currentUpdate?: string): string {
  const parts: string[] = [];
  if (fields.targetPerson) parts.push(`אדם/גורם מטרה: ${fields.targetPerson}`);
  if (fields.relationship) parts.push(`סוג הקשר: ${fields.relationship}`);
  if (fields.relationshipHistory) parts.push(`היסטוריית הקשר: ${fields.relationshipHistory}`);
  if (fields.keyGoals) parts.push(`מטרות מרכזיות: ${fields.keyGoals}`);
  if (fields.sensitivePoints) parts.push(`נקודות רגישות (יש להיזהר!): ${fields.sensitivePoints}`);
  if (fields.importantDates) parts.push(`תאריכים חשובים: ${fields.importantDates}`);
  if (fields.recurringPhrases) parts.push(`ביטויים חוזרים / שפה אופיינית: ${fields.recurringPhrases}`);
  if (fields.tonePreference) parts.push(`העדפת טון: ${fields.tonePreference}`);
  if (fields.backgroundInfo) parts.push(`מידע רקע: ${fields.backgroundInfo}`);
  if (fields.specialNotes) parts.push(`הערות מיוחדות: ${fields.specialNotes}`);
  if (currentUpdate) parts.push(`עדכון נוכחי (מה חדש היום): ${currentUpdate}`);
  return parts.join("\n");
}
