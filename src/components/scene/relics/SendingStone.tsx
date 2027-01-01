"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { Drum, GlowMaterial, Halo, RuneBand, STONE_DARK, StoneMaterial } from "../parts";
import type { RelicProps } from "./index";

/** A tiered arcane pedestal. A crystal floats above it inside two turning rune rings. */
export default function SendingStone({ active, color, reducedMotion }: RelicProps) {
  const crystal = useRef<Group>(null);
  const shards = useRef<Group>(null);
  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    if (crystal.current) {
      crystal.current.rotation.y += delta * (active ? 1.6 : 0.5);
      crystal.current.position.y = 1.95 + Math.sin(clock.elapsedTime * 1.6) * 0.07;
    }
    if (shards.current) shards.current.rotation.y -= delta * 0.4;
  });

  return (
    <group>
      <Drum radius={[1.08, 1.02]} height={0.2} sides={6} position-y={0.1}>
        <StoneMaterial color={STONE_DARK} flat />
      </Drum>
      <Drum radius={[0.84, 0.78]} height={0.2} sides={6} position-y={0.29}>
        <StoneMaterial flat />
      </Drum>
      <Drum radius={[0.62, 0.56]} height={0.18} sides={6} position-y={0.47}>
        <StoneMaterial color={STONE_DARK} flat />
      </Drum>
      <Drum radius={[0.36, 0.3]} height={0.5} sides={6} position-y={0.8}>
        <StoneMaterial flat />
      </Drum>
      <Drum radius={[0.34, 0.54]} height={0.24} sides={12} position-y={1.14} bevel={0.04}>
        <StoneMaterial color={STONE_DARK} />
      </Drum>
      {/* Pool of light in the bowl, and glowing seams between the tiers */}
      <mesh position-y={1.27} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.42, 32]} />
        <GlowMaterial color={color} active={active} base={0.8} />
      </mesh>
      <mesh position-y={1.27} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.45, 0.028, 8, 40]} />
        <GlowMaterial color={color} active={active} />
      </mesh>
      {[
        [0.39, 0.85],
        [0.57, 0.63],
      ].map(([y, radius]) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
          <torusGeometry args={[radius - 0.06, 0.014, 6, 6]} />
          <GlowMaterial color={color} active={active} base={0.7} />
        </mesh>
      ))}

      <group ref={crystal} position-y={1.95}>
        <mesh scale={[0.62, 1.2, 0.62]} castShadow>
          <octahedronGeometry args={[0.36]} />
          <GlowMaterial color={color} active={active} base={0.8} />
        </mesh>
      </group>
      <group ref={shards} position-y={1.75}>
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            position={[Math.sin(i * 1.57) * 0.4, (i % 2) * 0.35, Math.cos(i * 1.57) * 0.4]}
            rotation={[0.4, i, 0.3]}
          >
            <octahedronGeometry args={[0.06]} />
            <GlowMaterial color={color} active={active} />
          </mesh>
        ))}
      </group>

      <RuneBand
        radius={0.68}
        height={0.15}
        color={color}
        active={active}
        speed={reducedMotion ? 0 : 0.06}
        tilt={0.32}
        position={[0, 1.95, 0]}
      />
      <RuneBand
        radius={0.88}
        height={0.13}
        color="#c9b5ff"
        active={active}
        speed={reducedMotion ? 0 : -0.04}
        tilt={-0.24}
        position={[0, 1.95, 0]}
      />
      <Halo color={color} size={active ? 3.4 : 2.6} opacity={0.45} position={[0, 1.95, 0]} />
      <pointLight position-y={1.95} color={color} intensity={active ? 14 : 8} distance={6} />
    </group>
  );
}
