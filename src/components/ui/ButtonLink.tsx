"use client";
import type { PointerEvent, ReactNode } from "react";
import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from "framer-motion";
import { clsx } from "clsx";
import { SPRING } from "@/lib/motion";

/** Moves between pages without a full reload. */
const MotionLink = motion.create(Link);

const VARIANTS = {
  primary:
    "border-burnt bg-burnt text-espresso hover:border-burnt-bright hover:bg-burnt-bright hover:shadow-[0_8px_32px_-6px_rgba(200,121,44,0.65)]",
  outline:
    "border-champagne/60 text-champagne hover:border-champagne hover:bg-champagne/10 hover:shadow-[0_0_28px_-6px_rgba(244,217,160,0.5)]",
  subtle: "border-champagne/30 text-sand hover:border-champagne/80 hover:bg-champagne/5 hover:text-champagne",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  lg: "px-6 py-3.5 text-base",
};

/** How far a magnetic button follows the pointer, as a share of the pointer's distance from its centre. */
const PULL = 0.1;

interface ButtonLinkProps extends Omit<HTMLMotionProps<"a">, "children" | "href"> {
  href: string;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  /** Leans toward the mouse while it is over the button. */
  magnetic?: boolean;
  children: ReactNode;
}

/** A link styled as a button. Links to other sites open in a new tab. */
export default function ButtonLink({
  variant = "primary",
  size = "sm",
  magnetic = false,
  href,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const reducedMotion = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const external = href.startsWith("http");
  const Component = href.startsWith("/") ? MotionLink : motion.a;

  const follow = (event: PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left - box.width / 2) * PULL);
    y.set((event.clientY - box.top - box.height / 2) * PULL);
  };
  const release = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <Component
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      {...(magnetic && { style: { x, y }, onPointerMove: follow, onPointerLeave: release })}
      whileHover={magnetic ? { scale: 1.04 } : { scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={SPRING}
      className={clsx(
        "group/button relative inline-flex select-none items-center justify-center overflow-hidden whitespace-nowrap rounded-md border font-semibold transition-[color,background-color,border-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {/* A band of light that crosses the button on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[150%] -skew-x-12 bg-gradient-to-r from-transparent via-ivory/30 to-transparent group-hover/button:translate-x-[350%] group-hover/button:transition-transform group-hover/button:duration-700 motion-reduce:hidden"
      />
      <span className="relative flex items-center gap-2">{children}</span>
    </Component>
  );
}
