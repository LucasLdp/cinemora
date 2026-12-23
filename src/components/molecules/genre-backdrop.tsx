import { useId } from "react";
import type { GenrePattern, GenreStyle } from "#/features/movies/genre-styles";

const SPARKLES: Array<[number, number, number, number]> = [
	[132, 112, 1.25, 0.78],
	[292, 72, 0.7, 0.6],
	[448, 180, 1.05, 0.7],
	[1010, 96, 0.8, 0.62],
	[1210, 142, 1.3, 0.76],
	[1322, 298, 0.66, 0.52],
	[188, 340, 0.55, 0.45],
	[820, 66, 0.6, 0.55],
	[1130, 420, 0.8, 0.42],
];

const HEARTS: Array<[number, number, number, number, number]> = [
	[152, 170, 5.2, -14, 0.58],
	[318, 286, 3.2, 12, 0.46],
	[462, 120, 4.2, 18, 0.5],
	[1052, 150, 4.6, -8, 0.58],
	[1248, 246, 6.4, 14, 0.54],
	[1348, 112, 3.2, -18, 0.48],
	[876, 420, 3, 10, 0.32],
];

const ORBS: Array<[number, number, number, number]> = [
	[180, 220, 110, 0.2],
	[1180, 170, 150, 0.16],
	[1010, 420, 70, 0.14],
	[312, 410, 86, 0.13],
	[1330, 470, 120, 0.12],
];

const DRIPS: Array<[number, number, number, number]> = [
	[92, 130, 24, 0.42],
	[230, 86, 14, 0.34],
	[378, 172, 20, 0.36],
	[1046, 110, 16, 0.34],
	[1212, 156, 26, 0.4],
	[1352, 96, 14, 0.32],
];

const COMEDY_RAY_ANGLES = Array.from(
	{ length: 14 },
	(_, index) => index * (360 / 14),
);

const EQUALIZER_BARS = Array.from({ length: 32 }, (_, index) => ({
	x: 36 + index * 44,
	height: 70 + Math.abs(Math.sin(index * 1.37)) * 230,
	accent: index % 3 === 0,
}));

const SPEED_SLASHES: Array<[number, number, number, number]> = [
	[80, 70, 360, 8],
	[980, 108, 300, 5],
	[1120, 330, 230, 7],
	[140, 430, 250, 4],
	[420, 74, 140, 3],
];

function BackdropPattern({ id, style }: { id: string; style: GenreStyle }) {
	const pattern: GenrePattern = style.pattern;
	const color = style.patternColor;

	if (pattern === "plain") return null;

	if (pattern === "stripes") {
		return (
			<pattern
				id={id}
				width="96"
				height="96"
				patternUnits="userSpaceOnUse"
				patternTransform="rotate(-24)"
			>
				<rect x="12" width="28" height="96" fill={color} opacity="0.34" />
				<rect x="58" width="6" height="96" fill={style.accent} opacity="0.28" />
			</pattern>
		);
	}

	if (pattern === "dots") {
		return (
			<pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
				<circle cx="16" cy="16" r="7" fill={color} opacity="0.34" />
				<circle cx="48" cy="48" r="7" fill={color} opacity="0.34" />
				<circle cx="48" cy="16" r="2.4" fill={style.accent} opacity="0.5" />
				<circle cx="16" cy="48" r="2.4" fill={style.accent} opacity="0.5" />
			</pattern>
		);
	}

	if (pattern === "grid") {
		return (
			<pattern id={id} width="72" height="72" patternUnits="userSpaceOnUse">
				<path
					d="M72 0H0V72"
					fill="none"
					stroke={color}
					strokeWidth="1.5"
					opacity="0.4"
				/>
				<circle cx="0" cy="0" r="2.6" fill={style.accent} opacity="0.65" />
			</pattern>
		);
	}

	if (pattern === "drips") {
		return (
			<pattern id={id} width="128" height="164" patternUnits="userSpaceOnUse">
				<rect
					x="22"
					y="0"
					width="14"
					height="72"
					rx="7"
					fill={color}
					opacity="0.36"
				/>
				<circle cx="29" cy="79" r="9" fill={color} opacity="0.36" />
				<rect
					x="82"
					y="0"
					width="8"
					height="40"
					rx="4"
					fill={style.accent}
					opacity="0.3"
				/>
				<circle cx="86" cy="45" r="6" fill={style.accent} opacity="0.3" />
			</pattern>
		);
	}

	return (
		<pattern id={id} width="168" height="168" patternUnits="userSpaceOnUse">
			<ellipse cx="34" cy="40" rx="22" ry="15" fill={color} opacity="0.36" />
			<circle cx="92" cy="58" r="8" fill={color} opacity="0.3" />
			<ellipse cx="138" cy="124" rx="26" ry="18" fill={color} opacity="0.28" />
			<circle cx="54" cy="130" r="6" fill={style.accent} opacity="0.3" />
			<circle cx="120" cy="30" r="3.4" fill={style.accent} opacity="0.4" />
		</pattern>
	);
}

