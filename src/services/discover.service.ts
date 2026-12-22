import {
	discoverMovieInfiniteOptions,
	discoverMovieOptions,
	discoverTvInfiniteOptions,
	discoverTvOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type {
	DiscoverMovieData,
	DiscoverTvData,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

export const discoverQueries = {
	movies: (query?: DiscoverMovieData["query"]) =>
		discoverMovieOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	moviesInfinite: (query?: DiscoverMovieData["query"]) => ({
		...discoverMovieInfiniteOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),
		initialPageParam: 1,
	}),

	tv: (query?: DiscoverTvData["query"]) =>
		discoverTvOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	tvInfinite: (query?: DiscoverTvData["query"]) => ({
		...discoverTvInfiniteOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),
		initialPageParam: 1,
	}),
};
