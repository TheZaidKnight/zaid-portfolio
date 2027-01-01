"use client";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";

const VIEWPORT = { once: true, amount: "some" } as const;

/** A gold hairline that draws itself outward from a small diamond, as on the Sanctum's grimoire. */
export default function SectionDivider() {
  return (
    <div aria-hidden className="relative z-10 mx-auto flex h-px max-w-6xl items-center justify-center">
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 1.4, ease: EASE }}
        className="absolute inset-x-5 h-px bg-gradient-to-r from-transparent via-champagne/60 to-transparent sm:inset-x-8"
      />
      <motion.div
        initial={{ scale: 0, rotate: -135 }}
        whileInView={{ scale: 1, rotate: 45 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
        className="h-2.5 w-2.5 shrink-0 border border-champagne bg-burnt shadow-[0_0_14px_rgba(219,143,66,0.9)]"
      />
    </div>
  );
}
