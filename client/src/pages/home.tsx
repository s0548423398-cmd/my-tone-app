import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { tones, tabLabels, type Tone, type ToneTab } from "@/lib/tones";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { TemplateSidebar } from "@/components/template-sidebar";
import {
  Shield, ShieldAlert, Briefcase, Heart, Laugh, GraduationCap, Gavel,
  Sparkles, Minimize2, Crown, Feather, Coffee, BookOpen,
  Scale, Target, Smile, Baby, Gem, Wind, Rocket,
  Copy, Check, Loader2, PenLine, type LucideIcon, HandHeart,
  Eraser, FlaskConical, Building2, Headphones, UserCheck,
  BookText, ScrollText, Music, Minus, Newspaper, Brain,
  Compass, Sunrise, SearchCheck, Megaphone, Zap, Star,
  Smartphone, Swords, Theater, Menu, Trash2, RotateCcw,
  Users, UserCog, Building, MessageSquareReply, PenTool,
} from "lucide-react";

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

function PillControl<T extends string>({
  options,
  value,
  onChange,
  allowDeselect = false,
}: {
  options: { value: T; label: string; icon?: LucideIcon }[];
  value: T | null;
  onChange: (v: T | null) => void;
  allowDeselect?: boolean;
}) {
  return (
    <div className="inline-flex rounded-full bg-slate-100 dark:bg-slate-800/60 p-1 gap-0.5">
      {options.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            onClick={() => {
              if (allowDeselect && active) {
                onChange(null);
              } else {
                onChange(opt.value);
              }
            }}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-[13px] font-medium rounded-full transition-all duration-200 ${
              active
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const [selectedLength, setSelectedLength] = useState<LengthOption>("normal");
  const [selectedAudience, setSelectedAudience] = useState<AudienceOption | null>(null);
  const [appMode, setAppMode] = useState<AppMode>("rewrite");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<ToneTab>("professional");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [showResult, setShowResult] = useState(false);
  const [resultHovered, setResultHovered] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (outputText) {
      setShowResult(false);
      const t = requestAnimationFrame(() => setShowResult(true));
      return () => cancelAnimationFrame(t);
    }
  }, [outputText]);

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
    mutationFn: async ({ text, toneId, length, audience, mode }: { text: string; toneId: string; length: LengthOption; audience: AudienceOption | null; mode: AppMode }) => {
      const res = await apiRequest("POST", "/api/rewrite", { text, toneId, length, audience, mode });
      return res.json();
    },
    onSuccess: (data: { rewrittenText: string }) => {
      setOutputText(data.rewrittenText);
      const tone = tones.find((t) => t.id === selectedTone);
      addToHistory(data.rewrittenText, tone?.hebrewLabel || "");
      setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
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

  const handleToneClick = (tone: Tone) => {
    if (!inputText.trim()) {
      toast({
        title: "שימו לב",
        description: "אנא הכניסו טקסט לפני שבוחרים טון",
      });
      return;
    }
    setSelectedTone(tone.id);
    rewriteMutation.mutate({ text: inputText, toneId: tone.id, length: selectedLength, audience: selectedAudience, mode: appMode });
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

  const handleClear = () => {
    setInputText("");
    setOutputText("");
    setSelectedTone(null);
  };

  const handleReuse = (text: string) => {
    setInputText(text);
    setOutputText("");
    setSelectedTone(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tonesForTab = (tab: ToneTab) => tones.filter((t) => t.tab === tab);

  const isAnyLoading = rewriteMutation.isPending || enhanceMutation.isPending;

  return (
    <div className="min-h-screen bg-[#f8f9fb] dark:bg-[#0f1117]">
      <TemplateSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelectTemplate={handleTemplateSelect}
      />

      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#0f1117]/80 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="mx-auto flex max-w-3xl items-center justify-center gap-4 px-6 py-3 relative">
          <div className="absolute right-6 flex items-center gap-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              data-testid="button-hamburger"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 dark:bg-white">
              <PenLine className="h-4 w-4 text-white dark:text-slate-900" />
            </div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight" data-testid="text-app-title">
              במילים אחרות
            </h1>
          </div>
          <div className="absolute left-6">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex justify-center mb-8" data-testid="control-mode">
          <PillControl
            options={[
              { value: "rewrite" as AppMode, label: "שכתוב טקסט שלי", icon: PenTool },
              { value: "reply" as AppMode, label: "מענה להודעה", icon: MessageSquareReply },
            ]}
            value={appMode}
            onChange={(v) => v && setAppMode(v)}
          />
        </div>

        <p className="mb-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {appMode === "reply"
            ? "הדביקו את ההודעה שקיבלתם, בחרו טון - וקבלו תשובה מושלמת"
            : "כתבו את הטקסט שלכם, בחרו טון ואורך - וקבלו אותו במילים אחרות"}
        </p>

        <section className="mb-10">
          <div className={`rounded-xl bg-white dark:bg-slate-900/60 border transition-all duration-200 ${
            appMode === "reply"
              ? "border-purple-300/60 dark:border-purple-500/30 shadow-[0_0_0_3px_rgba(168,85,247,0.08)]"
              : "border-slate-200 dark:border-slate-800 focus-within:border-indigo-400 dark:focus-within:border-indigo-500/50 focus-within:shadow-[0_0_0_3px_rgba(99,102,241,0.08)]"
          }`}>
            <div className="px-5 pt-4 pb-1">
              <label className="block text-xs font-medium text-slate-400 dark:text-slate-500 mb-2 tracking-wide" dir="rtl" data-testid="text-input-label">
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
                className="min-h-[140px] resize-y border-0 bg-transparent text-[15px] leading-relaxed placeholder:text-slate-300 dark:placeholder:text-slate-600 focus-visible:ring-0 font-light"
                dir="rtl"
                data-testid="input-text"
              />
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap px-5 py-3 border-t border-slate-100 dark:border-slate-800/60">
              <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums" data-testid="text-char-count">
                {inputText.length > 0 ? `${inputText.length} תווים` : ""}
              </span>
              <div className="flex items-center gap-1.5">
                <div style={{ visibility: inputText.length > 0 ? "visible" : "hidden" }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                    data-testid="button-clear"
                  >
                    <Eraser className="h-3.5 w-3.5 ml-1" />
                    נקה
                  </Button>
                </div>
                <div style={{ visibility: inputText.length > 0 ? "visible" : "hidden" }}>
                  <button
                    onClick={handleEnhance}
                    disabled={enhanceMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full text-white bg-gradient-to-l from-violet-600 to-purple-500 hover:from-violet-700 hover:to-purple-600 shadow-sm transition-all disabled:opacity-50"
                    data-testid="button-enhance"
                  >
                    {enhanceMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    שדרג טקסט
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-10 space-y-5">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                קהל יעד
              </span>
              <div data-testid="control-audience">
                <PillControl
                  options={audienceOptions.map(o => ({ value: o.value, label: o.label, icon: o.icon }))}
                  value={selectedAudience}
                  onChange={(v) => setSelectedAudience(v)}
                  allowDeselect
                />
              </div>
            </div>
            <div className="hidden sm:block w-px h-8 bg-slate-200 dark:bg-slate-700" />
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                אורך
              </span>
              <div data-testid="control-length">
                <PillControl
                  options={lengthOptions}
                  value={selectedLength}
                  onChange={(v) => v && setSelectedLength(v)}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-5 text-center text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest">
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
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                  {tonesForTab(tab).map((tone) => {
                    const Icon = iconMap[tone.icon];
                    const isSelected = selectedTone === tone.id;
                    const isLoading = rewriteMutation.isPending && selectedTone === tone.id;

                    return (
                      <button
                        key={tone.id}
                        className={`group relative rounded-xl border p-3.5 flex flex-col items-center gap-2 text-center transition-all duration-200 ${
                          isSelected
                            ? "bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-600 shadow-lg shadow-slate-900/10 dark:shadow-indigo-600/20"
                            : "bg-white dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-700/50 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:shadow-md hover:shadow-indigo-500/5"
                        } ${isAnyLoading && !isSelected ? "opacity-40 pointer-events-none" : ""}`}
                        onClick={() => handleToneClick(tone)}
                        data-testid={`button-tone-${tone.id}`}
                      >
                        {isLoading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          Icon && (
                            <Icon
                              className={`h-5 w-5 transition-colors ${
                                isSelected
                                  ? "text-white/90"
                                  : "text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400"
                              }`}
                            />
                          )
                        )}
                        <span className={`text-[13px] font-medium leading-tight ${
                          isSelected
                            ? "text-white"
                            : "text-slate-700 dark:text-slate-300"
                        }`}>{tone.hebrewLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </section>

        {(outputText || rewriteMutation.isPending) && (
          <section ref={outputRef} className="mb-10">
            <div
              className={`rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 transition-all duration-500 ${
                showResult && !rewriteMutation.isPending ? "opacity-100 translate-y-0" : rewriteMutation.isPending ? "opacity-100" : "opacity-0 translate-y-2"
              }`}
              onMouseEnter={() => setResultHovered(true)}
              onMouseLeave={() => setResultHovered(false)}
            >
              {rewriteMutation.isPending ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16" data-testid="status-loading">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                  <p className="text-sm text-slate-400 dark:text-slate-500">
                    {appMode === "reply" ? "יוצר תשובה מושלמת..." : "משכתב את הטקסט..."}
                  </p>
                </div>
              ) : (
                <div className="p-6 relative">
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
                    {selectedTone && (
                      <div className="flex items-center gap-2" data-testid="text-selected-tone">
                        {(() => {
                          const tone = tones.find((t) => t.id === selectedTone);
                          if (!tone) return null;
                          const Icon = iconMap[tone.icon];
                          return (
                            <>
                              {Icon && <Icon className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />}
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                {tone.hebrewLabel}
                              </span>
                            </>
                          );
                        })()}
                      </div>
                    )}
                    <div
                      className="transition-opacity duration-200"
                      style={{ opacity: resultHovered || copied ? 1 : 0 }}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy()}
                        data-testid="button-copy"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 ml-1" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 ml-1" />
                        )}
                        {copied ? "הועתק!" : "העתק"}
                      </Button>
                    </div>
                  </div>
                  <p
                    className="whitespace-pre-wrap text-[15px] leading-[1.9] text-slate-700 dark:text-slate-300 font-light"
                    dir="rtl"
                    data-testid="text-output"
                  >
                    {outputText}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {history.length > 0 && (
          <section className="mb-10" data-testid="section-history">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                היסטוריה אחרונה
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearHistory}
                className="text-slate-400 dark:text-slate-500"
                data-testid="button-clear-history"
              >
                <Trash2 className="h-3 w-3 ml-1" />
                נקה
              </Button>
            </div>
            <div className="space-y-1.5">
              {history.map((entry) => (
                <div
                  key={entry.id}
                  className="group flex items-center gap-3 px-4 py-3 rounded-lg bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/40 transition-colors"
                  data-testid={`history-entry-${entry.id}`}
                >
                  <div className="flex-1 min-w-0" dir="rtl">
                    <p className="text-sm text-slate-700 dark:text-slate-300 truncate font-light">
                      {entry.text.slice(0, 80)}{entry.text.length > 80 ? "..." : ""}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                      {entry.toneLabel && `${entry.toneLabel} · `}
                      {new Date(entry.timestamp).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopy(entry.text)}
                      className="text-slate-400"
                      data-testid={`button-history-copy-${entry.id}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleReuse(entry.text)}
                      className="text-slate-400"
                      data-testid={`button-history-reuse-${entry.id}`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="py-8 text-center">
          <p className="text-xs text-slate-300 dark:text-slate-600">
            מופעל באמצעות Claude AI by Anthropic
          </p>
        </footer>
      </main>
    </div>
  );
}
