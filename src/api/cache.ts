import type { QueryClient } from "@tanstack/react-query";

/**
 * Tags injected into every generated query key by the Hey API TanStack Query
 * plugin (see `openapi-ts.config.ts`). Use them to invalidate a whole domain.
 */
export const TMDB_TAGS = [
	"account",
	"authentication",
	"certifications",
	"collections",
	"companies",
	"configuration",
	"credits",
	"discover",
	"find",
	"genres",
	"guest-sessions",
	"keywords",
	"lists",
	"movies",
	"networks",
	"people",
	"reviews",
	"search",
	"trending",
	"tv",
	"watch-providers",
] as const;

export type TmdbTag = (typeof TMDB_TAGS)[number];

export const tmdbTagQueryKey = (tag: TmdbTag) => [{ tags: [tag] }] as const;

export function invalidateTmdbQueries(
	queryClient: QueryClient,
	...tags: TmdbTag[]
) {
	return Promise.all(
		tags.map((tag) =>
			queryClient.invalidateQueries({ queryKey: tmdbTagQueryKey(tag) }),
		),
	);
}
