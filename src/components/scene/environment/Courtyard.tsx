"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, type MeshBasicMaterial } from "three";
import { HOTSPOTS } from "../hotspots";
import { Blocks, MOSS, Rock, StoneMaterial, type BlockItem } from "../parts";
import { noise, runeCircleTexture } from "../textures";

const TONES = ["#6d727e", "#7d828d", "#8e929c", "#777a80", "#686f70"];
const INLAY_INNER = 1.95;
const INLAY_OUTER = 3.05;

const COBBLES: BlockItem[] = Array.from({ length: 9 }, (_, ring) => {
  const radius = 1 + ring;
  const count = Math.round((2 * Math.PI * radius) / 1.05);
  const width = (2 * Math.PI * radius) / count;
  return Array.from({ length: count }, (_, i): BlockItem => {
    const seed = ring * 97 + i + 1;
    const angle = ((i + (ring % 2) / 2) / count) * Math.PI * 2;
    return {
      position: [Math.sin(angle) * radius, -0.06 + noise(seed) * 0.035, Math.cos(angle) * radius],
      // Half turns keep the shared stone texture from visibly repeating.
      rotation: [(noise(seed + 7) - 0.5) * 0.03, angle + (i % 2) * Math.PI, (noise(seed + 9) - 0.5) * 0.03],
      scale: [width * 0.95, 1, 1],
      color: noise(seed + 200) > 0.9 ? "#6b7a58" : TONES[Math.floor(noise(seed + 500) * TONES.length)],
    };
  });
}).flat();

/** Moss that has crept in between the stones, thicker toward the rim. */
const MOSS_TUFTS = Array.from({ length: 30 }, (_, i) => {
  const angle = noise(i + 11) * Math.PI * 2;
  const radius = 4 + Math.sqrt(noise(i + 71)) * 5.3;
  return { position: [Math.sin(angle) * radius, 0.09, Math.cos(angle) * radius] as const, size: 0.12 + noise(i + 5) * 0.2 };
});

export default function Courtyard({ bladeActive, reducedMotion }: { bladeActive: boolean; reducedMotion: boolean }) {
  return (
    <group>
      <Blocks items={COBBLES} size={[1, 0.3, 0.94]} bevel={0.07}>
        <StoneMaterial color="#ffffff" />
      </Blocks>
      {MOSS_TUFTS.map(({ position, size }, i) => (
        <Rock key={i} size={size} seed={i} position={[...position]} scale-y={0.22} castShadow={false}>
          <meshStandardMaterial color={i % 3 ? MOSS : "#64793a"} roughness={1} flatShading />
        </Rock>
      ))}
      <mesh position-y={-0.42} receiveShadow>
        <cylinderGeometry args={[9.7, 10, 0.7, 48]} />
        <StoneMaterial color="#4a4d57" />
      </mesh>
      {/* Underside of the floating isle */}
      <Rock size={1} seed={4} detail={6} flatTop position-y={-0.6} scale={[9, 5.6, 9]} castShadow={false}>
        <StoneMaterial color="#454149" flat />
      </Rock>
      <RuneCircle active={bladeActive} reducedMotion={reducedMotion} />
    </group>
  );
}

/** Glowing runes cut into a band of dark stone around the Oathblade. */
function RuneCircle({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  const glow = useRef<MeshBasicMaterial>(null);
  const color = HOTSPOTS.find(({ id }) => id === "about")!.color;

  useFrame(({ clock }) => {
    if (!glow.current) return;
    const pulse = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.3) * 0.12;
    glow.current.opacity = (active ? 1 : 0.7) + pulse;
  });

  return (
    <group rotation-x={-Math.PI / 2} position-y={0.135}>
      <mesh receiveShadow>
        <ringGeometry args={[INLAY_INNER, INLAY_OUTER, 72]} />
        <StoneMaterial color="#3f434e" />
      </mesh>
      <mesh position-z={0.008} raycast={() => null}>
        <planeGeometry args={[INLAY_OUTER * 2, INLAY_OUTER * 2]} />
        <meshBasicMaterial
          ref={glow}
          map={runeCircleTexture()}
          color={color}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
