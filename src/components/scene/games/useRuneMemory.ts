import { useCallback, useEffect, useMemo, useState } from "react";
import { RUNES } from "../runes";
import { useStoredNumber } from "./storage";

/** The four runes on the monoliths, from left to right. */
export const MONOLITH_RUNES = [RUNES[0], RUNES[1], RUNES[4], RUNES[5]];

const BEST_KEY = "rune-memory-best";
const randomRune = () => Math.floor(Math.random() * MONOLITH_RUNES.length);

type Phase = "idle" | "showing" | "input" | "cleared" | "over";

const MESSAGES: Record<Phase, string> = {
  idle: "Watch the stones light up, then touch them in the same order.",
  showing: "Watch closely…",
  input: "Your turn. Touch the stones.",
  cleared: "Well remembered!",
  over: "The runes fade.",
};

interface RuneMemoryOptions {
  /** Waits before showing the next sequence, while something else has the player's attention. */
  held: boolean;
  onLevel: (level: number) => void;
}

/** Rules of Rune Memory: repeat a sequence that grows by one rune each level. */
export function useRuneMemory({ held, onLevel }: RuneMemoryOptions) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [sequence, setSequence] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [best, saveBest] = useStoredNumber(BEST_KEY);

  // Play the sequence back, faster as it grows.
  useEffect(() => {
    if (phase !== "showing" || held) return;
    const beat = Math.max(380, 760 - sequence.length * 35);
    const timers = sequence.flatMap((rune, i) => [
      setTimeout(() => setLit(rune), 700 + i * beat),
      setTimeout(() => setLit(null), 700 + i * beat + beat * 0.65),
    ]);
    timers.push(setTimeout(() => setPhase("input"), 700 + sequence.length * beat));
    return () => timers.forEach(clearTimeout);
  }, [held, phase, sequence]);

  useEffect(() => {
    if (phase !== "cleared") return;
    const timer = setTimeout(() => {
      setSequence([...sequence, randomRune()]);
      onLevel(sequence.length + 1);
      setPhase("showing");
    }, 800);
    return () => clearTimeout(timer);
  }, [onLevel, phase, sequence]);

  // Let go of a rune the player touched.
  useEffect(() => {
    if (lit === null || phase === "showing") return;
    const timer = setTimeout(() => setLit(null), 260);
    return () => clearTimeout(timer);
  }, [lit, phase, step]);

  const start = useCallback(() => {
    setSequence([randomRune()]);
    setStep(0);
    setLit(null);
    setPhase("showing");
  }, []);

  const reset = useCallback(() => {
    setSequence([]);
    setStep(0);
    setLit(null);
    setPhase("idle");
  }, []);

  const press = useCallback(
    (rune: number) => {
      if (phase !== "input") return;
      setLit(rune);
      if (rune !== sequence[step]) {
        setPhase("over");
        return;
      }
      if (step + 1 < sequence.length) {
        setStep(step + 1);
        return;
      }
      if (sequence.length > best) saveBest(sequence.length);
      setStep(0);
      setPhase("cleared");
    },
    [phase, sequence, step, best, saveBest]
  );

  const level = sequence.length || 1;
  const message = phase === "over" ? `${MESSAGES.over} You reached level ${level}.` : MESSAGES[phase];
  return useMemo(
    () => ({ phase, lit, best, level, message, start, reset, press }),
    [phase, lit, best, level, message, start, reset, press]
  );
}

export type RuneMemoryGame = ReturnType<typeof useRuneMemory>;
