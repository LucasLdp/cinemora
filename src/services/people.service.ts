import {
	personCombinedCreditsOptions,
	personDetailsOptions,
	personImagesOptions,
	personMovieCreditsOptions,
	personPopularListInfiniteOptions,
	personPopularListOptions,
	personTvCreditsOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type {
	PersonCombinedCreditsData,
	PersonDetailsData,
	PersonImagesData,
	PersonMovieCreditsData,
	PersonPopularListData,
	PersonTvCreditsData,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

export const peopleQueries = {
	popular: (query?: PersonPopularListData["query"]) =>
		personPopularListOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	popularInfinite: (query?: PersonPopularListData["query"]) => ({
		...personPopularListInfiniteOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),
		initialPageParam: 1,
	}),

	details: (personId: number, query?: PersonDetailsData["query"]) =>
		personDetailsOptions({
			path: { person_id: personId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	combinedCredits: (
		personId: number,
		query?: PersonCombinedCreditsData["query"],
	) =>
		personCombinedCreditsOptions({
			// TMDB spec declares person_id as a string on this endpoint.
			path: { person_id: String(personId) },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	movieCredits: (personId: number, query?: PersonMovieCreditsData["query"]) =>
		personMovieCreditsOptions({
			path: { person_id: personId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	tvCredits: (personId: number, query?: PersonTvCreditsData["query"]) =>
		personTvCreditsOptions({
			path: { person_id: personId },
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	images: (personId: number, query?: PersonImagesData["query"]) =>
		personImagesOptions({ path: { person_id: personId }, query }),
};
