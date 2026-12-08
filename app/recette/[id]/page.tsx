import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { toutes, une } from "@/lib/recettes";
import { aujourdhui } from "@/lib/format";
import { enregistrer, supprimer } from "../../actions";
import Supprimer from "./supprimer";
import { Champ, Toggle } from "../../champs";
import DateChamp from "../../date-champ";
import { AttenteForm, AttenteLien } from "../../chargeur";
import { preferences } from "@/lib/preferences";

export default async function Formulaire({ params }: { params: Promise<{ id: string }> }) {
  await requireAuth();
  const { t } = await preferences();
  const { id } = await params;
  const nouveau = id === "nouveau";
  const r = nouveau ? undefined : /^\d{1,9}$/.test(id) ? await une(Number(id)) : undefined;
  if (!nouveau && !r) notFound();

  const rows = await toutes();
  const uniques = (v: string[]) => [...new Set(v.filter(Boolean))].sort();

  return (
    <main className="etroit">
      <header>
        <h1>{nouveau ? t.nouvelle : t.modifier}</h1>
        <Link className="bouton" href={r ? `/?mois=${r.mois}` : "/"}>{t.retour}<AttenteLien /></Link>
      </header>

      <form action={enregistrer} className="card">
        <input type="hidden" name="id" value={r?.id ?? ""} />
        <input type="hidden" name="ancienMois" value={r?.mois ?? ""} />
        <input type="hidden" name="ancienneDate" value={r?.date ?? ""} />

        <DateChamp name="date" label={t.date} defaut={r ? (r.date ?? "") : aujourdhui()} aujourdhui={aujourdhui()} />
        <Champ label={t.client} name="client" list="clients" defaultValue={r?.client} required />
        <Champ label={t.titre} name="titre" defaultValue={r?.titre} />
        <Champ label={t.service} name="service" list="services" defaultValue={r?.service} />
        <Champ label={`${t.prix} (Ar)`} type="number" name="prix" min="0" step="1" inputMode="numeric" defaultValue={r?.prix} required />
        <Champ label={`${t.charge} (Ar)`} type="number" name="charge" min="0" step="1" inputMode="numeric" defaultValue={r?.charge || ""} />
        <Champ label={`${t.reste} (Ar)`} type="number" name="reste" min="0" step="1" inputMode="numeric" defaultValue={r?.reste || ""} />

        <Toggle label={t.serviceNonTermine} name="non_termine" defaultChecked={r?.non_termine} />
        <Toggle label={t.impaye} name="impaye" defaultChecked={r?.impaye} />

        <datalist id="clients">{uniques(rows.map((x) => x.client)).map((v) => <option key={v} value={v} />)}</datalist>
        <datalist id="services">{uniques(rows.map((x) => x.service)).map((v) => <option key={v} value={v} />)}</datalist>

        <button className="primaire">{t.enregistrer}</button>
        <AttenteForm />
      </form>

      {r && (
        <form action={supprimer}>
          <input type="hidden" name="id" value={r.id} />
          <input type="hidden" name="ancienMois" value={r.mois} />
          <Supprimer />
          <AttenteForm />
        </form>
      )}
    </main>
  );
}
