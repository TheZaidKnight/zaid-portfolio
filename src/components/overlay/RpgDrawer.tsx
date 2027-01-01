"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Mail,
  ScrollText,
  Send,
  Shield,
  Sword,
  X,
  type LucideIcon,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import ProjectImage from "@/components/ui/ProjectImage";
import type { HotspotId } from "@/components/scene/hotspots";
import { certifications, education, experience, focuses, profile, socials, stats } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import { BronzeTags, GrimoireOrnaments, GrimoireTabs, RuneList, WaxSeal } from "./grimoire";

const PANELS: Record<HotspotId, { icon: LucideIcon; title: string; subtitle: string }> = {
  about: { icon: Sword, title: "The Oathblade", subtitle: "About & Skills" },
  projects: { icon: ScrollText, title: "Quest Log", subtitle: "Projects" },
  experience: { icon: Award, title: "Hall of Deeds", subtitle: "Experience & Education" },
  contact: { icon: Send, title: "Sending Stone", subtitle: "Contact" },
};

const socialIcons = { github: GithubIcon, linkedin: LinkedinIcon, email: Mail };

interface RpgDrawerProps {
  active: HotspotId | null;
  /** The contract shown in the Quest Log. */
  projectId: string;
  onProjectChange: (id: string) => void;
  onClose: () => void;
}

export default function RpgDrawer({ active, projectId, onProjectChange, onClose }: RpgDrawerProps) {
  const project = projects.find(({ id }) => id === projectId) ?? projects[0];

  return (
    <AnimatePresence mode="wait">
      {active === "about" && (
        <DrawerPanel key="about" id="about" onClose={onClose}>
          <AboutPanel />
        </DrawerPanel>
      )}
      {active === "projects" && (
        <DrawerPanel
          key="projects"
          id="projects"
          onClose={onClose}
          contentKey={project.id}
          toolbar={
            <GrimoireTabs
              label="Contracts"
              tabs={projects.map(({ id, title }) => ({ id, label: title }))}
              selected={project.id}
              onSelect={onProjectChange}
            />
          }
        >
          <QuestPanel project={project} />
        </DrawerPanel>
      )}
      {active === "experience" && (
        <DrawerPanel key="experience" id="experience" onClose={onClose}>
          <DeedsPanel />
        </DrawerPanel>
      )}
      {active === "contact" && (
        <DrawerPanel key="contact" id="contact" onClose={onClose}>
          <ContactPanel />
        </DrawerPanel>
      )}
    </AnimatePresence>
  );
}

interface DrawerPanelProps {
  id: HotspotId;
  toolbar?: ReactNode;
  /** Changing this starts the content again from the top. */
  contentKey?: string;
  children: ReactNode;
  onClose: () => void;
}

function DrawerPanel({ id, toolbar, contentKey, children, onClose }: DrawerPanelProps) {
  const { icon: Icon, title, subtitle } = PANELS[id];
  const panelRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const offscreen = reducedMotion ? { opacity: 0 } : { x: "110%", opacity: 0 };

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.aside
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="rpg-drawer-title"
      initial={offscreen}
      animate={{ x: 0, opacity: 1 }}
      exit={{ ...offscreen, transition: { duration: 0.25, ease: "easeIn" } }}
      transition={{ duration: 0.5, delay: reducedMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        backgroundImage:
          "radial-gradient(120% 90% at 50% 25%, rgba(120,88,48,0.16) 0%, transparent 55%, rgba(0,0,0,0.45) 100%)",
      }}
      className="fixed inset-x-2 bottom-2 top-[38dvh] z-40 flex flex-col overflow-hidden rounded-md border border-[#c8a45c]/60 bg-[#17130f]/95 text-stone-200 shadow-2xl shadow-black/60 outline-none backdrop-blur-xl sm:bottom-4 sm:left-auto sm:right-4 sm:top-[4.5rem] sm:w-[460px]"
    >
      <GrimoireOrnaments />
      <header className="flex items-center gap-4 px-6 pb-4 pt-5 sm:px-7">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#c8a45c]/60 bg-[#c8a45c]/10 text-[#e6c57c]">
          <Icon size={20} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="rpg-drawer-title" className="font-rpg text-xl font-semibold text-[#f6e7c8]">
            {title}
          </h2>
          <p className="text-sm text-[#d9c39a]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close and return to overview"
          className="relative z-20 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#d9c39a] transition-colors hover:bg-[#c8a45c]/15 hover:text-[#f6e7c8] focus-visible:outline-2 focus-visible:outline-[#e6c57c]"
        >
          <X size={20} aria-hidden />
        </button>
      </header>
      {toolbar && <div className="px-6 pb-4 sm:px-7">{toolbar}</div>}
      <div className="mx-6 h-px shrink-0 bg-gradient-to-r from-transparent via-[#c8a45c]/60 to-transparent sm:mx-7" />
      <div
        key={contentKey}
        className="grimoire-scroll mb-2 mr-2 flex-1 space-y-7 overflow-y-auto overscroll-contain py-6 pl-6 pr-4 sm:pl-7 sm:pr-5"
      >
        {children}
      </div>
    </motion.aside>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h3 className="font-rpg text-base font-semibold text-[#e6c57c]">{children}</h3>;
}

