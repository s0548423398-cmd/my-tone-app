import { useState, useRef, useEffect, useCallback, type CSSProperties } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { tones, mosaicStyles, getMosaicColor, tabLabels, type Tone, type ToneTab } from "@/lib/tones";
import { addToGlobalHistory } from "@/lib/history";
import { writingStyles } from "@/lib/styles";
import OutputActions from "@/components/output-actions";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { TemplateSidebar } from "@/components/template-sidebar";
import {
  Shield, ShieldAlert, Briefcase, Heart, Laugh, GraduationCap, Gavel,
  Sparkles, Minimize2, Crown, Feather, Coffee, BookOpen,
  Scale, Target, Smile, Baby, Gem, Wind, Rocket,
  Copy, Check, Loader2, type LucideIcon, HandHeart,
  Eraser, FlaskConical, Building2, Headphones, UserCheck,
  BookText, ScrollText, Music, Minus, Newspaper, Brain,
  Compass, Sunrise, SearchCheck, Megaphone, Zap, Star,
  Smartphone, Swords, Theater, Trash2, RotateCcw, RefreshCw,
  Users, UserCog, Building, MessageSquareReply, PenTool,
  User, PenLine, Mic, Volume2, BookMarked, Monitor, ChevronDown,
  HeadphonesIcon, School, UserRound, Home as HomeIcon, UtensilsCrossed,
  Dumbbell, Banknote, Palette, Stethoscope, Wrench,
  Download, Link, X, SendHorizontal, Scissors, FileText, Plus, Eye,
  AlertTriangle, Clock, XCircle, MessageSquare, Siren,
  HeartCrack, Wifi, CalendarX, TrendingUp, MessageSquareDashed,
  ThermometerSun, LogOut, BellRing, ShieldCheck, HandMetal,
  ArrowRight, RotateCw,
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const iconMap: Record<string, LucideIcon> = {
  Shield, ShieldAlert, Briefcase, Heart, Laugh, GraduationCap, Gavel, HandHeart,
  Sparkles, Minimize2, Crown, Feather, Coffee, BookOpen,
  Scale, Target, Smile, Baby, Gem, Wind, Rocket,
  FlaskConical, Building2, Headphones, UserCheck,
  BookText, ScrollText, Music, Minus, Newspaper, Brain,
  Compass, Sunrise, SearchCheck, Megaphone, Zap, Star,
  Smartphone, Swords, Theater,
};

type LengthOption = "short" | "normal" | "detailed";
type AudienceOption = "casual" | "professional" | "formal";
type AppMode = "rewrite" | "reply";
type PersonaOption = "general" | "blogger" | "journalist" | "marketer" | "academic" | "writer" | "lawyer" | "techie" | "customer-service" | "teacher" | "hr" | "realtor" | "food-blogger" | "coach" | "financial" | "designer" | "health" | "technician";
type GenderOption = "neutral" | "male-to-female" | "female-to-male" | "male-to-male" | "female-to-female" | "male-to-plural" | "female-to-plural" | "plural-to-male" | "plural-to-female";

const genderOptions: { value: GenderOption; label: string }[] = [
  { value: "neutral", label: "כללי / רבים" },
  { value: "male-to-female", label: "גבר לאישה" },
  { value: "female-to-male", label: "אישה לגבר" },
  { value: "male-to-male", label: "גבר לגבר" },
  { value: "female-to-female", label: "אישה לאישה" },
  { value: "male-to-plural", label: "גבר לרבים" },
  { value: "female-to-plural", label: "אישה לרבים" },
  { value: "plural-to-male", label: "רבים לגבר" },
  { value: "plural-to-female", label: "רבים לאישה" },
];

const personaOptions: { value: PersonaOption; label: string; icon: LucideIcon }[] = [
  { value: "general", label: "כללי", icon: User },
  { value: "blogger", label: "בלוגר", icon: PenLine },
  { value: "journalist", label: "עיתונאי", icon: Newspaper },
  { value: "marketer", label: "איש שיווק", icon: Megaphone },
  { value: "academic", label: "סטודנט/אקדמאי", icon: GraduationCap },
  { value: "writer", label: "סופר/משורר", icon: BookMarked },
  { value: "lawyer", label: "עורך דין", icon: Scale },
  { value: "techie", label: "איש הייטק", icon: Monitor },
  { value: "customer-service", label: "נציג שירות לקוחות", icon: HeadphonesIcon },
  { value: "teacher", label: "מורה / איש חינוך", icon: School },
  { value: "hr", label: "מנהל משאבי אנוש (HR)", icon: UserRound },
  { value: "realtor", label: 'מתווך נדל"ן', icon: HomeIcon },
  { value: "food-blogger", label: "בלוגר אוכל / שף", icon: UtensilsCrossed },
  { value: "coach", label: "מאמן אישי (Coach)", icon: Dumbbell },
  { value: "financial", label: "יועץ פיננסי", icon: Banknote },
  { value: "designer", label: "מעצב / יוצר", icon: Palette },
  { value: "health", label: "איש מקצוע בתחום הבריאות", icon: Stethoscope },
  { value: "technician", label: "בעל מקצוע / טכנאי", icon: Wrench },
];

const lengthOptions: { value: LengthOption; label: string }[] = [
  { value: "short", label: "קצר" },
  { value: "normal", label: "רגיל" },
  { value: "detailed", label: "מפורט" },
];

const audienceOptions: { value: AudienceOption; label: string; icon: LucideIcon }[] = [
  { value: "casual", label: "חבר/משפחה", icon: Users },
  { value: "professional", label: "בוס/קולגה", icon: UserCog },
  { value: "formal", label: "רשויות/זרים", icon: Building },
];

const tabOrder: ToneTab[] = ["professional", "creative", "personal", "social"];

interface AnalysisResult {
  subtext_analysis: string;
  vibe_scores: {
    aggression: number;
    warmth: number;
    professionalism: number;
  };
  reply_options: {
    label: string;
    text: string;
    why_use_this: string;
  }[];
}

interface HistoryEntry {
  id: string;
  text: string;
  toneLabel: string;
  timestamp: number;
}

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem("rewrite-history");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]) {
  localStorage.setItem("rewrite-history", JSON.stringify(entries.slice(0, 5)));
}

