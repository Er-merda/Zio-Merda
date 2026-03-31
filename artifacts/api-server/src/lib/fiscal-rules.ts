export interface FiscalSubcategory {
  key: string;
  label: string;
  fiscalType: "detraibile" | "deducibile" | "non_valido";
  percentage: number;
  maxAmount?: number;
  franchise?: number;
  requiresTracciabilita: boolean;
  quadro730: string;
  notes?: string;
  keywords: string[];
  requiredDocs: string[];
}

export interface FiscalMacroCategory {
  key: string;
  label: string;
  icon: string;
  description: string;
  subcategories: FiscalSubcategory[];
}

export const MACRO_CATEGORIES: FiscalMacroCategory[] = [
  {
    key: "sanitarie",
    label: "Spese Sanitarie",
    icon: "🏥",
    description: "Visite, farmaci, analisi e prestazioni mediche (Det. 19%, franchigia €129,11)",
    subcategories: [
      {
        key: "medico_base",
        label: "Medico di base e visite mediche",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11,
        requiresTracciabilita: true, quadro730: "E1",
        keywords: ["visita", "medico", "dottore", "studio medico", "ambulatorio", "ticket"],
        requiredDocs: ["Ricevuta fiscale del medico o fattura"],
      },
      {
        key: "specialistica",
        label: "Prestazioni specialistiche",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11,
        requiresTracciabilita: true, quadro730: "E1",
        keywords: ["specialista", "specialistica", "cardiologo", "dermatologo", "ortopedico", "ginecologo", "oculista", "neurologo", "chirurgo", "fisioterapia"],
        requiredDocs: ["Fattura o ricevuta del medico specialista"],
      },
      {
        key: "farmaci",
        label: "Farmaci (scontrino parlante)",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11,
        requiresTracciabilita: false, quadro730: "E1",
        notes: "Obbligatorio scontrino parlante con CF e codice farmaco",
        keywords: ["farmacia", "farmaco", "medicinale", "otc", "equivalente", "tachipirina", "antibiotico", "prescrizione", "parafarmacia"],
        requiredDocs: ["Scontrino parlante con codice fiscale e codice farmaco"],
      },
      {
        key: "analisi",
        label: "Analisi e diagnostica (radiologia, laboratorio)",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11,
        requiresTracciabilita: false, quadro730: "E1",
        keywords: ["analisi", "esame", "radiografia", "risonanza", "ecografia", "tac", "laboratorio", "diagnostica", "prelievo", "scintigrafia"],
        requiredDocs: ["Ricevuta SSN o fattura laboratorio/clinica"],
      },
      {
        key: "ricovero",
        label: "Ricoveri e interventi chirurgici",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11,
        requiresTracciabilita: true, quadro730: "E1",
        keywords: ["ricovero", "ospedale", "clinica", "degenza", "operazione", "intervento", "pronto soccorso"],
        requiredDocs: ["Fattura ospedale/clinica"],
      },
      {
        key: "dispositivi_medici",
        label: "Dispositivi medici con marcatura CE",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11,
        requiresTracciabilita: false, quadro730: "E1",
        notes: "Il prodotto deve avere marcatura CE come dispositivo medico",
        keywords: ["dispositivo medico", "marcatura ce", "protesi", "apparecchio acustico", "occhiali", "lenti"],
        requiredDocs: ["Fattura con indicazione della marcatura CE"],
      },
      {
        key: "terapie_riabilitative",
        label: "Fisioterapia e riabilitazione",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11,
        requiresTracciabilita: true, quadro730: "E1",
        keywords: ["fisioterapia", "riabilitazione", "logopedia", "psicomotricità", "kinesiterapia", "massoterapia"],
        requiredDocs: ["Ricevuta o fattura del professionista sanitario"],
      },
      {
        key: "veterinarie",
        label: "Spese veterinarie",
        fiscalType: "detraibile", percentage: 19, franchise: 129.11, maxAmount: 550,
        requiresTracciabilita: true, quadro730: "E35",
        notes: "Limite massimo €550/anno",
        keywords: ["veterinario", "veterinaria", "animale", "cane", "gatto", "pet", "clinica veterinaria"],
        requiredDocs: ["Fattura del veterinario"],
      },
    ],
  },
  {
    key: "casa",
    label: "Casa e Immobili",
    icon: "🏠",
    description: "Mutui, ristrutturazioni, bonus edilizi e affitti",
    subcategories: [
      {
        key: "mutuo_acquisto",
        label: "Interessi mutuo acquisto abitazione principale",
        fiscalType: "detraibile", percentage: 19, maxAmount: 4000,
        requiresTracciabilita: true, quadro730: "E7",
        keywords: ["mutuo", "interessi passivi", "prima casa", "abitazione principale", "piano ammortamento", "rata mutuo"],
        requiredDocs: ["Estratto conto mutuo con quota interessi, atto di acquisto"],
      },
      {
        key: "mutuo_costruzione",
        label: "Interessi mutuo costruzione abitazione principale",
        fiscalType: "detraibile", percentage: 19, maxAmount: 2582.28,
        requiresTracciabilita: true, quadro730: "E8",
        keywords: ["mutuo costruzione", "costruzione abitazione", "edificazione"],
        requiredDocs: ["Estratto conto mutuo costruzione"],
      },
      {
        key: "ristrutturazione",
        label: "Ristrutturazione edilizia (Bonus 50%)",
        fiscalType: "detraibile", percentage: 50, maxAmount: 96000,
        requiresTracciabilita: true, quadro730: "E41",
        keywords: ["ristrutturazione", "manutenzione straordinaria", "lavori edili", "impresa edile", "restauro", "risanamento"],
        requiredDocs: ["Fattura impresa, bonifico parlante, comunicazione ENEA"],
      },
      {
        key: "ecobonus",
        label: "Risparmio energetico (Ecobonus)",
        fiscalType: "detraibile", percentage: 65,
        requiresTracciabilita: true, quadro730: "E61",
        keywords: ["ecobonus", "risparmio energetico", "caldaia", "pannelli solari", "cappotto termico", "infissi", "serramenti"],
        requiredDocs: ["Fattura, bonifico parlante, asseverazione ENEA"],
      },
      {
        key: "superbonus",
        label: "Superbonus (70%)",
        fiscalType: "detraibile", percentage: 70,
        requiresTracciabilita: true, quadro730: "E61",
        keywords: ["superbonus", "110", "fotovoltaico", "pompa di calore", "isolamento termico"],
        requiredDocs: ["SAL certificato, asseverazione tecnica, visto conformità"],
      },
      {
        key: "sismabonus",
        label: "Interventi antisismici (Sismabonus)",
        fiscalType: "detraibile", percentage: 70, maxAmount: 96000,
        requiresTracciabilita: true, quadro730: "E41",
        keywords: ["sismabonus", "antisismico", "adeguamento sismico", "miglioramento sismico"],
        requiredDocs: ["Fattura, bonifico parlante, attestazione sismica"],
      },
      {
        key: "bonus_mobili",
        label: "Bonus mobili ed elettrodomestici",
        fiscalType: "detraibile", percentage: 50, maxAmount: 5000,
        requiresTracciabilita: true, quadro730: "E57",
        keywords: ["mobili", "elettrodomestici", "cucina componibile", "lavatrice", "frigorifero", "lavastoviglie", "arredamento"],
        requiredDocs: ["Fattura acquisto, bonifico o carta tracciabile"],
      },
      {
        key: "bonus_verde",
        label: "Bonus verde (giardini e terrazzi)",
        fiscalType: "detraibile", percentage: 36, maxAmount: 5000,
        requiresTracciabilita: true, quadro730: "E53",
        keywords: ["bonus verde", "giardino", "terrazzo", "verde", "giardiniere", "irrigazione", "prato"],
        requiredDocs: ["Fattura giardiniere/impresa, pagamento tracciabile"],
      },
    ],
  },
  {
    key: "affitti",
    label: "Affitti",
    icon: "🏢",
    description: "Canoni di locazione e affitti agevolati",
    subcategories: [
      {
        key: "affitto_abitazione_principale",
        label: "Canone locazione abitazione principale",
        fiscalType: "detraibile", percentage: 19, maxAmount: 991,
        requiresTracciabilita: true, quadro730: "E71",
        keywords: ["affitto", "locazione", "canone", "contratto affitto", "inquilino", "locatario"],
        requiredDocs: ["Contratto di locazione registrato, ricevute pagamento"],
      },
      {
        key: "affitto_concordato",
        label: "Canone concordato (4+4)",
        fiscalType: "detraibile", percentage: 19, maxAmount: 2000,
        requiresTracciabilita: true, quadro730: "E72",
        keywords: ["canone concordato", "4+4", "affitto concordato"],
        requiredDocs: ["Contratto concordato registrato"],
      },
      {
        key: "affitto_studenti",
        label: "Affitto studenti universitari fuori sede",
        fiscalType: "detraibile", percentage: 19, maxAmount: 2633,
        requiresTracciabilita: true, quadro730: "E33",
        notes: "Università almeno 100 km da residenza",
        keywords: ["affitto studente", "studente fuori sede", "università", "alloggio universitario"],
        requiredDocs: ["Contratto locazione, iscrizione università, distanza >100 km"],
      },
      {
        key: "affitto_giovani",
        label: "Affitto giovani under 31",
        fiscalType: "detraibile", percentage: 20, maxAmount: 2000,
        requiresTracciabilita: true, quadro730: "E71",
        notes: "Per under 31 con reddito <15493€",
        keywords: ["affitto giovani", "under 31", "prima casa giovani"],
        requiredDocs: ["Contratto locazione, documento identità"],
      },
    ],
  },
  {
    key: "istruzione",
    label: "Istruzione e Formazione",
    icon: "🎓",
    description: "Spese scolastiche e universitarie",
    subcategories: [
      {
        key: "infanzia_secondaria",
        label: "Scuola infanzia, primaria e secondaria",
        fiscalType: "detraibile", percentage: 19, maxAmount: 800,
        requiresTracciabilita: true, quadro730: "E8",
        keywords: ["scuola", "istituto scolastico", "mensa scolastica", "tasse scolastiche", "gita scolastica", "asilo"],
        requiredDocs: ["Ricevuta pagamento rette scolastiche"],
      },
      {
        key: "universita_pubblica",
        label: "Tasse universitarie (atenei pubblici)",
        fiscalType: "detraibile", percentage: 19,
        requiresTracciabilita: true, quadro730: "E8",
        notes: "Detraibili per intero",
        keywords: ["tassa universitaria", "ateneo", "università pubblica", "iscrizione università", "pagoPA"],
        requiredDocs: ["Ricevuta pagamento tasse universitarie"],
      },
      {
        key: "universita_privata",
        label: "Tasse universitarie (atenei privati)",
        fiscalType: "detraibile", percentage: 19,
        requiresTracciabilita: true, quadro730: "E8",
        notes: "Detraibili entro i limiti delle corrispondenti tasse degli atenei statali",
        keywords: ["università privata", "bocconi", "luiss", "cattolica", "iulm"],
        requiredDocs: ["Ricevuta tasse, tabella MIUR per equiparazione"],
      },
      {
        key: "master_formazione",
        label: "Master e corsi post-laurea",
        fiscalType: "detraibile", percentage: 19,
        requiresTracciabilita: true, quadro730: "E8",
        keywords: ["master", "post lauream", "dottorato", "specializzazione", "formazione professionale"],
        requiredDocs: ["Ricevuta di pagamento, programma del corso"],
      },
      {
        key: "asilo_nido",
        label: "Asilo nido",
        fiscalType: "detraibile", percentage: 19, maxAmount: 632,
        requiresTracciabilita: true, quadro730: "E27",
        keywords: ["asilo nido", "nido", "nido d'infanzia"],
        requiredDocs: ["Ricevuta pagamento rette nido"],
      },
    ],
  },
  {
    key: "sport_figli",
    label: "Sport e Attività Figli",
    icon: "⚽",
    description: "Iscrizioni attività sportive per figli 5-18 anni (det. 19%, max €210/figlio)",
    subcategories: [
      {
        key: "iscrizione_sportiva",
        label: "Associazioni sportive dilettantistiche",
        fiscalType: "detraibile", percentage: 19, maxAmount: 210,
        requiresTracciabilita: true, quadro730: "E9",
        notes: "Figli di età 5-18 anni. Max €210 a figlio",
        keywords: ["associazione sportiva", "sport", "calcio", "nuoto", "tennis", "pallavolo", "basket", "atletica", "danza"],
        requiredDocs: ["Ricevuta associazione sportiva con CF figlio"],
      },
      {
        key: "palestre_piscine",
        label: "Palestre e piscine (figli 5-18 anni)",
        fiscalType: "detraibile", percentage: 19, maxAmount: 210,
        requiresTracciabilita: true, quadro730: "E9",
        keywords: ["palestra", "piscina", "fitness", "nuoto", "iscrizione palestra"],
        requiredDocs: ["Ricevuta palestra/piscina con CF del figlio"],
      },
    ],
  },
  {
    key: "assicurazioni",
    label: "Assicurazioni",
    icon: "🛡️",
    description: "Polizze vita, infortuni e non autosufficienza",
    subcategories: [
      {
        key: "polizza_vita_infortuni",
        label: "Polizza vita e infortuni",
        fiscalType: "detraibile", percentage: 19, maxAmount: 530,
        requiresTracciabilita: true, quadro730: "E36",
        keywords: ["polizza vita", "assicurazione vita", "infortuni", "premio assicurativo", "assicurazione"],
        requiredDocs: ["Attestazione del premio pagato dalla compagnia assicurativa"],
      },
      {
        key: "non_autosufficienza",
        label: "Polizza non autosufficienza",
        fiscalType: "detraibile", percentage: 19, maxAmount: 1291.14,
        requiresTracciabilita: true, quadro730: "E36",
        notes: "Limite speciale di €1.291,14",
        keywords: ["non autosufficienza", "LTC", "long term care", "invalidità grave"],
        requiredDocs: ["Attestazione premio assicurativo per LTC"],
      },
    ],
  },
  {
    key: "contributi",
    label: "Contributi Previdenziali",
    icon: "🧾",
    description: "Contributi INPS, previdenza complementare e colf (deducibili dal reddito)",
    subcategories: [
      {
        key: "inps_obbligatori",
        label: "Contributi INPS obbligatori",
        fiscalType: "deducibile", percentage: 100,
        requiresTracciabilita: false, quadro730: "E21",
        keywords: ["inps", "contributi inps", "previdenziale", "cassa previdenziale", "contributi obbligatori"],
        requiredDocs: ["Certificazione Unica o estratto INPS"],
      },
      {
        key: "previdenza_complementare",
        label: "Fondi pensione e previdenza complementare",
        fiscalType: "deducibile", percentage: 100, maxAmount: 5164.57,
        requiresTracciabilita: false, quadro730: "E27",
        notes: "Deducibile fino a €5.164,57",
        keywords: ["fondo pensione", "pip", "previdenza complementare", "tfr", "pensione integrativa"],
        requiredDocs: ["Attestato versamenti fondo pensione"],
      },
      {
        key: "colf_badanti",
        label: "Contributi colf e badanti",
        fiscalType: "deducibile", percentage: 100, maxAmount: 1549.37,
        requiresTracciabilita: true, quadro730: "E23",
        keywords: ["colf", "badante", "collaboratrice domestica", "assistente familiare", "caregiver"],
        requiredDocs: ["Ricevute pagamento INPS per lavoratori domestici"],
      },
    ],
  },
  {
    key: "donazioni",
    label: "Donazioni",
    icon: "❤️",
    description: "Erogazioni liberali a enti non profit e organizzazioni",
    subcategories: [
      {
        key: "donazione_onlus",
        label: "ONLUS, APS, ETS e volontariato",
        fiscalType: "detraibile", percentage: 26, maxAmount: 30000,
        requiresTracciabilita: true, quadro730: "E22",
        keywords: ["onlus", "aps", "ets", "volontariato", "terzo settore", "donazione", "beneficenza"],
        requiredDocs: ["Ricevuta dell'ente con indicazione ETS/ONLUS"],
      },
      {
        key: "donazione_religiosa",
        label: "Istituzioni religiose e Stato",
        fiscalType: "detraibile", percentage: 19, maxAmount: 1032.91,
        requiresTracciabilita: true, quadro730: "E22",
        keywords: ["chiesa", "diocesi", "parrocchia", "otto per mille", "donazione religiosa"],
        requiredDocs: ["Ricevuta dell'istituzione religiosa"],
      },
      {
        key: "donazione_partito",
        label: "Partiti politici",
        fiscalType: "detraibile", percentage: 26, maxAmount: 30000,
        requiresTracciabilita: true, quadro730: "E22",
        keywords: ["partito politico", "contributo politico", "iscrizione partito"],
        requiredDocs: ["Ricevuta del partito politico"],
      },
    ],
  },
  {
    key: "trasporti",
    label: "Trasporti",
    icon: "🚆",
    description: "Abbonamenti trasporto pubblico",
    subcategories: [
      {
        key: "abbonamento_trasporto",
        label: "Abbonamenti trasporto pubblico locale/regionale",
        fiscalType: "detraibile", percentage: 19, maxAmount: 250,
        requiresTracciabilita: true, quadro730: "E10",
        keywords: ["abbonamento", "trasporto pubblico", "metro", "autobus", "tram", "treno", "ferroviario", "regionale"],
        requiredDocs: ["Ricevuta o attestazione abbonamento"],
      },
    ],
  },
  {
    key: "funebri",
    label: "Spese Funebri",
    icon: "⚰️",
    description: "Onoranze funebri (det. 19%, max €1.550)",
    subcategories: [
      {
        key: "onoranze_funebri",
        label: "Onoranze funebri e servizi funebri",
        fiscalType: "detraibile", percentage: 19, maxAmount: 1550,
        requiresTracciabilita: true, quadro730: "E35",
        keywords: ["funebre", "onoranze funebri", "agenzia funebre", "sepoltura", "cremazione", "lapide"],
        requiredDocs: ["Fattura agenzia funebre"],
      },
    ],
  },
  {
    key: "altri",
    label: "Altre Detrazioni",
    icon: "🧩",
    description: "Spese di assistenza, barriere architettoniche e casi particolari",
    subcategories: [
      {
        key: "assistenza_non_autosuff",
        label: "Spese assistenza non autosufficienti",
        fiscalType: "detraibile", percentage: 19, maxAmount: 2100,
        requiresTracciabilita: true, quadro730: "E14",
        keywords: ["assistenza", "badante", "non autosufficiente", "disabile", "assistente personale"],
        requiredDocs: ["Fattura/ricevuta dell'assistente, certificato di non autosufficienza"],
      },
      {
        key: "barriere_architettoniche",
        label: "Eliminazione barriere architettoniche",
        fiscalType: "detraibile", percentage: 75, maxAmount: 50000,
        requiresTracciabilita: true, quadro730: "E56",
        keywords: ["barriere architettoniche", "ascensore", "montascale", "disabili", "rampa", "adattamento"],
        requiredDocs: ["Fattura, bonifico parlante, documentazione tecnica"],
      },
      {
        key: "riscatto_laurea",
        label: "Riscatto laurea",
        fiscalType: "deducibile", percentage: 100,
        requiresTracciabilita: true, quadro730: "E21",
        keywords: ["riscatto laurea", "riscatto anni", "inps riscatto"],
        requiredDocs: ["Piano riscatto INPS e ricevute pagamento"],
      },
    ],
  },
];

