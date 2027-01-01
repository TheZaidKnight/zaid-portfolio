"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Swords } from "lucide-react";
import { GrimoireButton, GrimoireOrnaments } from "./grimoire";

interface SiegeUnlockProps {
  onLaunch: () => void;
  onDismiss: () => void;
  reducedMotion: boolean;
}

/** Announces the secret trial. Rune Memory waits behind it. */
export default function SiegeUnlock({ onLaunch, onDismiss, reducedMotion }: SiegeUnlockProps) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Closes only this, and not the campfire behind it.
      event.stopPropagation();
      onDismiss();
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
    >
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="siege-unlock-title"
        aria-describedby="siege-unlock-text"
        tabIndex={-1}
        initial={reducedMotion ? false : { scale: 0.7, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 210, damping: 17 }}
        className="relative w-full max-w-md rounded-md border border-[#c8a45c]/70 bg-gradient-to-b from-[#2a1712] to-[#14100d] px-7 py-9 text-center shadow-[0_0_90px_rgba(230,120,50,0.35)] outline-none"
      >
        <GrimoireOrnaments />
        <motion.div
          aria-hidden
          initial={reducedMotion ? false : { rotate: -140, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 160, damping: 12 }}
          className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#e6c57c] bg-[#7e1f22] text-[#ffe6b8] shadow-[0_0_40px_rgba(255,130,60,0.6)]"
        >
          <Swords size={38} />
        </motion.div>
        <p className="font-rpg text-sm font-semibold uppercase tracking-[0.16em] text-[#f0a860]">Secret Trial Unlocked</p>
        <h2 id="siege-unlock-title" className="font-rpg mt-1 text-3xl font-semibold text-[#fbeccb] sm:text-4xl">
          Sanctum Siege
        </h2>
        <p id="siege-unlock-text" className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-stone-200">
          The runes remember you. Take up the knight’s greatsword and hold the courtyard against the shadows.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <GrimoireButton onClick={onLaunch}>Begin the siege</GrimoireButton>
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-[4px] px-4 py-2.5 text-sm font-medium text-[#e9d6ae] hover:bg-[#c8a45c]/15 focus-visible:outline-2 focus-visible:outline-[#e6c57c]"
          >
            Keep playing
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
