import type { MovieDetailsResponse } from "#/api/generated/types.gen";
import { resolveGenreStyle } from "#/features/movies/genre-styles";

export type SavedFilm = {
	id: number;
	title: string;
	originalTitle?: string;
	overview?: string;
	tagline?: string;
	posterPath: string | null;
	backdropPath: string | null;
	releaseDate?: string;
	year?: string;
	runtime?: number;
	voteAverage?: number;
	voteCount?: number;
	genres: string[];
	primaryGenre?: string;
	accent: string;
};

export function formatRuntime(runtime: number | undefined) {
	if (!runtime || runtime <= 0) return undefined;
	const hours = Math.floor(runtime / 60);
	const minutes = runtime % 60;
	if (hours === 0) return `${minutes}min`;
	return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}min`;
}

export function toSavedFilm(
	details: MovieDetailsResponse,
	fallbackId: number,
): SavedFilm {
	const id = details.id ?? fallbackId;
	const genres = (details.genres ?? [])
		.map((genre) => genre.name?.trim())
		.filter((name): name is string => Boolean(name));
	const primaryGenre = genres[0];
	const style = resolveGenreStyle(primaryGenre, id % 5);

	return {
		id,
		title: details.title || details.original_title || "Título sem nome",
		originalTitle: details.original_title,
		overview: details.overview || undefined,
		tagline: details.tagline?.trim() || undefined,
		posterPath: details.poster_path ?? null,
		backdropPath: details.backdrop_path ?? null,
		releaseDate: details.release_date || undefined,
		year: details.release_date?.slice(0, 4) || undefined,
		runtime: details.runtime ?? undefined,
		voteAverage: details.vote_average ?? undefined,
		voteCount: details.vote_count ?? undefined,
		genres,
		primaryGenre,
		accent: style.accent,
	};
}
