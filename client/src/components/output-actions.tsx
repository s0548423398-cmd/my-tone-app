import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Copy, Check, MessageCircle, Globe, Loader2, Star } from "lucide-react";

interface OutputActionsProps {
  text: string;
  onFavorite?: () => void;
  isFavorite?: boolean;
  showFavorite?: boolean;
  showEnglishPolisher?: boolean;
  onEnglishResult?: (text: string) => void;
  style?: "professional" | "casual";
  testIdSuffix?: string;
}

export default function OutputActions({
  text,
  onFavorite,
  isFavorite = false,
  showFavorite = true,
  showEnglishPolisher = true,
  onEnglishResult,
  style = "professional",
  testIdSuffix = "",
}: OutputActionsProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const polishMutation = useMutation({
    mutationFn: async (payload: { text: string; style: string }) => {
      const res = await apiRequest("POST", "/api/polish-english", payload);
      return res.json();
    },
    onSuccess: (data: { text: string }) => {
      onEnglishResult?.(data.text);
      toast({ title: "תורגם לאנגלית", description: "הטקסט תורגם ושופר לאנגלית מקצועית" });
    },
    onError: (error: Error) => {
      toast({ title: "שגיאה", description: error.message || "אירעה שגיאה בתרגום", variant: "destructive" });
    },
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "הטקסט הועתק!" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "שגיאה", description: "לא ניתן להעתיק", variant: "destructive" });
    }
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handlePolish = () => {
    if (text.trim()) {
      polishMutation.mutate({ text: text.trim(), style });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mt-3" dir="rtl">
      <Button
        variant="default"
        size="sm"
        onClick={handleWhatsApp}
        className="bg-green-600 dark:bg-green-700 text-white border-green-600 dark:border-green-700"
        data-testid={`button-share-whatsapp${testIdSuffix}`}
      >
        <MessageCircle className="h-4 w-4 ml-1.5" />
        שלח בוואטסאפ
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopy}
        data-testid={`button-copy-output${testIdSuffix}`}
      >
        {copied ? <Check className="h-4 w-4 ml-1.5" /> : <Copy className="h-4 w-4 ml-1.5" />}
        {copied ? "הועתק!" : "העתק"}
      </Button>
      {showEnglishPolisher && (
        <Button
          variant="outline"
          size="sm"
          onClick={handlePolish}
          disabled={polishMutation.isPending || !text.trim()}
          data-testid={`button-polish-english${testIdSuffix}`}
        >
          {polishMutation.isPending ? (
            <Loader2 className="h-4 w-4 ml-1.5 animate-spin" />
          ) : (
            <Globe className="h-4 w-4 ml-1.5" />
          )}
          שפר לאנגלית
        </Button>
      )}
      {showFavorite && onFavorite && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onFavorite}
          data-testid={`button-toggle-favorite${testIdSuffix}`}
        >
          <Star className={`h-4 w-4 ${isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
        </Button>
      )}
    </div>
  );
}
