"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { seDeconnecter } from "./actions";
import { Toggle } from "./champs";
import { AttenteForm, PleinEcran } from "./chargeur";
import { useLangue } from "./langue";

const memoriser = (nom: string, valeur: string) => {
  document.cookie = `${nom}=${valeur}; path=/; max-age=31536000; samesite=lax`;
};

// Bouton icône qui ouvre les actions : exporter, langue, thème, quitter.
export default function Options({ clair, annees }: { clair: boolean; annees: string[] }) {
  const { langue, t } = useLangue();
  const router = useRouter();
  const [modeClair, setModeClair] = useState(clair);
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const fenetre = useRef<HTMLDialogElement>(null);
  const [annee, setAnnee] = useState("");
  const [traduction, traduire] = useTransition();
  const [exportEnCours, setExportEnCours] = useState(false);

  // Téléchargé par le code (et non par un simple lien) pour savoir quand c'est fini.
  const telecharger = async () => {
    fenetre.current?.close();
    setExportEnCours(true);
    const adresse = `/export?annee=${annee}`;
    try {
      const reponse = await fetch(adresse);
      if (!reponse.ok || !reponse.headers.get("content-type")?.includes("spreadsheet")) throw new Error();
      const lien = document.createElement("a");
      lien.href = URL.createObjectURL(await reponse.blob());
      lien.download = `Recette Merix ${annee}.xlsx`;
      lien.click();
      setTimeout(() => URL.revokeObjectURL(lien.href), 10000);
    } catch {
      location.href = adresse; // session expirée ou erreur : le navigateur affiche la réponse
    } finally {
      setExportEnCours(false);
    }
  };

  const choisirAnnee = () => {
    const courante = String(new Date().getFullYear());
    setAnnee(annees.includes(courante) ? courante : (annees[0] ?? ""));
    setOuvert(false);
    fenetre.current?.showModal();
  };

  // Se ferme en cliquant ailleurs ou avec la touche Échap.
  useEffect(() => {
    if (!ouvert) return;
    const clic = (e: PointerEvent) => !zone.current?.contains(e.target as Node) && setOuvert(false);
    const touche = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("pointerdown", clic);
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("pointerdown", clic);
      document.removeEventListener("keydown", touche);
    };
  }, [ouvert]);

  const icone = (d: string) => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );

  return (
    <div className="options" ref={zone}>
      <button type="button" className="declencheur" onClick={() => setOuvert(!ouvert)} aria-label={t.options} aria-expanded={ouvert}>
        {icone("M4 6h16M4 12h16M4 18h16")}
      </button>
      {ouvert && (
        <div className="deroulant">
          <button type="button" onClick={choisirAnnee} aria-haspopup="dialog">
            {icone("M12 3v12m0 0l-5-5m5 5l5-5M4 21h16")}{t.exporter}
          </button>
          <button
            type="button"
            onClick={() => {
              memoriser("langue", langue === "fr" ? "en" : "fr");
              traduire(() => router.refresh());
            }}
          >
            {icone("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18")}
            {t.autreLangue}
          </button>
          <Toggle
            label={t.modeClair}
            checked={modeClair}
            onChange={(e) => {
              const actif = e.target.checked;
              setModeClair(actif);
              memoriser("theme", actif ? "clair" : "sombre");
              document.documentElement.dataset.theme = actif ? "clair" : "sombre";
              router.refresh();
            }}
          />
          <form action={seDeconnecter}>
            <button>{icone("M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9")}{t.quitter}</button>
            <AttenteForm />
          </form>
        </div>
      )}

      <dialog ref={fenetre} className="calendrier" aria-label={t.choisirAnnee} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="contenu">
          <strong>{t.choisirAnnee}</strong>
          {annees.length === 0 ? (
            <p className="vide">{t.aucuneDonnee}</p>
          ) : (
            <div className="annees">
              {annees.map((a) => (
                <button type="button" key={a} onClick={() => setAnnee(a)} aria-pressed={a === annee}>{a}</button>
              ))}
            </div>
          )}
          <div className="pied">
            <button type="button" onClick={() => fenetre.current?.close()}>{t.fermer}</button>
            {annee && (
              <button type="button" className="primaire" onClick={telecharger}>
                {t.telecharger}
              </button>
            )}
          </div>
        </div>
      </dialog>
      {(traduction || exportEnCours) && <PleinEcran />}
    </div>
  );
}
