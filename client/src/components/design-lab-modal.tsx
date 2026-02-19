import { useState, useRef, useCallback, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { FileText, FileDown, Printer, Loader2, Sparkles, PartyPopper, Briefcase, Eraser, Heart, Leaf } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface DesignLabModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  text: string;
}

type TemplateId = "formal" | "greeting" | "blank" | "modern";
type FontId = "assistant" | "rubik" | "frank" | "secular" | "miriam";
type ThemeMode = "auto" | "festive" | "personal" | "nature" | "formal" | "clean";
type ThemeId = "purim" | "passover" | "rosh-hashana" | "sukkot" | "hanukkah" | "shavuot"
  | "wedding" | "baby" | "birthday" | "condolences"
  | "tu-bishvat" | "yom-haatzmaut" | "lag-baomer" | "shabbat" | "jerusalem"
  | "graduation" | "retirement" | "anniversary" | "bar-mitzvah" | "engagement" | "housewarming" | "memorial"
  | "spring-flowers" | "autumn-leaves" | "ocean" | "starry-night" | "desert" | "rain"
  | "formal-legal" | "formal-business" | "formal-academic" | "formal-medical" | "formal-tech" | "formal-education" | "formal-military"
  | "clean";

const templates: { id: TemplateId; label: string; description: string }[] = [
  { id: "formal", label: "מכתב רשמי", description: "כותרות מקצועיות, ריווח שורות ושוליים רשמיים" },
  { id: "greeting", label: "כרטיס ברכה", description: "מסגרות דקורטיביות, יישור מרכזי ועיצוב אמנותי" },
  { id: "blank", label: "דף חלק (נקי)", description: "דף לבן נקי למראה מינימליסטי" },
  { id: "modern", label: "מודרני", description: "כותרות בולטות ופריסה עכשווית" },
];

const fonts: { id: FontId; label: string; family: string }[] = [
  { id: "assistant", label: "אסיסטנט (סנס-סריף)", family: "'Assistant', sans-serif" },
  { id: "rubik", label: "רוביק (מודרני)", family: "'Rubik', sans-serif" },
  { id: "frank", label: "פרנק רוהל (רשמי)", family: "'Frank Ruhl Libre', serif" },
  { id: "secular", label: "סקולר וואן (בולט)", family: "'Secular One', sans-serif" },
  { id: "miriam", label: "מרים (קלאסי)", family: "'Miriam Libre', serif" },
];

const themeModes: { id: ThemeMode; label: string; icon: typeof Sparkles }[] = [
  { id: "auto", label: "אוטומטי (בינה מלאכותית)", icon: Sparkles },
  { id: "festive", label: "חגים ואירועים", icon: PartyPopper },
  { id: "personal", label: "אירועי חיים", icon: Heart },
  { id: "nature", label: "טבע ועונות", icon: Leaf },
  { id: "formal", label: "רשמי ומקצועי", icon: Briefcase },
  { id: "clean", label: "נקי", icon: Eraser },
];

const festiveSubThemes: { id: ThemeId; label: string }[] = [
  { id: "purim", label: "פורים" },
  { id: "passover", label: "פסח" },
  { id: "rosh-hashana", label: "ראש השנה" },
  { id: "sukkot", label: "סוכות" },
  { id: "hanukkah", label: "חנוכה" },
  { id: "shavuot", label: "שבועות" },
  { id: "tu-bishvat", label: 'ט"ו בשבט' },
  { id: "yom-haatzmaut", label: "יום העצמאות" },
  { id: "lag-baomer", label: 'ל"ג בעומר' },
  { id: "shabbat", label: "שבת" },
  { id: "jerusalem", label: "ירושלים" },
  { id: "birthday", label: "יום הולדת" },
  { id: "condolences", label: "ניחומים" },
];

const personalSubThemes: { id: ThemeId; label: string }[] = [
  { id: "wedding", label: "חתונה" },
  { id: "engagement", label: "אירוסין" },
  { id: "baby", label: "לידה" },
  { id: "bar-mitzvah", label: "בר/בת מצווה" },
  { id: "graduation", label: "סיום לימודים" },
  { id: "retirement", label: "פרישה" },
  { id: "anniversary", label: "יום נישואין" },
  { id: "housewarming", label: "חנוכת בית" },
  { id: "memorial", label: "יום זיכרון" },
];

const natureSubThemes: { id: ThemeId; label: string }[] = [
  { id: "spring-flowers", label: "אביב ופרחים" },
  { id: "autumn-leaves", label: "סתיו ועלים" },
  { id: "ocean", label: "ים וגלים" },
  { id: "starry-night", label: "לילה וכוכבים" },
  { id: "desert", label: "מדבר" },
  { id: "rain", label: "גשם" },
];

const formalSubThemes: { id: ThemeId; label: string }[] = [
  { id: "formal-legal", label: "משפטי" },
  { id: "formal-business", label: "עסקי" },
  { id: "formal-academic", label: "אקדמי" },
  { id: "formal-medical", label: "רפואי" },
  { id: "formal-tech", label: "טכנולוגי" },
  { id: "formal-education", label: "חינוכי" },
  { id: "formal-military", label: "צבאי / ביטחוני" },
];

