export type GenrePattern =
	| "stripes"
	| "dots"
	| "splatter"
	| "grid"
	| "drips"
	| "plain";

export type GenreMaterial = "matte" | "satin" | "wet" | "toon" | "metal";

export type GenreExtra = "drips" | "hearts" | "sparks" | "stars" | "none";

export type GenreStyle = {
	/** Stable id used for React keys and motion transitions. */
	key: string;
	/** How the genre is written on the bucket band. */
	label: string;
	/** Bucket paper colour. */
	paper: string;
	/** Colour of the printed pattern. */
	patternColor: string;
	/** Rim, glow and button accent. */
	accent: string;
	pattern: GenrePattern;
	material: GenreMaterial;
	extra: GenreExtra;
	emissive: string;
	emissiveIntensity: number;
	outline: boolean;
	popcorn: string;
};

/**
 * Each genre gets a distinct object language instead of a recoloured bucket:
 * crime bleeds, animation goes cel-shaded with an ink outline, sci-fi turns
 * into brushed metal with an emissive grid, romance floats hearts, and so on.
 */
const genreStyles: GenreStyle[] = [
	{
		key: "animacao",
		label: "Animação",
		paper: "#57c6e6",
		patternColor: "#f7d94c",
		accent: "#ffe066",
		pattern: "dots",
		material: "toon",
		extra: "stars",
		emissive: "#2ec4f0",
		emissiveIntensity: 0.14,
		outline: true,
		popcorn: "#fff3c4",
	},
	{
		key: "acao",
		label: "Ação",
		paper: "#c33a26",
		patternColor: "#f2a33c",
		accent: "#ffb066",
		pattern: "stripes",
		material: "satin",
		extra: "sparks",
		emissive: "#ff5a1f",
		emissiveIntensity: 0.18,
		outline: false,
		popcorn: "#ffe6b8",
	},
	{
		key: "aventura",
		label: "Aventura",
		paper: "#a8692c",
		patternColor: "#f0cf8a",
		accent: "#f2c46a",
		pattern: "stripes",
		material: "satin",
		extra: "stars",
		emissive: "#ff9a3c",
		emissiveIntensity: 0.1,
		outline: false,
		popcorn: "#ffedc6",
	},
	{
		key: "comedia",
		label: "Comédia",
		paper: "#e3b53c",
		patternColor: "#fff3bd",
		accent: "#ffe27a",
		pattern: "dots",
		material: "satin",
		extra: "sparks",
		emissive: "#ffcf4a",
		emissiveIntensity: 0.12,
		outline: false,
		popcorn: "#fff8d6",
	},
	{
		key: "crime",
		label: "Crime",
		paper: "#7d1420",
		patternColor: "#2f080e",
		accent: "#ff3b3b",
		pattern: "splatter",
		material: "wet",
		extra: "drips",
		emissive: "#3a0007",
		emissiveIntensity: 0.2,
		outline: false,
		popcorn: "#f4d9b0",
	},
	{
		key: "documentario",
		label: "Documentário",
		paper: "#3d5a78",
		patternColor: "#9fc2dd",
		accent: "#7fb2d6",
		pattern: "plain",
		material: "matte",
		extra: "none",
		emissive: "#2f5b82",
		emissiveIntensity: 0.06,
		outline: false,
		popcorn: "#ffeacb",
	},
	{
		key: "drama",
		label: "Drama",
		paper: "#6d2b47",
		patternColor: "#c98a9e",
		accent: "#d98ba0",
		pattern: "plain",
		material: "satin",
		extra: "none",
		emissive: "#7d3350",
		emissiveIntensity: 0.08,
		outline: false,
		popcorn: "#ffeed8",
	},
	{
		key: "familia",
		label: "Família",
		paper: "#6f9a4a",
		patternColor: "#d8ecae",
		accent: "#b7d97a",
		pattern: "dots",
		material: "satin",
		extra: "stars",
		emissive: "#8fd05a",
		emissiveIntensity: 0.1,
		outline: false,
		popcorn: "#fff6cf",
	},
	{
		key: "fantasia",
		label: "Fantasia",
		paper: "#3f8f86",
		patternColor: "#bff2e4",
		accent: "#79e0cd",
		pattern: "dots",
		material: "satin",
		extra: "stars",
		emissive: "#2ad1b0",
		emissiveIntensity: 0.16,
		outline: false,
		popcorn: "#f7ffe6",
	},
	{
		key: "ficcao",
		label: "Ficção científica",
		paper: "#1f2f6e",
		patternColor: "#6fd8ff",
		accent: "#6fd8ff",
		pattern: "grid",
		material: "metal",
		extra: "sparks",
		emissive: "#3fd0ff",
		emissiveIntensity: 0.3,
		outline: false,
		popcorn: "#e8f6ff",
	},
	{
		key: "guerra",
		label: "Guerra",
		paper: "#5b5a3f",
		patternColor: "#a7a37a",
		accent: "#b9b183",
		pattern: "plain",
		material: "matte",
		extra: "none",
		emissive: "#7d7a4a",
		emissiveIntensity: 0.05,
		outline: false,
		popcorn: "#f3e7c2",
	},
	{
		key: "historia",
		label: "História",
		paper: "#8a6236",
		patternColor: "#d9b57e",
		accent: "#d9b57e",
		pattern: "plain",
		material: "matte",
		extra: "none",
		emissive: "#a37b48",
		emissiveIntensity: 0.06,
		outline: false,
		popcorn: "#ffeccb",
	},
	{
		key: "terror",
		label: "Terror",
		paper: "#360b12",
		patternColor: "#7a1a24",
		accent: "#ff4a4a",
		pattern: "drips",
		material: "wet",
		extra: "drips",
		emissive: "#5a0009",
		emissiveIntensity: 0.25,
		outline: false,
		popcorn: "#e9d7b4",
	},
	{
		key: "musica",
		label: "Música",
		paper: "#b34fa0",
		patternColor: "#ffd1f3",
		accent: "#ff9ee6",
		pattern: "dots",
		material: "satin",
		extra: "sparks",
		emissive: "#ff5ad9",
		emissiveIntensity: 0.18,
		outline: false,
		popcorn: "#fff2fb",
	},
	{
		key: "misterio",
		label: "Mistério",
		paper: "#2b3668",
		patternColor: "#7f8fc9",
		accent: "#93a6e8",
		pattern: "plain",
		material: "satin",
		extra: "none",
		emissive: "#4a5ecf",
		emissiveIntensity: 0.12,
		outline: false,
		popcorn: "#eef1ff",
	},
	{
		key: "romance",
		label: "Romance",
		paper: "#c9566e",
		patternColor: "#ffd6de",
		accent: "#ff9fb2",
		pattern: "dots",
		material: "satin",
		extra: "hearts",
		emissive: "#ff7a96",
		emissiveIntensity: 0.12,
		outline: false,
		popcorn: "#fff0f2",
	},
	{
		key: "suspense",
		label: "Suspense",
		paper: "#4a3a5e",
		patternColor: "#9a86b5",
		accent: "#b39ad4",
		pattern: "plain",
		material: "satin",
		extra: "none",
		emissive: "#6b4f8f",
		emissiveIntensity: 0.1,
		outline: false,
		popcorn: "#f6ecff",
	},
	{
		key: "faroeste",
		label: "Faroeste",
		paper: "#a3683a",
		patternColor: "#e3c193",
		accent: "#e8c48f",
		pattern: "stripes",
		material: "matte",
		extra: "none",
		emissive: "#c98d52",
		emissiveIntensity: 0.06,
		outline: false,
		popcorn: "#ffedcd",
	},
];

