import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { tones, colorStyles, tabLabels, type Tone, type ToneTab } from "@/lib/tones";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Shield, ShieldAlert, Briefcase, Heart, Laugh, GraduationCap, Gavel,
  Sparkles, Minimize2, Crown, Feather, Coffee, BookOpen,
  Scale, Target, Smile, Baby, Gem, Wind, Rocket,
  Copy, Check, Loader2, PenLine, type LucideIcon, HandHeart,
  Eraser, FlaskConical, Building2, Headphones, UserCheck,
  BookText, ScrollText, Music, Minus, Newspaper, Brain,
  Compass, Sunrise, SearchCheck, Megaphone, Zap, Star,
  Smartphone, Swords, Theater,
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

const lengthOptions: { value: LengthOption; label: string }[] = [
  { value: "short", label: "קצר" },
  { value: "normal", label: "רגיל" },
  { value: "detailed", label: "מפורט" },
];

const tabOrder: ToneTab[] = ["professional", "creative", "personal", "social"];

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const [selectedLength, setSelectedLength] = useState<LengthOption>("normal");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<ToneTab>("professional");
  const outputRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const rewriteMutation = useMutation({
    mutationFn: async ({ text, toneId, length }: { text: string; toneId: string; length: LengthOption }) => {
      const res = await apiRequest("POST", "/api/rewrite", { text, toneId, length });
      return res.json();
    },
    onSuccess: (data: { rewrittenText: string }) => {
      setOutputText(data.rewrittenText);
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

  const handleToneClick = (tone: Tone) => {
    if (!inputText.trim()) {
      toast({
        title: "שימו לב",
        description: "אנא הכניסו טקסט לפני שבוחרים טון",
      });
      return;
    }
    setSelectedTone(tone.id);
    rewriteMutation.mutate({ text: inputText, toneId: tone.id, length: selectedLength });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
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

  const tonesForTab = (tab: ToneTab) => tones.filter((t) => t.tab === tab);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
              <PenLine className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight" data-testid="text-app-title">
                במילים אחרות
              </h1>
              <p className="text-xs leading-tight text-muted-foreground">In Other Words</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <section className="mb-10">
          <p className="mb-5 text-center text-muted-foreground">
            כתבו את הטקסט שלכם, בחרו טון ואורך - וקבלו אותו במילים אחרות
          </p>

          <Card className="overflow-visible shadow-md">
            <div className="p-5">
              <Textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="הכניסו את הטקסט שלכם כאן..."
                className="min-h-[160px] resize-y border-0 bg-transparent text-base leading-relaxed placeholder:text-muted-foreground/60 focus-visible:ring-0"
                dir="rtl"
                data-testid="input-text"
              />
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap border-t px-5 py-3">
              <span className="text-xs text-muted-foreground" data-testid="text-char-count">
                {inputText.length > 0 ? `${inputText.length} תווים` : ""}
              </span>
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
            </div>
          </Card>
        </section>

        <section className="mb-6">
          <h2 className="mb-3 text-center text-sm font-bold text-muted-foreground tracking-wide">
            אורך התוצאה
          </h2>
          <div className="flex justify-center" data-testid="control-length">
            <div className="inline-flex rounded-md border bg-card p-1 gap-1">
              {lengthOptions.map((opt) => (
                <Button
                  key={opt.value}
                  variant={selectedLength === opt.value ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSelectedLength(opt.value)}
                  data-testid={`button-length-${opt.value}`}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="mb-5 text-center text-sm font-bold text-muted-foreground tracking-wide">
            בחרו טון
          </h2>

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ToneTab)} dir="rtl">
            <TabsList className="grid w-full grid-cols-4 mb-5" data-testid="tabs-categories">
              {tabOrder.map((tab) => (
                <TabsTrigger key={tab} value={tab} data-testid={`tab-${tab}`}>
                  {tabLabels[tab]}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabOrder.map((tab) => (
              <TabsContent key={tab} value={tab}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {tonesForTab(tab).map((tone) => {
                    const Icon = iconMap[tone.icon];
                    const isSelected = selectedTone === tone.id;
                    const isLoading = rewriteMutation.isPending && selectedTone === tone.id;
                    const colors = colorStyles[tone.colorCategory];

                    return (
                      <Card
                        key={tone.id}
                        className={`cursor-pointer !rounded-2xl p-3 flex flex-col items-center gap-2 text-center hover-elevate ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary shadow-lg ring-2 ring-primary/30"
                            : `${colors.bg} ${colors.border} ${colors.darkBg} ${colors.darkBorder}`
                        } ${rewriteMutation.isPending && !isSelected ? "opacity-50 pointer-events-none" : ""}`}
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
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          Icon && (
                            <Icon
                              className={`h-5 w-5 ${
                                isSelected ? "text-primary-foreground" : `${colors.text} ${colors.darkText}`
                              }`}
                            />
                          )
                        )}
                        <span className={`text-xs font-semibold leading-tight ${
                          isSelected ? "" : `${colors.text} ${colors.darkText}`
                        }`}>{tone.hebrewLabel}</span>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </section>

        {(outputText || rewriteMutation.isPending) && (
          <section ref={outputRef} className="mb-10">
            <h2 className="mb-5 text-center text-sm font-bold text-muted-foreground tracking-wide">
              התוצאה החדשה שלך:
            </h2>
            <Card className="overflow-visible shadow-md bg-white dark:bg-card">
              {rewriteMutation.isPending ? (
                <div className="flex flex-col items-center justify-center gap-4 py-16" data-testid="status-loading">
                  <div className="relative">
                    <div className="h-12 w-12 rounded-full border-4 border-primary/20" />
                    <Loader2 className="absolute inset-0 h-12 w-12 animate-spin text-primary" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">משכתב את הטקסט...</p>
                </div>
              ) : (
                <div className="p-5">
                  <div className="mb-4 flex items-center justify-between gap-2 flex-wrap">
                    {selectedTone && (
                      <div className="flex items-center gap-2" data-testid="text-selected-tone">
                        {(() => {
                          const tone = tones.find((t) => t.id === selectedTone);
                          if (!tone) return null;
                          const Icon = iconMap[tone.icon];
                          const colors = colorStyles[tone.colorCategory];
                          return (
                            <>
                              {Icon && <Icon className={`h-4 w-4 ${colors.text} ${colors.darkText}`} />}
                              <span className={`text-xs font-bold ${colors.text} ${colors.darkText}`}>
                                {tone.hebrewLabel}
                              </span>
                            </>
                          );
                        })()}
                      </div>
                    )}
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleCopy}
                      data-testid="button-copy"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 ml-1.5" />
                      ) : (
                        <Copy className="h-4 w-4 ml-1.5" />
                      )}
                      {copied ? "הועתק!" : "העתק"}
                    </Button>
                  </div>
                  <p
                    className="whitespace-pre-wrap text-base leading-loose"
                    dir="rtl"
                    data-testid="text-output"
                  >
                    {outputText}
                  </p>
                </div>
              )}
            </Card>
          </section>
        )}

        <footer className="py-8 text-center">
          <p className="text-xs text-muted-foreground/60">
            מופעל באמצעות Claude AI by Anthropic
          </p>
        </footer>
      </main>
    </div>
  );
}
