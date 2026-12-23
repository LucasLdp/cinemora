import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Clapperboard, Search, Ticket } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";

export function SiteHeader() {
	const navigate = useNavigate();
	const location = useLocation();
	const activeQuery =
		location.pathname === "/search"
			? (new URLSearchParams(location.searchStr).get("q") ?? "")
			: "";
	const [query, setQuery] = useState(activeQuery);

	useEffect(() => {
		setQuery(activeQuery);
	}, [activeQuery]);

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const next = query.trim();
		void navigate({
			to: "/search",
			search: next ? { q: next } : {},
		});
	}

	return (
		<header className="absolute inset-x-0 top-0 z-20 h-[58px] border-b border-white/5 bg-black/80 backdrop-blur-md sm:h-[72px] sm:bg-gradient-to-b sm:from-black/80 sm:to-transparent">
			<div className="mx-auto flex h-full w-[calc(100%-2rem)] items-center gap-6 sm:w-[calc(100%-3rem)] xl:w-[min(1312px,calc(100%-7rem))]">
				<Link
					to="/"
					className="inline-flex shrink-0 items-center gap-2 text-[10px] font-bold tracking-[.22em] text-ivory no-underline"
					aria-label="Cinemora — início"
				>
					<span className="grid size-5 place-items-center rounded-full border border-gold text-gold">
						<Clapperboard size={15} strokeWidth={1.8} />
					</span>
					<span>CINEMORA</span>
				</Link>
				<nav
					className="ml-auto hidden items-center gap-7 text-[11px] text-ivory-muted sm:flex"
					aria-label="Navegação principal"
				>
					<Link
						to="/"
						className="no-underline transition-colors hover:text-gold"
					>
						Início
					</Link>
					<Link
						to="/"
						hash="generos"
						className="no-underline transition-colors hover:text-gold"
					>
						Explorar
					</Link>
					<Link
						to="/"
						hash="populares"
						className="no-underline transition-colors hover:text-gold"
					>
						Em cartaz
					</Link>
					<Link
						to="/minha-lista"
						className="no-underline transition-colors hover:text-gold"
					>
						Minha lista
					</Link>
				</nav>
				<div className="ml-auto flex items-center gap-2 sm:ml-0">
					<Button
						asChild
						variant="outline"
						size="icon"
						className="border-white/15 sm:hidden"
					>
						<Link to="/minha-lista" aria-label="Minha lista">
							<Ticket size={16} aria-hidden="true" />
						</Link>
					</Button>
					<search className="flex items-center" data-search-origin="header">
						<Button
							asChild
							variant="outline"
							size="icon"
							className="border-white/15 sm:hidden"
						>
							<Link to="/search" search={{}} aria-label="Abrir busca">
								<Search size={16} aria-hidden="true" />
							</Link>
						</Button>
						<form
							onSubmit={submit}
							className="relative hidden w-[215px] items-center sm:flex"
						>
							<Search
								className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-projection"
								aria-hidden="true"
							/>
							<label className="sr-only" htmlFor="site-search">
								Buscar filmes
							</label>
							<Input
								id="site-search"
								name="q"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="Buscar filmes, pessoas..."
								autoComplete="off"
								enterKeyHint="search"
								className="h-[34px] border-white/10 bg-white/5 pl-9 pr-3 text-[9px]"
							/>
						</form>
					</search>
				</div>
			</div>
		</header>
	);
}
