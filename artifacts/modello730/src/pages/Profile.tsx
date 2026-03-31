import { useEffect, useState } from "react";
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
import { Save, UserCircle, Briefcase, Users, Plus, Trash2, Info } from "lucide-react";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

interface Dependent {
  id: number;
  nome: string;
  cognome: string;
  codiceFiscale: string;
  eta: number;
  mesiCarico: number;
  percentualeCarico: number;
  relationship: string;
}

function useDependents() {
  const [deps, setDeps] = useState<Dependent[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const r = await fetch(`${BASE_URL}/api/dependents`);
      if (r.ok) setDeps(await r.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const add = async (d: Omit<Dependent, "id">) => {
    const r = await fetch(`${BASE_URL}/api/dependents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(d),
    });
    if (!r.ok) throw new Error((await r.json()).message || "Errore");
    await load();
  };

  const remove = async (id: number) => {
    await fetch(`${BASE_URL}/api/dependents/${id}`, { method: "DELETE" });
    await load();
  };

  return { deps, loading, add, remove };
}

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

const dependentSchema = z.object({
  nome: z.string().min(2, "Nome obbligatorio"),
  cognome: z.string().min(2, "Cognome obbligatorio"),
  codiceFiscale: z.string().length(16, "CF deve avere 16 caratteri"),
  eta: z.coerce.number().min(0).max(30),
  mesiCarico: z.coerce.number().min(1).max(12).default(12),
  percentualeCarico: z.coerce.number().min(0).max(100).default(100),
  relationship: z.string().default("figlio"),
});
type DependentFormValues = z.infer<typeof dependentSchema>;

export default function Profile() {
  const { data: profile, isLoading } = useGetUserProfile();
  const updateMutation = useUpdateUserProfile();
  const { toast } = useToast();
  const { deps, loading: depsLoading, add, remove } = useDependents();
  const [showAddDep, setShowAddDep] = useState(false);
  const [savingDep, setSavingDep] = useState(false);

  const depForm = useForm<DependentFormValues>({
    resolver: zodResolver(dependentSchema),
    defaultValues: { nome: "", cognome: "", codiceFiscale: "", eta: 10, mesiCarico: 12, percentualeCarico: 100, relationship: "figlio" },
  });

  const onAddDependent = async (values: DependentFormValues) => {
    setSavingDep(true);
    try {
      await add({ ...values, codiceFiscale: values.codiceFiscale.toUpperCase() });
      depForm.reset();
      setShowAddDep(false);
      toast({ title: "Familiare aggiunto", description: `${values.nome} ${values.cognome} registrato come familiare a carico.` });
    } catch (e: any) {
      toast({ title: "Errore", description: e.message || "Impossibile aggiungere il familiare.", variant: "destructive" });
    } finally { setSavingDep(false); }
  };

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

      {/* ─── Familiari a carico ─────────────────────────────────── */}
      <Card className="border-border/50 shadow-sm overflow-hidden">
        <CardHeader className="bg-gray-50/50 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" /> Familiari a Carico (Quadro RP)
              </CardTitle>
              <CardDescription>
                Figli e familiari a carico nel 2025 — necessari per detrarre spese sportive, scolastiche, asilo nido
              </CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => setShowAddDep(v => !v)}>
              <Plus className="w-4 h-4 mr-1" />{showAddDep ? "Annulla" : "Aggiungi"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-4">

          {/* Info box */}
          <div className="flex items-start gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Un figlio è "a carico" se il suo reddito annuo è ≤ €4.000 (≤24 anni) o ≤ €2.840,51 (&gt;24 anni).
              Le spese sanitarie sono detraibili anche per figli NON a carico.
            </span>
          </div>

          {/* Add form */}
          {showAddDep && (
            <form onSubmit={depForm.handleSubmit(onAddDependent)} className="border border-border rounded-xl p-4 space-y-4 bg-gray-50">
              <p className="font-medium text-sm text-foreground">Nuovo familiare a carico</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Nome *</Label>
                  <Input className="h-9 text-sm" {...depForm.register("nome")} />
                  {depForm.formState.errors.nome && <p className="text-xs text-destructive">{depForm.formState.errors.nome.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Cognome *</Label>
                  <Input className="h-9 text-sm" {...depForm.register("cognome")} />
                  {depForm.formState.errors.cognome && <p className="text-xs text-destructive">{depForm.formState.errors.cognome.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Codice Fiscale *</Label>
                  <Input className="h-9 text-sm font-mono uppercase" {...depForm.register("codiceFiscale")} />
                  {depForm.formState.errors.codiceFiscale && <p className="text-xs text-destructive">{depForm.formState.errors.codiceFiscale.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Età *</Label>
                  <Input type="number" className="h-9 text-sm" {...depForm.register("eta")} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Mesi a carico (1-12)</Label>
                  <Input type="number" min="1" max="12" className="h-9 text-sm" {...depForm.register("mesiCarico")} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">% di carico (es. 50 o 100)</Label>
                  <Input type="number" min="0" max="100" className="h-9 text-sm" {...depForm.register("percentualeCarico")} />
                </div>
              </div>
              <Button type="submit" size="sm" disabled={savingDep}>
                {savingDep ? "Salvataggio..." : "Aggiungi familiare"}
              </Button>
            </form>
          )}

          {/* List */}
          {depsLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : deps.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Nessun familiare a carico registrato.</p>
          ) : (
            <div className="space-y-2">
              {deps.map(dep => (
                <div key={dep.id} className="flex items-center justify-between p-3 border border-border rounded-xl bg-white">
                  <div>
                    <p className="font-semibold text-sm text-foreground">{dep.nome} {dep.cognome}</p>
                    <p className="text-xs text-muted-foreground font-mono">{dep.codiceFiscale} · {dep.eta} anni · {dep.mesiCarico} mesi · {dep.percentualeCarico}% carico</p>
                  </div>
                  <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => remove(dep.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
