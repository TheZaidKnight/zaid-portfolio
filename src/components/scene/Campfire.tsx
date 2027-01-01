"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type PointLight } from "three";
import { CAMPFIRE } from "./hotspots";
import {
  Embers,
  Flame,
  flicker,
  GlowMaterial,
  Halo,
  Rock,
  STONE_DARK,
  StoneMaterial,
  WOOD_DARK,
  WoodMaterial,
} from "./parts";

export default function Campfire({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  const heat = useRef(0);
  const light = useRef<PointLight>(null);

  useFrame(({ clock }, delta) => {
    heat.current = MathUtils.damp(heat.current, active ? 1 : 0, 6, delta);
    if (!light.current) return;
    light.current.intensity =
      (17 + heat.current * 10) * (reducedMotion ? 1 : flicker(clock.elapsedTime));
  });

  return (
    <group position={CAMPFIRE.position}>
      {Array.from({ length: 9 }, (_, i) => {
        const angle = (i / 9) * Math.PI * 2;
        return (
          <Rock
            key={i}
            size={0.23}
            seed={i * 2 + 1}
            position={[Math.sin(angle) * 0.72, 0.2, Math.cos(angle) * 0.72]}
            rotation={[i, i * 2, 0]}
          >
            <StoneMaterial color={STONE_DARK} flat />
          </Rock>
        );
      })}
      {/* Logs leaning together, charred at the tips */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation-y={(i / 5) * Math.PI * 2 + 0.3}>
          <group position={[0, 0.34, 0.24]} rotation-x={-0.85}>
            <mesh castShadow>
              <cylinderGeometry args={[0.065, 0.085, 0.72, 9]} />
              <WoodMaterial color={WOOD_DARK} upright />
            </mesh>
            <mesh position-y={0.3}>
              <cylinderGeometry args={[0.062, 0.07, 0.16, 9]} />
              <GlowMaterial color="#8a2a10" active={active} base={0.7} />
            </mesh>
          </group>
        </group>
      ))}
      {/* Ember bed, which shows brighter on hover */}
      <mesh position-y={0.17} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.56, 20]} />
        <GlowMaterial color="#ff5a1f" active={active} base={0.6} />
      </mesh>
      <Flame size={[1.15, 1.75]} position={[0, 0.2, 0]} active={active} still={reducedMotion} />
      <Flame size={[0.7, 1.05]} position={[0.16, 0.2, 0.14]} active={active} still={reducedMotion} seed={3} />
      <Embers active={active} still={reducedMotion} />
      <Halo color="#ff7a2c" size={active ? 5.4 : 4.2} opacity={0.36} position={[0, 0.8, 0]} />
      <pointLight ref={light} position-y={1.1} color="#ff9440" intensity={17} distance={9.5} />
    </group>
  );
}
