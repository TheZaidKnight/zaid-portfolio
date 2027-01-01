"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Box, FileText, MessageSquare } from "lucide-react";
import Badges from "@/components/ui/Badges";
import { GithubIcon } from "@/components/ui/BrandIcons";
import ButtonLink from "@/components/ui/ButtonLink";
import { projects } from "@/data/projects";
import { education, experience, GITHUB_URL, profile, proof } from "@/data/profile";
import { EASE, reveal } from "@/lib/motion";
import { preloadSanctum } from "@/lib/preloadSanctum";
import { SANCTUM_HASH } from "@/lib/sanctum";

const [firstName, ...otherNames] = profile.name.split(" ");

const [job] = experience;
const [degree] = education;
const FACTS = [
  { label: "Currently", value: `${job.role}, ${job.organization}`, detail: job.period },
  { label: "Education", value: degree.qualification, detail: `FAST-NUCES, ${degree.period}` },
  { label: "Based in", value: job.location, detail: null },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};
const item = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const TEXT_LINK =
  "group/text inline-flex items-center gap-2 text-[15px] text-sand transition-colors duration-200 hover:text-champagne focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = (distance: string) => ["0%", reducedMotion ? "0%" : distance];

  const glow1Y = useTransform(scrollYProgress, [0, 1], drift("40%"));
  const glow2Y = useTransform(scrollYProgress, [0, 1], drift("-30%"));
  const textY = useTransform(scrollYProgress, [0, 1], drift("14%"));
  const textOpacity = useTransform(scrollYProgress, [0.1, 0.7], [1, 0]);
  const pictureY = useTransform(scrollYProgress, [0, 1], drift("-7%"));

  return (
    <section id="hero" ref={ref} className="relative overflow-hidden">
      {/* ── Firelight: two slow glows that drift at different speeds ── */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <motion.div
          style={{ y: glow1Y }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.55, 0.85, 0.55] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-40 -top-24 h-[44rem] w-[44rem] bg-[radial-gradient(closest-side,rgba(200,121,44,0.34),transparent)]"
        />
        <motion.div
          style={{ y: glow2Y }}
          animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -right-32 top-0 h-[42rem] w-[42rem] bg-[radial-gradient(closest-side,rgba(219,143,66,0.3),transparent)]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(var(--color-champagne)_1px,transparent_1px),linear-gradient(90deg,var(--color-champagne)_1px,transparent_1px)] bg-[size:60px_60px] opacity-[0.03]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <motion.div style={{ y: textY, opacity: textOpacity }}>
            <motion.div variants={container} initial="hidden" animate="show">
              <motion.p variants={item} className="flex items-center gap-3 text-[15px] font-medium text-champagne">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-burnt-bright opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-burnt-bright" />
                </span>
                {profile.availability}
              </motion.p>
              <motion.h1
                variants={item}
                className="font-display mt-4 text-[clamp(2.75rem,7vw,5rem)] font-semibold leading-[1.05] text-champagne"
              >
                {firstName} <span className="gold-text">{otherNames.join(" ")}</span>
              </motion.h1>
              <motion.p
                variants={item}
                className="mt-4 text-2xl font-semibold text-ivory sm:text-3xl"
              >
                {profile.roles[0]}
              </motion.p>
              <motion.p variants={item} className="mt-6 max-w-xl text-lg leading-relaxed text-ivory">
                {profile.pitch}
              </motion.p>
              <motion.div variants={item} className="mt-5">
                <Badges items={profile.coreStack} />
              </motion.div>

              <motion.div variants={item} className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-start">
                <ButtonLink href="#projects" size="lg" magnetic>
                  View projects
                  <ArrowDown
                    size={18}
                    aria-hidden
                    className="transition-transform duration-300 group-hover/button:translate-y-1"
                  />
                </ButtonLink>
                <ButtonLink href="/resume" variant="outline" size="lg" magnetic>
                  <FileText size={18} aria-hidden />
                  View resume
                </ButtonLink>
              </motion.div>

              <motion.div variants={item} className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
                <a href="#chat" className={TEXT_LINK}>
                  <MessageSquare
                    size={16}
                    aria-hidden
                    className="text-burnt-bright transition-transform duration-300 group-hover/text:-rotate-12 group-hover/text:scale-110"
                  />
                  <span className="underline decoration-burnt underline-offset-4 group-hover/text:decoration-champagne">
                    Ask the AI assistant
                  </span>
                </a>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                  <GithubIcon size={16} />
                  GitHub
                </a>
                <a href={SANCTUM_HASH} onPointerEnter={preloadSanctum} className={TEXT_LINK}>
                  <Box size={16} aria-hidden className="text-burnt-bright" />
                  Interactive 3D View · Optional
                </a>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div style={{ y: pictureY }}>
            <Proof />
          </motion.div>
        </div>

        <dl className="mt-14 grid gap-8 sm:grid-cols-3">
          {FACTS.map(({ label, value, detail }, i) => (
            <motion.div
              key={label}
              {...reveal(i * 0.12, 24)}
              className="border-l-2 border-mocha pl-5 transition-colors duration-300 hover:border-burnt-bright"
            >
              <dt className="text-sm text-sand">{label}</dt>
              <dd className="mt-1">
                <span className="block font-semibold text-ivory">{value}</span>
                {detail && <span className="text-[15px] text-sand">{detail}</span>}
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>

    </section>
  );
}

const proofProject = projects.find(({ id }) => id === proof.projectId);

/** Checkable engineering figures, beside the introduction. */
function Proof() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.5, ease: EASE } }}
      className="gold-edge rounded-lg border border-mocha bg-espresso-raised p-6 sm:p-7"
    >
      <p className="text-sm text-sand">
        Tested and secured:{" "}
        <a
          href={`#${proof.projectId}`}
          className="font-medium text-champagne underline decoration-burnt underline-offset-4 hover:decoration-champagne focus-visible:outline-2 focus-visible:outline-champagne"
        >
          {proofProject?.title}
        </a>
      </p>
      <dl className="mt-5 space-y-5">
        {proof.figures.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse border-t border-mocha pt-4">
            <dt className="text-[15px] leading-snug text-ivory">{label}</dt>
            <dd className="text-3xl font-semibold text-champagne">{value}</dd>
          </div>
        ))}
      </dl>
    </motion.div>
  );
}
