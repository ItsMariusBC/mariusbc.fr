import { getSecret } from "astro:env/server";

export const COOKIE = "emdash_oidc";
export const fail = (code: string, message: string) => `/_emdash/admin/login?error=${code}&message=${encodeURIComponent(message)}`;

type Endpoints = { authorization_endpoint: string; token_endpoint: string; userinfo_endpoint: string };
let found: { issuer: string; endpoints: Endpoints } | undefined;

/** Les réglages et les adresses du fournisseur, lues une fois dans son document de découverte. */
export async function oidc() {
	const issuer = getSecret("EMDASH_OIDC_ISSUER")?.replace(/\/?$/, "/");
	const clientId = getSecret("EMDASH_OIDC_CLIENT_ID");
	const clientSecret = getSecret("EMDASH_OIDC_CLIENT_SECRET");
	if (!issuer || !clientId || !clientSecret) return null;
	if (found?.issuer !== issuer) {
		const res = await fetch(`${issuer}.well-known/openid-configuration`);
		if (!res.ok) throw new Error(`OIDC discovery failed (${res.status})`);
		found = { issuer, endpoints: (await res.json()) as Endpoints };
	}
	return { clientId, clientSecret, ...found.endpoints };
}

const b64url = (bytes: ArrayBuffer | Uint8Array) => Buffer.from(bytes as ArrayBuffer).toString("base64url");
export const random = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
export const challenge = async (verifier: string) => b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
