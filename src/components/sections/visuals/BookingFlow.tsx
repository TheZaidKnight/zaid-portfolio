"use client";
import { useRef } from "react";
import { CalendarCheck, LayoutDashboard, MessageCircle } from "lucide-react";
import { useLoop } from "./useLoop";

const STAGES = [
  { icon: MessageCircle, title: "Patient on WhatsApp", lines: ["“Can I come Tuesday?”", "“Yes, 10:30 is free.”"] },
  { icon: CalendarCheck, title: "Booking", lines: ["Tue, 10:30", "Confirmation sent"] },
  { icon: LayoutDashboard, title: "Clinic dashboard", lines: ["10:30 New patient", "11:00 Cleaning"] },
];

/** An appointment passing from the patient's message to the clinic's screen. */
export default function BookingFlow() {
  const scope = useRef<HTMLElement>(null);

  useLoop(scope, (timeline) => {
    timeline.set("[data-lit], [data-pulse]", { opacity: 0 });
    gsapStages(timeline);
  });

  return (
    <figure ref={scope}>
      <ol className="grid gap-10 md:grid-cols-3">
        {STAGES.map(({ icon: Icon, title, lines }, i) => (
          <li key={title} className="relative">
            {i > 0 && (
              // The wire from the stage before: down the gap on phones, across it on wider screens.
              <span aria-hidden className="absolute -top-10 left-8 h-10 w-0.5 bg-mocha md:-left-10 md:top-1/2 md:h-0.5 md:w-10">
                <span data-pulse={i} className="absolute -left-[5px] -top-1.5 h-3 w-3 rounded-full bg-burnt md:-top-[5px] md:left-0" />
              </span>
            )}
            <div className="relative h-full rounded-3xl border border-mocha bg-espresso-raised p-6">
              <span data-lit={i} aria-hidden className="absolute inset-0 rounded-3xl border-2 border-burnt bg-burnt/10" />
              <Icon size={28} aria-hidden className="relative text-burnt" />
              <p className="relative mt-4 text-xl font-bold text-champagne">{title}</p>
              {lines.map((line) => (
                <p key={line} className="relative mt-2 rounded-xl bg-espresso px-3 py-2 text-sm text-ivory">
                  {line}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-sm text-sand">Illustration of the appointment flow, with sample messages.</figcaption>
    </figure>
  );
}

function gsapStages(timeline: gsap.core.Timeline) {
  const wide = window.matchMedia("(min-width: 768px)").matches;
  STAGES.forEach((_, i) => {
    if (i > 0) {
      timeline
        .set(`[data-pulse="${i}"]`, { opacity: 1, x: 0, y: 0 })
        .to(`[data-pulse="${i}"]`, { [wide ? "x" : "y"]: 40, duration: 0.6, ease: "none" })
        .set(`[data-pulse="${i}"]`, { opacity: 0 });
    }
    timeline.to(`[data-lit="${i}"]`, { opacity: 1, duration: 0.4 }).to({}, { duration: 0.6 });
  });
}
