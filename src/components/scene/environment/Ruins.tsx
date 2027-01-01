"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { PointLight } from "three";
import { RUINS } from "../hotspots";
import {
  Block,
  Blocks,
  Drum,
  Flame,
  flicker,
  Halo,
  MetalMaterial,
  MOSS,
  Rock,
  STONE,
  STONE_DARK,
  StoneMaterial,
  type BlockItem,
} from "../parts";
import { noise } from "../textures";

const { angles: ANGLES, radius: RADIUS } = RUINS;

/** Broken pillars and walls around the back of the courtyard. Each one faces the Oathblade. */
export default function Ruins({ reducedMotion }: { reducedMotion: boolean }) {
  return ANGLES.map((angle, i) => (
    <group
      key={angle}
      position={[Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS]}
      rotation-y={angle + Math.PI}
    >
      {i % 2 === 0 ? (
        // The outer two torches light the scene. The others glow without the cost of a light.
        <Pillar seed={i} lit={i === 0 || i === ANGLES.length - 1} reducedMotion={reducedMotion} />
      ) : (
        <Wall seed={i} />
      )}
    </group>
  ));
}

const DRUM_HEIGHT = 0.72;

function Pillar({ seed, lit, reducedMotion }: { seed: number; lit: boolean; reducedMotion: boolean }) {
  const drums = 3 + Math.round(noise(seed + 3) * 2);
  const broken = seed % 4 === 2;
  const top = 0.5 + drums * DRUM_HEIGHT;

  return (
    <group>
      <Block size={[1.45, 0.28, 1.45]} position-y={0.14} bevel={0.06}>
        <StoneMaterial color={STONE_DARK} />
      </Block>
      <Drum radius={[0.64, 0.52]} height={0.26} position-y={0.4} bevel={0.07}>
        <StoneMaterial />
      </Drum>
      {Array.from({ length: drums }, (_, i) => {
        const last = broken && i === drums - 1;
        return (
          <Drum
            key={i}
            radius={[0.47 - i * 0.012, 0.46 - i * 0.012]}
            height={DRUM_HEIGHT - 0.02}
            sides={14}
            position={[(noise(seed * 9 + i) - 0.5) * 0.06, 0.52 + (i + 0.5) * DRUM_HEIGHT, 0]}
            rotation={[last ? 0.13 : 0, noise(seed + i * 5) * 3, last ? -0.1 : 0]}
          >
            <StoneMaterial color={i % 2 ? STONE : "#7f8490"} flat />
          </Drum>
        );
      })}
      {broken ? (
        <Rock size={0.38} seed={seed + 4} position={[0.06, top + 0.05, -0.05]} scale-y={0.6}>
          <StoneMaterial flat />
        </Rock>
      ) : (
        <group position-y={top} rotation-y={noise(seed) * 0.3}>
          <Drum radius={[0.46, 0.62]} height={0.24} position-y={0.12} bevel={0.05}>
            <StoneMaterial />
          </Drum>
          <Block size={[1.32, 0.26, 1.32]} position-y={0.37} bevel={0.06}>
            <StoneMaterial color={STONE_DARK} />
          </Block>
          <Moss seed={seed + 20} spread={0.55} count={4} y={0.5} />
        </group>
      )}
      <Crack seed={seed} />
      <Moss seed={seed} spread={0.62} count={6} y={0.29} />
      {[0, 1, 2].map((i) => (
        <Rock
          key={i}
          size={0.13 + noise(seed + i) * 0.16}
          seed={seed * 3 + i}
          position={[(i - 1) * 0.7 + 0.2, 0.17, 0.9 + noise(seed + i * 7) * 0.3]}
        >
          <StoneMaterial color={i % 2 ? STONE : STONE_DARK} flat />
        </Rock>
      ))}
      <Sconce seed={seed} lit={lit} reducedMotion={reducedMotion} />
    </group>
  );
}

/** A dark, jagged split running down the front of a pillar. */
function Crack({ seed }: { seed: number }) {
  const points = Array.from({ length: 8 }, (_, i) => ({
    x: -0.2 + (i % 2 ? 0.05 : -0.05) * (0.5 + noise(seed + i)),
    y: 0.85 + i * 0.12 + noise(seed + i + 20) * 0.04,
  }));
  return points.slice(1).map((end, i) => {
    const start = points[i];
    const [dx, dy] = [end.x - start.x, end.y - start.y];
    return (
      <mesh
        key={i}
        position={[(start.x + end.x) / 2, (start.y + end.y) / 2, 0.4]}
        rotation={[0, 0, -Math.atan2(dx, dy)]}
      >
        <boxGeometry args={[0.012 + 0.016 * Math.sin(((i + 1) / 8) * Math.PI), Math.hypot(dx, dy) + 0.012, 0.075]} />
        <meshStandardMaterial color="#1b1c22" roughness={1} />
      </mesh>
    );
  });
}

