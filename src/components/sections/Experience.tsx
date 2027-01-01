"use client";
import Words from "@/components/ui/Words";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clsx } from "clsx";
import SectionHeading from "@/components/ui/SectionHeading";
import { certifications, education, experience } from "@/data/profile";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STEPS = [
  { name: "Requirements", detail: "Agree what it has to do" },
  { name: "Architecture", detail: "Data model and APIs" },
  { name: "Backend & AI", detail: "FastAPI, Node.js, RAG" },
  { name: "Testing & CI/CD", detail: "Playwright, Jest, GitHub Actions" },
  { name: "Deployment", detail: "Docker, Vercel, live debugging" },
];

const [degree, ...schooling] = education;
const ROLES = [
  ...experience.map(({ role, organization, location, period, highlights, url }) => ({
    title: organization,
    url,
    role: `${role}, ${location}`,
    period,
    points: highlights,
  })),
  { title: "FAST-NUCES", role: degree.qualification, period: degree.period, points: [] as string[], url: undefined },
];

export default function Experience() {
  const scope = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia(scope);
      // The amber fill follows the scroll: across on wide screens, down on narrow ones.
      const fill = (query: string, axis: "scaleX" | "scaleY") =>
        media.add(`${query} and (prefers-reduced-motion: no-preference)`, () => {
          gsap.fromTo(
            `[data-fill="${axis}"]`,
            { [axis]: 0 },
            { [axis]: 1, ease: "none", scrollTrigger: { trigger: "[data-pipeline]", start: "top 80%", end: "bottom 45%", scrub: 0.4 } }
          );
        });
      fill("(min-width: 1024px)", "scaleX");
      fill("(max-width: 1023px)", "scaleY");
    },
    { scope }
  );

  return (
    <section id="experience" ref={scope} className="bg-ivory py-24 text-espresso lg:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading title="Experience" subtitle="How I take a feature from a request to production." tone="light" />

        <div data-pipeline className="relative">
          <span aria-hidden className="absolute bottom-0 left-0 top-0 w-2 overflow-hidden rounded-full bg-mocha/20 lg:bottom-auto lg:right-0 lg:h-2 lg:w-auto">
            <span data-fill="scaleX" className="hidden h-full origin-left bg-burnt lg:block" />
            <span data-fill="scaleY" className="block h-full origin-top bg-burnt lg:hidden" />
          </span>
          <ol className="grid gap-3 pl-7 lg:grid-cols-5 lg:pl-0 lg:pt-7" onPointerLeave={() => setHovered(null)}>
            {STEPS.map(({ name, detail }, i) => (
              <li
                key={name}
                onPointerEnter={() => setHovered(i)}
                className={clsx(
                  "rounded-2xl border p-4 transition duration-200",
                  hovered === i ? "-translate-y-1 border-burnt bg-burnt" : "border-mocha/30"
                )}
              >
                <p className="text-lg font-bold leading-tight">{name}</p>
                <p className={clsx("mt-1 text-sm", hovered === i ? "text-espresso" : "text-mocha")}>{detail}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20">
          {ROLES.map(({ title, role, period, points, url }) => (
            <div key={title} data-reveal className="grid gap-4 border-t-2 border-espresso py-8 lg:grid-cols-[5fr_6fr] lg:gap-14">
              <div>
                <h3 data-title className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                  <Words text={title} />
                </h3>
                <p className="mt-2 font-semibold">{role}</p>
                <p className="text-mocha">{period}</p>
                {url && (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold underline decoration-burnt decoration-2 underline-offset-4">
                    Visit {title}
                  </a>
                )}
              </div>
              {points.length > 0 && (
                <ul data-list className="list-disc space-y-2 self-center pl-5 leading-relaxed marker:text-burnt">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <ul data-reveal className="flex flex-wrap gap-3 border-t-2 border-espresso pt-8">
          {certifications.map(({ title }) => (
            <li key={title} className="rounded-full bg-espresso px-4 py-2 text-sm font-semibold text-champagne">
              {title}
            </li>
          ))}
          {schooling.map(({ qualification, period }) => (
            <li key={qualification} className="rounded-full border border-mocha/40 px-4 py-2 text-sm font-semibold">
              {qualification}, {period}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
