import { SOCIAL_ICONS } from "@/components/ui/BrandIcons";
import { profile, socials } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="border-t border-mocha">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 py-8 sm:flex-row sm:px-8">
        <p className="text-sm text-sand">
          © {new Date().getFullYear()} {profile.name}
        </p>
        <ul className="flex items-center gap-2">
          {socials.map(({ id, href, label }) => {
            const Icon = SOCIAL_ICONS[id];
            return (
              <li key={id}>
                <a
                  href={href}
                  target={id === "email" ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-mocha text-sand transition duration-200 hover:-translate-y-0.5 hover:border-burnt-bright hover:text-champagne active:scale-95 motion-reduce:translate-none motion-reduce:scale-none focus-visible:outline-2 focus-visible:outline-champagne"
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