const fallbackPalette = [
	{ paper: "#dca948", accent: "#f3c76d", patternColor: "#f7e2b0" },
	{ paper: "#9d83dc", accent: "#c3b1f5", patternColor: "#e5dcff" },
	{ paper: "#4caa9a", accent: "#7fe0cf", patternColor: "#d6fff6" },
	{ paper: "#d96d91", accent: "#ffa6bf", patternColor: "#ffe1e9" },
];

function normalize(value: string) {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim();
}

export function resolveGenreStyle(
	name: string | undefined,
	index = 0,
): GenreStyle {
	const normalized = normalize(name ?? "");

	if (normalized) {
		// Longest, most specific keys first so "animação" never falls into "ação".
		const match = [...genreStyles]
			.sort((a, b) => b.key.length - a.key.length)
			.find((style) => normalized.includes(style.key));

		if (match) {
			return match;
		}

		if (normalized.includes("ficcao") || normalized.includes("cientif")) {
			return genreStyles.find((style) => style.key === "ficcao") as GenreStyle;
		}
		if (normalized.includes("thriller")) {
			return genreStyles.find(
				(style) => style.key === "suspense",
			) as GenreStyle;
		}
		if (normalized.includes("cinema") || normalized.includes("tv")) {
			return {
				...genreStyles[0],
				key: "cinema-tv",
				label: name ?? "Cinema TV",
			};
		}
	}

	const palette = fallbackPalette[index % fallbackPalette.length] as {
		paper: string;
		accent: string;
		patternColor: string;
	};

	return {
		key: `genero-${index}`,
		label: name ?? "Cinema",
		paper: palette.paper,
		patternColor: palette.patternColor,
		accent: palette.accent,
		pattern: "stripes",
		material: "satin",
		extra: "stars",
		emissive: palette.accent,
		emissiveIntensity: 0.1,
		outline: false,
		popcorn: "#fff2cf",
	};
}

export function getGenreAccent(name: string | undefined, index = 0) {
	return resolveGenreStyle(name, index).accent;
}
