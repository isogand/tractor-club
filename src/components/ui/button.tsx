import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cn } from "@/src/lib/utils";

const variants = {
  primary: "bg-brand text-brand-foreground hover:bg-brand/90",
  accent: "bg-accent text-accent-foreground hover:bg-accent/90",
  outline: "border border-current bg-transparent hover:bg-foreground/10",
  ghost: "hover:bg-foreground/10",
} satisfies Record<string, string>;

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
  // Square, icon-only button (44px touch target). Do not combine with text.
  icon: "size-11",
} satisfies Record<string, string>;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render the child element (e.g. <a> or <Link>) instead of a <button>. */
  asChild?: boolean;
  /** Rendered before the label. Mirrors automatically in RTL. */
  startIcon?: React.ReactNode;
  /** Rendered after the label. Mirrors automatically in RTL. */
  endIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild = false,
      startIcon,
      endIcon,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {startIcon}
        {/* Slottable marks the real child when asChild is used, so the icons end up inside it */}
        <Slottable>{children}</Slottable>
        {endIcon}
      </Comp>
    );
  },
);
Button.displayName = "Button";
