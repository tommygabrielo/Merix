"use client";

import Link from "next/link";
import { useState } from "react";
import type { Recette } from "@/lib/recettes";
import { ar, dateDouteuse, dateFr } from "@/lib/format";
import { Champ } from "./champs";
import { AttenteLien } from "./chargeur";
import { useLangue } from "./langue";

export default function Liste({ rows }: { rows: Recette[] }) {
  const { langue, t } = useLangue();
  const [q, setQ] = useState("");
  const cherche = q.toLowerCase().trim();
  const [decroissant, setDecroissant] = useState(false);
  const filtrees = rows.filter((r) =>
    `${r.client} ${r.titre} ${r.service} ${r.impaye ? "impayé impaye unpaid" : ""} ${r.non_termine ? "non terminé termine not finished" : ""}`.toLowerCase().includes(cherche),
  );
  const visibles = decroissant ? filtrees.toSorted((a, b) => b.prix - a.prix) : filtrees;

  const boutonTri = (classe: string) => (
    <button type="button" className={classe} onClick={() => setDecroissant(!decroissant)} aria-pressed={decroissant} title={t.trierPrix}>
      {t.prix} <span aria-hidden="true">{decroissant ? "↓" : "↕"}</span>
    </button>
  );

  return (
    <section>
      <Champ
        label={t.rechercher}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {boutonTri("tri tri-mobile")}
      {visibles.length === 0 ? (
        <p className="vide">{t.aucuneLigne}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t.date}</th><th>{t.client}</th><th>{t.titre}</th><th>{t.service}</th>
              <th className="num" aria-sort={decroissant ? "descending" : undefined}>{boutonTri("tri")}</th><th className="num">{t.charge}</th><th className="num">{t.reste}</th><th />
            </tr>
          </thead>
          <tbody>
            {visibles.map((r) => (
              <tr key={r.id} className={[r.impaye && "impaye", r.non_termine && "nonfini"].filter(Boolean).join(" ") || undefined}>
                <td className={dateDouteuse(r) ? "date alerte" : "date"} title={dateDouteuse(r) ? t.dateAVerifier : undefined}>
                  {dateFr(r.date)}{dateDouteuse(r) && " ⚠"}
                </td>
                <td className="client">{r.client}</td>
                <td className="titre">{r.titre}</td>
                <td className="service" tabIndex={r.non_termine ? 0 : undefined}>
                  {r.service}
                  {r.non_termine && <small>{t.nonTermine}</small>}
                </td>
                <td className="num prix" tabIndex={r.impaye ? 0 : undefined}>
                  {r.impaye && <small>{t.impaye}</small>}
                  {ar(r.prix, langue)}
                </td>
                <td className="num charge" data-label={t.charge}>{r.charge ? ar(r.charge, langue) : ""}</td>
                <td className="num reste" data-label={t.reste}>{r.reste ? ar(r.reste, langue) : ""}</td>
                <td className="modifier">
                  <Link href={`/recette/${r.id}`} aria-label={`${t.modifier} ${r.client} ${r.titre}`} title={t.modifier}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                    </svg>
                    <AttenteLien />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
