"use client";
import type { ReactNode } from "react";

/** A gold bracket for one corner of a panel, drawn for the top left. */
function Corner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      className={`pointer-events-none absolute z-10 h-5 w-5 fill-none stroke-burnt ${className}`}
    >
      <path d="M2 30V9Q2 2 9 2H30" strokeWidth="1.5" />
    </svg>
  );
}

export function PanelCorners() {
  return (
    <>
      <Corner className="left-1 top-1" />
      <Corner className="right-1 top-1 -scale-x-100" />
      <Corner className="bottom-1 left-1 -scale-y-100" />
      <Corner className="bottom-1 right-1 -scale-100" />
    </>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-ivory">
          <svg aria-hidden viewBox="0 0 12 12" className="mt-1.5 h-3 w-3 shrink-0">
            <path d="M6 .8 11.2 6 6 11.2.8 6Z" fill="none" className="stroke-burnt" />
            <path d="M6 3.6 8.4 6 6 8.4 3.6 6Z" className="fill-champagne" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}

interface TabsProps {
  label: string;
  tabs: { id: string; label: string }[];
  selected: string;
  onSelect: (id: string) => void;
}

export function PanelTabs({ label, tabs, selected, onSelect }: TabsProps) {
  return (
    <div role="group" aria-label={label} className="flex gap-1.5">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={tab.id === selected}
          onClick={() => onSelect(tab.id)}
          className={`min-w-0 flex-1 rounded-md border px-2 py-2 text-xs font-medium leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-champagne ${
            tab.id === selected
              ? "border-burnt bg-burnt text-espresso"
              : "border-burnt/35 text-sand hover:border-burnt/80 hover:bg-burnt/10"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function PanelButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-md bg-burnt px-6 py-2.5 text-sm font-semibold text-espresso transition hover:bg-burnt-bright active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne disabled:opacity-50"
    >
      {children}
    </button>
  );
}

/** The quieter choice beside a PanelButton. */
export function QuietButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md px-4 py-2.5 text-sm font-medium text-sand transition-colors hover:bg-burnt/15 hover:text-champagne focus-visible:outline-2 focus-visible:outline-champagne"
    >
      {children}
    </button>
  );
}
