"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, MathUtils, PlaneGeometry, type Group, type Mesh } from "three";
import type { Vec3 } from "../hotspots";
import { Block, Drum, GOLD, Halo, MetalMaterial, WOOD_DARK, WoodMaterial } from "../parts";
import { noise } from "../textures";
import { Bone, ClothMaterial, ease, readLive, setFlash, SteelMaterial, Turned, type Live } from "./body";

const STEEL = "#a9b2c4";
const STEEL_DARK = "#6f7788";
const CLOTH = "#2a3247";
const CAPE = "#5c1a26";
const MAIL = "#2c303b";
const EYES = "#8fe6ff";
const HURT = new Color("#ff3a2a");

/** Where the arms pivot. Everything held in the hands is placed from here. */
const CHEST = 1.5;
const LEFT = -1;
const RIGHT = 1;
const SIDES = [LEFT, RIGHT] as const;

export interface KnightPersonaProps {
  /** `idle` rests both hands on the planted greatsword, `combat` holds it ready. */
  mode?: "idle" | "combat";
  position?: Vec3;
  rotation?: Vec3;
  /**
   * The strike being made. The whole part picks it (0 and 1 cut each way, 2 spins) and
   * the fraction is how far along it is, so 1.5 is halfway through the second. 0 is no strike.
   */
  attackPhase?: Live;
  /** How fast the knight is running, from 0 to 1. */
  stride?: Live;
  /** Flashes red from 1 down to 0 after taking a blow. */
  flash?: Live;
  reducedMotion?: boolean;
}

/** TheZaidKnight: the hooded guardian of the courtyard, and the hero of Sanctum Siege. */
export default function KnightPersona({
  mode = "idle",
  position,
  rotation,
  attackPhase = 0,
  stride = 0,
  flash = 0,
  reducedMotion = false,
}: KnightPersonaProps) {
  const figure = useRef<Group>(null);
  const body = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const arms = useRef<Group>(null);
  const sword = useRef<Group>(null);
  const legs = useRef<(Group | null)[]>([]);
  const knees = useRef<(Group | null)[]>([]);
  const lastFlash = useRef(0);
  const gait = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!figure.current || !body.current || !torso.current || !head.current || !arms.current || !sword.current) return;
    const time = reducedMotion ? 0 : clock.elapsedTime;
    const pace = readLive(stride);
    const phase = readLive(attackPhase);
    const strike = Math.floor(phase);
    const t = phase - strike;

    // Wind up, cut, recover. The three add up to nothing, so each strike ends where it began.
    const [wind, cut, back] = [ease(t / 0.25), ease((t - 0.25) / 0.35), ease((t - 0.65) / 0.35)];
    const side = strike === 1 ? -1 : 1;
    const sweep = strike === 2 ? -0.5 * (wind - back) : side * (-1.35 * wind + 2.8 * cut - 1.45 * back);
    const level = wind - back;
    const spin = strike === 2 ? ease((t - 0.15) / 0.55) * Math.PI * 2 : 0;

    const breath = Math.sin(time * 1.5);
    const quick = (from: number, to: number) => MathUtils.damp(from, to, 26, delta);
    body.current.rotation.y = spin;
    torso.current.rotation.y = quick(torso.current.rotation.y, sweep * 0.4);
    torso.current.rotation.x = quick(torso.current.rotation.x, pace * 0.2 + level * 0.12);
    torso.current.scale.y = 1 + breath * 0.008;
    arms.current.rotation.y = quick(arms.current.rotation.y, sweep * 0.65);
    arms.current.rotation.x = breath * 0.012;
    head.current.rotation.y = mode === "idle" ? Math.sin(time * 0.37) * 0.16 : -torso.current.rotation.y * 0.7;
    head.current.rotation.x = (mode === "idle" ? 0.1 : 0) + breath * 0.015 - pace * 0.12;

    // Point down when planted, up at the ready, flat during a cut.
    const guard = mode === "idle" ? Math.PI : 0.75 + pace * 0.25;
    sword.current.rotation.x = quick(sword.current.rotation.x, MathUtils.lerp(guard, 1.52, level));

    gait.current += delta * (4 + pace * 7);
    body.current.position.y = Math.abs(Math.sin(gait.current)) * 0.06 * pace;
    const stance = mode === "combat" ? 0.22 : 0;
    SIDES.forEach((leg, i) => {
      const cycle = gait.current + (leg === LEFT ? 0 : Math.PI);
      const [hip, knee] = [legs.current[i], knees.current[i]];
      if (!hip || !knee) return;
      hip.rotation.x = -Math.sin(cycle) * 0.75 * pace + leg * stance * (1 - pace);
      knee.rotation.x = (0.25 + Math.max(0, Math.cos(cycle)) * 1.1) * pace + Math.abs(stance) * 0.5 * (1 - pace);
    });

    const glow = readLive(flash);
    if (glow !== lastFlash.current) {
      setFlash(figure.current, glow * 0.45, HURT);
      lastFlash.current = glow;
    }
  });

  return (
    <group ref={figure} position={position} rotation={rotation}>
      <group ref={body}>
        {SIDES.map((side, i) => (
          <group
            key={side}
            ref={(group) => {
              legs.current[i] = group;
            }}
            position={[side * 0.15, 0.94, 0]}
          >
            <Leg
              side={side}
              kneeRef={(group) => {
                knees.current[i] = group;
              }}
            />
          </group>
        ))}

        <group ref={torso}>
          <Cuirass />
          <group ref={arms} position-y={CHEST}>
            {SIDES.map((side) => (
              <Arm key={side} side={side} />
            ))}
            <group ref={sword} position={[0, -0.16, 0.45]} rotation-x={Math.PI}>
              <Greatsword />
            </group>
          </group>
          <group ref={head} position-y={1.66}>
            <Hood />
          </group>
          <Cape stride={stride} reducedMotion={reducedMotion} />
        </group>
      </group>
    </group>
  );
}

