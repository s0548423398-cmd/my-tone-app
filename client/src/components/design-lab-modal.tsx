import { useState, useRef, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { FileText, FileDown, Printer, Loader2, Check } from "lucide-react";

interface DesignLabModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  text: string;
  toneLabel?: string;
}

type TemplateId = "formal" | "greeting" | "blank" | "modern";
type FontId = "assistant" | "rubik" | "frank" | "secular" | "miriam";

const templates: { id: TemplateId; label: string; description: string }[] = [
  { id: "formal", label: "מכתב רשמי", description: "כותרות מקצועיות, ריווח שורות ושוליים רשמיים" },
  { id: "greeting", label: "כרטיס ברכה", description: "מסגרות דקורטיביות, יישור מרכזי ועיצוב אמנותי" },
  { id: "blank", label: "דף חלק (נקי)", description: "דף לבן נקי למראה מינימליסטי" },
  { id: "modern", label: "מודרני", description: "כותרות בולטות ופריסה עכשווית" },
];

const fonts: { id: FontId; label: string; family: string }[] = [
  { id: "assistant", label: "אסיסטנט (סנס-סריף)", family: "'Assistant', sans-serif" },
  { id: "rubik", label: "רוביק (מודרני)", family: "'Rubik', sans-serif" },
  { id: "frank", label: "פרנק רוהל (רשמי)", family: "'Frank Ruhl Libre', serif" },
  { id: "secular", label: "סקולר וואן (בולט)", family: "'Secular One', sans-serif" },
  { id: "miriam", label: "מרים (קלאסי)", family: "'Miriam Libre', serif" },
];

function getTemplateStyles(templateId: TemplateId): React.CSSProperties {
  const base: React.CSSProperties = {
    direction: "rtl",
    textAlign: "right",
    unicodeBidi: "plaintext" as any,
    whiteSpace: "pre-wrap",
    wordWrap: "break-word",
  };

  switch (templateId) {
    case "formal":
      return {
        ...base,
        padding: "48px 56px",
        lineHeight: "2",
        borderTop: "3px solid #0A5C99",
        borderBottom: "1px solid #ccc",
        background: "#fff",
        color: "#1a1a1a",
      };
    case "greeting":
      return {
        ...base,
        padding: "40px 48px",
        lineHeight: "2.2",
        textAlign: "center",
        border: "3px double #0A5C99",
        borderRadius: "12px",
        background: "linear-gradient(135deg, #f8fbff 0%, #eef4ff 100%)",
        color: "#1a1a1a",
      };
    case "blank":
      return {
        ...base,
        padding: "40px 48px",
        lineHeight: "1.8",
        background: "#fff",
        color: "#1a1a1a",
      };
    case "modern":
      return {
        ...base,
        padding: "36px 44px",
        lineHeight: "1.9",
        borderRight: "4px solid #0A5C99",
        background: "#fff",
        color: "#1a1a1a",
      };
  }
}

function getPreviewTitle(templateId: TemplateId, toneLabel?: string): string | null {
  switch (templateId) {
    case "formal":
      return toneLabel ? `${toneLabel}` : "מכתב";
    case "modern":
      return toneLabel || null;
    default:
      return null;
  }
}

function getTitleStyle(templateId: TemplateId): React.CSSProperties {
  switch (templateId) {
    case "formal":
      return {
        fontSize: "18px",
        fontWeight: "700",
        marginBottom: "20px",
        paddingBottom: "10px",
        borderBottom: "1px solid #ddd",
        color: "#0A5C99",
        textAlign: "right",
      };
    case "modern":
      return {
        fontSize: "22px",
        fontWeight: "800",
        marginBottom: "16px",
        color: "#0A5C99",
        textAlign: "right",
        letterSpacing: "-0.5px",
      };
    default:
      return {};
  }
}

function getDateString(): string {
  const now = new Date();
  const day = now.getDate();
  const months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
  return `${day} ב${months[now.getMonth()]} ${now.getFullYear()}`;
}

