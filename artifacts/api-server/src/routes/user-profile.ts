import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { userProfilesTable } from "@workspace/db/schema";

const router: IRouter = Router();

function serializeProfile(p: any) {
  return {
    ...p,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
    updatedAt: p.updatedAt instanceof Date ? p.updatedAt.toISOString() : p.updatedAt,
  };
}

router.get("/", async (req, res) => {
  try {
    let [profile] = await db.select().from(userProfilesTable).limit(1);
    if (!profile) {
      const [created] = await db.insert(userProfilesTable).values({
        annoFiscale: 2025,
      }).returning();
      profile = created;
    }
    res.json(serializeProfile(profile));
  } catch (err) {
    req.log.error({ err }, "Error getting user profile");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

router.put("/", async (req, res) => {
  try {
    const { nome, cognome, codiceFiscale, annoFiscale, redditoLavoro, redditoAffitti, redditoAltro, email } = req.body;

    let [profile] = await db.select().from(userProfilesTable).limit(1);

    const updates: any = { updatedAt: new Date() };
    if (nome !== undefined) updates.nome = nome;
    if (cognome !== undefined) updates.cognome = cognome;
    if (codiceFiscale !== undefined) updates.codiceFiscale = codiceFiscale;
    if (annoFiscale !== undefined) updates.annoFiscale = annoFiscale;
    if (redditoLavoro !== undefined) updates.redditoLavoro = parseFloat(redditoLavoro);
    if (redditoAffitti !== undefined) updates.redditoAffitti = parseFloat(redditoAffitti);
    if (redditoAltro !== undefined) updates.redditoAltro = parseFloat(redditoAltro);
    if (email !== undefined) updates.email = email;

    let result;
    if (profile) {
      const { eq } = await import("drizzle-orm");
      const [updated] = await db.update(userProfilesTable).set(updates).where(eq(userProfilesTable.id, profile.id)).returning();
      result = updated;
    } else {
      const [created] = await db.insert(userProfilesTable).values({ annoFiscale: 2025, ...updates }).returning();
      result = created;
    }

    res.json(serializeProfile(result));
  } catch (err) {
    req.log.error({ err }, "Error updating user profile");
    res.status(500).json({ error: "server_error", message: "Errore interno del server" });
  }
});

export default router;
