import { useGetTaxSummary } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  FileDown, 
  Calculator, 
  Building2, 
  PiggyBank, 
  ArrowRight,
  TrendingUp,
  ShieldAlert
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

export default function Summary() {
  const { data: summary, isLoading } = useGetTaxSummary();
  const { toast } = useToast();

  const handleExport = () => {
    toast({
      title: "Generazione PDF in corso...",
      description: "Il tuo riepilogo fiscale sta per essere scaricato."
    });
    // Implement PDF export logic here - API would normally return blob
  };

  const formatCurrency = (val?: number) => {
    if (val === undefined) return "€ 0,00";
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(val);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32" /><Skeleton className="h-32" /><Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const chartData = summary?.categorySummaries.map(cat => ({
    name: cat.categoryLabel,
    Totale: cat.totalAmount,
    Detraibile: cat.deductibleAmount,
  })) || [];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground flex items-center gap-3">
            <Calculator className="w-8 h-8 text-primary" />
            Riepilogo Fiscale
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Prospetto di liquidazione IRPEF stimato per il 2025.
          </p>
        </div>
        <Button onClick={handleExport} size="lg" className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white">
          <FileDown className="mr-2 w-5 h-5" />
          Esporta Modello PDF
        </Button>
      </div>

      {/* Main IRPEF Numbers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white border-border/50 shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Reddito Lordo</p>
            <p className="text-2xl font-bold font-mono">{formatCurrency(summary?.redditoLordo)}</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-border/50 shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Oneri Deducibili</p>
            <p className="text-2xl font-bold font-mono text-blue-600">- {formatCurrency(summary?.totaleDeduzioni)}</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-border/50 shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-muted-foreground mb-1">Reddito Imponibile</p>
            <p className="text-2xl font-bold font-mono">{formatCurrency(summary?.redditoImponibile)}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-900 text-white shadow-md border-none">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-gray-400 mb-1">IRPEF Lorda</p>
            <p className="text-2xl font-bold font-mono text-white">{formatCurrency(summary?.irpefLorda)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Result & Breakdown */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="border-2 border-primary shadow-xl bg-gradient-to-b from-white to-blue-50/50">
              <CardHeader className="pb-2 text-center">
                <CardTitle className="text-xl text-primary font-display">Esito Dichiarazione</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="mb-6">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Credito Rimborso Spettante</p>
                  <p className="text-5xl font-bold font-display text-green-600 drop-shadow-sm">
                    {formatCurrency(summary?.creditoRimborso)}
                  </p>
                </div>
                
                <div className="bg-white rounded-xl p-4 border border-border shadow-sm text-left space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">IRPEF Lorda</span>
                    <span className="font-mono">{formatCurrency(summary?.irpefLorda)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Totale Detrazioni (19%)</span>
                    <span className="font-mono text-green-600">- {formatCurrency(summary?.totaleDetrazioni)}</span>
                  </div>
                  <div className="w-full h-px bg-border my-2" />
                  <div className="flex justify-between font-semibold">
                    <span>IRPEF Netta Dovuta</span>
                    <span className="font-mono">{formatCurrency(summary?.irpefNetta)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <Card className="border-border/50 shadow-sm">
             <CardHeader>
               <CardTitle className="text-lg flex items-center gap-2"><Building2 className="w-5 h-5 text-primary"/> Scaglioni IRPEF</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
               <div className="space-y-1">
                 <div className="flex justify-between text-xs font-medium"><span>Fino a €28.000 (23%)</span> <span>Attivo</span></div>
                 <Progress value={100} className="h-2 bg-blue-100 [&>div]:bg-blue-600" />
               </div>
               <div className="space-y-1">
                 <div className="flex justify-between text-xs font-medium"><span>€28.001 - €50.000 (35%)</span> <span>{summary && summary.redditoImponibile > 28000 ? 'Attivo' : 'Inattivo'}</span></div>
                 <Progress value={summary && summary.redditoImponibile > 28000 ? Math.min(100, ((summary.redditoImponibile - 28000) / 22000) * 100) : 0} className="h-2 bg-blue-100 [&>div]:bg-blue-600" />
               </div>
               <div className="space-y-1">
                 <div className="flex justify-between text-xs font-medium"><span>Oltre €50.000 (43%)</span> <span>{summary && summary.redditoImponibile > 50000 ? 'Attivo' : 'Inattivo'}</span></div>
                 <Progress value={summary && summary.redditoImponibile > 50000 ? 100 : 0} className="h-2 bg-blue-100 [&>div]:bg-blue-600" />
               </div>
             </CardContent>
          </Card>
        </div>

        {/* Right Column: Charts and Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/50 shadow-sm h-[400px] flex flex-col">
            <CardHeader>
              <CardTitle>Analisi Spese e Detrazioni</CardTitle>
              <CardDescription>Ripartizione delle tue spese per categoria e relativo importo detraibile.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `€${val}`} tick={{fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'}}
                  />
                  <Bar dataKey="Totale" fill="#93c5fd" radius={[4,4,0,0]} />
                  <Bar dataKey="Detraibile" fill="#2563eb" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Dettaglio Quadro E (Oneri e Spese)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {summary?.categorySummaries.map((cat, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-50 text-primary w-10 h-10 rounded-full flex items-center justify-center font-bold font-mono text-sm">
                        {cat.expenseCount}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{cat.categoryLabel}</p>
                        <p className="text-xs text-muted-foreground">Tipo: {cat.fiscalType}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-medium">{formatCurrency(cat.totalAmount)}</p>
                      <p className="text-xs font-mono font-semibold text-green-600">Spettante: {formatCurrency(cat.deductibleAmount)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
