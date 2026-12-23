import { useEffect, useState } from "react";

const STORAGE_KEY = "cinemora:watchlist";
const CHANGE_EVENT = "cinemora:watchlist-change";

function parseIds(raw: string | null): number[] {
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(id): id is number => typeof id === "number" && Number.isFinite(id),
		);
	} catch {
		return [];
	}
}

export function readWatchlistIds(): number[] {
	if (typeof window === "undefined") return [];
	try {
		return parseIds(window.localStorage.getItem(STORAGE_KEY));
	} catch {
		return [];
	}
}

function writeWatchlistIds(ids: number[]) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
	} catch {
		// Storage may be unavailable (private mode); keep the UI responsive.
	}
	window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function removeWatchlistId(movieId: number) {
	const next = readWatchlistIds().filter((id) => id !== movieId);
	writeWatchlistIds(next);
	return next;
}

export function toggleWatchlistId(movieId: number) {
	const ids = readWatchlistIds();
	const next = ids.includes(movieId)
		? ids.filter((id) => id !== movieId)
		: [...ids, movieId];
	writeWatchlistIds(next);
	return next.includes(movieId);
}

/**
 * Every saved film id, kept in sync across tabs and across components in the
 * same tab. `ready` is false until localStorage has been read after mount so
 * SSR and the first client render agree on an empty list.
 */
export function useWatchlistIds() {
	const [state, setState] = useState<{ ids: number[]; ready: boolean }>({
		ids: [],
		ready: false,
	});

	useEffect(() => {
		const sync = () => setState({ ids: readWatchlistIds(), ready: true });
		sync();
		window.addEventListener("storage", sync);
		window.addEventListener(CHANGE_EVENT, sync);
		return () => {
			window.removeEventListener("storage", sync);
			window.removeEventListener(CHANGE_EVENT, sync);
		};
	}, []);

	return state;
}

export function useWatchlist(movieId: number) {
	const [saved, setSaved] = useState(false);

	useEffect(() => {
		const sync = () => setSaved(readWatchlistIds().includes(movieId));
		sync();
		window.addEventListener("storage", sync);
		window.addEventListener(CHANGE_EVENT, sync);
		return () => {
			window.removeEventListener("storage", sync);
			window.removeEventListener(CHANGE_EVENT, sync);
		};
	}, [movieId]);

	function toggle() {
		setSaved(toggleWatchlistId(movieId));
	}

	return { saved, toggle };
}
