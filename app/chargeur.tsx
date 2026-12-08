"use client";

import { useLinkStatus } from "next/link";
import { createPortal, useFormStatus } from "react-dom";
import { useLangue } from "./langue";

// Écran de chargement : le logo et un égaliseur qui danse.
export default function Chargeur() {
  const { t } = useLangue();
  return (
    <div
      className="chargeur"
      role="status"
      // le clic ne doit pas remonter jusqu'au lien qui a ouvert le chargeur
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="egaliseur" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
      </div>
      <span>{t.chargement}</span>
    </div>
  );
}

// Placé directement dans <body> : sinon les cartes floutées l'enfermeraient chez elles.
export const PleinEcran = () => createPortal(<Chargeur />, document.body);

// À placer dans un <Link> : visible pendant que la page demandée charge.
export function AttenteLien() {
  return useLinkStatus().pending ? <PleinEcran /> : null;
}

// À placer dans un <form> : visible pendant l'envoi.
export function AttenteForm() {
  return useFormStatus().pending ? <PleinEcran /> : null;
}
