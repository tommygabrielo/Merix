import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const COOKIE = "merix_session";
const DUREE = 60 * 60 * 24 * 30; // 30 jours

function secret() {
  const { SESSION_SECRET, APP_PASSWORD } = process.env;
  if (!SESSION_SECRET || !APP_PASSWORD) {
    throw new Error("APP_PASSWORD et SESSION_SECRET doivent être définis");
  }
  // Changer le mot de passe déconnecte tous les appareils.
  return SESSION_SECRET + APP_PASSWORD;
}

const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function validToken(token?: string) {
  const [exp, sig] = (token ?? "").split(".");
  return !!sig && Number(exp) > Date.now() && same(sig, sign(exp));
}

export async function login(password: string) {
  secret();
  if (!same(sign(password), sign(process.env.APP_PASSWORD!))) return false;
  const exp = String(Date.now() + DUREE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !!process.env.VERCEL,
    maxAge: DUREE,
    path: "/",
  });
  return true;
}

export async function requireAuth() {
  if (!validToken((await cookies()).get(COOKIE)?.value)) redirect("/login");
}
