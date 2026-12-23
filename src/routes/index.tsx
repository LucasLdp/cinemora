import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Star } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { ticketMaskStyle } from "#/components/atoms/ticket-mask";
import { GenreBackdrop } from "#/components/molecules/genre-backdrop";
import { MovieSearchForm } from "#/components/molecules/movie-search-form";
import { PopcornBucketArt } from "#/components/molecules/popcorn-bucket-art";
import { FilmShelf } from "#/components/organisms/film-shelf";
import { AppShell } from "#/components/templates/app-shell";
import { Button } from "#/components/ui/button";
import { getMovieGenreName } from "#/config/genres";
import { resolveGenreStyle } from "#/features/movies/genre-styles";
import {
	homeFeedQueryOptions,
	useHomeFeed,
} from "#/features/movies/queries/home-feed";
import { getTmdbImageUrl } from "#/lib/tmdb-image";

const PopcornBucket = lazy(() =>
	import("#/components/molecules/popcorn-bucket").then((module) => ({
		default: module.PopcornBucket,
	})),
);

const TICKET_BARS = [
	{ id: "bar-1", width: 2 },
	{ id: "bar-2", width: 1 },
	{ id: "bar-3", width: 3 },
	{ id: "bar-4", width: 1 },
	{ id: "bar-5", width: 2 },
	{ id: "bar-6", width: 3 },
	{ id: "bar-7", width: 1 },
	{ id: "bar-8", width: 2 },
	{ id: "bar-9", width: 1 },
	{ id: "bar-10", width: 3 },
	{ id: "bar-11", width: 1 },
];

const TICKET_CREAM = "#fff3d8";

export const Route = createFileRoute("/")({
	loader: async ({ context }) => {
		// Primes the cache that hydrates into the component, so the page renders
		// resolved data on both the server and the client.
		await context.queryClient.ensureQueryData(homeFeedQueryOptions());
	},
	component: Home,
});

