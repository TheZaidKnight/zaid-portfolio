"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { MathUtils, Matrix4, Quaternion, Vector3, type Group } from "three";
import { CAMPFIRE, TRAY } from "../hotspots";
import { Block, Drum, GOLD, MetalMaterial, WOOD, WOOD_DARK, WoodMaterial } from "../parts";
import { noise } from "../textures";
import { TUMBLE_SECONDS, type Pair, type Throw } from "./useTavernDice";

const DIE = 0.4;
const FLOOR = TRAY.height + 0.05;
const UP = new Vector3(0, 1, 0);

/** Which way each face points on an unturned die. Opposite faces add up to seven. */
const FACE_NORMALS: Record<number, Vector3> = {
  1: new Vector3(0, 1, 0),
  2: new Vector3(0, 0, 1),
  3: new Vector3(1, 0, 0),
  4: new Vector3(-1, 0, 0),
  5: new Vector3(0, 0, -1),
  6: new Vector3(0, -1, 0),
};

const NEAR = DIE * 0.25;
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-NEAR, -NEAR], [NEAR, NEAR]],
  3: [[-NEAR, -NEAR], [0, 0], [NEAR, NEAR]],
  4: [[-NEAR, -NEAR], [-NEAR, NEAR], [NEAR, -NEAR], [NEAR, NEAR]],
  5: [[-NEAR, -NEAR], [-NEAR, NEAR], [0, 0], [NEAR, -NEAR], [NEAR, NEAR]],
  6: [[-NEAR, -NEAR], [-NEAR, 0], [-NEAR, NEAR], [NEAR, -NEAR], [NEAR, 0], [NEAR, NEAR]],
};

/** A wooden tray on a barrel by the fire. The dice inside show the latest throw. */
export default function DiceTray({ thrown, reducedMotion }: { thrown: Throw | null; reducedMotion: boolean }) {
  const [width, depth] = TRAY.size;
  return (
    <group position={CAMPFIRE.position} rotation-y={CAMPFIRE.rotationY}>
      <group position={[TRAY.position[0], 0, TRAY.position[2]]}>
        {/* Barrel */}
        <Drum radius={[0.5, 0.58]} height={(TRAY.height - 0.08) / 2} sides={18} position-y={0.1 + (TRAY.height - 0.08) / 4}>
          <WoodMaterial upright />
        </Drum>
        <Drum radius={[0.58, 0.5]} height={(TRAY.height - 0.08) / 2} sides={18} position-y={0.1 + ((TRAY.height - 0.08) * 3) / 4}>
          <WoodMaterial upright />
        </Drum>
        {[0.24, TRAY.height - 0.1].map((y) => (
          <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.545, 0.025, 6, 32]} />
            <MetalMaterial />
          </mesh>
        ))}

        {/* Tray, lined with felt */}
        <Block size={[width, 0.08, depth]} position-y={TRAY.height} bevel={0.02}>
          <WoodMaterial color={WOOD_DARK} />
        </Block>
        <mesh position-y={TRAY.height + 0.046} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[width - 0.1, depth - 0.1]} />
          <meshStandardMaterial color="#264a35" roughness={1} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <Block size={[width + 0.08, 0.24, 0.09]} position={[0, TRAY.height + 0.07, (side * depth) / 2]} bevel={0.03}>
              <WoodMaterial color={WOOD} />
            </Block>
            <Block size={[0.09, 0.24, depth]} position={[(side * width) / 2, TRAY.height + 0.07, 0]} bevel={0.03}>
              <WoodMaterial color={WOOD} upright />
            </Block>
            {[-1, 1].map((end) => (
              <mesh key={end} position={[(side * width) / 2, TRAY.height + 0.19, (end * depth) / 2]} castShadow>
                <sphereGeometry args={[0.05, 14, 10]} />
                <MetalMaterial color={GOLD} />
              </mesh>
            ))}
          </group>
        ))}

        {([0, 1] as const).map((index) => (
          <Die key={index} index={index} thrown={thrown} reducedMotion={reducedMotion} />
        ))}
      </group>
    </group>
  );
}

