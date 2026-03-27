import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { 
  useGetDocument, 
  useRunOcr,
  useCreateExpense,
  useValidateExpense
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ScanLine,
  ArrowRight
} from "lucide-react";

const expenseSchema = z.object({
  description: z.string().min(2, "Descrizione obbligatoria"),
  amount: z.coerce.number().min(0.01, "Importo non valido"),
  expenseDate: z.string().optional(),
  codiceFiscale: z.string().optional()
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

export default function OcrVerify() {
  const [, params] = useRoute("/ocr/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const documentId = parseInt(params?.id || "0", 10);

  const { data: doc, isLoading: isDocLoading } = useGetDocument(documentId, {
    query: { enabled: !!documentId }
  });

  const runOcrMutation = useRunOcr();
  const createExpenseMutation = useCreateExpense();
  const validateMutation = useValidateExpense();

  const [ocrResult, setOcrResult] = useState<any>(null);
  const [isExtracting, setIsExtracting] = useState(true);

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: "",
      amount: 0,
      expenseDate: "",
      codiceFiscale: ""
    }
  });

  // Run OCR automatically on load if needed
  useEffect(() => {
    async function processOcr() {
      if (doc && (doc.status === 'pending' || doc.status === 'ocr_processing')) {
        try {
          const result = await runOcrMutation.mutateAsync({ id: documentId });
          setOcrResult(result);
          
          // Pre-fill form
          if (result.extractedAmount) form.setValue("amount", result.extractedAmount);
          if (result.extractedDescription) form.setValue("description", result.extractedDescription);
          if (result.extractedDate) form.setValue("expenseDate", result.extractedDate.split('T')[0]);
          if (result.extractedCodiceFiscale) form.setValue("codiceFiscale", result.extractedCodiceFiscale);
          
          setIsExtracting(false);
          toast({ title: "Estrazione completata", description: "Verifica i dati estratti prima di salvare." });
        } catch (error) {
          setIsExtracting(false);
          toast({ title: "Errore OCR", description: "Impossibile estrarre i dati automaticamente.", variant: "destructive" });
        }
      } else if (doc && doc.status === 'ocr_done') {
        // If already done, we would ideally fetch the existing OCR result.
        // For this UI, we'll just set it to manual mode if no result in state.
        setIsExtracting(false);
      }
    }
    processOcr();
  }, [doc]);

  const onSubmit = async (values: ExpenseFormValues) => {
    if (!doc) return;
    
    try {
      // 1. Create Expense
      const expense = await createExpenseMutation.mutateAsync({
        data: {
          documentId: doc.id,
          category: doc.category,
          description: values.description,
          amount: values.amount,
          expenseDate: values.expenseDate || null,
          codiceFiscale: values.codiceFiscale || null,
          ocrAmount: ocrResult?.extractedAmount,
          ocrDescription: ocrResult?.extractedDescription
        }
      });

      // 2. Validate Fiscal Rules
      await validateMutation.mutateAsync({ id: expense.id });

      toast({
        title: "Spesa salvata e validata!",
        description: "Il documento è stato inserito correttamente nel tuo 730.",
      });

      setLocation("/expenses");
    } catch (error) {
      toast({
        title: "Errore",
        description: "Si è verificato un errore durante il salvataggio.",
        variant: "destructive"
      });
    }
  };

  const renderHighlightedText = (text: string, keywords: string[] = []) => {
    if (!text) return "Nessun testo rilevato.";
    if (keywords.length === 0) return text;
    
    // Simple highlighting logic
    const regex = new RegExp(`(${keywords.join('|')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, i) => {
      if (keywords.some(k => k.toLowerCase() === part.toLowerCase())) {
        return <mark key={i} className="bg-yellow-200 text-yellow-900 px-1 rounded">{part}</mark>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  if (isDocLoading) {
    return <div className="flex items-center justify-center h-[60vh]"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  }

  if (!doc) return <div>Documento non trovato</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/upload")} className="px-2">
          ← Indietro
        </Button>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Verifica Dati OCR</h1>
          <p className="text-sm text-muted-foreground">Controlla che i dati estratti corrispondano al documento originale</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Side: Document Viewer */}
        <Card className="border-border/50 shadow-sm overflow-hidden flex flex-col h-[70vh] sticky top-24">
          <CardHeader className="bg-gray-50/50 border-b border-border/50 py-4">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="truncate pr-4">{doc.fileName}</span>
              <Badge variant="outline" className="shrink-0">{doc.category.replace(/_/g, ' ')}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 bg-gray-100 flex items-center justify-center overflow-auto relative">
            {doc.fileType === 'pdf' ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <FileText className="w-16 h-16 mb-4 opacity-50" />
                <p>Anteprima PDF non disponibile</p>
                <p className="text-xs">Usa un visualizzatore esterno per controllare i dati.</p>
              </div>
            ) : (
              <img 
                src={`data:image/jpeg;base64,${doc.fileData}`} 
                alt="Document Preview" 
                className="max-w-full h-auto object-contain"
              />
            )}
          </CardContent>
        </Card>

        {/* Right Side: Extraction & Form */}
        <div className="space-y-6">
          {/* OCR Status Panel */}
          <Card className="border-border/50 shadow-sm border-t-4 border-t-primary">
            <CardHeader className="py-4">
              <div className="flex items-center gap-3">
                {isExtracting ? (
                  <div className="bg-blue-100 p-2 rounded-full"><ScanLine className="w-5 h-5 text-primary animate-pulse" /></div>
                ) : (
                  <div className="bg-green-100 p-2 rounded-full"><CheckCircle2 className="w-5 h-5 text-green-600" /></div>
                )}
                <div>
                  <CardTitle className="text-lg">Analisi Intelligente</CardTitle>
                  <CardDescription>
                    {isExtracting ? "Il motore AI sta leggendo il documento..." : `Estrazione completata con confidenza ${ocrResult?.confidence ? Math.round(ocrResult.confidence * 100) : 95}%`}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isExtracting ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[90%]" />
                  <Skeleton className="h-4 w-[60%]" />
                </div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-4 border border-border/50 max-h-48 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap font-mono text-gray-700">
                  {renderHighlightedText(ocrResult?.rawText || "Nessun testo leggibile trovato.", ocrResult?.keywords)}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Verification Form */}
          <Card className="border-border/50 shadow-md">
            <CardHeader>
              <CardTitle>Conferma Dati Spesa</CardTitle>
              <CardDescription>Correggi eventuali errori di lettura prima di salvare nel 730.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="description">Descrizione Spesa *</Label>
                  <div className="relative">
                    <Input 
                      id="description" 
                      placeholder="es. Visita specialistica, Farmaci..." 
                      className="h-11"
                      {...form.register("description")} 
                    />
                    {ocrResult?.extractedDescription && form.watch('description') !== ocrResult.extractedDescription && (
                      <span className="absolute right-3 top-3 text-xs text-orange-500 font-medium">Modificato</span>
                    )}
                  </div>
                  {form.formState.errors.description && (
                    <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Importo (€) *</Label>
                    <Input 
                      id="amount" 
                      type="number" 
                      step="0.01" 
                      className="h-11 font-mono text-lg"
                      {...form.register("amount")} 
                    />
                    {form.formState.errors.amount && (
                      <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expenseDate">Data Documento</Label>
                    <Input 
                      id="expenseDate" 
                      type="date" 
                      className="h-11"
                      {...form.register("expenseDate")} 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="codiceFiscale">Codice Fiscale Presente</Label>
                  <Input 
                    id="codiceFiscale" 
                    placeholder="Il tuo CF (opzionale)" 
                    className="h-11 font-mono uppercase"
                    {...form.register("codiceFiscale")} 
                  />
                </div>

                {/* Validation Warnings based on current input vs OCR */}
                {ocrResult?.extractedAmount && form.watch('amount') != ocrResult.extractedAmount && (
                  <Alert variant="destructive" className="bg-red-50 text-red-900 border-red-200">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertTitle>Attenzione: Discrepanza Importo</AlertTitle>
                    <AlertDescription className="text-xs mt-1">
                      L'AI aveva rilevato <b>€{ocrResult.extractedAmount}</b>. Assicurati che l'importo inserito sia corretto.
                    </AlertDescription>
                  </Alert>
                )}

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-12 text-base mt-6 shadow-md"
                  disabled={createExpenseMutation.isPending || isExtracting}
                >
                  {createExpenseMutation.isPending ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Salvataggio in corso...</>
                  ) : (
                    <>Salva e Valida Spesa <ArrowRight className="ml-2 w-5 h-5" /></>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
