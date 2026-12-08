"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { COOKIE, login, requireAuth } from "@/lib/auth";
import { query } from "@/lib/db.mjs";

export async function seConnecter(form: FormData) {
  if (!(await login(String(form.get("password") ?? "")))) {
    await new Promise((r) => setTimeout(r, 1000)); // freine les essais répétés
    redirect("/login?erreur=1");
  }
  redirect("/");
}

export async function seDeconnecter() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}

const texte = (f: FormData, k: string) => String(f.get(k) ?? "").trim().slice(0, 200);

function montant(f: FormData, k: string) {
  const n = Number(texte(f, k) || 0);
  if (!Number.isInteger(n) || n < 0 || n > 2_000_000_000) throw new Error(`Montant invalide : ${k}`);
  return n;
}

export async function enregistrer(form: FormData) {
  await requireAuth();
  const id = Number(form.get("id") || 0);
  const date = texte(form, "date") || null;
  const ancienneDate = texte(form, "ancienneDate") || null;
  const ancienMois = texte(form, "ancienMois");
  const client = texte(form, "client");
  if (!client) throw new Error("Le client est obligatoire");

  // Le mois suit la date. Si la date n'a pas été modifiée, la ligne reste dans son mois.
  const mois = ancienMois && date === ancienneDate ? ancienMois : date?.slice(0, 7);
  if (!mois || !/^\d{4}-\d{2}$/.test(mois)) throw new Error("La date est obligatoire");

  const valeurs = [mois, date, client, texte(form, "titre"), texte(form, "service"),
    montant(form, "prix"), montant(form, "charge"), montant(form, "reste"), form.get("impaye") === "on", form.get("non_termine") === "on"];

  if (id) {
    await query(
      "UPDATE recettes SET mois=$1, date=$2, client=$3, titre=$4, service=$5, prix=$6, charge=$7, reste=$8, impaye=$9, non_termine=$10 WHERE id=$11",
      [...valeurs, id],
    );
  } else {
    await query(
      "INSERT INTO recettes (mois, date, client, titre, service, prix, charge, reste, impaye, non_termine) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
      valeurs,
    );
  }
  revalidatePath("/", "layout");
  redirect(`/?mois=${mois}`);
}

export async function supprimer(form: FormData) {
  await requireAuth();
  await query("DELETE FROM recettes WHERE id = $1", [Number(form.get("id"))]);
  revalidatePath("/", "layout");
  redirect(`/?mois=${texte(form, "ancienMois")}`);
}
