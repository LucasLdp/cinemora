import { useId } from "react";
import {
	type GenrePattern,
	type GenreStyle,
	resolveGenreStyle,
} from "#/features/movies/genre-styles";

function PatternTile({ id, style }: { id: string; style: GenreStyle }) {
	const fill = style.patternColor;
	const pattern: GenrePattern = style.pattern;

	if (pattern === "plain") return null;

	if (pattern === "stripes") {
		return (
			<pattern
				id={id}
				width="18"
				height="18"
				patternUnits="userSpaceOnUse"
				patternTransform="rotate(-28)"
			>
				<rect width="8" height="18" fill={fill} opacity="0.8" />
			</pattern>
		);
	}

	if (pattern === "dots") {
		return (
			<pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
				<circle cx="4.5" cy="4.5" r="3.4" fill={fill} opacity="0.85" />
				<circle cx="13.5" cy="13.5" r="3.4" fill={fill} opacity="0.85" />
			</pattern>
		);
	}

	if (pattern === "grid") {
		return (
			<pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
				<path
					d="M16 0H0V16"
					fill="none"
					stroke={fill}
					strokeWidth="1.4"
					opacity="0.8"
				/>
			</pattern>
		);
	}

	if (pattern === "drips") {
		return (
			<pattern id={id} width="22" height="30" patternUnits="userSpaceOnUse">
				<rect
					x="4"
					y="0"
					width="4"
					height="19"
					rx="2"
					fill={fill}
					opacity="0.8"
				/>
				<circle cx="6" cy="21" r="3.4" fill={fill} opacity="0.8" />
				<rect
					x="15"
					y="0"
					width="3"
					height="11"
					rx="1.5"
					fill={fill}
					opacity="0.55"
				/>
			</pattern>
		);
	}

	// splatter
	return (
		<pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse">
			<ellipse cx="8" cy="9" rx="6" ry="4.5" fill={fill} opacity="0.75" />
			<ellipse cx="24" cy="21" rx="8" ry="6" fill={fill} opacity="0.6" />
			<circle cx="19" cy="6" r="2.2" fill={fill} opacity="0.8" />
			<circle cx="30" cy="10" r="1.6" fill={fill} opacity="0.7" />
			<circle cx="6" cy="27" r="1.8" fill={fill} opacity="0.7" />
		</pattern>
	);
}

const HEART_PATH =
	"M0 3.2C-1.5 1.2-4.6-0.4-4.6-2.6C-4.6-4.4-3.2-5.4-2-5.4C-0.8-5.4 0-4.4 0-3.4C0-4.4 0.8-5.4 2-5.4C3.2-5.4 4.6-4.4 4.6-2.6C4.6-0.4 1.5 1.2 0 3.2Z";

const STAR_PATH =
	"M0-6.5L1.7-1.7L6.5 0L1.7 1.7L0 6.5L-1.7 1.7L-6.5 0L-1.7-1.7Z";

const KERNELS: Array<[number, number, number]> = [
	[72, 66, 11],
	[92, 58, 13],
	[114, 55, 14],
	[136, 59, 12],
	[154, 67, 10],
	[62, 78, 9],
	[84, 74, 12],
	[106, 72, 13],
	[128, 73, 12],
	[148, 78, 10],
	[74, 86, 9],
	[96, 85, 10],
	[118, 84, 10],
	[140, 85, 9],
];

/**
 * The bucket when WebGL is unavailable (or while the 3D chunk loads). It keeps
 * the genre's pattern, palette and flourishes so the section still reads as the
 * same object language instead of a grey placeholder.
 */
