import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { toutes } from "@/lib/recettes";
import { ar, moisCourant, nomMois, totaux } from "@/lib/format";
import { preferences } from "@/lib/preferences";
import Entete from "./entete";
import Liste from "./liste";
import { AttenteLien } from "./chargeur";

export default async function Accueil({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  await requireAuth();
  const { langue, t } = await preferences();
  const rows = await toutes();

  const mois = [...new Set([...rows.map((r) => r.mois), moisCourant()])].sort();
  const demande = (await searchParams).mois;
  const choisi = demande && /^\d{4}-\d{2}$/.test(demande) ? demande : moisCourant();
  const duMois = rows.filter((r) => r.mois === choisi);
  const tot = totaux(duMois);

  return (
    <main>
      <Entete page="recettes" />

      <div className="fondu">
        <div className="mois">
          {mois.toReversed().map((m) => (
            <Link key={m} href={`/?mois=${m}`} className={m === choisi ? "actif" : ""}>
              {nomMois(m, langue)}
              <AttenteLien />
            </Link>
          ))}
        </div>
      </div>

      <section className="stats">
        <div className="card principal">
          <span>{t.recette} — {nomMois(choisi, langue)}</span>
          <strong>{ar(tot.net, langue)}</strong>
        </div>
        <div className="card"><span>{t.totalPrix}</span><strong>{ar(tot.brut, langue)}</strong></div>
        <div className="card"><span>{t.charges}</span><strong>{ar(tot.charge, langue)}</strong></div>
        <div className="card"><span>{t.reste}</span><strong>{ar(tot.reste, langue)}</strong></div>
        <div className="card"><span>{t.impaye}</span><strong className={tot.impaye ? "du" : ""}>{ar(tot.impaye, langue)}</strong></div>
      </section>

      <Liste key={choisi} rows={duMois} />

      <Link href="/recette/nouveau" className="ajouter">{t.ajouter}<AttenteLien /></Link>
    </main>
  );
}
