/* Connexion au backoffice par OpenID Connect (Authentik), à passer à `authProviders` dans astro.config.mjs.
   Réglages au lancement : EMDASH_OIDC_ISSUER, EMDASH_OIDC_CLIENT_ID, EMDASH_OIDC_CLIENT_SECRET. */
import { fileURLToPath } from "node:url";
import type { AuthProviderDescriptor } from "emdash";

export const ID = "authentik";
export const BASE = `/_emdash/api/auth/${ID}/`;
const file = (name: string) => fileURLToPath(new URL(name, import.meta.url));

export const authentik = (): AuthProviderDescriptor => ({
	id: ID,
	label: "Authentik",
	adminEntry: file("./authentik-admin.tsx"),
	routes: [
		{ pattern: `${BASE}login`, entrypoint: file("./authentik-login.ts") },
		{ pattern: `${BASE}callback`, entrypoint: file("./authentik-callback.ts") },
	],
	publicRoutes: [BASE],
});
