import { useState } from "react";
import {
  loadGlobalHistory, loadFavorites, toggleFavorite, removeFavorite,
  clearGlobalHistory, type HistoryEntry,
} from "@/lib/history";
import OutputActions from "@/components/output-actions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Star, Trash2, Clock, BookMarked, ChevronDown, ChevronUp } from "lucide-react";

const sourceLabels: Record<string, string> = {
  rewrite: "שכתוב",
  greeting: "ברכות",
  expert: "מומחה",
  panic: "מהיר",
  polish: "אנגלית",
};

export default function Archive() {
  const [history, setHistory] = useState<HistoryEntry[]>(loadGlobalHistory);
  const [favorites, setFavorites] = useState<HistoryEntry[]>(loadFavorites);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"history" | "favorites">("history");
  const { toast } = useToast();

  const handleToggleFavorite = (entryId: string) => {
    const result = toggleFavorite(entryId);
    setHistory(result.history);
    setFavorites(result.favorites);
  };

  const handleRemoveFavorite = (entryId: string) => {
    const updated = removeFavorite(entryId);
    setFavorites(updated);
    setHistory(loadGlobalHistory());
  };

  const handleClearHistory = () => {
    clearGlobalHistory();
    setHistory([]);
    toast({ title: "ההיסטוריה נוקתה" });
  };

  const renderEntry = (entry: HistoryEntry, showFavToggle: boolean, isFavSection: boolean) => {
    const isExpanded = expandedId === entry.id;
    return (
      <Card key={entry.id} className="overflow-visible" data-testid={`archive-entry-${entry.id}`}>
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0" dir="rtl">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                  {sourceLabels[entry.source] || entry.source}
                </span>
                {entry.label && (
                  <span className="text-xs text-muted-foreground">{entry.label}</span>
                )}
                <span className="text-xs text-muted-foreground/60">
                  {new Date(entry.timestamp).toLocaleString("he-IL", {
                    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">
                {isExpanded ? entry.text : `${entry.text.slice(0, 120)}${entry.text.length > 120 ? "..." : ""}`}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {showFavToggle && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => isFavSection ? handleRemoveFavorite(entry.id) : handleToggleFavorite(entry.id)}
                  data-testid={`button-fav-${entry.id}`}
                >
                  <Star className={`h-4 w-4 ${entry.isFavorite || isFavSection ? "fill-yellow-400 text-yellow-400" : ""}`} />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                data-testid={`button-expand-${entry.id}`}
              >
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {isExpanded && (
            <div className="mt-3 border-t pt-3">
              <OutputActions
                text={entry.text}
                showFavorite={false}
                showEnglishPolisher={true}
                onEnglishResult={() => {}}
              />
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-archive-title">
          ארכיון
        </h2>
        <p className="text-muted-foreground text-sm">
          כל הטקסטים שנוצרו - היסטוריה ומועדפים
        </p>
      </div>

      <div className="flex items-center justify-center gap-1 mb-6 bg-muted/50 rounded-md p-1 mx-auto w-fit" data-testid="archive-tabs">
        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md transition-all ${
            activeTab === "history"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground"
          }`}
          data-testid="tab-history"
        >
          <Clock className="h-4 w-4" />
          היסטוריה ({history.length})
        </button>
        <button
          onClick={() => setActiveTab("favorites")}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md transition-all ${
            activeTab === "favorites"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground"
          }`}
          data-testid="tab-favorites"
        >
          <Star className="h-4 w-4" />
          מועדפים ({favorites.length})
        </button>
      </div>

      {activeTab === "history" && (
        <div>
          {history.length > 0 && (
            <div className="flex justify-end mb-3">
              <Button variant="ghost" size="sm" onClick={handleClearHistory} data-testid="button-clear-history">
                <Trash2 className="h-3.5 w-3.5 ml-1" />
                נקה הכל
              </Button>
            </div>
          )}
          {history.length === 0 ? (
            <Card className="p-8 text-center">
              <Clock className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground text-sm">עוד אין היסטוריה. יצרו טקסט כלשהו ותראו אותו כאן!</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {history.map(entry => renderEntry(entry, true, false))}
            </div>
          )}
        </div>
      )}

      {activeTab === "favorites" && (
        <div>
          {favorites.length === 0 ? (
            <Card className="p-8 text-center">
              <BookMarked className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground text-sm">עוד אין מועדפים. לחצו על הכוכב ליד טקסט כלשהו כדי לשמור אותו!</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {favorites.map(entry => renderEntry(entry, true, true))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
