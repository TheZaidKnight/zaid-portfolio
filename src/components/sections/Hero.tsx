"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Castle, MessageSquare } from "lucide-react";
import Badges from "@/components/ui/Badges";
import { GithubIcon } from "@/components/ui/BrandIcons";
import ButtonLink from "@/components/ui/ButtonLink";
import { education, experience, profile, socials } from "@/data/profile";
import { EASE, reveal } from "@/lib/motion";
import { preloadSanctum } from "@/lib/preloadSanctum";
import { SANCTUM_HASH } from "@/lib/sanctum";
import SanctumPreview from "./SanctumPreview";

const [firstName, ...otherNames] = profile.name.split(" ");
const github = socials.find(({ id }) => id === "github");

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
  const glow3Y = useTransform(scrollYProgress, [0, 1], drift("20%"));
  const textY = useTransform(scrollYProgress, [0, 1], drift("14%"));
  const textOpacity = useTransform(scrollYProgress, [0.1, 0.7], [1, 0]);
  const pictureY = useTransform(scrollYProgress, [0, 1], drift("-7%"));

  return (
    <section id="hero" ref={ref} className="relative overflow-hidden">
      {/* ── Firelight: three slow glows that drift at different speeds ── */}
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
        <motion.div
          style={{ y: glow3Y }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute -bottom-40 left-1/3 h-[32rem] w-[32rem] bg-[radial-gradient(closest-side,rgba(244,217,160,0.1),transparent)]"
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
                className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xl font-medium text-ivory sm:text-2xl"
              >
                {profile.roles[0]}
                <span className="font-display border-burnt text-base font-medium text-sand sm:border-l sm:pl-4 sm:text-lg">
                  {profile.handle}
                </span>
              </motion.p>
              <motion.p variants={item} className="mt-6 max-w-xl text-lg leading-relaxed text-ivory">
                {profile.pitch}
              </motion.p>
              <motion.div variants={item} className="mt-5">
                <Badges items={profile.coreStack} />
              </motion.div>

              <motion.div variants={item} className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-start">
                <ButtonLink href="#projects" size="lg" magnetic>
                  Explore 2D Portfolio
                  <ArrowDown
                    size={18}
                    aria-hidden
                    className="transition-transform duration-300 group-hover/button:translate-y-1"
                  />
                </ButtonLink>
                <div className="flex flex-col gap-2 text-center">
                  <ButtonLink
                    href={SANCTUM_HASH}
                    variant="outline"
                    size="lg"
                    magnetic
                    aria-describedby="sanctum-note"
                    onPointerEnter={preloadSanctum}
                    className="ember-pulse"
                  >
                    <Castle
                      size={18}
                      aria-hidden
                      className="transition-transform duration-300 group-hover/button:-rotate-6 group-hover/button:scale-110"
                    />
                    Enter 3D Sanctum
                  </ButtonLink>
                  <p id="sanctum-note" className="text-[13px] text-sand">
                    Interactive RPG mode · Optional
                  </p>
                </div>
              </motion.div>

              <motion.div variants={item} className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
                <a href="#chat" className={TEXT_LINK}>
                  <MessageSquare
                    size={16}
                    aria-hidden
                    className="text-burnt-bright transition-transform duration-300 group-hover/text:-rotate-12 group-hover/text:scale-110"
                  />
                  <span className="underline decoration-burnt underline-offset-4 group-hover/text:decoration-champagne">
                    Have a question? Ask the AI assistant
                  </span>
                </a>
                {github && (
                  <a href={github.href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                    <GithubIcon size={16} />
                    GitHub
                  </a>
                )}
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div style={{ y: pictureY }}>
            <SanctumPreview />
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

      <motion.div
        aria-hidden
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-x-0 bottom-5 flex justify-center text-burnt-bright"
      >
        <ArrowDown size={18} />
      </motion.div>
    </section>
  );
}
