import { Link } from "@tanstack/react-router";
import {
	ArrowUpRight,
	ChevronLeft,
	ChevronRight,
	Ticket,
	X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
	type CSSProperties,
	type MouseEvent as ReactMouseEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { TickerTicket } from "#/components/molecules/ticker-ticket";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import type { SavedFilm } from "#/features/movies/watchlist-film";
import { getTmdbImageUrl } from "#/lib/tmdb-image";
import { cn } from "#/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const PAGE_TURN_EASE = [0.42, 0, 0.58, 1] as const;

// Each open page of the journal holds at most six pasted tickets (three rows
// in the two-column spread, six rows stacked on small screens).
const PAGE_SIZE = 6;

// Fixed, repeating tilts keep the scrapbook organic without reshuffling the
// composition every time a ticket is removed.
const TILTS = [-1.6, 1.25, -0.85, 1.75, -1.2, 0.9, 2, -1.9] as const;

function Tape({ className }: { className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn("pointer-events-none absolute z-20 h-5", className)}
			style={{
				clipPath:
					"polygon(0 8%, 3% 0, 97% 4%, 100% 0, 99% 92%, 96% 100%, 4% 96%, 0 100%)",
				backgroundImage:
					"repeating-linear-gradient(90deg, rgba(255,255,255,.18) 0 3px, transparent 3px 9px), linear-gradient(135deg, rgba(247,230,181,.88), rgba(228,204,146,.78))",
				boxShadow: "0 2px 6px rgba(70,45,15,.22)",
			}}
		/>
	);
}

