import {
	genreMovieListOptions,
	genreTvListOptions,
} from "#/api/generated/@tanstack/react-query.gen";
import type {
	GenreMovieListData,
	GenreTvListData,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";

export const genreQueries = {
	movies: (query?: GenreMovieListData["query"]) =>
		genreMovieListOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),

	tv: (query?: GenreTvListData["query"]) =>
		genreTvListOptions({
			query: { language: TMDB_DEFAULT_LANGUAGE, ...query },
		}),
};
