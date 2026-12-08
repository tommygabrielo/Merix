"use client";

import { useLangue } from "../../langue";

export default function Supprimer() {
  const { t } = useLangue();
  return (
    <button
      className="danger"
      onClick={(e) => {
        if (!confirm(t.confirmer)) e.preventDefault();
      }}
    >
      {t.supprimer}
    </button>
  );
}
