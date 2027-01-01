"use client";
import Words from "@/components/ui/Words";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { clsx } from "clsx";
import ProjectImage from "@/components/ui/ProjectImage";
import SectionHeading from "@/components/ui/SectionHeading";
import { GITHUB_URL } from "@/data/profile";
import { projects, type Project } from "@/data/projects";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Selected work: rows on the left, and on the right a card that follows whichever row is current. */
export default function Projects() {
  const scope = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row, i) =>
        ScrollTrigger.create({
          trigger: row,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: ({ isActive }) => isActive && setActive(i),
        })
      );
    },
    { scope }
  );

  return (
    <section id="projects" ref={scope} className="bg-espresso py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading title="Selected work" />

        <div className="lg:grid lg:grid-cols-[5fr_6fr] lg:gap-14">
          <ol>
            {projects.map((project, i) => (
              <li
                key={project.id}
                data-row
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="border-t border-mocha py-10 lg:flex lg:min-h-[48vh] lg:flex-col lg:justify-center"
              >
                <a
                  href={`#${project.id}`}
                  className="group/row block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-burnt"
                >
                  <h3 data-title
                    className={clsx(
                      "flex items-center justify-between gap-4 text-4xl font-extrabold tracking-[-0.03em] transition-colors duration-300 sm:text-5xl",
                      active === i ? "text-champagne" : "text-ivory lg:text-sand"
                    )}
                  >
                    <Words text={project.title} />
                    <ArrowUpRight
                      size={32}
                      aria-hidden
                      className="shrink-0 text-burnt transition-transform duration-300 group-hover/row:-translate-y-1 group-hover/row:translate-x-1"
                    />
                  </h3>
                  <p className="mt-3 text-lg font-semibold text-ivory">{project.tagline}</p>
                  <p className="mt-2 leading-relaxed text-sand">{project.description}</p>
                </a>
                <div className="mt-6 lg:hidden">
                  <Card project={project} />
                </div>
              </li>
            ))}
          </ol>

          {/* The same facts as the rows and case studies, drawn, so screen readers skip it. */}
          <div aria-hidden className="hidden lg:block">
            <div className="sticky top-28 grid">
              {projects.map((project, i) => (
                <div
                  key={project.id}
                  className={clsx(
                    "col-start-1 row-start-1 transition duration-500 ease-out motion-reduce:transition-none",
                    active === i ? "opacity-100" : "pointer-events-none translate-y-6 scale-[0.97] opacity-0"
                  )}
                >
                  <Card project={project} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-block font-semibold text-champagne underline decoration-burnt decoration-2 underline-offset-8"
        >
          More on GitHub
        </a>
      </div>
    </section>
  );
}

/** A screenshot over a live diagram of how a request travels through the project. */
function Card({ project }: { project: Project }) {
  return (
    <div className="rounded-[2rem] bg-burnt p-5 text-espresso sm:p-7">
      <div className="relative aspect-[19/10] overflow-hidden rounded-2xl border-4 border-espresso">
        <ProjectImage project={project} sizes="(min-width: 1024px) 560px, 100vw" />
      </div>
      <ol className="mt-5">
        {project.architecture.map((step, i) => (
          <li key={step}>
            {i > 0 && (
              <span className="relative ml-6 block h-4 w-0.5 bg-espresso/40">
                <span className="flow-dot absolute -left-[3px] top-0 h-2 w-2 rounded-full bg-ivory" style={{ animationDelay: `${i * 0.3}s` }} />
              </span>
            )}
            <span className="block rounded-full bg-espresso px-5 py-2 text-sm font-semibold text-champagne">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
