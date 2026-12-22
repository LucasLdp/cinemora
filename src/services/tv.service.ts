import {
	tvEpisodeDetailsOptions,
	tvSeasonDetailsOptions,
	tvSeriesAddRatingMutation,
	tvSeriesAiringTodayListOptions,
	tvSeriesCreditsOptions,
	tvSeriesDeleteRatingMutation,
	tvSeriesDetailsOptions,
	tvSeriesOnTheAirListOptions,
	tvSeriesPopularListInfiniteOptions,
	tvSeriesPopularListOptions,
	tvSeriesRecommendationsOptions,
	tvSeriesSimilarOptions,
	tvSeriesTopRatedListInfiniteOptions,
	tvSeriesTopRatedListOptions,
	tvSeriesVideosOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type { Options } from "#/api/generated/sdk.gen";
import type {
	TvEpisodeDetailsData,
	TvSeasonDetailsData,
	TvSeriesAddRatingData,
	TvSeriesAiringTodayListData,
	TvSeriesCreditsData,
	TvSeriesDeleteRatingData,
	TvSeriesDetailsData,
	TvSeriesOnTheAirListData,
	TvSeriesPopularListData,
	TvSeriesRecommendationsData,
	TvSeriesSimilarData,
	TvSeriesTopRatedListData,
	TvSeriesVideosData,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

const withLanguage = <T extends { language?: string }>(query?: T) => ({
	language: TMDB_DEFAULT_LANGUAGE,
	...query,
});

const seriesPathQuery = <T extends { language?: string; page?: number }>(
	query?: T,
) => ({
	language: TMDB_DEFAULT_LANGUAGE,
	...query,
});

export const tvQueries = {
	popular: (query?: TvSeriesPopularListData["query"]) =>
		tvSeriesPopularListOptions({ query: withLanguage(query) }),

	popularInfinite: (query?: TvSeriesPopularListData["query"]) => ({
		...tvSeriesPopularListInfiniteOptions({ query: withLanguage(query) }),
		initialPageParam: 1,
	}),

	topRated: (query?: TvSeriesTopRatedListData["query"]) =>
		tvSeriesTopRatedListOptions({ query: withLanguage(query) }),

	topRatedInfinite: (query?: TvSeriesTopRatedListData["query"]) => ({
		...tvSeriesTopRatedListInfiniteOptions({ query: withLanguage(query) }),
		initialPageParam: 1,
	}),

	airingToday: (query?: TvSeriesAiringTodayListData["query"]) =>
		tvSeriesAiringTodayListOptions({ query: withLanguage(query) }),

	onTheAir: (query?: TvSeriesOnTheAirListData["query"]) =>
		tvSeriesOnTheAirListOptions({ query: withLanguage(query) }),

	details: (seriesId: number, query?: TvSeriesDetailsData["query"]) =>
		tvSeriesDetailsOptions({
			path: { series_id: seriesId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	seasonDetails: (
		seriesId: number,
		seasonNumber: number,
		query?: TvSeasonDetailsData["query"],
	) =>
		tvSeasonDetailsOptions({
			path: { season_number: seasonNumber, series_id: seriesId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	episodeDetails: (
		seriesId: number,
		seasonNumber: number,
		episodeNumber: number,
		query?: TvEpisodeDetailsData["query"],
	) =>
		tvEpisodeDetailsOptions({
			path: {
				episode_number: episodeNumber,
				season_number: seasonNumber,
				series_id: seriesId,
			},
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	credits: (seriesId: number, query?: TvSeriesCreditsData["query"]) =>
		tvSeriesCreditsOptions({
			path: { series_id: seriesId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	recommendations: (
		seriesId: number,
		query?: TvSeriesRecommendationsData["query"],
	) =>
		tvSeriesRecommendationsOptions({
			path: { series_id: seriesId },
			query: seriesPathQuery(query),
		}),

	similar: (seriesId: number, query?: TvSeriesSimilarData["query"]) =>
		tvSeriesSimilarOptions({
			// TMDB spec declares series_id as a string on this endpoint.
			path: { series_id: String(seriesId) },
			query: seriesPathQuery(query),
		}),

	videos: (seriesId: number, query?: TvSeriesVideosData["query"]) =>
		tvSeriesVideosOptions({
			path: { series_id: seriesId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),
};

export const tvMutations = {
	addRating: (options?: Partial<Options<TvSeriesAddRatingData>>) =>
		tvSeriesAddRatingMutation(options),
	deleteRating: (options?: Partial<Options<TvSeriesDeleteRatingData>>) =>
		tvSeriesDeleteRatingMutation(options),
};
