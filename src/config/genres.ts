export type MovieGenreOption = {
	id: number;
	name: string;
};

export const TMDB_MOVIE_GENRES: MovieGenreOption[] = [
	{ id: 28, name: "Ação" },
	{ id: 12, name: "Aventura" },
	{ id: 16, name: "Animação" },
	{ id: 35, name: "Comédia" },
	{ id: 80, name: "Crime" },
	{ id: 99, name: "Documentário" },
	{ id: 18, name: "Drama" },
	{ id: 10751, name: "Família" },
	{ id: 14, name: "Fantasia" },
	{ id: 36, name: "História" },
	{ id: 27, name: "Terror" },
	{ id: 10402, name: "Música" },
	{ id: 9648, name: "Mistério" },
	{ id: 10749, name: "Romance" },
	{ id: 878, name: "Ficção científica" },
	{ id: 10770, name: "Cinema TV" },
	{ id: 53, name: "Suspense" },
	{ id: 10752, name: "Guerra" },
	{ id: 37, name: "Faroeste" },
];

const genresById = new Map(
	TMDB_MOVIE_GENRES.map((genre) => [String(genre.id), genre]),
);

export function getMovieGenre(id: string | number | null | undefined) {
	if (id == null) return undefined;
	return genresById.get(String(id));
}

export function getMovieGenreName(id: string | number | null | undefined) {
	return getMovieGenre(id)?.name;
}

/** The genres people reach for first, used as quick filters in search. */
export const SEARCH_GENRE_CHIPS: MovieGenreOption[] = [
	"28",
	"16",
	"35",
	"80",
	"18",
	"878",
	"10749",
	"27",
]
	.map((id) => getMovieGenre(id))
	.filter((genre): genre is MovieGenreOption => Boolean(genre));

export const FOOTER_GENRE_CHIPS: MovieGenreOption[] = ["878", "18", "28"]
	.map((id) => getMovieGenre(id))
	.filter((genre): genre is MovieGenreOption => Boolean(genre));
