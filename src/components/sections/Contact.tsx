import Words from "@/components/ui/Words";
import { ArrowUpRight, Box, FileText, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import ButtonLink from "@/components/ui/ButtonLink";
import { profile, socials } from "@/data/profile";
import { SANCTUM_HASH } from "@/lib/sanctum";

const social = (id: string) => socials.find((entry) => entry.id === id)!;

const LINKS = [
  { label: "GitHub", href: social("github").href, icon: GithubIcon },
  { label: "LinkedIn", href: social("linkedin").href, icon: LinkedinIcon },
  { label: "Resume PDF", href: "/resume", icon: FileText },
  { label: "3D Sanctum", href: SANCTUM_HASH, icon: Box },
];

/** The closing block of the page. */
export default function Contact() {
  const email = social("email");

  return (
    <footer id="contact" className="overflow-hidden bg-espresso pt-24 lg:pt-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div data-reveal>
          <h2 data-title className="max-w-[13ch] text-[clamp(3rem,8.5vw,7rem)] font-extrabold leading-[0.93] tracking-[-0.045em] text-ivory">
            <Words text="Tell me what you need built" />
          </h2>
          <ButtonLink href={email.href} size="lg" className="mt-10 max-w-full !text-base sm:!px-10 sm:!py-5 sm:!text-xl">
            <Mail size={22} aria-hidden className="shrink-0 max-sm:hidden" />
            {email.display}
          </ButtonLink>
        </div>

        <ul data-reveal className="mt-16 grid grid-cols-2 border-l border-t border-mocha">
          {LINKS.map(({ label, href, icon: Icon }) => (
            <li key={label} className="border-b border-r border-mocha">
              <a
                href={href}
                {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                className="group/link flex h-full items-center gap-3 px-4 py-6 font-bold text-champagne transition-colors hover:bg-burnt hover:text-espresso focus-visible:outline-2 focus-visible:outline-champagne sm:px-8 sm:text-2xl"
              >
                <Icon size={22} aria-hidden />
                <span className="flex-1">{label}</span>
                <ArrowUpRight size={22} aria-hidden className="max-sm:hidden" />
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-sm text-sand">
          {profile.availability}. © {new Date().getFullYear()} {profile.name}
        </p>
      </div>
      <p aria-hidden data-title className="mt-6 select-none whitespace-nowrap pb-4 text-center font-display text-[12.4vw] font-semibold leading-none text-champagne">
        <Words text={profile.name} by="letter" />
      </p>
    </footer>
  );
}
