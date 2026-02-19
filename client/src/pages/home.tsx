import { useState, useRef, useEffect, useCallback, type CSSProperties } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { tones, mosaicStyles, getMosaicColor, tabLabels, type Tone, type ToneTab } from "@/lib/tones";
import { addToGlobalHistory } from "@/lib/history";
import { getProfile, type ContextProfile, type ContextFields, FIELD_LABELS, buildContextPrompt } from "@/lib/context-vault";

import OutputActions from "@/components/output-actions";
import DesignLabModal from "@/components/design-lab-modal";
import PreflightModal from "@/components/preflight-modal";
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
  ArrowRight, RotateCw, Paintbrush,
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
  const [selectedTones, setSelectedTones] = useState<string[]>([]);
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
  const [nikkudOutput, setNikkudOutput] = useState("");
  const [summaryOutput, setSummaryOutput] = useState("");
  const [customWritingStyle, setCustomWritingStyle] = useState("");
  const [showDesignLab, setShowDesignLab] = useState(false);
  const [showPreflightModal, setShowPreflightModal] = useState(false);
  const [viewMode, setViewMode] = useState<"input" | "result">("input");
  const [resultFadeIn, setResultFadeIn] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeVaultProfile, setActiveVaultProfile] = useState<ContextProfile | null>(null);
  const [vaultSessionFields, setVaultSessionFields] = useState<ContextFields | null>(null);
  const [vaultCurrentUpdate, setVaultCurrentUpdate] = useState("");
  const [showVaultDetails, setShowVaultDetails] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const vaultProfileId = params.get("vaultProfile");
    if (vaultProfileId) {
      const profile = getProfile(vaultProfileId);
      if (profile) {
        setActiveVaultProfile(profile);
        setVaultSessionFields({ ...profile.fields });
        setVaultCurrentUpdate("");
        setShowVaultDetails(false);
      }
      window.history.replaceState({}, "", "/");
    }
  }, []);

  const preVoiceTextRef = useRef("");
  const voiceBufferRef = useRef("");

  const toggleVoiceDictation = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ title: "הדפדפן לא תומך בהקלטת קול", description: "נסו להשתמש בדפדפן Chrome", variant: "destructive" });
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    preVoiceTextRef.current = inputText;
    voiceBufferRef.current = "";

    const recognition = new SpeechRecognition();
    recognition.lang = "he-IL";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let finalPart = "";
      let interimPart = "";
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalPart += event.results[i][0].transcript + " ";
        } else {
          interimPart += event.results[i][0].transcript;
        }
      }
      voiceBufferRef.current = (finalPart + interimPart).trim();
      const base = preVoiceTextRef.current;
      const separator = base && !base.endsWith(" ") && voiceBufferRef.current ? " " : "";
      setInputText(base + separator + voiceBufferRef.current);
    };

    recognition.onerror = (event: any) => {
      if (event.error !== "aborted") {
        toast({ title: "שגיאה בהקלטה", description: event.error === "not-allowed" ? "לא ניתנה הרשאה למיקרופון" : "נסו שוב", variant: "destructive" });
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isListening, toast, inputText]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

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
    setSelectedTones([]);
    setTimeout(() => {
      textareaRef.current?.focus();
      textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  const rewriteMutation = useMutation({
    mutationFn: async ({ text, toneIds, length, audience, mode, persona, gender, intent, style_examples, customStyle, deepContext }: { text: string; toneIds: string[]; length: LengthOption; audience: AudienceOption | null; mode: AppMode; persona: PersonaOption; gender: GenderOption; intent?: string; style_examples?: string[]; customStyle?: string; deepContext?: string }) => {
      const res = await apiRequest("POST", "/api/rewrite", { text, toneIds, length, audience, mode, persona, gender, intent, style_examples, customStyle, deepContext });
      return res.json();
    },
    onSuccess: (data: { rewrittenText: string }) => {
      setOutputText(data.rewrittenText);
      setEnglishOutput("");
      setNikkudOutput("");
      setSummaryOutput("");
      const toneLabels = selectedTones.map(id => tones.find(t => t.id === id)?.hebrewLabel).filter(Boolean).join(" + ");
      addToHistory(data.rewrittenText, toneLabels || "");
      addToGlobalHistory(data.rewrittenText, "rewrite", toneLabels || "שכתוב");
      setResultFadeIn(false);
      setViewMode("result");
      window.scrollTo({ top: 0 });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setResultFadeIn(true));
      });
    },
    onError: (error: Error) => {
      const msg = error.message || "";
      const friendlyMsg = msg.includes("נא להזין טקסט")
        ? "אופס, נראה ששכחת לכתוב מה ברצונך לשכתב או לעדכן"
        : msg || "אירעה שגיאה בעיבוד הטקסט";
      toast({
        title: "שגיאה",
        description: friendlyMsg,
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
        toneIds: selectedTones,
        persona: selectedPersona,
        gender: selectedGender,
      });
      return res.json();
    },
    onSuccess: (data: { refinedText: string }) => {
      setOutputText(data.refinedText);
      setRefinementText("");
      setShowCustomDetails(false);
      const toneLabels = selectedTones.map(id => tones.find(t => t.id === id)?.hebrewLabel).filter(Boolean).join(" + ");
      addToHistory(data.refinedText, toneLabels || "");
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
    const toneLabels = selectedTones.map(id => tones.find(t => t.id === id)?.hebrewLabel).filter(Boolean).join(" + ");
    addToHistory(text, toneLabels || "ניתוח חברתי");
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

  const handleToneToggle = (tone: Tone) => {
    setSelectedTones((prev) =>
      prev.includes(tone.id)
        ? prev.filter((id) => id !== tone.id)
        : [...prev, tone.id]
    );
  };

  const handleConfirm = () => {
    if (!inputText.trim() && !activeVaultProfile) {
      toast({
        title: "שימו לב",
        description: "אנא הכניסו טקסט לפני השליחה",
      });
      return;
    }
    if (selectedTones.length === 0) {
      toast({
        title: "שימו לב",
        description: "אנא בחרו לפחות טון אחד",
      });
      return;
    }
    setShowPreflightModal(true);
  };

  const handlePreflightStart = (settings: { audience: typeof selectedAudience; length: typeof selectedLength; gender: typeof selectedGender }) => {
    const mainText = inputText.trim();
    const deepContext = activeVaultProfile && vaultSessionFields
      ? buildContextPrompt(vaultSessionFields, vaultCurrentUpdate.trim())
      : undefined;
    const currentUpdate = vaultCurrentUpdate.trim();

    const hasMainText = mainText.length > 0;
    const hasDeepContext = !!deepContext && deepContext.trim().length > 0;
    const hasCurrentUpdate = currentUpdate.length > 0;

    if (!hasMainText && !hasDeepContext && !hasCurrentUpdate) {
      toast({
        title: "שימו לב",
        description: "אופס, נראה ששכחת לכתוב מה ברצונך לשכתב או לעדכן",
      });
      return;
    }

    let combinedText: string;
    if (hasMainText) {
      combinedText = mainText;
    } else if (hasCurrentUpdate && hasDeepContext) {
      combinedText = `${currentUpdate}\n\n---\nהקשר רקע:\n${deepContext}`;
    } else if (hasCurrentUpdate) {
      combinedText = currentUpdate;
    } else {
      combinedText = deepContext!;
    }

    setSelectedAudience(settings.audience);
    setSelectedLength(settings.length);
    setSelectedGender(settings.gender);
    setShowPreflightModal(false);
    rewriteMutation.mutate({ text: combinedText, toneIds: selectedTones, length: settings.length, audience: settings.audience, mode: appMode, persona: selectedPersona, gender: settings.gender, intent: appMode === "reply" ? replyIntent : undefined, style_examples: styleExamples.length > 0 ? styleExamples : undefined, customStyle: customWritingStyle.trim() || undefined, deepContext });
    analyzeMutation.mutate({ text: combinedText, intent: appMode === "reply" ? (replyIntent || undefined) : undefined, style_examples: styleExamples.length > 0 ? styleExamples : undefined, mode: appMode });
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
    setSelectedTones([]);
    setAnalysisResult(null);
    setEnglishOutput("");
    setNikkudOutput("");
    setSummaryOutput("");
    setViewMode("input");
    setResultFadeIn(false);
    window.scrollTo({ top: 0 });
  };

  const handleClear = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    setInputText("");
    setOutputText("");
    setSelectedTones([]);
    setAnalysisResult(null);
  };

  const handleReuse = (text: string) => {
    setInputText(text);
    setOutputText("");
    setSelectedTones([]);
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
                {selectedTones.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap" data-testid="result-tone-label">
                    {selectedTones.map((toneId, toneIdx) => {
                      const tone = tones.find((t) => t.id === toneId);
                      if (!tone) return null;
                      const Icon = iconMap[tone.icon];
                      const tabTones = tonesForTab(tone.tab);
                      const idx = tabTones.indexOf(tone);
                      const color = getMosaicColor(tone.tab, idx);
                      const cs = mosaicStyles[color];
                      return (
                        <span key={tone.id} className="flex items-center gap-1">
                          {toneIdx > 0 && <span className="text-muted-foreground text-xs mx-0.5">+</span>}
                          {Icon && <Icon className={`h-4 w-4 ${cs.text} ${cs.darkText}`} />}
                          <span className={`text-sm font-bold ${cs.text} ${cs.darkText}`}>
                            {tone.hebrewLabel}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleConfirm()}
                    disabled={rewriteMutation.isPending || selectedTones.length === 0}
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
                onNikkudResult={(t) => setNikkudOutput(t)}
                onSummaryResult={(t) => setSummaryOutput(t)}
                toneId={selectedTones[0]}
                testIdSuffix="-result"
              />
              {nikkudOutput && (
                <div className="mt-4 p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-md border border-[#0A5C99]/20" dir="rtl">
                  <p className="text-xs font-semibold text-[#0A5C99] dark:text-blue-400 mb-1">טקסט מנוקד:</p>
                  <p className="text-sm leading-loose whitespace-pre-wrap" data-testid="text-result-nikkud">{nikkudOutput}</p>
                </div>
              )}
              {summaryOutput && (
                <div className="mt-4 p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-md border border-[#0A5C99]/20" dir="rtl">
                  <p className="text-xs font-semibold text-[#0A5C99] dark:text-blue-400 mb-1">סיכום נושא:</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-result-summary">{summaryOutput}</p>
                </div>
              )}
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

          <div className="flex justify-center mb-6">
            <Button
              onClick={() => setShowDesignLab(true)}
              className="bg-[#0A5C99] text-white border-[#0A5C99]"
              data-testid="button-design-lab"
            >
              <Paintbrush className="h-4 w-4 ml-2" />
              עיצוב המכתב
            </Button>
          </div>

          {analysisResult && analysisResult.reply_options && analysisResult.reply_options.length > 0 && (
            <Card className="overflow-visible mb-5" data-testid="result-recommended-versions">
              <div className="p-5">
                <h3 className="font-bold text-sm text-foreground mb-3" dir="rtl">
                  {appMode === "reply" ? "אפשרויות תגובה מומלצות:" : "גרסאות מומלצות:"}
                </h3>
                <div className="space-y-3" dir="rtl" data-testid="result-reply-options">
                  {analysisResult.reply_options.map((option, idx) => (
                    <div key={idx} className="rounded-md border p-4 hover-elevate cursor-pointer transition-all" onClick={() => { setOutputText(option.text); }} data-testid={`result-reply-option-${idx}`}>
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                        <span className="font-semibold text-sm">{option.label}</span>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleCopyReply(option.text, idx); }} data-testid={`button-result-copy-reply-${idx}`}>
                            {copiedReplyIdx === idx ? <Check className="h-4 w-4 ml-1" /> : <Copy className="h-4 w-4 ml-1" />}
                            {copiedReplyIdx === idx ? "הועתק" : "העתק"}
                          </Button>
                          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setOutputText(option.text); }} data-testid={`button-result-use-reply-${idx}`}>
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
            </Card>
          )}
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
                onNikkudResult={(t) => setNikkudOutput(t)}
                onSummaryResult={(t) => setSummaryOutput(t)}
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

        {activeVaultProfile && vaultSessionFields && (
          <section className="mb-6" data-testid="section-active-vault">
            <Card className="overflow-visible border-[#0A5C99]/30 bg-blue-50/30 dark:bg-blue-900/10">
              <div className="p-4" dir="rtl">
                <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#0A5C99]" />
                    <span className="text-sm font-bold text-[#0A5C99] dark:text-blue-400">
                      תיבה פעילה: {activeVaultProfile.name}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setActiveVaultProfile(null);
                      setVaultSessionFields(null);
                      setVaultCurrentUpdate("");
                      setShowVaultDetails(false);
                    }}
                    data-testid="button-clear-vault"
                  >
                    <X className="h-3.5 w-3.5 ml-1" />
                    הסר תיבה
                  </Button>
                </div>

                <p className="text-[11px] text-muted-foreground mb-3">
                  הפרטים מהתיבה ישולבו אוטומטית בשכתוב. בחרו טון ולחצו אישור.
                </p>

                <button
                  onClick={() => setShowVaultDetails(!showVaultDetails)}
                  className="flex items-center gap-1 text-xs font-medium text-[#0A5C99] dark:text-blue-400 mb-2"
                  data-testid="button-toggle-vault-details"
                >
                  <ChevronDown className={`h-3 w-3 transition-transform ${showVaultDetails ? "rotate-180" : ""}`} />
                  {showVaultDetails ? "הסתר פרטי תיבה" : "הצג ועדכן פרטי תיבה"}
                </button>

                {showVaultDetails && (
                  <div className="space-y-2 border rounded-md p-3 bg-background/60 mb-3">
                    <p className="text-[10px] text-muted-foreground mb-2">
                      ניתן לערוך שדות עבור היצירה הנוכחית בלבד (לא ישנה את התיבה השמורה)
                    </p>
                    {(Object.keys(FIELD_LABELS) as (keyof ContextFields)[]).map(fieldKey => (
                      <div key={fieldKey}>
                        <label className="text-[11px] font-semibold text-muted-foreground block mb-0.5">
                          {FIELD_LABELS[fieldKey]}
                        </label>
                        <Textarea
                          value={vaultSessionFields[fieldKey]}
                          onChange={(e) => setVaultSessionFields(prev => prev ? { ...prev, [fieldKey]: e.target.value } : prev)}
                          className="resize-none text-xs min-h-[36px]"
                          rows={1}
                          data-testid={`input-vault-field-${fieldKey}`}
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
                    value={vaultCurrentUpdate}
                    onChange={(e) => setVaultCurrentUpdate(e.target.value)}
                    placeholder='לדוגמה: "היום הוא לא הגיע לפגישה", "היום קיבלתי ממנו מייל כועס"'
                    className="resize-none text-sm min-h-[60px]"
                    rows={2}
                    data-testid="input-vault-current-update"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">הוסיפו את ההקשר הספציפי של ההודעה שאתם רוצים לכתוב עכשיו</p>
                </div>
              </div>
            </Card>
          </section>
        )}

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
              <div className="relative">
                <Textarea
                  ref={textareaRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={appMode === "reply"
                    ? "לדוגמה: 'בא לך לצאת לקניות היום?'"
                    : "הכניסו את הטקסט שלכם כאן, או בחרו תבנית מהתפריט..."}
                  className={`min-h-[160px] resize-y border-0 bg-transparent text-base leading-relaxed placeholder:text-muted-foreground/60 focus-visible:ring-0 pl-12`}
                  dir="rtl"
                  data-testid="input-text"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={toggleVoiceDictation}
                  className={`absolute left-3 bottom-3 rounded-full transition-all duration-200 ${
                    isListening
                      ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30 no-default-hover-elevate"
                      : "text-[#0A5C99] dark:text-blue-400"
                  }`}
                  title={isListening ? "לחצו לעצור הקלטה" : "לחצו להקלטת קול"}
                  data-testid="button-voice-dictation"
                >
                  <Mic className="h-5 w-5" />
                </Button>
              </div>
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
                    const isSelected = selectedTones.includes(tone.id);
                    const color = getMosaicColor(tab, index);
                    const colors = mosaicStyles[color];

                    return (
                      <div
                        key={tone.id}
                        className={`relative cursor-pointer rounded-2xl p-4 flex flex-col items-center gap-2.5 text-center transition-all ${
                          isSelected
                            ? `${colors.bg} ${colors.darkBg} border-[3px] border-blue-600 dark:border-blue-400 shadow-lg ring-2 ring-blue-400/30 scale-[1.02]`
                            : `${colors.bg} ${colors.border} ${colors.darkBg} ${colors.darkBorder} border-2 hover:shadow-md hover:scale-[1.01]`
                        } ${isAnyLoading ? "opacity-50 pointer-events-none" : ""}`}
                        onClick={() => handleToneToggle(tone)}
                        data-testid={`button-tone-${tone.id}`}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleToneToggle(tone);
                          }
                        }}
                      >
                        {isSelected && (
                          <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center" data-testid={`check-tone-${tone.id}`}>
                            <Check className="h-3 w-3 text-white" />
                          </div>
                        )}
                        {Icon && (
                          <Icon
                            className={`h-6 w-6 ${colors.text} ${colors.darkText}`}
                          />
                        )}
                        <span className={`text-sm font-semibold leading-tight ${colors.text} ${colors.darkText}`}>{tone.hebrewLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
            ))}
          </Tabs>

          <div className="max-w-sm mx-auto mt-6" data-testid="section-custom-style">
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

          {selectedTones.length > 0 && (
            <div className="flex justify-center mt-6">
              <Button
                onClick={handleConfirm}
                disabled={rewriteMutation.isPending}
                size="lg"
                data-testid="button-confirm"
              >
                {rewriteMutation.isPending ? (
                  <Loader2 className="h-5 w-5 ml-2 animate-spin" />
                ) : (
                  <Check className="h-5 w-5 ml-2" />
                )}
                אישור ({selectedTones.length})
              </Button>
            </div>
          )}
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

      <DesignLabModal
        open={showDesignLab}
        onOpenChange={setShowDesignLab}
        text={outputText}
        toneLabel={selectedTones.length > 0 ? selectedTones.map(id => tones.find(t => t.id === id)?.hebrewLabel).filter(Boolean).join(" + ") : undefined}
      />

      <PreflightModal
        open={showPreflightModal}
        onOpenChange={setShowPreflightModal}
        onStart={handlePreflightStart}
        isLoading={rewriteMutation.isPending}
      />
    </div>
  );
}
