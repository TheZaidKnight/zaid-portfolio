import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { certifications, education, experience, focuses, profile, socials } from "@/data/profile";
import { projects } from "@/data/projects";
import PrintButton from "./PrintButton";

export const metadata: Metadata = {
  title: `Resume | ${profile.name}`,
  description: `Resume of ${profile.name}, ${profile.roles[0]}.`,
};

/** A resume built from src/data, so it always agrees with the rest of the site. */
export default function Resume() {
  return (
    <div className="min-h-screen px-4 pb-16 pt-5 print:p-0">
      <nav aria-label="Resume" className="mx-auto mb-5 flex max-w-[52rem] items-center justify-between gap-3 print:hidden">
        <Link
          href="/"
          className="group/back inline-flex items-center gap-2 py-2 text-[15px] font-medium text-sand transition-colors hover:text-champagne focus-visible:outline-2 focus-visible:outline-champagne"
        >
          <ArrowLeft size={16} aria-hidden className="transition-transform duration-300 group-hover/back:-translate-x-1" />
          Back to portfolio
        </Link>
        <PrintButton />
      </nav>

      <main className="mx-auto max-w-[52rem] rounded-md bg-ivory px-6 py-10 text-[15px] leading-relaxed text-espresso sm:px-12 sm:py-12 print:max-w-none print:rounded-none print:bg-white print:p-0 print:text-[9.5pt] print:leading-normal">
        <header>
          <h1 className="font-display text-4xl font-semibold print:text-3xl">{profile.name}</h1>
          <p className="mt-1 text-lg font-medium text-mocha print:text-base">{profile.roles[0]}</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {socials.map(({ id, href }) => (
              <li key={id}>
                <a href={href} className="break-all underline decoration-burnt underline-offset-2">
                  {href.replace(/^(mailto:|https:\/\/(www\.)?)/, "")}
                </a>
              </li>
            ))}
          </ul>
        </header>

        <Section title="Summary">
          <p>{profile.bio}</p>
          <p>
            <strong className="font-semibold">Core tools:</strong> {profile.coreStack.join(", ")}
          </p>
        </Section>

        <Section title="Experience">
          {experience.map(({ role, organization, location, period, highlights }) => (
            <Entry
              key={`${organization}-${role}`}
              title={role}
              place={`${organization}, ${location}`}
              period={period}
              points={highlights}
            />
          ))}
        </Section>

        <Section title="Projects">
          {projects.map(({ id, title, tagline, period, bullets, reliability, tags }) => (
            <Entry key={id} title={`${title}, ${tagline}`} place={tags.join(", ")} period={period} points={[...bullets, ...reliability]} />
          ))}
        </Section>

        <Section title="Skills">
          {focuses.map(({ id, title, skills }) => (
            <p key={id}>
              <strong className="font-semibold">{title}:</strong> {skills.join(", ")}
            </p>
          ))}
        </Section>

        <Section title="Education">
          {education.map(({ institution, qualification, location, period }) => (
            <Entry key={institution} title={qualification} place={`${institution}, ${location}`} period={period} />
          ))}
        </Section>

        {certifications.length > 0 && (
          <Section title="Certifications">
            {certifications.map(({ title, issuer, year }) => (
              <Entry key={title} title={title} place={issuer} period={year} />
            ))}
          </Section>
        )}
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7 print:mt-4">
      <h2 className="font-display border-b border-mocha/50 pb-1 text-lg font-semibold text-mocha print:text-sm">
        {title}
      </h2>
      <div className="mt-3 space-y-3 print:mt-2 print:space-y-2">{children}</div>
    </section>
  );
}

interface EntryProps {
  title: string;
  place: string;
  period?: string;
  points?: string[];
}

function Entry({ title, place, period, points }: EntryProps) {
  return (
    <div className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold">{title}</h3>
        {period && <p className="text-sm text-mocha print:text-[9pt]">{period}</p>}
      </div>
      <p className="text-mocha">{place}</p>
      {points && (
        <ul className="mt-1 list-disc pl-5">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
