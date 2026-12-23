import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import {
	ArrowLeft,
	ArrowRight,
	ArrowUpRight,
	ChevronDown,
	Clock3,
	Play,
	Star,
} from "lucide-react";
import { useState } from "react";
import { FilmPoster } from "#/components/atoms/film-poster";
import { Rating } from "#/components/atoms/rating";
import type { Film } from "#/components/molecules/film-ticket";
import { FilmShelf } from "#/components/organisms/film-shelf";
import { AppShell } from "#/components/templates/app-shell";
import { Button } from "#/components/ui/button";
import { useMovieDiscovery } from "#/features/movies/hooks/use-movie-discovery";
import { useWatchlist } from "#/features/movies/hooks/use-watchlist";
import { getTmdbImageUrl } from "#/lib/tmdb-image";

export const Route = createFileRoute("/movie/$movieId")({
	component: MovieRoute,
});

function MovieRoute() {
	const { movieId } = useParams({ from: "/movie/$movieId" });
	const { details, credits, recommendations, reviews, similar, videos } =
		useMovieDiscovery(Number(movieId));
	const watchlist = useWatchlist(Number(movieId));
	const [showAllCast, setShowAllCast] = useState(false);
	const film = details.data;
	const cast = credits.data?.cast?.filter((person) => person.id != null) ?? [];
	const director = credits.data?.crew?.find(
		(person) => person.job === "Director",
	);
	const trailer = videos.data?.results?.find(
		(video) =>
			video.site === "YouTube" &&
			(video.type === "Trailer" || video.type === "Teaser"),
	);
	const youtubeUrl = trailer?.key
		? `https://www.youtube.com/watch?v=${trailer.key}`
		: undefined;
	const backdrop = getTmdbImageUrl(film?.backdrop_path, "original");
	const recommendationsData = recommendations.data as
		| { results?: Film[] }
		| undefined;
	const similarData = similar.data as { results?: Film[] } | undefined;
	const reviewData = reviews.data as
		| {
				results?: Array<{
					id?: string;
					author?: string;
					content?: string;
					url?: string;
					author_details?: { rating?: number };
				}>;
		  }
		| undefined;
	const related = (recommendationsData?.results ?? [])
		.filter((item) => item.id != null)
		.map((item) => ({ ...item, id: item.id as number }));
	const similarFilms = (similarData?.results ?? [])
		.filter((item) => item.id != null)
		.map((item) => ({ ...item, id: item.id as number }));

	if (details.isPending) {
		return (
			<AppShell>
				<div className="mx-auto w-[calc(100%-2rem)] py-5 text-sm text-projection sm:w-[calc(100%-3rem)]">
					Abrindo os detalhes do filme…
				</div>
			</AppShell>
		);
	}
	if (details.isError || !film) {
		return (
			<AppShell>
				<section className="mx-auto flex min-h-[70vh] w-[calc(100%-2rem)] flex-col items-start justify-center sm:w-[calc(100%-3rem)]">
					<p className="font-mono text-[8px] uppercase tracking-[.16em] text-projection">
						Sessão indisponível
					</p>
					<h1>Não encontramos este filme.</h1>
					<p>
						O título pode estar indisponível na TMDB ou o endereço pode estar
						incorreto.
					</p>
					<Link to="/">Voltar para a página inicial</Link>
				</section>
			</AppShell>
		);
	}

	return (
		<AppShell>
			<article className="relative min-h-0 overflow-hidden bg-ink-raised after:pointer-events-none after:absolute after:inset-0 after:bg-ink/25 sm:min-h-[790px]">
				<div
					className="absolute inset-0 bg-cover bg-[position:65%_top] sm:bg-[position:center_35%]"
					style={
						backdrop
							? {
									backgroundImage: `linear-gradient(90deg, rgba(8,8,10,.95) 0%, rgba(8,8,10,.66) 45%, rgba(8,8,10,.1) 100%), linear-gradient(0deg, #08080a 0%, transparent 45%), url("${backdrop}")`,
								}
							: undefined
					}
				/>
				<div className="relative z-10 mx-auto w-[calc(100%-2rem)] pb-7 pt-20 sm:w-[calc(100%-3rem)] sm:pb-12 sm:pt-28 xl:w-[min(1312px,calc(100%-7rem))]">
					<Link
						to="/"
						className="inline-flex items-center gap-2 font-mono text-[8px] text-ivory-muted no-underline"
					>
						<ArrowLeft size={13} /> Início <span className="text-gold">/</span>{" "}
						Em cartaz <span className="text-gold">/</span> {film.title}
					</Link>
					<div className="mt-12 grid grid-cols-[88px_minmax(0,1fr)] items-start gap-3 sm:mt-16 sm:grid-cols-[270px_minmax(0,1fr)] sm:gap-10">
						<div className="aspect-[2/2.95] w-[88px] overflow-hidden rounded-lg border border-white/15 shadow-2xl sm:w-[270px]">
							<FilmPoster
								path={film.poster_path}
								title={film.title ?? "Filme"}
								size="hero"
							/>
						</div>
						<div className="min-w-0 max-w-3xl">
							<p className="mb-3 font-mono text-[8px] uppercase tracking-[.18em] text-gold">
								{film.genres
									?.slice(0, 2)
									.map((genre) => genre.name)
									.join(" · ") || "Filme"}
							</p>
							<h1 className="font-display text-[clamp(2.2rem,7vw,6.75rem)] font-semibold leading-[.86] tracking-[-.055em]">
								{film.title}
							</h1>
							{film.tagline && (
								<p className="my-3 text-[9px] font-bold uppercase tracking-[.16em] text-gold-bright">
									{film.tagline}
								</p>
							)}
							<div className="my-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[8px] text-ivory-muted">
								<Rating value={film.vote_average} />
								<span className="text-gold/70">/</span>
								<span>{film.release_date?.slice(0, 4) || "—"}</span>
								<span className="text-gold/70">/</span>
								{film.runtime && (
									<span className="inline-flex items-center gap-1">
										<Clock3 size={13} /> {Math.floor(film.runtime / 60)}h{" "}
										{film.runtime % 60}min
									</span>
								)}
								<span className="text-gold/70">/</span>
								<span>{film.origin_country?.[0] || "—"}</span>
							</div>
							<div className="my-2 flex flex-wrap gap-1.5">
								{film.genres?.map((genre) => (
									<Link
										key={genre.id}
										className="inline-flex no-underline"
										to="/search"
										search={{
											q: "",
											genre: genre.id,
											label: genre.name,
										}}
									>
										<span className="rounded-full border border-white/15 bg-ink/60 px-2.5 py-1 text-[8px] text-ivory-muted hover:border-gold hover:text-gold">
											{genre.name}
										</span>
									</Link>
								))}
							</div>
							<p className="col-span-full my-3 text-[9px] leading-7 text-ivory-muted sm:max-w-2xl sm:text-xs">
								{film.overview ||
									"A TMDB não disponibilizou uma sinopse para este filme."}
							</p>
							<div className="flex flex-wrap gap-2">
								{youtubeUrl ? (
									<a
										className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold px-4 text-[10px] font-bold text-ink hover:bg-gold-bright"
										href={youtubeUrl}
										target="_blank"
										rel="noreferrer"
									>
										<Play size={13} fill="currentColor" /> Assistir ao trailer
									</a>
								) : (
									<span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 px-4 text-[10px] text-projection">
										<Play size={13} fill="currentColor" /> Trailer indisponível
									</span>
								)}
								<Button
									variant="outline"
									className="min-h-10 border-white/25 px-4 text-[10px] font-normal text-ivory hover:border-gold hover:text-gold"
									type="button"
									onClick={watchlist.toggle}
									aria-pressed={watchlist.saved}
								>
									{watchlist.saved ? "Na minha lista" : "Minha lista"}{" "}
									<ArrowUpRight size={14} />
								</Button>
							</div>
						</div>
					</div>
					<div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-ink/70 p-4 sm:mt-12 sm:grid-cols-4 sm:gap-5">
						{[
							["Direção", director?.name],
							[
								"Roteiro",
								credits.data?.crew?.find(
									(person) => person.department === "Writing",
								)?.name,
							],
							[
								"Fotografia",
								credits.data?.crew?.find(
									(person) => person.job === "Director of Photography",
								)?.name,
							],
							[
								"Música",
								credits.data?.crew?.find(
									(person) => person.department === "Sound",
								)?.name,
							],
							["Lançamento", film.release_date],
							["Duração", film.runtime ? `${film.runtime} min` : undefined],
							["Avaliação TMDB", film.vote_average?.toFixed(1)],
						]
							.filter((item) => item[1])
							.map(([label, value]) => (
								<div className="grid min-w-0 gap-1" key={label}>
									<span className="font-mono text-[7px] uppercase tracking-widest text-gold">
										{label}
									</span>
									<strong className="truncate text-[9px] font-medium text-ivory">
										{value}
									</strong>
								</div>
							))}
					</div>
				</div>
			</article>
			{youtubeUrl && (
				<section className="mx-auto w-[calc(100%-2rem)] py-8 sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]">
					<div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
						<div>
							<h2 className="font-editorial text-[30px] font-semibold leading-none tracking-[-.03em] sm:text-[42px]">
								Mergulhe antes da sessão
							</h2>
						</div>
					</div>
					<a
						className="group relative flex min-h-48 items-end overflow-hidden rounded-xl border border-white/10 p-3 text-ivory no-underline sm:min-h-72 sm:p-5"
						href={youtubeUrl}
						target="_blank"
						rel="noreferrer"
					>
						{backdrop && (
							<img
								className="absolute inset-0 size-full object-cover"
								src={backdrop}
								alt=""
								loading="lazy"
							/>
						)}
						<span className="absolute left-1/2 top-1/2 z-10 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-ink transition group-hover:scale-110">
							<Play fill="currentColor" size={19} />
						</span>
						<span className="relative z-10 grid gap-1">
							<strong>{film.title} | Trailer oficial</strong>
							<small>TRAILER OFICIAL · YOUTUBE</small>
						</span>
						<span className="relative z-10 ml-auto inline-flex items-center gap-1 text-[8px] text-gold">
							Abrir no YouTube <ArrowUpRight size={14} />
						</span>
					</a>
				</section>
			)}
			{cast.length > 0 && (
				<section
					className="mx-auto w-[calc(100%-2rem)] py-5 sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]"
					id="elenco"
				>
					<div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
						<div>
							<h2 className="flex items-center gap-2.5 font-editorial text-[30px] font-semibold leading-none tracking-[-.03em] sm:text-[42px]">
								<Star
									className="size-6 shrink-0 text-gold sm:size-8"
									fill="currentColor"
									aria-hidden="true"
								/>
								Elenco em destaque
							</h2>
						</div>
						{cast.length > 8 && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => setShowAllCast((value) => !value)}
								aria-expanded={showAllCast}
								aria-controls="elenco-grid"
								className="shrink-0 text-gold hover:text-pastel"
							>
								{showAllCast
									? "Mostrar menos"
									: `Ver elenco completo (${cast.length})`}
								<ChevronDown
									size={14}
									aria-hidden="true"
									className={`transition-transform duration-300 ${showAllCast ? "rotate-180" : ""}`}
								/>
							</Button>
						)}
					</div>
					<div
						className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6"
						id="elenco-grid"
					>
						{(showAllCast ? cast : cast.slice(0, 8)).map((person) => {
							const profileImage = getTmdbImageUrl(person.profile_path, "w185");
							return (
								<article className="grid min-w-0 gap-1.5" key={person.id}>
									{profileImage ? (
										<img
											className="aspect-[1/1.12] w-full rounded-lg border border-white/10 object-cover"
											src={profileImage}
											alt={
												person.name
													? `Foto de ${person.name}`
													: "Integrante do elenco"
											}
											loading="lazy"
										/>
									) : (
										<div className="grid aspect-[1/1.12] place-items-center rounded-lg bg-surface font-editorial text-4xl font-semibold text-gold">
											{person.name?.slice(0, 1) || "?"}
										</div>
									)}
									<strong className="truncate text-[9px]">{person.name}</strong>
									<span className="truncate text-[8px] text-projection">
										{person.character}
									</span>
								</article>
							);
						})}
					</div>
				</section>
			)}
			<FilmShelf
				title={`Depois de ${film.title}`}
				films={related.slice(0, 10)}
				action="Ver mais"
			/>
			<FilmShelf
				title="Se o filme deixou marcas…"
				films={similarFilms.slice(0, 8)}
				action="Explorar gênero"
			/>
			<section className="mx-auto w-[calc(100%-2rem)] py-10 sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]">
				<div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
					<div>
						<h2 className="font-editorial text-[30px] font-semibold leading-none tracking-[-.03em] sm:text-[42px]">
							Críticas da comunidade
						</h2>
					</div>
					<span className="shrink-0 font-mono text-[8px] text-projection">
						{reviewData?.results?.length ?? 0} críticas
					</span>
				</div>
				{reviews.isPending ? (
					<p className="block py-5 text-sm text-projection">
						Carregando críticas…
					</p>
				) : reviewData?.results?.length ? (
					<div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
						{reviewData.results.slice(0, 4).map((review) => (
							<article
								className="min-w-0 rounded-xl border border-white/10 bg-surface-soft p-3 sm:p-5"
								key={review.id}
							>
								<div className="flex items-center justify-between gap-3">
									<div>
										<h3 className="mb-1 text-[10px] font-semibold">
											{review.author || "Pessoa da comunidade TMDB"}
										</h3>
										<span className="text-[8px] text-projection">
											Crítica publicada na TMDB
										</span>
									</div>
									{typeof review.author_details?.rating === "number" && (
										<span className="inline-flex items-center gap-1 text-xs text-gold">
											<Star size={12} fill="currentColor" />{" "}
											{review.author_details.rating}/10
										</span>
									)}
								</div>
								<p className="my-3 line-clamp-6 text-[9px] leading-relaxed text-ivory-muted">
									{review.content?.slice(0, 760)}
									{review.content && review.content.length > 760 ? "…" : ""}
								</p>
								{review.url && (
									<a
										className="inline-flex items-center gap-1 text-[8px] text-gold"
										href={review.url}
										target="_blank"
										rel="noreferrer"
									>
										Ler crítica completa <ArrowUpRight size={13} />
									</a>
								)}
							</article>
						))}
					</div>
				) : (
					<p className="block py-5 text-sm text-projection">
						Ainda não há críticas disponíveis para este filme na TMDB.
					</p>
				)}
			</section>
			{film.backdrop_path && (
				<section
					className="flex min-h-56 items-center bg-cover bg-center"
					style={{
						backgroundImage: `linear-gradient(90deg, rgba(8,8,10,.94), rgba(8,8,10,.4)), url("${backdrop}")`,
					}}
				>
					<div className="mx-auto w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]">
						<span className="font-mono text-[8px] uppercase tracking-[.16em] text-projection">
							A próxima sessão é sua
						</span>
						<h2 className="my-3 font-editorial text-[40px] font-semibold leading-[.9] tracking-[-.03em] sm:text-5xl">
							Que história
							<br />
							vem depois?
						</h2>
						<Link
							className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold px-4 text-[10px] font-bold text-ink hover:bg-gold-bright"
							to="/search"
							search={{}}
						>
							Descobrir mais filmes <ArrowRight size={15} />
						</Link>
					</div>
				</section>
			)}
		</AppShell>
	);
}
