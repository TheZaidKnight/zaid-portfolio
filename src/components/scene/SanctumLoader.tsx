"use client";
import { Swords } from "lucide-react";

export default function SanctumLoader() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-5 bg-[#0a0d16] text-amber-100"
    >
      <div className="flex h-16 w-16 animate-pulse items-center justify-center rounded-full border border-amber-200/30 bg-amber-200/5 motion-reduce:animate-none">
        <Swords size={26} aria-hidden />
      </div>
      <p className="font-rpg text-lg">Lighting the braziers…</p>
    </div>
  );
}
