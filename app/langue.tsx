"use client";

import { createContext, useContext } from "react";
import { textes, type Langue } from "@/lib/i18n";

const Contexte = createContext<Langue>("fr");

export function LangueProvider({ langue, children }: { langue: Langue; children: React.ReactNode }) {
  return <Contexte.Provider value={langue}>{children}</Contexte.Provider>;
}

export function useLangue() {
  const langue = useContext(Contexte);
  return { langue, t: textes[langue] };
}
