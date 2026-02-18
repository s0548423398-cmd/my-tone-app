import { useState } from "react";
import { writingStyles, lengthOptions, type LengthOption } from "@/lib/styles";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles } from "lucide-react";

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
            {writingStyles.map((style) => {
              const isSelected = selectedStyles.includes(style.id);
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => toggleStyle(style.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-blue-100 border-blue-400 text-blue-800 dark:bg-blue-900/50 dark:border-blue-500 dark:text-blue-200"
                      : "bg-muted/50 border-transparent text-muted-foreground"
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
