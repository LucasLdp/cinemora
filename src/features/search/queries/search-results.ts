import type { QueryClient } from "@tanstack/react-query";
import { queryOptions } from "@tanstack/react-query";
import { getSearchResults } from "#/server/tmdb.functions";

export type SearchScope = {
	q?: string;
	genre?: string;
};

/**
 * One cache entry per search state, shared by the route loader and the
 * Suspense views so SSR and hydration ask for the exact same result.
 */
export function searchResultsQueryOptions({ q = "", genre }: SearchScope = {}) {
	const query = q.trim();
	return queryOptions({
		queryKey: [
			"search",
			"results",
			genre ? `genre:${genre}` : query ? `query:${query}` : "popular",
		] as const,
		queryFn: () =>
			getSearchResults({
				data: {
					...(query ? { q: query } : {}),
					...(genre ? { genre } : {}),
				},
			}),
		staleTime: 1000 * 60 * 5,
	});
}

export function ensureSearchResults(
	queryClient: QueryClient,
	scope: SearchScope,
) {
	return queryClient.ensureQueryData(searchResultsQueryOptions(scope));
}
