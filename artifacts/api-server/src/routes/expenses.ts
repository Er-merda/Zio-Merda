import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { expensesTable, dependentsTable, documentsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { getRuleForCategory, calculateDeductibleAmount, validateDocumentCategory, getSubcategoryByKey, classifyBeneficiary } from "../lib/fiscal-rules.js";

const router: IRouter = Router();

function serializeExpense(e: any) {
  return {
    ...e,
    createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
    updatedAt: e.updatedAt instanceof Date ? e.updatedAt.toISOString() : e.updatedAt,
  };
}

router.get("/", async (req, res) => {
  try {
    const expenses = await db.select().from(expensesTable).orderBy(expensesTable.createdAt);
    res.json(expenses.map(serializeExpense));
  } catch (err) {
    req.log.error({ err }, "Error listing expenses");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      documentId, category, subcategory, description, amount,
      expenseDate, codiceFiscale, ocrAmount, ocrDescription,
      childCodiceFiscale, splitPercentage,
    } = req.body;

    if (!category || !description || amount === undefined) {
      return res.status(400).json({ error: "bad_request", message: "Campi obbligatori mancanti" });
    }

    const rule = getRuleForCategory(category);
    const fiscalType = rule?.fiscalType ?? "da_verificare";
    const deductibleAmount = rule ? calculateDeductibleAmount(parseFloat(amount), rule) : null;
    const validationStatus = rule ? "valid" : "pending";
    const validationMessage: string | null = null;

    // Determine beneficiary type (preliminary, full check happens in /validate)
    const beneficiaryType = childCodiceFiscale ? "figlio" : "personale";
    const split = splitPercentage ?? (childCodiceFiscale ? 50 : 100);

    const [expense] = await db.insert(expensesTable).values({
      documentId: documentId || null,
      category,
      subcategory: subcategory || null,
      description,
      amount: parseFloat(amount),
      expenseDate: expenseDate || null,
      codiceFiscale: codiceFiscale || null,
      ocrAmount: ocrAmount !== undefined && ocrAmount !== null ? parseFloat(ocrAmount) : null,
      ocrDescription: ocrDescription || null,
      validationStatus,
      validationMessage,
      fiscalType,
      deductibleAmount,
      beneficiaryType,
      childCodiceFiscale: childCodiceFiscale || null,
      splitPercentage: split,
    }).returning();

    res.status(201).json(serializeExpense(expense));
  } catch (err) {
    req.log.error({ err }, "Error creating expense");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [expense] = await db.select().from(expensesTable).where(eq(expensesTable.id, id));
    if (!expense) return res.status(404).json({ error: "not_found", message: "Spesa non trovata" });
    res.json(serializeExpense(expense));
  } catch (err) {
    req.log.error({ err }, "Error getting expense");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { category, subcategory, description, amount, expenseDate, codiceFiscale } = req.body;

    let updates: any = { updatedAt: new Date() };
    if (category !== undefined) updates.category = category;
    if (subcategory !== undefined) updates.subcategory = subcategory;
    if (description !== undefined) updates.description = description;
    if (amount !== undefined) updates.amount = parseFloat(amount);
    if (expenseDate !== undefined) updates.expenseDate = expenseDate;
    if (codiceFiscale !== undefined) updates.codiceFiscale = codiceFiscale;

    if (category && amount !== undefined) {
      const rule = getRuleForCategory(category);
      if (rule) {
        updates.fiscalType = rule.fiscalType;
        updates.deductibleAmount = calculateDeductibleAmount(parseFloat(amount), rule);
        updates.validationStatus = "valid";
      }
    }

    const [expense] = await db.update(expensesTable)
      .set(updates)
      .where(eq(expensesTable.id, id))
      .returning();
    if (!expense) return res.status(404).json({ error: "not_found", message: "Spesa non trovata" });
    res.json(serializeExpense(expense));
  } catch (err) {
    req.log.error({ err }, "Error updating expense");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(expensesTable).where(eq(expensesTable.id, id));
    res.json({ success: true, message: "Spesa eliminata" });
  } catch (err) {
    req.log.error({ err }, "Error deleting expense");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.post("/:id/validate", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [expense] = await db.select().from(expensesTable).where(eq(expensesTable.id, id));
    if (!expense) return res.status(404).json({ error: "not_found", message: "Spesa non trovata" });

    let ocrText = "";
    let ocrKeywords: string[] = [];

    if (expense.documentId) {
      const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, expense.documentId));
      if (doc?.ocrText) {
        ocrText = doc.ocrText;
      }
    }
    if (expense.ocrDescription) ocrText = ocrText || expense.ocrDescription;

    const sub = getSubcategoryByKey(expense.category);
    const rule = getRuleForCategory(expense.category);

    let isValid = false;
    let fiscalType: string = "da_verificare";
    let deductibleAmount = 0;
    let message = "";
    let ocrMismatch = false;
    let ocrMismatchDetails: string | null = null;

    if (expense.ocrAmount !== null && expense.ocrAmount !== undefined) {
      const diff = Math.abs(expense.ocrAmount - expense.amount);
      if (diff > 0.5) {
        ocrMismatch = true;
        ocrMismatchDetails = `Importo non corrispondente: OCR rileva €${expense.ocrAmount.toFixed(2)} ma è stato inserito €${expense.amount.toFixed(2)}. Verifica lo scontrino o la fattura.`;
      }
    }

    let categoryValidation = { isCorrectCategory: true, severity: "ok" as "ok" | "warning" | "error", message: "", suggestedCategory: undefined as string | undefined };
    if (ocrText && ocrText.length > 20) {
      categoryValidation = validateDocumentCategory(expense.category, ocrText, ocrKeywords);
    }

    // Check figlio a carico
    const allDependents = await db.select().from(dependentsTable);
    const beneficiaryCheck = classifyBeneficiary(
      expense.category,
      expense.childCodiceFiscale ?? null,
      expense.splitPercentage ?? 100,
      allDependents.map(d => ({
        codiceFiscale: d.codiceFiscale,
        nome: d.nome,
        cognome: d.cognome,
        eta: d.eta,
        mesiCarico: d.mesiCarico,
        percentualeCarico: d.percentualeCarico,
      }))
    );

    if (!rule) {
      message = "Categoria non riconosciuta nel sistema fiscale — verifica manualmente";
      fiscalType = "da_verificare";
    } else if (!beneficiaryCheck.isValid) {
      // Figlio non trovato tra i familiari a carico
      isValid = false;
      fiscalType = rule.fiscalType;
      deductibleAmount = 0;
      message = beneficiaryCheck.message;
    } else if (categoryValidation.severity === "error" && !categoryValidation.isCorrectCategory) {
      isValid = false;
      fiscalType = rule.fiscalType;
      deductibleAmount = 0;
      message = categoryValidation.message;
    } else if (rule.fiscalType === "non_valido") {
      isValid = false;
      fiscalType = "non_valido";
      message = "Questa voce è un documento di reddito, non una spesa detraibile";
    } else if (rule.franchise && expense.amount <= rule.franchise) {
      isValid = false;
      fiscalType = rule.fiscalType;
      message = `Importo inferiore alla franchigia di €${rule.franchise.toFixed(2)} — la spesa non è detraibile finché non supera la soglia annuale`;
    } else if (ocrMismatch) {
      isValid = false;
      fiscalType = rule.fiscalType;
      deductibleAmount = calculateDeductibleAmount(expense.amount, rule);
      message = ocrMismatchDetails!;
    } else {
      isValid = true;
      fiscalType = rule.fiscalType;
      const split = beneficiaryCheck.splitPercentage / 100;
      if (rule.maxAmount && expense.amount > rule.maxAmount) {
        deductibleAmount = calculateDeductibleAmount(rule.maxAmount, rule) * split;
        const tipo = rule.fiscalType === "detraibile" ? "detrazione" : "deduzione";
        message = `Limite massimo superato (€${rule.maxAmount.toFixed(2)}). ${tipo} calcolata sul massimo: €${deductibleAmount.toFixed(2)}`;
      } else {
        deductibleAmount = calculateDeductibleAmount(expense.amount, rule) * split;
        const tipo = rule.fiscalType === "detraibile" ? "Detrazione" : "Deduzione";
        const pct = rule.percentage || 0;
        message = `✅ ${tipo} del ${pct}% — risparmio fiscale: €${deductibleAmount.toFixed(2)}`;
        if (beneficiaryCheck.message) message += ` · ${beneficiaryCheck.message}`;
        if (categoryValidation.severity === "warning") message += ` ⚠️ ${categoryValidation.message}`;
        if (sub?.requiresTracciabilita) message += ` — Pagamento tracciabile richiesto (no contanti).`;
      }
    }

    await db.update(expensesTable)
      .set({
        validationStatus: isValid ? "valid" : "invalid",
        validationMessage: message,
        fiscalType,
        deductibleAmount,
        beneficiaryType: beneficiaryCheck.beneficiaryType,
        splitPercentage: beneficiaryCheck.splitPercentage,
        updatedAt: new Date(),
      })
      .where(eq(expensesTable.id, id));

    res.json({
      expenseId: id,
      isValid,
      fiscalType,
      deductibleAmount,
      maxLimit: rule?.maxAmount || null,
      percentage: rule?.percentage || null,
      message,
      ocrMismatch,
      ocrMismatchDetails,
      categoryCheck: categoryValidation,
      beneficiaryCheck,
      requiredDocs: sub?.requiredDocs || [],
      quadro730: sub?.quadro730 || rule?.quadro730 || null,
    });
  } catch (err) {
    req.log.error({ err }, "Error validating expense");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

export default router;
