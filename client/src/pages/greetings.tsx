import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { holidayEvents, recipients } from "@/lib/holidays";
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
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Copy, Check, RefreshCw, Paintbrush,
  Apple, TreePine, Flame, PartyPopper, Wheat, Flower2,
  Cake, Heart, Baby, CloudRain, type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Apple, TreePine, Flame, PartyPopper, Wheat, Flower2,
  Cake, Heart, Baby, CloudRain,
};

export default function Greetings() {
  const [selectedEvent, setSelectedEvent] = useState<string>("");
  const [selectedRecipient, setSelectedRecipient] = useState<string>("");
  const [extraContext, setExtraContext] = useState("");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [customStyle, setCustomStyle] = useState("");
  const [length, setLength] = useState<LengthOption>("normal");
  const [outputText, setOutputText] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const [englishOutput, setEnglishOutput] = useState("");
  const [nikkudOutput, setNikkudOutput] = useState("");
  const [summaryOutput, setSummaryOutput] = useState("");
  const [showDesignLab, setShowDesignLab] = useState(false);

  const greetingMutation = useMutation({
    mutationFn: async (payload: { eventId: string; recipientId: string; extra?: string; styles?: string[]; customStyle?: string; length?: string }) => {
      const res = await apiRequest("POST", "/api/greeting", payload);
      return res.json();
    },
    onSuccess: (data: { text: string }) => {
      setOutputText(data.text);
      setEnglishOutput("");
      setNikkudOutput("");
      setSummaryOutput("");
      const ev = holidayEvents.find(e => e.id === selectedEvent);
      addToGlobalHistory(data.text, "greeting", ev?.label || "ברכה");
    },
    onError: (error: Error) => {
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה ביצירת הברכה",
        variant: "destructive",
      });
    },
  });

  const handleConfirm = () => {
    if (!selectedEvent) {
      toast({ title: "נא לבחור אירוע", variant: "destructive" });
      return;
    }
    if (!selectedRecipient) {
      toast({ title: "נא לבחור נמען", variant: "destructive" });
      return;
    }
    greetingMutation.mutate({
      eventId: selectedEvent,
      recipientId: selectedRecipient,
      extra: extraContext.trim() || undefined,
      styles: selectedStyles.length > 0 ? selectedStyles : undefined,
      customStyle: customStyle.trim() || undefined,
      length,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      toast({ title: "הועתק!", description: "הברכה הועתקה ללוח" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "שגיאה", description: "לא ניתן להעתיק", variant: "destructive" });
    }
  };

  const handleRegenerate = () => {
    if (selectedEvent && selectedRecipient) {
      greetingMutation.mutate({
        eventId: selectedEvent,
        recipientId: selectedRecipient,
        extra: extraContext.trim() || undefined,
        styles: selectedStyles.length > 0 ? selectedStyles : undefined,
        customStyle: customStyle.trim() || undefined,
        length,
      });
    }
  };

  const selectedEventData = holidayEvents.find(e => e.id === selectedEvent);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-greetings-title">
          מעגל החיים והשנה
        </h2>
        <p className="text-muted-foreground text-sm">
          בחרו אירוע ונמען, ערבבו סגנונות - ולחצו אישור
        </p>
      </div>

      <Card className="p-6 mb-4">
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-foreground">
                אירוע
              </label>
              <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                <SelectTrigger data-testid="select-event">
                  <SelectValue placeholder="בחרו אירוע..." />
                </SelectTrigger>
                <SelectContent>
                  {holidayEvents.map((event) => {
                    const Icon = iconMap[event.icon];
                    return (
                      <SelectItem key={event.id} value={event.id} data-testid={`select-event-${event.id}`}>
                        <span className="flex items-center gap-2">
                          {Icon && <Icon className="h-4 w-4" />}
                          {event.label}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 text-foreground">
                נמען
              </label>
              <Select value={selectedRecipient} onValueChange={setSelectedRecipient}>
                <SelectTrigger data-testid="select-recipient">
                  <SelectValue placeholder="למי הברכה?" />
                </SelectTrigger>
                <SelectContent>
                  {recipients.map((r) => (
                    <SelectItem key={r.id} value={r.id} data-testid={`select-recipient-${r.id}`}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">
              הקשר נוסף (אופציונלי)
            </label>
            <Textarea
              value={extraContext}
              onChange={(e) => setExtraContext(e.target.value)}
              placeholder="למשל: השם שלהם, משהו אישי, או פרט מיוחד..."
              className="resize-none text-right"
              dir="rtl"
              rows={2}
              data-testid="textarea-extra-context"
            />
          </div>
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
          isLoading={greetingMutation.isPending}
          disabled={!selectedEvent || !selectedRecipient}
        />
      </div>

      {outputText && (
        <Card className="p-6">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              {selectedEventData ? `ברכת ${selectedEventData.label}` : "הברכה שלכם"} - ניתן לערוך לפני העתקה
            </h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleRegenerate} disabled={greetingMutation.isPending} data-testid="button-regenerate">
                <RefreshCw className={`h-4 w-4 ml-1 ${greetingMutation.isPending ? "animate-spin" : ""}`} />
                שינוי טקסט
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy} data-testid="button-copy-greeting">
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
            data-testid="textarea-greeting-output"
          />
          <OutputActions
            text={outputText}
            showFavorite={false}
            showEnglishPolisher={true}
            onEnglishResult={(t) => setEnglishOutput(t)}
            onNikkudResult={(t) => setNikkudOutput(t)}
            onSummaryResult={(t) => setSummaryOutput(t)}
            testIdSuffix="-greeting"
          />
          {nikkudOutput && (
            <div className="mt-3 p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-md border border-[#0A5C99]/20" dir="rtl">
              <p className="text-xs font-semibold text-[#0A5C99] dark:text-blue-400 mb-1">טקסט מנוקד:</p>
              <p className="text-sm leading-loose whitespace-pre-wrap" data-testid="text-greeting-nikkud">{nikkudOutput}</p>
            </div>
          )}
          {summaryOutput && (
            <div className="mt-3 p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-md border border-[#0A5C99]/20" dir="rtl">
              <p className="text-xs font-semibold text-[#0A5C99] dark:text-blue-400 mb-1">סיכום נושא:</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-greeting-summary">{summaryOutput}</p>
            </div>
          )}
          {englishOutput && (
            <div className="mt-3 p-3 bg-muted/50 rounded-md" dir="ltr">
              <p className="text-xs font-semibold text-muted-foreground mb-1">English Version:</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="text-greeting-english">{englishOutput}</p>
              <OutputActions text={englishOutput} showFavorite={false} showEnglishPolisher={false} testIdSuffix="-greeting-en" />
            </div>
          )}
          <div className="flex justify-center mt-4">
            <Button
              onClick={() => setShowDesignLab(true)}
              className="bg-[#0A5C99] text-white border-[#0A5C99]"
              data-testid="button-design-lab-greeting"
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
        toneLabel={selectedEvent ? holidayEvents.find(e => e.id === selectedEvent)?.label : undefined}
      />
    </div>
  );
}
