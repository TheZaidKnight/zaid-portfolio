"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lock } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Counted in the Nexus CRM repository. */
const SUITES = [
  { name: "Jest unit", count: 11 },
  { name: "Python API", count: 4 },
  { name: "Playwright E2E", count: 3 },
];
const TABLES = ["profiles", "workspaces", "workspace_members", "customers", "customer_notes", "audit_logs"];
const MOST = Math.max(...SUITES.map(({ count }) => count));

/** Tests by suite as bars that grow into place, and the protected tables as a grid. */
export default function TestBars() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const grow = { trigger: scope.current, start: "top 75%", once: true };
      gsap.from("[data-bar]", { scaleY: 0, transformOrigin: "bottom", duration: 0.9, stagger: 0.15, ease: "power3.out", scrollTrigger: grow });
      gsap.from("[data-table]", { opacity: 0, y: 12, duration: 0.4, stagger: 0.08, scrollTrigger: grow });
    },
    { scope }
  );

  return (
    <div ref={scope} className="grid gap-6 md:grid-cols-2">
      <figure className="rounded-3xl bg-espresso p-6 text-ivory sm:p-8">
        <figcaption className="text-lg font-bold text-champagne">Tests by suite</figcaption>
        <ul className="mt-6 flex h-56 items-end gap-4">
          {SUITES.map(({ name, count }) => (
            <li key={name} className="flex h-full flex-1 flex-col justify-end text-center">
              <span className="text-2xl font-extrabold text-champagne">{count}</span>
              <span data-bar className="mt-2 block rounded-t-xl bg-burnt" style={{ height: `${(count / MOST) * 70}%` }} />
              <span className="mt-2 text-xs font-semibold text-sand">{name}</span>
            </li>
          ))}
        </ul>
      </figure>
      <figure className="rounded-3xl bg-ivory p-6 sm:p-8">
        <figcaption className="text-lg font-bold">Row Level Security on every table</figcaption>
        <ul className="mt-6 grid grid-cols-2 gap-3">
          {TABLES.map((table) => (
            <li key={table} data-table className="flex items-center gap-2 rounded-xl border-2 border-espresso px-3 py-3 text-sm font-semibold">
              <Lock size={16} aria-hidden className="shrink-0" />
              <span className="min-w-0 break-words">{table}</span>
            </li>
          ))}
        </ul>
      </figure>
    </div>
  );
}
