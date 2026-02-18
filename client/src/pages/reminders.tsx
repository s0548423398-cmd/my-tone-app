import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  loadReminders, saveReminders, addReminder, removeReminder,
  getDaysUntil, getRelationshipLabel, relationshipOptions,
  type Reminder,
} from "@/lib/reminders";
import { addToGlobalHistory } from "@/lib/history";
import OutputActions from "@/components/output-actions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  CalendarDays, Plus, Trash2, Gift, Loader2, Clock,
} from "lucide-react";

export default function Reminders() {
  const [reminders, setReminders] = useState<Reminder[]>(loadReminders);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [relationship, setRelationship] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [activeGreeting, setActiveGreeting] = useState<string | null>(null);
  const [greetingText, setGreetingText] = useState("");
  const { toast } = useToast();

  const greetingMutation = useMutation({
    mutationFn: async (payload: { name: string; relationship: string; eventType: string }) => {
      const res = await apiRequest("POST", "/api/reminder-greeting", payload);
      return res.json();
    },
    onSuccess: (data: { text: string }) => {
      setGreetingText(data.text);
      addToGlobalHistory(data.text, "greeting", `ברכה ל${activeGreeting}`);
    },
    onError: (error: Error) => {
      toast({ title: "שגיאה", description: error.message, variant: "destructive" });
    },
  });

  const handleAdd = () => {
    if (!name.trim() || !date || !relationship) {
      toast({ title: "שגיאה", description: "נא למלא את כל השדות", variant: "destructive" });
      return;
    }
    const updated = addReminder({ name: name.trim(), date, relationship });
    setReminders(updated);
    setName("");
    setDate("");
    setRelationship("");
    setShowForm(false);
    toast({ title: "נשמר!", description: `התזכורת ל${name.trim()} נוספה` });
  };

  const handleRemove = (id: string) => {
    const updated = removeReminder(id);
    setReminders(updated);
  };

  const handleGenerateGreeting = (reminder: Reminder) => {
    setActiveGreeting(reminder.name);
    setGreetingText("");
    greetingMutation.mutate({
      name: reminder.name,
      relationship: reminder.relationship,
      eventType: "יום הולדת",
    });
  };

  const sorted = [...reminders].sort((a, b) => getDaysUntil(a.date) - getDaysUntil(b.date));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-reminders-title">
          התזכורות שלי
        </h2>
        <p className="text-muted-foreground text-sm">
          שמרו ימי הולדת ותאריכים חשובים - ויצרו ברכה בלחיצה אחת
        </p>
      </div>

      <div className="mb-6 flex justify-center">
        <Button onClick={() => setShowForm(!showForm)} data-testid="button-add-reminder">
          <Plus className="h-4 w-4 ml-1.5" />
          הוספת תזכורת
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 mb-6" data-testid="form-add-reminder">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2 text-foreground">שם</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="שם האדם..."
                dir="rtl"
                data-testid="input-reminder-name"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-foreground">תאריך (יום הולדת / יום נישואין)</label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                data-testid="input-reminder-date"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 text-foreground">קשר</label>
              <Select value={relationship} onValueChange={setRelationship}>
                <SelectTrigger data-testid="select-reminder-relationship">
                  <SelectValue placeholder="בחרו סוג קשר..." />
                </SelectTrigger>
                <SelectContent>
                  {relationshipOptions.map((r) => (
                    <SelectItem key={r.value} value={r.value} data-testid={`select-rel-${r.value}`}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAdd} data-testid="button-save-reminder">
                שמור
              </Button>
              <Button variant="ghost" onClick={() => setShowForm(false)} data-testid="button-cancel-reminder">
                ביטול
              </Button>
            </div>
          </div>
        </Card>
      )}

      {sorted.length === 0 && !showForm && (
        <Card className="p-8 text-center">
          <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground text-sm">
            עוד אין תזכורות. הוסיפו ימי הולדת ותאריכים חשובים!
          </p>
        </Card>
      )}

      <div className="space-y-3">
        {sorted.map((reminder) => {
          const days = getDaysUntil(reminder.date);
          const isToday = days === 0;
          const isSoon = days <= 7;
          const isActive = activeGreeting === reminder.name;

          return (
            <Card key={reminder.id} className="overflow-visible" data-testid={`card-reminder-${reminder.id}`}>
              <div className="p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0" dir="rtl">
                    <div className={`shrink-0 w-10 h-10 rounded-md flex items-center justify-center ${
                      isToday ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300" :
                      isSoon ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300" :
                      "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300"
                    }`}>
                      <CalendarDays className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{reminder.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {getRelationshipLabel(reminder.relationship)} &middot; {new Date(reminder.date + "T00:00:00").toLocaleDateString("he-IL", { day: "numeric", month: "long" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                      isToday ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300" :
                      isSoon ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300" :
                      "text-muted-foreground"
                    }`} data-testid={`text-countdown-${reminder.id}`}>
                      {isToday ? "היום!" : `עוד ${days} ימים`}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleGenerateGreeting(reminder)}
                      disabled={greetingMutation.isPending && isActive}
                      data-testid={`button-generate-greeting-${reminder.id}`}
                    >
                      {greetingMutation.isPending && isActive ? (
                        <Loader2 className="h-4 w-4 animate-spin ml-1" />
                      ) : (
                        <Gift className="h-4 w-4 ml-1" />
                      )}
                      צור ברכה
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(reminder.id)}
                      data-testid={`button-remove-reminder-${reminder.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>

                {isActive && greetingText && (
                  <div className="mt-4 border-t pt-4">
                    <Textarea
                      value={greetingText}
                      onChange={(e) => setGreetingText(e.target.value)}
                      className="text-base leading-relaxed text-right min-h-[100px]"
                      dir="rtl"
                      data-testid="textarea-reminder-greeting"
                    />
                    <OutputActions
                      text={greetingText}
                      showFavorite={false}
                      showEnglishPolisher={true}
                      onEnglishResult={(t) => setGreetingText(t)}
                    />
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
