export interface Reminder {
  id: string;
  name: string;
  date: string;
  relationship: string;
}

export const relationshipOptions = [
  { value: "mother", label: "אמא" },
  { value: "father", label: "אבא" },
  { value: "partner", label: "בן/בת זוג" },
  { value: "child", label: "ילד/ה" },
  { value: "sibling", label: "אח/ות" },
  { value: "friend", label: "חבר/ה" },
  { value: "boss", label: "בוס / מנהל" },
  { value: "colleague", label: "עמית/ה" },
  { value: "grandparent", label: "סבא/סבתא" },
  { value: "other", label: "אחר" },
];

const REMINDERS_KEY = "app-reminders";

export function loadReminders(): Reminder[] {
  try {
    const raw = localStorage.getItem(REMINDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveReminders(reminders: Reminder[]) {
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

export function addReminder(reminder: Omit<Reminder, "id">): Reminder[] {
  const reminders = loadReminders();
  const newReminder: Reminder = { ...reminder, id: Date.now().toString() };
  reminders.push(newReminder);
  saveReminders(reminders);
  return reminders;
}

export function removeReminder(id: string): Reminder[] {
  const reminders = loadReminders().filter(r => r.id !== id);
  saveReminders(reminders);
  return reminders;
}

export function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [month, day] = dateStr.split("-").slice(1).map(Number);
  const thisYear = new Date(today.getFullYear(), month - 1, day);
  thisYear.setHours(0, 0, 0, 0);
  if (thisYear < today) {
    thisYear.setFullYear(thisYear.getFullYear() + 1);
  }
  return Math.ceil((thisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getRelationshipLabel(value: string): string {
  return relationshipOptions.find(r => r.value === value)?.label || value;
}
