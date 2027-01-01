"use client";
import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      suppressHydrationWarning
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-md bg-burnt px-4 py-2 text-sm font-semibold text-espresso transition hover:-translate-y-0.5 hover:bg-burnt-bright hover:shadow-[0_8px_28px_-6px_rgba(200,121,44,0.65)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
    >
      <Printer size={16} aria-hidden />
      Print or save as PDF
    </button>
  );
}
