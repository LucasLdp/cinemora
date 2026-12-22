import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowLeft,
	ArrowRight,
	ArrowUpRight,
	Film,
	Play,
	Star,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type CSSProperties, lazy, Suspense, useEffect, useState } from "react";
import { MovieSearchForm } from "#/components/molecules/movie-search-form";
import { PopcornBucketArt } from "#/components/molecules/popcorn-bucket-art";
import { FilmShelf } from "#/components/organisms/film-shelf";
import { AppShell } from "#/components/templates/app-shell";
import { Button } from "#/components/ui/button";
import { getMovieGenreName } from "#/config/genres";
import {
	type GenreStyle,
	resolveGenreStyle,
} from "#/features/movies/genre-styles";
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

const TICKET_BARCODE = [
	{ id: "bar-1", height: 22 },
	{ id: "bar-2", height: 32 },
	{ id: "bar-3", height: 26 },
	{ id: "bar-4", height: 36 },
	{ id: "bar-5", height: 20 },
	{ id: "bar-6", height: 34 },
	{ id: "bar-7", height: 24 },
	{ id: "bar-8", height: 30 },
];

/** Genre pattern printed inside each film's ticker ticket. */
function genreTicketPattern(style: GenreStyle): CSSProperties {
	const color = style.patternColor;
	switch (style.pattern) {
		case "dots":
			return {
				backgroundImage: `radial-gradient(${color} 1.2px, transparent 1.5px)`,
				backgroundSize: "9px 9px",
			};
		case "stripes":
			return {
				backgroundImage: `repeating-linear-gradient(135deg, ${color} 0 2px, transparent 2px 12px)`,
			};
		case "grid":
			return {
				backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
				backgroundSize: "16px 16px",
			};
		case "splatter":
			return {
				backgroundImage: `radial-gradient(circle at 20% 28%, ${color} 0 5px, transparent 6px), radial-gradient(circle at 74% 70%, ${color} 0 7px, transparent 8px), radial-gradient(circle at 42% 84%, ${color} 0 3px, transparent 4px)`,
				backgroundSize: "64px 64px",
			};
		case "drips":
			return {
				backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 2px, transparent 2px 15px)`,
				maskImage:
					"linear-gradient(180deg, transparent 8%, #000 46%, #000 76%, transparent 100%)",
				WebkitMaskImage:
					"linear-gradient(180deg, transparent 8%, #000 46%, #000 76%, transparent 100%)",
			};
		default:
			return {};
	}
}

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
	const lead = heroFilms[activeIndex] ?? films[0];
	const backdrop = getTmdbImageUrl(lead?.backdrop_path, "original");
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
				<AnimatePresence mode="wait">
					{backdrop && (
						<motion.div
							key={lead?.id}
							aria-hidden="true"
							className="absolute inset-0 bg-cover bg-[position:62%_center] sm:bg-[position:center_35%]"
							style={{
								backgroundImage: `linear-gradient(90deg, rgba(8,8,10,.9) 0%, rgba(8,8,10,.72) 38%, rgba(8,8,10,.28) 100%), linear-gradient(0deg, #08080a 0%, transparent 50%), url("${backdrop}")`,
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
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/35 via-transparent to-ink" />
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
								<h1 className="max-w-[950px] font-display text-[clamp(3rem,12vw,4.8rem)] font-semibold leading-[.86] tracking-[-.045em] sm:text-[clamp(5rem,9vw,8.6rem)]">
									{lead.title}
								</h1>
								<p className="my-4 max-w-xl font-editorial text-xl italic leading-tight text-gold-bright sm:my-5 sm:text-3xl">
									{leadExtras?.details?.tagline ||
										"Uma história para descobrir"}
								</p>
								<div className="flex flex-wrap items-center gap-2 font-mono text-[8px] text-ivory-muted sm:gap-4 sm:text-[9px]">
									<span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gold">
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
								<p className="my-3 max-w-xl text-[10px] leading-7 text-ivory-muted sm:my-5 sm:text-xs">
									{lead.overview ||
										"Consulte os detalhes deste filme e descubra títulos relacionados."}
								</p>
								<div className="mb-3 flex flex-wrap items-center gap-2">
									<Link
										to="/movie/$movieId"
										params={{ movieId: String(lead.id) }}
										className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-gold px-5 text-center text-[10px] font-bold text-ink hover:bg-gold-bright"
									>
										Ver detalhes <ArrowUpRight size={15} />
									</Link>
									{trailerUrl ? (
										<a
											className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/25 bg-ink/50 px-4 text-center text-[10px] text-ivory hover:border-gold"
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
							<h2 className="font-editorial text-[30px] leading-none text-ivory sm:text-[42px]">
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
									<h3 className="mt-2 font-editorial text-4xl">
										{ratedFilms[0].title}
									</h3>
									<p className="line-clamp-3 text-[10px] leading-relaxed text-ivory-muted">
										{ratedFilms[0].overview}
									</p>
									<span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gold">
										<Star size={14} fill="currentColor" />{" "}
										{ratedFilms[0].vote_average?.toFixed(1)}
									</span>
								</div>
							</Link>
							<div className="grid gap-2">
								{ratedFilms.slice(1, 4).map((film, index) => {
									const posterImage = getTmdbImageUrl(film.poster_path, "w154");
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
				className="relative overflow-hidden border-y border-gold/25 bg-[#09090b] py-6 sm:py-8"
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
								return (
									<div
										key={`${copy}-${film.id}`}
										className="relative mr-4 flex h-24 w-[300px] shrink-0 items-center overflow-hidden rounded-xl border px-3 sm:mr-6 sm:h-[120px] sm:w-[430px] sm:px-4"
										style={{
											borderColor: `${style.accent}66`,
											background: `linear-gradient(120deg, ${style.paper} 0%, #17131b 55%, #09090b 100%)`,
											boxShadow: `inset 0 0 34px ${style.emissive}2e, 0 12px 30px rgba(0,0,0,.38)`,
										}}
									>
										{backdrop && (
											<img
												src={backdrop}
												alt=""
												loading="lazy"
												className="pointer-events-none absolute inset-0 size-full object-cover"
											/>
										)}
										<span
											className="pointer-events-none absolute inset-0"
											style={{
												background: `linear-gradient(90deg, rgba(8,8,10,.94) 0%, rgba(8,8,10,.82) 46%, rgba(8,8,10,.48) 74%, rgba(8,8,10,.72) 100%), linear-gradient(115deg, ${style.paper}40 0%, transparent 55%)`,
											}}
										/>
										<span
											className="pointer-events-none absolute inset-0 opacity-30 mix-blend-screen"
											style={genreTicketPattern(style)}
										/>
										<span className="absolute -left-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-[#09090b]" />
										<span className="absolute -right-2 top-1/2 size-4 -translate-y-1/2 rounded-full bg-[#09090b]" />
										<span className="relative z-10 flex min-w-0 flex-1 flex-col justify-center gap-1 pr-2">
											<span
												className="flex items-center gap-1.5 font-mono text-[7px] uppercase tracking-[.2em] sm:text-[8px]"
												style={{ color: style.accent }}
											>
												<Film size={10} strokeWidth={2.2} />{" "}
												{primaryGenre ?? "Cinema"}
												{film.release_date
													? ` · ${film.release_date.slice(0, 4)}`
													: ""}
											</span>
											<strong
												className="line-clamp-2 break-words font-display text-[14px] font-semibold uppercase leading-[1.02] tracking-[-.01em] text-ivory sm:text-[19px]"
												style={{ textShadow: "0 2px 10px rgba(0,0,0,.55)" }}
											>
												{film.title}
											</strong>
											<span className="flex items-center gap-2 text-[8px] font-medium text-ivory/80 sm:text-[9px]">
												<span
													className="inline-flex items-center gap-1"
													style={{ color: style.accent }}
												>
													<Star size={10} fill="currentColor" />{" "}
													{film.vote_average?.toFixed(1) ?? "—"}
												</span>
												<span className="text-ivory/45">·</span>
												<span className="uppercase tracking-[.14em] text-ivory/55">
													{genreNames[1] ?? "Ticket"}
												</span>
											</span>
										</span>
										<span className="relative z-10 hidden h-full shrink-0 flex-col items-center justify-between border-l border-dashed border-white/20 pl-3 sm:flex">
											<span className="flex h-11 items-center gap-[2px] opacity-75">
												{TICKET_BARCODE.map((bar) => (
													<span
														key={bar.id}
														className="block w-[1.5px] rounded-full bg-ivory/70"
														style={{ height: bar.height }}
													/>
												))}
											</span>
											<span className="font-mono text-[6px] uppercase tracking-[.2em] text-ivory/50">
												Cinemora
											</span>
										</span>
									</div>
								);
							})}
						</div>
					))}
				</div>
			</div>
			<section
				className="mx-auto grid w-[calc(100%-2rem)] gap-6 py-12 sm:w-[calc(100%-3rem)] sm:grid-cols-[.8fr_.52fr_1.2fr] sm:items-center sm:gap-8 sm:py-20 xl:w-[min(1312px,calc(100%-7rem))]"
				id="generos"
			>
				<div className="max-w-md">
					<h2 className="font-editorial text-[42px] leading-[.9] sm:text-[58px]">
						Que história
						<br />
						você quer viver <em>hoje?</em>
					</h2>
					<p className="mt-3 max-w-sm text-[10px] leading-relaxed text-ivory-muted">
						Do épico ao intimista, do suspense ao riso solto. Encontre o próximo
						filme pelo clima que você quer sentir hoje.
					</p>
					<Link
						className="mt-3 inline-flex items-center gap-1 text-[9px] text-gold no-underline"
						to="/search"
						search={{}}
					>
						Ver catálogo completo <ArrowUpRight size={14} />
					</Link>
				</div>
				<div className="grid grid-cols-[108px_minmax(0,1fr)] items-center gap-3 sm:contents">
					<motion.div
						className="h-48 sm:h-64"
						initial={
							reduceMotion ? false : { opacity: 0, scale: 0.94, rotate: -4 }
						}
						animate={{ opacity: 1, scale: 1, rotate: 0 }}
						transition={{
							duration: reduceMotion ? 0.15 : 0.45,
							ease: [0.22, 1, 0.36, 1],
						}}
					>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 rounded-full opacity-80 blur-2xl transition-[background] duration-500"
							style={{
								background: `radial-gradient(circle at 50% 60%, ${activeGenreStyle.accent}33, transparent 62%)`,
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
					<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
									whileHover={reduceMotion ? undefined : { y: -3 }}
									whileTap={reduceMotion ? undefined : { scale: 0.98 }}
									className="group relative flex min-h-[64px] flex-col justify-end overflow-hidden rounded-lg border bg-ink-raised p-3 text-left text-ivory transition-colors sm:min-h-20"
									style={{
										borderColor: selected ? color : "rgba(255,255,255,.1)",
										boxShadow: selected
											? `inset 0 0 26px ${color}26`
											: undefined,
									}}
								>
									<span
										aria-hidden="true"
										className="absolute inset-x-0 bottom-0 h-[2px] origin-left transition-transform duration-300"
										style={{
											backgroundColor: color,
											transform: `scaleX(${selected ? 1 : 0.18})`,
											opacity: selected ? 1 : 0.45,
										}}
									/>
									<span
										aria-hidden="true"
										className="mb-2 block size-2 rounded-full"
										style={{
											backgroundColor: genreStyle.paper,
											boxShadow: `0 0 10px ${color}80`,
										}}
									/>
									<span className="text-[10px] font-medium transition-colors group-hover:text-gold sm:text-xs">
										{genre.name}
									</span>
									<ArrowUpRight
										className="absolute right-2 top-2 text-projection group-hover:text-gold"
										size={13}
									/>
								</motion.button>
							);
						})}
					</div>
				</div>
				<Link
					className="col-span-full mt-2 inline-flex min-h-10 items-center justify-center gap-2 justify-self-end rounded-full border px-4 text-center text-[10px] text-ivory no-underline transition"
					style={{
						borderColor: `${activeGenreStyle.accent}59`,
						boxShadow: `inset 0 0 20px ${activeGenreStyle.accent}1f`,
					}}
					to="/search"
					search={{
						q: "",
						genre: activeGenre?.id,
						label: activeGenre?.name,
					}}
				>
					Ver filmes de {activeGenre?.name ?? "todos os gêneros"}
					<ArrowUpRight size={14} />
				</Link>
			</section>
			<section className="relative mx-auto flex min-h-72 w-[calc(100%-2rem)] items-start justify-between overflow-hidden border-y border-white/10 py-10 sm:w-[calc(100%-3rem)] sm:items-center xl:w-[min(1312px,calc(100%-7rem))]">
				<div>
					<h2 className="font-editorial text-[42px] leading-[.9] sm:text-[64px]">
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