/** Height above the floor of a bouncing object: three hops, each lower than the last. */
function bounce(t: number) {
  if (t < 0.36) return 1 - (t / 0.36) ** 2;
  const hop = (start: number, end: number, height: number) => {
    const x = (t - start) / (end - start);
    return height * 4 * x * (1 - x);
  };
  if (t < 0.68) return hop(0.36, 0.68, 0.34);
  if (t < 0.88) return hop(0.68, 0.88, 0.1);
  return t < 1 ? hop(0.88, 1, 0.025) : 0;
}

/** Plans one die's flight. It always comes to rest with the rolled face up. */
function planFlight(thrown: Throw | null, index: 0 | 1) {
  const id = thrown?.id ?? 0;
  const faces: Pair = thrown?.faces ?? [6, 6];
  const random = (salt: number) => noise(id * 13 + index * 5 + salt);
  const turn = new Quaternion().setFromAxisAngle(UP, (random(1) - 0.5) * 1.1);
  // The Innkeeper throws from the far side of the tray.
  const from = thrown?.side === "keeper" ? -1 : 1;
  const x = (index ? 1 : -1) * 0.34 + (random(2) - 0.5) * 0.08;
  return {
    rest: turn.multiply(new Quaternion().setFromUnitVectors(FACE_NORMALS[faces[index]], UP)),
    end: new Vector3(x, FLOOR, (random(3) - 0.5) * 0.3),
    start: new Vector3(x + 0.5 * from, FLOOR, 1.5 * from),
    axis: new Vector3(-from, (random(4) - 0.5) * 0.7, -0.5 * from).normalize(),
    spin: Math.PI * (4.5 + random(5) * 1.5),
  };
}

const matrix = new Matrix4();
const tumble = new Quaternion();

function Die({ index, thrown, reducedMotion }: { index: 0 | 1; thrown: Throw | null; reducedMotion: boolean }) {
  const die = useRef<Group>(null);
  const flight = useMemo(() => planFlight(thrown, index), [thrown, index]);
  const progress = useRef({ flight, seconds: TUMBLE_SECONDS });

  useFrame((_, delta) => {
    if (!die.current) return;
    if (progress.current.flight !== flight) progress.current = { flight, seconds: 0 };
    // Real time, so the throw ends with the score even when frames drop.
    progress.current.seconds += delta;
    const t = reducedMotion || !thrown ? 1 : MathUtils.clamp(progress.current.seconds / TUMBLE_SECONDS, 0, 1);
    const travel = 1 - (1 - t) ** 3;

    tumble.setFromAxisAngle(flight.axis, (1 - travel) * flight.spin);
    die.current.quaternion.copy(tumble).multiply(flight.rest);

    // Distance from the die's middle to its lowest corner, so corners touch the felt but never sink in.
    const m = matrix.makeRotationFromQuaternion(die.current.quaternion).elements;
    const support = (DIE / 2) * (Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9]));
    die.current.position.lerpVectors(flight.start, flight.end, travel);
    die.current.position.y = FLOOR + support + bounce(t) * 0.95;
  });

  return (
    <group ref={die}>
      <RoundedBox args={[DIE, DIE, DIE]} radius={0.055} smoothness={4} castShadow>
        <meshStandardMaterial color="#f3e3c0" roughness={0.38} />
      </RoundedBox>
      {Object.entries(FACE_NORMALS).map(([face, normal]) => (
        <Face key={face} pips={PIPS[Number(face)]} normal={normal} />
      ))}
    </group>
  );
}

function Face({ pips, normal }: { pips: [number, number][]; normal: Vector3 }) {
  const rotation = useMemo(() => new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), normal), [normal]);
  return (
    <group quaternion={rotation}>
      {pips.map(([x, y]) => (
        <mesh key={`${x},${y}`} position={[x, y, DIE / 2 + 0.002]}>
          <circleGeometry args={[pips.length === 1 ? 0.056 : 0.04, 20]} />
          <meshStandardMaterial color="#6b1418" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
