export function getTmdbServerEnv() {
	const accessToken = process.env.TMDB_ACCESS_TOKEN;

	if (!accessToken) {
		throw new Error(
			"TMDB_ACCESS_TOKEN is not set. Copy .env.example to .env and add your TMDB API read access token.",
		);
	}

	return {
		accessToken,
		baseUrl: process.env.TMDB_API_BASE_URL || "https://api.themoviedb.org",
	};
}
