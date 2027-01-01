"use client";
import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group, type Mesh, type MeshBasicMaterial } from "three";
import { Bone, ClothMaterial, ease, GROUND, setFlash, SteelMaterial, Turned } from "../npcs/body";
import { Block, Halo, Rock, STONE_DARK, StoneMaterial } from "../parts";
import { DEATH_SECONDS, POOL, RISE_SECONDS, windUp, type Siege } from "./engine";

const SIDES = [-1, 1] as const;
const SHADOW = "#3b3260";
const WARNING = "#ff4a2a";

/** Every enemy model, waiting out of sight until the engine brings it in. */
export default function Enemies({ siege }: { siege: RefObject<Siege> }) {
  return POOL.map((_, slot) => <EnemyFigure key={slot} siege={siege} slot={slot} />);
}

function EnemyFigure({ siege, slot }: { siege: RefObject<Siege>; slot: number }) {
  const kind = POOL[slot];
  const root = useRef<Group>(null);
  const figure = useRef<Group>(null);
  const arm = useRef<Group>(null);
  const legs = useRef<Group>(null);
  const warning = useRef<Mesh>(null);
  const shownFlash = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!root.current || !figure.current || !arm.current || !warning.current) return;
    const enemy = siege.current.enemies[slot];
    root.current.visible = enemy.state !== "waiting";
    if (!root.current.visible) return;
    const time = clock.elapsedTime + slot * 1.7;

    root.current.position.set(enemy.x, GROUND, enemy.z);
    root.current.rotation.y = enemy.facing;

    const walking = enemy.state === "marching";
    const pace = kind === "raider" ? 9 : 5.5;
    const wind = windUp(siege.current, enemy);
    const strike = enemy.state === "recovering" ? 1 - ease(enemy.t / 0.5) : 0;

    // Rise out of the stones, then crumble when beaten.
    const risen = enemy.state === "rising" ? ease(enemy.t / RISE_SECONDS) : 1;
    const gone = enemy.state === "dying" ? ease(enemy.t / DEATH_SECONDS) : 0;
    figure.current.position.y = (risen - 1) * 2 + (walking ? Math.abs(Math.sin(time * pace)) * 0.06 : 0);
    figure.current.scale.set(1 + gone * 0.5, 1 - gone * 0.92, 1 + gone * 0.5);
    figure.current.rotation.x = MathUtils.damp(figure.current.rotation.x, walking ? 0.14 : strike * 0.3 - wind * 0.14, 12, delta);
    figure.current.rotation.z = walking ? Math.sin(time * pace) * (kind === "raider" ? 0.05 : 0.09) : 0;

    // The weapon goes up slowly as a warning, and comes down fast.
    const raised = -2.5 * ease(wind) + 0.35 * strike;
    arm.current.rotation.x = MathUtils.damp(arm.current.rotation.x, raised, strike > 0.8 ? 40 : 14, delta);
    legs.current?.children.forEach((leg, i) => {
      leg.rotation.x = walking ? Math.sin(time * pace + i * Math.PI) * 0.6 : 0;
    });

    // The danger zone fills up until the blow lands.
    warning.current.visible = wind > 0;
    warning.current.scale.setScalar(0.25 + wind * 0.75);
    (warning.current.material as MeshBasicMaterial).opacity = 0.2 + wind * 0.45;

    if (enemy.flash !== shownFlash.current) {
      setFlash(figure.current, enemy.flash);
      shownFlash.current = enemy.flash;
    }
  });

  const reach = kind === "raider" ? 1.6 : 2;
  return (
    <group ref={root} visible={false}>
      <mesh ref={warning} rotation={[-Math.PI / 2, 0, -Math.PI / 2 - 0.9]} position-y={0.05} visible={false}>
        <circleGeometry args={[reach, 24, 0, 1.8]} />
        <meshBasicMaterial color={WARNING} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={figure}>
        {kind === "raider" ? <Raider arm={arm} /> : <Construct arm={arm} legs={legs} />}
      </group>
    </group>
  );
}

const ROBE: [number, number][] = [
  [0.42, 0.02], [0.36, 0.2], [0.27, 0.6], [0.24, 0.95], [0.29, 1.2], [0.2, 1.36], [0, 1.4],
];