function Home() {
	const { data: feed } = useHomeFeed();
	const films = (feed.popular.results ?? [])
		.filter((film) => film.id != null)
		.map((film) => ({ ...film, id: film.id as number }));
	const ratedFilms = (feed.topRated.results ?? [])
		.filter((film) => film.id != null)
		.map((film) => ({ ...film, id: film.id as number }));
	const ratedLeadImage = getTmdbImageUrl(ratedFilms[0]?.backdrop_path, "w1280");
	const tickerFilms = films;
	const [activeIndex, setActiveIndex] = useState(0);
	const reduceMotion = useReducedMotion();
	const heroFilms = films.slice(0, 5);
	const heroBackdropKey = heroFilms
		.map((film) => film.backdrop_path ?? film.poster_path ?? "")
		.join("|");
	const lead = heroFilms[activeIndex] ?? films[0];
	const backdrop = getTmdbImageUrl(lead?.backdrop_path, "w1280");
	const leadExtras = feed.hero.find((entry) => entry.id === lead?.id);
	const trailer = leadExtras?.videos?.results?.find(
		(video) =>
			video.site === "YouTube" &&
			(video.type === "Trailer" || video.type === "Teaser"),
	);
	const trailerUrl = trailer?.key
		? `https://www.youtube.com/watch?v=${trailer.key}`
		: undefined;

	useEffect(() => {
		if (
			heroFilms.length < 2 ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			return;
		const timer = window.setInterval(
			() => setActiveIndex((index) => (index + 1) % heroFilms.length),
			6500,
		);
		return () => window.clearInterval(timer);
	}, [heroFilms.length]);

	// Warm the next slides so switching heroes never flashes an empty backdrop,
	// especially on mobile connections.
	useEffect(() => {
		for (const path of heroBackdropKey.split("|")) {
			const url = getTmdbImageUrl(path, "w1280");
			if (!url) continue;
			const image = new Image();
			image.src = url;
		}
	}, [heroBackdropKey]);

	const genresList = feed.genres.genres ?? [];
	const [activeGenreId, setActiveGenreId] = useState<number | null>(null);
	const activeGenre =
		genresList.find((genre) => genre.id === activeGenreId) ?? genresList[0];
	const activeGenreIndex = Math.max(
		0,
		genresList.findIndex((genre) => genre.id === activeGenre?.id),
	);
	const activeGenreStyle = resolveGenreStyle(
		activeGenre?.name,
		activeGenreIndex,
	);

	return (
		<AppShell>
			<section
				className="relative min-h-[720px] overflow-hidden bg-ink sm:min-h-[840px]"
				aria-label="Filme em destaque"
			>
				<AnimatePresence>
					{backdrop && (
						<motion.div
							key={lead?.id}
							aria-hidden="true"
							className="absolute inset-0 bg-cover bg-[position:62%_28%] [filter:saturate(1.12)_contrast(1.04)_brightness(1.06)] sm:bg-[position:center_35%] sm:[filter:none]"
							style={{
								backgroundImage: `url("${backdrop}")`,
							}}
							initial={
								reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.025 }
							}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0 }}
							transition={{
								duration: reduceMotion ? 0.15 : 0.7,
								ease: [0.22, 1, 0.36, 1],
							}}
						/>
					)}
				</AnimatePresence>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 sm:hidden"
					style={{
						backgroundImage:
							"linear-gradient(180deg, rgba(8,8,10,.55) 0%, rgba(8,8,10,.2) 12%, rgba(8,8,10,.04) 24%, rgba(8,8,10,.42) 36%, rgba(8,8,10,.8) 52%, rgba(8,8,10,.96) 72%, #08080a 100%)",
					}}
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 hidden sm:block"
					style={{
						backgroundImage:
							"linear-gradient(90deg, rgba(8,8,10,.9) 0%, rgba(8,8,10,.72) 38%, rgba(8,8,10,.28) 100%), linear-gradient(0deg, #08080a 0%, transparent 50%)",
					}}
				/>
				<div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-b from-ink/35 via-transparent to-ink sm:block" />
				<div className="relative z-10 mx-auto flex min-h-[720px] w-[calc(100%-2rem)] items-end pb-36 pt-24 sm:min-h-[840px] sm:w-[calc(100%-3rem)] sm:pb-32 xl:w-[min(1312px,calc(100%-7rem))]">
					{lead ? (
						<motion.div
							key={`copy-${lead.id}`}
							initial={
								reduceMotion
									? false
									: { opacity: 0, y: 12, filter: "blur(5px)" }
							}
							animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
							transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
							className="w-full max-w-3xl sm:w-3/4"
						>
							<div className="text-ivory">
								<h1 className="max-w-[950px] font-display text-[clamp(3.25rem,14.5vw,4.8rem)] font-semibold leading-[.86] tracking-[-.045em] [text-shadow:0_4px_30px_rgba(8,8,10,.6)] sm:text-[clamp(5rem,9vw,8.6rem)] sm:[text-shadow:none]">
									{lead.title}
								</h1>
								<p className="my-3 max-w-xl font-editorial text-lg font-medium leading-snug tracking-[-.02em] text-gold-bright [text-shadow:0_2px_16px_rgba(8,8,10,.7)] sm:my-5 sm:text-xl sm:[text-shadow:none]">
									{leadExtras?.details?.tagline ||
										"Uma história para descobrir"}
								</p>
								<div className="flex flex-wrap items-center gap-2.5 font-mono text-[9px] text-ivory-muted [text-shadow:0_1px_8px_rgba(8,8,10,.8)] sm:gap-4 sm:text-[9px] sm:[text-shadow:none]">
									<span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold sm:text-[11px]">
										<Star size={14} fill="currentColor" />{" "}
										{lead.vote_average?.toFixed(1) ?? "—"} <small>/10</small>
									</span>
									<i />
									<span>{lead.release_date?.slice(0, 4) || "—"}</span>
									<i />
									<span>
										{genresList.find(
											(genre) =>
												genre.id != null && lead.genre_ids?.includes(genre.id),
										)?.name || "Cinema"}
									</span>
								</div>
								<p className="my-3 line-clamp-2 max-w-xl text-[11px] leading-relaxed text-ivory-muted [text-shadow:0_2px_12px_rgba(8,8,10,.9)] sm:my-5 sm:line-clamp-none sm:text-xs sm:leading-7 sm:[text-shadow:none]">
									{lead.overview ||
										"Consulte os detalhes deste filme e descubra títulos relacionados."}
								</p>
								<div className="mb-3 flex flex-wrap items-center gap-2.5">
									<Link
										to="/movie/$movieId"
										params={{ movieId: String(lead.id) }}
										className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-5 text-center text-[11px] font-bold text-ink hover:bg-gold-bright sm:min-h-10 sm:text-[10px]"
									>
										Ver detalhes <ArrowUpRight size={15} />
									</Link>
									{trailerUrl ? (
										<a
											className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-ink/60 px-4 text-center text-[11px] text-ivory backdrop-blur-md hover:border-gold sm:min-h-10 sm:bg-ink/50 sm:text-[10px] sm:backdrop-blur-none"
											href={trailerUrl}
											target="_blank"
											rel="noreferrer"
										>
											<Play className="size-3.5" fill="currentColor" /> Assistir
											trailer
										</a>
									) : (
										<span className="button button--outline">
											<Play className="size-3.5" fill="currentColor" /> Trailer
											indisponível
										</span>
									)}
								</div>
							</div>
						</motion.div>
					) : (
						<div
							className="flex h-60 w-3/4 items-end text-projection"
							role="img"
							aria-label="Carregando filme em destaque"
						>
							<span>Preparando a próxima sessão…</span>
						</div>
					)}
				</div>
				{heroFilms.length > 1 && (
					<div className="absolute inset-x-0 bottom-24 z-20 mx-auto flex w-[calc(100%-2rem)] items-center justify-start gap-2 sm:bottom-10 sm:w-[calc(100%-3rem)] sm:justify-end sm:gap-4 xl:w-[min(1312px,calc(100%-7rem))]">
						<span className="hidden font-mono text-[8px] uppercase tracking-widest text-projection sm:block">
							Destaques
						</span>
						<div className="flex items-center gap-1">
							{heroFilms.map((film, index) => (
								<Button
									key={film.id}
									type="button"
									variant="ghost"
									size="icon-sm"
									className={`rounded-none border-b bg-transparent font-mono text-[8px] hover:bg-transparent ${index === activeIndex ? "border-gold text-gold hover:text-gold" : "border-transparent text-ivory/50 hover:text-ivory"}`}
									onClick={() => setActiveIndex(index)}
									aria-label={`Mostrar destaque ${index + 1}: ${film.title}`}
									aria-pressed={index === activeIndex}
								>
									{String(index + 1).padStart(2, "0")}
								</Button>
							))}
						</div>
						<div className="hidden gap-2 sm:flex">
							<Button
								type="button"
								variant="outline"
								size="icon"
								className="size-9 border-white/30 text-ivory hover:border-gold hover:text-gold"
								onClick={() =>
									setActiveIndex(
										(index) =>
											(index - 1 + heroFilms.length) % heroFilms.length,
									)
								}
								aria-label="Filme anterior"
							>
								<ArrowLeft size={17} />
							</Button>
							<Button
								type="button"
								variant="outline"
								size="icon"
								className="size-9 border-white/30 text-ivory hover:border-gold hover:text-gold"
								onClick={() =>
									setActiveIndex((index) => (index + 1) % heroFilms.length)
								}
								aria-label="Próximo filme"
							>
								<ArrowRight size={17} />
							</Button>
						</div>
					</div>
				)}
			</section>
			<section
				className="relative z-20 mx-auto -mt-20 w-[calc(100%-2rem)] rounded-xl border border-white/10 bg-ink-raised/95 p-3 shadow-2xl backdrop-blur-xl sm:-mt-16 sm:w-[min(1120px,calc(100%-4rem))] sm:p-6"
				aria-label="Buscar filmes"
				data-search-origin="hero"
			>
				<MovieSearchForm />
				<div className="mt-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-[8px] text-projection [&>a]:rounded-full [&>a]:border [&>a]:border-white/10 [&>a]:px-2 [&>a]:py-1 [&>a]:text-ivory-muted [&>a]:no-underline">
					<span>Em alta</span>
					{heroFilms.slice(0, 4).map((film) => (
						<Link
							key={film.id}
							to="/movie/$movieId"
							params={{ movieId: String(film.id) }}
						>
							{film.title}
						</Link>
					))}
				</div>
			</section>
			<div className="flex flex-col">
				<FilmShelf
					id="populares"
					title="O que todo mundo está vendo"
					films={films.slice(0, 12)}
				/>
				<section
					className="border-y border-white/5 bg-[#0b0b0d] py-11 sm:py-16"
					id="aclamados"
				>
					<div className="mx-auto w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]">
						<div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
							<div>
								<h2 className="font-editorial text-[30px] font-semibold leading-none tracking-[-.03em] text-ivory sm:text-[42px]">
									Bem avaliados na TMDB
								</h2>
							</div>
							<Link
								className="inline-flex shrink-0 items-center gap-1 text-[9px] text-ivory-muted no-underline"
								to="/search"
								search={{}}
							>
								Ver catálogo <ArrowUpRight size={14} />
							</Link>
						</div>
						{ratedFilms[0] && (
							<div className="grid gap-2 sm:grid-cols-[1.55fr_1fr] sm:gap-5">
								<Link
									to="/movie/$movieId"
									params={{ movieId: String(ratedFilms[0].id) }}
									className="group relative flex min-h-60 items-end overflow-hidden rounded-xl border border-white/10 bg-surface p-4 text-ivory no-underline sm:min-h-72"
								>
									{ratedLeadImage && (
										<img
											className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.02]"
											src={ratedLeadImage}
											alt=""
											loading="lazy"
										/>
									)}
									<div className="relative z-10 max-w-md">
										<span className="font-mono text-[8px] uppercase tracking-widest text-gold">
											Nota TMDB · {ratedFilms[0].release_date?.slice(0, 4)}
										</span>
										<h3 className="mt-2 font-editorial text-4xl font-semibold tracking-[-.03em]">
											{ratedFilms[0].title}
										</h3>
										<p className="line-clamp-3 text-[10px] leading-relaxed text-ivory-muted">
											{ratedFilms[0].overview}
										</p>
										<span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold sm:text-[11px]">
											<Star size={14} fill="currentColor" />{" "}
											{ratedFilms[0].vote_average?.toFixed(1)}
										</span>
									</div>
								</Link>
								<div className="grid gap-2">
									{ratedFilms.slice(1, 4).map((film, index) => {
										const posterImage = getTmdbImageUrl(
											film.poster_path,
											"w154",
										);
										return (
											<Link
												key={film.id}
												to="/movie/$movieId"
												params={{ movieId: String(film.id) }}
												className="flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-surface-soft p-2 text-ivory no-underline"
											>
												<span className="font-mono text-[8px] text-gold">
													{String(index + 1).padStart(2, "0")}
												</span>
												{posterImage && (
													<img
														className="h-14 w-11 rounded object-cover"
														src={posterImage}
														alt=""
														loading="lazy"
													/>
												)}
												<span className="min-w-0 flex-1">
													<strong className="block truncate text-[9px]">
														{film.title}
													</strong>
													<small className="mt-1 block line-clamp-2 text-[7px] leading-relaxed text-projection">
														{film.release_date?.slice(0, 4)} ·{" "}
														{film.overview?.slice(0, 58)}
													</small>
												</span>
												<span className="inline-flex items-center gap-1 text-[8px] text-gold">
													<Star size={11} fill="currentColor" />{" "}
													{film.vote_average?.toFixed(1)}
												</span>
											</Link>
										);
									})}
								</div>
							</div>
						)}
					</div>
				</section>
				<div
					className="relative order-first overflow-hidden border-y border-gold/25 bg-[#09090b] py-6 sm:order-none sm:py-8"
					aria-hidden="true"
				>
					<div
						className="pointer-events-none absolute inset-0 opacity-45"
						style={{
							backgroundImage: 'url("/cinema-ticket.svg")',
							backgroundSize: "auto 100%",
							backgroundRepeat: "repeat-x",
							backgroundPosition: "center",
						}}
					/>
					<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(9,9,11,.45)_0%,rgba(9,9,11,.84)_78%,rgba(9,9,11,.96)_100%)]" />
					<div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090b]/80 via-transparent to-[#09090b]/80" />
					<div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
					<div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
					<div
						className="pointer-events-none absolute inset-x-0 top-2 h-1.5 opacity-40"
						style={{
							backgroundImage:
								"radial-gradient(circle, rgba(244,240,232,.8) 1.1px, transparent 1.3px)",
							backgroundSize: "18px 100%",
						}}
					/>
					<div
						className="pointer-events-none absolute inset-x-0 bottom-2 h-1.5 opacity-40"
						style={{
							backgroundImage:
								"radial-gradient(circle, rgba(244,240,232,.8) 1.1px, transparent 1.3px)",
							backgroundSize: "18px 100%",
						}}
					/>
					<div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-[#09090b] to-transparent sm:w-24" />
					<div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-[#09090b] to-transparent sm:w-24" />
					<div className="flex w-max animate-[marquee_80s_linear_infinite] items-stretch hover:[animation-play-state:paused] motion-reduce:animate-none">
						{[0, 1].map((copy) => (
							<div key={copy} className="flex shrink-0 items-stretch">
								{tickerFilms.map((film, index) => {
									const genreNames = (film.genre_ids ?? [])
										.map((id) => getMovieGenreName(id))
										.filter((name): name is string => Boolean(name));
									const primaryGenre = genreNames[0];
									const style = resolveGenreStyle(primaryGenre, index);
									const backdrop = getTmdbImageUrl(
										film.backdrop_path ?? film.poster_path,
										"w780",
									);
									const year = film.release_date?.slice(0, 4);
									const score = film.vote_average?.toFixed(1);
									return (
										<div
											key={`${copy}-${film.id}`}
											className="relative mr-3 h-[92px] w-[330px] shrink-0 sm:mr-5 sm:h-[124px] sm:w-[448px]"
											style={{
												filter: "drop-shadow(0 12px 18px rgba(0,0,0,.42))",
											}}
										>
											<div
												className="relative flex size-full overflow-hidden"
												style={{
													...ticketMaskStyle,
													background:
														"linear-gradient(105deg, #e04427 0%, #d2361e 52%, #b42815 100%)",
												}}
											>
												{backdrop && (
													<img
														src={backdrop}
														alt=""
														loading={copy === 0 && index < 2 ? "eager" : "lazy"}
														className="pointer-events-none absolute inset-0 size-full object-cover [filter:saturate(1.08)_brightness(1.06)] sm:[filter:none]"
													/>
												)}
												<span
													className="pointer-events-none absolute inset-0 sm:hidden"
													style={{
														background: `linear-gradient(90deg, rgba(180,36,20,.86) 0%, rgba(140,26,14,.68) 34%, rgba(48,12,8,.34) 58%, rgba(16,8,6,.16) 74%, rgba(10,6,5,.48) 100%), radial-gradient(circle at 8% 0%, ${style.accent}38, transparent 44%)`,
													}}
												/>
												<span
													className="pointer-events-none absolute inset-0 hidden sm:block"
													style={{
														background: `linear-gradient(90deg, rgba(206,44,25,.94) 0%, rgba(202,41,23,.9) 50%, rgba(170,33,17,.72) 74%, rgba(20,8,6,.42) 100%), radial-gradient(circle at 8% 0%, ${style.accent}33, transparent 42%)`,
													}}
												/>
												<span
													className="pointer-events-none absolute inset-0"
													style={{
														background:
															"radial-gradient(ellipse at top left, rgba(255,231,192,.16), transparent 48%)",
													}}
												/>
												<span className="pointer-events-none absolute inset-[5px] rounded-[9px] border border-[#ffe7c0]/75 sm:inset-[7px]" />
												<div className="relative z-10 flex min-w-0 flex-1 items-center gap-2 py-2 pl-4 pr-5 sm:gap-3 sm:pl-7 sm:pr-7">
													<div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 sm:gap-1">
														<span className="flex items-center gap-1.5 font-mono text-[6.5px] font-semibold uppercase tracking-[.18em] text-[#ffe7c0] [text-shadow:0_1px_4px_rgba(24,6,3,.85)] sm:text-[8px] sm:[text-shadow:none]">
															<span
																aria-hidden="true"
																className="size-1.5 shrink-0 rounded-full"
																style={{
																	backgroundColor: style.accent,
																}}
															/>
															{primaryGenre ?? "Cinema"}
															{year ? ` · ${year}` : ""}
														</span>
														<strong
															className="line-clamp-2 break-words font-display text-[15px] font-bold uppercase leading-[.96] tracking-[-.02em] [text-shadow:0_2px_10px_rgba(28,6,2,.7)] sm:text-[22px] sm:[text-shadow:0_2px_8px_rgba(60,12,4,.35)]"
															style={{
																color: TICKET_CREAM,
															}}
														>
															{film.title}
														</strong>
														<span className="flex items-center gap-1.5 font-mono text-[7px] font-medium uppercase tracking-[.12em] text-[#ffe7c0]/90 [text-shadow:0_1px_4px_rgba(24,6,3,.85)] sm:gap-2 sm:text-[8px] sm:[text-shadow:none]">
															<span className="inline-flex items-center gap-1">
																<Star size={9} fill="currentColor" />{" "}
																{score ?? "—"}
															</span>
															<span aria-hidden="true">·</span>
															<span className="truncate">
																{genreNames[1] ?? "Sessão"}
															</span>
														</span>
													</div>
													<span className="hidden h-11 w-11 shrink-0 items-stretch justify-center gap-[2px] border border-[#ffe7c0]/60 bg-[#fff3d8] px-1.5 py-2 sm:flex">
														{TICKET_BARS.map((bar) => (
															<span
																key={bar.id}
																className="block bg-[#2a120b]"
																style={{ width: bar.width }}
															/>
														))}
													</span>
												</div>
												<div className="relative z-10 flex w-20 shrink-0 flex-col items-end justify-between py-2.5 pl-2 pr-3 sm:w-[108px] sm:py-4 sm:pl-4 sm:pr-5">
													<span className="font-mono text-[6px] uppercase tracking-[.16em] text-[#ffe7c0]/85 [text-shadow:0_1px_4px_rgba(24,6,3,.9)] sm:text-[7px] sm:[text-shadow:none]">
														Sessão
													</span>
													<strong
														className="font-display text-[15px] font-bold leading-none sm:text-[20px]"
														style={{ color: TICKET_CREAM }}
													>
														{year ?? "—"}
													</strong>
													<span className="font-display text-[6px] font-semibold uppercase tracking-[.12em] text-[#ffe7c0] [text-shadow:0_1px_4px_rgba(24,6,3,.9)] sm:text-[8px] sm:[text-shadow:none]">
														Cinemora
													</span>
												</div>
												<span className="pointer-events-none absolute inset-y-[10px] right-20 z-10 border-l border-dashed border-[#ffe7c0]/75 sm:right-[108px]" />
												<span
													className="absolute right-[63px] top-1/2 z-20 grid size-[34px] -translate-y-1/2 place-items-center rounded-full border-[2.5px] border-[#8f1c0f] bg-[#fff3d8] font-display text-[11px] font-bold leading-none shadow-[0_4px_10px_rgba(0,0,0,.3)] sm:right-[84px] sm:size-12 sm:border-[3px] sm:text-[15px]"
													style={{ color: "#1a120c" }}
												>
													{score ?? "★"}
												</span>
											</div>
										</div>
									);
								})}
							</div>
						))}
					</div>
				</div>
			</div>
			<section
				className="relative isolate overflow-hidden border-y border-white/5"
				id="generos"
			>
				<AnimatePresence initial={false}>
					<motion.div
						key={activeGenreStyle.key}
						aria-hidden="true"
						className="pointer-events-none absolute inset-0"
						initial={
							reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.06 }
						}
						animate={{ opacity: 1, scale: 1 }}
						exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
						transition={{
							duration: reduceMotion ? 0.15 : 0.7,
							ease: [0.22, 1, 0.36, 1],
						}}
					>
						<GenreBackdrop style={activeGenreStyle} />
					</motion.div>
				</AnimatePresence>

				<div className="relative z-10 mx-auto flex w-[calc(100%-2rem)] flex-col items-center pb-14 pt-10 sm:w-[calc(100%-3rem)] sm:pb-20 sm:pt-14 xl:w-[min(1312px,calc(100%-7rem))]">
					<motion.div
						className="relative mx-auto h-[330px] w-full max-w-[370px] shrink-0 sm:h-[500px] sm:max-w-[540px]"
						initial={
							reduceMotion ? false : { opacity: 0, scale: 0.92, rotate: -3 }
						}
						animate={{ opacity: 1, scale: 1, rotate: 0 }}
						transition={{
							duration: reduceMotion ? 0.15 : 0.5,
							ease: [0.22, 1, 0.36, 1],
						}}
					>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute left-1/2 top-1/2 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-85 blur-3xl transition-[background] duration-700"
							style={{
								background: `radial-gradient(circle, ${activeGenreStyle.accent}66 0%, ${activeGenreStyle.paper}2e 42%, transparent 72%)`,
							}}
						/>
						<div className="relative size-full">
							<Suspense
								fallback={
									<PopcornBucketArt category={activeGenre?.name ?? "Cinema"} />
								}
							>
								<PopcornBucket category={activeGenre?.name ?? "Cinema"} />
							</Suspense>
						</div>
					</motion.div>

					<h2 className="mt-2 max-w-4xl text-center font-editorial text-[38px] font-semibold leading-[.95] tracking-[-.035em] text-ivory [text-shadow:0_6px_34px_rgba(8,8,10,.85)] sm:mt-3 sm:text-[64px]">
						Que história você quer viver{" "}
						<span className="text-gold-bright">hoje?</span>
					</h2>

					<div className="mt-6 w-full overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-8">
						<div className="mx-auto flex w-max items-center gap-2 px-1">
							{genresList.slice(0, 8).map((genre, index) => {
								const genreStyle = resolveGenreStyle(genre.name, index);
								const color = genreStyle.accent;
								const selected = genre.id === activeGenre?.id;
								return (
									<motion.button
										key={genre.id}
										type="button"
										aria-pressed={selected}
										onClick={() => setActiveGenreId(genre.id ?? null)}
										whileHover={reduceMotion ? undefined : { y: -2 }}
										whileTap={reduceMotion ? undefined : { scale: 0.96 }}
										className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-[10px] font-medium backdrop-blur-md transition-[color,background-color,border-color,box-shadow] duration-300 sm:px-4 sm:py-2.5 sm:text-xs"
										style={{
											borderColor: selected ? color : "rgba(255,255,255,.16)",
											backgroundColor: selected
												? `${color}29`
												: "rgba(10,10,12,.56)",
											color: selected ? "#fff8e8" : "rgba(244,240,232,.82)",
											boxShadow: selected
												? `0 0 28px -6px ${color}, inset 0 0 18px ${color}24`
												: "inset 0 1px 0 rgba(255,255,255,.04)",
										}}
									>
										<span
											aria-hidden="true"
											className="size-2 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-125"
											style={{
												backgroundColor: color,
												boxShadow: `0 0 10px ${color}`,
											}}
										/>
										{genre.name}
									</motion.button>
								);
							})}
						</div>
					</div>

					<p className="mx-auto mt-4 max-w-xl text-center text-[10px] leading-relaxed text-ivory-muted [text-shadow:0_2px_14px_rgba(8,8,10,.95)] sm:mt-5 sm:text-xs">
						Do épico ao intimista, do suspense ao riso solto. Encontre o próximo
						filme pelo clima que você quer sentir hoje.
					</p>

					<div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-3">
						<Link
							to="/search"
							search={{
								q: "",
								genre: activeGenre?.id,
								label: activeGenre?.name,
							}}
							className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[10px] font-bold text-ink no-underline transition-transform duration-300 hover:scale-[1.02] sm:text-xs"
							style={{
								background: `linear-gradient(135deg, #f6e3a4 0%, ${activeGenreStyle.accent} 100%)`,
								boxShadow: `0 16px 38px -16px ${activeGenreStyle.accent}, inset 0 1px 0 rgba(255,255,255,.45)`,
							}}
						>
							Ver filmes de {activeGenre?.name ?? "todos os gêneros"}
							<ArrowUpRight size={15} />
						</Link>
						<Link
							className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-[10px] text-gold no-underline transition-colors hover:text-pastel sm:text-xs"
							to="/search"
							search={{}}
						>
							Ver catálogo completo <ArrowUpRight size={14} />
						</Link>
					</div>
				</div>
			</section>
			<section className="relative mx-auto flex min-h-72 w-[calc(100%-2rem)] items-start justify-between overflow-hidden border-y border-white/10 py-10 sm:w-[calc(100%-3rem)] sm:items-center xl:w-[min(1312px,calc(100%-7rem))]">
				<div>
					<h2 className="font-editorial text-[42px] font-semibold leading-[.9] tracking-[-.035em] sm:text-[64px]">
						Reserve seu lugar
						<br />
						na próxima sessão.
					</h2>
					<p>Explore os filmes populares e encontre uma história para hoje.</p>
					<Link
						className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-full bg-gold px-5 text-[10px] font-bold text-ink hover:bg-gold-bright"
						to="/search"
						search={{}}
					>
						Explorar filmes <ArrowUpRight size={15} />
					</Link>
				</div>
				<div
					className="absolute bottom-6 right-1 flex min-h-32 w-28 -rotate-6 flex-col justify-center rounded-xl border border-white/20 bg-surface p-3 text-ivory opacity-70 sm:static sm:min-h-44 sm:w-80 sm:p-6 sm:opacity-100"
					aria-hidden="true"
				>
					<span>CINEMORA</span>
					<strong>
						Próxima
						<br />
						sessão
					</strong>
					<i>✳</i>
				</div>
			</section>
		</AppShell>
	);
}
