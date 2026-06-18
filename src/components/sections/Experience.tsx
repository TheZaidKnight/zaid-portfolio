"use client";
import { motion } from "framer-motion";
import { Code2, BrainCircuit, ShieldCheck, ChevronRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import Badge from "@/components/ui/Badge";

const focuses = [
  {
    icon: Code2,
    title: "MERN Stack",
    description:
      "Architecting full-stack applications from the ground up — responsive React UIs, RESTful Node/Express APIs, and flexible MongoDB data models. Clean code, scalable patterns.",
    skills: ["React", "Node.js", "Express", "MongoDB", "TypeScript", "Next.js", "Redux"],
    accent: "cyan" as const,
    delay: 0,
  },
  {
    icon: BrainCircuit,
    title: "AI & NLP",
    description:
      "Integrating large language models and retrieval-augmented generation pipelines into production products. Building intelligent assistants, semantic search, and NLP microservices.",
    skills: ["LangChain", "OpenAI", "RAG", "Vector DBs", "Python", "FastAPI", "Hugging Face"],
    accent: "violet" as const,
    delay: 0.1,
  },
  {
    icon: ShieldCheck,
    title: "Quality Assurance",
    description:
      "Ensuring every release is bulletproof through automated end-to-end, integration, and unit testing. Advocating for quality as a first-class engineering concern.",
    skills: ["Cypress", "Jest", "Playwright", "RTL", "CI/CD", "GitHub Actions", "Postman"],
    accent: "cyan" as const,
    delay: 0.2,
  },
];

export default function Experience() {
  return (
    <section id="experience" className="relative py-28">
      {/* Section glow */}
      <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--cyan)]/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          label="Expertise"
          title="What I Build"
          subtitle="Three pillars that define how I engineer — from database to deployment, with intelligence woven in."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {focuses.map(({ icon: Icon, title, description, skills, accent, delay }) => (
            <GlassCard key={title} glowColor={accent} delay={delay} className="flex flex-col gap-5">
              {/* Icon */}
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all duration-300 ${
                  accent === "cyan"
                    ? "border-[var(--cyan)]/30 bg-[var(--cyan)]/10 text-[var(--cyan)]"
                    : "border-violet-500/30 bg-violet-500/10 text-violet-400"
                }`}
              >
                <Icon size={22} />
              </div>

              {/* Title */}
              <div>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">{title}</h3>
                <div
                  className={`mt-2 h-0.5 w-8 rounded-full ${
                    accent === "cyan"
                      ? "bg-gradient-to-r from-[var(--cyan)] to-[var(--cyan)]/0"
                      : "bg-gradient-to-r from-violet-500 to-violet-500/0"
                  }`}
                />
              </div>

              {/* Description */}
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>

              {/* Skills */}
              <div className="mt-auto flex flex-wrap gap-2">
                {skills.map((s) => (
                  <Badge key={s} color={accent === "cyan" ? "cyan" : "violet"}>
                    {s}
                  </Badge>
                ))}
              </div>

              {/* Footer hint */}
              <div
                className={`flex items-center gap-1 text-xs font-medium ${
                  accent === "cyan" ? "text-[var(--cyan)]" : "text-violet-400"
                }`}
              >
                <ChevronRight size={12} />
                <span>See related projects below</span>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          {[
            { value: "3+", label: "Years Experience" },
            { value: "15+", label: "Projects Shipped" },
            { value: "AI/ML", label: "Integration Focus" },
            { value: "100%", label: "Test Coverage Goal" },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="glass rounded-xl p-5 text-center glass-hover hover:border-[var(--cyan)]/20 transition-all duration-300"
            >
              <p className="text-2xl font-black gradient-text">{value}</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