function AboutPanel() {
  return (
    <>
      <section className="space-y-3">
        <p className="font-rpg text-2xl font-semibold text-[#f6e7c8]">{profile.name}</p>
        <p className="text-sm text-[#e6c57c]">{profile.roles.join(" / ")}</p>
        <p className="text-[15px] leading-relaxed text-stone-200">{profile.bio}</p>
      </section>
      {focuses.map(({ id, title, skills }) => (
        <section key={id} className="space-y-3">
          <Heading>{title}</Heading>
          <BronzeTags items={skills} />
        </section>
      ))}
    </>
  );
}

function QuestPanel({ project }: { project: Project }) {
  return (
    <article className="space-y-5">
      <div className="relative aspect-[16/8] overflow-hidden rounded-[4px] border border-[#c8a45c]/40">
        <ProjectImage project={project} theme="grimoire" sizes="(min-width: 640px) 410px, 100vw" />
      </div>
      <div className="space-y-2.5">
        <div>
          <h3 className="font-rpg text-xl font-semibold text-[#f6e7c8]">{project.title}</h3>
          <p className="text-sm text-[#e6c57c]">{project.tagline}</p>
        </div>
        {project.period && <WaxSeal>{project.period}</WaxSeal>}
      </div>
      <p className="text-[15px] leading-relaxed text-stone-200">{project.description}</p>
      <RuneList items={project.bullets} />
      <BronzeTags items={project.tags} />
      <div className="flex flex-wrap gap-5">
        {project.repoUrl && <TextLink href={project.repoUrl}>View on GitHub</TextLink>}
        {project.liveUrl && <TextLink href={project.liveUrl}>Visit website</TextLink>}
      </div>
    </article>
  );
}

function DeedsPanel() {
  return (
    <>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#c8a45c]/30 bg-[#c8a45c]/30">
        {stats.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse bg-[#1d1813] p-4">
            <dt className="text-xs text-stone-300">{label}</dt>
            <dd className="font-rpg text-xl font-semibold text-[#f6e7c8]">{value}</dd>
          </div>
        ))}
      </dl>
      {experience.length > 0 && (
        <section className="space-y-5">
          <Heading>Experience</Heading>
          {experience.map(({ role, organization, location, period, highlights }) => (
            <div key={`${organization}-${role}`} className="space-y-2">
              <div>
                <p className="font-medium text-stone-100">
                  {role}, {organization}
                </p>
                <p className="mb-2 text-sm text-stone-300">{location}</p>
                <WaxSeal>{period}</WaxSeal>
              </div>
              <RuneList items={highlights} />
            </div>
          ))}
        </section>
      )}
      <section className="space-y-4">
        <Heading>Education</Heading>
        {education.map(({ institution, qualification, location, period }) => (
          <div key={institution}>
            <p className="font-medium text-stone-100">{qualification}</p>
            <p className="mb-2 text-sm text-stone-300">
              {institution}, {location}
            </p>
            <WaxSeal>{period}</WaxSeal>
          </div>
        ))}
      </section>
      {focuses.map(({ id, title, description }) => (
        <section key={id} className="flex gap-3">
          <Shield size={18} className="mt-0.5 shrink-0 text-[#e6c57c]" aria-hidden />
          <div className="space-y-1.5">
            <Heading>{title}</Heading>
            <p className="text-[15px] leading-relaxed text-stone-200">{description}</p>
          </div>
        </section>
      ))}
      {certifications.length > 0 && (
        <section className="space-y-4">
          <Heading>Certifications</Heading>
          {certifications.map(({ title, issuer, year, url }) => (
            <div key={title}>
              <p className="font-medium text-stone-100">{title}</p>
              <p className="mb-2 text-sm text-stone-300">{issuer}</p>
              <WaxSeal>{year}</WaxSeal>
              {url && <TextLink href={url}>View credential</TextLink>}
            </div>
          ))}
        </section>
      )}
    </>
  );
}

function ContactPanel() {
  return (
    <>
      <WaxSeal>{profile.availability}</WaxSeal>
      <ul className="space-y-3">
        {socials.map(({ id, label, href, display }) => {
          const Icon = socialIcons[id];
          return (
            <li key={id}>
              <a
                href={href}
                target={id === "email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-lg border border-[#c8a45c]/30 bg-[#c8a45c]/5 p-4 transition-colors hover:border-[#c8a45c]/80 hover:bg-[#c8a45c]/10 focus-visible:outline-2 focus-visible:outline-[#e6c57c]"
              >
                <span className="text-[#e6c57c]">
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-stone-100">{label}</span>
                  <span className="block truncate text-sm text-stone-300">{display}</span>
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-stone-500 transition-colors group-hover:text-[#e6c57c]"
                  aria-hidden
                />
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-medium text-[#e6c57c] underline decoration-[#e6c57c]/30 underline-offset-4 hover:decoration-[#e6c57c]"
    >
      {children}
      <ArrowUpRight size={14} aria-hidden />
    </a>
  );
}