export interface FiscalRule {
  category: string;
  subcategory?: string;
  fiscalType: "detraibile" | "deducibile" | "non_valido";
  percentage?: number;
  maxAmount?: number;
  franchise?: number;
  requiresTracciabilita?: boolean;
  description: string;
  keywords: string[];
  codiceOnere?: string;
  quadro730?: string;
}

export function getAllSubcategories(): FiscalSubcategory[] {
  return MACRO_CATEGORIES.flatMap(m => m.subcategories);
}

export function getSubcategoryByKey(key: string): FiscalSubcategory | null {
  return getAllSubcategories().find(s => s.key === key) || null;
}

export function getMacroByKey(key: string): FiscalMacroCategory | null {
  return MACRO_CATEGORIES.find(m => m.key === key) || null;
}

export function getRuleForCategory(category: string): FiscalRule | null {
  const sub = getSubcategoryByKey(category);
  if (sub) {
    return {
      category,
      fiscalType: sub.fiscalType,
      percentage: sub.percentage,
      maxAmount: sub.maxAmount,
      franchise: sub.franchise,
      requiresTracciabilita: sub.requiresTracciabilita,
      description: sub.label,
      keywords: sub.keywords,
      quadro730: sub.quadro730,
    };
  }
  const legacyMap: Record<string, FiscalRule> = {
    spese_sanitarie: { category: "spese_sanitarie", fiscalType: "detraibile", percentage: 19, franchise: 129.11, description: "Spese sanitarie", keywords: ["farmaco", "medico", "visita", "analisi"] },
    mutuo_prima_casa: { category: "mutuo_prima_casa", fiscalType: "detraibile", percentage: 19, maxAmount: 4000, description: "Mutuo prima casa", keywords: ["mutuo", "interessi"] },
    certificazione_unica: { category: "certificazione_unica", fiscalType: "non_valido", percentage: 0, description: "CU", keywords: ["certificazione unica"] },
  };
  return legacyMap[category] || null;
}

