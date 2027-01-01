"use client";
import { motion } from "framer-motion";
import { Box } from "lucide-react";
import ButtonLink from "@/components/ui/ButtonLink";
import SectionHeading from "@/components/ui/SectionHeading";
import { reveal } from "@/lib/motion";
import { preloadSanctum } from "@/lib/preloadSanctum";
import { SANCTUM_HASH } from "@/lib/sanctum";
import SanctumPreview from "./SanctumPreview";

/** The 3D Sanctum, presented as an extra rather than the main event. */
export default function Bonus3D() {
  return (
    <section id="bonus-3d" className="pb-20 lg:pb-28">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 px-5 sm:px-8 lg:grid-cols-2">
        <div className="max-lg:mb-10">
          <SectionHeading
            title="Bonus: 3D view"
            subtitle="The same portfolio as an interactive WebGL scene, built with React Three Fiber. Everything in it is also on this page."
          />
          <ButtonLink
            href={SANCTUM_HASH}
            variant="outline"
            onPointerEnter={preloadSanctum}
            onFocus={preloadSanctum}
          >
            <Box size={16} aria-hidden />
            Open the 3D view
          </ButtonLink>
        </div>
        <motion.div {...reveal(0.1)}>
          <SanctumPreview />
        </motion.div>
      </div>
    </section>
  );
}
