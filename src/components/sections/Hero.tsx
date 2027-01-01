import Words from "@/components/ui/Words";
import { ArrowDown, Box, Bug, CalendarCheck, ChartColumn, FileSearch, Layers, type LucideIcon } from "lucide-react";
import ButtonLink from "@/components/ui/ButtonLink";
import SanctumLink from "@/components/ui/SanctumLink";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { SANCTUM_HASH } from "@/lib/sanctum";
import SanctumPreview from "./SanctumPreview";

const ICONS: Record<string, LucideIcon> = { docintel: FileSearch, dentalos: CalendarCheck, "nexus-crm": ChartColumn, sqalify: Bug };

/** Where each floating project chip sits around the 3D preview on wide screens. */
const SPOTS = ["lg:-left-8 lg:top-10", "lg:-right-8 lg:top-1/3", "lg:-left-5 lg:bottom-12", "lg:-right-5 lg:bottom-6"];

export default function Hero() {
  return (
    <section id="hero" className="bg-ivory text-espresso">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-8 lg:pt-32">
        {/* The headline moves with CSS alone, so it plays from the first paint, before any script. */}
        <p className="flex items-center gap-2 font-semibold text-mocha">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-burnt" />
          {profile.name} · {profile.availability}
        </p>
        <h1 className="hero-title mt-5 max-w-[14ch] text-[clamp(3.25rem,9vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
          <Words text="I build it, then I" />{" "}
          <span className="relative inline-block px-[0.12em]">
            <span aria-hidden className="hero-mark absolute inset-0 bg-burnt" />
            <span className="relative">
              <Words text="prove" start={5} />
            </span>
          </span>{" "}
          <Words text="it works." start={6} />
        </h1>
        <p className="mt-8 max-w-[58ch] text-lg leading-relaxed text-mocha sm:text-xl">
          <strong className="text-espresso">{profile.roles[0]}.</strong> {profile.pitch}
        </p>
        <div data-intro className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <ButtonLink href="#projects" size="lg">
            See my work
            <ArrowDown size={18} aria-hidden />
          </ButtonLink>
          <ButtonLink href={SANCTUM_HASH} variant="dark" size="lg">
            <Box size={18} aria-hidden />
            Enter 3D Sanctum
          </ButtonLink>
          <p className="text-sm text-mocha sm:ml-2">Optional. Everything in it is also on this page.</p>
        </div>

        <div data-intro className="relative mt-12">
          <SanctumPreview />
          <ul aria-label="Jump to a project" className="mt-4 flex flex-wrap gap-2 lg:mt-0">
            {projects.map(({ id, title }, i) => {
              const Icon = ICONS[id] ?? Layers;
              return (
                <li key={id} className={`float-chip lg:absolute ${SPOTS[i % SPOTS.length]}`} style={{ animationDelay: `${i * -1.7}s` }}>
                  <a
                    href={`#${id}`}
                    className="flex items-center gap-2.5 rounded-full border border-mocha bg-espresso py-2 pl-2 pr-4 text-sm font-semibold text-ivory shadow-xl shadow-espresso/25 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-burnt"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-burnt text-espresso">
                      <Icon size={16} aria-hidden />
                    </span>
                    {title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <SanctumLink className="sr-only">Open the optional 3D view</SanctumLink>
      </div>
    </section>
  );
}
