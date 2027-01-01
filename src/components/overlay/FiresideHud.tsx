"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Swords, X } from "lucide-react";
import type { FiresideGame } from "@/components/scene/hotspots";
import { MONOLITH_RUNES, type RuneMemoryGame } from "@/components/scene/games/useRuneMemory";
import { total, type Pair, type TavernDiceGame } from "@/components/scene/games/useTavernDice";
import { GrimoireButton, GrimoireTabs } from "./grimoire";

const GAMES: { id: FiresideGame; label: string }[] = [
  { id: "dice", label: "Tavern Dice" },
  { id: "runes", label: "Rune Memory" },
];

interface FiresideHudProps {
  game: FiresideGame;
  onGameChange: (game: FiresideGame) => void;
  dice: TavernDiceGame;
  runes: RuneMemoryGame;
  /** Starts Sanctum Siege. Left out until it has been unlocked. */
  onSiege?: () => void;
  onClose: () => void;
}

/** Score and controls for the campfire games. The games themselves are played in the scene. */
export default function FiresideHud({ game, onGameChange, dice, runes, onSiege, onClose }: FiresideHudProps) {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.section
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-label="Fireside Games"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { delay: 0.5, duration: 0.4 } }}
      exit={{ opacity: 0, y: 24, transition: { duration: 0.2 } }}
      className="fixed inset-x-2 bottom-2 z-40 mx-auto max-w-md rounded-md border border-[#c8a45c]/60 bg-[#17130f]/90 p-3 text-stone-200 shadow-2xl shadow-black/60 outline-none backdrop-blur-xl sm:bottom-5"
    >
      <div className="mb-3 flex items-center gap-2">
        <div className="flex-1">
          <GrimoireTabs
            label="Games"
            tabs={GAMES}
            selected={game}
            onSelect={(id) => onGameChange(id as FiresideGame)}
          />
        </div>
        {onSiege && (
          <button
            type="button"
            onClick={onSiege}
            aria-label="Enter the secret trial, Sanctum Siege"
            title="Sanctum Siege"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#d9c39a]/80 transition-colors hover:bg-[#a83232]/30 hover:text-[#ffd9c8] focus-visible:outline-2 focus-visible:outline-[#e6c57c]"
          >
            <Swords size={17} aria-hidden />
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close and return to overview"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#d9c39a] transition-colors hover:bg-[#c8a45c]/15 hover:text-[#f6e7c8] focus-visible:outline-2 focus-visible:outline-[#e6c57c]"
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      {game === "dice" ? <DiceHud game={dice} /> : <RunesHud game={runes} />}
    </motion.section>
  );
}

function DiceHud({ game }: { game: TavernDiceGame }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <Score name="You" roll={game.player} wins={game.wins.player} />
        <GrimoireButton onClick={game.roll} disabled={game.phase !== "idle"}>
          {game.finished ? "New duel" : "Roll"}
        </GrimoireButton>
        <Score name="Innkeeper" roll={game.keeper} wins={game.wins.keeper} />
      </div>
      <Status>{game.message}</Status>
    </>
  );
}

function Score({ name, roll, wins }: { name: string; roll: Pair | null; wins: number }) {
  return (
    <div className="flex-1 text-center">
      <p className="font-rpg text-sm font-semibold text-[#f6e7c8]">{name}</p>
      <p className="font-rpg text-2xl font-semibold leading-tight text-[#e6c57c]">
        {roll ? total(roll) : "–"}
        {roll && (
          <span className="sr-only">
            {" "}
            from {roll[0]} and {roll[1]}
          </span>
        )}
      </p>
      <p className="mt-1 flex justify-center gap-1.5">
        <span className="sr-only">{wins} of 2 rounds won</span>
        {[0, 1].map((i) => (
          <span
            key={i}
            aria-hidden
            className={`h-2.5 w-2.5 rotate-45 border border-[#c8a45c] ${i < wins ? "bg-[#e6c57c]" : ""}`}
          />
        ))}
      </p>
    </div>
  );
}

function RunesHud({ game }: { game: RuneMemoryGame }) {
  const waiting = game.phase === "idle" || game.phase === "over";
  return (
    <>
      <div className="flex items-center gap-3">
        <Stat label="Level" value={game.level} />
        {waiting && (
          <GrimoireButton onClick={game.start}>{game.phase === "idle" ? "Begin" : "Try again"}</GrimoireButton>
        )}
        <Stat label="Best cleared" value={game.best} />
      </div>
      <Status>
        {game.message}
        {game.phase === "showing" && game.lit !== null && (
          <span className="sr-only"> {MONOLITH_RUNES[game.lit].name}</span>
        )}
      </Status>
      {/* The stones are clicked in the scene. These appear when someone plays by keyboard. */}
      <div role="group" aria-label="Rune stones" className="flex justify-center gap-2">
        {MONOLITH_RUNES.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-disabled={game.phase !== "input"}
            onClick={() => game.press(i)}
            className="sr-only text-xs text-[#f6e7c8] focus-visible:not-sr-only focus-visible:rounded focus-visible:px-2 focus-visible:py-1 focus-visible:outline-2 focus-visible:outline-[#e6c57c]"
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <p className="flex-1 text-center text-xs text-[#d9c39a]">
      {label}
      <span className="font-rpg block text-2xl font-semibold leading-tight text-[#f6e7c8]">{value}</span>
    </p>
  );
}

function Status({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mt-2 text-center text-sm text-stone-200">
      {children}
    </p>
  );
}
