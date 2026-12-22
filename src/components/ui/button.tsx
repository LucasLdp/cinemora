import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "#/lib/utils";

const buttonVariants = cva(
	"inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full text-[10px] font-bold leading-none no-underline transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default: "bg-primary text-primary-foreground hover:bg-gold-bright",
				outline:
					"border border-white/15 bg-transparent text-ivory hover:border-gold/50 hover:text-gold",
				secondary:
					"border border-white/10 bg-ink-raised text-ivory hover:border-white/25",
				ghost: "text-ivory-muted hover:bg-white/5 hover:text-gold",
				link: "rounded-none text-gold underline-offset-4 hover:underline",
			},
			size: {
				default: "min-h-10 px-5",
				sm: "min-h-8 px-3.5 text-[9px]",
				lg: "min-h-12 px-6 text-[11px]",
				icon: "size-9",
				"icon-sm": "size-8",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

function Button({
	className,
	variant = "default",
	size = "default",
	asChild = false,
	...props
}: React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
	}) {
	const Comp = asChild ? Slot.Root : "button";

	return (
		<Comp
			data-slot="button"
			data-variant={variant}
			data-size={size}
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
