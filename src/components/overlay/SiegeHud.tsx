"use client";
import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Sword, Wind } from "lucide-react";
import { MAX_HP, type SiegeInput } from "@/components/scene/siege/engine";
import type { SanctumSiege } from "@/components/scene/siege/useSanctumSiege";
import { GrimoireButton, GrimoireOrnaments } from "./grimoire";

interface SiegeHudProps {
  game: SanctumSiege;
  onExit: () => void;
}

export default function SiegeHud({ game, onExit }: SiegeHudProps) {
  const { stats, best } = game;
  const over = stats.phase === "over";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onExit();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onExit]);

  return (
    <motion.section
      aria-label="Sanctum Siege"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { delay: 0.4 } }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="pointer-events-none fixed inset-0 z-40 select-none"
    >
      <div className="absolute left-3 top-[4.5rem] w-64 rounded-md border border-[#c8a45c]/50 bg-[#17130f]/85 p-3 backdrop-blur-md sm:left-6 sm:top-5 sm:w-72">
        <HealthBar hp={stats.hp} />
        <dl className="mt-2.5 grid grid-cols-3 text-center">
          <Figure label="Wave" value={stats.wave} />
          <Figure label="Slain" value={stats.kills} />
          <Figure label="Best wave" value={best} />
        </dl>
      </div>

      <WaveBanner phase={stats.phase} wave={stats.wave} />

      {!over && (
        <>
          <p className="absolute inset-x-0 bottom-6 mx-auto w-max rounded-md bg-[#12100d]/75 px-4 py-2 text-xs text-stone-200 max-lg:hidden pointer-coarse:hidden">
            <Key>WASD</Key> or <Key>Arrows</Key> move, <Key>Space</Key> or <Key>Click</Key> strike, <Key>Shift</Key> or{" "}
            <Key>E</Key> dash
          </p>
          <button
            type="button"
            onClick={onExit}
            className="pointer-events-auto absolute left-3 top-[12.5rem] inline-flex items-center gap-2 rounded-lg border border-amber-200/25 bg-[#12100d]/80 px-3.5 py-2 text-xs font-medium text-amber-100 backdrop-blur-md transition-colors hover:border-amber-200/60 focus-visible:outline-2 focus-visible:outline-amber-300 sm:left-6 sm:top-auto sm:bottom-5 pointer-coarse:sm:bottom-auto pointer-coarse:sm:top-36"
          >
            <LogOut size={14} aria-hidden />
            Exit to Sanctum
          </button>
          <TouchControls inputRef={game.inputRef} dashReady={stats.dashReady} />
        </>
      )}

      {over && <Defeat game={game} onExit={onExit} />}
    </motion.section>
  );
}

function Key({ children }: { children: string }) {
  return <kbd className="font-sans font-semibold text-[#f6e7c8]">{children}</kbd>;
}

