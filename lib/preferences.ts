import { cookies } from "next/headers";
import { textes, type Langue } from "./i18n";

// Langue et thème choisis, mémorisés sur l'appareil dans des cookies.
export async function preferences() {
  const c = await cookies();
  const langue: Langue = c.get("langue")?.value === "en" ? "en" : "fr";
  const clair = c.get("theme")?.value === "clair";
  return { langue, clair, t: textes[langue] };
}
