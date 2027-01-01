import type { ComponentProps, ReactNode } from "react";
import { clsx } from "clsx";

const VARIANTS = {
  primary: "border-burnt bg-burnt text-espresso hover:border-burnt-bright hover:bg-burnt-bright",
  dark: "border-espresso bg-espresso text-ivory hover:bg-mocha hover:border-mocha",
  outline: "border-champagne/60 text-champagne hover:border-champagne hover:bg-champagne/10",
  subtle: "border-champagne/30 text-sand hover:border-champagne/80 hover:bg-champagne/5 hover:text-champagne",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  lg: "px-7 py-3.5 text-base",
};

interface ButtonLinkProps extends Omit<ComponentProps<"a">, "href"> {
  href: string;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  children: ReactNode;
}

/** A link styled as a button. Links to other sites open in a new tab. */
export default function ButtonLink({ variant = "primary", size = "sm", href, className, children, ...props }: ButtonLinkProps) {
  const external = href.startsWith("http");
  return (
    // A plain anchor, even for /resume: after a #section link, Next's client router
    // leaves the resume on screen when the visitor presses Back.
    <a
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className={clsx(
        "group/button inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full border font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] motion-reduce:translate-none motion-reduce:scale-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burnt",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </a>
  );
}
