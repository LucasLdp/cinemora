import {
	movieAddRatingMutation,
	movieCreditsOptions,
	movieDeleteRatingMutation,
	movieDetailsOptions,
	movieNowPlayingListInfiniteOptions,
	movieNowPlayingListOptions,
	moviePopularListInfiniteOptions,
	moviePopularListOptions,
	movieRecommendationsOptions,
	movieReviewsOptions,
	movieSimilarOptions,
	movieTopRatedListInfiniteOptions,
	movieTopRatedListOptions,
	movieUpcomingListInfiniteOptions,
	movieUpcomingListOptions,
	movieVideosOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type { Options } from "#/api/generated/sdk.gen";
import type {
	MovieAddRatingData,
	MovieCreditsData,
	MovieDeleteRatingData,
	MovieDetailsData,
	MovieNowPlayingListData,
	MoviePopularListData,
	MovieRecommendationsData,
	MovieReviewsData,
	MovieSimilarData,
	MovieTopRatedListData,
	MovieUpcomingListData,
	MovieVideosData,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

const withLanguage = <T extends { language?: string }>(query?: T) => ({
	language: TMDB_DEFAULT_LANGUAGE,
	...query,
});

const moviePathQuery = <T extends { language?: string; page?: number }>(
	query?: T,
) => ({
	language: TMDB_DEFAULT_LANGUAGE,
	...query,
});

export const movieQueries = {
	popular: (query?: MoviePopularListData["query"]) =>
		moviePopularListOptions({ query: withLanguage(query) }),

	popularInfinite: (query?: MoviePopularListData["query"]) => ({
		...moviePopularListInfiniteOptions({ query: withLanguage(query) }),
		initialPageParam: 1,
	}),

	nowPlaying: (query?: MovieNowPlayingListData["query"]) =>
		movieNowPlayingListOptions({ query: withLanguage(query) }),

	nowPlayingInfinite: (query?: MovieNowPlayingListData["query"]) => ({
		...movieNowPlayingListInfiniteOptions({ query: withLanguage(query) }),
		initialPageParam: 1,
	}),

	topRated: (query?: MovieTopRatedListData["query"]) =>
		movieTopRatedListOptions({ query: withLanguage(query) }),

	topRatedInfinite: (query?: MovieTopRatedListData["query"]) => ({
		...movieTopRatedListInfiniteOptions({ query: withLanguage(query) }),
		initialPageParam: 1,
	}),

	upcoming: (query?: MovieUpcomingListData["query"]) =>
		movieUpcomingListOptions({ query: withLanguage(query) }),

	upcomingInfinite: (query?: MovieUpcomingListData["query"]) => ({
		...movieUpcomingListInfiniteOptions({ query: withLanguage(query) }),
		initialPageParam: 1,
	}),

	details: (movieId: number, query?: MovieDetailsData["query"]) =>
		movieDetailsOptions({
			path: { movie_id: movieId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	credits: (movieId: number, query?: MovieCreditsData["query"]) =>
		movieCreditsOptions({
			path: { movie_id: movieId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	recommendations: (
		movieId: number,
		query?: MovieRecommendationsData["query"],
	) =>
		movieRecommendationsOptions({
			path: { movie_id: movieId },
			query: moviePathQuery(query),
		}),

	reviews: (movieId: number, query?: MovieReviewsData["query"]) =>
		movieReviewsOptions({
			path: { movie_id: movieId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	similar: (movieId: number, query?: MovieSimilarData["query"]) =>
		movieSimilarOptions({
			path: { movie_id: movieId },
			query: moviePathQuery(query),
		}),

	videos: (movieId: number, query?: MovieVideosData["query"]) =>
		movieVideosOptions({
			path: { movie_id: movieId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),
};

export const movieMutations = {
	addRating: (options?: Partial<Options<MovieAddRatingData>>) =>
		movieAddRatingMutation(options),
	deleteRating: (options?: Partial<Options<MovieDeleteRatingData>>) =>
		movieDeleteRatingMutation(options),
};