function GenreMotif({ uid, style }: { uid: string; style: GenreStyle }) {
	if (style.key === "ficcao") {
		return (
			<g>
				<circle
					cx="1130"
					cy="186"
					r="104"
					fill={`url(#${uid}-planet)`}
					opacity="0.9"
				/>
				<ellipse
					cx="1130"
					cy="186"
					rx="176"
					ry="38"
					fill="none"
					stroke={style.accent}
					strokeWidth="5"
					opacity="0.5"
					transform="rotate(-18 1130 186)"
				/>
				<ellipse
					cx="1130"
					cy="186"
					rx="152"
					ry="28"
					fill="none"
					stroke={style.patternColor}
					strokeWidth="2"
					opacity="0.4"
					transform="rotate(-18 1130 186)"
				/>
			</g>
		);
	}

	if (style.key === "terror") {
		return (
			<g>
				<circle cx="1130" cy="178" r="188" fill={style.accent} opacity="0.08" />
				<circle cx="1130" cy="178" r="118" fill={style.accent} opacity="0.16" />
				<circle cx="1130" cy="178" r="96" fill="#ff6a52" opacity="0.2" />
				<circle cx="1094" cy="152" r="20" fill="#2a0408" opacity="0.28" />
				<circle cx="1176" cy="212" r="32" fill="#2a0408" opacity="0.2" />
			</g>
		);
	}

	if (style.key === "faroeste") {
		return (
			<g>
				<circle cx="1110" cy="230" r="176" fill={style.accent} opacity="0.09" />
				<circle cx="1110" cy="230" r="118" fill={style.accent} opacity="0.18" />
				<rect
					x="0"
					y="548"
					width="1440"
					height="212"
					fill="#1a0d06"
					opacity="0.22"
				/>
				<path
					d="M0 556 C 190 520 330 566 500 546 C 680 524 840 566 1020 540 C 1190 516 1320 552 1440 536 L1440 760 L0 760Z"
					fill="#120905"
					opacity="0.34"
				/>
			</g>
		);
	}

	if (style.key === "musica") {
		return (
			<g opacity="0.24">
				{EQUALIZER_BARS.map((bar) => (
					<rect
						key={bar.x}
						x={bar.x}
						y={548 - bar.height / 2}
						width="20"
						height={bar.height}
						rx="10"
						fill={bar.accent ? style.accent : style.patternColor}
					/>
				))}
			</g>
		);
	}

	if (style.key === "comedia") {
		return (
			<g transform="translate(720 300)" opacity="0.16">
				{COMEDY_RAY_ANGLES.map((angle, index) => (
					<polygon
						key={angle}
						points="-24,-480 24,-480 0,0"
						fill={index % 2 === 0 ? style.accent : style.patternColor}
						transform={`rotate(${angle})`}
					/>
				))}
				<circle r="110" fill={style.accent} opacity="0.4" />
			</g>
		);
	}

	if (style.key === "acao") {
		return (
			<g>
				{SPEED_SLASHES.map(([x, y, width, height]) => (
					<rect
						key={`${x}-${y}`}
						x={x}
						y={y}
						width={width}
						height={height}
						rx={height / 2}
						fill={style.accent}
						opacity="0.22"
						transform={`rotate(-24 ${x + width / 2} ${y + height / 2})`}
					/>
				))}
				<circle
					cx="1140"
					cy="330"
					r="180"
					fill="none"
					stroke={style.accent}
					strokeWidth="2"
					opacity="0.24"
				/>
				<circle
					cx="1140"
					cy="330"
					r="120"
					fill="none"
					stroke={style.patternColor}
					strokeWidth="8"
					opacity="0.16"
				/>
			</g>
		);
	}

	if (style.key === "animacao") {
		return (
			<g>
				{ORBS.map(([cx, cy, r, opacity]) => (
					<circle
						key={`${cx}-${cy}`}
						cx={cx}
						cy={cy}
						r={r}
						fill="none"
						stroke={style.accent}
						strokeWidth="12"
						opacity={opacity}
					/>
				))}
				<circle
					cx="720"
					cy="290"
					r="260"
					fill="none"
					stroke={style.patternColor}
					strokeWidth="3"
					strokeDasharray="6 24"
					opacity="0.3"
				/>
			</g>
		);
	}

	if (style.key === "romance") {
		return (
			<g>
				{ORBS.map(([cx, cy, r, opacity]) => (
					<circle
						key={`${cx}-${cy}`}
						cx={cx}
						cy={cy}
						r={r}
						fill={style.accent}
						opacity={opacity * 0.7}
					/>
				))}
			</g>
		);
	}

	return null;
}

