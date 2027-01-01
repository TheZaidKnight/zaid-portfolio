"use client";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Castle, ScrollText } from "lucide-react";
import SanctumLoader from "@/components/scene/SanctumLoader";

const KnightSanctumCanvas = dynamic(() => import("@/components/scene/KnightSanctumCanvas"), {
  ssr: false,
  loading: SanctumLoader,
});

type View = "3d" | "2d";

const STORAGE_KEY = "portfolio-view";
const VIEWS = [
  { id: "3d", short: "3D", label: "3D Sanctum", icon: Castle },
  { id: "2d", short: "2D", label: "2D Quick View", icon: ScrollText },
] as const;

const listeners = new Set<() => void>();
let current: View | null = null;

function readView(): View {
  if (!current) {
    try {
      current = localStorage.getItem(STORAGE_KEY) === "2d" ? "2d" : "3d";
    } catch {
      current = "3d"; // Storage can be blocked; the choice then lasts for this visit.
    }
  }
  return current;
}

function saveView(view: View) {
  current = view;
  try {
    localStorage.setItem(STORAGE_KEY, view);
  } catch {}
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/**
 * Switches between the 3D Sanctum and the 2D portfolio passed as children.
 * The server sends the 2D portfolio under a loader, so crawlers and visitors
 * without JavaScript still get the full content.
 */
export default function ViewSwitcher({ children }: { children: ReactNode }) {
  const view = useSyncExternalStore<View | null>(subscribe, readView, () => null);
  const exitTo2d = useCallback(() => saveView("2d"), []);

  if (!view) {
    return (
      <>
        {children}
        <div id="view-loader">
          <SanctumLoader />
        </div>
        <noscript>
          <style>{"#view-loader { display: none; }"}</style>
        </noscript>
      </>
    );
  }

  return (
    <>
      {view === "3d" ? <KnightSanctumCanvas onExit={exitTo2d} /> : children}
      {/* In 2D the toggle shares the navbar row on phones and sits just below it on desktop. */}
      <div
        role="group"
        aria-label="Portfolio view"
        className={`fixed flex gap-1 rounded-lg border border-amber-200/25 bg-[#12100d]/85 p-1 backdrop-blur-md ${
          view === "3d" ? "right-4 top-4 z-50" : "right-[4.5rem] top-2.5 z-50 md:right-4 md:top-[4.5rem] md:z-30"
        }`}
      >
        {VIEWS.map(({ id, short, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-pressed={view === id}
            onClick={() => saveView(id)}
            className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${
              view === id ? "bg-amber-300 text-[#1a130a]" : "text-stone-300 hover:text-amber-50"
            }`}
          >
            <Icon size={14} aria-hidden />
            {view === "2d" && <span className="sm:hidden">{short}</span>}
            <span className={view === "2d" ? "max-sm:hidden" : ""}>{label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
