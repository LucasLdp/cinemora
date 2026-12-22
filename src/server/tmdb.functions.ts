import { createServerFn } from "@tanstack/react-start";

/**
 * The home feed is assembled on the server so TMDB credentials stay there and
 * the page arrives with every list, tagline and trailer already resolved.
 */
export const getHomeFeed = createServerFn({ method: "GET" }).handler(
	async () => {
		const { fetchHomeFeed } = await import("./tmdb.server");
		return fetchHomeFeed();
	},
);

/**
 * Search runs through a server function too: the route loader resolves on the
 * server during SSR (and refreshes) without relying on a browser-only proxy.
 */
export const getSearchResults = createServerFn({ method: "GET" })
	.validator((input: { q?: string; genre?: string }) => ({
		q: typeof input.q === "string" ? input.q.trim() : undefined,
		genre: typeof input.genre === "string" ? input.genre : undefined,
	}))
	.handler(async ({ data }) => {
		const { fetchSearchFeed } = await import("./tmdb.server");
		return fetchSearchFeed(data);
	});
