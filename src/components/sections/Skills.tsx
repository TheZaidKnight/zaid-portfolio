"use client";
import { BrainCircuit, ChevronRight, Code2, ShieldCheck } from "lucide-react";
import Badges from "@/components/ui/Badges";
import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { focuses } from "@/data/profile";

const ICONS = { mern: Code2, ai: BrainCircuit, qa: ShieldCheck };

export default function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-60 top-0 h-[46rem] w-[46rem] bg-[radial-gradient(closest-side,rgba(200,121,44,0.13),transparent)]"
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          label="Expertise"
          title="Skills"
          subtitle="Full-stack development, applied AI, and the testing that keeps both reliable."
        />
        <div className="grid gap-7 md:grid-cols-3">
          {focuses.map(({ id, title, description, skills }, i) => {
            const Icon = ICONS[id];
            return (
              <GlassCard key={id} delay={i * 0.12} className="group/card flex flex-col gap-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-burnt/50 bg-burnt/15 text-burnt-bright transition duration-300 group-hover/card:-rotate-6 group-hover/card:scale-110 group-hover/card:border-champagne/70 group-hover/card:text-champagne motion-reduce:translate-none motion-reduce:scale-none motion-reduce:rotate-none">
                  <Icon size={22} aria-hidden />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-champagne">{title}</h3>
                  <div
                    aria-hidden
                    className="mt-2 h-0.5 w-10 rounded-full bg-gradient-to-r from-burnt-bright to-transparent transition-[width] duration-500 group-hover/card:w-28"
                  />
                </div>
                <p className="text-[15px] leading-relaxed text-ivory">{description}</p>
                <div className="mt-auto">
                  <Badges items={skills} />
                </div>
                <a
                  href="#projects"
                  aria-label={`See projects using ${title}`}
                  className="group/link inline-flex items-center gap-1 self-start text-sm font-medium text-burnt-bright transition-colors hover:text-champagne focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
                >
                  See the projects
                  <ChevronRight
                    size={16}
                    aria-hidden
                    className="transition-transform duration-300 group-hover/link:translate-x-1"
                  />
                </a>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
