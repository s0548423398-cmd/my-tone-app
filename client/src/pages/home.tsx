import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { tones, type Tone } from "@/lib/tones";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Shield, Briefcase, Heart, Laugh, GraduationCap, Gavel,
  Sparkles, Minimize2, Crown, Feather, Coffee, BookOpen,
  Scale, Target, Smile, Baby, Gem, Wind, Rocket,
  Copy, Check, Loader2, PenLine, type LucideIcon, HandHeart,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Shield, Briefcase, Heart, Laugh, GraduationCap, Gavel, HandHeart,
  Sparkles, Minimize2, Crown, Feather, Coffee, BookOpen,
  Scale, Target, Smile, Baby, Gem, Wind, Rocket,
};

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const rewriteMutation = useMutation({
    mutationFn: async ({ text, toneId }: { text: string; toneId: string }) => {
      const res = await apiRequest("POST", "/api/rewrite", { text, toneId });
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
    rewriteMutation.mutate({ text: inputText, toneId: tone.id });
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

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
              <PenLine className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight" data-testid="text-app-title">במילים אחרות</h1>
              <p className="text-xs text-muted-foreground leading-tight">In Other Words</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <section className="mb-8">
          <p className="mb-4 text-center text-muted-foreground text-sm">
            כתבו את הטקסט שלכם, בחרו טון - וקבלו אותו במילים אחרות
          </p>

          <Card className="p-4">
            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="הכניסו את הטקסט שלכם כאן..."
              className="min-h-[160px] resize-y border-0 bg-transparent text-base focus-visible:ring-0"
              dir="rtl"
              data-testid="input-text"
            />
            <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground" data-testid="text-char-count">
                {inputText.length > 0 ? `${inputText.length} תווים` : ""}
              </span>
              {inputText.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setInputText(""); setOutputText(""); setSelectedTone(null); }}
                  data-testid="button-clear"
                >
                  נקה
                </Button>
              )}
            </div>
          </Card>
        </section>

        <section className="mb-8">
          <h2 className="mb-4 text-center text-sm font-semibold text-muted-foreground">
            בחרו טון
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {tones.map((tone) => {
              const Icon = iconMap[tone.icon];
              const isSelected = selectedTone === tone.id;
              const isLoading = rewriteMutation.isPending && selectedTone === tone.id;

              return (
                <Card
                  key={tone.id}
                  className={`cursor-pointer p-3 flex flex-col items-center gap-2 text-center transition-colors hover-elevate ${
                    isSelected ? "bg-primary text-primary-foreground border-primary-border" : ""
                  } ${rewriteMutation.isPending ? "opacity-60 pointer-events-none" : ""}`}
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
                    Icon && <Icon className="h-5 w-5" />
                  )}
                  <span className="text-xs font-semibold leading-tight">{tone.hebrewLabel}</span>
                </Card>
              );
            })}
          </div>
        </section>

        {(outputText || rewriteMutation.isPending) && (
          <section ref={outputRef} className="mb-8">
            <h2 className="mb-4 text-center text-sm font-semibold text-muted-foreground">
              התוצאה
            </h2>
            <Card className="p-4">
              {rewriteMutation.isPending ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12" data-testid="status-loading">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">ממתין לתשובה...</p>
                </div>
              ) : (
                <>
                  {selectedTone && (
                    <div className="mb-3 flex items-center gap-2" data-testid="text-selected-tone">
                      {(() => {
                        const tone = tones.find((t) => t.id === selectedTone);
                        if (!tone) return null;
                        const Icon = iconMap[tone.icon];
                        return (
                          <>
                            {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                            <span className="text-xs font-medium text-muted-foreground">
                              {tone.hebrewLabel}
                            </span>
                          </>
                        );
                      })()}
                    </div>
                  )}
                  <p
                    className="whitespace-pre-wrap text-base leading-relaxed"
                    dir="rtl"
                    data-testid="text-output"
                  >
                    {outputText}
                  </p>
                  <div className="mt-4 flex justify-start">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      data-testid="button-copy"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 ml-2" />
                      ) : (
                        <Copy className="h-4 w-4 ml-2" />
                      )}
                      {copied ? "הועתק!" : "העתק"}
                    </Button>
                  </div>
                </>
              )}
            </Card>
          </section>
        )}

        <footer className="py-6 text-center">
          <p className="text-xs text-muted-foreground">
            מופעל באמצעות Claude AI by Anthropic
          </p>
        </footer>
      </main>
    </div>
  );
}