export function PopcornBucketArt({
	category,
	className = "",
}: {
	category: string;
	className?: string;
}) {
	const rawId = useId();
	const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
	const style = resolveGenreStyle(category);
	const patternId = `${uid}-pattern`;
	const clipId = `${uid}-clip`;
	const shadeId = `${uid}-shade`;
	const glowId = `${uid}-glow`;

	return (
		<svg
			viewBox="0 0 220 250"
			className={`size-full overflow-visible ${className}`}
			role="img"
			aria-label={`Balde de pipoca estilizado como ${style.label}`}
		>
			<defs>
				<PatternTile id={patternId} style={style} />
				<clipPath id={clipId}>
					<path d="M52 74 L168 74 L184 218 Q185 230 173 230 L47 230 Q35 230 36 218 Z" />
				</clipPath>
				<linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity="0.2" />
					<stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
					<stop offset="1" stopColor="#000000" stopOpacity="0.45" />
				</linearGradient>
				<radialGradient id={glowId} cx="0.5" cy="0.58" r="0.5">
					<stop offset="0" stopColor={style.accent} stopOpacity="0.34" />
					<stop offset="1" stopColor={style.accent} stopOpacity="0" />
				</radialGradient>
			</defs>

			<ellipse cx="110" cy="150" rx="112" ry="104" fill={`url(#${glowId})`} />

			{style.outline && (
				<path
					d="M48 70 L172 70 L188 218 Q189 234 173 234 L47 234 Q31 234 32 218 Z"
					fill="none"
					stroke="#0b0b14"
					strokeWidth="7"
					strokeLinejoin="round"
				/>
			)}

			<g clipPath={`url(#${clipId})`}>
				<rect x="20" y="60" width="180" height="180" fill={style.paper} />
				{style.pattern !== "plain" && (
					<rect
						x="20"
						y="60"
						width="180"
						height="180"
						fill={`url(#${patternId})`}
					/>
				)}
				<rect x="20" y="134" width="180" height="38" fill="#f6e7c6" />
				<rect
					x="20"
					y="132"
					width="180"
					height="2"
					fill="#000"
					opacity="0.25"
				/>
				<rect
					x="20"
					y="172"
					width="180"
					height="2"
					fill="#000"
					opacity="0.25"
				/>
				<text
					x="110"
					y="160"
					textAnchor="middle"
					fontFamily="'Clash Display', Inter, system-ui, sans-serif"
					fontWeight="700"
					fontSize="17"
					letterSpacing="1.2"
					fill="#17110c"
				>
					{style.label.toUpperCase()}
				</text>
				<rect
					x="20"
					y="60"
					width="180"
					height="180"
					fill={`url(#${shadeId})`}
				/>
				{/* soft specular edge for wet / metal finishes */}
				{(style.material === "wet" || style.material === "metal") && (
					<ellipse
						cx="66"
						cy="140"
						rx="9"
						ry="58"
						fill="#ffffff"
						opacity="0.16"
					/>
				)}
			</g>

			<path
				d="M52 74 L168 74 L184 218 Q185 230 173 230 L47 230 Q35 230 36 218 Z"
				fill="none"
				stroke="#ffffff"
				strokeOpacity="0.14"
				strokeWidth="1.2"
			/>

			<ellipse
				cx="110"
				cy="74"
				rx="61"
				ry="17"
				fill={style.accent}
				stroke={style.emissive}
				strokeOpacity="0.8"
				strokeWidth="2"
			/>
			<ellipse cx="110" cy="74" rx="50" ry="11.5" fill="#170f10" />

			{/* blood or syrup running over the rim */}
			{style.extra === "drips" && (
				<g fill={style.accent} opacity="0.95">
					<path d="M66 82 q-2 26 0 40 a4 4 0 0 0 8 0 q2 -14 0 -40 z" />
					<path d="M90 88 q-1.5 16 0 26 a3.2 3.2 0 0 0 6.4 0 q1.5 -10 0 -26 z" />
					<path d="M126 88 q-2 20 0 32 a3.8 3.8 0 0 0 7.6 0 q2 -12 0 -32 z" />
					<path d="M150 82 q-1.5 14 0 22 a3 3 0 0 0 6 0 q1.5 -8 0 -22 z" />
				</g>
			)}

			<g>
				{KERNELS.map(([x, y, radius], index) => (
					<circle
						key={`${x}-${y}`}
						cx={x}
						cy={y}
						r={radius}
						fill={style.popcorn}
						stroke={
							style.outline
								? "#0b0b14"
								: index % 3 === 0
									? "rgba(0,0,0,.22)"
									: "rgba(255,255,255,.25)"
						}
						strokeWidth={style.outline ? 1.8 : 1}
					/>
				))}
			</g>

			{style.extra === "hearts" && (
				<g fill={style.accent}>
					<path
						d={HEART_PATH}
						transform="translate(38 52) rotate(-14) scale(1.5)"
					/>
					<path
						d={HEART_PATH}
						transform="translate(178 84) rotate(12) scale(1.2)"
					/>
					<path
						d={HEART_PATH}
						transform="translate(164 34) rotate(8) scale(1)"
					/>
				</g>
			)}

			{style.extra === "stars" && (
				<g fill={style.accent}>
					<path d={STAR_PATH} transform="translate(36 48) scale(1.1)" />
					<path d={STAR_PATH} transform="translate(180 70) scale(0.9)" />
					<path d={STAR_PATH} transform="translate(168 30) scale(0.7)" />
				</g>
			)}

			{style.extra === "sparks" && (
				<g fill={style.accent}>
					<circle cx="34" cy="56" r="2.6" opacity="0.9" />
					<circle cx="182" cy="88" r="2.2" opacity="0.85" />
					<circle cx="170" cy="38" r="1.8" opacity="0.8" />
					<circle cx="52" cy="30" r="1.6" opacity="0.7" />
					<circle cx="196" cy="56" r="1.5" opacity="0.7" />
				</g>
			)}
		</svg>
	);
}
