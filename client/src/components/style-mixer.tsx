import { writingStyles, lengthOptions, type LengthOption } from "@/lib/styles";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles } from "lucide-react";

const chipColors = [
  { bg: "bg-blue-50 dark:bg-blue-950/40", border: "border-blue-200 dark:border-blue-700/50", text: "text-blue-700 dark:text-blue-300", activeBg: "bg-blue-200 dark:bg-blue-800/70", activeBorder: "border-blue-500 dark:border-blue-400", activeText: "text-blue-900 dark:text-blue-100" },
  { bg: "bg-emerald-50 dark:bg-emerald-950/40", border: "border-emerald-200 dark:border-emerald-700/50", text: "text-emerald-700 dark:text-emerald-300", activeBg: "bg-emerald-200 dark:bg-emerald-800/70", activeBorder: "border-emerald-500 dark:border-emerald-400", activeText: "text-emerald-900 dark:text-emerald-100" },
  { bg: "bg-violet-50 dark:bg-violet-950/40", border: "border-violet-200 dark:border-violet-700/50", text: "text-violet-700 dark:text-violet-300", activeBg: "bg-violet-200 dark:bg-violet-800/70", activeBorder: "border-violet-500 dark:border-violet-400", activeText: "text-violet-900 dark:text-violet-100" },
  { bg: "bg-amber-50 dark:bg-amber-950/40", border: "border-amber-200 dark:border-amber-700/50", text: "text-amber-700 dark:text-amber-300", activeBg: "bg-amber-200 dark:bg-amber-800/70", activeBorder: "border-amber-500 dark:border-amber-400", activeText: "text-amber-900 dark:text-amber-100" },
  { bg: "bg-rose-50 dark:bg-rose-950/40", border: "border-rose-200 dark:border-rose-700/50", text: "text-rose-700 dark:text-rose-300", activeBg: "bg-rose-200 dark:bg-rose-800/70", activeBorder: "border-rose-500 dark:border-rose-400", activeText: "text-rose-900 dark:text-rose-100" },
  { bg: "bg-indigo-50 dark:bg-indigo-950/40", border: "border-indigo-200 dark:border-indigo-700/50", text: "text-indigo-700 dark:text-indigo-300", activeBg: "bg-indigo-200 dark:bg-indigo-800/70", activeBorder: "border-indigo-500 dark:border-indigo-400", activeText: "text-indigo-900 dark:text-indigo-100" },
  { bg: "bg-teal-50 dark:bg-teal-950/40", border: "border-teal-200 dark:border-teal-700/50", text: "text-teal-700 dark:text-teal-300", activeBg: "bg-teal-200 dark:bg-teal-800/70", activeBorder: "border-teal-500 dark:border-teal-400", activeText: "text-teal-900 dark:text-teal-100" },
];

interface StyleMixerProps {
  selectedStyles: string[];
  onStylesChange: (styles: string[]) => void;
  customStyle: string;
  onCustomStyleChange: (value: string) => void;
  length: LengthOption;
  onLengthChange: (length: LengthOption) => void;
  onConfirm: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

export default function StyleMixer({
  selectedStyles,
  onStylesChange,
  customStyle,
  onCustomStyleChange,
  length,
  onLengthChange,
  onConfirm,
  isLoading,
  disabled = false,
}: StyleMixerProps) {
  const toggleStyle = (styleId: string) => {
    if (selectedStyles.includes(styleId)) {
      onStylesChange(selectedStyles.filter((s) => s !== styleId));
    } else {
      onStylesChange([...selectedStyles, styleId]);
    }
  };

  return (
    <Card className="p-5" data-testid="style-mixer">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-2 text-foreground">
            סגנונות כתיבה (בחרו אחד או יותר)
          </label>
          <div className="flex flex-wrap gap-2" data-testid="style-chips-container">
            {writingStyles.map((style, idx) => {
              const isSelected = selectedStyles.includes(style.id);
              const c = chipColors[idx % chipColors.length];
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => toggleStyle(style.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer border ${
                    isSelected
                      ? `${c.activeBg} ${c.activeBorder} ${c.activeText} shadow-sm ring-1 ring-offset-1 ring-offset-background ${c.activeBorder}`
                      : `${c.bg} ${c.border} ${c.text}`
                  }`}
                  data-testid={`style-chip-${style.id}`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-foreground">
            סגנון מותאם אישית (אופציונלי)
          </label>
          <Input
            value={customStyle}
            onChange={(e) => onCustomStyleChange(e.target.value)}
            placeholder="למשל: כתוב כמו שיר של נתן אלתרמן..."
            dir="rtl"
            className="text-right"
            data-testid="input-custom-style"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-foreground">
            אורך
          </label>
          <div className="inline-flex rounded-lg bg-muted p-1 gap-0" data-testid="length-toggle">
            {lengthOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLengthChange(opt.id)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  length === opt.id
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
                data-testid={`length-option-${opt.id}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={onConfirm}
          disabled={disabled || isLoading}
          className="w-full"
          size="lg"
          data-testid="button-confirm"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 ml-2 animate-spin" />
              מעבד...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 ml-2" />
              אישור
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}
