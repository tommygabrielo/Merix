import { query } from "./db.mjs";

export type Recette = {
  id: number;
  mois: string;
  date: string | null;
  client: string;
  titre: string;
  service: string;
  prix: number;
  charge: number;
  reste: number;
  impaye: boolean;
  non_termine: boolean;
};

const COLS = "id, mois, to_char(date, 'YYYY-MM-DD') AS date, client, titre, service, prix, charge, reste, impaye, non_termine";

export async function toutes(): Promise<Recette[]> {
  return (await query(`SELECT ${COLS} FROM recettes ORDER BY mois, date NULLS LAST, id`)) as Recette[];
}

export async function une(id: number): Promise<Recette | undefined> {
  return ((await query(`SELECT ${COLS} FROM recettes WHERE id = $1`, [id])) as Recette[])[0];
}

export async function annees(): Promise<string[]> {
  const rows = (await query("SELECT DISTINCT left(mois, 4) AS annee FROM recettes ORDER BY annee DESC")) as { annee: string }[];
  return rows.map((r) => r.annee);
}
