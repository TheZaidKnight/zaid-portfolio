"use client";
import type { CSSProperties, PointerEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { SPRING } from "@/lib/motion";
import { preloadSanctum } from "@/lib/preloadSanctum";
import { SANCTUM_HASH } from "@/lib/sanctum";
import sanctumPreview from "../../../public/sanctum-preview.jpg";

/** The most the card leans, in degrees. */
const TILT = 9;
const TILT_SPRING = { stiffness: 150, damping: 18 };

/** Embers that rise through the picture. Fixed values, so the server and browser draw the same ones. */
const EMBERS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 9) % 97}%`,
  size: 2 + (i % 3),
  sway: `${((i * 29) % 50) - 25}px`,
  seconds: 7 + ((i * 5) % 7),
  // Negative delays start each ember partway up, so the air is never empty.
  delay: -((i * 2.3) % 13),
}));

/**
 * A living picture of the Sanctum: a still image that drifts and leans toward the mouse under
 * firelight and embers. All of it is CSS and transforms, so no 3D loads until someone goes in.
 */
export default function SanctumPreview() {
  const reducedMotion = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), TILT_SPRING);
  const rotateY = useSpring(useMotionValue(0), TILT_SPRING);

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 2 * TILT);
    rotateX.set((0.5 - (event.clientY - box.top) / box.height) * 2 * TILT);
  };
  const settle = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    // The pointer is measured against this still frame, as the card itself moves.
    <div onPointerEnter={preloadSanctum} onPointerMove={lean} onPointerLeave={settle}>
      {/* The same link as the button above it, so it is left out for keyboards and screen readers. */}
      <motion.a
        href={SANCTUM_HASH}
        tabIndex={-1}
        aria-hidden
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRING}
        className="relative block overflow-hidden rounded-[2rem] border-4 border-espresso"
      >
        <span className="relative block aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image
            src={sanctumPreview}
            alt=""
            fill
            placeholder="blur"
            quality={90}
            sizes="(min-width: 1152px) 1300px, 130vw"
            className="preview-drift object-cover"
          />
          <span className="preview-shimmer absolute -inset-1/4 bg-[radial-gradient(closest-side,rgba(219,143,66,0.34),rgba(200,121,44,0.1)_55%,transparent)] mix-blend-screen" />
          <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(30,23,17,0.5))]" />
          {EMBERS.map(({ left, size, sway, seconds, delay }) => (
            <span
              key={left}
              className="preview-ember absolute bottom-0 h-full"
              style={
                {
                  left,
                  "--sway": sway,
                  animationDuration: `${seconds}s`,
                  animationDelay: `${delay}s`,
                } as CSSProperties
              }
            >
              <span
                className="absolute bottom-0 rounded-full bg-burnt-bright shadow-[0_0_8px_2px_rgba(219,143,66,0.75)]"
                style={{ width: size, height: size }}
              />
            </span>
          ))}
        </span>
      </motion.a>
    </div>
  );
}