export function calculateDeductibleAmount(amount: number, rule: FiscalRule | FiscalSubcategory): number {
  const pct = "percentage" in rule ? rule.percentage : 0;
  const max = "maxAmount" in rule ? rule.maxAmount : undefined;
  const fr = "franchise" in rule ? rule.franchise : undefined;
  const type = "fiscalType" in rule ? rule.fiscalType : "non_valido";

  if (!pct || type === "non_valido") return 0;

  let effectiveAmount = amount;
  if (fr && effectiveAmount <= fr) return 0;
  if (fr) effectiveAmount -= fr;
  if (max) effectiveAmount = Math.min(effectiveAmount, max);

  if (type === "detraibile") return Math.round(effectiveAmount * pct) / 100;
  if (type === "deducibile") return effectiveAmount;
  return 0;
}

export function calculateIRPEF(redditoImponibile: number): number {
  if (redditoImponibile <= 0) return 0;
  let irpef = 0;
  if (redditoImponibile <= 28000) {
    irpef = redditoImponibile * 0.23;
  } else if (redditoImponibile <= 50000) {
    irpef = 28000 * 0.23 + (redditoImponibile - 28000) * 0.35;
  } else {
    irpef = 28000 * 0.23 + 22000 * 0.35 + (redditoImponibile - 50000) * 0.43;
  }
  return Math.round(irpef * 100) / 100;
}

