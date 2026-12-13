# Mzazi — interface web

Interface web du système de suivi des femmes enceintes : espace médecin, espace administrateur, tableaux de bord, dossiers de suivi, alertes, consultations prénatales et codes d'invitation.

## Démarrage

```bash
npm install
cp .env.example .env
npm run dev
```

La variable `VITE_API_URL` indique l'adresse de l'API. Sa valeur par défaut est `http://localhost:3000/api`.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build de production |
| `npm run lint` | Vérification ESLint |

## Organisation

- `src/pages/` : pages médecin et administrateur.
- `src/components/` : layouts, cartes, graphiques, formulaires et états d'interface.
- `src/lib/api.js` : client HTTP authentifié.
- `src/lib/auth.js` : session locale (jeton, rôle, profil).
- `src/lib/date.js`, `src/lib/format.js`, `src/lib/grossesse.js` : utilitaires partagés.
- `src/index.css` : thème Tailwind 4 et styles communs.

Les tableaux de bord utilisent exclusivement les endpoints réels `/medecin/statistiques` et `/admin/statistiques`. Aucune donnée de démonstration n'est injectée dans l'interface.

## Sécurité

L'accès aux pages est contrôlé côté client par rôle, et vérifié côté API pour chaque donnée. Un dossier patient n'est accessible qu'à la patiente concernée et au médecin lié. Une réponse `401` entraîne la fin de la session et le retour à la connexion.

## Déploiement gratuit

Le site est prêt pour **Netlify** : `netlify.toml` configure le build Vite et la
redirection des routes React. Renseigner `VITE_API_URL` avec l'URL publique de
l'API (terminée par `/api`). La procédure complète est décrite dans le guide
`DEPLOIEMENT.md` fourni à la racine du dépôt.
