/* GET /_emdash/api/auth/authentik/login — envoie le navigateur s'identifier chez Authentik. */
import type { APIRoute } from "astro";
import { getPublicOrigin } from "emdash/api/route-utils";
import { BASE } from "./authentik";
import { COOKIE, challenge, fail, oidc, random } from "./authentik-oidc";

export const prerender = false;

export const GET: APIRoute = async ({ request, locals, cookies, redirect }) => {
	try {
		const provider = await oidc();
		if (!provider) return redirect(fail("provider_not_configured", "Authentik n'est pas configuré (EMDASH_OIDC_*)."));
		const origin = getPublicOrigin(new URL(request.url), locals.emdash?.config);
		const state = random(), verifier = random();
		cookies.set(COOKIE, `${state}.${verifier}`, { path: BASE, httpOnly: true, sameSite: "lax", secure: origin.startsWith("https:"), maxAge: 600 });
		const url = new URL(provider.authorization_endpoint);
		url.search = new URLSearchParams({
			response_type: "code",
			client_id: provider.clientId,
			redirect_uri: `${origin}${BASE}callback`,
			scope: "openid email profile",
			state,
			code_challenge: await challenge(verifier),
			code_challenge_method: "S256",
		}).toString();
		return redirect(url.toString());
	} catch (error) {
		console.error("[authentik] login:", error);
		return redirect(fail("oauth_error", "Connexion à Authentik impossible. Réessayez."));
	}
};
