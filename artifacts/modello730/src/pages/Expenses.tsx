import { useState } from "react";
import { useListExpenses, useDeleteExpense } from "@workspace/api-client-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { MoreHorizontal, FileEdit, Trash2, ShieldCheck, AlertTriangle, XCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Expenses() {
  const { data: expenses, isLoading, refetch } = useListExpenses();
  const deleteMutation = useDeleteExpense();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  const handleDelete = async (id: number) => {
    if (confirm("Sei sicuro di voler eliminare questa spesa?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast({ title: "Eliminata", description: "Spesa rimossa con successo." });
        refetch();
      } catch (e) {
        toast({ title: "Errore", description: "Impossibile eliminare la spesa.", variant: "destructive" });
      }
    }
  };

  const getFiscalBadge = (type?: string | null) => {
    switch(type) {
      case 'detraibile':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-none shadow-none"><ShieldCheck className="w-3 h-3 mr-1"/> Detraibile (19%)</Badge>;
      case 'deducibile':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-none shadow-none"><ShieldCheck className="w-3 h-3 mr-1"/> Deducibile</Badge>;
      case 'non_valido':
        return <Badge variant="destructive" className="border-none shadow-none"><XCircle className="w-3 h-3 mr-1"/> Non Valida</Badge>;
      case 'da_verificare':
      default:
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200 border-none shadow-none"><AlertTriangle className="w-3 h-3 mr-1"/> Da Verificare</Badge>;
    }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(val);

  const filteredExpenses = expenses?.filter(e => 
    e.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.category.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">
          Registro Spese
        </h1>
        <p className="text-muted-foreground mt-2">
          Gestisci e verifica tutte le spese rilevate per la tua dichiarazione.
        </p>
      </div>

      <Card className="border-border/50 shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-border/50 pb-4 bg-gray-50/30">
          <CardTitle className="text-lg">Archivio Completo</CardTitle>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Cerca spesa o categoria..." 
              className="pl-9 h-10 bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              Nessuna spesa trovata.
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-gray-50/50">
                <TableRow>
                  <TableHead className="w-[100px]">Data</TableHead>
                  <TableHead>Descrizione</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-right">Importo</TableHead>
                  <TableHead className="text-center">Stato Fiscale</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExpenses.map((expense) => (
                  <TableRow key={expense.id} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell className="font-medium text-xs text-muted-foreground">
                      {expense.expenseDate ? format(new Date(expense.expenseDate), 'dd MMM yyyy', { locale: it }) : 'N/D'}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-sm">{expense.description}</div>
                      {expense.validationMessage && expense.fiscalType === 'non_valido' && (
                         <div className="text-xs text-red-600 mt-1">{expense.validationMessage}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-xs font-normal">
                        {expense.category.replace(/_/g, ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium">
                      {formatCurrency(expense.amount)}
                    </TableCell>
                    <TableCell className="text-center">
                      {getFiscalBadge(expense.fiscalType)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Apri menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuLabel>Azioni</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="cursor-pointer">
                            <FileEdit className="mr-2 h-4 w-4" /> Modifica
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600 cursor-pointer" onClick={() => handleDelete(expense.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Elimina
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
