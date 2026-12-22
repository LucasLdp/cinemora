import { useQuery } from "@tanstack/react-query";

import { movieQueries } from "#/services/movies.service";

export function usePopularMovies(page = 1) {
	return useQuery(movieQueries.popular({ page }));
}
