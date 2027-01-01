"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { SPRING, reveal } from "@/lib/motion";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** A card that rises into view, then lifts with a gold edge under the pointer or keyboard focus. */
export default function GlassCard({ children, className, delay = 0 }: GlassCardProps) {
  return (
    <motion.div
      {...reveal(delay)}
      whileHover={{ y: -4 }}
      transition={SPRING}
      className={clsx("gold-edge rounded-lg border border-mocha bg-espresso-raised p-6 sm:p-7", className)}
    >
      {children}
    </motion.div>
  );
}
