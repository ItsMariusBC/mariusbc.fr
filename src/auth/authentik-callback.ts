/* GET /_emdash/api/auth/authentik/callback — retour d'Authentik : échange le code, lit le profil,
   retrouve l'utilisateur EmDash lié à ce compte (ou crée l'administrateur pendant l'installation) et ouvre la session. */
import type { APIRoute } from "astro";
import { OAuthError, Role, findOrCreateOAuthUser, secureCompare } from "@emdash-cms/auth";
import { createKyselyAdapter } from "@emdash-cms/auth/adapters/kysely";
import { OptionsRepository, clearFirstAdminClaim, createFirstAdmin, finalizeSetup, findClaimedFirstAdmin, getPublicOrigin } from "emdash/api/route-utils";
import { BASE, ID } from "./authentik";
import { COOKIE, fail, oidc } from "./authentik-oidc";

export const prerender = false;

export const GET: APIRoute = async ({ request, locals, session, cookies, redirect }) => {
	const db = locals.emdash?.db;
	if (!db || !session) return redirect(fail("server_error", "Base de données ou session indisponible."));
	const url = new URL(request.url);
	const denied = url.searchParams.get("error");
	if (denied) return redirect(fail("oauth_denied", url.searchParams.get("error_description") || denied));
	try {
		const provider = await oidc();
		if (!provider) return redirect(fail("provider_not_configured", "Authentik n'est pas configuré (EMDASH_OIDC_*)."));

		/* l'aller-retour doit venir de ce navigateur */
		const code = url.searchParams.get("code"), state = url.searchParams.get("state");
		const [expected, verifier] = (cookies.get(COOKIE)?.value ?? "").split(".");
		cookies.delete(COOKIE, { path: BASE });
		if (!code || !state || !expected || !verifier || !secureCompare(expected, state)) throw new OAuthError("invalid_state", "Invalid OAuth state");

		const tokens = await fetch(provider.token_endpoint, {
			method: "POST",
			headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
			body: new URLSearchParams({
				grant_type: "authorization_code",
				code,
				redirect_uri: `${getPublicOrigin(url, locals.emdash?.config)}${BASE}callback`,
				client_id: provider.clientId,
				client_secret: provider.clientSecret,
				code_verifier: verifier,
			}),
		});
		const { access_token } = (await tokens.json().catch(() => ({}))) as { access_token?: string };
		if (!tokens.ok || !access_token) throw new OAuthError("token_exchange_failed", "Token exchange failed");

		const info = await fetch(provider.userinfo_endpoint, { headers: { authorization: `Bearer ${access_token}` } });
		const who = (await info.json().catch(() => ({}))) as { sub?: string; email?: string; email_verified?: boolean; name?: string; preferred_username?: string };
		if (!info.ok || !who.sub || !who.email) throw new OAuthError("profile_fetch_failed", "Profile fetch failed");

		const adapter = createKyselyAdapter(db as unknown as Parameters<typeof createKyselyAdapter>[0]);
		const done = await new OptionsRepository(db).get("emdash:setup_complete");
		const first = done !== true && done !== "true";
		const profile = { id: who.sub, email: who.email, name: who.name || who.preferred_username || who.email, avatarUrl: null, emailVerified: who.email_verified === true };
		/* Hors installation, personne n'est créé ici : seul un compte déjà lié (ou de même e-mail vérifié) entre. */
		const user = await findOrCreateOAuthUser(adapter, ID, profile, async () =>
			first
				? {
						allowed: true,
						role: Role.ADMIN,
						createUser: async (fresh, account) => {
							const admin = await createFirstAdmin(db, { email: fresh.email, name: fresh.name ?? null, emailVerified: fresh.emailVerified, claim: account });
							const id = admin?.id ?? (await findClaimedFirstAdmin(db, account));
							return id ? adapter.getUserById(id) : null;
						},
					}
				: null,
		);
		if (first) {
			await clearFirstAdminClaim(db, user.id);
			await finalizeSetup(db);
		}
		if (user.disabled) return redirect(fail("account_disabled", "Compte désactivé."));

		/* une session neuve : l'identifiant du cookie de la requête peut être connu d'un tiers */
		await session.regenerate();
		session.set("user", { id: user.id });
		return redirect("/_emdash/admin");
	} catch (error) {
		console.error("[authentik] callback:", error);
		const code = error instanceof OAuthError ? error.code : "oauth_error";
		const message = code === "signup_not_allowed" ? "Ce compte Authentik n'a pas accès à ce backoffice." : code === "invalid_state" ? "Session de connexion expirée. Réessayez." : "Connexion via Authentik impossible. Réessayez.";
		return redirect(fail(code, message));
	}
};