function Moss({ seed, spread, count, y }: { seed: number; spread: number; count: number; y: number }) {
  return Array.from({ length: count }, (_, i) => {
    const angle = noise(seed * 7 + i) * Math.PI * 2;
    return (
      <Rock
        key={i}
        size={0.14 + noise(seed + i * 3) * 0.15}
        seed={seed + i}
        position={[Math.sin(angle) * spread, y, Math.cos(angle) * spread]}
        scale-y={0.35}
        castShadow={false}
      >
        <meshStandardMaterial color={i % 2 ? MOSS : "#687f3b"} roughness={1} flatShading />
      </Rock>
    );
  });
}

/** Wrought-iron torch bracket on the courtyard side of a pillar. */
function Sconce({ seed, lit, reducedMotion }: { seed: number; lit: boolean; reducedMotion: boolean }) {
  const light = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    if (light.current) light.current.intensity = 13 * (reducedMotion ? 1 : flicker(clock.elapsedTime, seed));
  });

  return (
    <group position={[0, 2.05, 0.46]}>
      <Block size={[0.16, 0.5, 0.05]} bevel={0.02}>
        <MetalMaterial />
      </Block>
      {/* Curled arm */}
      <mesh position={[0, -0.02, 0.15]} rotation={[0, Math.PI / 2, Math.PI]} castShadow>
        <torusGeometry args={[0.16, 0.022, 8, 16, Math.PI]} />
        <MetalMaterial />
      </mesh>
      <group position={[0, 0.06, 0.31]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.13, 0.06, 0.2, 8, 1, true]} />
          <MetalMaterial />
        </mesh>
        <mesh position-y={0.1} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.135, 0.018, 8, 20]} />
          <MetalMaterial />
        </mesh>
        <mesh position-y={0.09} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.11, 12]} />
          <meshBasicMaterial color="#ff8a3a" />
        </mesh>
        <Flame size={[0.42, 0.62]} position={[0, 0.06, 0]} still={reducedMotion} seed={seed + 1} />
        <Halo color="#ff8c3c" size={2.1} opacity={0.42} position={[0, 0.28, 0]} />
        {lit && <pointLight ref={light} position={[0, 0.4, 0.3]} color="#ff9a4a" intensity={13} distance={7.5} />}
      </group>
    </group>
  );
}

const WALL_BLOCK = 0.62;
const COURSE = 0.38;

/** A length of masonry that has lost most of its upper courses. */
function Wall({ seed }: { seed: number }) {
  const bricks = useMemo(
    () =>
      Array.from({ length: 4 }, (_, row) => {
        const offset = (row % 2) * 0.5;
        return Array.from({ length: 4 }, (_, i): BlockItem | null => {
          const id = seed * 31 + row * 7 + i;
          if (row > 1 && noise(id) < row * 0.24) return null;
          return {
            position: [
              (i - 1.5 + offset * 0.8) * WALL_BLOCK,
              COURSE * (row + 0.5) + 0.05,
              (noise(id + 3) - 0.5) * 0.07,
            ],
            rotation: [0, (noise(id + 5) - 0.5) * 0.08, (noise(id + 8) - 0.5) * 0.03],
            scale: [0.92 + noise(id + 2) * 0.1, 1, 0.94 + noise(id + 4) * 0.12],
            color: ["#777c88", "#8b909b", "#686d79", "#6f7a63"][Math.floor(noise(id + 6) * 4)],
          };
        }).filter((brick) => brick !== null);
      }).flat(),
    [seed]
  );
  return (
    <group>
      <Blocks items={bricks} size={[WALL_BLOCK, COURSE - 0.015, 0.62]} bevel={0.055}>
        <StoneMaterial color="#ffffff" />
      </Blocks>
      <Moss seed={seed + 40} spread={0.75} count={5} y={0.12} />
      <Rock size={0.24} seed={seed} position={[0.75, 0.2, 0.7]}>
        <StoneMaterial flat />
      </Rock>
    </group>
  );
}
