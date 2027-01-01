"use client";
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, MathUtils, type Group, type MeshBasicMaterial, type MeshStandardMaterial } from "three";
import { CAMPFIRE, DRAG_THRESHOLD } from "../hotspots";
import { Block, Halo, Rock, StoneMaterial } from "../parts";
import type { Rune } from "../runes";
import { noise, runeTexture, stoneTextures } from "../textures";
import { MONOLITH_RUNES, type RuneMemoryGame } from "./useRuneMemory";

/** Angles around the fire, measured from straight behind it. */
const ARC = [-1.12, -0.4, 0.4, 1.12];
const ARC_RADIUS = 1.95;
const FLOAT_HEIGHT = 1.3;

interface RuneMonolithsProps {
  game: RuneMemoryGame;
  reducedMotion: boolean;
}

/** Four floating stones in an arc behind the campfire. */
export default function RuneMonoliths({ game, reducedMotion }: RuneMonolithsProps) {
  return (
    <group position={CAMPFIRE.position} rotation-y={CAMPFIRE.rotationY}>
      {MONOLITH_RUNES.map((rune, i) => (
        <group
          key={rune.name}
          position={[Math.sin(ARC[i]) * ARC_RADIUS, 0, -Math.cos(ARC[i]) * ARC_RADIUS]}
          rotation-y={-ARC[i] * 0.55}
        >
          <Monolith
            rune={rune}
            seed={i}
            lit={game.lit === i}
            playable={game.phase === "input"}
            faded={game.phase === "over"}
            onPress={() => game.press(i)}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}
    </group>
  );
}

interface MonolithProps {
  rune: Rune;
  seed: number;
  lit: boolean;
  playable: boolean;
  faded: boolean;
  onPress: () => void;
  reducedMotion: boolean;
}

function Monolith({ rune, seed, lit, playable, faded, onPress, reducedMotion }: MonolithProps) {
  const [hovered, setHovered] = useState(false);
  const stone = useRef<Group>(null);
  const body = useRef<MeshStandardMaterial>(null);
  const glyph = useRef<MeshBasicMaterial>(null);
  const inviting = hovered && playable;

  useEffect(() => {
    if (!inviting) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [inviting]);

  // Starts below the ground and rises into place.
  useFrame(({ clock }, delta) => {
    if (!stone.current || !body.current || !glyph.current) return;
    const drift = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.2 + seed * 1.7) * 0.05;
    const height = FLOAT_HEIGHT + drift + (lit ? 0.24 : inviting ? 0.06 : 0);
    stone.current.position.y = reducedMotion
      ? FLOAT_HEIGHT
      : MathUtils.damp(stone.current.position.y, height, lit ? 16 : 5 - seed * 0.4, delta);
    body.current.emissiveIntensity = MathUtils.damp(
      body.current.emissiveIntensity,
      lit ? 0.95 : inviting ? 0.2 : 0.03,
      lit ? 26 : 9,
      delta
    );
    glyph.current.opacity = MathUtils.damp(glyph.current.opacity, lit ? 1 : faded ? 0.18 : inviting ? 0.75 : 0.45, 14, delta);
  });

  return (
    <>
      <group ref={stone} position-y={-1.4}>
        {/* Generous click volume, so small screens are easy to play on */}
        <mesh
          visible={false}
          onClick={(event) => {
            event.stopPropagation();
            if (event.delta <= DRAG_THRESHOLD) onPress();
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
        >
          <boxGeometry args={[0.95, 1.55, 0.5]} />
        </mesh>
        <Block size={[0.74, 1.3, 0.28]} bevel={0.09} rotation-z={(noise(seed + 2) - 0.5) * 0.08}>
          <meshStandardMaterial
            ref={body}
            {...stoneTextures()}
            color="#737987"
            bumpScale={3}
            roughness={0.9}
            emissive={rune.color}
            emissiveIntensity={0.03}
          />
        </Block>
        <Rock size={0.2} seed={seed + 3} position={[0.05, -0.74, 0]} scale-y={0.9}>
          <StoneMaterial color="#5c616d" flat />
        </Rock>
        <mesh position={[0, 0.05, 0.155]} raycast={() => null}>
          <planeGeometry args={[0.82, 0.82]} />
          <meshBasicMaterial
            ref={glyph}
            map={runeTexture(rune.path)}
            color={rune.color}
            transparent
            opacity={0}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
        {lit && <Halo color={rune.color} size={3.2} opacity={0.75} />}
      </group>
      {/* Light pooled on the ground below */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.14} raycast={() => null}>
        <ringGeometry args={[0.32, 0.38, 32]} />
        <meshBasicMaterial color={rune.color} transparent opacity={lit ? 0.95 : 0.3} depthWrite={false} />
      </mesh>
    </>
  );
}
