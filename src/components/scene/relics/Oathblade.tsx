"use client";
import {
  Block,
  Drum,
  GlowMaterial,
  GOLD,
  Halo,
  MetalMaterial,
  MOSS,
  Rock,
  RuneBand,
  STONE_DARK,
  StoneMaterial,
  WOOD_DARK,
  WoodMaterial,
} from "../parts";
import type { RelicProps } from "./index";

/** The sword in the stone, on a stepped octagonal pedestal. */
export default function Oathblade({ active, color, reducedMotion }: RelicProps) {
  return (
    <group>
      <Drum radius={[1.92, 1.86]} height={0.3} sides={8} position-y={0.15} bevel={0.06}>
        <StoneMaterial color={STONE_DARK} flat />
      </Drum>
      <Drum radius={[1.52, 1.44]} height={0.22} sides={8} position-y={0.4} bevel={0.05}>
        <StoneMaterial flat />
      </Drum>
      <Rock size={1} seed={3} detail={2} position-y={0.88} scale={[1.02, 0.72, 0.92]}>
        <StoneMaterial flat />
      </Rock>
      <Rock size={0.42} seed={8} position={[-0.85, 0.62, 0.45]}>
        <StoneMaterial color={STONE_DARK} flat />
      </Rock>
      <Rock size={0.3} seed={12} position={[0.88, 0.6, 0.5]}>
        <StoneMaterial flat />
      </Rock>
      {[[-0.72, 0.86, 0.6], [0.55, 1.18, 0.42], [0.98, 0.56, -0.1]].map((position, i) => (
        <Rock key={i} size={0.2} seed={i} position={position as [number, number, number]} scale-y={0.4}>
          <meshStandardMaterial color={MOSS} roughness={1} flatShading />
        </Rock>
      ))}

      {/* Blade: a flattened diamond with a glowing fuller, point down in the rock */}
      <mesh position-y={2.2} scale={[1, 1, 0.34]} castShadow>
        <cylinderGeometry args={[0.17, 0.13, 1.62, 4]} />
        <meshStandardMaterial color="#dbe4f2" roughness={0.2} metalness={0.75} flatShading />
      </mesh>
      <mesh position-y={2.2}>
        <boxGeometry args={[0.055, 1.5, 0.125]} />
        <GlowMaterial color={color} active={active} base={1.3} />
      </mesh>

      {/* Hilt */}
      <Block size={[0.86, 0.12, 0.17]} position-y={3.05} bevel={0.05}>
        <MetalMaterial color={GOLD} />
      </Block>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block size={[0.24, 0.12, 0.15]} position={[side * 0.49, 3.0, 0]} rotation-z={side * -0.55} bevel={0.05}>
            <MetalMaterial color={GOLD} />
          </Block>
          <mesh position={[side * 0.6, 2.93, 0]} castShadow>
            <sphereGeometry args={[0.075, 16, 12]} />
            <MetalMaterial color={GOLD} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.05, 0.1]}>
        <octahedronGeometry args={[0.065]} />
        <GlowMaterial color={color} active={active} />
      </mesh>
      <mesh position-y={3.36} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 0.52, 12]} />
        <WoodMaterial color={WOOD_DARK} />
      </mesh>
      {[3.17, 3.29, 3.41, 3.53].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.063, 0.012, 6, 16]} />
          <MetalMaterial color={GOLD} />
        </mesh>
      ))}
      <mesh position-y={3.72} castShadow>
        <octahedronGeometry args={[0.13]} />
        <GlowMaterial color={color} active={active} />
      </mesh>

      <RuneBand
        radius={1.32}
        height={0.24}
        color={color}
        active={active}
        speed={reducedMotion ? 0 : 0.02}
        position={[0, 0.8, 0]}
      />
      <Halo color={color} size={active ? 4.6 : 3.6} opacity={0.32} position={[0, 2.2, 0]} />
      <pointLight position={[0, 2.2, 1.1]} color={color} intensity={active ? 16 : 9} distance={7} />
    </group>
  );
}