function HealthBar({ hp }: { hp: number }) {
  const share = (hp / MAX_HP) * 100;
  return (
    <>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-rpg text-sm font-semibold text-[#f6e7c8]">TheZaidKnight</span>
        <span className="text-xs tabular-nums text-stone-200">
          {hp} / {MAX_HP}
        </span>
      </div>
      <div
        role="meter"
        aria-label="Knight health"
        aria-valuemin={0}
        aria-valuemax={MAX_HP}
        aria-valuenow={hp}
        className="relative h-3.5 overflow-hidden rounded-[3px] border border-[#c8a45c]/70 bg-black/70"
      >
        {/* The pale bar lags behind, showing how much the last blow took */}
        <div className="absolute inset-y-0 left-0 bg-[#f3c9a0]/70 transition-[width] delay-200 duration-500" style={{ width: `${share}%` }} />
        <div
          className={`absolute inset-y-0 left-0 bg-gradient-to-b transition-[width] duration-100 ${
            hp <= 30 ? "from-[#ff6a4a] to-[#a81f1a]" : "from-[#d6494a] to-[#7e1f22]"
          }`}
          style={{ width: `${share}%` }}
        />
      </div>
    </>
  );
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-[11px] text-[#d9c39a]">{label}</dt>
      <dd className="font-rpg text-xl font-semibold leading-tight text-[#f6e7c8]">{value}</dd>
    </div>
  );
}

function WaveBanner({ phase, wave }: { phase: string; wave: number }) {
  const text = phase === "intro" ? "Defend the Sanctum" : phase === "lull" ? `Wave ${wave} cleared` : phase === "fighting" ? `Wave ${wave}` : "";
  return (
    <div role="status" className="absolute inset-x-0 top-[30%] text-center">
      <AnimatePresence mode="wait">
        {text && (
          <motion.p
            key={text}
            initial={{ opacity: 0, scale: 1.25 }}
            // Steps back once read, so it never covers the fight.
            animate={{ opacity: [0, 1, 1, 0], scale: [1.25, 1, 1, 0.98] }}
            transition={{ duration: 1.9, times: [0, 0.15, 0.75, 1] }}
            className="font-rpg text-3xl font-semibold text-[#fbe3ae] [text-shadow:0_2px_14px_rgba(0,0,0,0.95),0_0_34px_rgba(255,130,50,0.6)] sm:text-5xl"
          >
            {text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Defeat({ game, onExit }: SiegeHudProps) {
  const { stats, best, record, start } = game;
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-black/45 p-4">
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="siege-over"
        tabIndex={-1}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 0.6 } }}
        className="relative w-full max-w-sm rounded-md border border-[#c8a45c]/60 bg-[#17130f]/95 px-6 py-8 text-center shadow-2xl outline-none"
      >
        <GrimoireOrnaments />
        <h2 id="siege-over" className="font-rpg text-3xl font-semibold text-[#fbeccb]">
          The knight falls
        </h2>
        <p className="mt-2 text-sm text-stone-200">
          {record ? "Your longest stand yet." : "The shadows will return. So will you."}
        </p>
        <dl className="mt-5 grid grid-cols-3 text-center">
          <Figure label="Wave" value={stats.wave} />
          <Figure label="Slain" value={stats.kills} />
          <Figure label="Best wave" value={best} />
        </dl>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <GrimoireButton onClick={start}>Retry</GrimoireButton>
          <button
            type="button"
            onClick={onExit}
            className="rounded-[4px] px-4 py-2.5 text-sm font-medium text-[#e9d6ae] hover:bg-[#c8a45c]/15 focus-visible:outline-2 focus-visible:outline-[#e6c57c]"
          >
            Exit to Sanctum
          </button>
        </div>
      </motion.div>
    </div>
  );
}

const PAD_REACH = 42;

/** A thumb pad and two buttons, for phones and tablets only. */
function TouchControls({ inputRef, dashReady }: { inputRef: RefObject<SiegeInput>; dashReady: boolean }) {
  const knob = useRef<HTMLDivElement>(null);

  const steer = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2];
    const scale = Math.min(1, PAD_REACH / (Math.hypot(x, y) || 1)) / PAD_REACH;
    Object.assign(inputRef.current, { x: x * scale, z: y * scale });
    knob.current?.style.setProperty("transform", `translate(${x * scale * PAD_REACH}px, ${y * scale * PAD_REACH}px)`);
  };
  const letGo = () => {
    Object.assign(inputRef.current, { x: 0, z: 0 });
    knob.current?.style.setProperty("transform", "none");
  };
  const button =
    "pointer-events-auto flex touch-none items-center justify-center rounded-full border-2 text-[#ffe9c4] backdrop-blur-sm active:scale-95";

  return (
    <div className="hidden pointer-coarse:block">
      <div
        aria-hidden
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          steer(event);
        }}
        onPointerMove={steer}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        className="pointer-events-auto absolute bottom-7 left-6 flex h-32 w-32 touch-none items-center justify-center rounded-full border-2 border-[#c8a45c]/60 bg-[#12100d]/55"
      >
        <div ref={knob} className="h-14 w-14 rounded-full border border-[#e6c57c] bg-[#c8a45c]/60" />
      </div>
      <button
        type="button"
        aria-label="Dash"
        onPointerDown={() => {
          inputRef.current.dash = true;
        }}
        className={`${button} absolute bottom-7 right-28 h-16 w-16 border-[#8fe6ff]/70 bg-[#173040]/70 ${dashReady ? "" : "opacity-45"}`}
      >
        <Wind size={24} aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Strike"
        onPointerDown={() => Object.assign(inputRef.current, { attack: true, aim: null })}
        onPointerUp={() => {
          inputRef.current.attack = false;
        }}
        onPointerCancel={() => {
          inputRef.current.attack = false;
        }}
        className={`${button} absolute bottom-14 right-5 h-20 w-20 border-[#e6c57c]/80 bg-[#7e1f22]/75`}
      >
        <Sword size={30} aria-hidden />
      </button>
    </div>
  );
}
