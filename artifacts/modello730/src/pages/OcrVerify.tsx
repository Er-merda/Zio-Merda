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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  FileText, CheckCircle2, AlertCircle, Loader2, ScanLine,
  ArrowRight, XCircle, Info, ShieldCheck, Users
} from "lucide-react";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

interface Dependent { id: number; nome: string; cognome: string; codiceFiscale: string; eta: number; }
function useDependents() {
  const [deps, setDeps] = useState<Dependent[]>([]);
  useEffect(() => {
    fetch(`${BASE_URL}/api/dependents`).then(r => r.ok ? r.json() : []).then(setDeps).catch(() => {});
  }, []);
  return deps;
}

const expenseSchema = z.object({
  description: z.string().min(2, "Descrizione obbligatoria"),
  amount: z.coerce.number().min(0.01, "Importo non valido"),
  expenseDate: z.string().optional(),
  codiceFiscale: z.string().optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ValidationResult {
  expenseId: number;
  isValid: boolean;
  fiscalType: string;
  deductibleAmount: number;
  maxLimit: number | null;
  percentage: number | null;
  message: string;
  ocrMismatch: boolean;
  ocrMismatchDetails: string | null;
  categoryCheck?: { isCorrectCategory: boolean; severity: string; message: string; suggestedCategory?: string };
  requiredDocs?: string[];
  quadro730?: string;
}

export default function OcrVerify() {
  const [, params] = useRoute("/ocr/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const documentId = parseInt(params?.id || "0", 10);

  const { data: doc, isLoading: isDocLoading } = useGetDocument(documentId, { query: { enabled: !!documentId } });
  const runOcrMutation = useRunOcr();
  const createExpenseMutation = useCreateExpense();
  const validateMutation = useValidateExpense();

  const [ocrResult, setOcrResult] = useState<any>(null);
  const [isExtracting, setIsExtracting] = useState(true);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [showValidation, setShowValidation] = useState(false);

  const deps = useDependents();
  const [forChild, setForChild] = useState(false);
  const [childCf, setChildCf] = useState("");
  const [splitPct, setSplitPct] = useState(50);

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { description: "", amount: 0, expenseDate: "", codiceFiscale: "" }
  });

  useEffect(() => {
    async function processOcr() {
      if (!doc) return;
      if (doc.status === 'pending' || doc.status === 'ocr_processing') {
        try {
          const result = await runOcrMutation.mutateAsync({ id: documentId });
          setOcrResult(result);
          if (result.extractedAmount) form.setValue("amount", result.extractedAmount);
          if (result.extractedDescription) form.setValue("description", result.extractedDescription);
          if (result.extractedDate) form.setValue("expenseDate", result.extractedDate.split('T')[0]);
          if (result.extractedCodiceFiscale) form.setValue("codiceFiscale", result.extractedCodiceFiscale);
          setIsExtracting(false);
          toast({ title: "Analisi completata", description: "Verifica e correggi i dati estratti se necessario." });
        } catch {
          setIsExtracting(false);
          toast({ title: "Analisi completata", description: "Inserisci i dati manualmente.", variant: "destructive" });
        }
      } else {
        setIsExtracting(false);
      }
    }
    processOcr();
  }, [doc]);

  const onSubmit = async (values: ExpenseFormValues) => {
    if (!doc) return;
    try {
      const expense = await createExpenseMutation.mutateAsync({
        data: {
          documentId: doc.id,
          category: doc.category,
          description: values.description,
          amount: values.amount,
          expenseDate: values.expenseDate || null,
          codiceFiscale: values.codiceFiscale || null,
          ocrAmount: ocrResult?.extractedAmount ?? null,
          ocrDescription: ocrResult?.extractedDescription ?? null,
          childCodiceFiscale: forChild && childCf ? childCf.toUpperCase() : null,
          splitPercentage: forChild ? splitPct : 100,
        } as any
      });

      const result = await validateMutation.mutateAsync({ id: expense.id }) as unknown as ValidationResult;
      setValidationResult(result);
      setShowValidation(true);

      if (result.isValid) {
        toast({ title: "✅ Spesa accettata", description: result.message });
      } else {
        toast({ title: "⚠️ Attenzione", description: result.message, variant: "destructive" });
      }
    } catch {
      toast({ title: "Errore", description: "Errore durante il salvataggio.", variant: "destructive" });
    }
  };

  const renderHighlightedText = (text: string, keywords: string[] = []) => {
    if (!text) return <span>Nessun testo rilevato.</span>;
    if (keywords.length === 0) return <span>{text}</span>;
    const regex = new RegExp(`(${keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    const parts = text.split(regex);
    return <>{parts.map((part, i) =>
      keywords.some(k => k.toLowerCase() === part.toLowerCase())
        ? <mark key={i} className="bg-yellow-200 text-yellow-900 px-0.5 rounded">{part}</mark>
        : <span key={i}>{part}</span>
    )}</>;
  };

  if (isDocLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  if (!doc) return <div>Documento non trovato</div>;

  const categoryLabel = doc.category.replace(/_/g, ' ');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/upload")} className="px-2">← Indietro</Button>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Verifica Dati OCR</h1>
          <p className="text-sm text-muted-foreground">Controlla i dati estratti e confermali prima di salvare</p>
        </div>
      </div>

      {/* Validation result overlay */}
      {showValidation && validationResult && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          {validationResult.isValid ? (
            <div className="rounded-xl border border-green-300 bg-green-50 p-5 space-y-3">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-green-600 shrink-0" />
                <div>
                  <div className="font-bold text-green-800 text-lg">✅ Spesa validata correttamente</div>
                  <div className="text-sm text-green-700">{validationResult.message}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                <div className="bg-white rounded-lg p-3 border border-green-200 text-center">
                  <div className="text-xs text-muted-foreground">Risparmio fiscale</div>
                  <div className="text-xl font-bold text-green-700">€{validationResult.deductibleAmount.toFixed(2)}</div>
                </div>
                <div className="bg-white rounded-lg p-3 border border-green-200 text-center">
                  <div className="text-xs text-muted-foreground">Tipo</div>
                  <div className="text-sm font-bold capitalize">{validationResult.fiscalType}</div>
                </div>
                {validationResult.percentage && (
                  <div className="bg-white rounded-lg p-3 border border-green-200 text-center">
                    <div className="text-xs text-muted-foreground">Percentuale</div>
                    <div className="text-sm font-bold">{validationResult.percentage}%</div>
                  </div>
                )}
                {validationResult.quadro730 && (
                  <div className="bg-white rounded-lg p-3 border border-green-200 text-center">
                    <div className="text-xs text-muted-foreground">Quadro 730</div>
                    <div className="text-sm font-bold">{validationResult.quadro730}</div>
                  </div>
                )}
              </div>
              {validationResult.requiredDocs && validationResult.requiredDocs.length > 0 && (
                <div className="text-xs text-green-700 flex items-start gap-1 mt-1">
                  <Info className="w-3 h-3 mt-0.5 shrink-0" />
                  <span><b>Documenti necessari: </b>{validationResult.requiredDocs.join(", ")}</span>
                </div>
              )}
              <Button className="w-full mt-2" onClick={() => setLocation("/expenses")}>
                Vai alle Spese <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-red-300 bg-red-50 p-5 space-y-3">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-600 shrink-0" />
                <div>
                  <div className="font-bold text-red-800 text-lg">⚠️ Operazione non riuscita</div>
                  <div className="text-sm text-red-700">{validationResult.message}</div>
                </div>
              </div>

              {validationResult.ocrMismatch && validationResult.ocrMismatchDetails && (
                <Alert className="border-orange-200 bg-orange-50">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertTitle className="text-orange-800">Discrepanza importo</AlertTitle>
                  <AlertDescription className="text-orange-700 text-xs mt-1">{validationResult.ocrMismatchDetails}</AlertDescription>
                </Alert>
              )}

              {validationResult.categoryCheck && validationResult.categoryCheck.severity !== "ok" && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertTitle className="text-red-800">Categoria non corretta</AlertTitle>
                  <AlertDescription className="text-red-700 text-xs mt-1">{validationResult.categoryCheck.message}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-3 mt-2">
                <Button variant="outline" className="flex-1" onClick={() => { setShowValidation(false); setValidationResult(null); }}>
                  Correggi i dati
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => setLocation("/upload")}>
                  Cambia categoria
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {!showValidation && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left: Document Viewer */}
          <Card className="border-border/50 shadow-sm overflow-hidden flex flex-col sticky top-24" style={{ maxHeight: "70vh" }}>
            <CardHeader className="bg-gray-50/50 border-b border-border/50 py-3">
              <CardTitle className="text-sm flex items-center justify-between gap-2">
                <span className="truncate">{doc.fileName}</span>
                <Badge variant="outline" className="shrink-0 text-xs">{categoryLabel}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 bg-gray-100 flex items-center justify-center overflow-auto">
              {doc.fileType === 'pdf' ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
                  <FileText className="w-12 h-12 mb-3 opacity-50" />
                  <p className="text-sm font-medium">File PDF</p>
                  <p className="text-xs mt-1">Usa un visualizzatore esterno per verificare il documento</p>
                </div>
              ) : (
                <img src={`data:image/jpeg;base64,${doc.fileData}`} alt="Documento" className="max-w-full h-auto object-contain" />
              )}
            </CardContent>
          </Card>

          {/* Right: OCR + Form */}
          <div className="space-y-5">
            {/* OCR text panel */}
            <Card className="border-border/50 shadow-sm border-t-4 border-t-primary">
              <CardHeader className="py-3">
                <div className="flex items-center gap-3">
                  {isExtracting
                    ? <div className="bg-blue-100 p-2 rounded-full"><ScanLine className="w-4 h-4 text-primary animate-pulse" /></div>
                    : <div className="bg-green-100 p-2 rounded-full"><CheckCircle2 className="w-4 h-4 text-green-600" /></div>
                  }
                  <div>
                    <CardTitle className="text-base">{isExtracting ? "Analisi OCR in corso..." : "Testo estratto"}</CardTitle>
                    <CardDescription className="text-xs">
                      {isExtracting
                        ? "Il motore AI sta leggendo il documento..."
                        : `Affidabilità: ${ocrResult?.confidence ? `${Math.round(ocrResult.confidence)}%` : "n/d"} · Parole chiave trovate: ${ocrResult?.keywords?.length || 0}`
                      }
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isExtracting ? (
                  <div className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-[80%]" /><Skeleton className="h-4 w-[60%]" /></div>
                ) : (
                  <>
                    <div className="bg-gray-50 rounded-xl p-3 border border-border/50 max-h-36 overflow-y-auto text-xs leading-relaxed whitespace-pre-wrap font-mono text-gray-700">
                      {renderHighlightedText(ocrResult?.rawText || "Nessun testo leggibile trovato.", ocrResult?.keywords)}
                    </div>
                    {ocrResult?.keywords?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {ocrResult.keywords.map((kw: string) => (
                          <span key={kw} className="text-xs bg-yellow-100 text-yellow-800 border border-yellow-200 px-2 py-0.5 rounded-full">{kw}</span>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Manual entry form */}
            <Card className="border-border/50 shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Conferma dati spesa</CardTitle>
                <CardDescription className="text-xs">Correggi eventuali errori di lettura prima di salvare nel 730.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="description" className="text-sm">Descrizione spesa *</Label>
                    <Input
                      id="description"
                      data-testid="input-description"
                      placeholder="es. Visita cardiologica, Farmaci, Scontrino farmacia..."
                      className="h-10"
                      {...form.register("description")}
                    />
                    {form.formState.errors.description && (
                      <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="amount" className="text-sm">Importo (€) *</Label>
                      <Input
                        id="amount"
                        data-testid="input-amount"
                        type="number"
                        step="0.01"
                        className="h-10 font-mono"
                        {...form.register("amount")}
                      />
                      {form.formState.errors.amount && (
                        <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="expenseDate" className="text-sm">Data documento</Label>
                      <Input id="expenseDate" type="date" className="h-10" {...form.register("expenseDate")} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="codiceFiscale" className="text-sm">Codice fiscale (se presente)</Label>
                    <Input
                      id="codiceFiscale"
                      placeholder="opzionale"
                      className="h-10 font-mono uppercase"
                      {...form.register("codiceFiscale")}
                    />
                  </div>

                  {/* Real-time importo mismatch warning */}
                  {ocrResult?.extractedAmount && Math.abs(form.watch('amount') - ocrResult.extractedAmount) > 0.5 && (
                    <Alert className="border-orange-200 bg-orange-50 py-2">
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                      <AlertDescription className="text-xs text-orange-700">
                        <b>Discrepanza importo:</b> L'OCR ha rilevato <b>€{ocrResult.extractedAmount.toFixed(2)}</b>. Assicurati che l'importo inserito sia corretto.
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Figlio a carico toggle */}
                  <div className="border border-border rounded-xl p-3 space-y-3 bg-gray-50">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 accent-primary"
                        checked={forChild}
                        onChange={e => setForChild(e.target.checked)}
                      />
                      <Users className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">Questa spesa è per un figlio/familiare a carico</span>
                    </label>

                    {forChild && (
                      <div className="space-y-3 pt-1">
                        {deps.length > 0 ? (
                          <div className="space-y-1">
                            <Label className="text-xs">Seleziona familiare</Label>
                            <select
                              className="w-full h-9 border border-border rounded-lg text-sm px-2 bg-white"
                              value={childCf}
                              onChange={e => setChildCf(e.target.value)}
                            >
                              <option value="">-- Seleziona --</option>
                              {deps.map(d => (
                                <option key={d.id} value={d.codiceFiscale}>
                                  {d.nome} {d.cognome} (CF: {d.codiceFiscale}, {d.eta} anni)
                                </option>
                              ))}
                              <option value="__manuale__">Inserisci CF manualmente</option>
                            </select>
                          </div>
                        ) : null}

                        {(deps.length === 0 || childCf === "__manuale__") && (
                          <div className="space-y-1">
                            <Label className="text-xs">Codice fiscale del familiare</Label>
                            <Input
                              className="h-9 text-sm font-mono uppercase"
                              placeholder="es. RSSMRI80A01H501Q"
                              value={childCf === "__manuale__" ? "" : childCf}
                              onChange={e => setChildCf(e.target.value.toUpperCase())}
                            />
                          </div>
                        )}

                        <div className="space-y-1">
                          <Label className="text-xs">Percentuale attribuita a questo dichiarante: {splitPct}%</Label>
                          <input
                            type="range" min="0" max="100" step="5"
                            value={splitPct}
                            onChange={e => setSplitPct(Number(e.target.value))}
                            className="w-full accent-primary"
                          />
                          <p className="text-xs text-muted-foreground">
                            Ripartizione standard: 50% per genitore. L'altro genitore dichiara il restante {100 - splitPct}%.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    data-testid="button-validate"
                    type="submit"
                    size="lg"
                    className="w-full h-11 text-base mt-2 shadow-md"
                    disabled={createExpenseMutation.isPending || validateMutation.isPending || isExtracting}
                  >
                    {(createExpenseMutation.isPending || validateMutation.isPending) ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Validazione fiscale in corso...</>
                    ) : (
                      <>Salva e Valida Fiscalmente <ArrowRight className="ml-2 w-4 h-4" /></>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
