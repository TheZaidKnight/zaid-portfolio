"use client";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import Badges from "@/components/ui/Badges";
import { GithubIcon } from "@/components/ui/BrandIcons";
import ButtonLink from "@/components/ui/ButtonLink";
import ProjectImage from "@/components/ui/ProjectImage";
import SectionHeading from "@/components/ui/SectionHeading";
import { socials } from "@/data/profile";
import { projects } from "@/data/projects";
import { SPRING, reveal } from "@/lib/motion";

const github = socials.find(({ id }) => id === "github");

export default function Projects() {
  return (
    <section id="projects" className="relative overflow-hidden py-20 lg:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-60 top-1/4 h-[50rem] w-[50rem] bg-[radial-gradient(closest-side,rgba(200,121,44,0.14),transparent)]"
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          label="Showroom"
          title="Featured projects"
          subtitle="Three products, from legal AI to clinic operations."
        />

        <div className="grid gap-7 lg:grid-cols-3">
          {projects.map((project, i) => (
            <motion.article
              key={project.id}
              id={project.id}
              {...reveal(i * 0.12, 50)}
              whileHover={{ y: -8 }}
              transition={SPRING}
              className="gold-edge group/card flex flex-col overflow-hidden rounded-lg border border-mocha bg-espresso-raised"
            >
              <div className="relative aspect-[19/10] overflow-hidden border-b border-mocha">
                <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover/card:scale-105 motion-reduce:translate-none motion-reduce:scale-none motion-reduce:rotate-none">
                  <ProjectImage project={project} sizes="(min-width: 1024px) 350px, 100vw" />
                </div>
                {/* Warm light from the corner, brighter on hover */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 bg-[radial-gradient(closest-side,rgba(219,143,66,0.7),transparent)] opacity-40 transition-opacity duration-500 group-hover/card:opacity-90"
                />
              </div>

              <div className="flex flex-1 flex-col gap-4 p-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-champagne">{project.title}</h3>
                  <p className="mt-1 font-medium text-ivory">{project.tagline}</p>
                  {project.period && <p className="text-sm text-sand">{project.period}</p>}
                </div>
                <p className="text-[15px] leading-relaxed text-ivory">{project.description}</p>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-sand marker:text-burnt-bright">
                  {project.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                <div className="mt-auto pt-2">
                  <Badges items={project.tags} />
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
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
            </motion.article>
          ))}
        </div>

        {github && (
          <motion.div {...reveal(0.2, 24)} className="mt-14 text-center">
            <p className="mb-4 text-sand">Want to see more?</p>
            <ButtonLink href={github.href} variant="outline">
              <GithubIcon size={16} />
              View all on GitHub
            </ButtonLink>
          </motion.div>
        )}
      </div>
    </section>
  );
}
