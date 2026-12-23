import { useQueries } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, LayoutGrid, List, Ticket } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import {
	WatchlistCollection,
	WatchlistCollectionLoading,
	type WatchlistCollectionView,
} from "#/components/organisms/watchlist-collection";
import {
	WatchlistJournal,
	WatchlistJournalEmpty,
	WatchlistJournalLoading,
} from "#/components/organisms/watchlist-journal";
import { AppShell } from "#/components/templates/app-shell";
import {
	removeWatchlistId,
	useWatchlistIds,
} from "#/features/movies/hooks/use-watchlist";
import { toSavedFilm } from "#/features/movies/watchlist-film";
import { cn } from "#/lib/utils";
import { movieQueries } from "#/services/movies.service";

type ViewMode = "journal" | WatchlistCollectionView;

const VIEW_OPTIONS: Array<{
	id: ViewMode;
	label: string;
	icon: typeof BookOpen;
}> = [
	{ id: "journal", label: "Caderno", icon: BookOpen },
	{ id: "grid", label: "Grade", icon: LayoutGrid },
	{ id: "list", label: "Lista", icon: List },
];

export const Route = createFileRoute("/minha-lista")({
	head: () => ({
		meta: [
			{ title: "Minha lista — Cinemora" },
			{
				name: "description",
				content:
					"Seu caderno de ingressos: os filmes que você guardou no Cinemora.",
			},
		],
	}),
	component: MinhaListaRoute,
});

function MinhaListaRoute() {
	const reduce = useReducedMotion();
	const [view, setView] = useState<ViewMode>("journal");
	const { ids, ready } = useWatchlistIds();
	const orderedIds = useMemo(() => [...ids].reverse(), [ids]);
	const detailQueries = useQueries({
		queries: orderedIds.map((id) => movieQueries.details(id)),
	});

	const pendingDetails =
		orderedIds.length > 0 && detailQueries.some((query) => query.isPending);
	const loading = !ready || pendingDetails;
	const films = detailQueries.flatMap((query, index) => {
		const fallbackId = orderedIds[index];
		if (!query.data || fallbackId == null) return [];
		return [toSavedFilm(query.data, fallbackId)];
	});
	const missingCount = detailQueries.filter((query) => query.isError).length;
	const hasFilms = films.length > 0;
	const showToggle = ready && orderedIds.length > 0;
	const countLabel = loading
		? "Abrindo o caderno…"
		: `${String(orderedIds.length).padStart(2, "0")} ${
				orderedIds.length === 1 ? "ingresso colado" : "ingressos colados"
			}`;

	function handleRemove(movieId: number) {
		removeWatchlistId(movieId);
	}

	return (
		<AppShell>
			<section className="relative min-h-[80vh] overflow-hidden bg-[#0b0a09] pb-20 pt-[92px] sm:pt-[124px]">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0"
					style={{
						backgroundImage:
							"radial-gradient(1100px 520px at 50% -5%, rgba(232,180,90,.12), transparent 65%), radial-gradient(700px 420px at 10% 40%, rgba(156,51,35,.1), transparent 70%), linear-gradient(180deg, #0b0a09 0%, #0e0c0a 45%, #08080a 100%)",
					}}
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 opacity-[.05]"
					style={{
						backgroundImage:
							"radial-gradient(circle, #fff 1px, transparent 1.2px)",
						backgroundSize: "22px 22px",
					}}
				/>

				<div className="relative mx-auto w-[calc(100%-2rem)] max-w-[1180px] sm:w-[calc(100%-3rem)]">
					<header className="flex flex-col gap-6 border-b border-white/10 pb-7 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:pb-9">
						<div className="max-w-2xl">
							<p className="inline-flex items-center gap-2 font-mono text-[8px] uppercase tracking-[.22em] text-gold">
								<Ticket size={12} aria-hidden="true" />
								Arquivo pessoal
							</p>
							<h1 className="mt-3 font-editorial text-[42px] font-semibold leading-[.92] tracking-[-.04em] text-ivory sm:text-[62px]">
								Minha lista
							</h1>
							<p className="mt-3 max-w-[54ch] text-[11px] leading-relaxed text-ivory-muted sm:text-xs">
								Os filmes que você guardou, colados como ingressos no seu
								caderno de sessões.
							</p>
						</div>

						<div className="flex flex-col gap-3 sm:items-end">
							<span
								className="font-mono text-[8px] uppercase tracking-[.2em] text-projection"
								aria-live="polite"
							>
								{countLabel}
							</span>
							{showToggle ? (
								<fieldset className="m-0 grid w-full min-w-0 grid-cols-3 gap-1 rounded-full border border-white/10 bg-white/[.035] p-1 sm:inline-flex sm:w-auto">
									<legend className="sr-only">Modo de visualização</legend>
									{VIEW_OPTIONS.map(({ id, label, icon: Icon }) => {
										const active = view === id;
										return (
											<button
												key={id}
												type="button"
												onClick={() => setView(id)}
												aria-pressed={active}
												className={cn(
													"inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 font-mono text-[8px] uppercase tracking-[.14em] transition-colors sm:px-4",
													active
														? "bg-pastel text-ink shadow-[0_4px_14px_-4px_rgba(246,227,164,.5)]"
														: "text-ivory-muted hover:text-ivory",
												)}
											>
												<Icon size={13} aria-hidden="true" />
												{label}
											</button>
										);
									})}
								</fieldset>
							) : null}
						</div>
					</header>

					<div className="mt-8 sm:mt-10">
						{loading ? (
							view === "journal" ? (
								<WatchlistJournalLoading />
							) : (
								<WatchlistCollectionLoading view={view} />
							)
						) : !hasFilms ? (
							<WatchlistJournalEmpty />
						) : (
							<motion.div
								key={view}
								initial={reduce ? false : { opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={
									reduce
										? { duration: 0 }
										: { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
								}
							>
								{view === "journal" ? (
									<WatchlistJournal films={films} onRemove={handleRemove} />
								) : (
									<WatchlistCollection
										view={view}
										films={films}
										onRemove={handleRemove}
									/>
								)}
							</motion.div>
						)}

						{!loading && missingCount > 0 && hasFilms ? (
							<p className="mt-5 text-center font-mono text-[8px] uppercase tracking-[.14em] text-projection">
								{missingCount === 1
									? "1 ingresso não pôde ser carregado."
									: `${missingCount} ingressos não puderam ser carregados.`}
							</p>
						) : null}
					</div>
				</div>
			</section>
		</AppShell>
	);
}
