"use client";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group, type Mesh } from "three";
import type { Vec3 } from "../hotspots";
import { Block, Drum, GOLD, IRON, MetalMaterial, WoodMaterial } from "../parts";
import { Bone, clamp01, ClothMaterial, ease, GROUND, Turned } from "./body";

export type InnkeeperMood = "idle" | "thinking" | "grin" | "defeat";

const SKIN = "#d99a72";
const HAIR = "#7a4523";
const TUNIC = "#7a4a24";
const SLEEVES = "#d8c6a0";
const APRON = "#e3d8bd";
const LEATHER = "#4a2e1c";
const SIDES = [-1, 1] as const;

/** How long the big reactions last before settling into a held expression. */
const REACTION_SECONDS = 2.4;
const WALK_SECONDS = 1.5;

/** The face for each mood. `smile` bends the mouth, `brows` lifts them, `slant` angles them. */
const FACES: Record<InnkeeperMood, { smile: number; open: number; brows: number; slant: number }> = {
  idle: { smile: 0.35, open: 0, brows: 0, slant: 0 },
  thinking: { smile: -0.15, open: 0, brows: 0.012, slant: -0.28 },
  grin: { smile: 1.25, open: 1, brows: 0.035, slant: -0.18 },
  defeat: { smile: -0.9, open: 0, brows: 0.03, slant: 0.42 },
};

interface InnkeeperNpcProps {
  mood?: InnkeeperMood;
  position: Vec3;
  /** Facing. */
  rotationY?: number;
  /** A point to walk around on the way to a new position, such as behind the fire. */
  via?: Vec3;
  reducedMotion?: boolean;
}

