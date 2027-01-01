import { BrainCircuit, Database, Monitor, Server, ShieldCheck } from "lucide-react";
import { clsx } from "clsx";
import SectionHeading from "@/components/ui/SectionHeading";
import { focuses } from "@/data/profile";

const ICONS = { ai: BrainCircuit, frontend: Monitor, backend: Server, data: Database, cloud: ShieldCheck };

export default function Skills() {
  return (
    <section id="skills" className="bg-espresso py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading title="Skills" subtitle="Filled pills are the ones I reach for first." />
        <dl className="border-t border-mocha">
          {focuses.map(({ id, title, description, skills, strongest }) => {
            const Icon = ICONS[id];
            return (
              <div key={id} data-reveal className="grid gap-5 border-b border-mocha py-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
                <dt className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-burnt text-espresso">
                    <Icon size={22} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-2xl font-extrabold tracking-[-0.02em] text-champagne">{title}</span>
                    <span className="mt-1 block max-w-[44ch] text-[15px] leading-relaxed text-sand">{description}</span>
                  </span>
                </dt>
                <dd>
                  <ul className="flex flex-wrap gap-2.5">
                    {[...strongest, ...skills.filter((skill) => !strongest.includes(skill))].map((skill) => (
                      <li
                        key={skill}
                        className={clsx(
                          "rounded-full border px-4 py-1.5 font-semibold",
                          strongest.includes(skill) ? "border-burnt bg-burnt text-espresso" : "border-mocha text-ivory"
                        )}
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
