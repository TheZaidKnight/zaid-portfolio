import Words from "@/components/ui/Words";
import type { ReactNode } from "react";
import Architecture from "@/components/ui/Architecture";
import ButtonLink from "@/components/ui/ButtonLink";
import { proof } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import BookingFlow from "./visuals/BookingFlow";
import ContractScan from "./visuals/ContractScan";
import TestBars from "./visuals/TestBars";
import WorldOne from "./visuals/WorldOne";

const find = (id: string) => projects.find((project) => project.id === id)!;

/** Four full-width deep dives, each on its own colour and with its own drawing. */
export default function CaseStudies() {
  const docintel = find("docintel");
  const dentalos = find("dentalos");
  const crm = find("nexus-crm");
  const sqalify = find("sqalify");

  return (
    <div id="case-studies">
      <article id={docintel.id} className="scroll-mt-20 bg-ivory py-24 text-espresso lg:py-32">
        <div className="mx-auto grid max-w-6xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:items-center">
          <div data-reveal>
            <Intro project={docintel} headline="Reads the contract so the risky clause does not slip past." />
            <Facts project={docintel} tone="light" />
          </div>
          <div data-reveal>
            <ContractScan />
          </div>
        </div>
      </article>

      <article id={dentalos.id} className="scroll-mt-20 bg-espresso-raised py-24 text-ivory lg:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div data-reveal className="max-w-3xl">
            <Intro project={dentalos} headline="From a WhatsApp message to the clinic's day." />
          </div>
          <div data-reveal className="mt-14">
            <BookingFlow />
          </div>
          <div data-reveal>
            <Facts project={dentalos} tone="dark" />
          </div>
        </div>
      </article>

      <article id={crm.id} className="scroll-mt-20 bg-burnt py-24 text-espresso lg:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div data-reveal className="max-w-3xl">
            <Intro project={crm} headline="Tested, locked down and checked on every pull request." />
          </div>
          <dl data-reveal className="my-14 grid gap-10 sm:grid-cols-3">
            {proof.figures.map(({ value, label }) => (
              <div key={label} className="flex flex-col-reverse justify-end border-t-4 border-espresso pt-4">
                <dt className="text-lg font-semibold leading-snug">{label}</dt>
                <dd data-count className="whitespace-nowrap text-[clamp(4.5rem,9vw,7.5rem)] font-extrabold leading-none tracking-[-0.06em]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <div data-reveal>
            <TestBars />
          </div>
          <div data-reveal>
            <Facts project={crm} tone="amber" />
          </div>
        </div>
      </article>

      <article id={sqalify.id} className="scroll-mt-20 bg-espresso py-24 text-ivory lg:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div data-reveal className="max-w-3xl">
            <Intro project={sqalify} headline="Software testing you learn by playing." />
          </div>
          <div data-reveal className="mt-14">
            <WorldOne />
          </div>
          <div data-reveal>
            <Facts project={sqalify} tone="dark" />
          </div>
        </div>
      </article>
    </div>
  );
}

function Intro({ project, headline }: { project: Project; headline: string }) {
  return (
    <>
      <p className="text-lg font-bold">
        {project.title} · {project.tagline}
      </p>
      <h2 data-title className="mt-4 text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">
        <Words text={headline} />
      </h2>
    </>
  );
}

const TONES = {
  light: { line: "border-mocha/30", button: "dark" },
  dark: { line: "border-mocha", button: "primary" },
  amber: { line: "border-espresso/40", button: "dark" },
} as const;

/** Architecture, what was built and how it is kept reliable. */
function Facts({ project, tone }: { project: Project; tone: keyof typeof TONES }) {
  const { line, button } = TONES[tone];
  return (
    <div className="mt-10">
      <div className={`border-y py-4 ${line}`}>
        <Architecture steps={project.architecture} />
      </div>
      <div className={tone === "light" ? "mt-6 space-y-6" : "mt-8 grid gap-8 md:grid-cols-2 md:gap-14"}>
        <List title="What I built">{project.bullets}</List>
        <List title="Reliability & testing">{project.reliability}</List>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        {project.repoUrl && (
          <ButtonLink href={project.repoUrl} variant={button}>
            View the code on GitHub
          </ButtonLink>
        )}
        {project.liveUrl && (
          <ButtonLink href={project.liveUrl} variant={button}>
            Visit the website
          </ButtonLink>
        )}
        <p className="text-sm font-medium">{project.tags.join(" · ")}</p>
      </div>
    </div>
  );
}

function List({ title, children }: { title: string; children: string[] }): ReactNode {
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      <ul data-list className="mt-2 list-disc space-y-2 pl-5 leading-relaxed">
        {children.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
