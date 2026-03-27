import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { documentsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { runOcrOnBase64 } from "../lib/ocr-service.js";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const docs = await db.select().from(documentsTable).orderBy(documentsTable.createdAt);
    const result = docs.map(d => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
    }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error listing documents");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { fileName, fileType, fileData, category } = req.body;
    if (!fileName || !fileType || !fileData || !category) {
      return res.status(400).json({ error: "bad_request", message: "Campi obbligatori mancanti" });
    }
    const [doc] = await db.insert(documentsTable).values({
      fileName,
      fileType,
      fileData,
      category,
      status: "pending",
    }).returning();
    res.status(201).json({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error creating document");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, id));
    if (!doc) return res.status(404).json({ error: "not_found", message: "Documento non trovato" });
    res.json({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error getting document");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { category, status } = req.body;
    const [doc] = await db.update(documentsTable)
      .set({ category, status, updatedAt: new Date() })
      .where(eq(documentsTable.id, id))
      .returning();
    if (!doc) return res.status(404).json({ error: "not_found", message: "Documento non trovato" });
    res.json({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Error updating document");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(documentsTable).where(eq(documentsTable.id, id));
    res.json({ success: true, message: "Documento eliminato" });
  } catch (err) {
    req.log.error({ err }, "Error deleting document");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.post("/:id/ocr", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, id));
    if (!doc) return res.status(404).json({ error: "not_found", message: "Documento non trovato" });

    await db.update(documentsTable)
      .set({ status: "ocr_processing", updatedAt: new Date() })
      .where(eq(documentsTable.id, id));

    const result = await runOcrOnBase64(doc.fileData, doc.fileType);

    await db.update(documentsTable)
      .set({
        ocrText: result.rawText,
        ocrConfidence: result.confidence,
        status: "ocr_done",
        updatedAt: new Date(),
      })
      .where(eq(documentsTable.id, id));

    res.json({
      documentId: id,
      rawText: result.rawText,
      confidence: result.confidence,
      extractedAmount: result.extractedAmount,
      extractedDate: result.extractedDate,
      extractedDescription: result.extractedDescription,
      extractedCodiceFiscale: result.extractedCodiceFiscale,
      keywords: result.keywords,
    });
  } catch (err) {
    req.log.error({ err }, "Error running OCR");
    await db.update(documentsTable)
      .set({ status: "error", updatedAt: new Date() })
      .where(eq(documentsTable.id, parseInt(req.params.id)));
    res.status(500).json({ error: "ocr_error", message: "Errore durante l'elaborazione OCR" });
  }
});

export default router;
