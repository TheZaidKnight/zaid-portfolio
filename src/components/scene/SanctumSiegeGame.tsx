"use client";
import { useEffect, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector3, type Group } from "three";
import type { OrbitControls } from "three-stdlib";
import { siegeView } from "./hotspots";
import { ease, GROUND } from "./npcs/body";
import KnightPersona from "./npcs/KnightPersona";
import { Halo } from "./parts";
import { DeathEmbers, SlashArc } from "./siege/effects";
import Enemies from "./siege/Enemies";
import { createSiege, PLAYER_START, stepSiege, type Siege, type SiegeInput } from "./siege/engine";
import { readStats, type SiegeStats } from "./siege/useSanctumSiege";
import { useSiegeControls } from "./siege/useSiegeControls";

interface SanctumSiegeGameProps {
  inputRef: RefObject<SiegeInput>;
  onReport: (stats: SiegeStats) => void;
  reducedMotion: boolean;
}

/**
 * The secret trial: the courtyard as an arena, with the knight under the player's control.
 * Mount it with a new `key` to start over. Its HUD is in overlay/SiegeHud.tsx.
 */
export default function SanctumSiegeGame({ inputRef, onReport, reducedMotion }: SanctumSiegeGameProps) {
  const siege = useRef<Siege>(null!);
  siege.current ??= createSiege();
  const shown = useRef("");

  useSiegeControls(inputRef, siege);

  useFrame((_, delta) => {
    stepSiege(siege.current, inputRef.current, delta);
    inputRef.current.dash = false;
    const stats = readStats(siege.current);
    const summary = Object.values(stats).join();
    if (summary === shown.current) return;
    shown.current = summary;
    onReport(stats);
  });

  return (
    <>
      <Hero siege={siege} reducedMotion={reducedMotion} />
      <Enemies siege={siege} />
      <SlashArc siege={siege} />
      <DeathEmbers siege={siege} />
      <FollowCamera siege={siege} reducedMotion={reducedMotion} />
    </>
  );
}

/** The knight, driven by the engine through refs so nothing re-renders mid-fight. */
function Hero({ siege, reducedMotion }: { siege: RefObject<Siege>; reducedMotion: boolean }) {
  const root = useRef<Group>(null);
  const tilt = useRef<Group>(null);
  const attackPhase = useRef(0);
  const stride = useRef(0);
  const flash = useRef(0);

  useFrame((_, delta) => {
    if (!root.current || !tilt.current) return;
    const { player, phase, t } = siege.current;
    root.current.position.set(player.x, GROUND, player.z);
    root.current.rotation.y = player.facing;
    attackPhase.current = player.swing < 0 ? 0 : player.swing + Math.min(player.swingT, 0.999);
    stride.current = player.stride;
    flash.current = player.flash;
    const lean = phase === "over" ? -1.45 * ease(t / 0.7) : player.dashT > 0 ? 0.35 : 0;
    tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, lean, 14, delta);
  });

  return (
    <group ref={root} position={[PLAYER_START.x, GROUND, PLAYER_START.z]}>
      <group ref={tilt}>
        <KnightPersona mode="combat" attackPhase={attackPhase} stride={stride} flash={flash} reducedMotion={reducedMotion} />
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.04} raycast={() => null}>
        <ringGeometry args={[0.5, 0.56, 40]} />
        <meshBasicMaterial color="#8fe6ff" transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <Halo color="#58cdf5" size={2.6} opacity={0.16} position={[0, 1.1, 0]} />
    </group>
  );
}

const goal = new Vector3();

/** Trails the knight once CameraRig has flown in. Keeps the same angle, so "up" is always away. */
function FollowCamera({ siege, reducedMotion }: { siege: RefObject<Siege>; reducedMotion: boolean }) {
  const look = useRef<Vector3>(null);

  useEffect(() => {
    look.current = null;
  }, []);

  useFrame(({ camera, controls, size, clock }, delta) => {
    const { phase, player, shake } = siege.current;
    if (phase === "intro") return;
    const view = siegeView(size.width / size.height);
    look.current ??= new Vector3(...view.target);
    goal.set(view.target[0] + player.x * 0.7, view.target[1], view.target[2] + (player.z - PLAYER_START.z) * 0.7);
    look.current.lerp(goal, 1 - Math.exp(-5 * delta));

    const jolt = reducedMotion ? 0 : shake * shake * 0.16;
    camera.position.set(
      look.current.x + view.position[0] - view.target[0] + Math.sin(clock.elapsedTime * 71) * jolt,
      look.current.y + view.position[1] - view.target[1] + Math.sin(clock.elapsedTime * 83) * jolt,
      look.current.z + view.position[2] - view.target[2]
    );
    camera.lookAt(look.current);
    // CameraRig flies home from wherever the controls say we are looking.
    (controls as OrbitControls | null)?.target.copy(look.current);
  });
  return null;
}
