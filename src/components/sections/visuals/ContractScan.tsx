"use client";
import { useRef } from "react";
import { Search } from "lucide-react";
import { useLoop } from "./useLoop";

/** A made-up contract. The magnifying glass stops on each risky clause and flags it. */
const CLAUSES = [
  { title: "1. Services", text: "The Supplier provides the services listed in Schedule A." },
  { title: "2. Liability", text: "The Client accepts unlimited liability for any claim.", risk: "Uncapped liability" },
  { title: "3. Payment", text: "Invoices are due thirty days after receipt." },
  { title: "4. Renewal", text: "This agreement renews automatically for three years.", risk: "Auto-renewal" },
];

export default function ContractScan() {
  const scope = useRef<HTMLElement>(null);

  useLoop(scope, (timeline) => {
    const root = scope.current!;
    const lens = root.querySelector<HTMLElement>("[data-lens]")!;
    const risks = Array.from(root.querySelectorAll<HTMLElement>("[data-risk]"));
    timeline.set("[data-flag]", { opacity: 0 }).set(lens, { x: 0, y: 0 });
    risks.forEach((risk) => {
      timeline
        .to(lens, { x: () => risk.offsetWidth * 0.55, y: () => risk.offsetTop - lens.offsetTop + 4, duration: 1.1, ease: "power2.inOut" })
        .to(risk.querySelectorAll("[data-flag]"), { opacity: 1, duration: 0.3 })
        .to(lens, { x: () => risk.offsetWidth * 0.1, duration: 0.9, ease: "sine.inOut" });
    });
    timeline.to({}, { duration: 1.2 });
  });

  return (
    <figure ref={scope}>
      <div className="relative overflow-hidden rounded-3xl border border-mocha/30 bg-white/60 p-6 shadow-2xl shadow-mocha/20 sm:p-8">
        <p className="text-sm font-bold tracking-tight">Service Agreement (sample)</p>
        <div className="mt-5 space-y-3">
          {CLAUSES.map(({ title, text, risk }) => (
            <div key={title} {...(risk && { "data-risk": true })} className="relative rounded-xl p-3">
              {risk && <span data-flag className="absolute inset-0 rounded-xl border-2 border-burnt bg-burnt/20" />}
              <p className="relative text-sm font-semibold">{title}</p>
              <p className="relative text-sm leading-relaxed text-mocha">{text}</p>
              {risk && (
                <span data-flag className="absolute -top-2 right-3 rounded-full bg-burnt px-3 py-0.5 text-xs font-bold">
                  Risk: {risk}
                </span>
              )}
            </div>
          ))}
        </div>
        <span
          data-lens
          aria-hidden
          className="pointer-events-none absolute left-6 top-14 flex h-16 w-16 items-center justify-center rounded-full border-4 border-espresso bg-champagne/30"
        >
          <Search size={24} />
        </span>
      </div>
      <figcaption className="mt-3 text-sm text-mocha">Illustration of risk flagging on a sample contract.</figcaption>
    </figure>
  );
}
