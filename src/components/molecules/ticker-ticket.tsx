import { Star } from "lucide-react";
import { ticketMaskStyle } from "#/components/atoms/ticket-mask";
import { cn } from "#/lib/utils";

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

export type TickerTicketProps = {
	title: string;
	backdrop: string | null;
	primaryGenre?: string;
	secondaryGenre?: string;
	year?: string;
	score?: string;
	accent?: string;
	loading?: "eager" | "lazy";
	titleClassName?: string;
};

/**
 * The masked widescreen ticket used by the home ticker and by the Minha lista
 * journal. It fills its parent, so the caller controls its dimensions and
 * shadow.
 */
export function TickerTicket({
	title,
	backdrop,
	primaryGenre,
	secondaryGenre,
	year,
	score,
	accent = "#f6dfbd",
	loading = "lazy",
	titleClassName,
}: TickerTicketProps) {
	return (
		<div
			className="relative flex size-full overflow-hidden"
			style={{
				...ticketMaskStyle,
				backgroundColor: "#d2361e",
			}}
		>
			{backdrop && (
				<img
					src={backdrop}
					alt=""
					loading={loading}
					className="pointer-events-none absolute inset-0 size-full object-cover [filter:saturate(1.08)_brightness(1.06)]"
				/>
			)}
			<span
				className="pointer-events-none absolute inset-0"
				style={{
					backgroundImage: 'url("/ticker-scrim.png")',
					backgroundSize: "100% 100%",
					backgroundRepeat: "no-repeat",
				}}
			/>
			<span className="pointer-events-none absolute inset-[5px] rounded-[9px] border border-[#f6dfbd] sm:inset-[7px]" />
			<div className="relative z-10 flex min-w-0 flex-1 items-center gap-2 py-2 pl-4 pr-5 sm:gap-3 sm:pl-7 sm:pr-7">
				<div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 sm:gap-1">
					<span className="flex items-center gap-1.5 font-mono text-[6.5px] font-semibold uppercase tracking-[.18em] text-[#ffe7c0] [text-shadow:0_1px_4px_rgba(24,6,3,.85)] sm:text-[8px]">
						<span
							aria-hidden="true"
							className="size-1.5 shrink-0 rounded-full"
							style={{
								backgroundColor: accent,
							}}
						/>
						{primaryGenre ?? "Cinema"}
						{year ? ` · ${year}` : ""}
					</span>
					<strong
						className={cn(
							"line-clamp-2 break-words font-display text-[13px] font-bold uppercase leading-[.96] tracking-[-.02em] [text-shadow:0_2px_10px_rgba(28,6,2,.7)] min-[360px]:text-[15px] sm:text-[22px]",
							titleClassName,
						)}
						style={{
							color: TICKET_CREAM,
						}}
					>
						{title}
					</strong>
					<span className="flex items-center gap-1.5 font-mono text-[7px] font-medium uppercase tracking-[.12em] text-[#ffe7c0] [text-shadow:0_1px_4px_rgba(24,6,3,.85)] sm:gap-2 sm:text-[8px]">
						<span className="inline-flex items-center gap-1">
							<Star size={9} fill="currentColor" aria-hidden="true" />{" "}
							{score ?? "—"}
						</span>
						<span aria-hidden="true">·</span>
						<span className="truncate">{secondaryGenre ?? "Sessão"}</span>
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
				<span className="font-mono text-[6px] uppercase tracking-[.16em] text-[#ffe7c0] [text-shadow:0_1px_4px_rgba(24,6,3,.9)] sm:text-[7px]">
					Sessão
				</span>
				<strong
					className="font-display text-[15px] font-bold leading-none sm:text-[20px]"
					style={{ color: TICKET_CREAM }}
				>
					{year ?? "—"}
				</strong>
				<span className="font-display text-[6px] font-semibold uppercase tracking-[.12em] text-[#ffe7c0] [text-shadow:0_1px_4px_rgba(24,6,3,.9)] sm:text-[8px]">
					Cinemora
				</span>
			</div>
			<span className="pointer-events-none absolute inset-y-[10px] right-20 z-10 border-l border-dashed border-[#f6dfbd] sm:right-[108px]" />
			<span
				className="absolute right-[63px] top-1/2 z-20 grid size-[34px] -translate-y-1/2 place-items-center rounded-full border-[2.5px] border-[#8f1c0f] bg-[#fff3d8] font-display text-[11px] font-bold leading-none shadow-[0_4px_10px_rgba(0,0,0,.3)] sm:right-[84px] sm:size-12 sm:border-[3px] sm:text-[15px]"
				style={{ color: "#1a120c" }}
			>
				{score ?? "★"}
			</span>
		</div>
	);
}
