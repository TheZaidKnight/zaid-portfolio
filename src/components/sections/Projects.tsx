"use client";
import { motion } from "framer-motion";
import { ExternalLink, ChevronRight, ImageIcon } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Badge from "@/components/ui/Badge";
import GlowButton from "@/components/ui/GlowButton";
import { projects } from "@/data/projects";

function GithubIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="relative py-28">
      {/* Background accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute right-0 top-1/3 h-[600px] w-[600px] opacity-5 rounded-full"
          style={{
            background: "radial-gradient(circle, var(--violet) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          label="Showroom"
          title="Featured Projects"
          subtitle="A selection of my most impactful work — spanning full-stack apps, AI integrations, and QA frameworks."
        />

        <div className="grid gap-8 lg:grid-cols-3">
          {projects.map((project, i) => (
            <motion.article
              key={project.id}
              id={project.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -8 }}
              className={`glass rounded-2xl overflow-hidden flex flex-col transition-all duration-300 group ${
                project.accentColor === "cyan"
                  ? "hover:border-[var(--cyan)]/30 hover:shadow-[0_8px_60px_rgba(0,212,255,0.08)]"
                  : "hover:border-violet-500/30 hover:shadow-[0_8px_60px_rgba(124,58,237,0.08)]"
              }`}
            >
              {/* Screenshot Placeholder */}
              <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-[var(--surface-2)] to-[var(--surface)] border-b border-[var(--border)]">
                {/* Decorative grid */}
                <div
                  className="absolute inset-0 opacity-[0.04]"
                  style={{
                    backgroundImage:
                      "linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)",
                    backgroundSize: "30px 30px",
                  }}
                />
                {/* Placeholder content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                      project.accentColor === "cyan"
                        ? "border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-[var(--cyan)]"
                        : "border-violet-500/30 bg-violet-500/10 text-violet-400"
                    }`}
                  >
                    <ImageIcon size={24} />
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    [SCREENSHOT PLACEHOLDER]
                  </span>
                </div>

                {/* Accent corner glow */}
                <div
                  className={`absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-30 transition-opacity duration-300 group-hover:opacity-50 ${
                    project.accentColor === "cyan" ? "bg-[var(--cyan)]" : "bg-violet-500"
                  }`}
                  style={{ filter: "blur(40px)" }}
                />

                {/* Number badge */}
                <div className="absolute top-4 left-4 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-sm font-mono text-xs text-[var(--text-muted)]">
                  {String(i + 1).padStart(2, "0")}
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col gap-4 p-6">
                {/* Tagline */}
                <p
                  className={`font-mono text-xs uppercase tracking-wider ${
                    project.accentColor === "cyan" ? "text-[var(--cyan)]" : "text-violet-400"
                  }`}
                >
                  {project.tagline}
                </p>

                {/* Title */}
                <h3 className="text-xl font-bold text-[var(--text-primary)] leading-tight">
                  {project.title}
                </h3>

                {/* Description */}
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>

                {/* Architecture bullets */}
                <ul className="flex flex-col gap-2 mt-1">
                  {project.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <ChevronRight
                        size={12}
                        className={`mt-0.5 shrink-0 ${
                          project.accentColor === "cyan" ? "text-[var(--cyan)]" : "text-violet-400"
                        }`}
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                  {project.tags.map((tag, ti) => (
                    <Badge key={tag} color={project.tagColors[ti]}>
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-2">
                  <GlowButton
                    href={project.githubUrl}
                    variant="primary"
                    size="sm"
                  >
                    <GithubIcon size={14} />
                    GitHub
                  </GlowButton>
                  {project.liveUrl && (
                    <GlowButton href={project.liveUrl} variant="secondary" size="sm">
                      <ExternalLink size={14} />
                      Live Demo
                    </GlowButton>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* GitHub CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-14 text-center"
        >
          <p className="mb-4 text-sm text-[var(--text-muted)]">Want to see more?</p>
          <GlowButton
            href="https://github.com/TheZaidKnight"
            variant="secondary"
            size="md"
          >
            <GithubIcon size={16} />
            View all on GitHub
          </GlowButton>
        </motion.div>
      </div>
    </section>
  );
}