export const CATEGORY_LABELS: Record<string, string> = {
  ...Object.fromEntries(
    MACRO_CATEGORIES.flatMap(m => m.subcategories.map(s => [s.key, s.label]))
  ),
  spese_sanitarie: "Spese Sanitarie",
  mutuo_prima_casa: "Mutuo Prima Casa",
  assicurazioni: "Assicurazioni",
  istruzione: "Istruzione",
  spese_sportive_figli: "Spese Sportive Figli",
  veterinarie: "Spese Veterinarie",
  donazioni: "Donazioni",
  affitti_studenti: "Affitti Studenti",
  contributi_previdenziali: "Contributi Previdenziali",
  colf_badanti: "Colf e Badanti",
  contributi_volontari: "Contributi Volontari",
  bonus_ristrutturazione: "Bonus Ristrutturazione",
  superbonus: "Superbonus",
  bonus_mobili: "Bonus Mobili",
  certificazione_unica: "Certificazione Unica",
  reddito_affitti: "Redditi da Affitto",
};

export const OCR_KEYWORDS_PATTERN = /farmaco|medicinale|ticket|visita|analisi|otc|mutuo|interessi|assicurazione|affitto|locazione|dentista|medico|ospedale|clinica|veterinario|donazione|università|sport|palestra|contributi|colf|badante|ristrutturazione|superbonus|mobili|farmacia|specialista|fisioterapia|laboratorio|ecografia|radiografia|ricovero/gi;

