import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { expensesTable, userProfilesTable } from "@workspace/db/schema";
import { calculateIRPEF, CATEGORY_LABELS, getRuleForCategory, calculateDeductibleAmount } from "../lib/fiscal-rules.js";

const router: IRouter = Router();

router.get("/summary", async (req, res) => {
  try {
    const [profile] = await db.select().from(userProfilesTable).limit(1);
    const expenses = await db.select().from(expensesTable);

    const redditoLavoro = profile?.redditoLavoro || 0;
    const redditoAffitti = profile?.redditoAffitti || 0;
    const redditoAltro = profile?.redditoAltro || 0;
    const redditoLordo = redditoLavoro + redditoAffitti + redditoAltro;

    const categoryMap = new Map<string, { totalAmount: number; deductibleAmount: number; count: number; fiscalType: string }>();

    for (const expense of expenses) {
      if (!categoryMap.has(expense.category)) {
        const rule = getRuleForCategory(expense.category);
        categoryMap.set(expense.category, {
          totalAmount: 0,
          deductibleAmount: 0,
          count: 0,
          fiscalType: rule?.fiscalType || "da_verificare",
        });
      }
      const entry = categoryMap.get(expense.category)!;
      entry.totalAmount += expense.amount;
      entry.count++;

      const rule = getRuleForCategory(expense.category);
      if (rule && expense.validationStatus !== "invalid") {
        const deductible = expense.deductibleAmount !== null && expense.deductibleAmount !== undefined
          ? expense.deductibleAmount
          : calculateDeductibleAmount(expense.amount, rule);
        entry.deductibleAmount += deductible;
      }
    }

    const categorySummaries = Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      categoryLabel: CATEGORY_LABELS[category] || category,
      totalAmount: Math.round(data.totalAmount * 100) / 100,
      deductibleAmount: Math.round(data.deductibleAmount * 100) / 100,
      expenseCount: data.count,
      fiscalType: data.fiscalType,
    }));

    let totaleDetrazioni = 0;
    let totaleDeduzioni = 0;

    for (const summary of categorySummaries) {
      if (summary.fiscalType === "detraibile") {
        totaleDetrazioni += summary.deductibleAmount;
      } else if (summary.fiscalType === "deducibile") {
        totaleDeduzioni += summary.deductibleAmount;
      }
    }

    const redditoImponibile = Math.max(0, redditoLordo - totaleDeduzioni);
    const irpefLorda = calculateIRPEF(redditoImponibile);
    const irpefNetta = Math.max(0, irpefLorda - totaleDetrazioni);
    const creditoRimborso = totaleDetrazioni > irpefLorda ? totaleDetrazioni - irpefLorda : 0;

    const validExpenses = expenses.filter(e => e.validationStatus === "valid").length;

    res.json({
      redditoLordo: Math.round(redditoLordo * 100) / 100,
      irpefLorda: Math.round(irpefLorda * 100) / 100,
      totaleDetrazioni: Math.round(totaleDetrazioni * 100) / 100,
      totaleDeduzioni: Math.round(totaleDeduzioni * 100) / 100,
      redditoImponibile: Math.round(redditoImponibile * 100) / 100,
      irpefNetta: Math.round(irpefNetta * 100) / 100,
      creditoRimborso: Math.round(creditoRimborso * 100) / 100,
      categorySummaries,
      totalExpenses: expenses.length,
      validExpenses,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting tax summary");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.post("/export-pdf", async (req, res) => {
  try {
    const [profile] = await db.select().from(userProfilesTable).limit(1);
    const expenses = await db.select().from(expensesTable);

    const nome = profile ? `${profile.nome || ""} ${profile.cognome || ""}`.trim() : "Contribuente";
    const cf = profile?.codiceFiscale || "Non specificato";
    const anno = profile?.annoFiscale || 2025;

    const redditoLordo = (profile?.redditoLavoro || 0) + (profile?.redditoAffitti || 0) + (profile?.redditoAltro || 0);

    let totaleDetrazioni = 0;
    let totaleDeduzioni = 0;
    for (const exp of expenses) {
      if (exp.deductibleAmount && exp.validationStatus !== "invalid") {
        const rule = getRuleForCategory(exp.category);
        if (rule?.fiscalType === "detraibile") totaleDetrazioni += exp.deductibleAmount;
        else if (rule?.fiscalType === "deducibile") totaleDeduzioni += exp.deductibleAmount;
      }
    }

    const redditoImponibile = Math.max(0, redditoLordo - totaleDeduzioni);
    const irpefLorda = calculateIRPEF(redditoImponibile);
    const irpefNetta = Math.max(0, irpefLorda - totaleDetrazioni);

    const pdfContent = `MODELLO 730 - ANNO FISCALE ${anno}
===========================================
Contribuente: ${nome}
Codice Fiscale: ${cf}
Data elaborazione: ${new Date().toLocaleDateString("it-IT")}

REDDITI
-------
Reddito lordo: €${redditoLordo.toFixed(2)}
Deduzioni totali: €${totaleDeduzioni.toFixed(2)}
Reddito imponibile: €${redditoImponibile.toFixed(2)}

CALCOLO IRPEF
-------------
IRPEF lorda: €${irpefLorda.toFixed(2)}
Detrazioni totali: €${totaleDetrazioni.toFixed(2)}
IRPEF netta: €${irpefNetta.toFixed(2)}

SPESE (${expenses.length} documenti)
${expenses.map(e => `- ${CATEGORY_LABELS[e.category] || e.category}: €${e.amount.toFixed(2)} (${e.description})`).join("\n")}

===========================================
Generato da Modello 730 App
`;

    const pdfBase64 = Buffer.from(pdfContent).toString("base64");

    res.json({
      success: true,
      pdfData: pdfBase64,
      fileName: `modello730_${anno}_${nome.replace(/\s+/g, "_")}.txt`,
    });
  } catch (err) {
    req.log.error({ err }, "Error exporting PDF");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

export default router;
