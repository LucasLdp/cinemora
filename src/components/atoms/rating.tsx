import { Star } from "lucide-react";

export function Rating({ value }: { value?: number }) {
	if (!value) return null;
	return (
		<span
			className="inline-flex items-center gap-1 text-gold"
			role="img"
			aria-label={`Nota TMDB ${value.toFixed(1)} de 10`}
		>
			<Star size={14} aria-hidden="true" fill="currentColor" />
			{value.toFixed(1)}
		</span>
	);
}
