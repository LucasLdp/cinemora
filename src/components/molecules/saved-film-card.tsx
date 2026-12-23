import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Star, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { FilmPoster } from "#/components/atoms/film-poster";
import { TicketTear } from "#/components/atoms/ticket-tear";
import {
	formatRuntime,
	type SavedFilm,
} from "#/features/movies/watchlist-film";
import { cn } from "#/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

function entrance(reduce: boolean | null, index: number, offset = 14) {
	if (reduce) return { initial: false, animate: { opacity: 1 } };
	return {
		initial: { opacity: 0, y: offset },
		animate: { opacity: 1, y: 0 },
		transition: {
			duration: 0.45,
			delay: Math.min(index * 0.04, 0.32),
			ease: EASE,
		},
	};
}

function RemoveButton({
	title,
	onRemove,
	className,
}: {
	title: string;
	onRemove: () => void;
	className?: string;
}) {
	return (
		<button
			type="button"
			onClick={onRemove}
			aria-label={`Remover ${title} da minha lista`}
			title="Remover da minha lista"
			className={cn(
				"grid size-7 shrink-0 place-items-center rounded-full border border-white/20 bg-ink/85 text-ivory backdrop-blur transition-colors hover:border-[#f6e3a4] hover:bg-[#f6e3a4] hover:text-ink",
				className,
			)}
		>
			<X size={13} aria-hidden="true" />
		</button>
	);
}

export function SavedFilmCard({
	film,
	index,
	onRemove,
}: {
	film: SavedFilm;
	index: number;
	onRemove: () => void;
}) {
	const reduce = useReducedMotion();
	const meta = [film.year, formatRuntime(film.runtime)]
		.filter(Boolean)
		.join(" · ");

	return (
		<motion.li {...entrance(reduce, index)} className="group relative min-w-0">
			<Link
				to="/movie/$movieId"
				params={{ movieId: String(film.id) }}
				className="block min-w-0 rounded-lg text-ivory no-underline outline-offset-4"
				aria-label={`Abrir ${film.title}`}
			>
				<div className="relative aspect-[2/2.9] overflow-hidden rounded-lg border border-white/10 bg-surface shadow-[0_18px_30px_-22px_rgba(0,0,0,.9)] transition-[transform,border-color,box-shadow] duration-300 ease-out group-hover:-translate-y-1 group-hover:border-[#f6e3a4]/70 group-hover:shadow-[0_26px_44px_-22px_rgba(0,0,0,.95)]">
					<FilmPoster
						path={film.posterPath}
						title={film.title}
						priority={index < 4}
					/>
					<span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink via-ink/55 to-transparent" />
					<span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 font-mono text-[7px] tracking-[.14em] text-ivory-muted backdrop-blur">
						{String(index + 1).padStart(2, "0")}
					</span>
					{film.voteAverage ? (
						<span className="absolute bottom-2 left-2 inline-flex items-center gap-1 font-mono text-[9px] font-medium text-pastel">
							<Star
								size={11}
								aria-hidden="true"
								fill="currentColor"
								className="text-gold"
							/>
							{film.voteAverage.toFixed(1)}
						</span>
					) : null}
				</div>
				<div className="relative mx-1 h-2 text-gold">
					<TicketTear orientation="horizontal" />
					<span className="absolute -left-1 top-1/2 size-2 -translate-y-1/2 rounded-full bg-ink" />
					<span className="absolute -right-1 top-1/2 size-2 -translate-y-1/2 rounded-full bg-ink" />
				</div>
				<div className="px-1 pt-1.5">
					<h3 className="line-clamp-2 text-[11px] font-semibold leading-snug text-ivory">
						{film.title}
					</h3>
					<p className="mt-1 truncate font-mono text-[7px] uppercase tracking-[.12em] text-projection">
						{meta || "Filme"}
					</p>
				</div>
			</Link>
			<RemoveButton
				title={film.title}
				onRemove={onRemove}
				className="absolute right-2 top-2 z-10 opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
			/>
		</motion.li>
	);
}

export function SavedFilmRow({
	film,
	index,
	onRemove,
}: {
	film: SavedFilm;
	index: number;
	onRemove: () => void;
}) {
	const reduce = useReducedMotion();
	const meta = [film.year, formatRuntime(film.runtime)]
		.filter(Boolean)
		.join(" · ");

	return (
		<motion.li
			{...entrance(reduce, index, 8)}
			className="group relative flex items-center gap-3 px-3 transition-colors hover:bg-white/[.035] sm:gap-4 sm:px-5"
		>
			<span className="hidden w-6 shrink-0 font-mono text-[8px] tracking-[.12em] text-projection sm:block">
				{String(index + 1).padStart(2, "0")}
			</span>
			<Link
				to="/movie/$movieId"
				params={{ movieId: String(film.id) }}
				className="flex min-w-0 flex-1 items-center gap-3 rounded-md py-3 text-ivory no-underline outline-offset-4 sm:gap-4"
				aria-label={`Abrir ${film.title}`}
			>
				<span className="block h-[62px] w-[43px] shrink-0 overflow-hidden rounded-md border border-white/10 bg-surface sm:h-[72px] sm:w-[50px]">
					<FilmPoster
						path={film.posterPath}
						title={film.title}
						size="small"
						priority={index < 6}
					/>
				</span>
				<span className="min-w-0 flex-1">
					<span className="block truncate text-[12px] font-semibold text-ivory sm:text-[13px]">
						{film.title}
					</span>
					<span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[7px] uppercase tracking-[.12em] text-projection">
						{meta ? <span>{meta}</span> : null}
						{film.primaryGenre ? (
							<span className="inline-flex items-center gap-1">
								<i
									aria-hidden="true"
									className="size-1.5 rounded-full"
									style={{ backgroundColor: film.accent }}
								/>
								{film.primaryGenre}
							</span>
						) : null}
					</span>
				</span>
				{film.voteAverage ? (
					<span className="hidden items-center gap-1 font-mono text-[10px] text-pastel sm:inline-flex">
						<Star
							size={12}
							aria-hidden="true"
							fill="currentColor"
							className="text-gold"
						/>
						{film.voteAverage.toFixed(1)}
					</span>
				) : null}
				<ArrowUpRight
					size={14}
					aria-hidden="true"
					className="hidden shrink-0 text-projection transition-colors group-hover:text-gold sm:block"
				/>
			</Link>
			<RemoveButton
				title={film.title}
				onRemove={onRemove}
				className="border-white/15 bg-transparent text-ivory-muted hover:border-[#f6e3a4] hover:bg-[#f6e3a4] hover:text-ink"
			/>
		</motion.li>
	);
}
