"use client";
import { Mail, Terminal } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { socials as socialLinks } from "@/data/profile";

const socialIcons = { github: GithubIcon, linkedin: LinkedinIcon, email: Mail };
const socials = socialLinks.map((social) => ({ ...social, icon: socialIcons[social.id] }));

export default function Footer() {
  return (
    <footer className="relative mt-0 border-t border-[var(--border)] bg-[var(--surface)]">
      {/* Gradient top edge */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--cyan)]/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--cyan)]/20 to-[var(--violet)]/20 border border-[var(--cyan)]/30">
              <Terminal size={14} className="text-[var(--cyan)]" />
            </div>
            <span className="font-bold text-[var(--text-primary)]">
              Zaid Masood<span className="text-[var(--cyan)]">.</span>
            </span>
          </div>

          {/* Credit */}
          <p className="text-center text-xs text-[var(--text-muted)]">
            Designed & built with{" "}
            <span className="text-[var(--cyan)]">Next.js</span>,{" "}
            <span className="text-violet-400">Tailwind CSS</span> &{" "}
            <span className="text-[var(--cyan)]">Framer Motion</span>{" "}
            <span className="text-[var(--text-muted)]">© {new Date().getFullYear()}</span>
          </p>

          {/* Socials */}
          <div className="flex items-center gap-3">
            {socials.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition-all duration-200 hover:border-[var(--border-active)] hover:text-[var(--cyan)] hover:shadow-[0_0_16px_var(--cyan-dim)]"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
