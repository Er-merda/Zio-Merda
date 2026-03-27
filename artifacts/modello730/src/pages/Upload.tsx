import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { useCreateDocument } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { UploadCloud, File, X, Loader2 } from "lucide-react";

const CATEGORIES = [
  { value: "spese_sanitarie", label: "Spese Sanitarie (Scontrini, Fatture Mediche)" },
  { value: "mutuo_prima_casa", label: "Interessi Mutuo Prima Casa" },
  { value: "assicurazioni", label: "Assicurazioni Vita/Infortuni" },
  { value: "istruzione", label: "Spese Istruzione/Università" },
  { value: "spese_sportive_figli", label: "Spese Sportive Figli" },
  { value: "veterinarie", label: "Spese Veterinarie" },
  { value: "contributi_previdenziali", label: "Contributi Previdenziali" },
  { value: "certificazione_unica", label: "Certificazione Unica (CU)" }
];

export default function Upload() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  const createDocument = useCreateDocument();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selected = acceptedFiles[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selected);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    multiple: false
  });

  const handleUpload = async () => {
    if (!file || !preview || !category) {
      toast({
        title: "Dati mancanti",
        description: "Seleziona un file e una categoria prima di procedere.",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    try {
      // Extract base64 part
      const base64Data = preview.split(',')[1];
      const fileType = file.type === 'application/pdf' ? 'pdf' : 'image';

      const result = await createDocument.mutateAsync({
        data: {
          fileName: file.name,
          fileType: fileType as 'pdf' | 'image',
          fileData: base64Data,
          category: category
        }
      });

      toast({
        title: "Documento Caricato",
        description: "Il file è in fase di elaborazione OCR.",
      });
      
      // Redirect to OCR verification page
      setLocation(`/ocr/${result.id}`);
    } catch (error) {
      toast({
        title: "Errore",
        description: "Si è verificato un errore durante il caricamento.",
        variant: "destructive"
      });
      setIsUploading(false);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">
          Carica Documenti
        </h1>
        <p className="text-muted-foreground mt-2">
          Carica scontrini, fatture o ricevute. Il nostro sistema estrarrà automaticamente i dati rilevanti.
        </p>
      </div>

      <Card className="border-border/50 shadow-md">
        <CardHeader>
          <CardTitle>Nuovo Documento</CardTitle>
          <CardDescription>Supporta formati JPG, PNG e PDF (max 10MB)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="category" className="text-base font-medium">Categoria di Spesa *</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category" className="h-12 bg-gray-50/50 border-border">
                <SelectValue placeholder="Seleziona a quale categoria appartiene il documento..." />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div 
            {...getRootProps()} 
            className={`
              relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all duration-300 min-h-[300px] cursor-pointer
              ${isDragActive ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-border/60 bg-gray-50/50 hover:bg-gray-50 hover:border-primary/50'}
              ${file ? 'p-6' : ''}
            `}
          >
            <input {...getInputProps()} />
            
            {!file ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mx-auto mb-4 border border-border/50">
                  <UploadCloud className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  Trascina il file qui o clicca per cercare
                </h3>
                <p className="text-sm text-muted-foreground">
                  Assicurati che il documento sia leggibile e ben illuminato
                </p>
              </motion.div>
            ) : (
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full">
                {preview && file.type.startsWith('image/') ? (
                  <div className="relative rounded-xl overflow-hidden shadow-sm border border-border bg-black/5 flex items-center justify-center h-[240px]">
                    <img src={preview} alt="Preview" className="max-h-full max-w-full object-contain" />
                    <Button 
                      size="icon" 
                      variant="destructive" 
                      className="absolute top-3 right-3 shadow-lg rounded-full w-8 h-8"
                      onClick={clearFile}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 p-6 bg-white border border-border rounded-xl shadow-sm">
                    <div className="p-4 bg-primary/10 rounded-lg text-primary">
                      <File className="w-8 h-8" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{file.name}</p>
                      <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive shrink-0" onClick={clearFile}>
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          <div className="pt-4 flex justify-end">
            <Button 
              size="lg" 
              className="w-full md:w-auto min-w-[200px] h-12 text-base rounded-xl"
              disabled={!file || !category || isUploading}
              onClick={handleUpload}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Elaborazione in corso...
                </>
              ) : (
                <>Carica ed Estrai Dati</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
