export interface FiscalRule {
  category: string;
  fiscalType: "detraibile" | "deducibile" | "non_valido";
  percentage?: number;
  maxAmount?: number;
  franchise?: number;
  description: string;
  keywords: string[];
  codiceOnere?: string;
}

export const FISCAL_RULES: Record<string, FiscalRule> = {
  spese_sanitarie: {
    category: "spese_sanitarie",
    fiscalType: "detraibile",
    percentage: 19,
    franchise: 129.11,
    description: "Spese mediche e sanitarie",
    keywords: ["farmaco", "medicinale", "ticket", "visita", "analisi", "otc", "medico", "ospedale", "clinica", "ricevuta", "prescrizione", "dentista", "ottico", "fisioterapia", "parafarma", "farmacia"],
    codiceOnere: "E1",
  },
  mutuo_prima_casa: {
    category: "mutuo_prima_casa",
    fiscalType: "detraibile",
    percentage: 19,
    maxAmount: 4000,
    description: "Interessi passivi mutuo prima casa",
    keywords: ["mutuo", "interessi", "prima casa", "banca", "finanziamento", "ipoteca"],
    codiceOnere: "E7",
  },
  assicurazioni: {
    category: "assicurazioni",
    fiscalType: "detraibile",
    percentage: 19,
    maxAmount: 530,
    description: "Premi assicurativi vita e infortuni",
    keywords: ["assicurazione", "premio", "polizza", "vita", "infortuni", "rc"],
    codiceOnere: "E36",
  },
  istruzione: {
    category: "istruzione",
    fiscalType: "detraibile",
    percentage: 19,
    maxAmount: 800,
    description: "Spese di istruzione universitaria",
    keywords: ["università", "tasse universitarie", "istruzione", "scuola", "corso", "formazione", "master"],
    codiceOnere: "E8",
  },
  spese_sportive_figli: {
    category: "spese_sportive_figli",
    fiscalType: "detraibile",
    percentage: 19,
    maxAmount: 210,
    description: "Spese per attività sportive figli",
    keywords: ["sport", "palestra", "calcio", "nuoto", "tennis", "attività sportiva", "iscrizione"],
    codiceOnere: "E9",
  },
  veterinarie: {
    category: "veterinarie",
    fiscalType: "detraibile",
    percentage: 19,
    franchise: 129.11,
    maxAmount: 550,
    description: "Spese veterinarie",
    keywords: ["veterinario", "veterinaria", "animale", "cane", "gatto", "pet"],
    codiceOnere: "E35",
  },
  donazioni: {
    category: "donazioni",
    fiscalType: "detraibile",
    percentage: 26,
    description: "Donazioni a organizzazioni non profit",
    keywords: ["donazione", "contributo", "beneficenza", "onlus", "ets", "associazione"],
    codiceOnere: "E22",
  },
  affitti_studenti: {
    category: "affitti_studenti",
    fiscalType: "detraibile",
    percentage: 19,
    maxAmount: 2633,
    description: "Canoni di locazione studenti universitari",
    keywords: ["affitto", "locazione", "canone", "studente"],
    codiceOnere: "E33",
  },
  contributi_previdenziali: {
    category: "contributi_previdenziali",
    fiscalType: "deducibile",
    percentage: 100,
    description: "Contributi previdenziali e assistenziali",
    keywords: ["contributi", "inps", "previdenziale", "pensione", "cassa"],
    codiceOnere: "E21",
  },
  colf_badanti: {
    category: "colf_badanti",
    fiscalType: "deducibile",
    percentage: 100,
    maxAmount: 1549.37,
    description: "Contributi per colf, badanti e collaboratori domestici",
    keywords: ["colf", "badante", "domestica", "collaboratrice", "assistente"],
    codiceOnere: "E23",
  },
  contributi_volontari: {
    category: "contributi_volontari",
    fiscalType: "deducibile",
    percentage: 100,
    description: "Contributi versati a fondi pensione",
    keywords: ["fondo pensione", "previdenza complementare", "pip"],
    codiceOnere: "E27",
  },
  bonus_ristrutturazione: {
    category: "bonus_ristrutturazione",
    fiscalType: "detraibile",
    percentage: 50,
    maxAmount: 96000,
    description: "Bonus ristrutturazione edilizia",
    keywords: ["ristrutturazione", "manutenzione", "lavori", "edilizia", "impresa"],
    codiceOnere: "E41",
  },
  superbonus: {
    category: "superbonus",
    fiscalType: "detraibile",
    percentage: 70,
    description: "Superbonus 110%/70% efficienza energetica",
    keywords: ["superbonus", "cappotto", "fotovoltaico", "pompa di calore", "efficienza energetica"],
    codiceOnere: "E61",
  },
  bonus_mobili: {
    category: "bonus_mobili",
    fiscalType: "detraibile",
    percentage: 50,
    maxAmount: 5000,
    description: "Bonus mobili ed elettrodomestici",
    keywords: ["mobili", "elettrodomestico", "cucina", "frigorifero", "lavatrice", "arredamento"],
    codiceOnere: "E57",
  },
  certificazione_unica: {
    category: "certificazione_unica",
    fiscalType: "non_valido",
    percentage: 0,
    description: "Certificazione Unica (reddito)",
    keywords: ["certificazione unica", "cu", "sostituto imposta", "datore lavoro"],
  },
  reddito_affitti: {
    category: "reddito_affitti",
    fiscalType: "non_valido",
    percentage: 0,
    description: "Redditi da affitto",
    keywords: ["affitto", "locazione", "canone"],
  },
};

export function getRuleForCategory(category: string): FiscalRule | null {
  return FISCAL_RULES[category] || null;
}

export function calculateDeductibleAmount(amount: number, rule: FiscalRule): number {
  if (!rule.percentage) return 0;
  
  let effectiveAmount = amount;
  
  if (rule.franchise && effectiveAmount <= rule.franchise) return 0;
  if (rule.franchise) effectiveAmount -= rule.franchise;
  if (rule.maxAmount) effectiveAmount = Math.min(effectiveAmount, rule.maxAmount);
  
  if (rule.fiscalType === "detraibile") {
    return (effectiveAmount * rule.percentage) / 100;
  } else if (rule.fiscalType === "deducibile") {
    return effectiveAmount;
  }
  return 0;
}

export function calculateIRPEF(redditoImponibile: number): number {
  let irpef = 0;
  if (redditoImponibile <= 0) return 0;
  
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
  certificazione_unica: "Certificazione Unica",
  reddito_affitti: "Redditi da Affitto",
  fabbricati: "Fabbricati",
  terreni: "Terreni",
  redditi_esteri: "Redditi Esteri",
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
};

export const OCR_KEYWORDS_PATTERN = /farmaco|medicinale|ticket|visita|analisi|otc|mutuo|interessi|assicurazione|affitto|locazione|dentista|medico|ospedale|clinica|veterinario|donazione|università|sport|palestra|contributi|colf|badante|ristrutturazione|superbonus|mobili/gi;