export default function DesignLabModal({ open, onOpenChange, text, toneLabel }: DesignLabModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>("formal");
  const [selectedFont, setSelectedFont] = useState<FontId>("assistant");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingWord, setExportingWord] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const currentFont = fonts.find(f => f.id === selectedFont)!;
  const templateStyles = getTemplateStyles(selectedTemplate);
  const title = getPreviewTitle(selectedTemplate, toneLabel);
  const titleStyle = getTitleStyle(selectedTemplate);

  const handleExportPdf = useCallback(async () => {
    if (!previewRef.current) return;
    setExportingPdf(true);
    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const element = previewRef.current;
      const opt = {
        margin: 10,
        filename: "document.pdf",
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait" as const,
        },
      };
      await html2pdf().set(opt).from(element).save();
      toast({ title: "הקובץ הורד!", description: "קובץ ה-PDF נשמר בהצלחה" });
    } catch (err) {
      toast({ title: "שגיאה", description: "לא ניתן ליצור קובץ PDF", variant: "destructive" });
    } finally {
      setExportingPdf(false);
    }
  }, [toast]);

  const handleExportWord = useCallback(async () => {
    setExportingWord(true);
    try {
      const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle } = await import("docx");
      const { saveAs } = await import("file-saver");

      const isCenter = selectedTemplate === "greeting";
      const alignment = isCenter ? AlignmentType.CENTER : AlignmentType.RIGHT;

      const paragraphs: InstanceType<typeof Paragraph>[] = [];

      if (title) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: title,
                bold: true,
                size: 32,
                font: currentFont.family.replace(/'/g, "").split(",")[0].trim(),
                color: "0A5C99",
                rightToLeft: true,
              }),
            ],
            alignment,
            spacing: { after: 300 },
            bidirectional: true,
          })
        );
      }

      if (selectedTemplate === "formal") {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: getDateString(),
                size: 20,
                font: currentFont.family.replace(/'/g, "").split(",")[0].trim(),
                color: "666666",
                rightToLeft: true,
              }),
            ],
            alignment: AlignmentType.RIGHT,
            spacing: { after: 400 },
            bidirectional: true,
          })
        );
      }

      const lines = text.split("\n");
      lines.forEach(line => {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line || " ",
                size: 24,
                font: currentFont.family.replace(/'/g, "").split(",")[0].trim(),
                rightToLeft: true,
              }),
            ],
            alignment,
            spacing: { line: 360 },
            bidirectional: true,
          })
        );
      });

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                margin: {
                  top: 1440,
                  right: 1440,
                  bottom: 1440,
                  left: 1440,
                },
              },
            },
            children: paragraphs,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, "document.docx");
      toast({ title: "הקובץ הורד!", description: "קובץ ה-Word נשמר בהצלחה" });
    } catch (err) {
      toast({ title: "שגיאה", description: "לא ניתן ליצור קובץ Word", variant: "destructive" });
    } finally {
      setExportingWord(false);
    }
  }, [text, selectedTemplate, currentFont, title, toast]);

  const handlePrint = useCallback(() => {
    if (!previewRef.current) return;
    const printContent = previewRef.current.innerHTML;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast({ title: "שגיאה", description: "לא ניתן לפתוח חלון הדפסה", variant: "destructive" });
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="he" dir="rtl">
      <head>
        <meta charset="UTF-8" />
        <title>הדפסה</title>
        <link href="https://fonts.googleapis.com/css2?family=Assistant:wght@200..800&family=Heebo:wght@100..900&family=Rubik:wght@300..900&family=Frank+Ruhl+Libre:wght@300..900&family=Secular+One&family=Miriam+Libre:wght@400;700&display=swap" rel="stylesheet">
        <style>
          @page { margin: 20mm; }
          body {
            direction: rtl;
            margin: 0;
            padding: 20px;
            font-family: ${currentFont.family};
          }
          * { box-sizing: border-box; }
        </style>
      </head>
      <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  }, [currentFont]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#0A5C99] dark:text-blue-400 text-right" data-testid="title-design-lab">
            עיצוב והפקה
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6 mt-4">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">בחר תבנית</h3>
              <div className="space-y-2">
                {templates.map(tmpl => (
                  <button
                    key={tmpl.id}
                    onClick={() => setSelectedTemplate(tmpl.id)}
                    className={`w-full text-right p-3 rounded-md border transition-colors ${
                      selectedTemplate === tmpl.id
                        ? "border-[#0A5C99] bg-blue-50/70 dark:bg-blue-900/20 dark:border-blue-500"
                        : "border-border hover-elevate"
                    }`}
                    data-testid={`button-template-${tmpl.id}`}
                  >
                    <span className={`text-sm font-semibold block ${
                      selectedTemplate === tmpl.id ? "text-[#0A5C99] dark:text-blue-400" : "text-foreground"
                    }`}>
                      {tmpl.label}
                    </span>
                    <span className="text-xs text-muted-foreground block mt-0.5">{tmpl.description}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2">בחר גופן</h3>
              <Select value={selectedFont} onValueChange={(v) => setSelectedFont(v as FontId)}>
                <SelectTrigger data-testid="select-font">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fonts.map(f => (
                    <SelectItem key={f.id} value={f.id} data-testid={`option-font-${f.id}`}>
                      <span style={{ fontFamily: f.family }}>{f.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                onClick={handleExportPdf}
                disabled={exportingPdf}
                className="w-full bg-[#0A5C99] text-white border-[#0A5C99]"
                data-testid="button-export-pdf"
              >
                {exportingPdf ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : <FileDown className="h-4 w-4 ml-2" />}
                הורדה כ-PDF
              </Button>
              <Button
                onClick={handleExportWord}
                disabled={exportingWord}
                variant="outline"
                className="w-full text-[#0A5C99] dark:text-blue-400 border-[#0A5C99]/30 dark:border-blue-400/30"
                data-testid="button-export-word"
              >
                {exportingWord ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : <FileText className="h-4 w-4 ml-2" />}
                הורדה כ-Word
              </Button>
              <Button
                onClick={handlePrint}
                variant="outline"
                className="w-full"
                data-testid="button-print"
              >
                <Printer className="h-4 w-4 ml-2" />
                הדפסה במדפסת
              </Button>
            </div>
          </div>

          <div className="border rounded-md bg-muted/30 dark:bg-muted/10 p-4">
            <p className="text-xs text-muted-foreground mb-3 text-center">תצוגה מקדימה</p>
            <div
              ref={previewRef}
              style={{
                ...templateStyles,
                fontFamily: currentFont.family,
                fontSize: "14px",
                minHeight: "400px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              }}
              data-testid="design-preview"
            >
              {selectedTemplate === "formal" && (
                <div style={{ fontSize: "12px", color: "#888", marginBottom: "16px", textAlign: "left" }}>
                  {getDateString()}
                </div>
              )}
              {title && (
                <div style={titleStyle}>{title}</div>
              )}
              <div>{text}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
