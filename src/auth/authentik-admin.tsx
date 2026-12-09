import { LinkButton } from "@cloudflare/kumo";

export function LoginButton() {
	return (
		<LinkButton href="/_emdash/api/auth/authentik/login" variant="outline" className="w-full justify-center">
			<span>Authentik</span>
		</LinkButton>
	);
}
