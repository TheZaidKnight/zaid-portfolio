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
const SHOWN_AS: Record<string, string> = { chat: "skills", "bonus-3d": "skills" };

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
    document.querySelectorAll("main > section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return active;
}

function useScrolled() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return scrolled;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const scrolled = useScrolled();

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
              className="absolute inset-0 rounded-md border border-burnt/60 bg-burnt/15"
              transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
            />
          )}
          <span className="relative">
            {label}
            {!current && (
              <span
                aria-hidden
                className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-burnt-bright transition-transform duration-300 group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100"
              />
            )}
          </span>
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

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-500 ${
        scrolled || open
          ? "border-mocha bg-espresso/95 shadow-[0_4px_32px_rgba(0,0,0,0.4)] backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
        <a
          href="#hero"
          className="font-display whitespace-nowrap text-lg font-semibold text-champagne transition-colors duration-300 hover:text-ivory focus-visible:outline-2 focus-visible:outline-champagne"
        >
          {profile.name}
        </a>

        <ul className="hidden items-center md:flex lg:gap-2">{links("nav-pill", "px-2 py-1.5 text-[15px] lg:px-3")}</ul>

        <div className="flex items-center gap-2">
          <ButtonLink href="/resume" variant="outline">
            Resume
          </ButtonLink>
          <ButtonLink
            href={SANCTUM_HASH}
            variant="subtle"
            onPointerEnter={preloadSanctum}
            onFocus={preloadSanctum}
            className="max-sm:hidden"
          >
            <Box size={16} aria-hidden />
            3D View
          </ButtonLink>
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-md text-champagne transition hover:bg-champagne/10 focus-visible:outline-2 focus-visible:outline-champagne active:scale-90 md:hidden"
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
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden md:hidden"
          >
            <ul className="border-t border-mocha px-5 py-3">
              {links("mobile-pill", "px-4 py-3 text-base")}
              <li className="mt-2 border-t border-mocha pt-2 sm:hidden">
                <a
                  href={SANCTUM_HASH}
                  className="block rounded-md px-4 py-3 font-medium text-sand transition-colors hover:text-champagne focus-visible:outline-2 focus-visible:outline-champagne"
                >
                  Interactive 3D View · Optional
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
