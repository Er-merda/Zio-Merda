import { Link } from "wouter";
import { motion } from "framer-motion";
import { 
  useGetTaxSummary, 
  useListDocuments,
  useListExpenses 
} from "@workspace/api-client-react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Upload, 
  WalletCards, 
  TrendingDown, 
  AlertCircle, 
  FileText,
  ChevronRight
} from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetTaxSummary();
  const { data: documents, isLoading: isLoadingDocs } = useListDocuments();
  const { data: expenses, isLoading: isLoadingExpenses } = useListExpenses();

  const recentDocs = documents?.slice(0, 5) || [];
  const pendingExpenses = expenses?.filter(e => e.validationStatus === 'pending') || [];

  const formatCurrency = (val?: number) => {
    if (val === undefined) return "€ 0,00";
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(val);
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-foreground">
            Benvenuto nel tuo 730
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Gestisci le tue spese e prepara la dichiarazione dei redditi 2025.
          </p>
        </div>
        <Button asChild size="lg" className="rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
          <Link href="/upload">
            <Upload className="mr-2 w-5 h-5" />
            Carica Documento
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="hover-elevate border-border/50 shadow-sm bg-gradient-to-br from-white to-gray-50/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Totale Spese Inserite</CardTitle>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-primary">
                <WalletCards className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingSummary ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                <div className="text-3xl font-bold font-display text-foreground">
                  {formatCurrency(summary?.categorySummaries.reduce((acc, curr) => acc + curr.totalAmount, 0))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Da {summary?.totalExpenses || 0} documenti validati
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="hover-elevate border-border/50 shadow-sm bg-gradient-to-br from-white to-green-50/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Detrazioni Stimate</CardTitle>
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                <TrendingDown className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingSummary ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                <div className="text-3xl font-bold font-display text-green-600">
                  {formatCurrency(summary?.totaleDetrazioni)}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Risparmio fiscale calcolato
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="hover-elevate border-border/50 shadow-sm bg-gradient-to-br from-white to-orange-50/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Da Verificare</CardTitle>
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                <AlertCircle className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingExpenses ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold font-display text-orange-600">
                  {pendingExpenses.length}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Spese che richiedono attenzione
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="shadow-sm border-border/50 h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Documenti Recenti</CardTitle>
                <CardDescription>Gli ultimi file che hai caricato</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild className="text-primary">
                <Link href="/archive">Vedi tutti <ChevronRight className="w-4 h-4 ml-1" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="flex-1">
              {isLoadingDocs ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
                </div>
              ) : recentDocs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center bg-gray-50/50 rounded-xl border border-dashed border-border">
                  <FileText className="w-10 h-10 text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground font-medium">Nessun documento caricato</p>
                  <Button variant="link" asChild className="mt-2 text-primary">
                    <Link href="/upload">Inizia ora</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentDocs.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-white hover:border-primary/30 transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2.5 rounded-lg text-primary">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-foreground truncate max-w-[200px] md:max-w-xs">{doc.fileName}</p>
                          <p className="text-xs text-muted-foreground capitalize">{doc.category.replace(/_/g, ' ')}</p>
                        </div>
                      </div>
                      <Badge variant={doc.status === 'verified' ? 'default' : 'secondary'} className="capitalize bg-opacity-10 text-xs">
                        {doc.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
           <Card className="shadow-sm border-border/50 h-full bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="text-lg">Progresso Dichiarazione</CardTitle>
              <CardDescription>A che punto sei con il tuo 730</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between text-sm mb-2 font-medium">
                    <span className="text-foreground">Completamento stimato</span>
                    <span className="text-primary font-bold">65%</span>
                  </div>
                  <div className="h-3 w-full bg-border rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: '65%' }} />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <div>
                      <p className="font-medium text-sm">Profilo Fiscale Inserito</p>
                      <p className="text-xs text-muted-foreground">Hai completato i dati anagrafici e reddituali.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <div>
                      <p className="font-medium text-sm">Documenti Caricati</p>
                      <p className="text-xs text-muted-foreground">{documents?.length || 0} documenti attualmente in archivio.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs font-bold">3</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm text-orange-700">Verifica Spese Necessaria</p>
                      <p className="text-xs text-muted-foreground">Hai {pendingExpenses.length} spese che richiedono conferma manuale.</p>
                      {pendingExpenses.length > 0 && (
                        <Button variant="outline" size="sm" asChild className="mt-2 text-xs h-7">
                          <Link href="/expenses">Verifica ora</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
