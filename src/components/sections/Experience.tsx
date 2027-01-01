"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { certifications, education, experience } from "@/data/profile";
import { reveal } from "@/lib/motion";

export default function Experience() {
  return (
    <section id="experience" className="relative py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading title="Experience" />

        <div className="grid gap-7 lg:grid-cols-3">
          <GlassCard className="lg:col-span-2">
            <h3 className="font-display mb-7 text-2xl font-semibold text-champagne">Work</h3>
            <div className="space-y-9">
              {experience.map(({ role, organization, location, period, highlights }, i) => (
                <Entry
                  key={`${organization}-${role}`}
                  delay={0.15 + i * 0.12}
                  period={period}
                  title={role}
                  place={`${organization}, ${location}`}
                >
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ivory marker:text-burnt-bright">
                    {highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </Entry>
              ))}
            </div>
          </GlassCard>

          <GlassCard delay={0.12}>
            <h3 className="font-display mb-7 text-2xl font-semibold text-champagne">Education</h3>
            <div className="space-y-9">
              {education.map(({ institution, qualification, location, period }, i) => (
                <Entry
                  key={institution}
                  delay={0.25 + i * 0.12}
                  period={period}
                  title={qualification}
                  place={`${institution}, ${location}`}
                />
              ))}
            </div>
            {certifications.length > 0 && (
              <>
                <h3 className="font-display mb-7 mt-10 text-2xl font-semibold text-champagne">Certifications</h3>
                <div className="space-y-9">
                  {certifications.map(({ title, issuer, year }, i) => (
                    <Entry key={title} delay={i * 0.12} period={year} title={title} place={issuer} />
                  ))}
                </div>
              </>
            )}
          </GlassCard>
        </div>
      </div>
    </section>
  );
}

interface EntryProps {
  delay: number;
  period?: string;
  title: string;
  place: string;
  children?: ReactNode;
}

/** One job or qualification on the timeline. Its marker lights up on hover. */
function Entry({ delay, period, title, place, children }: EntryProps) {
  return (
    <motion.div
      {...reveal(delay, 24)}
      className="group/entry relative border-l border-mocha pl-6 transition-colors duration-300 hover:border-burnt"
    >
      <span
        aria-hidden
        className="absolute -left-[5px] top-2 h-[9px] w-[9px] rotate-45 border border-burnt-bright bg-espresso transition duration-300 group-hover/entry:scale-125 group-hover/entry:bg-burnt-bright group-hover/entry:shadow-[0_0_12px_rgba(219,143,66,0.9)]"
      />
      {period && <p className="text-sm text-sand">{period}</p>}
      <h4 className="mt-0.5 text-lg font-semibold text-ivory">{title}</h4>
      <p className="text-champagne">{place}</p>
      {children}
    </motion.div>
  );
}
