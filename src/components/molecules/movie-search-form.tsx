import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { type FormEvent, useEffect, useId, useState } from "react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";

/**
 * The catalogue search field, shared by the home hero and the search page.
 * It navigates through the router (no full reload) and clears any active genre
 * filter so a typed query always means what it says.
 */
export function MovieSearchForm({
	query = "",
	className = "",
}: {
	query?: string;
	className?: string;
}) {
	const navigate = useNavigate();
	const inputId = useId();
	const [value, setValue] = useState(query);

	useEffect(() => {
		setValue(query);
	}, [query]);

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const next = value.trim();
		void navigate({
			to: "/search",
			search: next ? { q: next } : {},
		});
	}

	return (
		<search className={className}>
			<form onSubmit={submit} className="flex min-w-0 items-center gap-2">
				<div className="relative min-w-0 flex-1">
					<Search
						className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-projection"
						aria-hidden="true"
					/>
					<label className="sr-only" htmlFor={inputId}>
						Buscar filmes
					</label>
					<Input
						id={inputId}
						name="q"
						value={value}
						onChange={(event) => setValue(event.target.value)}
						placeholder="Título, palavra ou trecho…"
						autoComplete="off"
						enterKeyHint="search"
						className="h-12 pl-11 pr-4 text-[11px]"
					/>
				</div>
				<Button type="submit" size="lg" className="h-12 shrink-0 px-5">
					Buscar
				</Button>
			</form>
		</search>
	);
}
