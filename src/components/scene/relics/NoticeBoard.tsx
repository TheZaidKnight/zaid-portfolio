"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, PointLight } from "three";
import {
  Block,
  Blocks,
  flicker,
  GlowMaterial,
  Halo,
  IRON,
  MetalMaterial,
  Rock,
  StoneMaterial,
  WOOD,
  WOOD_DARK,
  WoodMaterial,
  type BlockItem,
} from "../parts";
import { noise } from "../textures";
import type { RelicProps } from "./index";

const ROOF_TILT = 0.62;
const SHINGLE_TONES = ["#6f4a30", "#5c3b27", "#7b5437", "#4f3424"];

/** Overlapping rows of shingles for one side of the roof, from the ridge down. */
const SHINGLES: BlockItem[] = Array.from({ length: 5 }, (_, row) =>
  Array.from({ length: 12 }, (_, i): BlockItem => {
    const id = row * 17 + i;
    return {
      position: [(i - 5.5 + (row % 2) * 0.45) * 0.34 - 0.07, 0.1 - row * 0.006, -0.42 + row * 0.2 + noise(id) * 0.03],
      rotation: [0.13, (noise(id + 4) - 0.5) * 0.06, 0],
      scale: [0.94 + noise(id + 8) * 0.08, 1, 1],
      color: SHINGLE_TONES[Math.floor(noise(id + 2) * SHINGLE_TONES.length)],
    };
  })
).flat();

/** The board itself. Its project notices are separate, clickable objects in ProjectNotices. */
export default function NoticeBoard({ active, color, reducedMotion }: RelicProps) {
  return (
    <group>
      {[-1.66, 1.66].map((x) => (
        <group key={x} position-x={x}>
          <Block size={[0.24, 3.3, 0.24]} position-y={1.65} bevel={0.035}>
            <WoodMaterial color={WOOD_DARK} upright />
          </Block>
          {/* Stone footing */}
          <Block size={[0.5, 0.26, 0.5]} position-y={0.13} bevel={0.06}>
            <StoneMaterial />
          </Block>
          <Rock size={0.15} seed={x + 5} position={[x * 0.18, 0.14, 0.32]}>
            <StoneMaterial flat />
          </Rock>
          {/* Diagonal brace up to the roof */}
          <Block
            size={[0.12, 0.75, 0.12]}
            position={[-Math.sign(x) * 0.24, 2.98, -0.02]}
            rotation-z={Math.sign(x) * 0.75}
            bevel={0.02}
          >
            <WoodMaterial color={WOOD_DARK} upright />
          </Block>
        </group>
      ))}

      {/* Planks between two frame beams */}
      {[1.28, 1.6, 1.92, 2.24, 2.56].map((y, i) => (
        <Block
          key={y}
          size={[3.1, 0.31, 0.1]}
          position={[0, y, (noise(i) - 0.5) * 0.015]}
          rotation-z={(noise(i + 9) - 0.5) * 0.015}
          bevel={0.02}
        >
          <WoodMaterial color={i % 2 ? WOOD : "#7a4e30"} />
        </Block>
      ))}
      {[1.03, 2.8].map((y) => (
        <Block key={y} size={[3.62, 0.19, 0.2]} position={[0, y, 0.01]} bevel={0.035}>
          <WoodMaterial color={WOOD_DARK} />
        </Block>
      ))}
      {[-1, 1].map((x) => [-1, 1].map((y) => <CornerBracket key={`${x}${y}`} x={x} y={y} />))}

      {/* Shingled roof on a ridge beam */}
      <group position-y={3.28}>
        {[0, Math.PI].map((turn) => (
          <group key={turn} rotation-y={turn}>
            <group position={[0, -0.02, 0.36]} rotation-x={ROOF_TILT}>
              <Block size={[4.05, 0.07, 0.95]} bevel={0.02}>
                <WoodMaterial color={WOOD_DARK} />
              </Block>
              <Blocks items={SHINGLES} size={[0.33, 0.045, 0.3]} bevel={0.015}>
                <WoodMaterial color="#ffffff" upright />
              </Blocks>
            </group>
          </group>
        ))}
        <Block size={[4.25, 0.16, 0.18]} position-y={0.33} bevel={0.04}>
          <WoodMaterial color={WOOD_DARK} />
        </Block>
      </group>

      <HangingLantern active={active} color={color} reducedMotion={reducedMotion} />
    </group>
  );
}

/** An L-shaped iron plate with rivets over one corner of the frame. */
function CornerBracket({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x * 1.66, y < 0 ? 1.03 : 2.8, 0.135]} scale={[x, y, 1]}>
      <mesh position-x={-0.14}>
        <boxGeometry args={[0.46, 0.1, 0.03]} />
        <MetalMaterial />
      </mesh>
      <mesh position-y={-0.16}>
        <boxGeometry args={[0.1, 0.36, 0.03]} />
        <MetalMaterial />
      </mesh>
      {[[0, 0], [-0.28, 0], [0, -0.28]].map(([rx, ry]) => (
        <mesh key={`${rx}${ry}`} position={[rx, ry, 0.02]}>
          <sphereGeometry args={[0.024, 10, 8]} />
          <MetalMaterial color="#6d7280" />
        </mesh>
      ))}
    </group>
  );
}

/** Hangs from an iron arm in front of the board and lights the notices. */
function HangingLantern({ active, color, reducedMotion }: RelicProps) {
  const lantern = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    if (lantern.current && !reducedMotion) lantern.current.rotation.z = Math.sin(time * 1.2) * 0.06;
    if (light.current) light.current.intensity = (active ? 14 : 9) * (reducedMotion ? 1 : flicker(time, 5));
  });

  return (
    <group position={[1.66, 2.62, 0]}>
      <mesh position={[0, 0.06, 0.4]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.68, 8]} />
        <MetalMaterial />
      </mesh>
      <mesh position={[0, -0.02, 0.28]} rotation={[0.75, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.38, 6]} />
        <MetalMaterial />
      </mesh>
      <group ref={lantern} position={[0, 0.05, 0.68]}>
        <mesh position-y={-0.06}>
          <torusGeometry args={[0.045, 0.01, 6, 14]} />
          <MetalMaterial />
        </mesh>
        <group position-y={-0.34}>
          <mesh position-y={0.18} rotation-y={Math.PI / 4} castShadow>
            <coneGeometry args={[0.19, 0.14, 4]} />
            <MetalMaterial />
          </mesh>
          <mesh>
            <boxGeometry args={[0.15, 0.23, 0.15]} />
            <GlowMaterial color={color} active={active} base={1.6} />
          </mesh>
          {[-1, 1].map((cx) =>
            [-1, 1].map((cz) => (
              <mesh key={`${cx}${cz}`} position={[cx * 0.09, 0, cz * 0.09]}>
                <boxGeometry args={[0.022, 0.26, 0.022]} />
                <meshStandardMaterial color={IRON} roughness={0.5} metalness={0.6} />
              </mesh>
            ))
          )}
          <Block size={[0.24, 0.045, 0.24]} position-y={-0.14} bevel={0.015}>
            <MetalMaterial />
          </Block>
          <Halo color={color} size={1.5} opacity={0.5} />
        </group>
      </group>
      {/* Set in front of the board and towards its middle, so all three notices catch the light */}
      <pointLight ref={light} position={[-0.95, -0.15, 1.2]} color={color} intensity={9} distance={6.5} />
    </group>
  );
}
