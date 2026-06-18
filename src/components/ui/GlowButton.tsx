"use client";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { type ReactNode } from "react";

interface GlowButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}

export default function GlowButton({
  children,
  href,
  onClick,
  variant = "primary",
  size = "md",
  className,
  disabled = false,
  type = "button",
}: GlowButtonProps) {
  const base =
    "relative inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-300 cursor-pointer select-none overflow-hidden group";

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  };

  const variants = {
    primary:
      "bg-gradient-to-r from-cyan-500/20 to-violet-600/20 border border-cyan-500/40 text-[var(--cyan)] hover:border-cyan-400/70 hover:text-white",
    secondary:
      "bg-transparent border border-white/15 text-[var(--text-secondary)] hover:border-white/30 hover:text-white",
    ghost:
      "bg-transparent text-[var(--text-secondary)] hover:text-[var(--cyan)]",
  };

  const inner = (
    <>
      {/* Glow layer */}
      {variant === "primary" && (
        <span className="absolute inset-0 bg-gradient-to-r from-cyan-400/0 via-cyan-400/10 to-violet-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
      )}
      {/* Shimmer */}
      <span className="absolute -inset-full top-0 block h-full w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent transform group-hover:translate-x-[300%] transition-transform duration-700 ease-in-out" />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        whileHover={{ scale: 1.03, y: -2 }}
        whileTap={{ scale: 0.97 }}
        className={clsx(base, sizes[size], variants[variant], className)}
      >
        {inner}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.03, y: disabled ? 0 : -2 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      className={clsx(
        base,
        sizes[size],
        variants[variant],
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {inner}
    </motion.button>
  );
}
