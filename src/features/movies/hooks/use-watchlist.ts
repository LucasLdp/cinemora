import { useEffect, useState } from "react";

const STORAGE_KEY = "cinemora:watchlist";

export function useWatchlist(movieId: number) {
	const [saved, setSaved] = useState(false);

	useEffect(() => {
		try {
			const ids = JSON.parse(
				localStorage.getItem(STORAGE_KEY) ?? "[]",
			) as number[];
			setSaved(ids.includes(movieId));
		} catch {
			setSaved(false);
		}
	}, [movieId]);

	function toggle() {
		try {
			const ids = JSON.parse(
				localStorage.getItem(STORAGE_KEY) ?? "[]",
			) as number[];
			const next = ids.includes(movieId)
				? ids.filter((id) => id !== movieId)
				: [...ids, movieId];
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
			setSaved(next.includes(movieId));
		} catch {
			setSaved(false);
		}
	}

	return { saved, toggle };
}