function getThemeSvgBackground(themeId: ThemeId): string {
  switch (themeId) {
    case "purim":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="purim-pattern" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="30" r="8" fill="none" stroke="#9B59B6" stroke-width="1.5" opacity="0.12"/>
            <path d="M80,25 Q85,15 90,25 Q95,15 100,25 L100,40 Q90,45 80,40 Z" fill="none" stroke="#E74C3C" stroke-width="1.2" opacity="0.1"/>
            <path d="M15,80 L25,65 L35,80 Z" fill="none" stroke="#F39C12" stroke-width="1.2" opacity="0.1"/>
            <circle cx="75" cy="85" r="6" fill="none" stroke="#3498DB" stroke-width="1.2" opacity="0.1"/>
            <path d="M50,50 L55,40 L60,50 L55,45 Z" fill="#E74C3C" opacity="0.06"/>
            <rect x="95" y="70" width="15" height="10" rx="3" fill="none" stroke="#9B59B6" stroke-width="1" opacity="0.1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#purim-pattern)"/>
      </svg>`;
    case "passover":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="passover-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <circle cx="35" cy="35" r="12" fill="none" stroke="#8B7355" stroke-width="1.2" opacity="0.1"/>
            <line x1="25" y1="35" x2="45" y2="35" stroke="#8B7355" stroke-width="0.8" opacity="0.08"/>
            <line x1="35" y1="25" x2="35" y2="45" stroke="#8B7355" stroke-width="0.8" opacity="0.08"/>
            <path d="M90,30 Q95,20 100,30 Q105,20 110,30" fill="none" stroke="#27AE60" stroke-width="1.2" opacity="0.1"/>
            <ellipse cx="100" cy="35" rx="8" ry="4" fill="none" stroke="#27AE60" stroke-width="0.8" opacity="0.08"/>
            <path d="M30,100 C35,90 45,90 50,100 C55,90 65,90 70,100" fill="none" stroke="#27AE60" stroke-width="1" opacity="0.08"/>
            <circle cx="100" cy="100" r="3" fill="#8B7355" opacity="0.06"/>
            <circle cx="110" cy="95" r="2" fill="#8B7355" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#passover-pattern)"/>
      </svg>`;
    case "rosh-hashana":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="rh-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <circle cx="35" cy="35" r="10" fill="#C0392B" opacity="0.06"/>
            <path d="M32,25 L35,20 L38,25" fill="none" stroke="#27AE60" stroke-width="1" opacity="0.1"/>
            <ellipse cx="95" cy="40" rx="14" ry="10" fill="#F1C40F" opacity="0.06"/>
            <path d="M88,40 Q95,35 102,40" fill="none" stroke="#D4AC0D" stroke-width="0.8" opacity="0.08"/>
            <path d="M30,95 C30,85 50,85 50,95 L50,105 C50,110 30,110 30,105 Z" fill="none" stroke="#D4AC0D" stroke-width="1" opacity="0.08"/>
            <circle cx="100" cy="100" r="7" fill="#C0392B" opacity="0.05"/>
            <circle cx="97" cy="97" r="2" fill="#C0392B" opacity="0.04"/>
            <circle cx="103" cy="98" r="1.5" fill="#C0392B" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rh-pattern)"/>
      </svg>`;
    case "sukkot":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="sukkot-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <line x1="20" y1="10" x2="20" y2="50" stroke="#27AE60" stroke-width="2" opacity="0.08"/>
            <path d="M15,15 Q20,10 25,15" fill="none" stroke="#27AE60" stroke-width="1" opacity="0.1"/>
            <path d="M15,25 Q20,20 25,25" fill="none" stroke="#27AE60" stroke-width="1" opacity="0.08"/>
            <ellipse cx="80" cy="30" rx="8" ry="12" fill="#F1C40F" opacity="0.06"/>
            <path d="M80,18 L80,14" stroke="#27AE60" stroke-width="1" opacity="0.1"/>
            <path d="M30,90 L50,80 L70,90 L70,110 L30,110 Z" fill="none" stroke="#8B7355" stroke-width="1" opacity="0.07"/>
            <line x1="35" y1="80" x2="65" y2="80" stroke="#27AE60" stroke-width="1.5" opacity="0.06"/>
            <line x1="33" y1="77" x2="67" y2="77" stroke="#27AE60" stroke-width="1" opacity="0.05"/>
            <circle cx="100" cy="90" r="6" fill="none" stroke="#27AE60" stroke-width="1" opacity="0.08"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sukkot-pattern)"/>
      </svg>`;
    case "hanukkah":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="hanukkah-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <rect x="28" y="40" width="4" height="20" fill="#2980B9" opacity="0.08"/>
            <ellipse cx="30" cy="38" rx="3" ry="5" fill="#F39C12" opacity="0.08"/>
            <rect x="38" y="45" width="3" height="15" fill="#2980B9" opacity="0.06"/>
            <ellipse cx="39.5" cy="43" rx="2.5" ry="4" fill="#F39C12" opacity="0.06"/>
            <rect x="18" y="45" width="3" height="15" fill="#2980B9" opacity="0.06"/>
            <ellipse cx="19.5" cy="43" rx="2.5" ry="4" fill="#F39C12" opacity="0.06"/>
            <line x1="15" y1="60" x2="45" y2="60" stroke="#2980B9" stroke-width="1.5" opacity="0.08"/>
            <polygon points="95,25 100,35 110,37 103,44 105,55 95,49 85,55 87,44 80,37 90,35" fill="none" stroke="#2980B9" stroke-width="1" opacity="0.08"/>
            <polygon points="95,30 98,36 105,37 100,42 101,49 95,45 89,49 90,42 85,37 92,36" fill="none" stroke="#2980B9" stroke-width="0.5" opacity="0.05"/>
            <circle cx="50" cy="100" r="10" fill="none" stroke="#2980B9" stroke-width="1" opacity="0.06"/>
            <line x1="42" y1="100" x2="58" y2="100" stroke="#2980B9" stroke-width="0.8" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hanukkah-pattern)"/>
      </svg>`;
    case "shavuot":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="shavuot-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <path d="M25,20 C30,10 40,10 45,20 C50,10 60,10 65,20 L65,45 C65,55 45,65 45,65 C45,65 25,55 25,45 Z" fill="none" stroke="#27AE60" stroke-width="1" opacity="0.07"/>
            <line x1="45" y1="20" x2="45" y2="55" stroke="#27AE60" stroke-width="0.5" opacity="0.05"/>
            <path d="M85,25 Q90,15 95,25 L95,50 Q90,55 85,50 Z" fill="none" stroke="#8B7355" stroke-width="1" opacity="0.08"/>
            <line x1="88" y1="30" x2="92" y2="30" stroke="#8B7355" stroke-width="0.5" opacity="0.06"/>
            <line x1="87" y1="35" x2="93" y2="35" stroke="#8B7355" stroke-width="0.5" opacity="0.06"/>
            <line x1="88" y1="40" x2="92" y2="40" stroke="#8B7355" stroke-width="0.5" opacity="0.06"/>
            <circle cx="40" cy="100" r="8" fill="none" stroke="#3498DB" stroke-width="1" opacity="0.06"/>
            <path d="M36,100 Q40,95 44,100" fill="none" stroke="#3498DB" stroke-width="0.8" opacity="0.05"/>
            <path d="M90,90 L95,80 L100,90" fill="none" stroke="#F39C12" stroke-width="1" opacity="0.06"/>
            <circle cx="95" cy="95" r="3" fill="#F39C12" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#shavuot-pattern)"/>
      </svg>`;
    case "wedding":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="wedding-pattern" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="30" r="15" fill="none" stroke="#D4AF37" stroke-width="0.8" opacity="0.08"/>
            <circle cx="30" cy="30" r="10" fill="none" stroke="#D4AF37" stroke-width="0.5" opacity="0.06"/>
            <path d="M85,20 C85,10 100,10 100,20 C100,30 85,40 85,40 C85,40 70,30 70,20 C70,10 85,10 85,20" fill="none" stroke="#C0392B" stroke-width="0.8" opacity="0.06"/>
            <path d="M25,85 Q35,70 45,85 Q55,70 65,85" fill="none" stroke="#D4AF37" stroke-width="0.8" opacity="0.06"/>
            <circle cx="95" cy="90" r="3" fill="#D4AF37" opacity="0.06"/>
            <circle cx="100" cy="85" r="2" fill="#D4AF37" opacity="0.05"/>
            <circle cx="90" cy="95" r="2.5" fill="#D4AF37" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#wedding-pattern)"/>
      </svg>`;
    case "baby":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="baby-pattern" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M25,30 L35,15 L45,30 Z" fill="none" stroke="#3498DB" stroke-width="1" opacity="0.08"/>
            <circle cx="35" cy="25" r="3" fill="#3498DB" opacity="0.05"/>
            <circle cx="90" cy="30" r="8" fill="none" stroke="#E91E63" stroke-width="0.8" opacity="0.06"/>
            <path d="M86,30 Q90,25 94,30" fill="none" stroke="#E91E63" stroke-width="0.6" opacity="0.05"/>
            <circle cx="88" cy="28" r="1" fill="#E91E63" opacity="0.06"/>
            <circle cx="92" cy="28" r="1" fill="#E91E63" opacity="0.06"/>
            <polygon points="40,90 45,80 50,90" fill="none" stroke="#F39C12" stroke-width="0.8" opacity="0.06"/>
            <polygon points="45,92 50,82 55,92" fill="none" stroke="#9B59B6" stroke-width="0.8" opacity="0.06"/>
            <circle cx="90" cy="95" r="5" fill="#3498DB" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#baby-pattern)"/>
      </svg>`;
    case "birthday":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="birthday-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <rect x="25" y="35" width="20" height="25" rx="2" fill="none" stroke="#E74C3C" stroke-width="1" opacity="0.08"/>
            <rect x="25" y="30" width="20" height="8" rx="2" fill="none" stroke="#E74C3C" stroke-width="0.8" opacity="0.06"/>
            <line x1="35" y1="25" x2="35" y2="30" stroke="#F39C12" stroke-width="1" opacity="0.08"/>
            <ellipse cx="35" cy="23" rx="2" ry="3" fill="#F39C12" opacity="0.08"/>
            <circle cx="90" cy="30" r="3" fill="#9B59B6" opacity="0.06"/>
            <circle cx="85" cy="40" r="2" fill="#3498DB" opacity="0.05"/>
            <circle cx="95" cy="35" r="2.5" fill="#E74C3C" opacity="0.05"/>
            <polygon points="80,90 85,75 90,90" fill="none" stroke="#F39C12" stroke-width="0.8" opacity="0.06"/>
            <polygon points="90,92 95,77 100,92" fill="none" stroke="#E74C3C" stroke-width="0.8" opacity="0.06"/>
            <circle cx="40" cy="95" r="4" fill="#9B59B6" opacity="0.04"/>
            <circle cx="50" cy="100" r="3" fill="#3498DB" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#birthday-pattern)"/>
      </svg>`;
    case "condolences":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="condolences-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <path d="M30,30 Q40,15 50,30" fill="none" stroke="#7f8c8d" stroke-width="0.8" opacity="0.06"/>
            <line x1="40" y1="30" x2="40" y2="50" stroke="#7f8c8d" stroke-width="0.6" opacity="0.05"/>
            <path d="M35,35 Q40,30 45,35" fill="none" stroke="#7f8c8d" stroke-width="0.5" opacity="0.04"/>
            <circle cx="100" cy="40" r="6" fill="none" stroke="#95a5a6" stroke-width="0.6" opacity="0.05"/>
            <path d="M30,100 Q35,90 40,100 Q45,90 50,100" fill="none" stroke="#95a5a6" stroke-width="0.6" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#condolences-pattern)"/>
      </svg>`;
    case "formal-legal":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="legal-pattern" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
            <line x1="95" y1="60" x2="95" y2="140" stroke="#2c3e50" stroke-width="1.5" opacity="0.04"/>
            <line x1="70" y1="100" x2="120" y2="100" stroke="#2c3e50" stroke-width="1" opacity="0.04"/>
            <polygon points="80,70 95,60 110,70" fill="none" stroke="#2c3e50" stroke-width="0.8" opacity="0.04"/>
            <circle cx="80" cy="85" r="5" fill="none" stroke="#2c3e50" stroke-width="0.5" opacity="0.03"/>
            <circle cx="110" cy="85" r="5" fill="none" stroke="#2c3e50" stroke-width="0.5" opacity="0.03"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#legal-pattern)"/>
      </svg>`;
    case "formal-business":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="business-pattern" x="0" y="0" width="180" height="180" patternUnits="userSpaceOnUse">
            <line x1="0" y1="90" x2="180" y2="90" stroke="#34495e" stroke-width="0.3" opacity="0.04"/>
            <line x1="90" y1="0" x2="90" y2="180" stroke="#34495e" stroke-width="0.3" opacity="0.04"/>
            <rect x="75" y="75" width="30" height="30" fill="none" stroke="#34495e" stroke-width="0.4" opacity="0.03"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#business-pattern)"/>
      </svg>`;
    case "formal-academic":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="academic-pattern" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
            <rect x="65" y="50" width="30" height="40" rx="1" fill="none" stroke="#2c3e50" stroke-width="0.6" opacity="0.04"/>
            <line x1="70" y1="56" x2="90" y2="56" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="70" y1="62" x2="90" y2="62" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="70" y1="68" x2="85" y2="68" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <path d="M75,110 L80,100 L85,110 Z" fill="none" stroke="#2c3e50" stroke-width="0.5" opacity="0.03"/>
            <line x1="78" y1="110" x2="82" y2="110" stroke="#2c3e50" stroke-width="0.4" opacity="0.03"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#academic-pattern)"/>
      </svg>`;
    case "tu-bishvat":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="tu-bishvat-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <line x1="35" y1="60" x2="35" y2="20" stroke="#5D4037" stroke-width="1.5" opacity="0.08"/>
            <path d="M25,25 Q35,10 45,25" fill="none" stroke="#27AE60" stroke-width="1.2" opacity="0.1"/>
            <path d="M20,35 Q35,18 50,35" fill="none" stroke="#27AE60" stroke-width="0.8" opacity="0.07"/>
            <circle cx="100" cy="40" r="6" fill="#C0392B" opacity="0.05"/>
            <circle cx="90" cy="50" r="5" fill="#8E44AD" opacity="0.04"/>
            <circle cx="95" cy="100" r="4" fill="#F39C12" opacity="0.05"/>
            <path d="M30,100 Q35,90 40,100" fill="none" stroke="#27AE60" stroke-width="1" opacity="0.06"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tu-bishvat-pattern)"/>
      </svg>`;
    case "yom-haatzmaut":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="yom-haatzmaut-pattern" x="0" y="0" width="150" height="150" patternUnits="userSpaceOnUse">
            <polygon points="75,15 80,30 95,30 83,40 87,55 75,46 63,55 67,40 55,30 70,30" fill="none" stroke="#0038b8" stroke-width="1" opacity="0.08"/>
            <line x1="20" y1="80" x2="130" y2="80" stroke="#0038b8" stroke-width="0.5" opacity="0.04"/>
            <line x1="20" y1="85" x2="130" y2="85" stroke="#0038b8" stroke-width="0.5" opacity="0.04"/>
            <circle cx="30" cy="120" r="3" fill="#0038b8" opacity="0.04"/>
            <circle cx="120" cy="120" r="3" fill="#0038b8" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#yom-haatzmaut-pattern)"/>
      </svg>`;
    case "lag-baomer":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="lag-baomer-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <path d="M60,60 L65,40 L70,60" fill="none" stroke="#E67E22" stroke-width="1.2" opacity="0.1"/>
            <path d="M55,65 Q65,30 75,65" fill="none" stroke="#F39C12" stroke-width="0.8" opacity="0.06"/>
            <path d="M50,70 Q65,25 80,70" fill="none" stroke="#E74C3C" stroke-width="0.6" opacity="0.05"/>
            <path d="M30,100 C35,90 40,85 45,90" fill="none" stroke="#8B7355" stroke-width="0.8" opacity="0.06"/>
            <circle cx="100" cy="30" r="4" fill="#F39C12" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#lag-baomer-pattern)"/>
      </svg>`;
    case "shabbat":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="shabbat-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <rect x="55" y="50" width="4" height="25" fill="#D4AF37" opacity="0.07"/>
            <rect x="75" y="50" width="4" height="25" fill="#D4AF37" opacity="0.07"/>
            <ellipse cx="57" cy="48" rx="3" ry="5" fill="#F39C12" opacity="0.06"/>
            <ellipse cx="77" cy="48" rx="3" ry="5" fill="#F39C12" opacity="0.06"/>
            <line x1="50" y1="75" x2="84" y2="75" stroke="#D4AF37" stroke-width="1" opacity="0.06"/>
            <polygon points="67,15 72,28 85,28 74,36 78,48 67,40 56,48 60,36 49,28 62,28" fill="none" stroke="#D4AF37" stroke-width="0.8" opacity="0.05"/>
            <path d="M25,110 Q35,100 45,110 Q55,100 65,110" fill="none" stroke="#8B7355" stroke-width="0.8" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#shabbat-pattern)"/>
      </svg>`;
    case "jerusalem":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="jerusalem-pattern" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
            <rect x="30" y="70" width="20" height="40" fill="none" stroke="#C9A96E" stroke-width="1" opacity="0.07"/>
            <path d="M35,70 L40,60 L45,70" fill="none" stroke="#C9A96E" stroke-width="0.8" opacity="0.06"/>
            <rect x="70" y="80" width="25" height="30" fill="none" stroke="#C9A96E" stroke-width="1" opacity="0.06"/>
            <path d="M75,80 L82.5,65 L90,80" fill="none" stroke="#C9A96E" stroke-width="0.8" opacity="0.06"/>
            <rect x="110" y="75" width="15" height="35" fill="none" stroke="#C9A96E" stroke-width="0.8" opacity="0.05"/>
            <line x1="20" y1="110" x2="140" y2="110" stroke="#C9A96E" stroke-width="0.6" opacity="0.05"/>
            <circle cx="130" cy="30" r="8" fill="none" stroke="#D4AF37" stroke-width="0.6" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#jerusalem-pattern)"/>
      </svg>`;
    case "graduation":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="graduation-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <rect x="60" y="50" width="30" height="6" fill="none" stroke="#2c3e50" stroke-width="1" opacity="0.07"/>
            <path d="M60,53 L75,42 L90,53" fill="none" stroke="#2c3e50" stroke-width="0.8" opacity="0.06"/>
            <line x1="90" y1="53" x2="95" y2="65" stroke="#2c3e50" stroke-width="0.6" opacity="0.05"/>
            <circle cx="95" cy="67" r="2" fill="#2c3e50" opacity="0.05"/>
            <polygon points="40,100 45,88 50,100" fill="none" stroke="#D4AF37" stroke-width="0.8" opacity="0.06"/>
            <polygon points="100,100 105,88 110,100" fill="none" stroke="#D4AF37" stroke-width="0.8" opacity="0.06"/>
            <circle cx="30" cy="30" r="6" fill="none" stroke="#27AE60" stroke-width="0.6" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#graduation-pattern)"/>
      </svg>`;
    case "retirement":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="retirement-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <circle cx="70" cy="40" r="12" fill="none" stroke="#D4AF37" stroke-width="0.8" opacity="0.06"/>
            <circle cx="70" cy="40" r="8" fill="none" stroke="#D4AF37" stroke-width="0.5" opacity="0.04"/>
            <line x1="70" y1="32" x2="70" y2="40" stroke="#D4AF37" stroke-width="0.6" opacity="0.05"/>
            <line x1="70" y1="40" x2="76" y2="38" stroke="#D4AF37" stroke-width="0.4" opacity="0.04"/>
            <path d="M30,95 Q50,80 70,95 Q90,80 110,95" fill="none" stroke="#27AE60" stroke-width="0.8" opacity="0.05"/>
            <circle cx="40" cy="90" r="3" fill="#E74C3C" opacity="0.04"/>
            <circle cx="100" cy="88" r="3" fill="#3498DB" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#retirement-pattern)"/>
      </svg>`;
    case "anniversary":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="anniversary-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <path d="M55,35 C55,25 70,25 70,35 C70,45 55,55 55,55 C55,55 40,45 40,35 C40,25 55,25 55,35" fill="none" stroke="#C0392B" stroke-width="0.8" opacity="0.07"/>
            <path d="M85,35 C85,28 95,28 95,35 C95,42 85,48 85,48 C85,48 75,42 75,35 C75,28 85,28 85,35" fill="none" stroke="#C0392B" stroke-width="0.6" opacity="0.05"/>
            <circle cx="90" cy="95" r="8" fill="none" stroke="#D4AF37" stroke-width="0.6" opacity="0.05"/>
            <circle cx="90" cy="95" r="5" fill="none" stroke="#D4AF37" stroke-width="0.4" opacity="0.04"/>
            <circle cx="40" cy="100" r="3" fill="#D4AF37" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#anniversary-pattern)"/>
      </svg>`;
    case "bar-mitzvah":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="bar-mitzvah-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <polygon points="70,20 75,33 88,33 78,42 82,55 70,47 58,55 62,42 52,33 65,33" fill="none" stroke="#0038b8" stroke-width="0.8" opacity="0.07"/>
            <rect x="55" y="70" width="30" height="40" rx="2" fill="none" stroke="#8B7355" stroke-width="0.8" opacity="0.05"/>
            <line x1="60" y1="78" x2="80" y2="78" stroke="#8B7355" stroke-width="0.4" opacity="0.04"/>
            <line x1="60" y1="85" x2="80" y2="85" stroke="#8B7355" stroke-width="0.4" opacity="0.04"/>
            <circle cx="30" cy="110" r="3" fill="#D4AF37" opacity="0.04"/>
            <circle cx="110" cy="110" r="3" fill="#D4AF37" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bar-mitzvah-pattern)"/>
      </svg>`;
    case "engagement":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="engagement-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <circle cx="65" cy="50" r="12" fill="none" stroke="#D4AF37" stroke-width="0.8" opacity="0.07"/>
            <circle cx="65" cy="38" r="4" fill="none" stroke="#D4AF37" stroke-width="0.6" opacity="0.06"/>
            <path d="M61,38 L65,32 L69,38" fill="none" stroke="#D4AF37" stroke-width="0.5" opacity="0.05"/>
            <path d="M25,90 Q35,80 45,90" fill="none" stroke="#E8B4C8" stroke-width="0.8" opacity="0.06"/>
            <path d="M85,95 Q95,85 105,95" fill="none" stroke="#E8B4C8" stroke-width="0.8" opacity="0.06"/>
            <circle cx="30" cy="30" r="2" fill="#D4AF37" opacity="0.04"/>
            <circle cx="100" cy="25" r="2" fill="#D4AF37" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#engagement-pattern)"/>
      </svg>`;
    case "housewarming":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="housewarming-pattern" x="0" y="0" width="140" height="140" patternUnits="userSpaceOnUse">
            <path d="M60,50 L75,35 L90,50" fill="none" stroke="#8B7355" stroke-width="1" opacity="0.07"/>
            <rect x="63" y="50" width="24" height="20" fill="none" stroke="#8B7355" stroke-width="0.8" opacity="0.06"/>
            <rect x="71" y="58" width="8" height="12" fill="none" stroke="#8B7355" stroke-width="0.6" opacity="0.05"/>
            <path d="M30,100 Q40,90 50,100" fill="none" stroke="#27AE60" stroke-width="0.8" opacity="0.05"/>
            <path d="M90,105 Q100,95 110,105" fill="none" stroke="#27AE60" stroke-width="0.8" opacity="0.05"/>
            <circle cx="40" cy="30" r="5" fill="#F39C12" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#housewarming-pattern)"/>
      </svg>`;
    case "memorial":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="memorial-pattern" x="0" y="0" width="150" height="150" patternUnits="userSpaceOnUse">
            <path d="M70,40 Q75,25 80,40" fill="none" stroke="#7f8c8d" stroke-width="0.8" opacity="0.06"/>
            <line x1="75" y1="40" x2="75" y2="60" stroke="#7f8c8d" stroke-width="0.6" opacity="0.05"/>
            <path d="M67,45 Q75,38 83,45" fill="none" stroke="#7f8c8d" stroke-width="0.5" opacity="0.04"/>
            <rect x="60" y="90" width="30" height="3" rx="1" fill="#7f8c8d" opacity="0.04"/>
            <circle cx="35" cy="110" r="2" fill="#95a5a6" opacity="0.04"/>
            <circle cx="115" cy="110" r="2" fill="#95a5a6" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#memorial-pattern)"/>
      </svg>`;
    case "spring-flowers":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="spring-pattern" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="30" r="6" fill="none" stroke="#E91E63" stroke-width="0.8" opacity="0.08"/>
            <circle cx="30" cy="30" r="2" fill="#F39C12" opacity="0.06"/>
            <circle cx="90" cy="40" r="5" fill="none" stroke="#9B59B6" stroke-width="0.7" opacity="0.07"/>
            <circle cx="90" cy="40" r="2" fill="#F39C12" opacity="0.05"/>
            <path d="M55,80 Q60,65 65,80" fill="none" stroke="#27AE60" stroke-width="0.8" opacity="0.06"/>
            <line x1="60" y1="80" x2="60" y2="95" stroke="#27AE60" stroke-width="0.6" opacity="0.05"/>
            <circle cx="60" cy="75" r="4" fill="none" stroke="#E91E63" stroke-width="0.6" opacity="0.06"/>
            <circle cx="40" cy="100" r="3" fill="none" stroke="#FF9800" stroke-width="0.5" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#spring-pattern)"/>
      </svg>`;
    case "autumn-leaves":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="autumn-pattern" x="0" y="0" width="130" height="130" patternUnits="userSpaceOnUse">
            <path d="M30,40 C35,25 50,30 40,45 C50,35 55,50 40,50 Z" fill="none" stroke="#E67E22" stroke-width="0.8" opacity="0.08"/>
            <line x1="35" y1="35" x2="40" y2="50" stroke="#E67E22" stroke-width="0.4" opacity="0.06"/>
            <path d="M90,30 C92,20 105,25 98,38 C105,30 108,45 95,42 Z" fill="none" stroke="#C0392B" stroke-width="0.7" opacity="0.07"/>
            <path d="M60,90 C63,78 75,82 68,92 C75,85 78,98 65,95 Z" fill="none" stroke="#D4AC0D" stroke-width="0.7" opacity="0.06"/>
            <circle cx="110" cy="100" r="2" fill="#8B7355" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#autumn-pattern)"/>
      </svg>`;
    case "ocean":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="ocean-pattern" x="0" y="0" width="160" height="80" patternUnits="userSpaceOnUse">
            <path d="M0,40 Q20,30 40,40 Q60,50 80,40 Q100,30 120,40 Q140,50 160,40" fill="none" stroke="#2980B9" stroke-width="1" opacity="0.07"/>
            <path d="M0,55 Q20,45 40,55 Q60,65 80,55 Q100,45 120,55 Q140,65 160,55" fill="none" stroke="#3498DB" stroke-width="0.8" opacity="0.05"/>
            <path d="M0,25 Q20,15 40,25 Q60,35 80,25 Q100,15 120,25 Q140,35 160,25" fill="none" stroke="#1ABC9C" stroke-width="0.6" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ocean-pattern)"/>
      </svg>`;
    case "starry-night":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="starry-pattern" x="0" y="0" width="150" height="150" patternUnits="userSpaceOnUse">
            <circle cx="25" cy="25" r="1.5" fill="#F1C40F" opacity="0.08"/>
            <circle cx="75" cy="15" r="1" fill="#F1C40F" opacity="0.06"/>
            <circle cx="130" cy="35" r="1.5" fill="#F1C40F" opacity="0.07"/>
            <circle cx="45" cy="70" r="1" fill="#F1C40F" opacity="0.05"/>
            <circle cx="110" cy="80" r="1.5" fill="#F1C40F" opacity="0.06"/>
            <circle cx="20" cy="110" r="1" fill="#F1C40F" opacity="0.07"/>
            <circle cx="85" cy="120" r="1.5" fill="#F1C40F" opacity="0.05"/>
            <circle cx="140" cy="105" r="1" fill="#F1C40F" opacity="0.06"/>
            <path d="M60,100 Q70,95 80,100" fill="none" stroke="#34495e" stroke-width="0.6" opacity="0.04"/>
            <circle cx="95" cy="50" r="8" fill="none" stroke="#F1C40F" stroke-width="0.4" opacity="0.04"/>
            <circle cx="95" cy="50" r="6" fill="none" stroke="#F1C40F" stroke-width="0.3" opacity="0.03"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#starry-pattern)"/>
      </svg>`;
    case "desert":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="desert-pattern" x="0" y="0" width="180" height="100" patternUnits="userSpaceOnUse">
            <path d="M0,70 Q30,50 60,65 Q90,80 120,60 Q150,45 180,65" fill="none" stroke="#C9A96E" stroke-width="1" opacity="0.07"/>
            <path d="M0,85 Q40,70 80,80 Q120,90 160,75 L180,78" fill="none" stroke="#D4AC0D" stroke-width="0.6" opacity="0.04"/>
            <circle cx="140" cy="20" r="8" fill="none" stroke="#F39C12" stroke-width="0.6" opacity="0.05"/>
            <circle cx="50" cy="55" r="2" fill="#8B7355" opacity="0.04"/>
            <circle cx="130" cy="50" r="1.5" fill="#8B7355" opacity="0.03"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#desert-pattern)"/>
      </svg>`;
    case "rain":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="rain-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <line x1="20" y1="10" x2="18" y2="25" stroke="#5DADE2" stroke-width="0.8" opacity="0.07"/>
            <line x1="50" y1="5" x2="48" y2="20" stroke="#5DADE2" stroke-width="0.8" opacity="0.06"/>
            <line x1="35" y1="40" x2="33" y2="55" stroke="#5DADE2" stroke-width="0.8" opacity="0.05"/>
            <line x1="65" y1="45" x2="63" y2="60" stroke="#5DADE2" stroke-width="0.8" opacity="0.06"/>
            <line x1="10" y1="60" x2="8" y2="75" stroke="#5DADE2" stroke-width="0.8" opacity="0.05"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rain-pattern)"/>
      </svg>`;
    case "formal-medical":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="medical-pattern" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
            <line x1="75" y1="60" x2="75" y2="100" stroke="#2980B9" stroke-width="1.2" opacity="0.05"/>
            <line x1="55" y1="80" x2="95" y2="80" stroke="#2980B9" stroke-width="1.2" opacity="0.05"/>
            <circle cx="75" cy="80" r="18" fill="none" stroke="#2980B9" stroke-width="0.5" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#medical-pattern)"/>
      </svg>`;
    case "formal-tech":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="tech-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <circle cx="50" cy="50" r="3" fill="none" stroke="#2c3e50" stroke-width="0.5" opacity="0.05"/>
            <line x1="50" y1="0" x2="50" y2="47" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="53" y1="50" x2="100" y2="50" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="50" y1="53" x2="50" y2="100" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="0" y1="50" x2="47" y2="50" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tech-pattern)"/>
      </svg>`;
    case "formal-education":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="education-pattern" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
            <rect x="60" y="40" width="40" height="50" rx="2" fill="none" stroke="#2c3e50" stroke-width="0.6" opacity="0.04"/>
            <line x1="67" y1="50" x2="93" y2="50" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="67" y1="57" x2="93" y2="57" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="67" y1="64" x2="88" y2="64" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <line x1="67" y1="71" x2="90" y2="71" stroke="#2c3e50" stroke-width="0.3" opacity="0.03"/>
            <path d="M70,120 L80,108 L90,120" fill="none" stroke="#E67E22" stroke-width="0.6" opacity="0.04"/>
            <line x1="80" y1="108" x2="80" y2="100" stroke="#E67E22" stroke-width="0.4" opacity="0.03"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#education-pattern)"/>
      </svg>`;
    case "formal-military":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern id="military-pattern" x="0" y="0" width="160" height="160" patternUnits="userSpaceOnUse">
            <polygon points="80,30 85,42 98,42 88,50 92,62 80,54 68,62 72,50 62,42 75,42" fill="none" stroke="#556B2F" stroke-width="0.8" opacity="0.06"/>
            <line x1="40" y1="100" x2="120" y2="100" stroke="#556B2F" stroke-width="0.4" opacity="0.04"/>
            <line x1="40" y1="105" x2="120" y2="105" stroke="#556B2F" stroke-width="0.4" opacity="0.04"/>
            <circle cx="40" cy="40" r="3" fill="none" stroke="#556B2F" stroke-width="0.5" opacity="0.04"/>
            <circle cx="120" cy="40" r="3" fill="none" stroke="#556B2F" stroke-width="0.5" opacity="0.04"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#military-pattern)"/>
      </svg>`;
    case "clean":
    default:
      return "";
  }
}

function getThemeBorderStyle(themeId: ThemeId): React.CSSProperties {
  switch (themeId) {
    case "purim":
      return { border: "2px solid rgba(155, 89, 182, 0.15)", borderRadius: "8px" };
    case "passover":
      return { border: "2px solid rgba(139, 115, 85, 0.12)", borderRadius: "6px" };
    case "rosh-hashana":
      return { border: "2px solid rgba(192, 57, 43, 0.12)", borderRadius: "6px" };
    case "sukkot":
      return { border: "2px solid rgba(39, 174, 96, 0.12)", borderRadius: "6px" };
    case "hanukkah":
      return { border: "2px solid rgba(41, 128, 185, 0.15)", borderRadius: "6px" };
    case "shavuot":
      return { border: "2px solid rgba(39, 174, 96, 0.12)", borderRadius: "6px" };
    case "wedding":
      return { border: "2px solid rgba(212, 175, 55, 0.15)", borderRadius: "8px" };
    case "baby":
      return { border: "2px solid rgba(52, 152, 219, 0.12)", borderRadius: "10px" };
    case "birthday":
      return { border: "2px solid rgba(231, 76, 60, 0.12)", borderRadius: "8px" };
    case "condolences":
      return { border: "1px solid rgba(149, 165, 166, 0.15)" };
    case "formal-legal":
      return { borderTop: "3px double rgba(44, 62, 80, 0.2)", borderBottom: "1px solid rgba(44, 62, 80, 0.1)" };
    case "formal-business":
      return { borderTop: "2px solid rgba(52, 73, 94, 0.15)", borderBottom: "1px solid rgba(52, 73, 94, 0.08)" };
    case "formal-academic":
      return { borderTop: "2px solid rgba(44, 62, 80, 0.12)", borderBottom: "1px solid rgba(44, 62, 80, 0.08)" };
    case "formal-medical":
      return { borderTop: "2px solid rgba(41, 128, 185, 0.12)", borderBottom: "1px solid rgba(41, 128, 185, 0.06)" };
    case "formal-tech":
      return { border: "1px solid rgba(44, 62, 80, 0.08)" };
    case "formal-education":
      return { borderTop: "2px solid rgba(44, 62, 80, 0.1)", borderBottom: "1px solid rgba(44, 62, 80, 0.06)" };
    case "formal-military":
      return { borderTop: "2px solid rgba(85, 107, 47, 0.15)", borderBottom: "2px solid rgba(85, 107, 47, 0.15)" };
    case "tu-bishvat":
      return { border: "2px solid rgba(39, 174, 96, 0.12)", borderRadius: "6px" };
    case "yom-haatzmaut":
      return { border: "2px solid rgba(0, 56, 184, 0.12)", borderRadius: "6px" };
    case "lag-baomer":
      return { border: "2px solid rgba(230, 126, 34, 0.12)", borderRadius: "6px" };
    case "shabbat":
      return { border: "2px solid rgba(212, 175, 55, 0.12)", borderRadius: "6px" };
    case "jerusalem":
      return { border: "2px solid rgba(201, 169, 110, 0.15)", borderRadius: "6px" };
    case "graduation":
      return { border: "2px solid rgba(44, 62, 80, 0.1)", borderRadius: "6px" };
    case "retirement":
      return { border: "2px solid rgba(212, 175, 55, 0.12)", borderRadius: "8px" };
    case "anniversary":
      return { border: "2px solid rgba(192, 57, 43, 0.1)", borderRadius: "8px" };
    case "bar-mitzvah":
      return { border: "2px solid rgba(0, 56, 184, 0.1)", borderRadius: "6px" };
    case "engagement":
      return { border: "2px solid rgba(212, 175, 55, 0.12)", borderRadius: "8px" };
    case "housewarming":
      return { border: "2px solid rgba(139, 115, 85, 0.12)", borderRadius: "8px" };
    case "memorial":
      return { border: "1px solid rgba(127, 140, 141, 0.12)" };
    case "spring-flowers":
      return { border: "2px solid rgba(233, 30, 99, 0.1)", borderRadius: "8px" };
    case "autumn-leaves":
      return { border: "2px solid rgba(230, 126, 34, 0.1)", borderRadius: "6px" };
    case "ocean":
      return { border: "2px solid rgba(41, 128, 185, 0.1)", borderRadius: "8px" };
    case "starry-night":
      return { border: "1px solid rgba(241, 196, 15, 0.1)", borderRadius: "6px" };
    case "desert":
      return { border: "2px solid rgba(201, 169, 110, 0.1)", borderRadius: "6px" };
    case "rain":
      return { border: "1px solid rgba(93, 173, 226, 0.12)", borderRadius: "6px" };
    case "clean":
    default:
      return {};
  }
}

function getThemeLabel(themeId: ThemeId): string {
  const map: Record<ThemeId, string> = {
    "purim": "פורים",
    "passover": "פסח",
    "rosh-hashana": "ראש השנה",
    "sukkot": "סוכות",
    "hanukkah": "חנוכה",
    "shavuot": "שבועות",
    "tu-bishvat": 'ט"ו בשבט',
    "yom-haatzmaut": "יום העצמאות",
    "lag-baomer": 'ל"ג בעומר',
    "shabbat": "שבת",
    "jerusalem": "ירושלים",
    "wedding": "חתונה",
    "engagement": "אירוסין",
    "baby": "לידה",
    "bar-mitzvah": "בר/בת מצווה",
    "birthday": "יום הולדת",
    "graduation": "סיום לימודים",
    "retirement": "פרישה",
    "anniversary": "יום נישואין",
    "housewarming": "חנוכת בית",
    "memorial": "יום זיכרון",
    "condolences": "ניחומים",
    "spring-flowers": "אביב ופרחים",
    "autumn-leaves": "סתיו ועלים",
    "ocean": "ים וגלים",
    "starry-night": "לילה וכוכבים",
    "desert": "מדבר",
    "rain": "גשם",
    "formal-legal": "משפטי רשמי",
    "formal-business": "עסקי רשמי",
    "formal-academic": "אקדמי",
    "formal-medical": "רפואי",
    "formal-tech": "טכנולוגי",
    "formal-education": "חינוכי",
    "formal-military": "צבאי / ביטחוני",
    "clean": "נקי",
  };
  return map[themeId] || "נקי";
}

function getTemplateStyles(templateId: TemplateId): React.CSSProperties {
  const base: React.CSSProperties = {
    direction: "rtl",
    textAlign: "right",
    unicodeBidi: "plaintext" as any,
    whiteSpace: "pre-wrap",
    wordWrap: "break-word",
  };

  switch (templateId) {
    case "formal":
      return { ...base, padding: "48px 56px", lineHeight: "2", background: "#fff", color: "#1a1a1a" };
    case "greeting":
      return { ...base, padding: "40px 48px", lineHeight: "2.2", textAlign: "center", background: "linear-gradient(135deg, #f8fbff 0%, #eef4ff 100%)", color: "#1a1a1a" };
    case "blank":
      return { ...base, padding: "40px 48px", lineHeight: "1.8", background: "#fff", color: "#1a1a1a" };
    case "modern":
      return { ...base, padding: "36px 44px", lineHeight: "1.9", background: "#fff", color: "#1a1a1a" };
  }
}

function getPreviewTitle(templateId: TemplateId): string | null {
  switch (templateId) {
    case "formal":
      return null;
    case "modern":
      return null;
    default:
      return null;
  }
}

function getTitleStyle(templateId: TemplateId): React.CSSProperties {
  switch (templateId) {
    case "formal":
      return { fontSize: "18px", fontWeight: "700", marginBottom: "20px", paddingBottom: "10px", borderBottom: "1px solid #ddd", color: "#0A5C99", textAlign: "right" };
    case "modern":
      return { fontSize: "22px", fontWeight: "800", marginBottom: "16px", color: "#0A5C99", textAlign: "right", letterSpacing: "-0.5px" };
    default:
      return {};
  }
}

function getDateString(): string {
  const now = new Date();
  const day = now.getDate();
  const months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
  return `${day} ב${months[now.getMonth()]} ${now.getFullYear()}`;
}

export default function DesignLabModal({ open, onOpenChange, text }: DesignLabModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("formal");
  const [selectedFont, setSelectedFont] = useState<FontId>("assistant");
  const [themeMode, setThemeMode] = useState<ThemeMode>("clean");
  const [activeTheme, setActiveTheme] = useState<ThemeId>("clean");
  const [aiReason, setAiReason] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [festiveTheme, setFestiveTheme] = useState<ThemeId>("purim");
  const [personalTheme, setPersonalTheme] = useState<ThemeId>("wedding");
  const [natureTheme, setNatureTheme] = useState<ThemeId>("spring-flowers");
  const [formalTheme, setFormalTheme] = useState<ThemeId>("formal-business");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingWord, setExportingWord] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const currentFont = fonts.find(f => f.id === selectedFont)!;
  const templateStyles = getTemplateStyles(selectedTemplate);
  const title = getPreviewTitle(selectedTemplate);
  const titleStyle = getTitleStyle(selectedTemplate);

  useEffect(() => {
    if (themeMode === "festive") {
      setActiveTheme(festiveTheme);
    } else if (themeMode === "personal") {
      setActiveTheme(personalTheme);
    } else if (themeMode === "nature") {
      setActiveTheme(natureTheme);
    } else if (themeMode === "formal") {
      setActiveTheme(formalTheme);
    } else if (themeMode === "clean") {
      setActiveTheme("clean");
    }
  }, [themeMode, festiveTheme, personalTheme, natureTheme, formalTheme]);

  const handleAutoDetect = useCallback(async () => {
    if (!text || text.trim().length === 0) {
      toast({ title: "אין טקסט", description: "יש להזין טקסט כדי לזהות ערכת נושא", variant: "destructive" });
      return;
    }
    setLoadingAi(true);
    setAiReason("");
    try {
      const response = await apiRequest("POST", "/api/suggest-theme", { text });
      const data = await response.json();
      const suggested = data.theme as ThemeId;
      setActiveTheme(suggested);
      setAiReason(data.reason || "");
      const festiveIds = ["purim", "passover", "rosh-hashana", "sukkot", "hanukkah", "shavuot", "tu-bishvat", "yom-haatzmaut", "lag-baomer", "shabbat", "jerusalem", "birthday", "condolences"];
      const personalIds = ["wedding", "engagement", "baby", "bar-mitzvah", "graduation", "retirement", "anniversary", "housewarming", "memorial"];
      const natureIds = ["spring-flowers", "autumn-leaves", "ocean", "starry-night", "desert", "rain"];
      const formalIds = ["formal-legal", "formal-business", "formal-academic", "formal-medical", "formal-tech", "formal-education", "formal-military"];
      if (festiveIds.includes(suggested)) {
        setFestiveTheme(suggested);
      } else if (personalIds.includes(suggested)) {
        setPersonalTheme(suggested);
      } else if (natureIds.includes(suggested)) {
        setNatureTheme(suggested);
      } else if (formalIds.includes(suggested)) {
        setFormalTheme(suggested);
      }
    } catch {
      toast({ title: "שגיאה", description: "לא ניתן לזהות ערכת נושא", variant: "destructive" });
      setActiveTheme("clean");
    } finally {
      setLoadingAi(false);
    }
  }, [text, toast]);

  useEffect(() => {
    if (open && themeMode === "auto" && text && text.trim().length > 0) {
      handleAutoDetect();
    }
  }, [open, themeMode]);

  const svgBg = getThemeSvgBackground(activeTheme);
  const themeBorder = getThemeBorderStyle(activeTheme);

  const handleExportPdf = useCallback(async () => {
    if (!previewRef.current) return;
    setExportingPdf(true);
    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const element = previewRef.current;
      const opt = {
        margin: 10,
        filename: "document.pdf",
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          backgroundColor: "#ffffff",
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait" as const,
        },
      };
      await html2pdf().set(opt).from(element).save();
      toast({ title: "הקובץ הורד!", description: "קובץ ה-PDF נשמר בהצלחה" });
    } catch {
      toast({ title: "שגיאה", description: "לא ניתן ליצור קובץ PDF", variant: "destructive" });
    } finally {
      setExportingPdf(false);
    }
  }, [toast]);

  const handleExportWord = useCallback(async () => {
    setExportingWord(true);
    try {
      const { Document, Packer, Paragraph, TextRun, AlignmentType } = await import("docx");
      const { saveAs } = await import("file-saver");

      const isCenter = selectedTemplate === "greeting";
      const alignment = isCenter ? AlignmentType.CENTER : AlignmentType.RIGHT;

      const paragraphs: InstanceType<typeof Paragraph>[] = [];

      if (title) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: title,
                bold: true,
                size: 32,
                font: currentFont.family.replace(/'/g, "").split(",")[0].trim(),
                color: "0A5C99",
                rightToLeft: true,
              }),
            ],
            alignment,
            spacing: { after: 300 },
            bidirectional: true,
          })
        );
      }

      if (selectedTemplate === "formal") {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: getDateString(),
                size: 20,
                font: currentFont.family.replace(/'/g, "").split(",")[0].trim(),
                color: "666666",
                rightToLeft: true,
              }),
            ],
            alignment: AlignmentType.RIGHT,
            spacing: { after: 400 },
            bidirectional: true,
          })
        );
      }

      const lines = text.split("\n");
      lines.forEach(line => {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line || " ",
                size: 24,
                font: currentFont.family.replace(/'/g, "").split(",")[0].trim(),
                rightToLeft: true,
              }),
            ],
            alignment,
            spacing: { line: 360 },
            bidirectional: true,
          })
        );
      });

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
              },
            },
            children: paragraphs,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, "document.docx");
      toast({ title: "הקובץ הורד!", description: "קובץ ה-Word נשמר בהצלחה" });
    } catch {
      toast({ title: "שגיאה", description: "לא ניתן ליצור קובץ Word", variant: "destructive" });
    } finally {
      setExportingWord(false);
    }
  }, [text, selectedTemplate, currentFont, title, toast]);

  const handlePrint = useCallback(() => {
    if (!previewRef.current) return;
    const printContent = previewRef.current.innerHTML;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast({ title: "שגיאה", description: "לא ניתן לפתוח חלון הדפסה", variant: "destructive" });
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="he" dir="rtl">
      <head>
        <meta charset="UTF-8" />
        <title>הדפסה</title>
        <link href="https://fonts.googleapis.com/css2?family=Assistant:wght@200..800&family=Heebo:wght@100..900&family=Rubik:wght@300..900&family=Frank+Ruhl+Libre:wght@300..900&family=Secular+One&family=Miriam+Libre:wght@400;700&display=swap" rel="stylesheet">
        <style>
          @page { margin: 20mm; }
          body {
            direction: rtl;
            margin: 0;
            padding: 20px;
            font-family: ${currentFont.family};
          }
          * { box-sizing: border-box; }
        </style>
      </head>
      <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  }, [currentFont]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#0A5C99] dark:text-blue-400 text-right" data-testid="title-design-lab">
            עיצוב והפקה
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 mt-4">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">בחר תבנית</h3>
              <div className="space-y-2">
                {templates.map(tmpl => (
                  <button
                    key={tmpl.id}
                    onClick={() => setSelectedTemplate(tmpl.id)}
                    className={`w-full text-right p-3 rounded-md border transition-colors ${
                      selectedTemplate === tmpl.id
                        ? "border-[#0A5C99] bg-blue-50/70 dark:bg-blue-900/20 dark:border-blue-500"
                        : "border-border hover-elevate"
                    }`}
                    data-testid={`button-template-${tmpl.id}`}
                  >
                    <span className={`text-sm font-semibold block ${
                      selectedTemplate === tmpl.id ? "text-[#0A5C99] dark:text-blue-400" : "text-foreground"
                    }`}>
                      {tmpl.label}
                    </span>
                    <span className="text-xs text-muted-foreground block mt-0.5">{tmpl.description}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">ערכת נושא</h3>
              <div className="space-y-2">
                {themeModes.map(mode => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => setThemeMode(mode.id)}
                      className={`w-full text-right p-2.5 rounded-md border transition-colors flex items-center gap-2 ${
                        themeMode === mode.id
                          ? "border-[#0A5C99] bg-blue-50/70 dark:bg-blue-900/20 dark:border-blue-500"
                          : "border-border hover-elevate"
                      }`}
                      data-testid={`button-theme-mode-${mode.id}`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${themeMode === mode.id ? "text-[#0A5C99] dark:text-blue-400" : "text-muted-foreground"}`} />
                      <span className={`text-sm font-medium ${themeMode === mode.id ? "text-[#0A5C99] dark:text-blue-400" : "text-foreground"}`}>
                        {mode.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {themeMode === "auto" && (
                <div className="mt-3 space-y-2">
                  <Button
                    onClick={handleAutoDetect}
                    disabled={loadingAi}
                    className="w-full bg-[#0A5C99] text-white border-[#0A5C99]"
                    data-testid="button-ai-detect"
                  >
                    {loadingAi ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : <Sparkles className="h-4 w-4 ml-2" />}
                    זהה ערכה אוטומטית
                  </Button>
                  {aiReason && (
                    <div className="text-xs text-muted-foreground bg-blue-50/50 dark:bg-blue-900/10 rounded-md p-2 border border-[#0A5C99]/10" data-testid="text-ai-reason">
                      <span className="font-semibold text-[#0A5C99] dark:text-blue-400">זוהה: </span>
                      {getThemeLabel(activeTheme)} — {aiReason}
                    </div>
                  )}
                </div>
              )}

              {themeMode === "festive" && (
                <div className="mt-3">
                  <Select value={festiveTheme} onValueChange={(v) => setFestiveTheme(v as ThemeId)}>
                    <SelectTrigger data-testid="select-festive-theme">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {festiveSubThemes.map(t => (
                        <SelectItem key={t.id} value={t.id} data-testid={`option-festive-${t.id}`}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {themeMode === "personal" && (
                <div className="mt-3">
                  <Select value={personalTheme} onValueChange={(v) => setPersonalTheme(v as ThemeId)}>
                    <SelectTrigger data-testid="select-personal-theme">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {personalSubThemes.map(t => (
                        <SelectItem key={t.id} value={t.id} data-testid={`option-personal-${t.id}`}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {themeMode === "nature" && (
                <div className="mt-3">
                  <Select value={natureTheme} onValueChange={(v) => setNatureTheme(v as ThemeId)}>
                    <SelectTrigger data-testid="select-nature-theme">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {natureSubThemes.map(t => (
                        <SelectItem key={t.id} value={t.id} data-testid={`option-nature-${t.id}`}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {themeMode === "formal" && (
                <div className="mt-3">
                  <Select value={formalTheme} onValueChange={(v) => setFormalTheme(v as ThemeId)}>
                    <SelectTrigger data-testid="select-formal-theme">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {formalSubThemes.map(t => (
                        <SelectItem key={t.id} value={t.id} data-testid={`option-formal-${t.id}`}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2">בחר גופן</h3>
              <Select value={selectedFont} onValueChange={(v) => setSelectedFont(v as FontId)}>
                <SelectTrigger data-testid="select-font">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fonts.map(f => (
                    <SelectItem key={f.id} value={f.id} data-testid={`option-font-${f.id}`}>
                      <span style={{ fontFamily: f.family }}>{f.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                onClick={handleExportPdf}
                disabled={exportingPdf}
                className="w-full bg-[#0A5C99] text-white border-[#0A5C99]"
                data-testid="button-export-pdf"
              >
                {exportingPdf ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : <FileDown className="h-4 w-4 ml-2" />}
                הורדה כ-PDF
              </Button>
              <Button
                onClick={handleExportWord}
                disabled={exportingWord}
                variant="outline"
                className="w-full text-[#0A5C99] dark:text-blue-400 border-[#0A5C99]/30 dark:border-blue-400/30"
                data-testid="button-export-word"
              >
                {exportingWord ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : <FileText className="h-4 w-4 ml-2" />}
                הורדה כ-Word
              </Button>
              <Button
                onClick={handlePrint}
                variant="outline"
                className="w-full"
                data-testid="button-print"
              >
                <Printer className="h-4 w-4 ml-2" />
                הדפסה במדפסת
              </Button>
            </div>
          </div>

          <div className="border rounded-md bg-muted/30 dark:bg-muted/10 p-4">
            <p className="text-xs text-muted-foreground mb-3 text-center">תצוגה מקדימה</p>
            <div
              ref={previewRef}
              style={{
                ...templateStyles,
                ...themeBorder,
                fontFamily: currentFont.family,
                fontSize: "14px",
                minHeight: "400px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                position: "relative",
                overflow: "hidden",
              }}
              data-testid="design-preview"
            >
              {svgBg && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 0,
                    pointerEvents: "none",
                  }}
                  dangerouslySetInnerHTML={{
                    __html: svgBg,
                  }}
                />
              )}
              <div style={{ position: "relative", zIndex: 1 }}>
                {selectedTemplate === "formal" && (
                  <div style={{ fontSize: "12px", color: "#888", marginBottom: "16px", textAlign: "left" }}>
                    {getDateString()}
                  </div>
                )}
                {title && (
                  <div style={titleStyle}>{title}</div>
                )}
                <div>{text}</div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
