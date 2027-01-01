import { ArrowRight } from "lucide-react";

/** The parts of a system in the order a request passes through them. */
export default function Architecture({ steps }: { steps: string[] }) {
  return (
    <ol aria-label="Architecture" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-ivory">
      {steps.map((step, i) => (
        <li key={step} className="flex items-center gap-2">
          {i > 0 && <ArrowRight size={14} aria-hidden className="shrink-0 text-burnt-bright" />}
          {step}
        </li>
      ))}
    </ol>
  );
}
