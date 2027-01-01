"use client";
/** Pieces shared by the knight, the Innkeeper and the siege enemies. */
import { useMemo, type ReactNode, type RefObject } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { Color, LatheGeometry, Mesh, MeshStandardMaterial, Quaternion, Vector2, Vector3, type Object3D } from "three";
import type { Vec3 } from "../hotspots";
import { steelTexture } from "../textures";

/** Top of the cobbles, where feet go. */
export const GROUND = 0.12;

/** A value that is either fixed, or changed every frame without re-rendering. */
export type Live = number | RefObject<number>;
export const readLive = (value: Live) => (typeof value === "number" ? value : value.current);

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const ease = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

export function SteelMaterial({ color = "#a9b2c4" }: { color?: string }) {
  const texture = steelTexture();
  return (
    <meshStandardMaterial color={color} map={texture} bumpMap={texture} bumpScale={1.2} roughness={0.44} metalness={0.55} />
  );
}

export function ClothMaterial({ color, flat = false }: { color: string; flat?: boolean }) {
  return <meshStandardMaterial color={color} roughness={0.96} flatShading={flat} side={2} />;
}

const UP = new Vector3(0, 1, 0);

interface BoneProps {
  from: Vec3;
  to: Vec3;
  /** Thickness at each end. */
  radius: [number, number];
  children: ReactNode;
}

/** A tapered limb between two joints. */
export function Bone({ from, to, radius, children }: BoneProps) {
  const [fx, fy, fz] = from;
  const [tx, ty, tz] = to;
  const { middle, turn, length } = useMemo(() => {
    const [start, end] = [new Vector3(fx, fy, fz), new Vector3(tx, ty, tz)];
    const along = end.clone().sub(start);
    return {
      middle: start.add(end).multiplyScalar(0.5),
      length: along.length(),
      turn: new Quaternion().setFromUnitVectors(UP, along.normalize()),
    };
  }, [fx, fy, fz, tx, ty, tz]);
  return (
    <mesh position={middle} quaternion={turn} castShadow>
      <cylinderGeometry args={[radius[1], radius[0], length, 12]} />
      {children}
    </mesh>
  );
}

interface TurnedProps extends Omit<ThreeElements["mesh"], "args"> {
  /** Radius and height of each step of the outline, from the bottom up. */
  outline: [number, number][];
  sides?: number;
  children: ReactNode;
}

/** A solid of revolution, like something made on a lathe. */
export function Turned({ outline, sides = 20, children, ...props }: TurnedProps) {
  const geometry = useMemo(
    () => new LatheGeometry(outline.map(([radius, y]) => new Vector2(radius, y)), sides),
    [outline, sides]
  );
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      {children}
    </mesh>
  );
}

const WHITE = new Color("#ffffff");

/** Lights a whole figure up after a hit. `amount` runs from 1 down to 0. */
export function setFlash(figure: Object3D, amount: number, color: Color = WHITE) {
  figure.traverse((part) => {
    if (!(part instanceof Mesh) || !(part.material instanceof MeshStandardMaterial)) return;
    const { material } = part;
    const own = (material.userData.own ??= {
      color: material.emissive.clone(),
      intensity: material.emissiveIntensity,
    }) as { color: Color; intensity: number };
    material.emissive.copy(own.color).lerp(color, amount);
    material.emissiveIntensity = own.intensity + (1.1 - own.intensity) * amount;
  });
}
