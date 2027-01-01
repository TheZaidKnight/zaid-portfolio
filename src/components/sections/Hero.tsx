"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, MessageSquare, Sparkles } from "lucide-react";
import GlowButton from "@/components/ui/GlowButton";

function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.3 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const orb1Y = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const orb2Y = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const orb3Y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex min-h-screen items-center justify-center overflow-hidden"
    >
      {/* ── Background Orbs (parallax) ── */}
      <motion.div
        style={{ y: orb1Y }}
        className="orb absolute left-[10%] top-[20%] h-[500px] w-[500px] opacity-25"
        aria-hidden
        animate={{ scale: [1, 1.08, 1], opacity: [0.2, 0.3, 0.2] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="h-full w-full rounded-full bg-[var(--cyan)]" style={{ filter: "blur(100px)" }} />
      </motion.div>

      <motion.div
        style={{ y: orb2Y }}
        className="orb absolute right-[5%] top-[10%] h-[400px] w-[400px] opacity-20"
        aria-hidden
        animate={{ scale: [1, 1.12, 1], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      >
        <div className="h-full w-full rounded-full bg-[var(--violet)]" style={{ filter: "blur(90px)" }} />
      </motion.div>

      <motion.div
        style={{ y: orb3Y }}
        className="orb absolute bottom-[10%] left-[40%] h-[300px] w-[300px] opacity-15"
        aria-hidden
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
      >
        <div className="h-full w-full rounded-full bg-gradient-to-br from-[var(--cyan)] to-[var(--violet)]" style={{ filter: "blur(80px)" }} />
      </motion.div>

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
        aria-hidden
      />

      {/* ── Hero Content ── */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto max-w-5xl px-6 text-center"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center gap-6"
        >
          {/* Status badge */}
          <motion.div variants={itemVariants}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--cyan)]/30 bg-[var(--cyan)]/8 px-4 py-2 font-mono text-xs text-[var(--cyan)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--cyan)] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--cyan)]" />
              </span>
              Available for opportunities
            </span>
          </motion.div>

          {/* Name */}
          <motion.div variants={itemVariants}>
            <h1 className="text-5xl font-black leading-tight tracking-tight sm:text-7xl lg:text-8xl">
              <span className="text-[var(--text-primary)]">Zaid </span>
              <span className="gradient-text">Masood</span>
            </h1>
          </motion.div>

          {/* Tagline */}
          <motion.div variants={itemVariants}>
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-mono text-[var(--text-secondary)] sm:text-base">
              <span className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-[var(--cyan)]" />
                Full-Stack Engineer
              </span>
              <span className="text-[var(--text-muted)]">/</span>
              <span>AI &amp; NLP Integration</span>
              <span className="text-[var(--text-muted)]">/</span>
              <span>Quality Assurance</span>
            </div>
          </motion.div>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
          >
            Building intelligent, scalable applications with the{" "}
            <span className="text-[var(--cyan)] font-medium">MERN stack</span>, weaving in{" "}
            <span className="text-violet-400 font-medium">AI &amp; LLM-powered</span> capabilities,
            and shipping with confidence backed by{" "}
            <span className="text-[var(--cyan)] font-medium">rigorous QA</span>.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center gap-4">
            <GlowButton
              href="#projects"
              variant="primary"
              size="lg"
              onClick={() => {
                document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <Sparkles size={16} />
              View Projects
            </GlowButton>

            <GlowButton
              href="#chat"
              variant="secondary"
              size="lg"
              onClick={() => {
                document.getElementById("chat")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <MessageSquare size={16} />
              Chat with Portfolio
            </GlowButton>

            <a
              href="https://github.com/TheZaidKnight"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors duration-200"
            >
              <GithubIcon size={16} />
              GitHub
            </a>
          </motion.div>

          {/* Tech pills */}
          <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-2 mt-2">
            {["React", "Node.js", "MongoDB", "TypeScript", "Python", "LangChain", "OpenAI"].map(
              (tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[var(--border)] bg-white/3 px-3 py-1 font-mono text-xs text-[var(--text-muted)] transition-all duration-200 hover:border-[var(--border-active)] hover:text-[var(--cyan)]"
                >
                  {tech}
                </span>
              )
            )}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2 text-[var(--text-muted)]"
        >
          <span className="font-mono text-[10px] uppercase tracking-widest">Scroll</span>
          <ArrowDown size={16} />
        </motion.div>
      </motion.div>
    </section>
  );
}