const CHESTPLATE: [number, number][] = [
  [0.2, 1.04], [0.25, 1.05], [0.26, 1.14], [0.33, 1.32], [0.35, 1.46], [0.3, 1.58], [0.14, 1.66], [0, 1.67],
];

/** Chestplate, belly lames, belt and the plates that hang over the thighs. */
function Cuirass() {
  return (
    <group>
      <Turned outline={CHESTPLATE} scale={[1, 1, 0.76]}>
        <SteelMaterial />
      </Turned>
      {/* Raised centre ridge with a gold sunburst */}
      <Block size={[0.05, 0.4, 0.05]} position={[0, 1.36, 0.25]} rotation-x={-0.14} bevel={0.02}>
        <SteelMaterial color="#c3cad8" />
      </Block>
      <mesh position={[0, 1.47, 0.285]} rotation-z={Math.PI / 4} castShadow>
        <boxGeometry args={[0.085, 0.085, 0.03]} />
        <MetalMaterial color={GOLD} />
      </mesh>
      {[1.06, 0.99].map((y, i) => (
        <Drum key={y} radius={[0.27 + i * 0.015, 0.24 + i * 0.015]} height={0.1} sides={20} position-y={y} scale-z={0.78} bevel={0.02}>
          <SteelMaterial color={STEEL_DARK} />
        </Drum>
      ))}
      <Drum radius={[0.285, 0.285]} height={0.08} sides={20} position-y={0.93} scale-z={0.8} bevel={0.015}>
        <meshStandardMaterial color="#3b2417" roughness={0.8} />
      </Drum>
      <Block size={[0.12, 0.1, 0.04]} position={[0, 0.93, 0.235]} bevel={0.02}>
        <MetalMaterial color={GOLD} />
      </Block>
      {/* Tabard */}
      {[1, -1].map((face) => (
        <mesh key={face} position={[0, 0.68, face * 0.225]} rotation-x={face * -0.06} castShadow>
          <planeGeometry args={[0.2, 0.5]} />
          <ClothMaterial color={CAPE} />
        </mesh>
      ))}
      {[-2, -1, 1, 2].map((slot) => (
        <group key={slot} rotation-y={slot * 0.72}>
          <Block size={[0.19, 0.24, 0.035]} position={[0, 0.79, 0.25]} rotation-x={-0.22} bevel={0.015}>
            <SteelMaterial />
          </Block>
        </group>
      ))}
    </group>
  );
}

const GREAVE: [number, number][] = [[0.07, -0.44], [0.085, -0.42], [0.075, -0.34], [0.1, -0.16], [0.085, -0.02]];

function Leg({ side, kneeRef }: { side: number; kneeRef: (group: Group | null) => void }) {
  return (
    <>
      <Bone from={[0, 0.02, 0]} to={[side * 0.02, -0.42, 0.02]} radius={[0.13, 0.09]}>
        <meshStandardMaterial color={MAIL} roughness={0.75} metalness={0.3} />
      </Bone>
      <Turned outline={[[0.1, -0.34], [0.115, -0.32], [0.14, -0.1], [0.13, -0.04]]} position-x={side * 0.01}>
        <SteelMaterial color={STEEL_DARK} />
      </Turned>
      <group ref={kneeRef} position={[side * 0.02, -0.42, 0.02]}>
        <mesh position-z={0.03} scale={[1, 1.1, 0.9]} castShadow>
          <sphereGeometry args={[0.105, 14, 10]} />
          <SteelMaterial color="#c3cad8" />
        </mesh>
        <mesh position={[side * 0.1, 0, 0.02]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.055, 0.055, 0.02, 12]} />
          <MetalMaterial color={GOLD} />
        </mesh>
        <Turned outline={GREAVE}>
          <SteelMaterial />
        </Turned>
        <Block size={[0.16, 0.1, 0.24]} position={[0, -0.455, 0.05]} bevel={0.04}>
          <SteelMaterial color={STEEL_DARK} />
        </Block>
        <Block size={[0.13, 0.075, 0.14]} position={[0, -0.465, 0.2]} bevel={0.035}>
          <SteelMaterial />
        </Block>
      </group>
    </>
  );
}

