import { useCallback, useEffect, useMemo, useState } from "react";

export type Pair = [number, number];
export type Side = "player" | "keeper";

export interface Throw {
  /** Changes with every throw, so the dice know when to tumble. */
  id: number;
  side: Side;
  faces: Pair;
}

/** Seconds a throw takes to come to rest. */
export const TUMBLE_SECONDS = 1.5;
const WINS_NEEDED = 2;
const PAUSE_MS = 750;

const rollDie = () => 1 + Math.floor(Math.random() * 6);
export const total = ([a, b]: Pair) => a + b;

interface Duel {
  phase: "idle" | Side | "between";
  thrown: Throw | null;
  player: Pair | null;
  keeper: Pair | null;
  wins: Record<Side, number>;
  /** Who took the last round. Null while dice are in the air, and after a tie. */
  winner: Side | null;
  message: string;
}

const NEW_DUEL: Duel = {
  phase: "idle",
  thrown: null,
  player: null,
  keeper: null,
  wins: { player: 0, keeper: 0 },
  winner: null,
  message: "Highest total takes the round. Best of three.",
};

function throwDice(duel: Duel, side: Side): Duel {
  return {
    ...duel,
    phase: side,
    thrown: { id: (duel.thrown?.id ?? 0) + 1, side, faces: [rollDie(), rollDie()] },
    message: side === "player" ? "Your dice tumble…" : "The Innkeeper throws…",
  };
}

function scoreRound(duel: Duel, player: Pair, keeper: Pair): Duel {
  const margin = total(player) - total(keeper);
  const wins = {
    player: duel.wins.player + (margin > 0 ? 1 : 0),
    keeper: duel.wins.keeper + (margin < 0 ? 1 : 0),
  };
  let message = "A tie! Throw again.";
  if (margin > 0) message = "You take the round.";
  if (margin < 0) message = "The Innkeeper takes the round.";
  if (wins.player === WINS_NEEDED) message = "Victory! The ale is on the house.";
  if (wins.keeper === WINS_NEEDED) message = "The Innkeeper wins and grins. Another go?";
  const winner = margin > 0 ? "player" : margin < 0 ? "keeper" : null;
  return { ...duel, phase: "idle", keeper, wins, winner, message };
}

/** Rules of the duel: you throw, then the Innkeeper throws the same two dice. */
export function useTavernDice(reducedMotion: boolean) {
  const [duel, setDuel] = useState(NEW_DUEL);
  const { phase } = duel;

  useEffect(() => {
    if (phase === "idle") return;
    const tumble = reducedMotion ? 250 : TUMBLE_SECONDS * 1000 + 100;
    const timer = setTimeout(
      () =>
        setDuel((current) => {
          const { thrown, player } = current;
          if (current.phase === "between" || !thrown) return throwDice(current, "keeper");
          if (current.phase === "player") {
            return { ...current, phase: "between", player: thrown.faces, message: `You rolled ${total(thrown.faces)}.` };
          }
          return scoreRound(current, player ?? [1, 1], thrown.faces);
        }),
      phase === "between" ? PAUSE_MS : tumble
    );
    return () => clearTimeout(timer);
  }, [phase, reducedMotion]);

  const roll = useCallback(
    () =>
      setDuel((current) => {
        if (current.phase !== "idle") return current;
        const over = Math.max(current.wins.player, current.wins.keeper) === WINS_NEEDED;
        const wins = over ? NEW_DUEL.wins : current.wins;
        return throwDice({ ...current, wins, winner: null, player: null, keeper: null }, "player");
      }),
    []
  );
  const reset = useCallback(() => setDuel(NEW_DUEL), []);

  const finished = Math.max(duel.wins.player, duel.wins.keeper) === WINS_NEEDED;
  return useMemo(() => ({ ...duel, finished, roll, reset }), [duel, finished, roll, reset]);
}

export type TavernDiceGame = ReturnType<typeof useTavernDice>;
