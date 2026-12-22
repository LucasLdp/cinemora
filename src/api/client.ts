import { createIsomorphicFn } from "@tanstack/react-start";

import type { ClientOptions, Config } from "#/api/generated/client/types.gen";

export const TMDB_PROXY_BASE_URL = "/api/tmdb";

const TMDB_DIRECT_BASE_URL = "https://api.themoviedb.org";

/**
 * Both environments use the same baseUrl so TanStack Query keys generated on
 * the server match the ones generated in the browser during hydration.
 *
 * Server: rewrites `/api/tmdb/*` to TMDB directly and injects the server-only
 * access token.
 * Browser: uses the default `fetch`, hitting the same-origin proxy route.
 */
const getFetch = createIsomorphicFn()
	.server((): typeof fetch => {
		return async (input, init) => {
			const request =
				input instanceof Request ? input : new Request(input, init);
			const requestUrl = new URL(request.url, "http://localhost");
			const apiPath = requestUrl.pathname.replace(/^\/api\/tmdb/, "");

			if (!apiPath.startsWith("/3/")) {
				return Response.json(
					{ success: false, status_message: "Not found" },
					{ status: 404 },
				);
			}

			const accessToken = process.env.TMDB_ACCESS_TOKEN;

			if (!accessToken) {
				throw new Error(
					"TMDB_ACCESS_TOKEN is not set. Copy .env.example to .env and add your TMDB API read access token.",
				);
			}

			const baseUrl = process.env.TMDB_API_BASE_URL || TMDB_DIRECT_BASE_URL;
			const targetUrl = new URL(apiPath, baseUrl);
			targetUrl.search = requestUrl.search;

			const headers = new Headers(request.headers);
			headers.delete("host");
			headers.delete("content-length");
			headers.set("authorization", `Bearer ${accessToken}`);

			const method = request.method.toUpperCase();
			const body =
				method === "GET" || method === "HEAD"
					? undefined
					: await request.arrayBuffer();

			return fetch(targetUrl, {
				method,
				headers,
				body,
				redirect: request.redirect,
			});
		};
	})
	.client(() => undefined);

/**
 * Hey API runtime configuration. The generated client calls this function on
 * initialization (see `runtimeConfigPath` in `openapi-ts.config.ts`).
 */
export function createClientConfig(
	override?: Config<ClientOptions>,
): Config<Required<ClientOptions>> {
	return {
		...override,
		baseUrl: TMDB_PROXY_BASE_URL,
		fetch: getFetch(),
	} as Config<Required<ClientOptions>>;
}
