"use client";

import { useRef, useState } from "react";
import { dateFr, nomMois } from "@/lib/format";
import { useLangue } from "./langue";

const JOURS = { fr: ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"], en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] };
const deux = (n: number) => String(n).padStart(2, "0");

// "aujourdhui" vient du serveur (heure de Madagascar). Les dates sont au format AAAA-MM-JJ.
export default function DateChamp({ name, label, defaut, aujourdhui }: {
  name: string;
  label: string;
  defaut: string;
  aujourdhui: string;
}) {
  const { langue, t } = useLangue();
  const dialogue = useRef<HTMLDialogElement>(null);
  const [valeur, setValeur] = useState(defaut);
  const [vue, setVue] = useState(() => (defaut || aujourdhui).slice(0, 7));

  const annee = Number(vue.slice(0, 4));
  const mois = Number(vue.slice(5)) - 1;
  const decalage = (new Date(Date.UTC(annee, mois, 1)).getUTCDay() + 6) % 7; // semaine commençant lundi
  const nbJours = new Date(Date.UTC(annee, mois + 1, 0)).getUTCDate();

  const aller = (n: number) => setVue(new Date(Date.UTC(annee, mois + n, 1)).toISOString().slice(0, 7));
  const choisir = (d: string) => {
    setValeur(d);
    dialogue.current?.close();
  };
  const ouvrir = () => {
    setVue((valeur || aujourdhui).slice(0, 7));
    dialogue.current?.showModal();
  };

  const fleche = (n: number, texte: string, nom: string) => (
    <button type="button" onClick={() => aller(n)} aria-label={nom}>{texte}</button>
  );

  return (
    <div className={valeur ? "champ date-champ rempli" : "champ date-champ"}>
      <input type="hidden" name={name} value={valeur} />
      <button type="button" className="valeur" onClick={ouvrir} aria-haspopup="dialog">
        <span>{valeur ? dateFr(valeur) : ""}</span>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
        <span className="etiquette">{label}</span>
      </button>

      <dialog ref={dialogue} className="calendrier" aria-label={label} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="contenu">
          <div className="barre-mois">
            {fleche(-12, "«", t.anneePrec)}
            {fleche(-1, "‹", t.moisPrec)}
            <strong aria-live="polite">{nomMois(vue, langue)}</strong>
            {fleche(1, "›", t.moisSuiv)}
            {fleche(12, "»", t.anneeSuiv)}
          </div>
          <div className="grille">
            {JOURS[langue].map((j) => <small key={j}>{j}</small>)}
            {Array.from({ length: decalage }, (_, i) => <span key={`vide${i}`} />)}
            {Array.from({ length: nbJours }, (_, i) => {
              const d = `${vue}-${deux(i + 1)}`;
              return (
                <button
                  type="button"
                  key={d}
                  onClick={() => choisir(d)}
                  className={[d === valeur && "choisi", d === aujourdhui && "jour-j"].filter(Boolean).join(" ")}
                  aria-label={dateFr(d)}
                  aria-pressed={d === valeur}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="pied">
            <button type="button" onClick={() => dialogue.current?.close()}>{t.fermer}</button>
            <button type="button" className="primaire" onClick={() => choisir(aujourdhui)}>{t.aujourdhui}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
