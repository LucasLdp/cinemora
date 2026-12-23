import { Link } from "@tanstack/react-router";
import { Clapperboard, Search, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { MovieSearchForm } from "#/components/molecules/movie-search-form";
import { Button } from "#/components/ui/button";
import { SEARCH_GENRE_CHIPS } from "#/config/genres";

type OriginOffset = { x: number; y: number; scale: number };

const INITIAL_ORIGIN: OriginOffset = { x: 0, y: -140, scale: 0.85 };

/**
 * A scroll-triggered search dock anchored bottom-left. Once the page's search
 * field leaves the viewport, the dock literally departs from that field's
 * place and settles into the corner. It opens a responsive search surface —
 * a bottom sheet on phones, a centered palette on larger screens.
 */
export function FloatingSearch() {
	const reduceMotion = useReducedMotion();
	const [visible, setVisible] = useState(false);
	const [open, setOpen] = useState(false);
	const [origin, setOrigin] = useState<OriginOffset>(INITIAL_ORIGIN);
	const inputRef = useRef<HTMLInputElement>(null);
	const dockRef = useRef<HTMLDivElement>(null);
	const visibleRef = useRef(false);

	useEffect(() => {
		let frame = 0;

		const update = () => {
			frame = 0;
			const dock = dockRef.current;
			if (!dock) return;

			const anchor =
				document.querySelector<HTMLElement>('[data-search-origin="hero"]') ??
				document.querySelector<HTMLElement>('[data-search-origin="header"]');
			const anchorRect = anchor?.getBoundingClientRect();
			const dockRect = dock.getBoundingClientRect();
			const source = anchorRect ?? {
				left: window.innerWidth / 2 - 100,
				top: 14,
				width: 200,
				height: 42,
				bottom: 56,
			};
			const nextVisible = source.bottom <= 12;

			if (nextVisible === visibleRef.current) return;

			const sourceX = source.left + source.width / 2;
			const sourceY = source.top + source.height / 2;
			const dockX = dockRect.left + dockRect.width / 2;
			const dockY = dockRect.top + dockRect.height / 2;
			const maxX = window.innerWidth * 0.72;
			const maxY = window.innerHeight * 0.72;

			setOrigin({
				x: Math.max(-maxX, Math.min(maxX, sourceX - dockX)),
				y: Math.max(-maxY, Math.min(maxY, sourceY - dockY)),
				scale: Math.max(
					0.55,
					Math.min(0.92, source.width / Math.max(dockRect.width, 1)),
				),
			});
			visibleRef.current = nextVisible;
			setVisible(nextVisible);
		};

		const schedule = () => {
			if (frame) return;
			frame = window.requestAnimationFrame(update);
		};

		update();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		return () => {
			if (frame) window.cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
		};
	}, []);

	const hiddenVariant = reduceMotion
		? { opacity: 0 }
		: {
				opacity: 0,
				x: origin.x,
				y: origin.y,
				scale: origin.scale,
				rotate: -8,
			};
	const visibleVariant = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 };

	return (
		<>
			<div
				ref={dockRef}
				className="pointer-events-none fixed bottom-4 left-4 z-40 sm:bottom-7 sm:left-7"
			>
				<motion.div
					initial={false}
					animate={visible ? visibleVariant : hiddenVariant}
					transition={
						reduceMotion
							? { duration: 0.15 }
							: { type: "spring", stiffness: 180, damping: 23, mass: 0.9 }
					}
					aria-hidden={!visible}
					className={visible ? "pointer-events-auto" : "pointer-events-none"}
				>
					<motion.button
						type="button"
						onClick={() => setOpen(true)}
						aria-label="Abrir pesquisa de filmes"
						aria-haspopup="dialog"
						tabIndex={visible ? 0 : -1}
						whileHover={reduceMotion || !visible ? undefined : { scale: 1.035 }}
						whileTap={reduceMotion || !visible ? undefined : { scale: 0.96 }}
						className="group flex h-12 items-center gap-2 rounded-full border border-pastel/30 bg-[#0c0c0f]/95 pl-1.5 pr-3 text-pastel shadow-[0_18px_50px_-12px_rgba(0,0,0,.88),0_0_34px_-10px_rgba(246,227,164,.28)] backdrop-blur-xl transition-colors hover:border-pastel/60 sm:h-14 sm:gap-2.5 sm:pr-4"
					>
						<span className="grid size-9 place-items-center rounded-full bg-pastel text-ink shadow-[0_0_22px_rgba(246,227,164,.35)] sm:size-10">
							<Clapperboard size={17} strokeWidth={1.9} aria-hidden="true" />
						</span>
						<span className="hidden flex-col items-start gap-1 leading-none sm:flex">
							<span className="font-mono text-[6px] uppercase tracking-[.18em] text-pastel/65">
								Cinemora
							</span>
							<span className="font-display text-[11px] font-semibold tracking-[-.01em] text-ivory">
								Buscar filmes
							</span>
						</span>
						<span className="grid size-7 place-items-center rounded-full border border-pastel/20 bg-pastel/10 text-pastel transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105 sm:size-8">
							<Search size={13} aria-hidden="true" />
						</span>
					</motion.button>
				</motion.div>
			</div>

			<Dialog.Root open={open} onOpenChange={setOpen}>
				<AnimatePresence>
					{open && (
						<Dialog.Portal forceMount>
							<Dialog.Overlay asChild forceMount>
								<motion.div
									className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{ duration: reduceMotion ? 0.1 : 0.22 }}
								/>
							</Dialog.Overlay>
							<Dialog.Content
								asChild
								forceMount
								onOpenAutoFocus={(event) => {
									event.preventDefault();
									requestAnimationFrame(() => inputRef.current?.focus());
								}}
							>
								<motion.div
									className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full rounded-t-[28px] border border-pastel/15 bg-[#0d0d10] p-4 pb-6 shadow-[0_-24px_90px_-24px_rgba(0,0,0,.95)] outline-none sm:inset-y-0 sm:my-auto sm:h-fit sm:w-[min(680px,calc(100%-3rem))] sm:rounded-[26px] sm:p-7"
									initial={
										reduceMotion
											? { opacity: 0 }
											: { opacity: 0, y: 64, scale: 0.97 }
									}
									animate={{ opacity: 1, y: 0, scale: 1 }}
									exit={
										reduceMotion
											? { opacity: 0 }
											: { opacity: 0, y: 34, scale: 0.98 }
									}
									transition={
										reduceMotion
											? { duration: 0.12 }
											: { type: "spring", stiffness: 280, damping: 27 }
									}
								>
									<span
										aria-hidden="true"
										className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-pastel/45 to-transparent"
									/>
									<div className="mb-4 flex items-start justify-between gap-4 sm:mb-5">
										<div className="min-w-0">
											<span className="font-mono text-[7px] uppercase tracking-[.2em] text-pastel/70">
												Busca Cinemora
											</span>
											<Dialog.Title className="mt-1 font-editorial text-[25px] font-semibold leading-[1.02] tracking-[-.03em] text-ivory sm:text-[32px]">
												Encontre seu próximo filme
											</Dialog.Title>
											<Dialog.Description className="mt-1.5 text-[10px] leading-relaxed text-projection sm:text-[11px]">
												Busque por título, palavra-chave ou explore um gênero.
											</Dialog.Description>
										</div>
										<Dialog.Close asChild>
											<Button
												variant="outline"
												size="icon"
												className="size-9 shrink-0 border-white/10 bg-white/[.03] text-ivory hover:border-pastel/45 hover:text-pastel"
												aria-label="Fechar busca"
											>
												<X size={16} aria-hidden="true" />
											</Button>
										</Dialog.Close>
									</div>

									<MovieSearchForm
										autoFocus
										inputRef={inputRef}
										onSubmitted={() => setOpen(false)}
									/>

									<div className="mt-4 flex flex-wrap items-center gap-1.5">
										<span className="mr-1 font-mono text-[7px] uppercase tracking-[.16em] text-projection">
											Explorar
										</span>
										{SEARCH_GENRE_CHIPS.map((genre) => (
											<Link
												key={genre.id}
												to="/search"
												search={{ genre: genre.id, label: genre.name }}
												onClick={() => setOpen(false)}
												className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1 text-[9px] text-ivory-muted no-underline transition-colors hover:border-pastel/45 hover:text-pastel"
											>
												{genre.name}
											</Link>
										))}
									</div>

									<div className="mt-4 hidden items-center gap-2 font-mono text-[7px] uppercase tracking-[.16em] text-projection sm:flex">
										<span className="rounded-md border border-white/10 bg-white/[.03] px-1.5 py-0.5 text-ivory-muted">
											Enter
										</span>
										buscar
										<span className="ml-2 rounded-md border border-white/10 bg-white/[.03] px-1.5 py-0.5 text-ivory-muted">
											Esc
										</span>
										fechar
									</div>
								</motion.div>
							</Dialog.Content>
						</Dialog.Portal>
					)}
				</AnimatePresence>
			</Dialog.Root>
		</>
	);
}
