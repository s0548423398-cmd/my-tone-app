import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { professions, type Profession, type ProfessionTool } from "@/lib/professions";
import { type LengthOption } from "@/lib/styles";
import { addToGlobalHistory } from "@/lib/history";
import StyleMixer from "@/components/style-mixer";
import OutputActions from "@/components/output-actions";
import DesignLabModal from "@/components/design-lab-modal";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Copy, Check, ArrowRight, Sparkles, RefreshCw,
  Scale, Newspaper, PenLine, Home, GraduationCap,
  Monitor, Stethoscope, Users, Target, UtensilsCrossed,
  Dumbbell, Calculator, Palette, Music, ShoppingBag,
  Paintbrush, type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Scale, Newspaper, PenLine, Home, GraduationCap,
  Monitor, Stethoscope, Users, Target, UtensilsCrossed,
  Dumbbell, Calculator, Palette, Music, ShoppingBag,
};

const professionColors = [
  "bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-700/50 dark:text-blue-300",
  "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-700/50 dark:text-emerald-300",
  "bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-950/40 dark:border-violet-700/50 dark:text-violet-300",
  "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-700/50 dark:text-amber-300",
  "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-700/50 dark:text-rose-300",
  "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-700/50 dark:text-indigo-300",
  "bg-pink-50 border-pink-200 text-pink-700 dark:bg-pink-950/40 dark:border-pink-700/50 dark:text-pink-300",
];

