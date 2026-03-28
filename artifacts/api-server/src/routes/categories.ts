import { Router, type IRouter } from "express";
import { MACRO_CATEGORIES, autoClassifyFromOcr, validateDocumentCategory } from "../lib/fiscal-rules.js";

const router: IRouter = Router();

router.get("/", (_req, res) => {
  res.json(MACRO_CATEGORIES);
});

router.post("/classify", (req, res) => {
  const { ocrText, ocrKeywords } = req.body;
  if (!ocrText) {
    return res.status(400).json({ error: "bad_request", message: "ocrText è obbligatorio" });
  }
  const result = autoClassifyFromOcr(ocrText, ocrKeywords || []);
  res.json(result);
});

router.post("/validate-placement", (req, res) => {
  const { selectedSubcategory, ocrText, ocrKeywords } = req.body;
  if (!selectedSubcategory || !ocrText) {
    return res.status(400).json({ error: "bad_request", message: "selectedSubcategory e ocrText sono obbligatori" });
  }
  const result = validateDocumentCategory(selectedSubcategory, ocrText, ocrKeywords || []);
  res.json(result);
});

export default router;
