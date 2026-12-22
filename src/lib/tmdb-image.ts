import { TMDB_IMAGE_BASE_URL } from "#/config/app";

export type TmdbImageSize =
	| "w92"
	| "w154"
	| "w185"
	| "w300"
	| "w342"
	| "w500"
	| "w780"
	| "w1280"
	| "original";

/**
 * TMDB artwork is public, so it is served straight from the image CDN. Going
 * through our own proxy only added a hop that could fail independently of the
 * page.
 */
export function getTmdbImageUrl(
	path: string | null | undefined,
	size: TmdbImageSize = "w500",
) {
	if (!path) {
		return null;
	}

	const normalized = path.startsWith("/") ? path : `/${path}`;
	return `${TMDB_IMAGE_BASE_URL}/${size}${normalized}`;
}
