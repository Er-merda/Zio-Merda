import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { useCreateDocument } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UploadCloud, File, X, Loader2, ChevronLeft, CheckCircle2, Info } from "lucide-react";

interface Subcategory {
  key: string;
  label: string;
  fiscalType: "detraibile" | "deducibile" | "non_valido";
  percentage: number;
  maxAmount?: number;
  franchise?: number;
  requiresTracciabilita: boolean;
  quadro730: string;
  notes?: string;
  requiredDocs: string[];
}

interface MacroCategory {
  key: string;
  label: string;
  icon: string;
  description: string;
  subcategories: Subcategory[];
}

const MACRO_CATEGORIES: MacroCategory[] = [
  {
    key: "sanitarie", label: "Spese Sanitarie", icon: "🏥",
    description: "Visite, farmaci, analisi e prestazioni mediche — Detrazione 19%, franchigia €129,11",
    subcategories: [
      { key: "medico_base", label: "Visita medica (medico di base)", fiscalType: "detraibile", percentage: 19, franchise: 129.11, requiresTracciabilita: true, quadro730: "E1", requiredDocs: ["Ricevuta fiscale del medico o fattura"] },
      { key: "specialistica", label: "Visita specialistica", fiscalType: "detraibile", percentage: 19, franchise: 129.11, requiresTracciabilita: true, quadro730: "E1", requiredDocs: ["Fattura o ricevuta del medico specialista"] },
      { key: "farmaci", label: "Farmaci (scontrino parlante)", fiscalType: "detraibile", percentage: 19, franchise: 129.11, requiresTracciabilita: false, quadro730: "E1", notes: "Necessario scontrino parlante con codice fiscale", requiredDocs: ["Scontrino parlante con CF e codice farmaco"] },
      { key: "analisi", label: "Analisi e diagnostica (radiologia, laboratorio)", fiscalType: "detraibile", percentage: 19, franchise: 129.11, requiresTracciabilita: false, quadro730: "E1", requiredDocs: ["Ricevuta SSN o fattura laboratorio"] },
      { key: "ricovero", label: "Ricovero e interventi chirurgici", fiscalType: "detraibile", percentage: 19, franchise: 129.11, requiresTracciabilita: true, quadro730: "E1", requiredDocs: ["Fattura ospedale/clinica"] },
      { key: "dispositivi_medici", label: "Dispositivi medici con marcatura CE", fiscalType: "detraibile", percentage: 19, franchise: 129.11, requiresTracciabilita: false, quadro730: "E1", notes: "Prodotto con marcatura CE come dispositivo medico", requiredDocs: ["Fattura con indicazione marcatura CE"] },
      { key: "terapie_riabilitative", label: "Fisioterapia e riabilitazione", fiscalType: "detraibile", percentage: 19, franchise: 129.11, requiresTracciabilita: true, quadro730: "E1", requiredDocs: ["Ricevuta o fattura del professionista sanitario"] },
      { key: "veterinarie", label: "Spese veterinarie", fiscalType: "detraibile", percentage: 19, franchise: 129.11, maxAmount: 550, requiresTracciabilita: true, quadro730: "E35", notes: "Limite massimo €550/anno", requiredDocs: ["Fattura del veterinario"] },
    ],
  },
  {
    key: "casa", label: "Casa e Immobili", icon: "🏠",
    description: "Mutui, ristrutturazioni e bonus edilizi",
    subcategories: [
      { key: "mutuo_acquisto", label: "Interessi mutuo acquisto abitazione principale", fiscalType: "detraibile", percentage: 19, maxAmount: 4000, requiresTracciabilita: true, quadro730: "E7", requiredDocs: ["Estratto conto mutuo con quota interessi, atto di acquisto"] },
      { key: "mutuo_costruzione", label: "Interessi mutuo costruzione abitazione principale", fiscalType: "detraibile", percentage: 19, maxAmount: 2582.28, requiresTracciabilita: true, quadro730: "E8", requiredDocs: ["Estratto conto mutuo costruzione"] },
      { key: "ristrutturazione", label: "Ristrutturazione edilizia (Bonus 50%)", fiscalType: "detraibile", percentage: 50, maxAmount: 96000, requiresTracciabilita: true, quadro730: "E41", requiredDocs: ["Fattura impresa, bonifico parlante, comunicazione ENEA"] },
      { key: "ecobonus", label: "Risparmio energetico (Ecobonus 65%)", fiscalType: "detraibile", percentage: 65, requiresTracciabilita: true, quadro730: "E61", requiredDocs: ["Fattura, bonifico parlante, asseverazione ENEA"] },
      { key: "superbonus", label: "Superbonus (70%)", fiscalType: "detraibile", percentage: 70, requiresTracciabilita: true, quadro730: "E61", requiredDocs: ["SAL certificato, asseverazione tecnica, visto conformità"] },
      { key: "sismabonus", label: "Interventi antisismici (Sismabonus)", fiscalType: "detraibile", percentage: 70, maxAmount: 96000, requiresTracciabilita: true, quadro730: "E41", requiredDocs: ["Fattura, bonifico parlante, attestazione sismica"] },
      { key: "bonus_mobili", label: "Bonus mobili ed elettrodomestici", fiscalType: "detraibile", percentage: 50, maxAmount: 5000, requiresTracciabilita: true, quadro730: "E57", requiredDocs: ["Fattura acquisto, bonifico o carta tracciabile"] },
      { key: "bonus_verde", label: "Bonus verde (giardini e terrazzi)", fiscalType: "detraibile", percentage: 36, maxAmount: 5000, requiresTracciabilita: true, quadro730: "E53", requiredDocs: ["Fattura giardiniere/impresa, pagamento tracciabile"] },
    ],
  },
  {
    key: "affitti", label: "Affitti", icon: "🏢",
    description: "Canoni di locazione e affitti agevolati",
    subcategories: [
      { key: "affitto_abitazione_principale", label: "Canone locazione abitazione principale", fiscalType: "detraibile", percentage: 19, maxAmount: 991, requiresTracciabilita: true, quadro730: "E71", requiredDocs: ["Contratto di locazione registrato, ricevute pagamento"] },
      { key: "affitto_concordato", label: "Canone concordato (4+4)", fiscalType: "detraibile", percentage: 19, maxAmount: 2000, requiresTracciabilita: true, quadro730: "E72", requiredDocs: ["Contratto concordato registrato"] },
      { key: "affitto_studenti", label: "Affitto studenti universitari fuori sede", fiscalType: "detraibile", percentage: 19, maxAmount: 2633, requiresTracciabilita: true, quadro730: "E33", notes: "Università almeno 100 km da residenza", requiredDocs: ["Contratto locazione, iscrizione università, distanza >100 km"] },
      { key: "affitto_giovani", label: "Affitto giovani under 31", fiscalType: "detraibile", percentage: 20, maxAmount: 2000, requiresTracciabilita: true, quadro730: "E71", notes: "Per under 31 con reddito <€15.493", requiredDocs: ["Contratto locazione, documento identità"] },
    ],
  },
  {
    key: "istruzione", label: "Istruzione e Formazione", icon: "🎓",
    description: "Spese scolastiche e universitarie — Detrazione 19%",
    subcategories: [
      { key: "infanzia_secondaria", label: "Scuola infanzia, primaria e secondaria", fiscalType: "detraibile", percentage: 19, maxAmount: 800, requiresTracciabilita: true, quadro730: "E8", requiredDocs: ["Ricevuta pagamento rette scolastiche"] },
      { key: "universita_pubblica", label: "Tasse universitarie (ateneo pubblico)", fiscalType: "detraibile", percentage: 19, requiresTracciabilita: true, quadro730: "E8", requiredDocs: ["Ricevuta pagamento tasse universitarie"] },
      { key: "universita_privata", label: "Tasse universitarie (ateneo privato)", fiscalType: "detraibile", percentage: 19, requiresTracciabilita: true, quadro730: "E8", notes: "Entro i limiti delle tasse degli atenei statali", requiredDocs: ["Ricevuta tasse, tabella MIUR per equiparazione"] },
      { key: "master_formazione", label: "Master e corsi post-laurea", fiscalType: "detraibile", percentage: 19, requiresTracciabilita: true, quadro730: "E8", requiredDocs: ["Ricevuta di pagamento, programma del corso"] },
      { key: "asilo_nido", label: "Asilo nido", fiscalType: "detraibile", percentage: 19, maxAmount: 632, requiresTracciabilita: true, quadro730: "E27", requiredDocs: ["Ricevuta pagamento rette nido"] },
    ],
  },
  {
    key: "sport_figli", label: "Sport e Attività Figli", icon: "⚽",
    description: "Attività sportive figli 5-18 anni — Det. 19%, max €210/figlio",
    subcategories: [
      { key: "iscrizione_sportiva", label: "Associazioni sportive dilettantistiche", fiscalType: "detraibile", percentage: 19, maxAmount: 210, requiresTracciabilita: true, quadro730: "E9", notes: "Figli di età 5-18 anni. Max €210 a figlio/anno", requiredDocs: ["Ricevuta associazione sportiva con CF figlio"] },
      { key: "palestre_piscine", label: "Palestre e piscine (figli 5-18 anni)", fiscalType: "detraibile", percentage: 19, maxAmount: 210, requiresTracciabilita: true, quadro730: "E9", requiredDocs: ["Ricevuta palestra/piscina con CF del figlio"] },
    ],
  },
  {
    key: "assicurazioni", label: "Assicurazioni", icon: "🛡️",
    description: "Polizze vita, infortuni e non autosufficienza — Det. 19%, max €530",
    subcategories: [
      { key: "polizza_vita_infortuni", label: "Polizza vita e infortuni", fiscalType: "detraibile", percentage: 19, maxAmount: 530, requiresTracciabilita: true, quadro730: "E36", requiredDocs: ["Attestazione del premio pagato dalla compagnia assicurativa"] },
      { key: "non_autosufficienza", label: "Polizza non autosufficienza (LTC)", fiscalType: "detraibile", percentage: 19, maxAmount: 1291.14, requiresTracciabilita: true, quadro730: "E36", notes: "Limite speciale €1.291,14", requiredDocs: ["Attestazione premio assicurativo per LTC"] },
    ],
  },
  {
    key: "contributi", label: "Contributi Previdenziali", icon: "🧾",
    description: "INPS, previdenza complementare e colf — Deducibili dal reddito",
    subcategories: [
      { key: "inps_obbligatori", label: "Contributi INPS obbligatori", fiscalType: "deducibile", percentage: 100, requiresTracciabilita: false, quadro730: "E21", requiredDocs: ["Certificazione Unica o estratto INPS"] },
      { key: "previdenza_complementare", label: "Fondi pensione e previdenza complementare", fiscalType: "deducibile", percentage: 100, maxAmount: 5164.57, requiresTracciabilita: false, quadro730: "E27", notes: "Deducibile fino a €5.164,57", requiredDocs: ["Attestato versamenti fondo pensione"] },
      { key: "colf_badanti", label: "Contributi colf e badanti", fiscalType: "deducibile", percentage: 100, maxAmount: 1549.37, requiresTracciabilita: true, quadro730: "E23", requiredDocs: ["Ricevute pagamento INPS per lavoratori domestici"] },
    ],
  },
  {
    key: "donazioni", label: "Donazioni", icon: "❤️",
    description: "Erogazioni liberali a enti non profit — Det. 26%",
    subcategories: [
      { key: "donazione_onlus", label: "ONLUS, APS, ETS e volontariato", fiscalType: "detraibile", percentage: 26, maxAmount: 30000, requiresTracciabilita: true, quadro730: "E22", requiredDocs: ["Ricevuta dell'ente con indicazione ETS/ONLUS"] },
      { key: "donazione_religiosa", label: "Istituzioni religiose", fiscalType: "detraibile", percentage: 19, maxAmount: 1032.91, requiresTracciabilita: true, quadro730: "E22", requiredDocs: ["Ricevuta dell'istituzione religiosa"] },
    ],
  },
  {
    key: "trasporti", label: "Trasporti", icon: "🚆",
    description: "Abbonamenti trasporto pubblico — Det. 19%, max €250",
    subcategories: [
      { key: "abbonamento_trasporto", label: "Abbonamenti trasporto pubblico locale/regionale", fiscalType: "detraibile", percentage: 19, maxAmount: 250, requiresTracciabilita: true, quadro730: "E10", requiredDocs: ["Ricevuta o attestazione abbonamento"] },
    ],
  },
  {
    key: "funebri", label: "Spese Funebri", icon: "⚰️",
    description: "Onoranze funebri — Det. 19%, max €1.550",
    subcategories: [
      { key: "onoranze_funebri", label: "Onoranze funebri e servizi funebri", fiscalType: "detraibile", percentage: 19, maxAmount: 1550, requiresTracciabilita: true, quadro730: "E35", requiredDocs: ["Fattura agenzia funebre"] },
    ],
  },
  {
    key: "altri", label: "Altre Detrazioni", icon: "🧩",
    description: "Assistenza, barriere architettoniche e casi particolari",
    subcategories: [
      { key: "assistenza_non_autosuff", label: "Spese assistenza non autosufficienti", fiscalType: "detraibile", percentage: 19, maxAmount: 2100, requiresTracciabilita: true, quadro730: "E14", requiredDocs: ["Fattura/ricevuta assistente, certificato non autosufficienza"] },
      { key: "barriere_architettoniche", label: "Eliminazione barriere architettoniche", fiscalType: "detraibile", percentage: 75, maxAmount: 50000, requiresTracciabilita: true, quadro730: "E56", requiredDocs: ["Fattura, bonifico parlante, documentazione tecnica"] },
      { key: "riscatto_laurea", label: "Riscatto laurea", fiscalType: "deducibile", percentage: 100, requiresTracciabilita: true, quadro730: "E21", requiredDocs: ["Piano riscatto INPS e ricevute pagamento"] },
    ],
  },
];

