import type {
	DiscoverMovieResponse,
	GenreMovieListResponse,
	MovieDetailsResponse,
	MovieTopRatedListResponse,
	MovieVideosResponse,
	SearchMovieResponse,
} from "#/api/generated/types.gen";
import { TMDB_DEFAULT_LANGUAGE } from "#/config/app";
import { getTmdbServerEnv } from "./env";

const LANGUAGE = TMDB_DEFAULT_LANGUAGE;

type TmdbQuery = Record<string, string | number | boolean | undefined>;

/**
 * Server-only TMDB access. The environment is read per call so the access
 * token never reaches a client bundle and edge runtimes that inject env at
 * request time still see it.
 */
export async function tmdbGet<T>(path: string, query?: TmdbQuery): Promise<T> {
	const { accessToken, baseUrl } = getTmdbServerEnv();
	const url = new URL(path, baseUrl);

	for (const [key, value] of Object.entries(query ?? {})) {
		if (value !== undefined) {
			url.searchParams.set(key, String(value));
		}
	}

	const response = await fetch(url, {
		headers: {
			accept: "application/json",
			authorization: `Bearer ${accessToken}`,
		},
	});

	if (!response.ok) {
		throw new Error(`TMDB request failed (${response.status}) for ${path}`);
	}

	return (await response.json()) as T;
}

export type HeroExtras = {
	id: number;
	details?: MovieDetailsResponse;
	videos?: MovieVideosResponse;
};

export type HomeFeed = {
	popular: DiscoverMovieResponse;
	topRated: MovieTopRatedListResponse;
	genres: GenreMovieListResponse;
	hero: HeroExtras[];
};

export type SearchFilm = NonNullable<SearchMovieResponse["results"]>[number];

export type SearchFeed = {
	source: "genre" | "query" | "popular";
	results: SearchFilm[];
};

function todayIsoDate() {
	return new Date().toISOString().slice(0, 10);
}

/**
 * TMDB's global /movie/popular list mixes in films that are only trending in
 * other markets, so the catalogue uses the Brazil region plus a released-by-
 * today cut to reflect what is actually in circulation in pt-BR.
 */
async function fetchBrazilPopularMovies(page = 1) {
	return tmdbGet<DiscoverMovieResponse>("/3/discover/movie", {
		language: LANGUAGE,
		region: "BR",
		sort_by: "popularity.desc",
		include_adult: false,
		"release_date.lte": todayIsoDate(),
		with_release_type: "2|3|4|5|6",
		page,
	});
}

/** One server-side entry point for every state of the /search catalogue. */
export async function fetchSearchFeed({
	q,
	genre,
}: {
	q?: string;
	genre?: string;
}): Promise<SearchFeed> {
	const query = q?.trim() ?? "";

	if (genre) {
		const data = await tmdbGet<DiscoverMovieResponse>("/3/discover/movie", {
			language: LANGUAGE,
			with_genres: genre,
			region: "BR",
			include_adult: false,
			sort_by: "popularity.desc",
			"release_date.lte": todayIsoDate(),
			with_release_type: "2|3|4|5|6",
			page: 1,
		});
		return {
			source: "genre",
			results: (data.results ?? []).filter((film) => film.id != null),
		};
	}

	if (query) {
		const data = await tmdbGet<SearchMovieResponse>("/3/search/movie", {
			language: LANGUAGE,
			query,
			include_adult: false,
			region: "BR",
			page: 1,
		});
		return {
			source: "query",
			results: (data.results ?? []).filter((film) => film.id != null),
		};
	}

	const data = await fetchBrazilPopularMovies();
	return {
		source: "popular",
		results: (data.results ?? []).filter((film) => film.id != null),
	};
}

async function getHeroExtras(movieId: number): Promise<HeroExtras> {
	try {
		const [details, videos] = await Promise.all([
			tmdbGet<MovieDetailsResponse>(`/3/movie/${movieId}`, {
				language: LANGUAGE,
			}),
			tmdbGet<MovieVideosResponse>(`/3/movie/${movieId}/videos`, {
				language: LANGUAGE,
			}),
		]);
		return { id: movieId, details, videos };
	} catch {
		// A single film without extras must not take the whole feed down.
		return { id: movieId };
	}
}

export async function fetchHomeFeed(): Promise<HomeFeed> {
	const [popular, topRated, genres] = await Promise.all([
		fetchBrazilPopularMovies(),
		tmdbGet<MovieTopRatedListResponse>("/3/movie/top_rated", {
			language: LANGUAGE,
			region: "BR",
			page: 1,
		}),
		tmdbGet<GenreMovieListResponse>("/3/genre/movie/list", {
			language: LANGUAGE,
		}),
	]);

	const heroIds = (popular.results ?? [])
		.slice(0, 5)
		.flatMap((film) => (film.id == null ? [] : [film.id]));

	const hero = await Promise.all(heroIds.map(getHeroExtras));

	return { popular, topRated, genres, hero };
}
