"use client";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile, socials } from "@/data/profile";
import { SPRING, reveal } from "@/lib/motion";

const ICONS = { github: GithubIcon, linkedin: LinkedinIcon, email: Mail };
/** Email first, as most recruiters will want that one. */
const WAYS = [...socials].sort((a, b) => Number(b.id === "email") - Number(a.id === "email"));

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden bg-mocha py-20 lg:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 -top-40 h-[40rem] w-[40rem] bg-[radial-gradient(closest-side,rgba(30,23,17,0.45),transparent)]"
      />
      <div className="relative mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <SectionHeading
          title="Contact"
          subtitle={`${profile.availability}. Email is the quickest way to reach me about a role or a project.`}
        />
        <ul className="space-y-3">
          {WAYS.map(({ id, label, href, display }, i) => {
            const Icon = ICONS[id];
            return (
              <motion.li key={id} {...reveal(i * 0.1, 24)}>
                <motion.a
                  href={href}
                  target={id === "email" ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  whileHover={{ x: 6 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING}
                  className="gold-edge group/way flex items-center gap-4 rounded-lg border border-champagne/25 bg-espresso/60 px-5 py-4 text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
                >
                  <span className="text-champagne transition-transform duration-300 group-hover/way:scale-110">
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-sand">{label}</span>
                    <span className="block break-words font-semibold">{display}</span>
                  </span>
                  <ArrowUpRight
                    size={20}
                    aria-hidden
                    className="shrink-0 text-champagne transition-transform duration-300 group-hover/way:-translate-y-0.5 group-hover/way:translate-x-0.5"
                  />
                </motion.a>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
