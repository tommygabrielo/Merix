import type { Langue } from "./i18n";

const NOMS = { fr: ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };

export const ar = (n: number, langue: Langue) => n.toLocaleString(langue === "en" ? "en-US" : "fr-FR") + " Ar";

export const nomMois = (mois: string, langue: Langue) => `${NOMS[langue][Number(mois.slice(5)) - 1]} ${mois.slice(0, 4)}`;

export const dateFr = (d: string | null) => (d ? d.split("-").reverse().join("/") : "—");

// Date absente ou en dehors du mois de la ligne (erreurs de saisie venant d'Excel).
export const dateDouteuse = (r: { date: string | null; mois: string }) => !r.date?.startsWith(r.mois);

export const moisCourant = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Indian/Antananarivo" }).format(new Date()).slice(0, 7);

export const aujourdhui = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Indian/Antananarivo" }).format(new Date());

export function totaux(rows: { prix: number; charge: number; reste: number; impaye: boolean }[]) {
  const impaye = rows.reduce((s, r) => s + (r.impaye ? r.prix : 0), 0);
  const brut = rows.reduce((s, r) => s + r.prix, 0);
  const charge = rows.reduce((s, r) => s + r.charge, 0);
  const reste = rows.reduce((s, r) => s + r.reste, 0);
  return { brut, charge, reste, impaye, net: brut - charge };
}
