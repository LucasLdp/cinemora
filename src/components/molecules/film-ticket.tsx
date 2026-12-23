import { Link } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { FilmPoster } from "#/components/atoms/film-poster";
import { Rating } from "#/components/atoms/rating";
import { TicketTear } from "#/components/atoms/ticket-tear";
import { useWatchlist } from "#/features/movies/hooks/use-watchlist";
import { cn } from "#/lib/utils";

export type Film = {
	id: number;
	title?: string;
	name?: string;
	poster_path?: string | null;
	backdrop_path?: string | null;
	release_date?: string;
	vote_average?: number;
	overview?: string;
	genre_ids?: number[];
};

export function FilmTicket({ film, index }: { film: Film; index: number }) {
	const title = film.title ?? film.name ?? "Título sem nome";
	const year = film.release_date?.slice(0, 4);
	const reduceMotion = useReducedMotion();
	const watchlist = useWatchlist(film.id);

	return (
		<motion.div
			className="group relative min-w-0 will-change-transform"
			whileHover={reduceMotion ? undefined : { y: -5, rotate: -0.35 }}
			transition={{ type: "spring", stiffness: 320, damping: 24, mass: 0.7 }}
		>
			<Link
				to="/movie/$movieId"
				params={{ movieId: String(film.id) }}
				className="absolute inset-0 z-10 rounded-lg outline-offset-4"
				aria-label={`Ver ${title}${year ? `, ${year}` : ""}`}
			/>
			<div className="relative aspect-[2/2.9] overflow-hidden rounded-lg border border-white/10 bg-surface transition-all duration-300 ease-out group-hover:border-[#f6e3a4]/75 group-hover:shadow-[0_20px_42px_-20px_rgba(0,0,0,.95),0_0_0_1px_rgba(246,227,164,.12)]">
				<div className="size-full transition-transform duration-500 ease-out group-hover:scale-[1.025]">
					<FilmPoster
						path={film.poster_path}
						title={title}
						priority={index < 4}
					/>
				</div>
				<span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
				<span className="pointer-events-none absolute left-2 top-2 rounded-xl bg-ink/90 px-2 py-1 font-mono text-[8px] text-gold">
					{String(index + 1).padStart(2, "0")}
				</span>
				<span className="pointer-events-none absolute right-2 top-2 rounded-xl bg-ink/90 px-2 py-1 text-[8px] text-gold">
					<Rating value={film.vote_average} />
				</span>
				<button
					type="button"
					onClick={watchlist.toggle}
					aria-pressed={watchlist.saved}
					aria-label={
						watchlist.saved
							? `Remover ${title} da minha lista`
							: `Salvar ${title} na minha lista`
					}
					title={
						watchlist.saved ? "Remover da minha lista" : "Salvar na minha lista"
					}
					className={cn(
						"absolute bottom-2 right-2 z-20 grid size-8 cursor-pointer place-items-center rounded-full border transition-[background-color,border-color,color,transform,box-shadow] duration-200 hover:scale-110 active:scale-95",
						watchlist.saved
							? "border-[#f6e3a4] bg-[#f6e3a4] text-[#18130a] shadow-[0_6px_16px_-4px_rgba(246,227,164,.65)]"
							: "border-white/40 bg-ink/75 text-ivory backdrop-blur-sm hover:border-gold hover:text-gold",
					)}
				>
					{watchlist.saved ? (
						<Check size={16} strokeWidth={2.8} aria-hidden="true" />
					) : (
						<Plus size={17} aria-hidden="true" />
					)}
				</button>
			</div>
			<div className="relative mx-1 h-2 transition-transform duration-300 ease-out group-hover:translate-y-[2px]">
				<TicketTear orientation="horizontal" />
				<span className="absolute -left-1 top-1/2 size-2 -translate-y-1/2 rounded-full bg-ink" />
				<span className="absolute -right-1 top-1/2 size-2 -translate-y-1/2 rounded-full bg-ink" />
			</div>
			<div className="flex items-start justify-between gap-2 pt-2 transition-transform duration-300 ease-out group-hover:translate-y-[2px]">
				<div className="min-w-0">
					<h3 className="line-clamp-2 text-[10px] font-semibold leading-snug text-ivory">
						{title}
					</h3>
					<p className="mt-1 font-mono text-[7px] text-projection">
						{year || "Filme"}
					</p>
				</div>
				<Rating value={film.vote_average} />
			</div>
		</motion.div>
	);
}
