import { useCallback, useMemo, useRef, useState } from "react";
import { useStoredNumber } from "../games/storage";
import { MAX_HP, type Siege, type SiegeInput, type SiegePhase } from "./engine";

/** What the HUD shows. Changes a few times a second at most, unlike the fight itself. */
export interface SiegeStats {
  phase: SiegePhase;
  wave: number;
  kills: number;
  hp: number;
  dashReady: boolean;
}

const FRESH: SiegeStats = { phase: "intro", wave: 0, kills: 0, hp: MAX_HP, dashReady: true };

const noInput = (): SiegeInput => ({ x: 0, z: 0, attack: false, dash: false, aim: null });

export const readStats = ({ phase, wave, kills, hp, player }: Siege): SiegeStats => ({
  phase,
  wave,
  kills,
  hp,
  dashReady: player.dashCooldown === 0,
});

/** Starts, restarts and leaves Sanctum Siege, and keeps its score. */
export function useSanctumSiege() {
  /** 0 when not playing. A new number starts a fresh fight. */
  const [run, setRun] = useState(0);
  const [stats, setStats] = useState(FRESH);
  const [best, saveBest] = useStoredNumber("sanctum-siege-best-wave");
  const [record, setRecord] = useState(false);
  /** Written by the keyboard, pointer and touch controls. Read by the fight every frame. */
  const inputRef = useRef(noInput());

  const start = useCallback(() => {
    inputRef.current = noInput();
    setStats(FRESH);
    setRecord(false);
    setRun((current) => current + 1);
  }, []);
  const exit = useCallback(() => setRun(0), []);

  const report = useCallback(
    (next: SiegeStats) => {
      setStats(next);
      if (next.wave <= best) return;
      saveBest(next.wave);
      // The first ever wave isn't much of a record.
      if (best > 0) setRecord(true);
    },
    [best, saveBest]
  );

  return useMemo(
    () => ({ run, active: run > 0, stats, best, record, inputRef, start, exit, report }),
    [run, stats, best, record, start, exit, report]
  );
}

export type SanctumSiege = ReturnType<typeof useSanctumSiege>;
