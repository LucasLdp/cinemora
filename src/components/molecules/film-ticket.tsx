import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { FilmPoster } from "#/components/atoms/film-poster";
import { Rating } from "#/components/atoms/rating";
import { TicketTear } from "#/components/atoms/ticket-tear";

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

	return (
		<motion.div
			className="min-w-0"
			whileHover={reduceMotion ? undefined : { y: -6, rotate: -0.5 }}
			transition={{ type: "spring", stiffness: 340, damping: 24 }}
		>
			<Link
				to="/movie/$movieId"
				params={{ movieId: String(film.id) }}
				className="group block min-w-0 text-ivory no-underline"
				aria-label={`Ver ${title}${year ? `, ${year}` : ""}`}
			>
				<div className="relative aspect-[2/2.9] overflow-hidden rounded-lg border border-white/10 bg-surface transition-all duration-300 group-hover:-translate-y-[3px] group-hover:border-gold/70 group-hover:shadow-[0_18px_36px_-18px_rgba(0,0,0,.9)]">
					<FilmPoster
						path={film.poster_path}
						title={title}
						priority={index < 4}
					/>
					<span className="absolute left-2 top-2 rounded-xl bg-ink/90 px-2 py-1 font-mono text-[8px] text-gold">
						{String(index + 1).padStart(2, "0")}
					</span>
					<span className="absolute right-2 top-2 rounded-xl bg-ink/90 px-2 py-1 text-[8px] text-gold">
						<Rating value={film.vote_average} />
					</span>
					<span
						className="absolute bottom-2 right-2 grid size-6 place-items-center rounded-full border border-white/40 bg-ink/70 text-ivory transition group-hover:border-gold group-hover:text-gold"
						aria-hidden="true"
					>
						<Plus size={17} />
					</span>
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
			</Link>
		</motion.div>
	);
}
