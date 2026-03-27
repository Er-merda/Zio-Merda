import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MessageSquare, Send } from "lucide-react";

export default function Faq() {
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <div className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-display font-bold tracking-tight text-foreground">
          Come possiamo aiutarti?
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Trova le risposte alle domande più frequenti sulla dichiarazione dei redditi e l'uso della piattaforma.
        </p>
        <div className="relative max-w-xl mx-auto mt-6 shadow-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input 
            placeholder="Cerca un argomento (es. Mutuo, Spese Mediche...)" 
            className="h-14 pl-12 rounded-full text-base bg-white border-border/60"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-2 space-y-6">
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary font-display">Spese Sanitarie</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger className="text-left font-semibold">Qual è la franchigia per le spese mediche?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    La franchigia per le spese sanitarie è di 129,11 €. Solo la parte di spesa che eccede questo importo dà diritto alla detrazione del 19%. Il nostro sistema calcola questa deduzione automaticamente.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger className="text-left font-semibold">Gli scontrini della farmacia servono tutti?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    Sì, gli scontrini parlanti che riportano il tuo Codice Fiscale e la dicitura "Farmaco" o "Medicinale" (o codici come OTC, SOP) sono tutti detraibili. Caricali uno ad uno o in un unico PDF.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-primary font-display">Mutui e Casa</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-3">
                  <AccordionTrigger className="text-left font-semibold">Quanto posso detrarre per gli interessi del mutuo?</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    Per gli interessi passivi sul mutuo per l'acquisto dell'abitazione principale, la detrazione spetta nella misura del 19% su un importo massimo di 4.000 euro (detrazione massima 760 euro).
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-1 sticky top-24">
          <Card className="border-primary/20 shadow-md bg-gradient-to-b from-blue-50/50 to-white">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageSquare className="w-5 h-5 text-primary" />
                Assistente Fiscale
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-6">
                Hai un dubbio specifico? Chiedi al nostro assistente virtuale basato su AI, aggiornato con le normative 2025.
              </p>
              <div className="bg-white rounded-lg border border-border/50 h-64 mb-4 p-4 overflow-y-auto flex flex-col gap-3">
                <div className="bg-gray-100 rounded-xl rounded-tl-none p-3 text-sm text-gray-800 w-[85%]">
                  Ciao! Sono il tuo assistente fiscale. Come posso aiutarti con il Modello 730 oggi?
                </div>
              </div>
              <div className="flex gap-2">
                <Input placeholder="Scrivi una domanda..." className="text-sm" />
                <Button size="icon" className="shrink-0"><Send className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