function loadStyleExamples(): string[] {
  try {
    const raw = localStorage.getItem("style-sync-examples");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStyleExamples(examples: string[]) {
  localStorage.setItem("style-sync-examples", JSON.stringify(examples));
}

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const [selectedLength, setSelectedLength] = useState<LengthOption>("normal");
  const [selectedAudience, setSelectedAudience] = useState<AudienceOption | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<PersonaOption>("general");
  const [selectedGender, setSelectedGender] = useState<GenderOption>("neutral");
  const [replyIntent, setReplyIntent] = useState("");
  const [appMode, setAppMode] = useState<AppMode>("rewrite");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<ToneTab>("professional");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showFloatingInstall, setShowFloatingInstall] = useState(false);
  const [styleExamples, setStyleExamples] = useState<string[]>(loadStyleExamples);
  const [showStyleSync, setShowStyleSync] = useState(false);
  const [newStyleExample, setNewStyleExample] = useState("");
  const [copiedReplyIdx, setCopiedReplyIdx] = useState<number | null>(null);
  const [panicOutput, setPanicOutput] = useState("");
  const [panicLabel, setPanicLabel] = useState("");
  const [activePanicScenario, setActivePanicScenario] = useState("");
  const [showPanicModal, setShowPanicModal] = useState(false);
  const [englishOutput, setEnglishOutput] = useState("");
  const [selectedWritingStyles, setSelectedWritingStyles] = useState<string[]>([]);
  const [customWritingStyle, setCustomWritingStyle] = useState("");
  const [viewMode, setViewMode] = useState<"input" | "result">("input");
  const [resultFadeIn, setResultFadeIn] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const appUrl = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler as EventListener);
    return () => window.removeEventListener("beforeinstallprompt", handler as EventListener);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      const nearBottom = scrollTop + clientHeight >= scrollHeight - 200;
      setShowFloatingInstall(nearBottom);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNativeInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setShowInstallModal(false);
  }, [deferredPrompt]);

  const handleShareForInstall = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "במילים אחרות", url: appUrl });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(appUrl);
        setUrlCopied(true);
        setTimeout(() => setUrlCopied(false), 2000);
        toast({ title: "הקישור הועתק", description: "שלחו אותו למכשיר שלכם" });
      } catch {}
    }
  }, [appUrl, toast]);

  const handleCopyUrl = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setUrlCopied(true);
      setTimeout(() => setUrlCopied(false), 2000);
    } catch {}
  }, [appUrl]);


  const addToHistory = (text: string, toneLabel: string) => {
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      text,
      toneLabel,
      timestamp: Date.now(),
    };
    const updated = [entry, ...history].slice(0, 5);
    setHistory(updated);
    saveHistory(updated);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("rewrite-history");
  };

  const handleTemplateSelect = (text: string) => {
    setInputText(text);
    setOutputText("");
    setSelectedTone(null);
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  const rewriteMutation = useMutation({
    mutationFn: async ({ text, toneId, length, audience, mode, persona, gender, intent, style_examples, styles, customStyle }: { text: string; toneId: string; length: LengthOption; audience: AudienceOption | null; mode: AppMode; persona: PersonaOption; gender: GenderOption; intent?: string; style_examples?: string[]; styles?: string[]; customStyle?: string }) => {
      const res = await apiRequest("POST", "/api/rewrite", { text, toneId, length, audience, mode, persona, gender, intent, style_examples, styles, customStyle });
      return res.json();
    },
    onSuccess: (data: { rewrittenText: string }) => {
      setOutputText(data.rewrittenText);
      setEnglishOutput("");
      const tone = tones.find((t) => t.id === selectedTone);
      addToHistory(data.rewrittenText, tone?.hebrewLabel || "");
      addToGlobalHistory(data.rewrittenText, "rewrite", tone?.hebrewLabel || "שכתוב");
      setResultFadeIn(false);
      setViewMode("result");
      window.scrollTo({ top: 0 });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setResultFadeIn(true));
      });
    },
    onError: (error: Error) => {
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה בעיבוד הטקסט",
        variant: "destructive",
      });
    },
  });

  const enhanceMutation = useMutation({
    mutationFn: async ({ text }: { text: string }) => {
      const res = await apiRequest("POST", "/api/enhance", { text });
      return res.json();
    },
    onSuccess: (data: { enhancedText: string }) => {
      setInputText(data.enhancedText);
      toast({ title: "הטקסט שודרג!", description: "הדקדוק, הזרימה ואוצר המילים שופרו" });
    },
    onError: (error: Error) => {
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה בשדרוג הטקסט",
        variant: "destructive",
      });
    },
  });

  const [refinementText, setRefinementText] = useState("");
  const [showCustomDetails, setShowCustomDetails] = useState(false);

  const refineMutation = useMutation({
    mutationFn: async ({ previousOutput, refinementRequest }: { previousOutput: string; refinementRequest: string }) => {
      const res = await apiRequest("POST", "/api/refine", {
        previousOutput,
        refinementRequest,
        toneId: selectedTone,
        persona: selectedPersona,
        gender: selectedGender,
      });
      return res.json();
    },
    onSuccess: (data: { refinedText: string }) => {
      setOutputText(data.refinedText);
      setRefinementText("");
      setShowCustomDetails(false);
      const tone = tones.find((t) => t.id === selectedTone);
      addToHistory(data.refinedText, tone?.hebrewLabel || "");
    },
    onError: (error: Error) => {
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה בשיפור הטקסט",
        variant: "destructive",
      });
    },
  });

  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const analyzeMutation = useMutation({
    mutationFn: async ({ text, intent, style_examples, mode }: { text: string; intent?: string; style_examples?: string[]; mode?: string }) => {
      const res = await apiRequest("POST", "/api/analyze", { text, intent, style_examples, mode });
      return res.json();
    },
    onSuccess: (data: AnalysisResult) => {
      setAnalysisResult(data);
    },
    onError: (error: Error) => {
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה בניתוח ההודעה",
        variant: "destructive",
      });
    },
  });

  const panicMutation = useMutation({
    mutationFn: async (payload: { scenario: string }) => {
      const res = await apiRequest("POST", "/api/panic", payload);
      return res.json();
    },
    onSuccess: (data: { text: string; context: string }) => {
      setPanicOutput(data.text);
      setPanicLabel(data.context);
      setShowPanicModal(false);
      addToGlobalHistory(data.text, "panic", data.context);
    },
    onError: (error: Error) => {
      toast({ title: "שגיאה", description: error.message, variant: "destructive" });
    },
  });

  const handleAnalyze = () => {
    if (!inputText.trim()) {
      toast({ title: "שימו לב", description: appMode === "reply" ? "הדביקו הודעה לפני הניתוח" : "כתבו טקסט לפני הניתוח" });
      return;
    }
    analyzeMutation.mutate({
      text: inputText,
      intent: appMode === "reply" ? (replyIntent || undefined) : undefined,
      style_examples: styleExamples.length > 0 ? styleExamples : undefined,
      mode: appMode,
    });
  };

  const handleUseReplyOption = (text: string) => {
    setOutputText(text);
    const tone = tones.find((t) => t.id === selectedTone);
    addToHistory(text, tone?.hebrewLabel || "ניתוח חברתי");
    setResultFadeIn(false);
    setViewMode("result");
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setResultFadeIn(true));
    });
  };

  const handleCopyReply = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReplyIdx(idx);
      setTimeout(() => setCopiedReplyIdx(null), 2000);
    } catch {
      toast({ title: "שגיאה", description: "לא ניתן להעתיק", variant: "destructive" });
    }
  };

  const handleAddStyleExample = () => {
    const trimmed = newStyleExample.trim();
    if (!trimmed) return;
    if (styleExamples.length >= 5) {
      toast({ title: "שימו לב", description: "ניתן להוסיף עד 5 דוגמאות סגנון" });
      return;
    }
    const updated = [...styleExamples, trimmed];
    setStyleExamples(updated);
    saveStyleExamples(updated);
    setNewStyleExample("");
    toast({ title: "נשמר", description: "דוגמת הסגנון נוספה בהצלחה" });
  };

  const handleRemoveStyleExample = (idx: number) => {
    const updated = styleExamples.filter((_, i) => i !== idx);
    setStyleExamples(updated);
    saveStyleExamples(updated);
  };

  const handleQuickRefine = (instruction: string) => {
    if (!outputText.trim()) return;
    refineMutation.mutate({ previousOutput: outputText, refinementRequest: instruction });
  };

  const handleCustomRefine = () => {
    if (!outputText.trim() || !refinementText.trim()) return;
    refineMutation.mutate({ previousOutput: outputText, refinementRequest: refinementText });
  };

  const handleToneClick = (tone: Tone) => {
    if (!inputText.trim()) {
      toast({
        title: "שימו לב",
        description: "אנא הכניסו טקסט לפני שבוחרים טון",
      });
      return;
    }
    setSelectedTone(tone.id);
    rewriteMutation.mutate({ text: inputText, toneId: tone.id, length: selectedLength, audience: selectedAudience, mode: appMode, persona: selectedPersona, gender: selectedGender, intent: appMode === "reply" ? replyIntent : undefined, style_examples: styleExamples.length > 0 ? styleExamples : undefined, styles: selectedWritingStyles.length > 0 ? selectedWritingStyles : undefined, customStyle: customWritingStyle.trim() || undefined });
    if (appMode === "rewrite" && inputText.trim()) {
      analyzeMutation.mutate({ text: inputText, style_examples: styleExamples.length > 0 ? styleExamples : undefined, mode: "rewrite" });
    }
  };

  const handleEnhance = () => {
    if (!inputText.trim()) {
      toast({
        title: "שימו לב",
        description: "אנא הכניסו טקסט לפני השדרוג",
      });
      return;
    }
    enhanceMutation.mutate({ text: inputText });
  };

  const handleCopy = async (text?: string) => {
    try {
      await navigator.clipboard.writeText(text || outputText);
      setCopied(true);
      toast({ title: "הועתק!", description: "הטקסט הועתק ללוח" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "שגיאה", description: "לא ניתן להעתיק", variant: "destructive" });
    }
  };

  const handleBackToEdit = () => {
    setViewMode("input");
    setResultFadeIn(false);
  };

  const handleStartNew = () => {
    setInputText("");
    setOutputText("");
    setSelectedTone(null);
    setAnalysisResult(null);
    setEnglishOutput("");
    setViewMode("input");
    setResultFadeIn(false);
    window.scrollTo({ top: 0 });
  };

  const handleClear = () => {
    setInputText("");
    setOutputText("");
    setSelectedTone(null);
    setAnalysisResult(null);
  };

  const handleReuse = (text: string) => {
    setInputText(text);
    setOutputText("");
    setSelectedTone(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tonesForTab = (tab: ToneTab) => tones.filter((t) => t.tab === tab);

  const isAnyLoading = rewriteMutation.isPending || enhanceMutation.isPending || refineMutation.isPending;

  return (
    <div>
      <TemplateSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelectTemplate={handleTemplateSelect}
      />

      {rewriteMutation.isPending && (
        <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm" data-testid="status-loading-fullscreen">
          <div className="relative mb-6">
            <div className="h-16 w-16 rounded-full border-4 border-blue-200 dark:border-blue-800" />
            <Loader2 className="absolute inset-0 h-16 w-16 animate-spin text-blue-600" />
          </div>
          <p className="text-lg font-semibold text-foreground mb-1">
            {appMode === "reply" ? "יוצר תשובה מושלמת..." : "משכתב את הטקסט..."}
          </p>
          <p className="text-sm text-muted-foreground">רק עוד רגע</p>
        </div>
      )}

      {viewMode === "result" && outputText && (
        <main
          className={`mx-auto max-w-3xl px-4 py-6 min-h-[calc(100vh-80px)] transition-all duration-500 ease-out ${
            resultFadeIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          data-testid="result-view"
        >
          <div className="flex items-center justify-between gap-2 mb-6 flex-wrap" dir="rtl">
            <Button
              variant="outline"
              onClick={handleBackToEdit}
              data-testid="button-back-to-edit"
            >
              <ArrowRight className="h-4 w-4 ml-1.5" />
              חזרה לעריכה
            </Button>
            <Button
              variant="ghost"
              onClick={handleStartNew}
              data-testid="button-start-new"
            >
              <RotateCw className="h-4 w-4 ml-1.5" />
              התחלה חדשה
            </Button>
          </div>

          {analysisResult && (
            <Card className="overflow-visible mb-5 border-teal-200 dark:border-teal-700/40" data-testid="result-analysis">
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Eye className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <h3 className="font-bold text-sm text-foreground">{appMode === "reply" ? "ניתוח אינטליגנציה חברתית" : "ניתוח הטקסט"}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground" data-testid="result-subtext">{analysisResult.subtext_analysis}</p>
                <div className="flex gap-4 mt-3" data-testid="result-vibe-scores">
                  {[
                    { label: "אגרסיביות", key: "aggression" as const, color: "text-red-500" },
                    { label: "חמימות", key: "warmth" as const, color: "text-amber-500" },
                    { label: "מקצועיות", key: "professionalism" as const, color: "text-blue-500" },
                  ].map((vibe) => (
                    <div key={vibe.key} className="flex items-center gap-1.5">
                      <span className="text-xs text-muted-foreground">{vibe.label}:</span>
                      <span className={`text-sm font-bold ${vibe.color}`}>{analysisResult.vibe_scores[vibe.key]}/10</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          <Card className="overflow-visible shadow-lg border-0 bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-700 mb-5" data-testid="result-output-card">
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between gap-2 flex-wrap" dir="rtl">
                {selectedTone && (
                  <div className="flex items-center gap-2" data-testid="result-tone-label">
                    {(() => {
                      const tone = tones.find((t) => t.id === selectedTone);
                      if (!tone) return null;
                      const Icon = iconMap[tone.icon];
                      const tabTones = tonesForTab(tone.tab);
                      const idx = tabTones.indexOf(tone);
                      const color = getMosaicColor(tone.tab, idx);
                      const cs = mosaicStyles[color];
                      return (
                        <>
                          {Icon && <Icon className={`h-4 w-4 ${cs.text} ${cs.darkText}`} />}
                          <span className={`text-sm font-bold ${cs.text} ${cs.darkText}`}>
                            {tone.hebrewLabel}
                          </span>
                        </>
                      );
                    })()}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (selectedTone) {
                        const tone = tones.find(t => t.id === selectedTone);
                        if (tone) handleToneClick(tone);
                      }
                    }}
                    disabled={rewriteMutation.isPending || !selectedTone}
                    data-testid="button-regenerate-result"
                  >
                    <RefreshCw className={`h-4 w-4 ml-1 ${rewriteMutation.isPending ? "animate-spin" : ""}`} />
                    שינוי טקסט
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleCopy()}
                    data-testid="button-copy-result"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 ml-1.5" />
                    ) : (
                      <Copy className="h-4 w-4 ml-1.5" />
                    )}
                    {copied ? "הועתק!" : "העתק"}
                  </Button>
                </div>
              </div>
              <Textarea
                value={outputText}
                onChange={(e) => setOutputText(e.target.value)}
                className="text-lg leading-loose text-right min-h-[200px] border-0 bg-transparent focus-visible:ring-0 resize-y"
                dir="rtl"
                data-testid="textarea-result-output"
              />
              <OutputActions
                text={outputText}
                showFavorite={false}
                showEnglishPolisher={true}
                onEnglishResult={(t) => setEnglishOutput(t)}
                testIdSuffix="-result"
              />
              {englishOutput && (
                <div className="mt-4 p-4 bg-muted/50 rounded-md" dir="ltr">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">English Version:</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-result-english">{englishOutput}</p>
                  <OutputActions text={englishOutput} showFavorite={false} showEnglishPolisher={false} testIdSuffix="-result-en" />
                </div>
              )}
            </div>
          </Card>

          <div className="space-y-3 mb-6" data-testid="result-quick-actions">
            <div className="flex flex-wrap justify-center gap-2" dir="rtl">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickRefine("קצר את הטקסט. שמור על המסר המרכזי אבל הפוך אותו לתמציתי וקצר יותר.")}
                disabled={refineMutation.isPending}
                data-testid="button-result-refine-shorter"
              >
                <Scissors className="h-4 w-4 ml-1" />
                תקצר לי
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleQuickRefine("הרחב את הטקסט. הוסף פרטים, עומק ותוכן נוסף תוך שמירה על אותו טון וסגנון.")}
                disabled={refineMutation.isPending}
                data-testid="button-result-refine-longer"
              >
                <FileText className="h-4 w-4 ml-1" />
                תאריך לי
              </Button>
              <Button
                variant={showCustomDetails ? "default" : "outline"}
                size="sm"
                onClick={() => setShowCustomDetails(!showCustomDetails)}
                disabled={refineMutation.isPending}
                data-testid="button-result-refine-custom"
              >
                <Plus className="h-4 w-4 ml-1" />
                הוסף פרטים
              </Button>
            </div>

            {refineMutation.isPending && (
              <div className="flex items-center justify-center gap-2 py-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span className="text-sm text-muted-foreground">משפר את הטקסט...</span>
              </div>
            )}

            {showCustomDetails && (
              <div className="flex items-center gap-2 mx-auto max-w-lg" dir="rtl" data-testid="result-custom-refine-area">
                <input
                  type="text"
                  value={refinementText}
                  onChange={(e) => setRefinementText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleCustomRefine();
                    }
                  }}
                  placeholder="כתוב מה לשנות (למשל: 'תוסיף את השם דני' או 'תשנה את השעה ל-18:00')..."
                  className="flex-1 rounded-md border px-3 py-2 text-sm bg-background placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={refineMutation.isPending}
                  data-testid="input-result-custom-refine"
                />
                <Button
                  size="icon"
                  onClick={handleCustomRefine}
                  disabled={!refinementText.trim() || refineMutation.isPending}
                  data-testid="button-result-send-refine"
                >
                  {refineMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <SendHorizontal className="h-4 w-4" />
                  )}
                </Button>
              </div>
            )}
          </div>

          <div className="text-center pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleBackToEdit}
              data-testid="button-back-to-edit-bottom"
            >
              <ArrowRight className="h-4 w-4 ml-1.5" />
              חזרה לעריכה
            </Button>
          </div>
        </main>
      )}

      {viewMode === "input" && (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex justify-end gap-2 mb-2 flex-wrap" dir="rtl">
          <Button
            variant="outline"
            onClick={() => setSidebarOpen(true)}
            data-testid="button-template-open"
          >
            <FileText className="h-4 w-4 ml-1.5" />
            בחר תבנית
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowPanicModal(true)}
            className="border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 bg-red-50/50 dark:bg-red-950/20"
            data-testid="button-panic-open"
          >
            <Siren className="h-4 w-4 ml-1.5" />
            לחצן מצוקה
          </Button>
        </div>

        {panicOutput && !panicMutation.isPending && (
          <section className="mb-6" data-testid="section-panic-output">
            <Card className="p-5">
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap" dir="rtl">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span className="text-sm font-semibold text-muted-foreground">{panicLabel}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (activePanicScenario) {
                      setPanicOutput("");
                      setEnglishOutput("");
                      panicMutation.mutate({ scenario: activePanicScenario });
                    }
                  }}
                  disabled={panicMutation.isPending}
                  data-testid="button-regenerate-panic"
                >
                  <RefreshCw className={`h-4 w-4 ml-1 ${panicMutation.isPending ? "animate-spin" : ""}`} />
                  שינוי טקסט
                </Button>
              </div>
              <Textarea
                value={panicOutput}
                onChange={(e) => setPanicOutput(e.target.value)}
                className="text-base leading-relaxed text-right min-h-[80px]"
                dir="rtl"
                data-testid="textarea-panic-output"
              />
              <OutputActions
                text={panicOutput}
                showFavorite={false}
                showEnglishPolisher={true}
                onEnglishResult={(t) => setEnglishOutput(t)}
                testIdSuffix="-panic"
              />
              {englishOutput && (
                <div className="mt-3 p-3 bg-muted/50 rounded-md" dir="ltr">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">English Version:</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-english-output">{englishOutput}</p>
                  <OutputActions text={englishOutput} showFavorite={false} showEnglishPolisher={false} testIdSuffix="-panic-en" />
                </div>
              )}
            </Card>
          </section>
        )}

        <section className="mb-6">
          <div className="flex justify-center mb-5" data-testid="control-mode">
            <div className="inline-flex rounded-xl bg-blue-50 dark:bg-slate-800/90 p-1 gap-0">
              <button
                onClick={() => { setAppMode("rewrite"); setAnalysisResult(null); }}
                className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  appMode === "rewrite"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-300"
                }`}
                data-testid="button-mode-rewrite"
              >
                <PenTool className="h-4 w-4" />
                שכתוב טקסט שלי
              </button>
              <button
                onClick={() => setAppMode("reply")}
                className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  appMode === "reply"
                    ? "bg-purple-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-300"
                }`}
                data-testid="button-mode-reply"
              >
                <MessageSquareReply className="h-4 w-4" />
                מענה להודעה
              </button>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <p className="mb-5 text-center text-muted-foreground">
            {appMode === "reply"
              ? "הדביקו את ההודעה שקיבלתם, בחרו טון - וקבלו תשובה מושלמת"
              : "כתבו את הטקסט שלכם, בחרו טון ואורך - וקבלו אותו במילים אחרות"}
          </p>

          <Card className={`overflow-visible shadow-md transition-all duration-300 ${
            appMode === "reply"
              ? "ring-2 ring-purple-400/50 dark:ring-purple-500/40"
              : ""
          }`}>
            <div className="p-5">
              <label className="block text-sm font-semibold text-muted-foreground mb-2" dir="rtl" data-testid="text-input-label">
                {appMode === "reply"
                  ? "מה שלחו לך? (הדבק כאן את ההודעה)"
                  : "הטקסט שלכם"}
              </label>
              <Textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={appMode === "reply"
                  ? "לדוגמה: 'בא לך לצאת לקניות היום?'"
                  : "הכניסו את הטקסט שלכם כאן, או בחרו תבנית מהתפריט..."}
                className={`min-h-[160px] resize-y border-0 bg-transparent text-base leading-relaxed placeholder:text-muted-foreground/60 focus-visible:ring-0`}
                dir="rtl"
                data-testid="input-text"
              />
            </div>
            {appMode === "reply" && (
              <div className="px-5 pb-2">
                <label className="block text-sm font-semibold text-muted-foreground mb-2" dir="rtl" data-testid="text-intent-label">
                  כוונת התגובה (איך תרצו להגיב?)
                </label>
                <input
                  type="text"
                  value={replyIntent}
                  onChange={(e) => setReplyIntent(e.target.value)}
                  placeholder="לדוגמה: 'תגיד לא בנימוס', 'תגיד כן אבל רק אחרי 8 בערב', 'תהיה קר ומקצועי'..."
                  className="w-full rounded-lg border border-purple-200 dark:border-purple-700/50 bg-purple-50/50 dark:bg-purple-900/20 px-4 py-2.5 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-purple-400 dark:focus:ring-purple-500"
                  dir="rtl"
                  data-testid="input-reply-intent"
                />
              </div>
            )}
            <div className="px-5 pb-2" dir="rtl">
                <button
                  onClick={() => setShowStyleSync(!showStyleSync)}
                  className="flex items-center gap-1.5 text-sm font-medium text-teal-600 dark:text-teal-400 transition-colors"
                  data-testid="button-toggle-style-sync"
                >
                  <PenLine className="h-3.5 w-3.5" />
                  סנכרון סגנון כתיבה
                  {styleExamples.length > 0 && (
                    <span className="text-xs bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 px-1.5 py-0.5 rounded-full">{styleExamples.length}/5</span>
                  )}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showStyleSync ? "rotate-180" : ""}`} />
                </button>
                {showStyleSync && (
                  <div className="mt-3 rounded-lg border border-teal-200 dark:border-teal-700/40 bg-teal-50/30 dark:bg-teal-900/10 p-4 space-y-3" data-testid="style-sync-panel">
                    <p className="text-xs text-muted-foreground">הדביקו 3-5 דוגמאות מהודעות שכתבתם בעבר. הבינה המלאכותית תלמד את הסגנון שלכם ותתאים את התגובות.</p>
                    {styleExamples.map((example, idx) => (
                      <div key={idx} className="flex items-start gap-2 rounded-md bg-background p-2.5 border" data-testid={`style-example-${idx}`}>
                        <p className="text-sm flex-1 leading-relaxed">{example}</p>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveStyleExample(idx)}
                          data-testid={`button-remove-style-${idx}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    ))}
                    {styleExamples.length < 5 && (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newStyleExample}
                          onChange={(e) => setNewStyleExample(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter") handleAddStyleExample(); }}
                          placeholder="הדביקו דוגמה מהודעה שכתבתם..."
                          className="flex-1 rounded-md border px-3 py-2 text-sm bg-background placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-teal-400"
                          dir="rtl"
                          data-testid="input-style-example"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleAddStyleExample}
                          data-testid="button-add-style-example"
                        >
                          <Plus className="h-4 w-4 ml-1" />
                          הוסף
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            <div className="flex items-center justify-between gap-2 flex-wrap border-t px-5 py-3">
              <span className="text-xs text-muted-foreground" data-testid="text-char-count">
                {inputText.length > 0 ? `${inputText.length} תווים` : ""}
              </span>
              <div className="flex items-center gap-2">
                <div style={{ visibility: inputText.length > 0 ? "visible" : "hidden" }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    data-testid="button-clear"
                  >
                    <Eraser className="h-4 w-4 ml-1.5" />
                    נקה
                  </Button>
                </div>
                <div style={{ visibility: inputText.length > 0 ? "visible" : "hidden" }}>
                    <button
                      onClick={handleAnalyze}
                      disabled={analyzeMutation.isPending}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg text-white bg-gradient-to-l from-teal-600 to-emerald-500 hover:from-teal-700 hover:to-emerald-600 shadow-md transition-all disabled:opacity-60"
                      data-testid="button-analyze"
                    >
                      {analyzeMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                      {appMode === "reply" ? "נתח הודעה" : "נתח טקסט"}
                    </button>
                  </div>
                <div style={{ visibility: inputText.length > 0 ? "visible" : "hidden" }}>
                  <button
                    onClick={handleEnhance}
                    disabled={enhanceMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg text-white bg-gradient-to-l from-purple-600 to-violet-500 hover:from-purple-700 hover:to-violet-600 shadow-md transition-all disabled:opacity-60 animate-magic-pulse"
                    data-testid="button-enhance"
                  >
                    {enhanceMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    שדרג לי את הטקסט
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {analysisResult && (
            <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300" dir="rtl" data-testid="analysis-results">
              <Card className="overflow-visible shadow-md border-teal-200 dark:border-teal-700/40">
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Eye className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                    <h3 className="font-bold text-base">{appMode === "reply" ? "ניתוח אינטליגנציה חברתית" : "ניתוח הטקסט שלך"}</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="mr-auto"
                      onClick={() => setAnalysisResult(null)}
                      data-testid="button-close-analysis"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="rounded-lg bg-teal-50/50 dark:bg-teal-900/20 p-4 mb-4">
                    <h4 className="text-sm font-semibold text-muted-foreground mb-1">{appMode === "reply" ? "מה באמת אומרים לך:" : "מה הטקסט שלך באמת משדר:"}</h4>
                    <p className="text-sm leading-relaxed" data-testid="text-subtext-analysis">{analysisResult.subtext_analysis}</p>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3">מד ויברציות:</h4>
                    <div className="space-y-3" data-testid="vibe-scores">
                      {[
                        { label: "אגרסיביות", key: "aggression" as const, color: "bg-red-500", highColor: "bg-red-500", lowColor: "bg-green-500" },
                        { label: "חמימות", key: "warmth" as const, color: "bg-amber-500", highColor: "bg-amber-500", lowColor: "bg-amber-500" },
                        { label: "מקצועיות", key: "professionalism" as const, color: "bg-blue-500", highColor: "bg-blue-500", lowColor: "bg-blue-500" },
                      ].map((vibe) => {
                        const score = analysisResult.vibe_scores[vibe.key];
                        const barColor = vibe.key === "aggression" ? (score > 7 ? vibe.highColor : vibe.lowColor) : vibe.color;
                        return (
                          <div key={vibe.key}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">{vibe.label}</span>
                              <span className="text-sm font-bold" data-testid={`text-vibe-${vibe.key}`}>{score}/10</span>
                            </div>
                            <div className="h-2 rounded-full bg-muted overflow-hidden">
                              <div
                                className={`h-full rounded-full ${barColor} transition-all duration-700 ease-out`}
                                style={{ width: `${(score / 10) * 100}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3">{appMode === "reply" ? "אפשרויות תגובה:" : "גרסאות משופרות:"}</h4>
                    <div className="space-y-3" data-testid="reply-options">
                      {analysisResult.reply_options.map((option, idx) => (
                        <div key={idx} className="rounded-lg border p-4 hover-elevate cursor-pointer transition-all" onClick={() => handleUseReplyOption(option.text)} data-testid={`reply-option-${idx}`}>
                          <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                            <span className="font-semibold text-sm">{option.label}</span>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleCopyReply(option.text, idx); }} data-testid={`button-copy-reply-${idx}`}>
                                {copiedReplyIdx === idx ? <Check className="h-4 w-4 ml-1" /> : <Copy className="h-4 w-4 ml-1" />}
                                {copiedReplyIdx === idx ? "הועתק" : "העתק"}
                              </Button>
                              <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); handleUseReplyOption(option.text); }} data-testid={`button-use-reply-${idx}`}>
                                {appMode === "reply" ? "השתמש בתגובה" : "השתמש בגרסה"}
                              </Button>
                            </div>
                          </div>
                          <p className="text-sm leading-relaxed mb-2">{option.text}</p>
                          <div className="flex items-start gap-1.5 mt-2 pt-2 border-t border-dashed">
                            <SearchCheck className="h-3.5 w-3.5 mt-0.5 text-teal-600 dark:text-teal-400 shrink-0" />
                            <p className="text-xs text-muted-foreground">{option.why_use_this}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </section>

        <section className="mb-6">
          <h2 className="mb-3 text-center text-sm font-bold text-muted-foreground tracking-wide">
            קהל יעד
          </h2>
          <div className="flex justify-center" data-testid="control-audience">
            <div className="inline-flex rounded-xl bg-blue-50 dark:bg-slate-800/90 p-1 gap-0">
              {audienceOptions.map((opt) => {
                const AudIcon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedAudience(selectedAudience === opt.value ? null : opt.value)}
                    className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                      selectedAudience === opt.value
                        ? "bg-blue-600 text-white shadow-md"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                    data-testid={`button-audience-${opt.value}`}
                  >
                    <AudIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{opt.label}</span>
                    <span className="sm:hidden">{opt.label.split("/")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="mb-3 text-center text-sm font-bold text-muted-foreground tracking-wide">
            אני כותב בתור:
          </h2>
          <div className="flex justify-center" data-testid="control-persona">
            <Select
              value={selectedPersona}
              onValueChange={(v) => setSelectedPersona(v as PersonaOption)}
              dir="rtl"
            >
              <SelectTrigger
                className="w-full max-w-xs"
                data-testid="select-persona-trigger"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {personaOptions.map((opt) => {
                  const PIcon = opt.icon;
                  return (
                    <SelectItem key={opt.value} value={opt.value} data-testid={`select-persona-${opt.value}`}>
                      <span className="flex items-center gap-2">
                        <PIcon className="h-4 w-4" />
                        {opt.label}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="mb-3 text-center text-sm font-bold text-muted-foreground tracking-wide">
            אורך התוצאה
          </h2>
          <div className="flex justify-center" data-testid="control-length">
            <div className="inline-flex rounded-xl bg-blue-50 dark:bg-slate-800/90 p-1 gap-0">
              {lengthOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedLength(opt.value)}
                  className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all ${
                    selectedLength === opt.value
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                  data-testid={`button-length-${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="mb-3 text-center text-sm font-bold text-muted-foreground tracking-wide">
            פנייה (ממי למי):
          </h2>
          <div className="flex justify-center" data-testid="control-gender">
            <Select
              value={selectedGender}
              onValueChange={(v) => setSelectedGender(v as GenderOption)}
              dir="rtl"
            >
              <SelectTrigger
                className="w-full max-w-xs"
                data-testid="select-gender-trigger"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {genderOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} data-testid={`select-gender-${opt.value}`}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </section>

        <section className="mb-6" data-testid="section-writing-styles">
          <h2 className="mb-3 text-center text-sm font-bold text-muted-foreground tracking-wide">
            סגנונות כתיבה (אופציונלי)
          </h2>
          <div className="flex flex-wrap justify-center gap-2 mb-3" dir="rtl" data-testid="style-chips-home">
            {writingStyles.map((style) => {
              const isSelected = selectedWritingStyles.includes(style.id);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedWritingStyles(selectedWritingStyles.filter((s) => s !== style.id));
                    } else {
                      setSelectedWritingStyles([...selectedWritingStyles, style.id]);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-blue-200 dark:bg-blue-800/70 border-blue-500 dark:border-blue-400 text-blue-900 dark:text-blue-100 shadow-sm ring-1 ring-offset-1 ring-offset-background ring-blue-500"
                      : "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-700/50 text-blue-700 dark:text-blue-300"
                  }`}
                  data-testid={`style-chip-home-${style.id}`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
          <div className="max-w-sm mx-auto">
            <input
              type="text"
              value={customWritingStyle}
              onChange={(e) => setCustomWritingStyle(e.target.value)}
              placeholder="סגנון מותאם אישית (אופציונלי)..."
              dir="rtl"
              className="w-full px-3 py-2 text-sm rounded-md border border-border bg-background text-right focus:outline-none focus:ring-2 focus:ring-ring"
              data-testid="input-custom-style-home"
            />
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-5 text-center text-sm font-bold text-muted-foreground tracking-wide">
            {appMode === "reply" ? "בחרו טון לתשובה" : "בחרו טון"}
          </h2>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ToneTab)} dir="rtl">
            <TabsList className="flex w-full justify-center mb-6" data-testid="tabs-categories">
              {tabOrder.map((tab) => (
                <TabsTrigger key={tab} value={tab} data-testid={`tab-${tab}`}>
                  {tabLabels[tab]}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabOrder.map((tab) => (
              <TabsContent key={tab} value={tab}>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {tonesForTab(tab).map((tone, index) => {
                    const Icon = iconMap[tone.icon];
                    const isSelected = selectedTone === tone.id;
                    const isLoading = rewriteMutation.isPending && selectedTone === tone.id;
                    const color = getMosaicColor(tab, index);
                    const colors = mosaicStyles[color];

                    return (
                      <div
                        key={tone.id}
                        className={`cursor-pointer rounded-2xl border-2 p-4 flex flex-col items-center gap-2.5 text-center transition-all ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-lg ring-2 ring-blue-400/30 scale-[1.02]"
                            : `${colors.bg} ${colors.border} ${colors.darkBg} ${colors.darkBorder} hover:shadow-md hover:scale-[1.01]`
                        } ${isAnyLoading && !isSelected ? "opacity-50 pointer-events-none" : ""}`}
                        onClick={() => handleToneClick(tone)}
                        data-testid={`button-tone-${tone.id}`}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleToneClick(tone);
                          }
                        }}
                      >
                        {isLoading ? (
                          <Loader2 className="h-6 w-6 animate-spin" />
                        ) : (
                          Icon && (
                            <Icon
                              className={`h-6 w-6 ${
                                isSelected ? "text-white" : `${colors.text} ${colors.darkText}`
                              }`}
                            />
                          )
                        )}
                        <span className={`text-sm font-semibold leading-tight ${
                          isSelected ? "text-white" : `${colors.text} ${colors.darkText}`
                        }`}>{tone.hebrewLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </section>

        <footer className="py-8 text-center">
          <p className="text-xs text-muted-foreground/60">
            מופעל באמצעות Claude AI by Anthropic
          </p>
        </footer>
      </main>
      )}

      <button
        onClick={() => setShowInstallModal(true)}
        className={`fixed bottom-6 left-6 z-40 flex items-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] ${
          showFloatingInstall ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0 pointer-events-none"
        }`}
        data-testid="button-install-floating"
      >
        <Download className="h-5 w-5" />
        <span className="hidden sm:inline">הורדת אפליקציה</span>
      </button>

      {showPanicModal && (
        <>
          <div
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm"
            onClick={() => { if (!panicMutation.isPending) setShowPanicModal(false); }}
            data-testid="overlay-panic-modal"
          />
          <div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[90] w-[480px] max-w-[94vw] max-h-[85vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6"
            dir="rtl"
            data-testid="modal-panic"
          >
            <div className="flex items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2">
                <Siren className="h-5 w-5 text-red-500" />
                <h3 className="text-lg font-bold text-foreground">לחצן מצוקה</h3>
              </div>
              <button
                onClick={() => { if (!panicMutation.isPending) setShowPanicModal(false); }}
                className="p-1 rounded-md text-muted-foreground hover-elevate active-elevate-2"
                data-testid="button-close-panic-modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">בחרו תרחיש וקבלו הודעה מוכנה לשליחה בשנייה:</p>
            {panicMutation.isPending && (
              <div className="flex items-center justify-center gap-2 py-4 mb-3">
                <Loader2 className="h-5 w-5 animate-spin text-red-500" />
                <span className="text-sm text-muted-foreground">יוצר הודעה מהירה...</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "late-meeting", label: "איחור לפגישה", icon: Clock },
                { id: "last-minute-cancel", label: "ביטול ברגע האחרון", icon: XCircle },
                { id: "response-criticism", label: "תגובה לביקורת", icon: MessageSquare },
                { id: "rude-message", label: "תגובה להודעה גסה", icon: HandMetal },
                { id: "family-emergency", label: "חירום משפחתי", icon: HeartCrack },
                { id: "technical-issues", label: "תקלה טכנית", icon: Wifi },
                { id: "reject-date", label: "סירוב לדייט בנימוס", icon: Heart },
                { id: "deadline-extension", label: "בקשת הארכת מועד", icon: CalendarX },
                { id: "decline-invitation", label: "סירוב להזמנה", icon: XCircle },
                { id: "ask-raise", label: "בקשת העלאת שכר", icon: TrendingUp },
                { id: "apologize-mistake", label: "התנצלות על טעות", icon: MessageSquareDashed },
                { id: "complain-service", label: "תלונה על שירות", icon: AlertTriangle },
                { id: "sick-day", label: "הודעת יום מחלה", icon: ThermometerSun },
                { id: "quit-group", label: "יציאה מקבוצה", icon: LogOut },
                { id: "follow-up", label: "תזכורת עדינה", icon: BellRing },
                { id: "boundary-setting", label: "הצבת גבול", icon: ShieldCheck },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setPanicOutput("");
                    setEnglishOutput("");
                    setActivePanicScenario(item.id);
                    panicMutation.mutate({ scenario: item.id });
                  }}
                  disabled={panicMutation.isPending}
                  className={`flex items-center gap-2 p-3 rounded-md text-sm font-medium text-right border transition-all
                    ${activePanicScenario === item.id && panicMutation.isPending
                      ? "border-red-400 dark:border-red-500 bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200"
                      : "border-border text-foreground hover-elevate active-elevate-2"
                    }
                    disabled:opacity-50`}
                  data-testid={`button-panic-${item.id}`}
                >
                  {panicMutation.isPending && activePanicScenario === item.id ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-red-500" />
                  ) : (
                    <item.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className="leading-tight">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {showInstallModal && (
        <>
          <div
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm"
            onClick={() => setShowInstallModal(false)}
            data-testid="overlay-install-modal"
          />
          <div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[90] w-[380px] max-w-[92vw] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6"
            dir="rtl"
            data-testid="modal-install"
          >
            <div className="flex items-center justify-between gap-2 mb-5">
              <h3 className="text-lg font-bold text-foreground">
                התקינו את האפליקציה
              </h3>
              <button
                onClick={() => setShowInstallModal(false)}
                className="p-1 rounded-md text-muted-foreground transition-colors hover-elevate active-elevate-2"
                data-testid="button-close-install-modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              {deferredPrompt ? (
                <button
                  onClick={handleNativeInstall}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-indigo-600 text-white text-sm font-bold transition-colors hover-elevate active-elevate-2"
                  data-testid="button-native-install"
                >
                  <Download className="h-5 w-5" />
                  התקינו עכשיו
                </button>
              ) : (
                <>
                  <button
                    onClick={handleShareForInstall}
                    className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-right transition-colors hover-elevate active-elevate-2"
                    data-testid="button-install-iphone"
                  >
                    <div className="shrink-0 w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
                      <Smartphone className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground">iPhone / iPad</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        לחצו כאן לשיתוף ← בחרו &lrm;"הוספה למסך הבית"
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={handleShareForInstall}
                    className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-right transition-colors hover-elevate active-elevate-2"
                    data-testid="button-install-android"
                  >
                    <div className="shrink-0 w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center">
                      <Smartphone className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground">Android</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        לחצו כאן לשיתוף ← בחרו &lrm;"התקן אפליקציה"
                      </p>
                    </div>
                  </button>
                </>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-600">
                <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Link className="h-3.5 w-3.5" />
                  או העתיקו את הקישור:
                </p>
                <div className="flex items-center gap-2">
                  <div
                    className="flex-1 min-w-0 bg-slate-100 dark:bg-slate-700 rounded-lg px-3 py-2 text-xs text-foreground font-mono truncate select-all"
                    dir="ltr"
                    data-testid="text-app-url"
                  >
                    {appUrl}
                  </div>
                  <button
                    onClick={handleCopyUrl}
                    className="shrink-0 p-2 rounded-lg bg-indigo-600 text-white transition-colors hover-elevate active-elevate-2"
                    data-testid="button-copy-url"
                  >
                    {urlCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
