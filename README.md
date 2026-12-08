# Merix — gestion des recettes

## Lancer sur cet ordinateur

    npm run dev

Ouvrir http://localhost:3000. Le mot de passe est dans le fichier `.env.local` (`APP_PASSWORD`).

## Mettre en ligne (gratuit)

### 1. Base de données Neon
1. Créer un compte sur https://neon.com puis un projet (région Europe).
2. Copier la « connection string » (`postgresql://...`).
3. La coller dans `.env.local` après `DATABASE_URL=`.

### 2. Hébergement Vercel
Créer un compte sur https://vercel.com, puis dans ce dossier :

    npx vercel login
    npx vercel link
    npx vercel env add APP_PASSWORD production
    npx vercel env add SESSION_SECRET production
    npx vercel env add DATABASE_URL production
    npx vercel deploy --prod

Pour chaque `env add`, coller la valeur qui se trouve dans `.env.local`.

### 3. Installer sur les appareils
- Ordinateur (Chrome / Edge) : icône d'installation dans la barre d'adresse
- Android (Chrome) : menu ⋮ → « Installer l'application »
- iPhone (Safari) : bouton Partager → « Sur l'écran d'accueil »
- Fichier APK : coller l'adresse du site sur https://www.pwabuilder.com → Package → Android

## Règles de calcul
- Recette = total des prix − total des charges (comme dans Excel).
- « Reste » est affiché à part et n'est pas soustrait.
- Export : un fichier Excel par année (une feuille par mois) présenté comme le fichier d'origine.
- « Impayé » : le prix reste compté dans la recette (comme dans Excel) et le total impayé est affiché à part. Décocher la case quand le client a payé.
- Service en rouge « Non terminé » : travail en cours. Décocher la case une fois terminé.
- ⚠ à côté d'une date : date absente ou hors du mois de la ligne. La ligne reste dans son mois tant que la date n'est pas modifiée.
