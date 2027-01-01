"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Swords } from "lucide-react";
import { PanelButton, PanelCorners, QuietButton } from "./panel";

interface SiegeUnlockProps {
  onLaunch: () => void;
  onDismiss: () => void;
  reducedMotion: boolean;
}

/** Announces the hidden game. Rune Memory waits behind it. */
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
        className="relative w-full max-w-md rounded-md border border-burnt/60 bg-espresso px-7 py-9 text-center shadow-2xl shadow-black/60 outline-none"
      >
        <PanelCorners />
        <motion.div
          aria-hidden
          initial={reducedMotion ? false : { rotate: -140, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 160, damping: 12 }}
          className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-burnt/60 bg-burnt/10 text-champagne"
        >
          <Swords size={38} />
        </motion.div>
        <p className="text-sm font-medium text-burnt-bright">Hidden game unlocked</p>
        <h2 id="siege-unlock-title" className="font-display mt-1 text-3xl font-semibold text-champagne sm:text-4xl">
          Sanctum Siege
        </h2>
        <p id="siege-unlock-text" className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-ivory">
          You control the knight. Hold off each wave of enemies for as long as you can.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <PanelButton onClick={onLaunch}>Play now</PanelButton>
          <QuietButton onClick={onDismiss}>Keep playing Rune Memory</QuietButton>
        </div>
      </motion.div>
    </motion.div>
  );
}
