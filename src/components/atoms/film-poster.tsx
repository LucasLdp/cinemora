import { useState } from "react";
import { getTmdbImageUrl } from "#/lib/tmdb-image";

type FilmPosterProps = {
	path?: string | null;
	title: string;
	size?: "card" | "hero" | "small";
	priority?: boolean;
};

export function FilmPoster({
	path,
	title,
	size = "card",
	priority = false,
}: FilmPosterProps) {
	const [failed, setFailed] = useState(false);
	const image = getTmdbImageUrl(
		path,
		size === "hero" ? "w780" : size === "small" ? "w342" : "w500",
	);

	return image && !failed ? (
		<img
			className={`block size-full object-cover ${size === "hero" ? "aspect-[2/2.95]" : ""}`}
			src={image}
			alt={`Pôster de ${title}`}
			loading={size === "hero" || priority ? "eager" : "lazy"}
			fetchPriority={priority || size === "hero" ? "high" : "auto"}
			onError={() => setFailed(true)}
		/>
	) : (
		<div
			className={`grid size-full place-items-center bg-surface p-4 text-center font-editorial text-2xl font-semibold text-ivory-muted ${size === "hero" ? "aspect-[2/2.95]" : "aspect-[2/2.9]"}`}
			role="img"
			aria-label={`Pôster indisponível para ${title}`}
		>
			<span>{title}</span>
		</div>
	);
}
