"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, PlaneGeometry, Shape, type Group, type Mesh } from "three";
import {
  Block,
  Drum,
  GlowMaterial,
  GOLD,
  MetalMaterial,
  STONE_DARK,
  StoneMaterial,
  WOOD_DARK,
  WoodMaterial,
} from "../parts";
import type { RelicProps } from "./index";

const CLOTH_WIDTH = 1.35;
const CLOTH_LENGTH = 2.35;

/** A war banner behind a pedestal that holds an open chronicle. */
export default function HallOfDeeds({ active, color, reducedMotion }: RelicProps) {
  return (
    <group>
      <Banner active={active} color={color} reducedMotion={reducedMotion} />

      <group position={[0, 0, 0.45]}>
        <Block size={[1.3, 0.2, 1.1]} position-y={0.1} bevel={0.05}>
          <StoneMaterial color={STONE_DARK} />
        </Block>
        <Block size={[1.05, 0.18, 0.88]} position-y={0.28} bevel={0.05}>
          <StoneMaterial />
        </Block>
        <Drum radius={[0.38, 0.3]} height={0.68} sides={8} position-y={0.7} bevel={0.04}>
          <StoneMaterial flat />
        </Drum>
        <group position-y={1.16} rotation-x={0.34}>
          <Block size={[1.12, 0.13, 0.8]} bevel={0.045}>
            <StoneMaterial color={STONE_DARK} />
          </Block>
          <Block size={[0.98, 0.04, 0.66]} position-y={0.085} bevel={0.015}>
            <meshStandardMaterial color="#5a1f1c" roughness={0.7} />
          </Block>
          {[-1, 1].map((side) => (
            <Block
              key={side}
              size={[0.45, 0.07, 0.58]}
              position={[side * 0.225, 0.14, 0]}
              rotation-z={side * 0.1}
              bevel={0.025}
            >
              <GlowMaterial color="#f3dfae" active={active} base={0.22} />
            </Block>
          ))}
          <mesh position={[0.02, 0.19, 0.1]}>
            <boxGeometry args={[0.035, 0.012, 0.62]} />
            <meshStandardMaterial color="#a32a2f" roughness={0.6} />
          </mesh>
        </group>
      </group>
      <pointLight position={[0, 2.4, 1.6]} color={color} intensity={active ? 13 : 7} distance={6} />
    </group>
  );
}

function Banner({ active, color, reducedMotion }: RelicProps) {
  const cloth = useRef<Group>(null);
  const fabric = useRef<Mesh>(null);

  // A plane with a swallowtail hem. Its columns move together, so it ripples like cloth.
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(CLOTH_WIDTH, CLOTH_LENGTH, 12, 16);
    const points = plane.getAttribute("position");
    for (let i = 0; i < points.count; i++) {
      const down = 0.5 - points.getY(i) / CLOTH_LENGTH;
      const hem = CLOTH_LENGTH - 0.5 * (1 - Math.abs(points.getX(i)) / (CLOTH_WIDTH / 2));
      points.setY(i, -down * hem);
    }
    return plane;
  }, []);
  const shield = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-0.32, 0.36);
    shape.lineTo(0.32, 0.36);
    shape.lineTo(0.32, -0.05);
    shape.quadraticCurveTo(0.28, -0.35, 0, -0.5);
    shape.quadraticCurveTo(-0.28, -0.35, -0.32, -0.05);
    shape.closePath();
    return shape;
  }, []);

  useFrame(({ clock }) => {
    if (reducedMotion || !cloth.current || !fabric.current) return;
    const time = clock.elapsedTime;
    cloth.current.rotation.x = Math.sin(time * 1.1) * 0.035;
    const points = fabric.current.geometry.getAttribute("position");
    for (let i = 0; i < points.count; i++) {
      const down = -points.getY(i) / CLOTH_LENGTH;
      points.setZ(i, Math.sin(points.getX(i) * 3.2 + down * 3 - time * 2.2) * 0.055 * down);
    }
    points.needsUpdate = true;
    fabric.current.geometry.computeVertexNormals();
  });

  return (
    <group position={[0, 0, -0.5]}>
      <Drum radius={[0.36, 0.26]} height={0.3} sides={8} position-y={0.15}>
        <StoneMaterial color={STONE_DARK} flat />
      </Drum>
      <mesh position-y={2.1} castShadow>
        <cylinderGeometry args={[0.065, 0.085, 4.2, 12]} />
        <WoodMaterial color={WOOD_DARK} upright />
      </mesh>
      {[1.1, 2.6].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.09, 0.09, 0.09, 12]} />
          <MetalMaterial color={GOLD} />
        </mesh>
      ))}
      <mesh position-y={4.28} scale={[0.7, 1.4, 0.7]} castShadow>
        <octahedronGeometry args={[0.17]} />
        <MetalMaterial color={GOLD} />
      </mesh>
      <mesh position={[0, 3.9, 0.1]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 1.6, 12]} />
        <MetalMaterial color={GOLD} />
      </mesh>
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 3.9, 0.1]} castShadow>
          <sphereGeometry args={[0.085, 16, 12]} />
          <MetalMaterial color={GOLD} />
        </mesh>
      ))}
      <group ref={cloth} position={[0, 3.88, 0.17]}>
        <mesh ref={fabric} geometry={geometry} castShadow>
          <meshStandardMaterial
            color="#96222f"
            emissive={color}
            emissiveIntensity={active ? 0.28 : 0.05}
            roughness={0.88}
            side={DoubleSide}
          />
        </mesh>
        {/* Gold trim along the top, and the emblem */}
        <mesh position={[0, -0.06, 0.012]}>
          <planeGeometry args={[CLOTH_WIDTH, 0.07]} />
          <MetalMaterial color={GOLD} />
        </mesh>
        <mesh position={[0, -0.85, 0.075]}>
          <shapeGeometry args={[shield]} />
          <meshStandardMaterial color={GOLD} roughness={0.45} metalness={0.45} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
