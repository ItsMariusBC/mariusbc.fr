#!/bin/sh
set -eu

: "${EMDASH_ENCRYPTION_KEY:?EMDASH_ENCRYPTION_KEY manquante (npx emdash secrets generate)}"

# Premier démarrage : la base n'existe pas encore, on y met le contenu de départ.
if [ ! -f "$EMDASH_DATA_DIR/data.db" ]; then
	node node_modules/emdash/dist/cli/index.mjs seed seed/seed.json \
		--database "$EMDASH_DATA_DIR/data.db" --uploads-dir "$EMDASH_DATA_DIR/uploads"
fi

exec node dist/server/entry.mjs
