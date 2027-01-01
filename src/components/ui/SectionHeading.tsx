"use client";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
}

export default function SectionHeading({ title, subtitle }: SectionHeadingProps) {
  return (
    <div className="mb-10">
      <motion.h2
        {...reveal(0, 20)}
        className="font-display text-3xl font-semibold leading-tight text-champagne sm:text-4xl"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          {...reveal(0.1, 16)}
          className="mt-4 max-w-2xl text-lg leading-relaxed text-sand"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}
