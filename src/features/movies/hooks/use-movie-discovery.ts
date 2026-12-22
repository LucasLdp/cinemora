import { useQuery } from "@tanstack/react-query";
import { movieQueries } from "#/services/movies.service";

export function useMovieDiscovery(movieId: number) {
	const details = useQuery(movieQueries.details(movieId));
	const credits = useQuery(movieQueries.credits(movieId));
	const recommendations = useQuery(movieQueries.recommendations(movieId));
	const reviews = useQuery(movieQueries.reviews(movieId));
	const similar = useQuery(movieQueries.similar(movieId));
	const videos = useQuery(movieQueries.videos(movieId));
	return { details, credits, recommendations, reviews, similar, videos };
}
