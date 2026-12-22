import { createIsomorphicFn } from "@tanstack/react-start";

import type { ClientOptions, Config } from "#/api/generated/client/types.gen";

export const TMDB_PROXY_BASE_URL = "/api/tmdb";

/**
 * Both environments keep the same baseUrl so the generated TanStack Query keys
 * match between SSR and hydration.
 *
 * Server: rewrites `/api/tmdb/*` to TMDB and injects the server-only token,
 * reading `process.env` per request.
 * Browser: uses the default `fetch`, hitting the same-origin proxy route.
 */
const getFetch = createIsomorphicFn()
	.server((): typeof fetch => {
		return async (input, init) => {
			const request =
				input instanceof Request
					? input
					: new Request(
							new URL(
								input instanceof URL ? input.href : input,
								"http://localhost",
							),
							init,
						);
			const requestUrl = new URL(request.url, "http://localhost");
			const apiPath = requestUrl.pathname.replace(/^\/api\/tmdb/, "");

			if (!apiPath.startsWith("/3/")) {
				return Response.json(
					{ success: false, status_message: "Not found" },
					{ status: 404 },
				);
			}

			const { getTmdbServerEnv } = await import("#/server/env");
			const env = getTmdbServerEnv();
			const targetUrl = new URL(apiPath, env.baseUrl);
			targetUrl.search = requestUrl.search;

			const headers = new Headers(request.headers);
			headers.delete("host");
			headers.delete("content-length");
			headers.set("authorization", `Bearer ${env.accessToken}`);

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