function PaperUnderlays() {
	return (
		<>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 rotate-[.35deg] rounded-[10px] bg-[#d8c5a4] shadow-[0_30px_60px_-25px_rgba(0,0,0,.9)]"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 -translate-x-1 translate-y-1 -rotate-[.3deg] rounded-[10px] bg-[#e3d2b4]"
			/>
		</>
	);
}

function JournalTicket({
	film,
	index,
	reduce,
	lifted,
	onLift,
	onRemove,
}: {
	film: SavedFilm;
	index: number;
	reduce: boolean | null;
	lifted: boolean;
	onLift: (movieId: number) => void;
	onRemove: (movieId: number) => void;
}) {
	const backdrop = getTmdbImageUrl(
		film.backdropPath ?? film.posterPath,
		"w780",
	);
	const tilt = TILTS[index % TILTS.length];

	function handleTicketClick(event: ReactMouseEvent<HTMLAnchorElement>) {
		// Let keyboard activation, modifier clicks and an already lifted ticket
		// follow the link. A plain first click/tap peels the ticket off the page.
		if (
			lifted ||
			event.detail === 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}
		event.preventDefault();
		onLift(film.id);
	}

	return (
		<motion.li
			initial={reduce ? false : { opacity: 0, y: 24 }}
			animate={{ opacity: 1, y: 0 }}
			exit={
				reduce
					? { opacity: 0, transition: { duration: 0 } }
					: {
							opacity: 0,
							y: -14,
							scale: 0.94,
							transition: { duration: 0.2, ease: "easeIn" },
						}
			}
			transition={
				reduce
					? { duration: 0 }
					: {
							duration: 0.46,
							delay: Math.min((index % PAGE_SIZE) * 0.045, 0.24),
							ease: EASE,
						}
			}
			className={cn(
				"relative min-w-0",
				lifted ? "z-30" : "hover:z-20 focus-within:z-20",
			)}
		>
			<div
				className={cn("journal-ticket group relative", lifted && "is-lifted")}
				style={{ "--tilt": `${tilt}deg` } as CSSProperties}
			>
				<Tape className="-top-2.5 left-1/2 w-20 -translate-x-1/2 -rotate-2 sm:w-24" />
				<div className="relative h-[92px] w-full sm:h-[124px]">
					<TickerTicket
						title={film.title}
						backdrop={backdrop}
						primaryGenre={film.primaryGenre}
						secondaryGenre={film.genres[1]}
						year={film.year}
						score={film.voteAverage?.toFixed(1)}
						accent={film.accent}
						loading={index % PAGE_SIZE < 4 ? "eager" : "lazy"}
						titleClassName="lg:text-[19px] xl:text-[22px]"
					/>
				</div>
				<Link
					to="/movie/$movieId"
					params={{ movieId: String(film.id) }}
					aria-label={`Abrir ${film.title}`}
					onClick={handleTicketClick}
					className="absolute inset-0 z-10 rounded-[11px] outline-offset-4"
				/>
				<Link
					to="/movie/$movieId"
					params={{ movieId: String(film.id) }}
					aria-label={`Abrir ficha de ${film.title}`}
					title="Abrir ficha"
					className={cn(
						"absolute -top-4 right-5 z-30 grid size-7 place-items-center rounded-full border border-[#7f613a]/35 bg-[#fbf4e4] text-[#45321e] shadow-[0_4px_10px_rgba(40,24,8,.35)] transition-[opacity,background-color,color,transform] duration-200 hover:scale-110 hover:bg-[#e8b45a] hover:text-[#18130a]",
						lifted
							? "pointer-events-auto opacity-100"
							: "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100",
					)}
				>
					<ArrowUpRight size={13} strokeWidth={2.3} aria-hidden="true" />
				</Link>
				<button
					type="button"
					onClick={() => onRemove(film.id)}
					aria-label={`Remover ${film.title} da minha lista`}
					title="Descolar ingresso"
					className={cn(
						"absolute -right-3 -top-4 z-30 grid size-7 cursor-pointer place-items-center rounded-full border border-[#8f3a2b]/35 bg-[#fbf4e4] text-[#8f3a2b] shadow-[0_4px_10px_rgba(40,24,8,.35)] transition-[opacity,background-color,color,transform] duration-200 hover:scale-110 hover:bg-[#9c3323] hover:text-[#fbf4e4]",
						lifted
							? "pointer-events-auto opacity-100"
							: "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100",
					)}
				>
					<X size={12} strokeWidth={2.5} aria-hidden="true" />
				</button>
			</div>
		</motion.li>
	);
}

export function WatchlistJournal({
	films,
	onRemove,
}: {
	films: SavedFilm[];
	onRemove: (movieId: number) => void;
}) {
	const reduce = useReducedMotion();
	const [liftedId, setLiftedId] = useState<number | null>(null);
	const [page, setPage] = useState(0);
	const [direction, setDirection] = useState(0);
	const paperRef = useRef<HTMLDivElement>(null);
	const mountedRef = useRef(false);

	const pageCount = Math.max(1, Math.ceil(films.length / PAGE_SIZE));
	const currentPage = Math.min(page, pageCount - 1);
	const firstIndex = currentPage * PAGE_SIZE;
	const pageFilms = films.slice(firstIndex, firstIndex + PAGE_SIZE);

	useEffect(() => {
		if (page > pageCount - 1) {
			setDirection(-1);
			setPage(pageCount - 1);
		}
	}, [page, pageCount]);

	// Once the page has turned (and the sheet settled to its new height), bring
	// the top of the new page into view so a page change starts at its first ticket.
	// biome-ignore lint/correctness/useExhaustiveDependencies: currentPage is the trigger
	useEffect(() => {
		if (!mountedRef.current) {
			mountedRef.current = true;
			return;
		}
		const paper = paperRef.current;
		if (!paper) return;
		const reveal = () => {
			const top = paper.getBoundingClientRect().top;
			if (top < 76) {
				window.scrollTo({
					top: Math.max(0, window.scrollY + top - 88),
					behavior: reduce ? "auto" : "smooth",
				});
			}
		};
		if (reduce) {
			reveal();
			return;
		}
		const timer = window.setTimeout(reveal, 480);
		return () => window.clearTimeout(timer);
	}, [currentPage, reduce]);

	useEffect(() => {
		if (liftedId === null) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setLiftedId(null);
		};
		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as HTMLElement | null;
			if (!target?.closest(".journal-ticket")) setLiftedId(null);
		};
		window.addEventListener("keydown", onKeyDown);
		document.addEventListener("pointerdown", onPointerDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			document.removeEventListener("pointerdown", onPointerDown);
		};
	}, [liftedId]);

	function goToPage(next: number) {
		const target = Math.max(0, Math.min(pageCount - 1, next));
		if (target === currentPage) return;
		setDirection(target > currentPage ? 1 : -1);
		setPage(target);
		setLiftedId(null);
	}

	function handleRemove(movieId: number) {
		setLiftedId((current) => (current === movieId ? null : current));
		const remaining = films.filter((film) => film.id !== movieId).length;
		const remainingPages = Math.max(1, Math.ceil(remaining / PAGE_SIZE));
		if (currentPage > remainingPages - 1) {
			setDirection(-1);
			setPage(remainingPages - 1);
		}
		onRemove(movieId);
	}

	const pageVariants = reduce
		? {
				enter: { opacity: 0 },
				center: { opacity: 1, transition: { duration: 0 } },
				exit: { opacity: 0, transition: { duration: 0 } },
			}
		: {
				enter: (dir: number) => ({
					opacity: 0,
					zIndex: 30,
					rotateY: dir >= 0 ? 22 : -22,
					x: dir >= 0 ? 44 : -44,
				}),
				center: {
					opacity: 1,
					zIndex: 25,
					rotateY: 0,
					x: 0,
					transition: { duration: 0.44, ease: EASE },
				},
				exit: (dir: number) => ({
					opacity: 0,
					zIndex: 40,
					rotateY: dir >= 0 ? -104 : 104,
					x: dir >= 0 ? -18 : 18,
					transition: { duration: 0.46, ease: PAGE_TURN_EASE },
				}),
			};

	return (
		<div className="relative mx-auto max-w-[1120px]">
			<PaperUnderlays />
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-2 right-8 z-20 h-12 w-3.5 bg-gradient-to-b from-[#8f2d20] to-[#b53a2a] shadow-[0_6px_12px_rgba(0,0,0,.35)] sm:right-14"
				style={{
					clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)",
				}}
			/>
			<div
				ref={paperRef}
				className="journal-paper relative overflow-hidden rounded-[10px] px-5 pb-10 pt-8 sm:px-8 sm:pb-12 sm:pt-10 md:px-11 md:pb-14 md:pt-12"
			>
				<div className="relative z-10 mb-7 flex items-center justify-between gap-3 border-b border-dashed border-[#b59b76]/70 pb-3 font-mono text-[7px] uppercase tracking-[.2em] text-[#7d6544] sm:mb-9 sm:pb-4 sm:text-[7.5px]">
					<span className="inline-flex items-center gap-1.5">
						<Ticket size={11} aria-hidden="true" />
						Diário de sessões
					</span>
					<span aria-live="polite">
						{pageCount > 1
							? `Página ${String(currentPage + 1).padStart(2, "0")} de ${String(pageCount).padStart(2, "0")}`
							: "Sessões guardadas"}
					</span>
				</div>

				<div
					className="journal-pages relative z-10 grid [perspective:2200px]"
					data-dir={direction}
				>
					<AnimatePresence initial={false} custom={direction} mode="sync">
						<motion.div
							key={currentPage}
							data-journal-page={currentPage}
							custom={direction}
							variants={pageVariants}
							initial="enter"
							animate="center"
							exit="exit"
							className="relative min-w-0 [grid-area:1/1] [transform-style:preserve-3d] [backface-visibility:hidden] will-change-transform"
						>
							<ul className="grid grid-cols-1 gap-x-10 gap-y-8 sm:gap-y-9 lg:grid-cols-2 lg:gap-x-14 lg:gap-y-10">
								<AnimatePresence>
									{pageFilms.map((film, index) => (
										<JournalTicket
											key={film.id}
											film={film}
											index={firstIndex + index}
											reduce={reduce}
											lifted={liftedId === film.id}
											onLift={setLiftedId}
											onRemove={handleRemove}
										/>
									))}
								</AnimatePresence>
							</ul>
							<motion.span
								aria-hidden="true"
								className="pointer-events-none absolute inset-0 z-20 rounded-[8px]"
								style={{
									background:
										direction >= 0
											? "linear-gradient(to left, rgba(58,36,12,.42), rgba(58,36,12,0) 58%)"
											: "linear-gradient(to right, rgba(58,36,12,.42), rgba(58,36,12,0) 58%)",
								}}
								initial={{ opacity: 0 }}
								animate={{ opacity: 0 }}
								exit={{
									opacity: reduce ? 0 : 0.7,
									transition: { duration: reduce ? 0 : 0.16 },
								}}
								transition={{ duration: reduce ? 0 : 0.28 }}
							/>
						</motion.div>
					</AnimatePresence>
				</div>

				{pageCount > 1 ? (
					<nav
						aria-label="Páginas do caderno"
						className="relative z-10 mt-9 flex items-center justify-between gap-2 border-t border-dashed border-[#b59b76]/70 pt-5 font-mono text-[8px] uppercase tracking-[.18em] text-[#45321e] sm:mt-11 sm:gap-3 sm:pt-6"
					>
						<button
							type="button"
							onClick={() => goToPage(currentPage - 1)}
							disabled={currentPage === 0}
							aria-label="Página anterior"
							className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[#7f613a]/35 bg-[#fbf4e4]/55 px-2.5 py-1.5 transition-colors duration-200 hover:border-[#9c3323] hover:bg-[#9c3323] hover:text-[#fbf4e4] disabled:pointer-events-none disabled:opacity-35 sm:px-3"
						>
							<ChevronLeft size={12} aria-hidden="true" />
							Anterior
						</button>
						<div className="flex flex-wrap items-center justify-center gap-0.5 sm:gap-1">
							{Array.from({ length: pageCount }, (_, i) => i + 1).map(
								(pageNumber) => {
									const active = pageNumber - 1 === currentPage;
									return (
										<button
											key={pageNumber}
											type="button"
											onClick={() => goToPage(pageNumber - 1)}
											aria-label={`Ir para a página ${pageNumber}`}
											aria-current={active ? "page" : undefined}
											className={cn(
												"grid size-5 cursor-pointer place-items-center rounded-full border font-mono text-[7.5px] transition-colors duration-200 sm:size-6 sm:text-[8px]",
												active
													? "border-[#9c3323] bg-[#9c3323] text-[#fbf4e4] shadow-[0_2px_6px_rgba(70,40,20,.3)]"
													: "border-[#7f613a]/30 text-[#7d6544] hover:border-[#7f613a]/60 hover:bg-[#e5d3b3]/60 hover:text-[#3a2917]",
											)}
										>
											{pageNumber}
										</button>
									);
								},
							)}
						</div>
						<button
							type="button"
							onClick={() => goToPage(currentPage + 1)}
							disabled={currentPage >= pageCount - 1}
							aria-label="Próxima página"
							className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[#7f613a]/35 bg-[#fbf4e4]/55 px-2.5 py-1.5 transition-colors duration-200 hover:border-[#9c3323] hover:bg-[#9c3323] hover:text-[#fbf4e4] disabled:pointer-events-none disabled:opacity-35 sm:px-3"
						>
							Próxima
							<ChevronRight size={12} aria-hidden="true" />
						</button>
					</nav>
				) : null}
			</div>
		</div>
	);
}

export function WatchlistJournalEmpty() {
	const reduce = useReducedMotion();

	return (
		<div className="relative mx-auto max-w-[780px]">
			<PaperUnderlays />
			<div className="journal-paper relative overflow-hidden rounded-[10px] px-6 py-10 text-center sm:px-12 sm:py-14">
				<Tape className="-top-2 left-1/2 w-24 -translate-x-1/2 rotate-2" />
				<div className="relative z-10 mx-auto flex max-w-md flex-col items-center">
					<motion.div
						initial={reduce ? false : { opacity: 0, y: 16, rotate: -8 }}
						animate={{ opacity: 1, y: 0, rotate: -2 }}
						transition={
							reduce
								? { duration: 0 }
								: {
										type: "spring",
										stiffness: 200,
										damping: 18,
										delay: 0.1,
									}
						}
						className="relative"
					>
						<Tape className="-top-3 left-1/2 w-16 -translate-x-1/2 -rotate-3" />
						<div className="rounded-[6px] border-2 border-dashed border-[#b08e61]/70 bg-[#f9f1e1]/65 px-8 py-5 text-[#8d3a2a] shadow-[0_12px_24px_-16px_rgba(60,35,12,.5)]">
							<Ticket
								size={30}
								strokeWidth={1.4}
								className="mx-auto"
								aria-hidden="true"
							/>
							<p className="mt-2 font-display text-[17px] font-bold uppercase tracking-[.18em]">
								Admit one
							</p>
							<p className="mt-1 font-mono text-[7px] uppercase tracking-[.22em] text-[#7d6544]">
								Seu próximo ingresso
							</p>
						</div>
					</motion.div>
					<h2 className="mt-7 font-hand text-[34px] leading-[.95] text-[#3a2917] sm:text-[42px]">
						Nenhum ingresso colado ainda.
					</h2>
					<p className="mt-3 font-editorial text-[11px] leading-relaxed text-[#52402b] sm:text-xs">
						Abra qualquer filme e toque em “Minha lista” para colar o primeiro
						ingresso neste caderno.
					</p>
					<div className="mt-6 flex flex-wrap justify-center gap-2">
						<Button asChild size="sm" className="min-h-9 px-4 text-[9px]">
							<Link to="/">Explorar filmes</Link>
						</Button>
						<Button
							asChild
							variant="outline"
							size="sm"
							className="min-h-9 border-[#7f613a]/45 bg-transparent px-4 text-[9px] text-[#45321e] hover:border-[#9c3323] hover:bg-[#9c3323] hover:text-[#fbf4e4]"
						>
							<Link to="/search" search={{}}>
								Buscar um filme
							</Link>
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}

export function WatchlistJournalLoading() {
	return (
		<div className="relative mx-auto max-w-[1120px]">
			<PaperUnderlays />
			<div className="journal-paper relative overflow-hidden rounded-[10px] px-5 pb-10 pt-8 opacity-80 sm:px-8 sm:pb-12 sm:pt-10 md:px-11 md:pb-14 md:pt-12">
				<div className="mb-7 flex items-center justify-between border-b border-dashed border-[#b59b76]/70 pb-3 sm:mb-9 sm:pb-4">
					<Skeleton className="h-2 w-28 rounded-none bg-[#7f613a]/15" />
					<Skeleton className="h-2 w-24 rounded-none bg-[#7f613a]/10" />
				</div>
				<div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:gap-y-9 lg:grid-cols-2 lg:gap-x-14 lg:gap-y-10">
					{["a", "b", "c", "d"].map((key, index) => (
						<div
							key={key}
							className="relative h-[92px] sm:h-[124px]"
							style={{ transform: `rotate(${TILTS[index] ?? 0}deg)` }}
						>
							<Skeleton className="size-full rounded-[10px] bg-[#7f613a]/15" />
							<Skeleton className="absolute -top-2 left-1/2 h-4 w-20 -translate-x-1/2 rounded-none bg-[#bca377]/40" />
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
