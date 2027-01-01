"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import Architecture from "@/components/ui/Architecture";
import Badges from "@/components/ui/Badges";
import { GithubIcon } from "@/components/ui/BrandIcons";
import ButtonLink from "@/components/ui/ButtonLink";
import ProjectImage from "@/components/ui/ProjectImage";
import SectionHeading from "@/components/ui/SectionHeading";
import { GITHUB_URL } from "@/data/profile";
import { projects } from "@/data/projects";
import { SPRING, reveal } from "@/lib/motion";

export default function Projects() {
  return (
    <section id="projects" className="relative overflow-hidden py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-60 top-1/4 h-[50rem] w-[50rem] bg-[radial-gradient(closest-side,rgba(200,121,44,0.14),transparent)]"
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading title="Projects" />

        <div className="space-y-7">
          {projects.map((project) => (
            <motion.article
              key={project.id}
              id={project.id}
              {...reveal(0, 50)}
              whileHover={{ y: -4 }}
              transition={SPRING}
              className="gold-edge group/card grid scroll-mt-24 overflow-hidden rounded-lg border border-mocha bg-espresso-raised lg:grid-cols-[2fr_3fr]"
            >
              <div className="flex flex-col border-mocha max-lg:border-b lg:border-r">
                <div className="relative aspect-[19/10] overflow-hidden border-b border-mocha">
                  <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover/card:scale-105 motion-reduce:scale-none">
                    <ProjectImage project={project} sizes="(min-width: 1024px) 430px, 100vw" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-4 p-6">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-champagne">{project.title}</h3>
                    <p className="mt-1 font-medium text-ivory">{project.tagline}</p>
                    {project.period && <p className="text-sm text-sand">{project.period}</p>}
                  </div>
                  <p className="text-[15px] leading-relaxed text-ivory">{project.description}</p>
                  <div className="mt-auto flex flex-wrap gap-3 pt-1">
                    {project.repoUrl && (
                      <ButtonLink href={project.repoUrl} aria-label={`${project.title} on GitHub`}>
                        <GithubIcon size={16} />
                        GitHub
                      </ButtonLink>
                    )}
                    {project.liveUrl && (
                      <ButtonLink href={project.liveUrl} aria-label={`Visit the ${project.title} website`}>
                        <ExternalLink size={16} aria-hidden />
                        Visit website
                      </ButtonLink>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-6 p-6 sm:p-7">
                <Detail title="Architecture">
                  <Architecture steps={project.architecture} />
                </Detail>
                <Detail title="Highlights">
                  <Points items={project.bullets} />
                </Detail>
                <Detail title="Reliability & testing">
                  <Points items={project.reliability} />
                </Detail>
                <div className="mt-auto">
                  <Badges items={project.tags} />
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <motion.div {...reveal(0.2, 24)} className="mt-10 text-center">
          <ButtonLink href={GITHUB_URL} variant="outline">
            <GithubIcon size={16} />
            More on GitHub
          </ButtonLink>
        </motion.div>
      </div>
    </section>
  );
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-burnt-bright">{title}</h4>
      {children}
    </div>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ivory marker:text-burnt-bright">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
