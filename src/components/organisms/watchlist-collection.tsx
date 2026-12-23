import {
	SavedFilmCard,
	SavedFilmRow,
} from "#/components/molecules/saved-film-card";
import { Skeleton } from "#/components/ui/skeleton";
import type { SavedFilm } from "#/features/movies/watchlist-film";

export type WatchlistCollectionView = "grid" | "list";

export function WatchlistCollection({
	view,
	films,
	onRemove,
}: {
	view: WatchlistCollectionView;
	films: SavedFilm[];
	onRemove: (movieId: number) => void;
}) {
	if (view === "grid") {
		return (
			<ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 xl:grid-cols-5">
				{films.map((film, index) => (
					<SavedFilmCard
						key={film.id}
						film={film}
						index={index}
						onRemove={() => onRemove(film.id)}
					/>
				))}
			</ul>
		);
	}

	return (
		<ul className="divide-y divide-white/[.07] overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d10]/80">
			{films.map((film, index) => (
				<SavedFilmRow
					key={film.id}
					film={film}
					index={index}
					onRemove={() => onRemove(film.id)}
				/>
			))}
		</ul>
	);
}

export function WatchlistCollectionLoading({
	view,
}: {
	view: WatchlistCollectionView;
}) {
	if (view === "grid") {
		return (
			<ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 xl:grid-cols-5">
				{["a", "b", "c", "d", "e"].map((key) => (
					<li key={key} className="min-w-0">
						<Skeleton className="aspect-[2/2.9] w-full rounded-lg bg-white/[.06]" />
						<Skeleton className="mt-4 h-2.5 w-4/5 bg-white/[.06]" />
						<Skeleton className="mt-2 h-2 w-2/5 bg-white/[.05]" />
					</li>
				))}
			</ul>
		);
	}

	return (
		<div className="divide-y divide-white/[.07] overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d10]/80">
			{["a", "b", "c", "d"].map((key) => (
				<div key={key} className="flex items-center gap-4 px-5 py-3">
					<Skeleton className="h-[72px] w-[50px] rounded-md bg-white/[.06]" />
					<div className="flex-1 space-y-2">
						<Skeleton className="h-3 w-1/3 bg-white/[.06]" />
						<Skeleton className="h-2 w-1/5 bg-white/[.05]" />
					</div>
					<Skeleton className="size-7 rounded-full bg-white/[.05]" />
				</div>
			))}
		</div>
	);
}
