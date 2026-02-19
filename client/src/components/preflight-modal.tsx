import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Users, UserCog, Building, Loader2, Rocket,
  Minus, FileText, BookOpen, Shield, ChevronDown, ChevronUp,
  Briefcase, User, Heart, Star, GraduationCap, Home, Coffee,
  Globe, Lightbulb, MessageCircle, Target, Award, Bookmark,
  type LucideIcon,
} from "lucide-react";
import {
  type ContextProfile, type ContextFields,
  FIELD_LABELS, loadProfiles,
} from "@/lib/context-vault";

type LengthOption = "short" | "normal" | "detailed";
type AudienceOption = "casual" | "professional" | "formal";
type GenderOption = "neutral" | "male-to-female" | "female-to-male" | "male-to-male" | "female-to-female" | "male-to-plural" | "female-to-plural" | "plural-to-male" | "plural-to-female";

export interface PreflightContextData {
  fields: ContextFields;
  currentUpdate: string;
  profileName: string;
}

interface PreflightModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: (settings: {
    audience: AudienceOption | null;
    length: LengthOption;
    gender: GenderOption;
    contextData?: PreflightContextData;
  }) => void;
  isLoading?: boolean;
  preSelectedProfileId?: string | null;
  onClearPreSelectedProfile?: () => void;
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

const profileIconMap: Record<string, LucideIcon> = {
  Briefcase, User, Users, Heart, Star, Building,
  GraduationCap, Home, Coffee, Globe, Shield, Lightbulb,
  MessageCircle, Target, Award, Bookmark,
};

export default function PreflightModal({ open, onOpenChange, onStart, isLoading, preSelectedProfileId, onClearPreSelectedProfile }: PreflightModalProps) {
  const [audience, setAudience] = useState<AudienceOption | null>(null);
  const [length, setLength] = useState<LengthOption>("normal");
  const [gender, setGender] = useState<GenderOption>("neutral");
  const [profiles, setProfiles] = useState<ContextProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("none");
  const [sessionFields, setSessionFields] = useState<ContextFields | null>(null);
  const [currentUpdate, setCurrentUpdate] = useState("");
  const [showContextDetails, setShowContextDetails] = useState(false);

  useEffect(() => {
    if (open) {
      const loaded = loadProfiles();
      setProfiles(loaded);
      if (preSelectedProfileId) {
        const profile = loaded.find(p => p.id === preSelectedProfileId);
        if (profile) {
          setSelectedProfileId(profile.id);
          setSessionFields({ ...profile.fields });
          setShowContextDetails(true);
        }
      }
    }
  }, [open, preSelectedProfileId]);

  useEffect(() => {
    if (selectedProfileId && selectedProfileId !== "none") {
      const profile = profiles.find(p => p.id === selectedProfileId);
      if (profile) {
        setSessionFields({ ...profile.fields });
      }
    } else {
      setSessionFields(null);
      setCurrentUpdate("");
      setShowContextDetails(false);
    }
  }, [selectedProfileId, profiles]);

  const handleSessionFieldChange = (key: keyof ContextFields, value: string) => {
    if (sessionFields) {
      setSessionFields(prev => prev ? { ...prev, [key]: value } : prev);
    }
  };

  const handleStart = () => {
    const contextData = sessionFields && selectedProfileId !== "none"
      ? {
          fields: sessionFields,
          currentUpdate: currentUpdate.trim(),
          profileName: profiles.find(p => p.id === selectedProfileId)?.name || "",
        }
      : undefined;
    onStart({ audience, length, gender, contextData });
    if (onClearPreSelectedProfile) onClearPreSelectedProfile();
  };

  const handleClose = (val: boolean) => {
    if (!val && onClearPreSelectedProfile) onClearPreSelectedProfile();
    onOpenChange(val);
  };

  const selectedProfile = selectedProfileId !== "none" ? profiles.find(p => p.id === selectedProfileId) : null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md w-[95vw] max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-bold text-[#0A5C99] dark:text-blue-400" data-testid="title-preflight">
            הגדרות לפני שליחה
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          <div data-testid="section-context">
            <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#0A5C99]" />
              התיבה שלי
            </h3>
            {profiles.length > 0 ? (
              <Select value={selectedProfileId} onValueChange={setSelectedProfileId}>
                <SelectTrigger data-testid="select-context-profile">
                  <SelectValue placeholder="בחר תיבה..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" data-testid="option-context-none">ללא תיבה</SelectItem>
                  {profiles.map(p => {
                    const Icon = profileIconMap[p.icon] || Briefcase;
                    return (
                      <SelectItem key={p.id} value={p.id} data-testid={`option-context-${p.id}`}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-[#0A5C99]" />
                          {p.name}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ) : (
              <p className="text-xs text-muted-foreground">
                אין תיבות שמורות. צרו תיבה חדשה דרך "התיבה שלי" בתפריט.
              </p>
            )}

            {selectedProfile && sessionFields && (
              <div className="mt-3 space-y-3">
                <button
                  onClick={() => setShowContextDetails(!showContextDetails)}
                  className="flex items-center gap-1 text-xs font-medium text-[#0A5C99] dark:text-blue-400"
                  data-testid="button-toggle-context-details"
                >
                  {showContextDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  {showContextDetails ? "הסתר פרטי תיבה" : "הצג ועדכן פרטי תיבה"}
                </button>

                {showContextDetails && (
                  <div className="space-y-2 border rounded-md p-3 bg-muted/20">
                    <p className="text-[10px] text-muted-foreground mb-2">
                      ניתן לערוך שדות עבור היצירה הנוכחית בלבד (לא ישנה את התיבה השמורה)
                    </p>
                    {(Object.keys(FIELD_LABELS) as (keyof ContextFields)[]).map(fieldKey => (
                      <div key={fieldKey}>
                        <label className="text-[11px] font-semibold text-muted-foreground block mb-0.5">
                          {FIELD_LABELS[fieldKey]}
                        </label>
                        <Textarea
                          value={sessionFields[fieldKey]}
                          onChange={(e) => handleSessionFieldChange(fieldKey, e.target.value)}
                          className="resize-none text-xs min-h-[36px]"
                          rows={1}
                          data-testid={`input-session-${fieldKey}`}
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-md p-3 border border-[#0A5C99]/10">
                  <label className="text-xs font-bold text-[#0A5C99] dark:text-blue-400 block mb-2">
                    תוספות ועדכונים לרגע זה
                  </label>
                  <Textarea
                    value={currentUpdate}
                    onChange={(e) => setCurrentUpdate(e.target.value)}
                    placeholder='לדוגמה: "היום הוא לא הגיע לפגישה", "היום קיבלתי ממנו מייל כועס"'
                    className="resize-none text-sm min-h-[60px]"
                    rows={2}
                    data-testid="input-current-update"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">הוסיפו את ההקשר הספציפי של ההודעה שאתם רוצים לכתוב עכשיו</p>
                </div>
              </div>
            )}
          </div>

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
            {selectedProfile ? "שכתב עכשיו" : "התחל ניתוח"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
