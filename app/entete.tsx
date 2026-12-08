import Link from "next/link";
import { preferences } from "@/lib/preferences";
import { annees } from "@/lib/recettes";
import Options from "./options";
import { AttenteLien } from "./chargeur";

export default async function Entete({ page }: { page: "recettes" | "dashboard" }) {
  const { clair, t } = await preferences();
  const lien = (cle: typeof page, href: string, nom: string) => (
    <Link href={href} className={cle === page ? "actif" : ""} aria-current={cle === page ? "page" : undefined}>
      {nom}
      <AttenteLien />
    </Link>
  );

  return (
    <header>
      <h1><img className="logo" src="/logo.png" alt="Merix" width={100} height={64} /></h1>
      <div className="actions">
        <nav className="menu">
          {lien("recettes", "/", t.recettes)}
          {lien("dashboard", "/dashboard", t.dashboard)}
        </nav>
        <Options clair={clair} annees={await annees()} />
      </div>
    </header>
  );
}
