import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, X } from "lucide-react";
import {
	AnimatePresence,
	motion,
	useMotionTemplate,
	useMotionValue,
	useReducedMotion,
} from "motion/react";
import {
	type FormEvent,
	type RefObject,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { cn } from "#/lib/utils";

const SEARCH_HINTS = [
	"Título, palavra ou trecho…",
	"Tente “Duna”",
	"Tente “Ação”",
	"Tente “Batman”",
	"Tente “Cidade de Deus”",
];
const STATIC_HINT = "Título, palavra ou trecho…";
const FOCUS_HINT = "Digite um título e pressione Enter…";

/**
 * The catalogue search field, shared by the home hero, the search page and
 * the floating search dialog. It navigates through the router (no full
 * reload) and clears any active genre filter so a typed query always means
 * what it says.
 */
export function MovieSearchForm({
	query = "",
	className = "",
	autoFocus = false,
	onSubmitted,
	inputRef,
}: {
	query?: string;
	className?: string;
	autoFocus?: boolean;
	onSubmitted?: () => void;
	inputRef?: RefObject<HTMLInputElement | null>;
}) {
	const navigate = useNavigate();
	const inputId = useId();
	const innerRef = useRef<HTMLInputElement>(null);
	const [value, setValue] = useState(query);
	const [focused, setFocused] = useState(false);
	const [hintIndex, setHintIndex] = useState(0);
	const reduceMotion = useReducedMotion();

	const pointerX = useMotionValue(50);
	const pointerY = useMotionValue(50);
	const spotlight = useMotionTemplate`radial-gradient(220px circle at ${pointerX}% ${pointerY}%, rgba(246,227,164,.13), transparent 68%)`;

	useEffect(() => {
		setValue(query);
	}, [query]);

	useEffect(() => {
		if (reduceMotion) return;
		const timer = window.setInterval(() => {
			setHintIndex((index) => (index + 1) % SEARCH_HINTS.length);
		}, 3200);
		return () => window.clearInterval(timer);
	}, [reduceMotion]);

	function setInputNode(node: HTMLInputElement | null) {
		innerRef.current = node;
		if (inputRef) {
			inputRef.current = node;
		}
	}

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const next = value.trim();
		void navigate({
			to: "/search",
			search: next ? { q: next } : {},
		});
		onSubmitted?.();
	}

	function clearQuery() {
		setValue("");
		innerRef.current?.focus();
	}

	const hint = focused
		? FOCUS_HINT
		: reduceMotion
			? STATIC_HINT
			: SEARCH_HINTS[hintIndex];

	return (
		<search className={className}>
			<motion.form
				onSubmit={submit}
				onPointerMove={(event) => {
					const rect = event.currentTarget.getBoundingClientRect();
					pointerX.set(((event.clientX - rect.left) / rect.width) * 100);
					pointerY.set(((event.clientY - rect.top) / rect.height) * 100);
				}}
				onPointerLeave={() => {
					pointerX.set(50);
					pointerY.set(50);
				}}
				onFocus={() => setFocused(true)}
				onBlur={(event) => {
					if (!event.currentTarget.contains(event.relatedTarget)) {
						setFocused(false);
					}
				}}
				initial={false}
				animate={
					reduceMotion
						? undefined
						: {
								boxShadow: focused
									? "0 0 0 1px rgba(246,227,164,.32), 0 0 0 6px rgba(246,227,164,.06), 0 26px 60px -26px rgba(0,0,0,.9)"
									: "0 0 0 1px rgba(255,255,255,0), 0 0 0 0 rgba(246,227,164,0), 0 18px 50px -28px rgba(0,0,0,.75)",
								borderColor: focused
									? "rgba(246,227,164,.4)"
									: "rgba(255,255,255,.1)",
							}
				}
				transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
				className="relative flex min-w-0 items-center gap-1.5 rounded-full border bg-[#0b0b0d]/90 p-1.5 backdrop-blur-xl sm:gap-2"
			>
				<motion.span
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 rounded-full"
					style={{ background: spotlight }}
					animate={{ opacity: focused ? 1 : 0.45 }}
					transition={{ duration: 0.25 }}
				/>
				<motion.span
					aria-hidden="true"
					className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[.04] text-gold sm:size-11"
					animate={
						reduceMotion
							? undefined
							: {
									rotate: focused ? -8 : 0,
									scale: focused ? 1.04 : 1,
									borderColor: focused
										? "rgba(246,227,164,.42)"
										: "rgba(255,255,255,.1)",
								}
					}
					transition={{ type: "spring", stiffness: 340, damping: 22 }}
				>
					<Search
						className={cn(
							"size-4 transition-colors duration-300",
							focused ? "text-pastel" : "text-gold",
						)}
						strokeWidth={2}
					/>
				</motion.span>
				<div className="relative z-10 min-w-0 flex-1">
					<label className="sr-only" htmlFor={inputId}>
						Buscar filmes
					</label>
					<Input
						ref={setInputNode}
						id={inputId}
						name="q"
						value={value}
						onChange={(event) => setValue(event.target.value)}
						autoComplete="off"
						autoFocus={autoFocus}
						enterKeyHint="search"
						className="h-11 w-full border-0 bg-transparent px-1.5 text-[12px] shadow-none focus-visible:border-transparent focus-visible:ring-0 sm:h-12 sm:text-[13px]"
					/>
					<span
						aria-hidden="true"
						className="pointer-events-none absolute inset-y-0 left-1.5 right-2 flex items-center overflow-hidden"
					>
						<AnimatePresence initial={false}>
							{value.length === 0 && (
								<motion.span
									key={hint}
									initial={
										reduceMotion
											? false
											: { opacity: 0, y: 7, filter: "blur(3px)" }
									}
									animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
									exit={
										reduceMotion
											? undefined
											: { opacity: 0, y: -7, filter: "blur(3px)" }
									}
									transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
									className="absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-[12px] text-projection sm:text-[13px]"
								>
									{hint}
								</motion.span>
							)}
						</AnimatePresence>
					</span>
				</div>
				<AnimatePresence initial={false}>
					{value.length > 0 && (
						<motion.button
							key="clear-search"
							type="button"
							onClick={clearQuery}
							initial={{ opacity: 0, scale: 0.7, width: 0 }}
							animate={{ opacity: 1, scale: 1, width: 30 }}
							exit={{ opacity: 0, scale: 0.7, width: 0 }}
							transition={{ duration: 0.18, ease: "easeOut" }}
							className="relative z-10 grid h-7 shrink-0 place-items-center overflow-hidden rounded-full border border-white/10 bg-white/[.04] text-projection transition-colors hover:border-pastel/40 hover:text-pastel"
							aria-label="Limpar busca"
						>
							<X size={13} />
						</motion.button>
					)}
				</AnimatePresence>
				<motion.div
					className="relative z-10 shrink-0"
					whileTap={reduceMotion ? undefined : { scale: 0.96 }}
				>
					<Button
						type="submit"
						className="group relative h-11 overflow-hidden rounded-full bg-gold px-4 text-ink transition-colors hover:bg-pastel sm:h-12 sm:px-6"
					>
						<span
							aria-hidden="true"
							className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100"
						/>
						<span className="relative inline-flex items-center gap-1.5">
							Buscar
							<motion.span
								aria-hidden="true"
								animate={reduceMotion ? undefined : { x: focused ? 3 : 0 }}
								transition={{ type: "spring", stiffness: 380, damping: 20 }}
							>
								<ArrowRight size={14} />
							</motion.span>
						</span>
					</Button>
				</motion.div>
			</motion.form>
		</search>
	);
}
