import { ArrowRight } from "lucide-react";
import { type Film, FilmTicket } from "#/components/molecules/film-ticket";

export function FilmShelf({
	title,
	films,
	id,
	action,
}: {
	title: string;
	films: Film[];
	id?: string;
	action?: string;
}) {
	if (!films.length) return null;
	const headingId = `${id ?? title.toLowerCase().replaceAll(" ", "-")}-heading`;
	return (
		<section
			className="mx-auto w-[calc(100%-2rem)] py-10 sm:w-[calc(100%-3rem)] sm:py-14 xl:w-[min(1312px,calc(100%-7rem))]"
			id={id}
			aria-labelledby={headingId}
		>
			<div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
				<div className="min-w-0">
					<h2
						className="font-editorial text-[30px] font-semibold leading-none tracking-[-.03em] text-ivory sm:text-[42px]"
						id={headingId}
					>
						{title}
					</h2>
				</div>
				<a
					href="/search"
					className="inline-flex shrink-0 items-center gap-1 text-[9px] text-ivory-muted no-underline hover:text-gold"
				>
					{action ?? "Ver todos os populares"} <ArrowRight size={14} />
				</a>
			</div>
			<div className="-mx-2 -mt-6 grid auto-cols-[37vw] grid-flow-col gap-3 overflow-x-auto px-2 pb-6 pt-7 sm:auto-cols-[minmax(158px,1fr)] sm:gap-4">
				{films.map((film, index) => (
					<FilmTicket key={film.id} film={film} index={index} />
				))}
			</div>
		</section>
	);
}