/** The keeper of the tavern dice, and a poor loser. */
export default function InnkeeperNpc({ mood = "idle", position, rotationY = 0, via, reducedMotion = false }: InnkeeperNpcProps) {
  const root = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const mugArm = useRef<Group>(null);
  const freeArm = useRef<Group>(null);
  const smile = useRef<Mesh>(null);
  const teeth = useRef<Group>(null);
  const brows = useRef<(Group | null)[]>([]);
  const lids = useRef<Group>(null);
  const legs = useRef<(Group | null)[]>([]);
  const since = useRef(0);
  const walk = useRef({ from: position, to: position, t: 1 });

  useEffect(() => {
    since.current = 0;
  }, [mood]);

  const [toX, toY, toZ] = position;
  useEffect(() => {
    const { current } = root;
    if (!current) return;
    const from: Vec3 = [current.position.x, current.position.y - GROUND, current.position.z];
    const still = Math.hypot(from[0] - toX, from[2] - toZ) < 0.05;
    walk.current = { from, to: [toX, toY, toZ], t: still || reducedMotion ? 1 : 0 };
  }, [toX, toY, toZ, reducedMotion]);

  useFrame(({ clock }, delta) => {
    if (!root.current || !torso.current || !head.current || !mugArm.current || !freeArm.current) return;
    if (!smile.current || !teeth.current || !lids.current) return;
    const time = reducedMotion ? 0 : clock.elapsedTime;
    since.current += delta;
    const reacting = reducedMotion ? 0 : 1 - ease((since.current - REACTION_SECONDS + 0.5) / 0.5);
    const beat = since.current;
    const to = (from: number, target: number, speed = 9) => MathUtils.damp(from, target, speed, delta);

    // Stroll to a new spot along a curve.
    const route = walk.current;
    const walking = route.t < 1;
    route.t = Math.min(1, route.t + delta / WALK_SECONDS);
    const along = ease(route.t);
    const middle = via ?? route.to;
    const curve = (i: number) =>
      (1 - along) ** 2 * route.from[i] + 2 * along * (1 - along) * middle[i] + along ** 2 * route.to[i];
    const [x, z] = [curve(0), curve(2)];
    const heading = Math.atan2(x - root.current.position.x, z - root.current.position.z);
    const facing = walking && route.t < 0.85 ? heading : rotationY;
    const turn = Math.atan2(Math.sin(facing - root.current.rotation.y), Math.cos(facing - root.current.rotation.y));
    root.current.rotation.y += turn * (1 - Math.exp(-8 * delta));
    const step = walking ? Math.sin(time * 10) : 0;
    root.current.position.set(x, GROUND + Math.abs(step) * 0.05, z);
    SIDES.forEach((side, i) => {
      const leg = legs.current[i];
      if (leg) leg.rotation.x = to(leg.rotation.x, step * side * 0.6, 20);
    });

    // Body language
    const breath = Math.sin(time * 1.7);
    const pose = { lean: 0, nod: 0, shake: 0, tilt: 0, mug: 0, shrug: 0, chin: 0 };
    if (mood === "thinking") {
      Object.assign(pose, { lean: 0.1, nod: 0.16, tilt: Math.sin(time * 1.6) * 0.09, chin: 1 });
    } else if (mood === "grin") {
      const toast = ease(beat / 0.35);
      Object.assign(pose, {
        lean: 0.1 + 0.12 * reacting,
        nod: -0.04 + Math.sin(beat * 8) * 0.14 * reacting,
        mug: toast * (0.35 + 0.65 * reacting),
      });
    } else if (mood === "defeat") {
      Object.assign(pose, {
        lean: -0.04,
        nod: 0.14,
        shake: Math.sin(beat * 7.5) * 0.34 * reacting * clamp01(beat * 3),
        shrug: ease(beat / 0.25) * reacting,
      });
    }
    torso.current.rotation.x = to(torso.current.rotation.x, pose.lean);
    torso.current.scale.y = 1 + breath * 0.008;
    head.current.rotation.set(
      to(head.current.rotation.x, pose.nod, 16),
      to(head.current.rotation.y, pose.shake, 18),
      to(head.current.rotation.z, pose.tilt)
    );
    head.current.position.y = to(head.current.position.y, 1.5 - pose.shrug * 0.03);
    mugArm.current.rotation.x = to(mugArm.current.rotation.x, -pose.mug * 1.0 + pose.shrug * 0.15 + breath * 0.02);
    mugArm.current.rotation.z = to(mugArm.current.rotation.z, pose.shrug * 0.5);
    mugArm.current.position.y = to(mugArm.current.position.y, 1.34 + pose.shrug * 0.07);
    freeArm.current.rotation.x = to(freeArm.current.rotation.x, -pose.chin * 0.75 - pose.shrug * 0.35);
    freeArm.current.rotation.z = to(freeArm.current.rotation.z, -pose.shrug * 0.6 + pose.chin * 0.42);
    freeArm.current.position.y = to(freeArm.current.position.y, 1.34 + pose.shrug * 0.07);

    // Face
    const face = FACES[mood];
    // The arc is drawn as a frown, so a smile turns it over.
    smile.current.scale.y = to(smile.current.scale.y, -face.smile, 11);
    teeth.current.scale.y = to(teeth.current.scale.y, Math.max(0.001, face.open), 11);
    SIDES.forEach((side, i) => {
      const brow = brows.current[i];
      if (!brow) return;
      // One brow goes up while he weighs his throw.
      const quizzical = mood === "thinking" && side === 1 ? 0.03 : 0;
      brow.position.y = to(brow.position.y, 0.235 + face.brows + quizzical);
      brow.rotation.z = to(brow.rotation.z, side * -face.slant);
    });
    const blink = !reducedMotion && (time % 3.7) < 0.12 ? 1 : mood === "grin" ? 0.35 : 0.05;
    lids.current.scale.y = to(lids.current.scale.y, blink, 40);
  });

  return (
    <group ref={root} position={[position[0], position[1] + GROUND, position[2]]} rotation-y={rotationY}>
      {SIDES.map((side, i) => (
        <group
          key={side}
          ref={(group) => {
            legs.current[i] = group;
          }}
          position={[side * 0.15, 0.62, 0]}
        >
          <Bone from={[0, 0.05, 0]} to={[0, -0.42, 0]} radius={[0.13, 0.1]}>
            <ClothMaterial color="#3d3a33" />
          </Bone>
          <Drum radius={[0.11, 0.13]} height={0.24} position-y={-0.42} bevel={0.02}>
            <meshStandardMaterial color={LEATHER} roughness={0.75} />
          </Drum>
          <Block size={[0.19, 0.13, 0.33]} position={[0, -0.55, 0.06]} bevel={0.05}>
            <meshStandardMaterial color={LEATHER} roughness={0.75} />
          </Block>
        </group>
      ))}

      <group ref={torso} position-y={0}>
        <Belly />
        <group ref={mugArm} position={[-0.38, 1.34, 0]}>
          <Sleeve side={-1} />
          <group position={[-0.02, -0.28, 0.42]}>
            <Mug />
          </group>
        </group>
        <group ref={freeArm} position={[0.38, 1.34, 0]}>
          <Sleeve side={1} />
        </group>

        <group ref={head} position-y={1.5}>
          <Skull />
          {/* Mouth: an arc that bends from frown to smile, with teeth behind it for the grin */}
          <group position={[0, 0.035, 0.232]}>
            <mesh ref={smile}>
              <torusGeometry args={[0.07, 0.013, 8, 20, Math.PI]} />
              <meshStandardMaterial color="#6d2a1f" roughness={0.7} />
            </mesh>
            <group ref={teeth} scale={[1, 0.001, 1]}>
              <mesh position-z={-0.004} rotation-z={Math.PI}>
                <circleGeometry args={[0.076, 20, 0, Math.PI]} />
                <meshStandardMaterial color="#3d120d" roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.016, 0.001]}>
                <planeGeometry args={[0.118, 0.026]} />
                <meshStandardMaterial color="#fff3dc" roughness={0.5} />
              </mesh>
            </group>
          </group>
          {SIDES.map((side, i) => (
            <group
              key={side}
              ref={(group) => {
                brows.current[i] = group;
              }}
              position={[side * 0.083, 0.235, 0.212]}
            >
              <Block size={[0.105, 0.034, 0.045]} bevel={0.015}>
                <meshStandardMaterial color={HAIR} roughness={1} />
              </Block>
            </group>
          ))}
          <group ref={lids} position={[0, 0.215, 0.2]} scale={[1, 0.05, 1]}>
            {SIDES.map((side) => (
              <mesh key={side} position={[side * 0.08, -0.026, 0.0]}>
                <boxGeometry args={[0.07, 0.056, 0.05]} />
                <meshStandardMaterial color="#c98a63" roughness={0.8} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

const TUNIC_SHAPE: [number, number][] = [
  [0.44, 0.42], [0.45, 0.45], [0.41, 0.68], [0.45, 0.88], [0.43, 1.06], [0.38, 1.26], [0.3, 1.4], [0.15, 1.48], [0, 1.49],
];

function Belly() {
  return (
    <group>
      <Turned outline={TUNIC_SHAPE} scale={[1, 1, 0.86]}>
        <ClothMaterial color={TUNIC} />
      </Turned>
      {/* Apron: the front of a slightly larger shell */}
      <mesh position-y={0.81} scale={[1, 1, 0.88]} castShadow>
        <cylinderGeometry args={[0.43, 0.46, 0.72, 18, 1, true, -0.85, 1.7]} />
        <ClothMaterial color={APRON} />
      </mesh>
      <mesh position-y={1.27} scale={[1, 1, 0.9]} castShadow>
        <cylinderGeometry args={[0.395, 0.452, 0.22, 12, 1, true, -0.42, 0.84]} />
        <ClothMaterial color={APRON} />
      </mesh>
      {/* Ale stains */}
      {[[-0.16, 0.72, 0.05], [0.12, 0.6, 0.035], [0.05, 0.92, 0.025]].map(([x, y, size]) => (
        <mesh key={x} position={[x, y, 0.408 - Math.abs(x) * 0.12]} rotation-y={x * 1.9}>
          <circleGeometry args={[size, 12]} />
          <meshStandardMaterial color="#b89a66" roughness={1} />
        </mesh>
      ))}
      <mesh position-y={0.88} rotation-x={Math.PI / 2} scale={[1, 0.88, 1]}>
        <torusGeometry args={[0.462, 0.032, 8, 32]} />
        <meshStandardMaterial color={LEATHER} roughness={0.7} />
      </mesh>
      <Block size={[0.13, 0.1, 0.04]} position={[0, 0.88, 0.425]} bevel={0.02}>
        <MetalMaterial color={GOLD} />
      </Block>
      {/* A ring of cellar keys */}
      <group position={[0.38, 0.78, 0.24]}>
        <mesh>
          <torusGeometry args={[0.05, 0.008, 6, 18]} />
          <MetalMaterial color={IRON} />
        </mesh>
        {[-0.3, 0.15].map((angle) => (
          <mesh key={angle} position={[angle * 0.12, -0.1, 0.01]} rotation-z={angle}>
            <boxGeometry args={[0.016, 0.12, 0.012]} />
            <MetalMaterial color={GOLD} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** An arm in a rolled-up sleeve, pivoting at the shoulder. */
function Sleeve({ side }: { side: -1 | 1 }) {
  return (
    <>
      <mesh castShadow>
        <sphereGeometry args={[0.135, 14, 12]} />
        <ClothMaterial color={SLEEVES} />
      </mesh>
      <Bone from={[0, 0, 0]} to={[side * 0.06, -0.3, 0.08]} radius={[0.125, 0.11]}>
        <ClothMaterial color={SLEEVES} />
      </Bone>
      <mesh position={[side * 0.06, -0.3, 0.1]} castShadow>
        <sphereGeometry args={[0.115, 12, 10]} />
        <ClothMaterial color={SLEEVES} />
      </mesh>
      <Bone from={[side * 0.06, -0.3, 0.08]} to={[side * -0.02, -0.28, 0.38]} radius={[0.085, 0.065]}>
        <meshStandardMaterial color={SKIN} roughness={0.75} />
      </Bone>
      <mesh position={[side * -0.02, -0.28, 0.41]} castShadow>
        <sphereGeometry args={[0.083, 12, 10]} />
        <meshStandardMaterial color={SKIN} roughness={0.75} />
      </mesh>
    </>
  );
}

function Mug() {
  return (
    <group position={[0, 0.06, 0.06]}>
      <Drum radius={[0.105, 0.095]} height={0.23} sides={14} bevel={0.012}>
        <WoodMaterial upright />
      </Drum>
      {[-0.07, 0.07].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.103, 0.01, 6, 22]} />
          <MetalMaterial />
        </mesh>
      ))}
      <mesh position={[-0.13, 0, 0]}>
        <torusGeometry args={[0.06, 0.015, 8, 18]} />
        <MetalMaterial />
      </mesh>
      {/* Foam */}
      {[[0, 0, 0.07], [0.04, 0.03, 0.05], [-0.045, 0.02, 0.048], [0, -0.045, 0.05]].map(([x, z, size]) => (
        <mesh key={`${x},${z}`} position={[x, 0.12, z]} scale-y={0.65}>
          <sphereGeometry args={[size, 10, 8]} />
          <meshStandardMaterial color="#fff6e0" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** Head, hair and beard. The moving parts of the face are in the main component. */
function Skull() {
  return (
    <>
      <mesh position-y={0.17} scale={[1, 1.12, 0.98]} castShadow>
        <sphereGeometry args={[0.215, 24, 18]} />
        <meshStandardMaterial color={SKIN} roughness={0.75} />
      </mesh>
      {/* Beard: overlapping tufts around the jaw, longest at the chin */}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => {
        const angle = i * 0.42;
        const reach = 1 - Math.abs(i) / 5;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * 0.17, -0.005 - reach * 0.085, Math.cos(angle) * 0.165]}
            rotation={[Math.cos(angle) * -0.22, angle, Math.PI]}
            castShadow
          >
            <coneGeometry args={[0.085, 0.17 + reach * 0.15, 7]} />
            <meshStandardMaterial color={i % 2 ? "#8b5230" : HAIR} roughness={1} flatShading />
          </mesh>
        );
      })}
      {SIDES.map((side) => (
        <group key={side}>
          {/* Moustache */}
          <mesh position={[side * 0.06, 0.085, 0.225]} rotation={[0, side * 0.3, side * 1.25]} scale={[0.5, 1, 0.55]} castShadow>
            <capsuleGeometry args={[0.04, 0.07, 4, 10]} />
            <meshStandardMaterial color={HAIR} roughness={1} />
          </mesh>
          <mesh position={[side * 0.08, 0.19, 0.19]}>
            <sphereGeometry args={[0.03, 12, 10]} />
            <meshStandardMaterial color="#fdf6ea" roughness={0.4} />
          </mesh>
          <mesh position={[side * 0.078, 0.188, 0.214]}>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshStandardMaterial color="#2b1a10" roughness={0.3} />
          </mesh>
          <mesh position={[side * 0.215, 0.16, 0]} scale={[0.5, 1, 0.8]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color={SKIN} roughness={0.75} />
          </mesh>
          {/* Rosy cheeks */}
          <mesh position={[side * 0.12, 0.125, 0.168]} scale={[1, 0.8, 0.5]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color="#d47f5f" roughness={0.8} />
          </mesh>
          <mesh position={[side * 0.17, 0.24, -0.04]} castShadow>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color={HAIR} roughness={1} flatShading />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.145, 0.235]} scale={[1, 0.95, 1]} castShadow>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshStandardMaterial color="#d08560" roughness={0.75} />
      </mesh>
      {/* Hair round the back, and a flat cap */}
      <mesh position={[0, 0.17, -0.07]} castShadow>
        <sphereGeometry args={[0.205, 14, 10]} />
        <meshStandardMaterial color={HAIR} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.35, -0.02]} rotation={[-0.12, 0, 0.1]} scale={[1, 0.42, 1]} castShadow>
        <sphereGeometry args={[0.24, 16, 10]} />
        <ClothMaterial color="#3f5138" />
      </mesh>
      <mesh position={[0, 0.315, -0.01]} rotation-x={Math.PI / 2 - 0.1}>
        <torusGeometry args={[0.2, 0.028, 8, 24]} />
        <ClothMaterial color="#2f3d2a" />
      </mesh>
    </>
  );
}
