import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getHomeFeed } from "#/server/tmdb.functions";

export const homeFeedQueryKey = ["home", "feed"] as const;

export const homeFeedQueryOptions = () =>
	queryOptions({
		queryKey: homeFeedQueryKey,
		queryFn: () => getHomeFeed(),
		staleTime: 1000 * 60 * 5,
	});

/**
 * The route loader primes this query, so the component never renders a
 * pending state — it suspends into the router's already-resolved data.
 */
export function useHomeFeed() {
	return useSuspenseQuery(homeFeedQueryOptions());
}
