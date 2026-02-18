export interface HolidayEvent {
  id: string;
  label: string;
  icon: string;
}

export interface Recipient {
  id: string;
  label: string;
}

export const holidayEvents: HolidayEvent[] = [
  { id: "rosh-hashana", label: "ראש השנה", icon: "Apple" },
  { id: "sukkot", label: "סוכות", icon: "TreePine" },
  { id: "hanukkah", label: "חנוכה", icon: "Flame" },
  { id: "purim", label: "פורים", icon: "PartyPopper" },
  { id: "passover", label: "פסח", icon: "Wheat" },
  { id: "shavuot", label: "שבועות", icon: "Flower2" },
  { id: "birthday", label: "יום הולדת", icon: "Cake" },
  { id: "wedding", label: "חתונה", icon: "Heart" },
  { id: "new-baby", label: "לידה / ברית / בריתה", icon: "Baby" },
  { id: "condolences", label: "תנחומים", icon: "CloudRain" },
];

export const recipients: Recipient[] = [
  { id: "family", label: "בן/בת משפחה" },
  { id: "close-friend", label: "חבר/ה קרוב/ה" },
  { id: "boss", label: "בוס / מנהל" },
  { id: "employee", label: "עובד/ת" },
  { id: "client", label: "לקוח/ה" },
  { id: "teacher", label: "מורה" },
  { id: "neighbor", label: "שכן/ה" },
];
