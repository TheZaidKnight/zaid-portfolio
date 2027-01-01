"use client";
import { useLayoutEffect, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import SanctumLoader from "@/components/scene/SanctumLoader";
import { SANCTUM_HASH } from "@/lib/sanctum";

const KnightSanctumCanvas = dynamic(() => import("@/components/scene/KnightSanctumCanvas"), {
  ssr: false,
  loading: SanctumLoader,
});

const inSanctum = () => window.location.hash === SANCTUM_HASH;

/** How far down the portfolio the visitor was when they entered the Sanctum. */
let returnTo: number | null = null;

function subscribe(notify: () => void) {
  const onChange = () => {
    if (inSanctum()) returnTo ??= window.scrollY;
    notify();
  };
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function leaveSanctum() {
  window.history.pushState(null, "", window.location.pathname + window.location.search);
  // pushState is silent, so tell the listener above.
  window.dispatchEvent(new Event("hashchange"));
}

/**
 * Shows the landing page and 2D portfolio passed as children, or the 3D Sanctum
 * while the address ends in #sanctum. Any plain link to #sanctum opens it.
 */
export default function ViewSwitcher({ children }: { children: ReactNode }) {
  const sanctum = useSyncExternalStore(subscribe, inSanctum, () => false);

  useLayoutEffect(() => {
    if (sanctum || returnTo === null) return;
    window.scrollTo({ top: returnTo, behavior: "instant" });
    returnTo = null;
  }, [sanctum]);

  // Visitors who ask their system for less motion get fades instead of movement.
  if (!sanctum) return <MotionConfig reducedMotion="user">{children}</MotionConfig>;

  return (
    <>
      <KnightSanctumCanvas onExit={leaveSanctum} />
      <button
        type="button"
        onClick={leaveSanctum}
        className="fixed right-4 top-4 z-50 inline-flex items-center gap-2 rounded-md bg-burnt px-4 py-2.5 text-sm font-semibold text-espresso shadow-lg shadow-black/40 transition hover:-translate-y-0.5 hover:bg-burnt-bright active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
      >
        <ArrowLeft size={16} aria-hidden />
        Back to portfolio
      </button>
    </>
  );
}