export interface AutoClassificationResult {
  suggestedMacro: string | null;
  suggestedSubcategory: string | null;
  confidence: number;
  matchedKeywords: string[];
  reason: string;
}

export function autoClassifyFromOcr(ocrText: string, ocrKeywords: string[]): AutoClassificationResult {
  const lowerText = ocrText.toLowerCase();
  const allKeywords = [...ocrKeywords, ...lowerText.match(OCR_KEYWORDS_PATTERN) || []].map(k => k.toLowerCase());
  const uniqueKeywords = [...new Set(allKeywords)];

  let bestMatch: { macro: FiscalMacroCategory; sub: FiscalSubcategory; score: number; matched: string[] } | null = null;

  for (const macro of MACRO_CATEGORIES) {
    for (const sub of macro.subcategories) {
      const matched = sub.keywords.filter(kw => uniqueKeywords.some(uk => uk.includes(kw) || kw.includes(uk)));
      const score = matched.length;
      if (score > 0 && (!bestMatch || score > bestMatch.score)) {
        bestMatch = { macro, sub, score, matched };
      }
    }
  }

  if (!bestMatch) {
    return { suggestedMacro: null, suggestedSubcategory: null, confidence: 0, matchedKeywords: [], reason: "Nessuna categoria rilevata dal testo OCR" };
  }

  const confidence = Math.min(100, bestMatch.score * 20);
  return {
    suggestedMacro: bestMatch.macro.key,
    suggestedSubcategory: bestMatch.sub.key,
    confidence,
    matchedKeywords: bestMatch.matched,
    reason: `Trovate ${bestMatch.score} parole chiave corrispondenti: ${bestMatch.matched.join(", ")}`,
  };
}

