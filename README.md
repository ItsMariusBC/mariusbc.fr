# mariusbc.fr

Page unique : un portrait animé (WebGL), le nom en grand, des liens autour et un bouton principal.
Site [Astro](https://astro.build) avec [EmDash](https://emdashcms.com) comme backoffice.

## Lancer en local

```bash
npm install
npx emdash secrets generate --write=.env
npm run seed
npm run dev
```

- Site : http://localhost:4321
- Admin : http://localhost:4321/_emdash/admin

`npm run seed` crée la base (`data.db`, SQLite) et la remplit depuis `seed/seed.json` : la page Accueil, les menus et les réglages.
Sans cette commande, la base est créée au premier lancement avec les menus, mais sans la page Accueil.

## Modifier les boutons

Dans l'admin, rubrique **Menus** :

- **Liens autour du portrait** (`liens`) : les mots éparpillés autour du portrait. La première moitié se place
  à gauche, le reste à droite, dans l'ordre du menu. La mise en page a été réglée et vérifiée avec six liens.
- **Bouton principal** (`cta`) : le bouton du bas. Seul le premier élément est affiché.

Pour chaque élément : le libellé, l'URL (`https://`, `mailto:` ou `tel:`) et la cible (même fenêtre ou nouvel onglet).
Les changements sont visibles au rechargement de la page, sans rebuild.

## Référencement

Tout se règle dans l'admin :

- **Pages › Accueil** : le nom, le métier, la description pour Google, la présentation, les autres noms, les compétences
  et la société. Ces champs alimentent le titre, la description, le texte lu par les moteurs et les données structurées.
- **Pages › Accueil, panneau SEO** (colonne de droite) : un titre et une description qui remplacent ceux par défaut,
  l'image de partage, l'URL canonique, et l'interrupteur pour masquer la page aux moteurs.
- **Paramètres** : le titre du site, son URL publique, les comptes sociaux, l'image de partage par défaut, le favicon,
  les balises de vérification Google et Bing, le contenu de `robots.txt`.

Les profils cités dans les données structurées sont les liens du menu `liens` qui pointent vers LinkedIn, GitHub, X ou Instagram.
`/robots.txt` et `/sitemap.xml` sont servis par EmDash. `public/llms.txt` est un fichier statique, à modifier à la main.

Un site créé par l'assistant d'installation démarre en mode « staging » : il demande aux moteurs de ne pas l'indexer.
Au lancement, passez-le en « Live » dans Paramètres › Général (Site Status).

## Production

```bash
npm run build
npm run seed   # une seule fois, sur une base neuve
npm start
```

- `EMDASH_ENCRYPTION_KEY` est requis (voir `.env.example`).
- Derrière un reverse proxy TLS, renseigner `EMDASH_SITE_URL` avec l'URL publique.
- `data.db` et `uploads/` contiennent le contenu : à conserver sur un volume persistant.
- Le premier accès à l'admin ouvre l'assistant de configuration, qui crée le compte administrateur.

## Fichiers

- `src/pages/index.astro` : lit la page Accueil, les menus et les réglages ; écrit les balises et les données structurées.
- `src/components/Verso.tsx` : le hero (React), son CSS et ses sons.
- `seed/seed.json` : le contenu initial (page Accueil, menus, réglages).
