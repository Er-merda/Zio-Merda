import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { expensesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { getRuleForCategory, calculateDeductibleAmount } from "../lib/fiscal-rules.js";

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
    const { documentId, category, subcategory, description, amount, expenseDate, codiceFiscale, ocrAmount, ocrDescription } = req.body;
    if (!category || !description || amount === undefined) {
      return res.status(400).json({ error: "bad_request", message: "Campi obbligatori mancanti" });
    }

    let validationStatus = "pending";
    let validationMessage: string | null = null;
    let fiscalType: string | null = null;
    let deductibleAmount: number | null = null;

    if (ocrAmount !== undefined && ocrAmount !== null) {
      const diff = Math.abs(ocrAmount - amount);
      if (diff > 0.5) {
        validationStatus = "warning";
        validationMessage = `Importo non corrispondente: OCR rileva €${ocrAmount.toFixed(2)} ma hai inserito €${parseFloat(amount).toFixed(2)}`;
      }
    }

    if (ocrDescription && description) {
      const ocrLower = ocrDescription.toLowerCase();
      const descLower = description.toLowerCase();
      const hasOverlap = descLower.split(" ").some(word => word.length > 3 && ocrLower.includes(word));
      if (!hasOverlap && validationStatus === "pending") {
        validationStatus = "warning";
        validationMessage = "Descrizione incoerente con il documento OCR";
      }
    }

    const rule = getRuleForCategory(category);
    if (rule) {
      fiscalType = rule.fiscalType;
      deductibleAmount = calculateDeductibleAmount(parseFloat(amount), rule);
      if (validationStatus === "pending") {
        validationStatus = "valid";
      }
    } else {
      fiscalType = "da_verificare";
      validationStatus = "pending";
    }

    const [expense] = await db.insert(expensesTable).values({
      documentId: documentId || null,
      category,
      subcategory: subcategory || null,
      description,
      amount: parseFloat(amount),
      expenseDate: expenseDate || null,
      codiceFiscale: codiceFiscale || null,
      ocrAmount: ocrAmount !== undefined ? parseFloat(ocrAmount) : null,
      ocrDescription: ocrDescription || null,
      validationStatus,
      validationMessage,
      fiscalType,
      deductibleAmount,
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
        ocrMismatchDetails = `OCR rileva €${expense.ocrAmount.toFixed(2)} ma è stato inserito €${expense.amount.toFixed(2)}`;
      }
    }

    if (!rule) {
      message = "Categoria non riconosciuta — verifica manualmente";
      fiscalType = "da_verificare";
    } else {
      fiscalType = rule.fiscalType;
      deductibleAmount = calculateDeductibleAmount(expense.amount, rule);

      if (rule.fiscalType === "non_valido") {
        isValid = false;
        message = "Questa voce è un documento di reddito, non una spesa detraibile";
      } else if (rule.maxAmount && expense.amount > rule.maxAmount) {
        isValid = true;
        deductibleAmount = calculateDeductibleAmount(rule.maxAmount, rule);
        message = `Limite massimo superato: il limite per questa categoria è €${rule.maxAmount.toFixed(2)}. Importo detraibile calcolato sul massimo.`;
      } else if (rule.franchise && expense.amount <= rule.franchise) {
        isValid = false;
        message = `Importo inferiore alla franchigia di €${rule.franchise.toFixed(2)} — non detraibile`;
      } else {
        isValid = !ocrMismatch;
        message = ocrMismatch
          ? `Importo non corrispondente con il documento OCR`
          : `Spesa ${rule.fiscalType} al ${rule.percentage}% — importo ${rule.fiscalType === "detraibile" ? "detrazione" : "deduzione"}: €${deductibleAmount.toFixed(2)}`;
      }
    }

    await db.update(expensesTable)
      .set({
        validationStatus: isValid ? "valid" : "invalid",
        validationMessage: message,
        fiscalType,
        deductibleAmount,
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
    });
  } catch (err) {
    req.log.error({ err }, "Error validating expense");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

export default router;
