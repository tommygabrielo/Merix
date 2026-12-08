import { neon } from "@neondatabase/serverless";

// DATABASE_URL défini : base Neon en ligne. Sinon : base locale dans ./.pglite
async function connect() {
  let query;
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    query = (text, params = []) => sql.query(text, params);
  } else {
    if (process.env.VERCEL) throw new Error("DATABASE_URL manquant sur Vercel");
    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite("./.pglite");
    query = async (text, params = []) => (await db.query(text, params)).rows;
  }
  await query(`
    CREATE TABLE IF NOT EXISTS recettes (
      id SERIAL PRIMARY KEY,
      mois TEXT NOT NULL,
      date DATE,
      client TEXT NOT NULL,
      titre TEXT NOT NULL DEFAULT '',
      service TEXT NOT NULL DEFAULT '',
      prix INTEGER NOT NULL DEFAULT 0 CHECK (prix >= 0),
      charge INTEGER NOT NULL DEFAULT 0 CHECK (charge >= 0),
      reste INTEGER NOT NULL DEFAULT 0 CHECK (reste >= 0)
    )`);
  return query;
}

export async function query(text, params) {
  globalThis.__merixDb ??= connect().catch((e) => {
    globalThis.__merixDb = undefined;
    throw e;
  });
  const run = await globalThis.__merixDb;
  // Colonnes ajoutées après la première version : créées aussi dans les bases existantes.
  // (changer le nom __merixSchema2 à chaque nouvelle colonne)
  globalThis.__merixSchema2 ??= run(`
    ALTER TABLE recettes
      ADD COLUMN IF NOT EXISTS impaye BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS non_termine BOOLEAN NOT NULL DEFAULT FALSE`).catch((e) => {
    globalThis.__merixSchema2 = undefined;
    throw e;
  });
  await globalThis.__merixSchema2;
  return run(text, params);
}
