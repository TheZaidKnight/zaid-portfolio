"use client";
import type { ReactNode } from "react";

/** Gold filigree for one corner of the drawer, drawn for the top left. */
function Corner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      className={`pointer-events-none absolute z-10 h-7 w-7 fill-none stroke-[#c8a45c] ${className}`}
    >
      <path d="M2 30V9Q2 2 9 2H30" strokeWidth="1.5" />
      <path d="M7 22V13Q7 7 13 7H22" strokeWidth="1" opacity="0.7" />
      <path d="M11 8.5 13.5 11 11 13.5 8.5 11Z" className="fill-[#c8a45c]" stroke="none" />
    </svg>
  );
}

export function GrimoireOrnaments() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[5px] z-10 rounded-[3px] border border-[#c8a45c]/35"
      />
      <Corner className="left-0.5 top-0.5" />
      <Corner className="right-0.5 top-0.5 -scale-x-100" />
      <Corner className="bottom-0.5 left-0.5 -scale-y-100" />
      <Corner className="bottom-0.5 right-0.5 -scale-100" />
    </>
  );
}

/** Crimson wax badge for dates and status. */
export function WaxSeal({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[#c2504a]/50 bg-gradient-to-b from-[#7e1f22] to-[#5c1417] py-1 pl-1.5 pr-3 text-xs font-medium text-[#ffeade] shadow-[inset_0_1px_1px_rgba(255,190,170,0.25),0_1px_3px_rgba(0,0,0,0.5)]">
      <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0">
        <circle cx="8" cy="8" r="7" fill="#a83232" stroke="#d2655c" strokeWidth="1" />
        <path d="M8 3.5 11 8 8 12.5 5 8Z" fill="none" stroke="#ffd9c8" strokeWidth="1.2" />
      </svg>
      {children}
    </span>
  );
}

export function RuneList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-stone-200">
          <svg aria-hidden viewBox="0 0 12 12" className="mt-1.5 h-3 w-3 shrink-0">
            <path d="M6 .8 11.2 6 6 11.2.8 6Z" fill="none" stroke="#c8a45c" />
            <path d="M6 3.6 8.4 6 6 8.4 3.6 6Z" fill="#e6c57c" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function BronzeTags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-[4px] border border-[#b0804a]/60 bg-gradient-to-b from-[#57402a] to-[#33241a] px-2 py-0.5 text-xs font-medium text-[#f7e3c4] shadow-[inset_0_1px_0_rgba(255,220,170,0.2)]"
        >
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

export function GrimoireTabs({ label, tabs, selected, onSelect }: TabsProps) {
  return (
    <div role="group" aria-label={label} className="flex gap-1.5">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={tab.id === selected}
          onClick={() => onSelect(tab.id)}
          className={`min-w-0 flex-1 rounded-[4px] border px-2 py-2 text-xs font-medium leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-[#e6c57c] ${
            tab.id === selected
              ? "border-[#e6c57c] bg-[#c8a45c] text-[#1b140c]"
              : "border-[#c8a45c]/35 text-[#e9d6ae] hover:border-[#c8a45c]/80 hover:bg-[#c8a45c]/10"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function GrimoireButton({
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
      className="rounded-[4px] border border-[#e6c57c] bg-gradient-to-b from-[#d8b56c] to-[#b38a43] px-6 py-2.5 text-sm font-semibold text-[#1b140c] transition-[filter,opacity] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6c57c] disabled:opacity-50"
    >
      {children}
    </button>
  );
}
