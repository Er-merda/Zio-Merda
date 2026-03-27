import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetUserProfile, useUpdateUserProfile } from "@workspace/api-client-react";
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
import { Save, UserCircle, Briefcase, Home } from "lucide-react";

const profileSchema = z.object({
  nome: z.string().min(2, "Nome obbligatorio"),
  cognome: z.string().min(2, "Cognome obbligatorio"),
  codiceFiscale: z.string().length(16, "Il Codice Fiscale deve avere 16 caratteri").toUpperCase(),
  email: z.string().email("Email non valida").optional().or(z.literal("")),
  redditoLavoro: z.coerce.number().min(0).optional(),
  redditoAffitti: z.coerce.number().min(0).optional(),
  redditoAltro: z.coerce.number().min(0).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Profile() {
  const { data: profile, isLoading } = useGetUserProfile();
  const updateMutation = useUpdateUserProfile();
  const { toast } = useToast();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      nome: "", cognome: "", codiceFiscale: "", email: "",
      redditoLavoro: 0, redditoAffitti: 0, redditoAltro: 0
    }
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        nome: profile.nome || "",
        cognome: profile.cognome || "",
        codiceFiscale: profile.codiceFiscale || "",
        email: profile.email || "",
        redditoLavoro: profile.redditoLavoro || 0,
        redditoAffitti: profile.redditoAffitti || 0,
        redditoAltro: profile.redditoAltro || 0,
      });
    }
  }, [profile, form]);

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      await updateMutation.mutateAsync({ data: values });
      toast({ title: "Profilo Aggiornato", description: "I tuoi dati fiscali sono stati salvati." });
    } catch (e) {
      toast({ title: "Errore", description: "Impossibile aggiornare il profilo.", variant: "destructive" });
    }
  };

  if (isLoading) {
    return <div className="space-y-6 max-w-4xl mx-auto"><Skeleton className="h-12 w-64" /><Skeleton className="h-[500px] w-full" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">
          Profilo Contribuente
        </h1>
        <p className="text-muted-foreground mt-2">
          Gestisci i tuoi dati anagrafici e la tua situazione reddituale per l'anno d'imposta 2024 (Dichiarazione 2025).
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="bg-gray-50/50 border-b border-border/50">
            <CardTitle className="flex items-center gap-2"><UserCircle className="w-5 h-5 text-primary"/> Dati Anagrafici</CardTitle>
            <CardDescription>Informazioni di base del dichiarante</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" className="h-11" {...form.register("nome")} />
                {form.formState.errors.nome && <p className="text-xs text-destructive">{form.formState.errors.nome.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="cognome">Cognome</Label>
                <Input id="cognome" className="h-11" {...form.register("cognome")} />
                {form.formState.errors.cognome && <p className="text-xs text-destructive">{form.formState.errors.cognome.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="codiceFiscale">Codice Fiscale</Label>
                <Input id="codiceFiscale" className="h-11 font-mono uppercase" {...form.register("codiceFiscale")} />
                {form.formState.errors.codiceFiscale && <p className="text-xs text-destructive">{form.formState.errors.codiceFiscale.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" className="h-11" {...form.register("email")} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="bg-gray-50/50 border-b border-border/50">
            <CardTitle className="flex items-center gap-2"><Briefcase className="w-5 h-5 text-primary"/> Situazione Reddituale</CardTitle>
            <CardDescription>Inserisci i redditi percepiti nell'anno per calcolare correttamente l'IRPEF</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="redditoLavoro">Reddito da Lavoro Dipendente (€)</Label>
                <Input id="redditoLavoro" type="number" className="h-11 font-mono" {...form.register("redditoLavoro")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="redditoAffitti">Reddito da Fabbricati/Affitti (€)</Label>
                <Input id="redditoAffitti" type="number" className="h-11 font-mono" {...form.register("redditoAffitti")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="redditoAltro">Altri Redditi (€)</Label>
                <Input id="redditoAltro" type="number" className="h-11 font-mono" {...form.register("redditoAltro")} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" className="rounded-xl shadow-md px-8" disabled={updateMutation.isPending}>
            <Save className="w-5 h-5 mr-2" />
            {updateMutation.isPending ? "Salvataggio..." : "Salva Modifiche"}
          </Button>
        </div>
      </form>
    </div>
  );
}
