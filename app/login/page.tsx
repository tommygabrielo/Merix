import { seConnecter } from "../actions";
import { Champ } from "../champs";
import { AttenteForm } from "../chargeur";
import { preferences } from "@/lib/preferences";

export default async function Login({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  const { t } = await preferences();
  return (
    <main className="login">
      <form action={seConnecter} className="card">
        <h1><img className="logo" src="/logo.png" alt="Merix" width={240} height={154} /></h1>
        <Champ label={t.motDePasse} type="password" name="password" required autoFocus autoComplete="current-password" />
        {erreur && <p className="erreur">{t.mauvaisMotDePasse}</p>}
        <button className="primaire">{t.seConnecter}</button>
        <AttenteForm />
      </form>
    </main>
  );
}
