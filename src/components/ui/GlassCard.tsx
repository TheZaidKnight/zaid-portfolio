"use client";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { type ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: "cyan" | "violet" | "none";
  animate?: boolean;
  delay?: number;
}

export default function GlassCard({
  children,
  className,
  glowColor = "none",
  animate = true,
  delay = 0,
}: GlassCardProps) {
  const glowStyles = {
    cyan: "hover:border-cyan-500/40 hover:shadow-[0_0_40px_rgba(0,212,255,0.12)]",
    violet: "hover:border-violet-500/40 hover:shadow-[0_0_40px_rgba(124,58,237,0.12)]",
    none: "hover:border-white/15",
  };

  const card = (
    <div
      className={clsx(
        "glass rounded-2xl p-6 transition-all duration-300 glass-hover",
        glowStyles[glowColor],
        className
      )}
    >
      {children}
    </div>
  );

  if (!animate) return card;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className={clsx(
        "glass rounded-2xl p-6 transition-colors duration-300 glass-hover",
        glowStyles[glowColor],
        className
      )}
    >
      {children}
    </motion.div>
  );
}
