# mariusbc.fr

Page unique : un portrait animé (WebGL), le nom en grand, des liens autour et un bouton principal.
Site [Astro](https://astro.build) avec [EmDash](https://emdashcms.com) comme backoffice.

## Lancer en local

```bash
npm install
npx emdash secrets generate --write=.env
npm run dev
```

- Site : http://localhost:4321
- Admin : http://localhost:4321/_emdash/admin

Au premier lancement, la base (`data.db`, SQLite) est créée et remplie depuis `seed/seed.json`.

## Modifier les boutons

Dans l'admin, rubrique **Menus** :

- **Liens autour du portrait** (`liens`) : les mots éparpillés autour du portrait. La première moitié se place
  à gauche, le reste à droite, dans l'ordre du menu. La mise en page a été réglée et vérifiée avec six liens.
- **Bouton principal** (`cta`) : le bouton du bas. Seul le premier élément est affiché.

Pour chaque élément : le libellé, l'URL (`https://`, `mailto:` ou `tel:`) et la cible (même fenêtre ou nouvel onglet).
Les changements sont visibles au rechargement de la page, sans rebuild.

## Production

```bash
npm run build
npm start
```

- `EMDASH_ENCRYPTION_KEY` est requis (voir `.env.example`).
- Derrière un reverse proxy TLS, renseigner `EMDASH_SITE_URL` avec l'URL publique.
- `data.db` et `uploads/` contiennent le contenu : à conserver sur un volume persistant.
- Le premier accès à l'admin ouvre l'assistant de configuration, qui crée le compte administrateur.

## Fichiers

- `src/pages/index.astro` : lit les deux menus et les passe au composant.
- `src/components/Verso.tsx` : le hero (React), son CSS et ses sons.
- `seed/seed.json` : le contenu initial des menus.
