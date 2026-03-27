import { useListDocuments } from "@workspace/api-client-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { 
  Card, 
  CardContent, 
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, FileImage, Download, Eye, Calendar, Folder } from "lucide-react";
import { Link } from "wouter";

export default function Archive() {
  const { data: documents, isLoading } = useListDocuments();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-64 rounded-2xl" />)}
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'ocr_processing': return 'bg-blue-100 text-blue-800 animate-pulse';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">
            Archivio Documentale
          </h1>
          <p className="text-muted-foreground mt-2">
            Il tuo cassetto fiscale digitale per il 2025.
          </p>
        </div>
      </div>

      {documents?.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center bg-white rounded-3xl border border-dashed border-border shadow-sm">
          <Folder className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Nessun documento in archivio</h2>
          <p className="text-muted-foreground mb-6">Inizia caricando le tue prime ricevute o fatture.</p>
          <Button asChild size="lg" className="rounded-xl">
            <Link href="/upload">Carica ora</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {documents?.map((doc) => (
            <Card key={doc.id} className="overflow-hidden border-border/50 shadow-sm hover-elevate group flex flex-col">
              <div className="h-40 bg-gray-100 relative border-b border-border/50 flex items-center justify-center overflow-hidden">
                {doc.fileType === 'pdf' ? (
                  <FileText className="w-16 h-16 text-gray-400 group-hover:scale-110 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full p-2">
                    <img 
                      src={`data:image/jpeg;base64,${doc.fileData}`} 
                      alt={doc.fileName}
                      className="w-full h-full object-cover rounded-md opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                  </div>
                )}
                <Badge className={`absolute top-3 right-3 shadow-sm border-none ${getStatusColor(doc.status)}`}>
                  {doc.status.replace('_', ' ')}
                </Badge>
              </div>
              <CardContent className="p-4 flex-1">
                <h3 className="font-semibold text-sm truncate mb-1" title={doc.fileName}>{doc.fileName}</h3>
                <Badge variant="outline" className="text-[10px] font-normal mb-3 capitalize text-muted-foreground">
                  {doc.category.replace(/_/g, ' ')}
                </Badge>
                <div className="flex items-center text-xs text-muted-foreground gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(doc.createdAt), 'dd MMMM yyyy', { locale: it })}
                </div>
              </CardContent>
              <CardFooter className="p-4 pt-0 flex gap-2">
                <Button variant="outline" size="sm" className="w-full text-xs h-8" asChild>
                  <Link href={`/ocr/${doc.id}`}>
                    <Eye className="w-3 h-3 mr-1.5" /> Dettagli
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
