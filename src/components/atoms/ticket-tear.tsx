type TicketTearProps = {
	orientation?: "horizontal" | "vertical";
	className?: string;
};

const LENGTH = 120;
const CENTER = 4;
const STEPS = 32;
const RIP = [1, -0.35, 0.8, -0.95, 0.45, -0.7, 0.9, -0.5];

function tearPath(amplitude: number, vertical: boolean) {
	const points: string[] = [];
	for (let index = 0; index <= STEPS; index++) {
		const progress = (index / STEPS) * LENGTH;
		const ripple = RIP[index % RIP.length] ?? 1;
		const wobble = ripple * amplitude;
		points.push(
			vertical
				? `${CENTER + wobble} ${progress}`
				: `${progress} ${CENTER + wobble}`,
		);
	}
	return `M${points.join(" L")}`;
}

/**
 * The perforation of a ticket. It rests as a quiet dashed line and, on hover,
 * splits into a jagged torn edge — the "almost tearing" moment.
 */
export function TicketTear({
	orientation = "horizontal",
	className = "",
}: TicketTearProps) {
	const vertical = orientation === "vertical";
	const solid = tearPath(1.5, vertical);
	const fibre = tearPath(2.6, vertical);

	return (
		<svg
			viewBox={vertical ? "0 0 8 120" : "0 0 120 8"}
			preserveAspectRatio="none"
			className={`${vertical ? "h-full w-2" : "h-2 w-full"} overflow-visible ${className}`}
			aria-hidden="true"
			focusable="false"
		>
			<line
				x1={vertical ? CENTER : 0}
				y1={vertical ? 0 : CENTER}
				x2={vertical ? CENTER : LENGTH}
				y2={vertical ? LENGTH : CENTER}
				stroke="currentColor"
				strokeWidth="1.4"
				strokeDasharray="2.5 5.5"
				className="text-white/30 opacity-100 transition-opacity duration-300 ease-out group-hover:opacity-0 group-focus-visible:opacity-0"
			/>
			<path
				d={fibre}
				fill="none"
				stroke="currentColor"
				strokeWidth="2.4"
				strokeLinecap="round"
				strokeLinejoin="round"
				className="text-gold/30 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
			/>
			<path
				d={solid}
				fill="none"
				stroke="currentColor"
				strokeWidth="1.2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className="text-gold opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
			/>
		</svg>
	);
}
