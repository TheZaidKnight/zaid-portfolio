import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Runs an illustration's looping timeline only while it is on screen. Visitors who ask for less
 * motion see the still drawing. `build` may move transform and opacity only.
 */
export function useLoop(scope: RefObject<HTMLElement | null>, build: (timeline: gsap.core.Timeline) => void) {
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const timeline = gsap.timeline({
        repeat: -1,
        repeatDelay: 1,
        scrollTrigger: { trigger: scope.current, start: "top 85%", end: "bottom 15%", toggleActions: "play pause resume pause" },
      });
      build(timeline);
    },
    { scope }
  );
}