export interface CategoryValidationResult {
  isCorrectCategory: boolean;
  severity: "ok" | "warning" | "error";
  message: string;
  suggestedCategory?: string;
  suggestedMacro?: string;
}

export function validateDocumentCategory(
  selectedSubcategoryKey: string,
  ocrText: string,
  ocrKeywords: string[]
): CategoryValidationResult {
  const sub = getSubcategoryByKey(selectedSubcategoryKey);
  if (!sub) {
    return { isCorrectCategory: false, severity: "warning", message: "Categoria non riconosciuta nel sistema fiscale" };
  }

  const lowerText = ocrText.toLowerCase();
  const matchedInSelected = sub.keywords.filter(kw => lowerText.includes(kw));

  if (matchedInSelected.length >= 2) {
    return { isCorrectCategory: true, severity: "ok", message: `Documento coerente con la categoria "${sub.label}"` };
  }

  const classification = autoClassifyFromOcr(ocrText, ocrKeywords);

  if (!classification.suggestedSubcategory) {
    if (matchedInSelected.length >= 1) {
      return { isCorrectCategory: true, severity: "ok", message: `Documento probabilmente corretto per "${sub.label}"` };
    }
    return {
      isCorrectCategory: false,
      severity: "warning",
      message: `Il documento non contiene parole chiave riconoscibili per "${sub.label}". Verifica di aver selezionato la categoria corretta.`,
    };
  }

  if (classification.suggestedSubcategory === selectedSubcategoryKey) {
    return { isCorrectCategory: true, severity: "ok", message: `Documento confermato per la categoria "${sub.label}"` };
  }

  const suggestedSub = getSubcategoryByKey(classification.suggestedSubcategory);

  if (matchedInSelected.length >= 1) {
    return {
      isCorrectCategory: true,
      severity: "warning",
      message: `Il documento potrebbe essere più adatto alla categoria "${suggestedSub?.label || classification.suggestedSubcategory}". Parole chiave rilevate: ${classification.matchedKeywords.join(", ")}.`,
      suggestedCategory: classification.suggestedSubcategory,
      suggestedMacro: classification.suggestedMacro || undefined,
    };
  }

  const macroLabel = classification.suggestedMacro
    ? (MACRO_CATEGORIES.find(m => m.key === classification.suggestedMacro)?.label || classification.suggestedMacro)
    : "";

  return {
    isCorrectCategory: false,
    severity: "error",
    message: `⚠️ Categoria errata: il documento sembra appartenere a "${suggestedSub?.label || classification.suggestedSubcategory}"${macroLabel ? ` (${macroLabel})` : ""}, non a "${sub.label}". Parole chiave rilevate: ${classification.matchedKeywords.join(", ")}.`,
    suggestedCategory: classification.suggestedSubcategory,
    suggestedMacro: classification.suggestedMacro || undefined,
  };
}

