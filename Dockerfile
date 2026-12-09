# syntax=docker/dockerfile:1

ARG NODE_VERSION=24

# ---- base : Node sur Alpine, commun à toutes les étapes
FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /app
# Où vivent la base SQLite et les médias. Lu par astro.config.mjs au build, donc figé dans l'image.
ENV EMDASH_DATA_DIR=/data

# ---- build : toutes les dépendances, puis le build Astro
FROM base AS build
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build

# ---- deps : dépendances de production seulement
FROM base AS deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

# ---- runtime : rien d'autre que Node, le build et ses dépendances
FROM base AS runtime
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
# tini relaie les signaux (arrêt propre) ; npm et yarn ne servent plus à rien ici
RUN apk add --no-cache tini \
 && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* \
 && mkdir /data && chown node:node /data
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY seed ./seed
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/entrypoint

USER node
VOLUME /data
EXPOSE 4321
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/robots.txt').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
ENTRYPOINT ["tini", "--", "entrypoint"]
