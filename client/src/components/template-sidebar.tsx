import { useState, useMemo, useEffect } from "react";
import { templateCategories, type Template } from "@/lib/templates";
import {
  Briefcase, GraduationCap, PartyPopper, Landmark,
  Heart, Home, Shield, Wallet, Stethoscope, Users, Share2,
  Search, X, ChevronDown, ChevronUp, FileText, Download, Smartphone,
  Copy, Check, Link,
  type LucideIcon,
} from "lucide-react";

const categoryIcons: Record<string, LucideIcon> = {
  Briefcase,
  GraduationCap,
  PartyPopper,
  Landmark,
  Heart,
  Home,
  Shield,
  Wallet,
  Stethoscope,
  Users,
  Share2,
};

interface TemplateSidebarProps {
  open: boolean;
  onClose: () => void;
  onSelectTemplate: (text: string) => void;
}

export function TemplateSidebar({ open, onClose, onSelectTemplate }: TemplateSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);

  const appUrl = typeof window !== "undefined" ? window.location.origin : "";

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setUrlCopied(true);
      setTimeout(() => setUrlCopied(false), 2000);
    } catch {}
  };
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(
    Object.fromEntries(templateCategories.map((c) => [c.id, false]))
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return templateCategories;
    const q = searchQuery.trim().toLowerCase();
    return templateCategories
      .map((cat) => ({
        ...cat,
        templates: cat.templates.filter(
          (t) =>
            t.label.toLowerCase().includes(q) ||
            t.text.toLowerCase().includes(q) ||
            cat.label.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.templates.length > 0);
  }, [searchQuery]);

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (template: Template) => {
    onSelectTemplate(template.text);
    onClose();
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        data-testid="sidebar-overlay"
      />

      <div
        className={`fixed top-0 right-0 z-[70] h-full w-[340px] max-w-[85vw] bg-[#1e293b] text-white shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        dir="rtl"
        aria-hidden={!open}
        data-testid="sidebar-templates"
      >
        <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-white/10">
          <h2 className="text-base font-bold">תבניות טקסט</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-300 hover:bg-white/10 transition-colors"
            data-testid="button-sidebar-close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="חיפוש תבנית..."
              className="w-full bg-white/10 border border-white/15 rounded-lg py-2.5 pr-10 pl-3 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
              dir="rtl"
              data-testid="input-template-search"
            />
          </div>
        </div>

        <div className="px-4 pb-3">
          <button
            onClick={() => setShowInstallModal(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600 text-white transition-colors hover-elevate active-elevate-2"
            data-testid="button-install-app"
          >
            <Download className="h-4 w-4" />
            הורדת האפליקציה
          </button>
        </div>

        <div className="overflow-y-auto h-[calc(100%-172px)] px-2 pb-4">
          {filteredCategories.length === 0 && (
            <div className="text-center py-10 text-slate-400 text-sm">
              לא נמצאו תבניות
            </div>
          )}

          {filteredCategories.map((category) => {
            const Icon = categoryIcons[category.icon];
            const isSearching = searchQuery.trim().length > 0;
            const isExpanded = isSearching || expandedCategories[category.id] === true;

            return (
              <div key={category.id} className="mb-1" data-testid={`category-${category.id}`}>
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-200 hover:bg-white/8 transition-colors"
                  data-testid={`button-category-${category.id}`}
                >
                  {Icon && <Icon className="h-4.5 w-4.5 text-blue-400" />}
                  <span className="flex-1 text-right">{category.label}</span>
                  <span className="text-xs text-slate-500 ml-1">{category.templates.length}</span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  )}
                </button>

                {isExpanded && (
                  <div className="mr-2 mb-2">
                    {category.templates.map((template) => (
                      <button
                        key={template.id}
                        onClick={() => handleSelect(template)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 mr-2 rounded-lg text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors text-right"
                        data-testid={`button-template-${template.id}`}
                      >
                        <FileText className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                        <span>{template.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showInstallModal && (
        <>
          <div
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm"
            onClick={() => setShowInstallModal(false)}
            data-testid="overlay-install-modal"
          />
          <div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[90] w-[340px] max-w-[90vw] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6"
            dir="rtl"
            data-testid="modal-install"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-lg font-bold text-foreground">
                הורידו את האפליקציה למסך הבית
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
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                <Smartphone className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-foreground mb-1">iPhone / iPad</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    לחצו על כפתור ה&lrm;'שיתוף' (ריבוע עם חץ למעלה) ← 'הוספה למסך הבית'
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                <Smartphone className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-foreground mb-1">Android</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    לחצו על 3 הנקודות למעלה ← 'התקן אפליקציה'
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-600">
                <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Link className="h-3.5 w-3.5" />
                  קישור לאפליקציה:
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
    </>
  );
}
