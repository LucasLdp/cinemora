import { useSuspenseQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	type ErrorComponentProps,
	Link,
	useSearch,
} from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { type Film, FilmTicket } from "#/components/molecules/film-ticket";
import { MovieSearchForm } from "#/components/molecules/movie-search-form";
import { AppShell } from "#/components/templates/app-shell";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { getMovieGenreName, SEARCH_GENRE_CHIPS } from "#/config/genres";
import { resolveGenreStyle } from "#/features/movies/genre-styles";
import {
	ensureSearchResults,
	searchResultsQueryOptions,
} from "#/features/search/queries/search-results";

type MovieResult = {
	id?: number;
	title?: string;
	name?: string;
	poster_path?: string | null;
	backdrop_path?: string | null;
	release_date?: string;
	vote_average?: number;
	overview?: string;
	genre_ids?: number[];
};

function toFilms(results: MovieResult[] | undefined): Film[] {
	return (results ?? [])
		.filter((film) => film.id != null)
		.map((film) => ({ ...film, id: film.id as number }));
}

export const Route = createFileRoute("/search")({
	validateSearch: (search: Record<string, unknown>) => {
		// TanStack Router parses numeric-looking params (genre=28) as numbers.
		// Keep genre as a number so router links serialize as ?genre=28 instead
		// of a JSON-quoted string.
		const rawGenre = search.genre;
		const parsedGenre =
			rawGenre == null || rawGenre === "" ? undefined : Number(rawGenre);
		const genre =
			parsedGenre != null && Number.isFinite(parsedGenre)
				? parsedGenre
				: undefined;
		const rawQuery = typeof search.q === "string" ? search.q.trim() : "";
		const rawLabel =
			typeof search.label === "string" ? search.label.trim() : "";
		const label = rawLabel || getMovieGenreName(genre);
		return {
			...(rawQuery ? { q: rawQuery } : {}),
			...(genre != null ? { genre } : {}),
			...(label ? { label } : {}),
		};
	},
	loaderDeps: ({ search }) => ({
		q: search.q ?? "",
		genre: search.genre == null ? undefined : String(search.genre),
	}),
	loader: ({ context, deps }) => ensureSearchResults(context.queryClient, deps),
	pendingComponent: SearchPending,
	errorComponent: SearchError,
	component: SearchRoute,
});

function SearchRoute() {
	const { q = "", genre, label } = useSearch({ from: "/search" });

	return (
		<AppShell>
			<section className="mx-auto min-h-[75vh] w-[calc(100%-2rem)] pb-16 pt-24 sm:w-[calc(100%-3rem)] sm:pt-32 xl:w-[min(1312px,calc(100%-7rem))]">
				<p className="font-mono text-[9px] uppercase tracking-[.17em] text-gold">
					Catálogo Cinemora
				</p>
				<h1 className="mt-2 max-w-4xl font-display text-[clamp(3.5rem,8vw,6rem)] font-semibold leading-[.88] tracking-[-.05em]">
					Encontre seu próximo filme.
				</h1>
				<MovieSearchForm query={q} className="mt-6 max-w-2xl" />
				<GenreChips
					activeGenre={genre == null ? undefined : String(genre)}
					activeLabel={label}
				/>
				<div className="mt-9">
					<Suspense fallback={<ResultsSkeleton />}>
						{genre != null ? (
							<GenreResults genre={String(genre)} label={label} />
						) : q ? (
							<QueryResults query={q} />
						) : (
							<PopularResults />
						)}
					</Suspense>
				</div>
			</section>
		</AppShell>
	);
}

function GenreChips({
	activeGenre,
	activeLabel,
}: {
	activeGenre?: string;
	activeLabel?: string;
}) {
	const activeOption =
		activeGenre && activeLabel
			? { id: Number(activeGenre), name: activeLabel }
			: undefined;
	const chips =
		activeOption &&
		!SEARCH_GENRE_CHIPS.some((genre) => String(genre.id) === activeGenre)
			? [activeOption, ...SEARCH_GENRE_CHIPS]
			: SEARCH_GENRE_CHIPS;

	return (
		<fieldset className="m-0 mt-4 flex min-w-0 flex-wrap items-center gap-1.5 border-0 p-0">
			<legend className="sr-only">Filtrar por gênero</legend>
			<Badge asChild variant={activeGenre ? "outline" : "default"}>
				<Link to="/search" search={{}} className="no-underline">
					Todos
				</Link>
			</Badge>
			{chips.map((genre) => {
				const id = String(genre.id);
				const active = activeGenre === id;
				const accent = resolveGenreStyle(genre.name).accent;
				return (
					<Badge
						key={id}
						asChild
						variant="outline"
						className={active ? "border-transparent text-ink" : undefined}
						style={
							active
								? { backgroundColor: accent, borderColor: accent }
								: undefined
						}
					>
						<Link
							to="/search"
							search={{ genre: genre.id, label: genre.name }}
							className="no-underline"
							aria-current={active ? "page" : undefined}
						>
							{genre.name}
						</Link>
					</Badge>
				);
			})}
		</fieldset>
	);
}

type ResultsViewProps = {
	title: string;
	accent?: string;
	description?: string;
	films: Film[];
	empty: string;
};

