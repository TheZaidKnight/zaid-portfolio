"use client";
import { useRef } from "react";
import { Bug, Gauge, Pizza } from "lucide-react";
import { useLoop } from "./useLoop";

// `hit` marks the line the level is about: the bug, the wrong output, the value past the boundary.
const LEVELS = [
  { icon: Bug, title: "Bug Hunt", concept: "Exploratory testing", lines: [{ text: "Sofa: looks fine" }, { text: "Floating chair: bug found", hit: true }] },
  { icon: Pizza, title: "Order Up!", concept: "Input / output testing", lines: [{ text: "Expected: basil, cheese" }, { text: "Cooked: cheese only. Fail", hit: true }] },
  { icon: Gauge, title: "Reactor Watch", concept: "Boundary value analysis", lines: [{ text: "79% and 80%: safe" }, { text: "81%: critical, open the valve", hit: true }] },
];

/** The three levels of World 1, each catching its defect in turn. */
export default function WorldOne() {
  const scope = useRef<HTMLElement>(null);

  useLoop(scope, (timeline) => {
    timeline.set("[data-lit]", { opacity: 0 });
    LEVELS.forEach((_, i) => {
      timeline
        .to(`[data-lit="${i}"]`, { opacity: 1, duration: 0.4 })
        .fromTo(`[data-hit="${i}"]`, { scale: 1 }, { scale: 1.06, duration: 0.25, yoyo: true, repeat: 1 })
        .to({}, { duration: 0.6 });
    });
  });

  return (
    <figure ref={scope}>
      <ol className="grid gap-6 md:grid-cols-3">
        {LEVELS.map(({ icon: Icon, title, concept, lines }, i) => (
          <li key={title} className="relative rounded-3xl border border-mocha bg-espresso-raised p-6">
            <span data-lit={i} aria-hidden className="absolute inset-0 rounded-3xl border-2 border-burnt bg-burnt/10" />
            <Icon size={28} aria-hidden className="relative text-burnt" />
            <p className="relative mt-4 text-xl font-bold text-champagne">{title}</p>
            <p className="relative text-sm text-sand">{concept}</p>
            {lines.map(({ text, hit }) => (
              <p
                key={text}
                data-hit={hit ? i : undefined}
                className={`relative mt-2 rounded-xl px-3 py-2 text-sm ${hit ? "bg-burnt font-semibold text-espresso" : "bg-espresso text-ivory"}`}
              >
                {text}
              </p>
            ))}
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-sm text-sand">Illustration of the three World 1 levels, with sample moments.</figcaption>
    </figure>
  );
}
