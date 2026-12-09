<p align="center">
  <img src="public/logo.svg" alt="Marius" width="320" />
</p>

<p align="center">
  Le site personnel de Marius Biziere Couzinet : une page, un portrait qui tourne la tête, des liens autour.
</p>

<p align="center">
  <img src="public/og.jpg" alt="Aperçu du site" width="720" />
</p>

## ✨ En bref

- 🎭 **Un portrait animé** en WebGL, qui suit la souris grâce à une carte de profondeur.
- 🔗 **Des liens et un bouton principal** modifiables depuis un backoffice, sans toucher au code.
- 🔎 **Le référencement** réglable depuis le même backoffice.
- 🔊 **Un son doux par bouton**, avec un interrupteur pour couper.
- ⏳ **Un loader** : le logo se remplit, puis le site s'ouvre derrière lui.

Construit avec [Astro](https://astro.build), [React](https://react.dev) pour le hero et [EmDash](https://emdashcms.com) comme backoffice (base SQLite).

## 🚀 Lancer en local

```bash
npm install
```

```bash
npx emdash secrets generate --write=.env
```

```bash
npm run seed
```

```bash
npm run dev
```

| | Adresse |
|---|---|
| 🌐 Site | http://localhost:4321 |
| 🛠️ Backoffice | http://localhost:4321/_emdash/admin |
| 🔑 Connexion directe (local uniquement) | http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin |

`npm run seed` crée la base (`data.db`) et la remplit depuis `seed/seed.json` : la page Accueil, les menus et les réglages.
Sans cette commande, la base est créée au premier lancement avec les menus, mais sans la page Accueil.

## 🔗 Modifier les boutons

Dans le backoffice, rubrique **Menus** :

- **Liens autour du portrait** (`liens`) : les mots éparpillés autour du portrait. La première moitié se place à gauche, le reste à droite, dans l'ordre du menu. La mise en page a été réglée et vérifiée avec six liens.
- **Bouton principal** (`cta`) : le bouton du bas. Seul le premier élément est affiché.

Pour chaque élément : le libellé, l'URL (`https://`, `mailto:` ou `tel:`) et la cible (même fenêtre ou nouvel onglet).
Les changements sont visibles au rechargement de la page, sans rebuild.

## 🔎 Référencement

Tout se règle dans le backoffice :

- 📝 **Pages › Accueil** : le nom, le métier, la description pour Google, la présentation, les autres noms, les compétences et la société. Ces champs alimentent le titre, la description, le texte lu par les moteurs et les données structurées.
- 🎯 **Pages › Accueil, panneau SEO** (colonne de droite) : un titre et une description qui remplacent ceux par défaut, l'image de partage, l'URL canonique, et l'interrupteur pour masquer la page aux moteurs.
- ⚙️ **Paramètres** : le titre du site, son URL publique, les comptes sociaux, l'image de partage par défaut, le favicon, les balises de vérification Google et Bing, le contenu de `robots.txt`.

Les profils cités dans les données structurées sont les liens du menu `liens` qui pointent vers LinkedIn, GitHub, X ou Instagram.
`/robots.txt` et `/sitemap.xml` sont servis par EmDash. `public/llms.txt` est un fichier statique, à modifier à la main.

> ⚠️ Un site créé par l'assistant d'installation démarre en mode « staging » : il demande aux moteurs de ne pas l'indexer.
> Au lancement, passez-le en « Live » dans Paramètres › Général (Site Status).

## 🔐 Connexion avec Authentik

Le backoffice propose un bouton **Authentik** (OpenID Connect) à côté de la clé d'accès.

Dans Authentik, créer un fournisseur **OAuth2/OpenID** et son application :

| Réglage | Valeur |
|---|---|
| Type de client | Confidentiel |
| URI de redirection | `https://mariusbc.fr/_emdash/api/auth/authentik/callback` |
| Scopes | `openid`, `email`, `profile` |

Puis donner au site ces trois variables :

| Variable | Valeur |
|---|---|
| `EMDASH_OIDC_ISSUER` | L'« OpenID Configuration Issuer » du fournisseur, par exemple `https://auth.example.com/application/o/mariusbc/` |
| `EMDASH_OIDC_CLIENT_ID` | L'identifiant client |
| `EMDASH_OIDC_CLIENT_SECRET` | Le secret client |

- 🥇 Sur un site neuf, le premier compte qui se connecte par Authentik devient administrateur et termine l'installation.
- 🚫 Ensuite, seul un compte déjà lié entre : un autre compte Authentik est refusé, personne n'est créé automatiquement.
- 🏠 En local, l'URI de redirection est `http://localhost:4321/_emdash/api/auth/authentik/callback`.

## 🐳 Déployer avec Docker

```bash
docker compose up -d --build
```

Le `docker-compose.yml` garde le nom de conteneur (`mariusbc`) et le port interne (3000) de l'ancien site : le reverse proxy n'a pas à changer. Aucun port n'est publié sur l'hôte.

| Variable | Rôle |
|---|---|
| `EMDASH_ENCRYPTION_KEY` | Obligatoire. À générer une fois avec `npx emdash secrets generate`. |
| `EMDASH_SITE_URL` | L'URL publique, à renseigner derrière un reverse proxy TLS. |

- 🔒 L'image tourne sans root (utilisateur `node`), sans npm, avec un système de fichiers en lecture seule.
- 💾 Seul le volume `/data` (base SQLite, médias et sessions) est inscriptible : c'est lui qu'il faut sauvegarder.
- 🌱 Au premier démarrage, la base est créée et remplie depuis `seed/seed.json`. Ensuite le seed n'est plus rejoué.

> ⚠️ Tant que l'assistant de configuration n'a pas été passé, le premier visiteur de `/_emdash/admin` peut créer le compte administrateur. À faire juste après la mise en ligne.

### Sans Docker

```bash
npm run build
```

```bash
npm run seed
```

```bash
npm start
```

`npm run seed` ne se lance qu'une fois, sur une base neuve. `data.db` et `uploads/` contiennent le contenu : à conserver sur un stockage persistant.

## 📁 Fichiers

| Fichier | Rôle |
|---|---|
| `src/pages/index.astro` | Lit la page Accueil, les menus et les réglages ; écrit les balises et les données structurées. |
| `src/components/Verso.tsx` | Le hero (React) : portrait, loader, CSS et sons. |
| `seed/seed.json` | Le contenu initial (page Accueil, menus, réglages). |
| `public/logo.svg` | Le logo MARIUS en tracés vectoriels. |
| `public/design/websites/verso/` | Le portrait détouré et sa carte de profondeur. |
| `src/auth/` | La connexion au backoffice par Authentik (OpenID Connect). |
| `Dockerfile`, `docker/entrypoint.sh`, `docker-compose.yml` | L'image de production, son démarrage et son déploiement. |
