import node from "@astrojs/node";
import react from "@astrojs/react";
import { defineConfig, sessionDrivers } from "astro/config";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";
import { authentik } from "./src/auth/authentik.ts";

// Dossier de la base, des médias et des sessions : le dossier courant en local, /data dans l'image Docker
const data = process.env.EMDASH_DATA_DIR ?? ".";

export default defineConfig({
	output: "server",
	adapter: node({
		mode: "standalone",
	}),
	// Les sessions de connexion vont avec les données : elles survivent à un redéploiement
	session: { driver: sessionDrivers.fsLite({ base: `${data}/sessions` }) },
	integrations: [
		react(),
		emdash({
			authProviders: [authentik()],
			database: sqlite({ url: `file:${data}/data.db` }),
			storage: local({
				directory: `${data}/uploads`,
				baseUrl: "/_emdash/api/media/file",
			}),
		}),
	],
	// Sessions Astro (connexion à l'admin EmDash) avec la base : par défaut elles vont dans
	// node_modules/.astro, en lecture seule dans l'image Docker (erreur 500 à la connexion).
	session: {
		driver: sessionDrivers.fs({ base: `${data}/sessions` }),
	},
	devToolbar: { enabled: false },
});
