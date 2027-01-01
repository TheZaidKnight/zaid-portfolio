import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { profile, socials } from "@/data/profile";

const ICONS = { github: GithubIcon, linkedin: LinkedinIcon, email: Mail };

export default function Footer() {
  return (
    <footer className="relative">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-champagne/50 to-transparent"
      />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 py-8 sm:flex-row sm:px-8">
        <p className="font-display font-semibold text-champagne">{profile.name}</p>
        <p className="text-center text-sm text-sand">
          © {new Date().getFullYear()}. Built with Next.js, Tailwind CSS and Three.js.
        </p>
        <ul className="flex items-center gap-2">
          {socials.map(({ id, href, label }) => {
            const Icon = ICONS[id];
            return (
              <li key={id}>
                <a
                  href={href}
                  target={id === "email" ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-mocha text-sand transition duration-200 hover:-translate-y-0.5 hover:border-burnt-bright hover:text-champagne hover:shadow-[0_0_18px_-4px_rgba(219,143,66,0.8)] active:scale-95 motion-reduce:translate-none motion-reduce:scale-none motion-reduce:rotate-none focus-visible:outline-2 focus-visible:outline-champagne"
                >
                  <Icon size={18} />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}
