import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { holidayEvents, recipients } from "@/lib/holidays";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Copy, Check, Loader2, Sparkles, RefreshCw,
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
  const [outputText, setOutputText] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const greetingMutation = useMutation({
    mutationFn: async ({ eventId, recipientId, extra }: { eventId: string; recipientId: string; extra?: string }) => {
      const res = await apiRequest("POST", "/api/greeting", { eventId, recipientId, extra });
      return res.json();
    },
    onSuccess: (data: { text: string }) => {
      setOutputText(data.text);
    },
    onError: (error: Error) => {
      toast({
        title: "שגיאה",
        description: error.message || "אירעה שגיאה ביצירת הברכה",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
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
          בחרו אירוע ונמען - ותקבלו ברכה חמה ומקורית
        </p>
      </div>

      <Card className="p-6 mb-6">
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

          <Button
            onClick={handleGenerate}
            disabled={!selectedEvent || !selectedRecipient || greetingMutation.isPending}
            className="w-full"
            data-testid="button-generate-greeting"
          >
            {greetingMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                יוצר ברכה...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 ml-2" />
                צור ברכה
              </>
            )}
          </Button>
        </div>
      </Card>

      {outputText && (
        <Card className="p-6">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              {selectedEventData ? `ברכת ${selectedEventData.label}` : "הברכה שלכם"}
            </h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleRegenerate} disabled={greetingMutation.isPending} data-testid="button-regenerate">
                <RefreshCw className={`h-4 w-4 ml-1 ${greetingMutation.isPending ? "animate-spin" : ""}`} />
                ברכה אחרת
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy} data-testid="button-copy-greeting">
                {copied ? <Check className="h-4 w-4 ml-1" /> : <Copy className="h-4 w-4 ml-1" />}
                {copied ? "הועתק" : "העתק"}
              </Button>
            </div>
          </div>
          <div
            className="text-base leading-relaxed whitespace-pre-wrap text-right"
            dir="rtl"
            data-testid="text-greeting-output"
          >
            {outputText}
          </div>
        </Card>
      )}
    </div>
  );
}