const CUFF: [number, number][] = [[0.055, 0], [0.06, 0.02], [0.075, 0.1], [0.11, 0.2], [0.1, 0.2]];

/** One arm, bent to hold the sword's grip. Placed from the chest pivot. */
function Arm({ side }: { side: -1 | 1 }) {
  const shoulder: Vec3 = [side * 0.36, 0.05, 0];
  const elbow: Vec3 = [side * 0.43, -0.25, 0.16];
  const hand: Vec3 = [side * 0.035, side === RIGHT ? -0.11 : -0.21, 0.44];
  const aim = Math.atan2(elbow[0] - hand[0], elbow[2] - hand[2]);
  const rise = Math.acos((elbow[1] - hand[1]) / Math.hypot(...elbow.map((v, i) => v - hand[i])));
  return (
    <group>
      <Bone from={shoulder} to={elbow} radius={[0.095, 0.075]}>
        <meshStandardMaterial color={MAIL} roughness={0.75} metalness={0.3} />
      </Bone>
      <Bone from={elbow} to={hand} radius={[0.075, 0.055]}>
        <SteelMaterial color={STEEL_DARK} />
      </Bone>
      <mesh position={elbow} castShadow>
        <sphereGeometry args={[0.09, 12, 10]} />
        <SteelMaterial />
      </mesh>
      {/* Gauntlet: a flared cuff and an armoured fist */}
      <group position={hand} rotation-order="YXZ" rotation={[rise, aim, 0]}>
        <Turned outline={CUFF} sides={14} position-y={0.03}>
          <SteelMaterial />
        </Turned>
      </group>
      <Block size={[0.11, 0.1, 0.12]} position={hand} bevel={0.035}>
        <SteelMaterial color={STEEL_DARK} />
      </Block>
      {/* Three plates, overlapping down the shoulder */}
      <group position={[side * 0.37, 0.07, 0]} rotation-z={side * -0.35}>
        {[0.15, 0.175, 0.2].map((radius, i) => (
          <group key={radius} position={[side * (0.07 - i * 0.045), -0.1 + i * 0.065, 0]}>
            <mesh castShadow scale={[1, 0.85, 1.05]}>
              <sphereGeometry args={[radius, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <SteelMaterial color={["#7c8495", "#949db0", STEEL][i]} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} scale={[1, 1.05, 1]}>
              <torusGeometry args={[radius, 0.011, 6, 28]} />
              <MetalMaterial color={i === 2 ? GOLD : "#4a5060"} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

const COWL: [number, number][] = [[0.36, -0.1], [0.37, -0.08], [0.27, 0.0], [0.17, 0.08], [0.15, 0.12]];
/** How wide the hood opens at the front. */
const OPENING = 1.5;

/** A deep hood with nothing visible inside but a steel brow and two glowing eyes. */
function Hood() {
  return (
    <>
      <Turned outline={COWL} scale={[1, 1, 0.84]}>
        <ClothMaterial color={CLOTH} />
      </Turned>
      <group position-y={0.22}>
        <mesh castShadow scale={[1, 1.2, 1.12]}>
          <sphereGeometry args={[0.215, 22, 16, Math.PI / 2 + OPENING / 2, Math.PI * 2 - OPENING]} />
          <ClothMaterial color={CLOTH} />
        </mesh>
        {/* Rolled hem around the opening */}
        <mesh position={[0, 0, 0.158]} scale={[0.157, 0.235, 0.5]} rotation-x={-0.06}>
          <torusGeometry args={[1, 0.09, 8, 32]} />
          <ClothMaterial color="#3b4663" />
        </mesh>
        {/* The peak folds back */}
        <mesh position={[0, 0.13, -0.19]} rotation-x={-1.75} castShadow>
          <coneGeometry args={[0.15, 0.3, 14]} />
          <ClothMaterial color={CLOTH} />
        </mesh>
        <mesh scale={[0.95, 1.15, 1]} position-z={-0.01}>
          <sphereGeometry args={[0.175, 18, 14]} />
          <meshStandardMaterial color="#07080c" roughness={0.6} metalness={0.4} />
        </mesh>
        {/* Brow and nose guard of the helm inside */}
        <Block size={[0.24, 0.035, 0.05]} position={[0, 0.07, 0.15]} bevel={0.015}>
          <SteelMaterial color={STEEL_DARK} />
        </Block>
        <Block size={[0.03, 0.15, 0.04]} position={[0, -0.01, 0.165]} bevel={0.012}>
          <SteelMaterial color={STEEL_DARK} />
        </Block>
        {SIDES.map((side) => (
          <mesh key={side} position={[side * 0.062, 0.022, 0.16]} rotation-z={side * 0.22} scale={[1, 0.42, 0.5]}>
            <sphereGeometry args={[0.032, 10, 8]} />
            <meshBasicMaterial color={EYES} toneMapped={false} />
          </mesh>
        ))}
        <Halo color={EYES} size={0.5} opacity={0.55} position={[0, 0.02, 0.2]} />
      </group>
    </>
  );
}

/** Blade along +y. The origin sits between the hands. */
function Greatsword() {
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.024, 0.028, 0.34, 10]} />
        <WoodMaterial color={WOOD_DARK} />
      </mesh>
      <mesh position-y={-0.2} castShadow>
        <sphereGeometry args={[0.045, 12, 10]} />
        <MetalMaterial color={GOLD} />
      </mesh>
      <Block size={[0.42, 0.055, 0.07]} position-y={0.19} bevel={0.025}>
        <MetalMaterial color={GOLD} />
      </Block>
      {SIDES.map((side) => (
        <mesh key={side} position={[side * 0.22, 0.2, 0]} castShadow>
          <octahedronGeometry args={[0.05]} />
          <MetalMaterial color={GOLD} />
        </mesh>
      ))}
      <Block size={[0.1, 0.16, 0.05]} position-y={0.28} bevel={0.02}>
        <SteelMaterial color={STEEL_DARK} />
      </Block>
      <mesh position-y={0.79} scale={[1, 1, 0.26]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 1.0, 4]} />
        <SteelMaterial color="#d5dcea" />
      </mesh>
      <mesh position-y={1.37} scale={[1, 1, 0.26]} castShadow>
        <coneGeometry args={[0.07, 0.16, 4]} />
        <SteelMaterial color="#d5dcea" />
      </mesh>
      <mesh position-y={0.76}>
        <boxGeometry args={[0.018, 0.86, 0.05]} />
        <meshBasicMaterial color="#58cdf5" />
      </mesh>
      <pointLight position-y={0.9} color={EYES} intensity={1.6} distance={3} />
    </group>
  );
}

const COLUMNS = 18;
const ROWS = 12;
const CAPE_LENGTH = 1.42;

/** A torn cloak that stirs in the wind and streams out behind a running knight. */
function Cape({ stride, reducedMotion }: { stride: Live; reducedMotion: boolean }) {
  const cape = useRef<Mesh>(null);
  const geometry = useMemo(() => new PlaneGeometry(1, 1, COLUMNS, ROWS), []);
  const lift = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!cape.current) return;
    lift.current = MathUtils.damp(lift.current, readLive(stride), 6, delta);
    const time = reducedMotion ? 0 : clock.elapsedTime;
    const points = cape.current.geometry.getAttribute("position");
    const gust = 0.7 + Math.sin(time * 0.6) * 0.3 + lift.current * 0.8;
    for (let row = 0; row <= ROWS; row++) {
      const down = row / ROWS;
      for (let column = 0; column <= COLUMNS; column++) {
        const across = (column / COLUMNS) * 2 - 1;
        // The hem is ragged: each column ends at its own height.
        const torn = Math.pow(down, 5) * noise(column * 3 + 1) * 0.34;
        const wave =
          Math.sin(time * 2.3 - down * 4.2 + across * 1.6) * 0.06 + Math.sin(time * 3.7 - down * 6 + across * 3.1) * 0.025;
        const out = down * (0.16 + lift.current * 0.75) + wave * down * gust;
        points.setXYZ(
          row * (COLUMNS + 1) + column,
          across * (0.34 + down * 0.2) + Math.sin(time * 1.1 + down * 3) * 0.03 * down,
          1.6 - down * (CAPE_LENGTH - lift.current * 0.3) + torn,
          // Folds run down the cloth, and the top wraps the shoulders.
          -0.27 + across * across * (1 - down * 0.7) * 0.15 - out + Math.cos(across * 11) * 0.022 * down
        );
      }
    }
    points.needsUpdate = true;
    cape.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={cape} geometry={geometry} castShadow frustumCulled={false}>
      <ClothMaterial color={CAPE} />
    </mesh>
  );
}
