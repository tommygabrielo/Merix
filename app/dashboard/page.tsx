import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { toutes } from "@/lib/recettes";
import { ar, moisCourant, nomMois, totaux } from "@/lib/format";
import { preferences } from "@/lib/preferences";
import Entete from "../entete";
import { AttenteLien } from "../chargeur";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ annee?: string }> }) {
  await requireAuth();
  const { langue, t } = await preferences();
  const rows = await toutes();

  const courante = moisCourant().slice(0, 4);
  const annees = [...new Set([...rows.map((r) => r.mois.slice(0, 4)), courante])].sort().reverse();
  const demande = (await searchParams).annee;
  const annee = demande && annees.includes(demande) ? demande : courante;

  const deLAnnee = rows.filter((r) => r.mois.startsWith(annee));
  const tot = totaux(deLAnnee);
  const parMois = [...new Set(deLAnnee.map((r) => r.mois))]
    .sort()
    .map((m) => ({ m, net: totaux(deLAnnee.filter((r) => r.mois === m)).net }));
  const max = Math.max(1, ...parMois.map((p) => p.net));

  return (
    <main>
      <Entete page="dashboard" />

      <nav className="mois" aria-label={t.choisirAnnee}>
        {annees.map((a) => (
          <Link key={a} href={`/dashboard?annee=${a}`} className={a === annee ? "actif" : ""} aria-current={a === annee ? "page" : undefined}>
            {a}
            <AttenteLien />
          </Link>
        ))}
      </nav>

      <section className="stats">
        <div className="card principal">
          <span>{t.recette} — {t.annee} {annee}</span>
          <strong>{ar(tot.net, langue)}</strong>
        </div>
        <div className="card"><span>{t.totalPrix}</span><strong>{ar(tot.brut, langue)}</strong></div>
        <div className="card"><span>{t.charges}</span><strong>{ar(tot.charge, langue)}</strong></div>
        <div className="card"><span>{t.reste}</span><strong>{ar(tot.reste, langue)}</strong></div>
        <div className="card"><span>{t.impaye}</span><strong className={tot.impaye ? "du" : ""}>{ar(tot.impaye, langue)}</strong></div>
      </section>

      <section className="card">
        <h2>{t.parMois}</h2>
        {parMois.length === 0 && <p className="vide">{t.aucuneDonnee}</p>}
        {parMois.map((p) => (
          <Link key={p.m} href={`/?mois=${p.m}`} className="barre">
            <span>{nomMois(p.m, langue).split(" ")[0]}</span>
            <i><b style={{ width: `${(Math.max(0, p.net) / max) * 100}%` }} /></i>
            <span>{ar(p.net, langue)}</span>
            <AttenteLien />
          </Link>
        ))}
      </section>
    </main>
  );
}