function ResultsView({
	title,
	accent,
	description,
	films,
	empty,
}: ResultsViewProps) {
	return (
		<div>
			<div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-white/10 pb-4">
				<div className="min-w-0">
					<h2 className="flex items-center gap-2.5 font-editorial text-3xl font-semibold leading-none tracking-[-.03em] sm:text-4xl">
						{accent && (
							<span
								aria-hidden="true"
								className="size-2.5 shrink-0 rounded-full"
								style={{
									backgroundColor: accent,
									boxShadow: `0 0 12px ${accent}`,
								}}
							/>
						)}
						<span>{title}</span>
					</h2>
					{description && (
						<p className="mt-2 max-w-xl text-[10px] leading-relaxed text-projection">
							{description}
						</p>
					)}
				</div>
				<span className="font-mono text-[9px] uppercase tracking-[.14em] text-projection">
					{films.length === 0
						? "Nenhum resultado"
						: `${films.length} ${films.length === 1 ? "filme" : "filmes"}`}
				</span>
			</div>
			{films.length === 0 ? (
				<div className="flex flex-col items-start gap-3 rounded-xl border border-white/10 bg-ink-raised/60 p-5">
					<p className="text-[11px] leading-relaxed text-ivory-muted">
						{empty}
					</p>
					<Button asChild variant="outline" size="sm">
						<Link to="/search" search={{}}>
							Ver em alta no catálogo <ArrowRight size={13} />
						</Link>
					</Button>
				</div>
			) : (
				<div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
					{films.map((film, index) => (
						<FilmTicket key={film.id} film={film} index={index} />
					))}
				</div>
			)}
		</div>
	);
}

function GenreResults({ genre, label }: { genre: string; label?: string }) {
	const { data } = useSuspenseQuery(searchResultsQueryOptions({ genre }));
	const name = label ?? getMovieGenreName(genre) ?? "gênero selecionado";
	const films = toFilms(data?.results);
	return (
		<ResultsView
			title={`Filmes de ${name}`}
			accent={resolveGenreStyle(name).accent}
			films={films}
			empty={`Ainda não há filmes em destaque para ${name} na TMDB. Experimente outro gênero ou faça uma busca por título.`}
		/>
	);
}

function QueryResults({ query }: { query: string }) {
	const { data } = useSuspenseQuery(searchResultsQueryOptions({ q: query }));
	const films = toFilms(data?.results);
	return (
		<ResultsView
			title={`Resultados para “${query}”`}
			films={films}
			empty={`Nenhum filme encontrado para “${query}”. Tente outro título ou explore por gênero.`}
		/>
	);
}

function PopularResults() {
	const { data } = useSuspenseQuery(searchResultsQueryOptions());
	const films = toFilms(data?.results);
	return (
		<ResultsView
			title="Em alta no catálogo"
			description="Digite um título acima ou escolha um gênero para começar."
			films={films}
			empty="Não conseguimos carregar os filmes em alta agora. Tente novamente em instantes."
		/>
	);
}

const SKELETON_CARDS = Array.from(
	{ length: 12 },
	(_, index) => `result-skeleton-${index + 1}`,
);
const SKELETON_CHIPS = Array.from(
	{ length: 6 },
	(_, index) => `chip-skeleton-${index + 1}`,
);

function ResultsSkeleton() {
	return (
		<div>
			<div className="mb-5 flex items-end justify-between border-b border-white/10 pb-4">
				<Skeleton className="h-9 w-56" />
				<Skeleton className="h-3 w-20" />
			</div>
			<div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
				{SKELETON_CARDS.map((key) => (
					<div className="space-y-2" key={key}>
						<Skeleton className="aspect-[2/2.9] w-full rounded-lg" />
						<Skeleton className="h-3 w-4/5" />
						<Skeleton className="h-2.5 w-1/3" />
					</div>
				))}
			</div>
		</div>
	);
}

function SearchPending() {
	return (
		<AppShell>
			<section className="mx-auto min-h-[75vh] w-[calc(100%-2rem)] pb-16 pt-24 sm:w-[calc(100%-3rem)] sm:pt-32 xl:w-[min(1312px,calc(100%-7rem))]">
				<Skeleton className="h-3 w-28" />
				<Skeleton className="mt-4 h-16 w-full max-w-3xl rounded-xl sm:h-24" />
				<div className="mt-6 flex max-w-2xl items-center gap-2">
					<Skeleton className="h-12 flex-1 rounded-full" />
					<Skeleton className="h-12 w-20 rounded-full" />
				</div>
				<div className="mt-4 flex flex-wrap gap-1.5">
					{SKELETON_CHIPS.map((key) => (
						<Skeleton className="h-7 w-20 rounded-full" key={key} />
					))}
				</div>
				<div className="mt-9">
					<ResultsSkeleton />
				</div>
			</section>
		</AppShell>
	);
}

function SearchError({ reset }: ErrorComponentProps) {
	return (
		<AppShell>
			<section className="mx-auto flex min-h-[70vh] w-[calc(100%-2rem)] flex-col items-start justify-center gap-3 sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]">
				<p className="font-mono text-[9px] uppercase tracking-[.17em] text-gold">
					Catálogo Cinemora
				</p>
				<h1 className="max-w-2xl font-display text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[.9] tracking-[-.04em]">
					A busca não respondeu.
				</h1>
				<p className="max-w-md text-[11px] leading-relaxed text-ivory-muted">
					Não conseguimos falar com o catálogo agora. Tente novamente em alguns
					instantes.
				</p>
				<Button className="mt-2" onClick={() => reset()}>
					Tentar novamente
				</Button>
			</section>
		</AppShell>
	);
}
