import type * as React from "react";
import { cn } from "#/lib/utils";

function Input({
	className,
	type = "text",
	...props
}: React.ComponentProps<"input">) {
	return (
		<input
			type={type}
			data-slot="input"
			className={cn(
				"flex h-11 w-full min-w-0 appearance-none rounded-full border border-white/15 bg-ink/60 px-4 py-2 text-[11px] text-ivory caret-gold shadow-xs outline-none transition-[color,box-shadow,border-color] placeholder:text-projection selection:bg-gold selection:text-ink file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-[11px] file:font-medium file:text-ivory disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [color-scheme:dark] focus-visible:border-gold/60 focus-visible:ring-[3px] focus-visible:ring-gold/20 aria-invalid:border-red-400/60 aria-invalid:ring-red-400/20",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
