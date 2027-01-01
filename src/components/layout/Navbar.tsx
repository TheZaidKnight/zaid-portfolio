"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Menu, X } from "lucide-react";
import ButtonLink from "@/components/ui/ButtonLink";
import { profile } from "@/data/profile";
import { EASE } from "@/lib/motion";
import { preloadSanctum } from "@/lib/preloadSanctum";
import { SANCTUM_HASH } from "@/lib/sanctum";

/** The sections on the page, in the order they appear. */
const LINKS = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

/** Sections without a link of their own keep the one before them lit, so the highlight never drops out. */
const SHOWN_AS: Record<string, string> = { "case-studies": "projects", chat: "skills" };

/** The id of the section crossing the middle of the screen. */
function useActiveSection() {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find(({ isIntersecting }) => isIntersecting);
        if (current) setActive(SHOWN_AS[current.target.id] ?? current.target.id);
      },
      { rootMargin: "-45% 0px -54% 0px" }
    );
    document.querySelectorAll("main > [id], footer[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return active;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();

  /** `pill` names the highlight that slides between links. */
  const links = (pill: string, className: string) =>
    LINKS.map(({ label, href }) => {
      const current = href === `#${active}`;
      const props = {
        "aria-current": current ? ("true" as const) : undefined,
        onClick: () => setOpen(false),
        className: `group/link relative block rounded-md font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-champagne ${className} ${
          current ? "text-champagne" : "text-sand hover:text-champagne"
        }`,
      };
      const content = (
        <>
          {current && (
            <motion.span
              layoutId={pill}
              className="absolute inset-0 rounded-full bg-burnt"
              transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
            />
          )}
          <span className="relative">{label}</span>
        </>
      );
      return (
        <li key={href}>
          <a href={href} {...props}>
            {content}
          </a>
        </li>
      );
    });

  const chip = "pointer-events-auto flex h-14 items-center rounded-full border border-mocha bg-espresso shadow-xl shadow-black/25";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-5">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-2">
        <a
          href="#hero"
          className={`${chip} gap-2.5 whitespace-nowrap pl-2 pr-4 font-display font-semibold text-champagne focus-visible:outline-2 focus-visible:outline-burnt`}
        >
          <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-burnt text-lg text-espresso">
            {profile.name[0]}
          </span>
          <span className="md:max-lg:sr-only">{profile.name}</span>
        </a>

        <ul className={`${chip} gap-1 px-2 max-md:hidden`}>{links("nav-pill", "px-2.5 py-2 text-sm lg:px-4")}</ul>

        <div className={`${chip} gap-1 px-2`}>
          <a
            href="/resume"
            className="rounded-full px-3 py-2 text-sm font-semibold text-champagne underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-champagne"
          >
            Resume
          </a>
          <ButtonLink
            href={SANCTUM_HASH}
            onPointerEnter={preloadSanctum}
            onFocus={preloadSanctum}
            className="max-sm:hidden"
          >
            <Box size={16} aria-hidden />
            3D Sanctum
          </ButtonLink>
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-champagne hover:bg-champagne/10 focus-visible:outline-2 focus-visible:outline-champagne active:scale-90 md:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="pointer-events-auto mt-2 rounded-3xl border border-mocha bg-espresso shadow-2xl md:hidden"
          >
            <ul className="p-3">
              {links("mobile-pill", "px-4 py-3 text-base")}
              <li className="mt-2 border-t border-mocha pt-2 sm:hidden">
                <a href={SANCTUM_HASH} className="block rounded-full px-4 py-3 font-semibold text-champagne">
                  3D Sanctum · Optional
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