export default function Expert() {
  const [selectedProfession, setSelectedProfession] = useState<Profession | null>(null);
  const [selectedTool, setSelectedTool] = useState<ProfessionTool | null>(null);
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [customStyle, setCustomStyle] = useState("");
  const [length, setLength] = useState<LengthOption>("normal");
  const [copied, setCopied] = useState(false);
  const [englishOutput, setEnglishOutput] = useState("");
  const [nikkudOutput, setNikkudOutput] = useState("");
  const [summaryOutput, setSummaryOutput] = useState("");
  const [showDesignLab, setShowDesignLab] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const toolMutation = useMutation({
    mutationFn: async (payload: { professionId: string; toolId: string; inputText: string; styles?: string[]; customStyle?: string; length?: string }) => {
      const res = await apiRequest("POST", "/api/professional-tool", payload);
      return res.json();
    },
    onSuccess: (data: { text: string }) => {
      setOutputText(data.text);
      setEnglishOutput("");
      setNikkudOutput("");
      setSummaryOutput("");
      const toolLabel = selectedTool?.label || "מומחה";
      addToGlobalHistory(data.text, "expert", toolLabel);
      setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    },
    onError: (error: Error) => {
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה",
        variant: "destructive",
      });
    },
  });

  const handleSelectProfession = (profession: Profession) => {
    setSelectedProfession(profession);
    setSelectedTool(null);
    setInputText("");
    setOutputText("");
  };

  const handleSelectTool = (tool: ProfessionTool) => {
    setSelectedTool(tool);
    setInputText("");
    setOutputText("");
  };

  const handleConfirm = () => {
    if (!selectedProfession || !selectedTool) return;
    toolMutation.mutate({
      professionId: selectedProfession.id,
      toolId: selectedTool.id,
      inputText: inputText.trim() || "",
      styles: selectedStyles.length > 0 ? selectedStyles : undefined,
      customStyle: customStyle.trim() || undefined,
      length,
    });
  };

  const handleRegenerate = () => {
    if (!selectedProfession || !selectedTool) return;
    toolMutation.mutate({
      professionId: selectedProfession.id,
      toolId: selectedTool.id,
      inputText: inputText.trim() || "",
      styles: selectedStyles.length > 0 ? selectedStyles : undefined,
      customStyle: customStyle.trim() || undefined,
      length,
    });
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

  const handleBack = () => {
    if (selectedTool) {
      setSelectedTool(null);
      setInputText("");
      setOutputText("");
    } else if (selectedProfession) {
      setSelectedProfession(null);
    }
  };

  if (!selectedProfession) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-expert-title">
            מרכז המומחים
          </h2>
          <p className="text-muted-foreground text-sm">
            בחרו את המקצוע שלכם וקבלו כלי כתיבה מותאמים אישית
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {professions.map((profession, idx) => {
            const Icon = iconMap[profession.icon];
            const colorClass = professionColors[idx % professionColors.length];
            return (
              <Card
                key={profession.id}
                className={`p-4 cursor-pointer hover-elevate transition-all border ${colorClass}`}
                onClick={() => handleSelectProfession(profession)}
                data-testid={`card-profession-${profession.id}`}
              >
                <div className="flex flex-col items-center text-center gap-2">
                  {Icon && <Icon className="h-8 w-8" />}
                  <span className="text-sm font-semibold">{profession.label}</span>
                  <span className="text-xs opacity-70">{profession.tools.length} כלים</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  if (!selectedTool) {
    const Icon = iconMap[selectedProfession.icon];
    const profIdx = professions.findIndex(p => p.id === selectedProfession.id);
    const colorClass = professionColors[profIdx % professionColors.length];

    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6">
          <Button variant="ghost" size="sm" onClick={handleBack} data-testid="button-back-to-professions">
            <ArrowRight className="h-4 w-4 ml-1" />
            חזרה לכל המקצועות
          </Button>
        </div>

        <div className="text-center mb-8">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border mb-3 ${colorClass}`}>
            {Icon && <Icon className="h-5 w-5" />}
            <span className="font-bold">{selectedProfession.label}</span>
          </div>
          <p className="text-muted-foreground text-sm">
            בחרו כלי כתיבה
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {selectedProfession.tools.map((tool) => (
            <Card
              key={tool.id}
              className="p-4 cursor-pointer hover-elevate transition-all"
              onClick={() => handleSelectTool(tool)}
              data-testid={`card-tool-${tool.id}`}
            >
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-muted-foreground shrink-0" />
                <div>
                  <span className="text-sm font-semibold text-foreground">{tool.label}</span>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{tool.placeholder}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const ProfIcon = iconMap[selectedProfession.icon];
  const profIdx = professions.findIndex(p => p.id === selectedProfession.id);
  const colorClass = professionColors[profIdx % professionColors.length];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={handleBack} data-testid="button-back-to-tools">
          <ArrowRight className="h-4 w-4 ml-1" />
          חזרה לכלים של {selectedProfession.label}
        </Button>
      </div>

      <div className="text-center mb-6">
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs mb-2 ${colorClass}`}>
          {ProfIcon && <ProfIcon className="h-3.5 w-3.5" />}
          <span className="font-medium">{selectedProfession.label}</span>
        </div>
        <h3 className="text-lg font-bold text-foreground" data-testid="text-tool-title">
          {selectedTool.label}
        </h3>
      </div>

      <Card className="p-6 mb-4">
        <label className="block text-sm font-semibold mb-2 text-foreground">
          טקסט חופשי (אופציונלי)
        </label>
        <Textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`${selectedTool.placeholder}\n\nאפשר גם להשאיר ריק - ונייצר טיוטה מקצועית מאפס`}
          className="resize-none text-right"
          dir="rtl"
          rows={4}
          data-testid="textarea-tool-input"
        />
        <div className="mt-2 text-xs text-muted-foreground text-left">
          {inputText.length} / 5,000
        </div>
      </Card>

      <div className="mb-6">
        <StyleMixer
          selectedStyles={selectedStyles}
          onStylesChange={setSelectedStyles}
          customStyle={customStyle}
          onCustomStyleChange={setCustomStyle}
          length={length}
          onLengthChange={setLength}
          onConfirm={handleConfirm}
          isLoading={toolMutation.isPending}
          disabled={false}
        />
      </div>

      {outputText && (
        <Card className="p-6" ref={outputRef}>
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              תוצאה - ניתן לערוך לפני העתקה
            </h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleRegenerate} disabled={toolMutation.isPending} data-testid="button-regenerate">
                <RefreshCw className={`h-4 w-4 ml-1 ${toolMutation.isPending ? "animate-spin" : ""}`} />
                שינוי טקסט
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy} data-testid="button-copy-tool-output">
                {copied ? <Check className="h-4 w-4 ml-1" /> : <Copy className="h-4 w-4 ml-1" />}
                {copied ? "הועתק" : "העתק"}
              </Button>
            </div>
          </div>
          <Textarea
            value={outputText}
            onChange={(e) => setOutputText(e.target.value)}
            className="text-base leading-relaxed text-right min-h-[150px]"
            dir="rtl"
            data-testid="textarea-tool-output"
          />
          <OutputActions
            text={outputText}
            showFavorite={false}
            showEnglishPolisher={true}
            onEnglishResult={(t) => setEnglishOutput(t)}
            onNikkudResult={(t) => setNikkudOutput(t)}
            onSummaryResult={(t) => setSummaryOutput(t)}
            testIdSuffix="-expert"
          />
          {nikkudOutput && (
            <div className="mt-3 p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-md border border-[#0A5C99]/20" dir="rtl">
              <p className="text-xs font-semibold text-[#0A5C99] dark:text-blue-400 mb-1">טקסט מנוקד:</p>
              <p className="text-sm leading-loose whitespace-pre-wrap" data-testid="text-expert-nikkud">{nikkudOutput}</p>
            </div>
          )}
          {summaryOutput && (
            <div className="mt-3 p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-md border border-[#0A5C99]/20" dir="rtl">
              <p className="text-xs font-semibold text-[#0A5C99] dark:text-blue-400 mb-1">סיכום נושא:</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-expert-summary">{summaryOutput}</p>
            </div>
          )}
          {englishOutput && (
            <div className="mt-3 p-3 bg-muted/50 rounded-md" dir="ltr">
              <p className="text-xs font-semibold text-muted-foreground mb-1">English Version:</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-expert-english">{englishOutput}</p>
              <OutputActions text={englishOutput} showFavorite={false} showEnglishPolisher={false} testIdSuffix="-expert-en" />
            </div>
          )}
          <div className="flex justify-center mt-4">
            <Button
              onClick={() => setShowDesignLab(true)}
              className="bg-[#0A5C99] text-white border-[#0A5C99]"
              data-testid="button-design-lab-expert"
            >
              <Paintbrush className="h-4 w-4 ml-2" />
              עיצוב המכתב
            </Button>
          </div>
        </Card>
      )}

      <DesignLabModal
        open={showDesignLab}
        onOpenChange={setShowDesignLab}
        text={outputText}
        toneLabel={selectedTool?.label}
      />
    </div>
  );
}
