import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Users, UserCog, Building, Loader2, Rocket,
  Minus, FileText, BookOpen,
  type LucideIcon,
} from "lucide-react";

type LengthOption = "short" | "normal" | "detailed";
type AudienceOption = "casual" | "professional" | "formal";
type GenderOption = "neutral" | "male-to-female" | "female-to-male" | "male-to-male" | "female-to-female" | "male-to-plural" | "female-to-plural" | "plural-to-male" | "plural-to-female";

interface PreflightModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: (settings: {
    audience: AudienceOption | null;
    length: LengthOption;
    gender: GenderOption;
  }) => void;
  isLoading?: boolean;
}

const audienceOptions: { value: AudienceOption; label: string; description: string; icon: LucideIcon }[] = [
  { value: "casual", label: "חבר / משפחה", description: "שפה חמה ואישית", icon: Users },
  { value: "professional", label: "בוס / קולגה", description: "שפה מקצועית ומכבדת", icon: UserCog },
  { value: "formal", label: "רשויות / זרים", description: "שפה רשמית ופורמלית", icon: Building },
];

const lengthOptions: { value: LengthOption; label: string; description: string; icon: LucideIcon }[] = [
  { value: "short", label: "קצר", description: "2-3 משפטים תמציתיים", icon: Minus },
  { value: "normal", label: "רגיל", description: "אורך דומה לטקסט המקורי", icon: FileText },
  { value: "detailed", label: "מפורט", description: "הרחבה עם פרטים ודוגמאות", icon: BookOpen },
];

const genderOptions: { value: GenderOption; label: string }[] = [
  { value: "neutral", label: "כללי / רבים" },
  { value: "male-to-female", label: "גבר → אישה" },
  { value: "female-to-male", label: "אישה → גבר" },
  { value: "male-to-male", label: "גבר → גבר" },
  { value: "female-to-female", label: "אישה → אישה" },
  { value: "male-to-plural", label: "גבר → רבים" },
  { value: "female-to-plural", label: "אישה → רבים" },
  { value: "plural-to-male", label: "רבים → גבר" },
  { value: "plural-to-female", label: "רבים → אישה" },
];

export default function PreflightModal({ open, onOpenChange, onStart, isLoading }: PreflightModalProps) {
  const [audience, setAudience] = useState<AudienceOption | null>(null);
  const [length, setLength] = useState<LengthOption>("normal");
  const [gender, setGender] = useState<GenderOption>("neutral");

  const handleStart = () => {
    onStart({ audience, length, gender });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-[95vw] max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-bold text-[#0A5C99] dark:text-blue-400" data-testid="title-preflight">
            הגדרות לפני שליחה
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div data-testid="section-audience">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0A5C99] text-white flex items-center justify-center text-xs font-bold">1</span>
              למי את/ה כותב/ת?
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {audienceOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = audience === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setAudience(isSelected ? null : opt.value)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                      isSelected
                        ? "border-[#0A5C99] bg-[#0A5C99]/10 dark:bg-[#0A5C99]/20"
                        : "border-border bg-muted/30 dark:bg-muted/10"
                    }`}
                    data-testid={`preflight-audience-${opt.value}`}
                  >
                    <Icon className={`h-6 w-6 ${isSelected ? "text-[#0A5C99]" : "text-muted-foreground"}`} />
                    <span className={`text-xs font-semibold leading-tight text-center ${isSelected ? "text-[#0A5C99]" : "text-foreground"}`}>
                      {opt.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground leading-tight text-center hidden sm:block">
                      {opt.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div data-testid="section-length">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0A5C99] text-white flex items-center justify-center text-xs font-bold">2</span>
              אורך התוצאה
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {lengthOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = length === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setLength(opt.value)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                      isSelected
                        ? "border-[#0A5C99] bg-[#0A5C99]/10 dark:bg-[#0A5C99]/20"
                        : "border-border bg-muted/30 dark:bg-muted/10"
                    }`}
                    data-testid={`preflight-length-${opt.value}`}
                  >
                    <Icon className={`h-6 w-6 ${isSelected ? "text-[#0A5C99]" : "text-muted-foreground"}`} />
                    <span className={`text-xs font-semibold ${isSelected ? "text-[#0A5C99]" : "text-foreground"}`}>
                      {opt.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground leading-tight text-center hidden sm:block">
                      {opt.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div data-testid="section-gender">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0A5C99] text-white flex items-center justify-center text-xs font-bold">3</span>
              פנייה (ממי למי)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {genderOptions.map((opt) => {
                const isSelected = gender === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setGender(opt.value)}
                    className={`px-2 py-2.5 rounded-xl border-2 text-xs font-semibold text-center transition-all ${
                      isSelected
                        ? "border-[#0A5C99] bg-[#0A5C99]/10 dark:bg-[#0A5C99]/20 text-[#0A5C99]"
                        : "border-border bg-muted/30 dark:bg-muted/10 text-foreground"
                    }`}
                    data-testid={`preflight-gender-${opt.value}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            onClick={handleStart}
            disabled={isLoading}
            className="w-full bg-[#0A5C99] text-white border-[#0A5C99] text-base py-6"
            data-testid="button-start-analysis"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 ml-2 animate-spin" />
            ) : (
              <Rocket className="h-5 w-5 ml-2" />
            )}
            התחל ניתוח
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
