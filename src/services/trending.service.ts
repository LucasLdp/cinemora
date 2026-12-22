import {
	trendingAllOptions,
	trendingMoviesOptions,
	trendingPeopleOptions,
	trendingTvOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type {
	TrendingAllData,
	TrendingMoviesData,
	TrendingPeopleData,
	TrendingTvData,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

type TimeWindow = TrendingAllData["path"]["time_window"];

export const trendingQueries = {
	all: (timeWindow: TimeWindow = "day", query?: TrendingAllData["query"]) =>
		trendingAllOptions({
			path: { time_window: timeWindow },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	movies: (
		timeWindow: TimeWindow = "day",
		query?: TrendingMoviesData["query"],
	) =>
		trendingMoviesOptions({
			path: { time_window: timeWindow },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	tv: (timeWindow: TimeWindow = "day", query?: TrendingTvData["query"]) =>
		trendingTvOptions({
			path: { time_window: timeWindow },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	people: (
		timeWindow: TimeWindow = "day",
		query?: TrendingPeopleData["query"],
	) =>
		trendingPeopleOptions({
			path: { time_window: timeWindow },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),
};