/** A hooded wraith with burning eyes and a notched blade. */
function Raider({ arm }: { arm: RefObject<Group | null> }) {
  return (
    <>
      <Turned outline={ROBE} sides={9}>
        <ClothMaterial color={SHADOW} flat />
      </Turned>
      {/* Torn hem */}
      {Array.from({ length: 9 }, (_, i) => {
        const angle = (i / 9) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(angle) * 0.38, 0.03, Math.cos(angle) * 0.38]} rotation={[Math.PI, angle, 0]}>
            <coneGeometry args={[0.12, 0.2 + (i % 3) * 0.06, 3]} />
            <ClothMaterial color={SHADOW} flat />
          </mesh>
        );
      })}
      {SIDES.map((side) => (
        <mesh key={side} position={[side * 0.27, 1.22, 0]} rotation-z={side * -0.5} castShadow>
          <coneGeometry args={[0.13, 0.26, 5]} />
          <SteelMaterial color="#6d6590" />
        </mesh>
      ))}
      <group position-y={1.5}>
        <mesh scale={[1, 1.15, 1.1]} castShadow>
          <sphereGeometry args={[0.19, 12, 10, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4]} />
          <ClothMaterial color="#52457f" flat />
        </mesh>
        <mesh position={[0, 0.15, -0.12]} rotation-x={-0.9} castShadow>
          <coneGeometry args={[0.12, 0.34, 7]} />
          <ClothMaterial color="#52457f" flat />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.155, 12, 10]} />
          <meshBasicMaterial color="#050308" />
        </mesh>
        <Eyes y={0.01} z={0.145} spread={0.06} size={0.028} color="#ff5a36" />
      </group>
      <Bone from={[0.24, 1.18, 0]} to={[0.16, 0.95, 0.3]} radius={[0.09, 0.06]}>
        <ClothMaterial color={SHADOW} flat />
      </Bone>
      <group ref={arm} position={[-0.27, 1.18, 0]}>
        <Bone from={[0, 0, 0]} to={[-0.02, -0.2, 0.34]} radius={[0.09, 0.06]}>
          <ClothMaterial color={SHADOW} flat />
        </Bone>
        <group position={[-0.02, -0.2, 0.38]} rotation-x={0.95}>
          <Block size={[0.05, 0.2, 0.05]} bevel={0.015}>
            <meshStandardMaterial color="#2b1c16" roughness={0.9} />
          </Block>
          <Block size={[0.2, 0.04, 0.06]} position-y={0.11} bevel={0.015}>
            <SteelMaterial color="#6d6590" />
          </Block>
          <mesh position={[0, 0.45, 0]} scale={[1, 1, 0.3]} castShadow>
            <coneGeometry args={[0.075, 0.68, 4]} />
            <SteelMaterial color="#8d86a8" />
          </mesh>
        </group>
      </group>
    </>
  );
}

/** A walking heap of masonry around a burning core. */
function Construct({ arm, legs }: { arm: RefObject<Group | null>; legs: RefObject<Group | null> }) {
  const fist = (
    <>
      <Block size={[0.27, 0.48, 0.28]} position={[0, -0.25, 0.04]} bevel={0.05}>
        <StoneMaterial color={STONE_DARK} />
      </Block>
      <Rock size={0.26} seed={11} position={[0, -0.62, 0.14]}>
        <StoneMaterial flat />
      </Rock>
    </>
  );
  return (
    <>
      <group ref={legs}>
        {SIDES.map((side) => (
          <group key={side} position={[side * 0.25, 0.62, 0]}>
            <Block size={[0.3, 0.62, 0.34]} position-y={-0.31} bevel={0.06}>
              <StoneMaterial color={STONE_DARK} />
            </Block>
          </group>
        ))}
      </group>
      <Block size={[0.66, 0.3, 0.46]} position-y={0.78} bevel={0.07}>
        <StoneMaterial color={STONE_DARK} />
      </Block>
      <Block size={[1.0, 0.66, 0.6]} position-y={1.24} bevel={0.1}>
        <StoneMaterial />
      </Block>
      {/* Core, showing through the cracks */}
      <mesh position={[0, 1.24, 0.29]} rotation-z={Math.PI / 4}>
        <boxGeometry args={[0.2, 0.2, 0.06]} />
        <meshBasicMaterial color="#ff8a2e" toneMapped={false} />
      </mesh>
      {[[-0.24, 1.33, 0.5], [0.25, 1.15, 0.6], [0.05, 1.46, -1.1]].map(([x, y, angle]) => (
        <mesh key={x} position={[x, y, 0.3]} rotation-z={angle}>
          <boxGeometry args={[0.24, 0.022, 0.02]} />
          <meshBasicMaterial color="#ff7a24" toneMapped={false} />
        </mesh>
      ))}
      <Halo color="#ff7a2c" size={1.5} opacity={0.5} position={[0, 1.24, 0.38]} />
      <Block size={[0.4, 0.34, 0.38]} position={[0, 1.72, 0.06]} bevel={0.07}>
        <StoneMaterial />
      </Block>
      <Eyes y={1.73} z={0.26} spread={0.09} size={0.038} color="#ffa64a" />
      <group position={[0.63, 1.42, 0]} rotation-z={0.12}>
        {fist}
      </group>
      <group ref={arm} position={[-0.63, 1.42, 0]}>
        {fist}
      </group>
      {SIDES.map((side) => (
        <Rock key={side} size={0.27} seed={side + 6} position={[side * 0.58, 1.5, 0]}>
          <StoneMaterial flat />
        </Rock>
      ))}
    </>
  );
}

function Eyes({ y, z, spread, size, color }: { y: number; z: number; spread: number; size: number; color: string }) {
  return (
    <>
      {SIDES.map((side) => (
        <mesh key={side} position={[side * spread, y, z]} rotation-z={side * 0.35} scale={[1, 0.5, 0.5]}>
          <sphereGeometry args={[size, 8, 6]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
      <Halo color={color} size={0.55} opacity={0.6} position={[0, y, z + 0.06]} />
    </>
  );
}