type Step = "macro" | "sub" | "upload";

function fiscalBadgeColor(type: "detraibile" | "deducibile" | "non_valido") {
  if (type === "detraibile") return "bg-green-100 text-green-800 border-green-200";
  if (type === "deducibile") return "bg-blue-100 text-blue-800 border-blue-200";
  return "bg-gray-100 text-gray-600 border-gray-200";
}

export default function Upload() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("macro");
  const [selectedMacro, setSelectedMacro] = useState<MacroCategory | null>(null);
  const [selectedSub, setSelectedSub] = useState<Subcategory | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const createDocument = useCreateDocument();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selected = acceptedFiles[0];
    if (!selected) return;
    setFile(selected);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(selected);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': ['.jpeg', '.jpg'], 'image/png': ['.png'], 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    multiple: false,
  });

  const handleUpload = async () => {
    if (!file || !preview || !selectedSub) return;
    setIsUploading(true);
    try {
      const base64Data = preview.split(',')[1];
      const fileType = file.type === 'application/pdf' ? 'pdf' : 'image';
      const result = await createDocument.mutateAsync({
        data: { fileName: file.name, fileType: fileType as 'pdf' | 'image', fileData: base64Data, category: selectedSub.key }
      });
      toast({ title: "Documento caricato", description: "Avvio analisi OCR automatica..." });
      setLocation(`/ocr/${result.id}`);
    } catch {
      toast({ title: "Errore", description: "Errore durante il caricamento.", variant: "destructive" });
      setIsUploading(false);
    }
  };

  const clearFile = (e: React.MouseEvent) => { e.stopPropagation(); setFile(null); setPreview(null); };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">Carica Documenti</h1>
        <p className="text-muted-foreground mt-1">Seleziona la categoria, poi la sottocategoria, infine carica il documento.</p>
      </div>

      {/* Breadcrumb stepper */}
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={() => { setStep("macro"); setSelectedMacro(null); setSelectedSub(null); }}
          className={`font-medium ${step === "macro" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
        >
          1. Categoria
        </button>
        <span className="text-muted-foreground">/</span>
        <button
          onClick={() => selectedMacro && setStep("sub")}
          className={`font-medium ${step === "sub" ? "text-primary" : "text-muted-foreground hover:text-foreground"} ${!selectedMacro ? "opacity-40 cursor-not-allowed" : ""}`}
        >
          2. Sottocategoria
        </button>
        <span className="text-muted-foreground">/</span>
        <span className={`font-medium ${step === "upload" ? "text-primary" : "text-muted-foreground"} ${!selectedSub ? "opacity-40" : ""}`}>
          3. Carica Documento
        </span>
      </div>

      <AnimatePresence mode="wait">

        {/* STEP 1 — Macro categories */}
        {step === "macro" && (
          <motion.div key="macro" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <p className="text-sm text-muted-foreground mb-4 font-medium">Scegli la macrocategoria del documento:</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {MACRO_CATEGORIES.map(macro => (
                <button
                  key={macro.key}
                  data-testid={`macro-${macro.key}`}
                  onClick={() => { setSelectedMacro(macro); setStep("sub"); }}
                  className="text-left p-4 rounded-xl border border-border bg-card hover:border-primary hover:shadow-md transition-all group"
                >
                  <div className="text-2xl mb-2">{macro.icon}</div>
                  <div className="font-semibold text-sm text-foreground group-hover:text-primary">{macro.label}</div>
                  <div className="text-xs text-muted-foreground mt-1 leading-snug line-clamp-2">{macro.description}</div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 2 — Subcategories */}
        {step === "sub" && selectedMacro && (
          <motion.div key="sub" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setStep("macro")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                <ChevronLeft className="w-4 h-4" /> Indietro
              </button>
              <div className="flex items-center gap-2">
                <span className="text-xl">{selectedMacro.icon}</span>
                <span className="font-semibold text-foreground">{selectedMacro.label}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Seleziona la sottocategoria più adatta al tuo documento:</p>
            <div className="space-y-2">
              {selectedMacro.subcategories.map(sub => (
                <button
                  key={sub.key}
                  data-testid={`sub-${sub.key}`}
                  onClick={() => { setSelectedSub(sub); setStep("upload"); }}
                  className="w-full text-left p-4 rounded-xl border border-border bg-card hover:border-primary hover:shadow-sm transition-all group flex items-start justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground group-hover:text-primary">{sub.label}</div>
                    {sub.notes && <div className="text-xs text-amber-600 mt-1 flex items-center gap-1"><Info className="w-3 h-3" />{sub.notes}</div>}
                    <div className="text-xs text-muted-foreground mt-1">
                      Quadro 730: <b>{sub.quadro730}</b>
                      {sub.maxAmount && <> · Max €{sub.maxAmount.toLocaleString('it-IT')}</>}
                      {sub.franchise && <> · Franchigia €{sub.franchise.toLocaleString('it-IT')}</>}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${fiscalBadgeColor(sub.fiscalType)}`}>
                      {sub.fiscalType === "detraibile" ? `Det. ${sub.percentage}%` : sub.fiscalType === "deducibile" ? "Deducibile" : "N/D"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 3 — Upload */}
        {step === "upload" && selectedSub && selectedMacro && (
          <motion.div key="upload" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
            <div className="flex items-center gap-3">
              <button onClick={() => setStep("sub")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                <ChevronLeft className="w-4 h-4" /> Indietro
              </button>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl">{selectedMacro.icon}</span>
                <span className="font-medium text-muted-foreground">{selectedMacro.label}</span>
                <span className="text-muted-foreground">/</span>
                <span className="font-semibold text-foreground">{selectedSub.label}</span>
              </div>
            </div>

            {/* Fiscal info card */}
            <Card className="border-l-4 border-l-primary bg-primary/5">
              <CardContent className="pt-4 pb-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground">Tipo fiscale</div>
                  <div className={`text-sm font-bold mt-0.5 capitalize ${selectedSub.fiscalType === "detraibile" ? "text-green-700" : "text-blue-700"}`}>
                    {selectedSub.fiscalType}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Percentuale</div>
                  <div className="text-sm font-bold mt-0.5">{selectedSub.percentage}%</div>
                </div>
                {selectedSub.maxAmount && (
                  <div>
                    <div className="text-xs text-muted-foreground">Limite massimo</div>
                    <div className="text-sm font-bold mt-0.5">€{selectedSub.maxAmount.toLocaleString('it-IT')}</div>
                  </div>
                )}
                {selectedSub.franchise && (
                  <div>
                    <div className="text-xs text-muted-foreground">Franchigia</div>
                    <div className="text-sm font-bold mt-0.5">€{selectedSub.franchise.toLocaleString('it-IT')}</div>
                  </div>
                )}
                <div>
                  <div className="text-xs text-muted-foreground">Quadro 730</div>
                  <div className="text-sm font-bold mt-0.5">{selectedSub.quadro730}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Pagamento tracciabile</div>
                  <div className={`text-sm font-bold mt-0.5 ${selectedSub.requiresTracciabilita ? "text-amber-600" : "text-green-600"}`}>
                    {selectedSub.requiresTracciabilita ? "Obbligatorio" : "Non richiesto"}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Required docs info */}
            <div className="flex items-start gap-2 text-sm text-muted-foreground bg-amber-50 border border-amber-200 rounded-xl p-3">
              <Info className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <span className="font-medium text-amber-800">Documenti richiesti: </span>
                {selectedSub.requiredDocs.join(", ")}
              </div>
            </div>

            {/* Drop zone */}
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Carica documento</CardTitle>
                <CardDescription>Formati supportati: JPG, PNG, PDF (max 10MB)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  {...getRootProps()}
                  className={`relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-all duration-300 min-h-[220px] cursor-pointer
                    ${isDragActive ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border/60 bg-gray-50/50 hover:bg-gray-50 hover:border-primary/50'}
                  `}
                >
                  <input {...getInputProps()} data-testid="file-input" />
                  {!file ? (
                    <div className="text-center">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mx-auto mb-3 border border-border/50">
                        <UploadCloud className="w-8 h-8 text-primary" />
                      </div>
                      <p className="font-semibold text-foreground">Trascina il file qui oppure clicca per sceglierlo</p>
                      <p className="text-sm text-muted-foreground mt-1">Il documento verrà analizzato automaticamente</p>
                    </div>
                  ) : (
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full">
                      {preview && file.type.startsWith('image/') ? (
                        <div className="relative rounded-xl overflow-hidden border border-border bg-black/5 flex items-center justify-center h-[200px]">
                          <img src={preview} alt="Preview" className="max-h-full max-w-full object-contain" />
                          <Button size="icon" variant="destructive" className="absolute top-2 right-2 shadow-lg rounded-full w-7 h-7" onClick={clearFile}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-4 p-4 bg-white border border-border rounded-xl shadow-sm">
                          <div className="p-3 bg-primary/10 rounded-lg text-primary"><File className="w-7 h-7" /></div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-foreground truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={clearFile}><X className="w-5 h-5" /></Button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>

                {file && (
                  <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>File pronto. L'analisi OCR partirà automaticamente dopo il caricamento.</span>
                  </div>
                )}

                <Button
                  data-testid="button-upload"
                  size="lg"
                  className="w-full h-12 text-base rounded-xl"
                  disabled={!file || isUploading}
                  onClick={handleUpload}
                >
                  {isUploading ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Caricamento in corso...</>
                  ) : (
                    <>Carica ed Analizza con OCR</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
