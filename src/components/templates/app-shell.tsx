import { Link } from "@tanstack/react-router";
import { Clapperboard } from "lucide-react";
import type { ReactNode } from "react";
import { FloatingSearch } from "#/components/organisms/floating-search";
import { SiteHeader } from "#/components/organisms/site-header";
import { FOOTER_GENRE_CHIPS } from "#/config/genres";

export function AppShell({ children }: { children: ReactNode }) {
	return (
		<>
			<SiteHeader />
			<main>{children}</main>
			<FloatingSearch />
			<footer className="border-t border-white/10 bg-[#070709] pt-8">
				<div className="mx-auto grid w-[calc(100%-2rem)] grid-cols-2 gap-5 pb-7 sm:w-[calc(100%-3rem)] sm:grid-cols-4 sm:gap-8 xl:w-[min(1312px,calc(100%-7rem))]">
					<div className="col-span-2 sm:col-span-1">
						<span className="inline-flex shrink-0 items-center gap-2 text-[10px] font-bold tracking-[.22em] text-ivory no-underline">
							<span className="grid size-5 place-items-center rounded-full border border-gold text-gold">
								<Clapperboard size={15} />
							</span>
							CINEMORA
						</span>
						<p className="mt-3 text-[8px] leading-relaxed text-projection">
							Cinema com curadoria editorial.
							<br />
							Descubra, guarde e compartilhe as histórias que ficam.
						</p>
					</div>
					<div className="flex flex-col items-start gap-2 text-[9px] text-ivory-muted [&>span]:mb-1 [&>span]:font-mono [&>span]:text-[8px] [&>span]:uppercase [&>span]:tracking-widest [&>span]:text-gold [&>a:hover]:text-gold">
						<span>Navegar</span>
						<Link to="/" className="no-underline">
							Início
						</Link>
						<Link to="/" hash="generos" className="no-underline">
							Explorar
						</Link>
						<Link to="/" hash="populares" className="no-underline">
							Em cartaz
						</Link>
					</div>
					<div className="flex flex-col items-start gap-2 text-[9px] text-ivory-muted [&>span]:mb-1 [&>span]:font-mono [&>span]:text-[8px] [&>span]:uppercase [&>span]:tracking-widest [&>span]:text-gold [&>a:hover]:text-gold">
						<span>Gêneros</span>
						{FOOTER_GENRE_CHIPS.map((genre) => (
							<Link
								key={genre.id}
								to="/search"
								search={{ genre: genre.id, label: genre.name }}
								className="no-underline"
							>
								{genre.name}
							</Link>
						))}
					</div>
					<div className="flex flex-col items-start gap-2 text-[9px] text-ivory-muted [&>span]:mb-1 [&>span]:font-mono [&>span]:text-[8px] [&>span]:uppercase [&>span]:tracking-widest [&>span]:text-gold [&>a:hover]:text-gold">
						<span>Cinemora</span>
						<Link to="/" hash="aclamados" className="no-underline">
							Sobre nós
						</Link>
						<Link to="/" hash="populares" className="no-underline">
							Curadoria
						</Link>
						<Link to="/" hash="generos" className="no-underline">
							Central de ajuda
						</Link>
					</div>
				</div>
				<div className="mx-auto flex min-h-20 w-[calc(100%-2rem)] items-center justify-between gap-4 border-t border-white/10 sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]">
					<span className="font-editorial text-5xl font-semibold tracking-[-.04em] sm:text-7xl">
						CINEMORA
					</span>
					<span className="max-w-36 text-right font-mono text-[6px] uppercase leading-relaxed tracking-wider text-projection">
						© 2026 Cinemora · Dados e imagens fornecidos por TMDB.
					</span>
				</div>
			</footer>
		</>
	);
}