function ExtraDecor({ style }: { style: GenreStyle }) {
	if (style.extra === "stars") {
		return (
			<g>
				{SPARKLES.map(([x, y, scale, opacity]) => (
					<path
						key={`${x}-${y}`}
						d="M0 -12 L3.4 -3.4 L12 0 L3.4 3.4 L0 12 L-3.4 3.4 L-12 0 L-3.4 -3.4Z"
						transform={`translate(${x} ${y}) scale(${scale})`}
						fill={style.accent}
						opacity={opacity}
					/>
				))}
			</g>
		);
	}

	if (style.extra === "hearts") {
		return (
			<g>
				{HEARTS.map(([x, y, scale, rotate, opacity]) => (
					<path
						key={`${x}-${y}`}
						d="M0 3.2C-1.5 1.2-4.6-0.4-4.6-2.6C-4.6-4.4-3.2-5.4-2-5.4C-0.8-5.4 0-4.4 0-3.4C0-4.4 0.8-5.4 2-5.4C3.2-5.4 4.6-4.4 4.6-2.6C4.6-0.4 1.5 1.2 0 3.2Z"
						transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
						fill={style.accent}
						opacity={opacity}
					/>
				))}
			</g>
		);
	}

	if (style.extra === "drips") {
		return (
			<g>
				{DRIPS.map(([x, length, width, opacity]) => (
					<g key={x} transform={`translate(${x} 0)`} opacity={opacity}>
						<rect
							x={-width / 2}
							y="0"
							width={width}
							height={length}
							rx={width / 2}
							fill={style.patternColor}
						/>
						<circle
							cx="0"
							cy={length}
							r={width * 0.62}
							fill={style.patternColor}
						/>
						<rect
							x={-width / 6}
							y="0"
							width={width / 3}
							height={length * 0.6}
							rx={width / 6}
							fill={style.accent}
							opacity="0.4"
						/>
					</g>
				))}
			</g>
		);
	}

	if (style.extra === "sparks") {
		return (
			<g>
				{SPARKLES.map(([x, y, scale, opacity]) => (
					<path
						key={`${x}-${y}`}
						d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z"
						transform={`translate(${x} ${y}) scale(${scale * 0.8})`}
						fill={style.accent}
						opacity={opacity * 0.9}
					/>
				))}
			</g>
		);
	}

	return (
		<g>
			{ORBS.map(([cx, cy, r, opacity]) => (
				<circle
					key={`${cx}-${cy}`}
					cx={cx}
					cy={cy}
					r={r}
					fill={style.accent}
					opacity={opacity * 0.55}
				/>
			))}
		</g>
	);
}