// ─── CLASSIFICAZIONE BENEFICIARIO (Figli a carico) ───────────────────────────

export type BeneficiaryType = "personale" | "sanitaria_figlio" | "figlio_a_carico";

// Sottocategorie sanitarie: detraibili anche se il figlio NON è a carico
const MEDICAL_SUBCATEGORY_KEYS = new Set([
  "medico_base", "specialistica", "farmaci", "analisi", "ricovero",
  "dispositivi_medici", "terapie_riabilitative", "veterinarie",
]);

// Sottocategorie che richiedono il figlio A CARICO per essere detraibili
const REQUIRES_DEPENDENT_CHILD_KEYS = new Set([
  "iscrizione_sportiva", "palestre_piscine",
  "infanzia_secondaria", "universita_pubblica", "universita_privata",
  "master_formazione", "asilo_nido",
  "abbonamento_trasporto",
]);

export interface Dependent {
  codiceFiscale: string;
  nome?: string;
  cognome?: string;
  eta: number;
  mesiCarico: number;
  percentualeCarico: number;
}

export interface BeneficiaryClassification {
  beneficiaryType: BeneficiaryType;
  splitPercentage: number;
  quadro730: string | null;
  isValid: boolean;
  message: string;
}

export function classifyBeneficiary(
  subcategoryKey: string,
  childCf: string | null,
  requestedSplit: number,
  dependents: Dependent[]
): BeneficiaryClassification {
  const sub = getSubcategoryByKey(subcategoryKey);
  const quadro730 = sub?.quadro730 ?? null;

  // Nessun figlio associato → spesa personale
  if (!childCf) {
    return { beneficiaryType: "personale", splitPercentage: 100, quadro730, isValid: true, message: "" };
  }

  // Spesa sanitaria per figlio: detraibile sempre, anche se non a carico
  if (MEDICAL_SUBCATEGORY_KEYS.has(subcategoryKey)) {
    const split = requestedSplit > 0 ? requestedSplit : 50;
    return {
      beneficiaryType: "sanitaria_figlio",
      splitPercentage: split,
      quadro730,
      isValid: true,
      message: `Spesa sanitaria per figlio (CF: ${childCf}) — attribuita al ${split}% a questo dichiarante.`,
    };
  }

  // Altre spese per figlio: richiedono il figlio A CARICO
  if (REQUIRES_DEPENDENT_CHILD_KEYS.has(subcategoryKey)) {
    const dep = dependents.find(d => d.codiceFiscale.toUpperCase() === childCf.toUpperCase());

    if (!dep) {
      return {
        beneficiaryType: "figlio_a_carico",
        splitPercentage: 0,
        quadro730,
        isValid: false,
        message: `⚠️ Figlio non trovato tra i familiari a carico (CF: ${childCf}). Inserisci prima il figlio nella sezione "Familiari a carico" del tuo profilo oppure aggiungi questa spesa nel 730 del genitore che lo ha a carico.`,
      };
    }

    const maxReddito = dep.eta <= 24 ? 4000 : 2840.51;
    const limitLabel = dep.eta <= 24 ? "€4.000" : "€2.840,51";

    if (dep.percentualeCarico === 0) {
      return {
        beneficiaryType: "figlio_a_carico",
        splitPercentage: 0,
        quadro730,
        isValid: false,
        message: `⚠️ Il figlio ${childCf} risulta a carico 0% in questo 730. Aggiungi questa spesa nel 730 del genitore che lo ha a carico.`,
      };
    }

    const split = requestedSplit > 0 ? Math.min(requestedSplit, dep.percentualeCarico) : dep.percentualeCarico;

    return {
      beneficiaryType: "figlio_a_carico",
      splitPercentage: split,
      quadro730,
      isValid: true,
      message: `Spesa per figlio a carico (CF: ${childCf}, ${dep.mesiCarico} mesi, ${dep.percentualeCarico}% carico) — attribuita al ${split}% a questo dichiarante. Limite reddito figlio: ${limitLabel}.`,
    };
  }

  // Categoria non nella lista specifica → trattata come personale
  return { beneficiaryType: "personale", splitPercentage: 100, quadro730, isValid: true, message: "" };
}
