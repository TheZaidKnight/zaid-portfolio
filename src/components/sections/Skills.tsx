"use client";
import { Cloud, Code2, Server, ShieldCheck } from "lucide-react";
import Badges from "@/components/ui/Badges";
import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { focuses } from "@/data/profile";

const ICONS = { frontend: Code2, backend: Server, cloud: Cloud, testing: ShieldCheck };

export default function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-60 top-0 h-[46rem] w-[46rem] bg-[radial-gradient(closest-side,rgba(200,121,44,0.13),transparent)]"
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading title="Skills" />
        <div className="grid gap-7 md:grid-cols-2">
          {focuses.map(({ id, title, description, skills }, i) => {
            const Icon = ICONS[id];
            return (
              <GlassCard key={id} delay={i * 0.12} className="group/card flex flex-col gap-4">
                <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-burnt/50 bg-burnt/15 text-burnt-bright transition duration-300 group-hover/card:-rotate-6 group-hover/card:scale-110 group-hover/card:border-champagne/70 group-hover/card:text-champagne motion-reduce:scale-none motion-reduce:rotate-none">
                  <Icon size={22} aria-hidden />
                </div>
                <h3 className="font-display text-xl font-semibold text-champagne">{title}</h3>
                </div>
                <p className="text-[15px] leading-relaxed text-ivory">{description}</p>
                <div>
                  <Badges items={skills} />
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