/**
 * A generated, full-bleed atmosphere for the selected genre. It combines the
 * genre's palette, printed pattern, emissive glow and flourish so each chip
 * changes the whole room behind the 3D bucket — no external artwork needed.
 */
export function GenreBackdrop({ style }: { style: GenreStyle }) {
	const rawId = useId();
	const uid = `genre-backdrop-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
	const patternId = `${uid}-pattern`;
	const patternFadeId = `${uid}-pattern-fade`;
	const patternMaskId = `${uid}-pattern-mask`;
	const washId = `${uid}-wash`;
	const glowId = `${uid}-glow`;
	const floorId = `${uid}-floor`;
	const planetId = `${uid}-planet`;

	return (
		<svg
			viewBox="0 0 1440 760"
			preserveAspectRatio="xMidYMid slice"
			className="size-full"
			aria-hidden="true"
			focusable="false"
		>
			<defs>
				<linearGradient id={washId} x1="0" y1="0" x2="1" y2="0.9">
					<stop offset="0" stopColor={style.emissive} stopOpacity="0.9" />
					<stop offset="0.46" stopColor={style.paper} stopOpacity="0.58" />
					<stop offset="1" stopColor="#08080a" stopOpacity="0.3" />
				</linearGradient>
				<radialGradient id={glowId} cx="0.5" cy="0.36" r="0.58">
					<stop offset="0" stopColor={style.accent} stopOpacity="0.62" />
					<stop offset="0.5" stopColor={style.emissive} stopOpacity="0.26" />
					<stop offset="1" stopColor="#08080a" stopOpacity="0" />
				</radialGradient>
				<linearGradient id={floorId} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#08080a" stopOpacity="0" />
					<stop offset="0.46" stopColor="#08080a" stopOpacity="0" />
					<stop offset="0.74" stopColor="#08080a" stopOpacity="0.68" />
					<stop offset="1" stopColor="#08080a" stopOpacity="0.98" />
				</linearGradient>
				<radialGradient id={patternFadeId} cx="0.5" cy="0.4" r="0.68">
					<stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
					<stop offset="0.7" stopColor="#ffffff" stopOpacity="0.36" />
					<stop offset="1" stopColor="#ffffff" stopOpacity="0" />
				</radialGradient>
				<mask id={patternMaskId}>
					<rect width="1440" height="760" fill={`url(#${patternFadeId})`} />
				</mask>
				<radialGradient id={planetId} cx="0.34" cy="0.3" r="0.78">
					<stop offset="0" stopColor={style.accent} stopOpacity="0.6" />
					<stop offset="0.58" stopColor={style.paper} stopOpacity="0.5" />
					<stop offset="1" stopColor={style.emissive} stopOpacity="0.12" />
				</radialGradient>
				<BackdropPattern id={patternId} style={style} />
			</defs>

			<rect width="1440" height="760" fill="#08080a" />
			<rect width="1440" height="760" fill={`url(#${washId})`} />

			<g opacity="0.55">
				<polygon
					points="0,0 400,0 236,760 0,760"
					fill={style.accent}
					opacity="0.08"
				/>
				<polygon
					points="1440,0 1010,0 1194,760 1440,760"
					fill={style.patternColor}
					opacity="0.07"
				/>
			</g>

			{style.pattern !== "plain" && (
				<rect
					width="1440"
					height="760"
					fill={`url(#${patternId})`}
					mask={`url(#${patternMaskId})`}
					opacity="0.82"
				/>
			)}

			<rect width="1440" height="760" fill={`url(#${glowId})`} />
			<GenreMotif uid={uid} style={style} />
			<ExtraDecor style={style} />
			<rect width="1440" height="760" fill={`url(#${floorId})`} />
		</svg>
	);
}
