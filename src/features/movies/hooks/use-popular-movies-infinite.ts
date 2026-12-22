import { useInfiniteQuery } from "@tanstack/react-query";

import { movieQueries } from "#/services/movies.service";

export function usePopularMoviesInfinite() {
	return useInfiniteQuery({
		...movieQueries.popularInfinite(),
		getNextPageParam: (lastPage) => {
			const nextPage = (lastPage.page ?? 1) + 1;
			return nextPage <= (lastPage.total_pages ?? 1) ? nextPage : undefined;
		},
	});
}
