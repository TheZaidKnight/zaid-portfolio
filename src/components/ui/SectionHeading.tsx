"use client";
import { motion } from "framer-motion";
import { clsx } from "clsx";
import { EASE, reveal } from "@/lib/motion";

interface SectionHeadingProps {
  label?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}

export default function SectionHeading({ label, title, subtitle, center = false }: SectionHeadingProps) {
  return (
    <div className={clsx("mb-12", center && "text-center")}>
      {label && (
        <motion.p {...reveal(0, 12)} className="mb-2 text-[15px] font-medium text-burnt-bright">
          {label}
        </motion.p>
      )}
      <motion.h2
        {...reveal(0.1, 20)}
        className="font-display text-3xl font-semibold leading-tight text-champagne sm:text-4xl"
      >
        {title}
      </motion.h2>
      <motion.div
        aria-hidden
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
        style={{ originX: center ? 0.5 : 0 }}
        className={clsx(
          "mt-4 h-0.5 w-20 rounded-full",
          center
            ? "mx-auto bg-gradient-to-r from-transparent via-burnt-bright to-transparent"
            : "bg-gradient-to-r from-burnt-bright to-champagne/10"
        )}
      />
      {subtitle && (
        <motion.p
          {...reveal(0.3, 16)}
          className={clsx("mt-5 max-w-2xl text-lg leading-relaxed text-sand", center && "mx-auto")}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}
