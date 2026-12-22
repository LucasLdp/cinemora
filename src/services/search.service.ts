import {
	searchMovieOptions,
	searchMultiInfiniteOptions,
	searchMultiOptions,
	searchPersonOptions,
	searchTvOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type {
	SearchMovieData,
	SearchMultiData,
	SearchPersonData,
	SearchTvData,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

type SearchOptions<T extends { query: string }> = Omit<T, "query">;

export const searchQueries = {
	multi: (query: string, params?: SearchOptions<SearchMultiData["query"]>) =>
		searchMultiOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...params, query },
		}),

	multiInfinite: (
		query: string,
		params?: SearchOptions<SearchMultiData["query"]>,
	) => ({
		...searchMultiInfiniteOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...params, query },
		}),
		initialPageParam: 1,
	}),

	movies: (query: string, params?: SearchOptions<SearchMovieData["query"]>) =>
		searchMovieOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...params, query },
		}),

	tv: (query: string, params?: SearchOptions<SearchTvData["query"]>) =>
		searchTvOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...params, query },
		}),

	people: (query: string, params?: SearchOptions<SearchPersonData["query"]>) =>
		searchPersonOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...params, query },
		}),
};
