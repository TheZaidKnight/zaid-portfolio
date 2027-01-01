"use client";
import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Runs the page's entrances with GSAP. Elements marked `data-intro` arrive once on load, and
 * elements marked `data-reveal` arrive as they are scrolled to. Headings (`data-title`), bullet lists
 * (`data-list`) and figures (`data-count`) animate every time. Only transform and opacity move.
 * useGSAP reverts every tween and ScrollTrigger when the page is left.
 */
export default function Reveals({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        "[data-intro]",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.07, clearProps: "transform" }
      );

      // Whatever is already on screen stays put, so nothing visible blinks out and back.
      const below = gsap.utils
        .toArray<HTMLElement>("[data-reveal]")
        .filter((element) => element.getBoundingClientRect().top > window.innerHeight * 0.9);
      gsap.set(below, { opacity: 0, y: 28 });

      // Tweens made later, on scroll, still belong to this context and are reverted with it.
      const enter = contextSafe!((batch: Element[]) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          stagger: 0.06,
          overwrite: true,
          clearProps: "transform",
        });
      });
      ScrollTrigger.batch(below, { start: "top 90%", once: true, onEnter: enter });

      // Text keeps moving each time it is scrolled to: it resets once it has left below the screen.
      const replay = (trigger: Element) => ({ trigger, start: "top 92%", toggleActions: "play none none reset" });

      gsap.utils.toArray<HTMLElement>("[data-title]").forEach((title) => {
        gsap.fromTo(
          title.querySelectorAll("[data-word]"),
          { yPercent: 115 },
          { yPercent: 0, duration: 0.8, delay: 0.1, ease: "power4.out", stagger: 0.06, scrollTrigger: replay(title) }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-list]").forEach((list) => {
        gsap.fromTo(
          list.children,
          { opacity: 0, x: -28 },
          { opacity: 1, x: 0, duration: 0.6, delay: 0.2, ease: "power3.out", stagger: 0.18, scrollTrigger: replay(list) }
        );
      });

      // Figures count up from zero, keeping any words around the number, as in "6 of 6".
      const figures = gsap.utils.toArray<HTMLElement>("[data-count]").map((element) => {
        const text = element.textContent ?? "";
        const end = parseInt(text, 10);
        const count = { value: 0 };
        gsap.to(count, {
          value: end,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: replay(element),
          onUpdate: () => {
            element.textContent = text.replace(String(end), String(Math.round(count.value)));
          },
        });
        element.textContent = text.replace(String(end), "0");
        return { element, text };
      });

      return () => figures.forEach(({ element, text }) => (element.textContent = text));
    },
    { scope }
  );

  return <div ref={scope}>{children}</div>;
}
