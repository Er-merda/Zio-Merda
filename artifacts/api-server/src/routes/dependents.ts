import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { dependentsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const rows = await db.select().from(dependentsTable).orderBy(dependentsTable.createdAt);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { nome, cognome, codiceFiscale, eta, mesiCarico, percentualeCarico, relationship, profileId } = req.body;
    if (!nome || !cognome || !codiceFiscale || eta === undefined) {
      return res.status(400).json({ error: "bad_request", message: "nome, cognome, codiceFiscale, eta sono obbligatori" });
    }
    if ((mesiCarico ?? 12) < 1 || (mesiCarico ?? 12) > 12) {
      return res.status(400).json({ error: "bad_request", message: "mesiCarico deve essere tra 1 e 12" });
    }
    if ((percentualeCarico ?? 100) < 0 || (percentualeCarico ?? 100) > 100) {
      return res.status(400).json({ error: "bad_request", message: "percentualeCarico deve essere tra 0 e 100" });
    }
    const [row] = await db.insert(dependentsTable).values({
      profileId: profileId || null,
      nome,
      cognome,
      codiceFiscale: codiceFiscale.toUpperCase(),
      eta: parseInt(eta),
      mesiCarico: mesiCarico ?? 12,
      percentualeCarico: percentualeCarico ?? 100,
      relationship: relationship ?? "figlio",
    }).returning();
    res.status(201).json(row);
  } catch (err) {
    res.status(500).json({ error: "server_error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { mesiCarico, percentualeCarico } = req.body;
    const [row] = await db.update(dependentsTable)
      .set({ mesiCarico, percentualeCarico })
      .where(eq(dependentsTable.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "not_found" });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: "server_error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(dependentsTable).where(eq(dependentsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "server_error" });
  }
});

export default router;
