"use client";
/** Building blocks shared by the relics and the courtyard. */
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  IcosahedronGeometry,
  LatheGeometry,
  MathUtils,
  Object3D,
  Vector2,
  Vector3,
  type InstancedMesh,
  type Mesh,
  type MeshStandardMaterial,
  type Points,
  type ShaderMaterial,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "./hotspots";
import { haloTexture, noise, runeBandTexture, stoneTextures, woodTextures } from "./textures";

export const STONE = "#8b909c";
export const STONE_DARK = "#646976";
export const WOOD = "#8a5a37";
export const WOOD_DARK = "#5e3c26";
export const IRON = "#3a3e48";
export const GOLD = "#d9a441";
export const MOSS = "#50692f";

/* ── Materials ── */

export function StoneMaterial({ color = STONE, flat = false }: { color?: string; flat?: boolean }) {
  return (
    <meshStandardMaterial
      {...stoneTextures()}
      color={color}
      bumpScale={2.5}
      roughness={0.92}
      flatShading={flat}
    />
  );
}

export function WoodMaterial({ color = WOOD, upright = false }: { color?: string; upright?: boolean }) {
  return <meshStandardMaterial {...woodTextures(upright)} color={color} bumpScale={2} roughness={0.82} />;
}

export function MetalMaterial({ color = IRON }: { color?: string }) {
  return <meshStandardMaterial color={color} roughness={0.42} metalness={0.65} />;
}

/** Emissive material that eases brighter while its relic is active. */
export function GlowMaterial({ color, active, base = 0.9 }: { color: string; active: boolean; base?: number }) {
  const material = useRef<MeshStandardMaterial>(null);
  useFrame((_, delta) => {
    if (!material.current) return;
    material.current.emissiveIntensity = MathUtils.damp(
      material.current.emissiveIntensity,
      active ? base * 2.4 : base,
      7,
      delta
    );
  });
  return (
    <meshStandardMaterial
      ref={material}
      color={color}
      emissive={color}
      emissiveIntensity={base}
      roughness={0.3}
      flatShading
    />
  );
}

/* ── Shapes ── */

/** Lays textures over a box at real size, so they never stretch on long or thin sides. */
function roundedBox(x: number, y: number, z: number, bevel: number) {
  const geometry = new RoundedBoxGeometry(x, y, z, 2, bevel);
  const points = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");
  const uvs = geometry.getAttribute("uv");
  for (let i = 0; i < points.count; i++) {
    const [px, py, pz] = [points.getX(i), points.getY(i), points.getZ(i)];
    const [nx, ny, nz] = [normals.getX(i), normals.getY(i), normals.getZ(i)].map(Math.abs);
    if (ny > nx && ny > nz) uvs.setXY(i, px, pz);
    else if (nx > nz) uvs.setXY(i, pz, py);
    else uvs.setXY(i, px, py);
  }
  return geometry;
}

interface BlockProps extends Omit<ThreeElements["mesh"], "args"> {
  size: Vec3;
  bevel?: number;
  /** The material. */
  children: ReactNode;
}

/** A box with softly beveled edges. */
export function Block({ size, bevel = 0.04, children, ...props }: BlockProps) {
  const [x, y, z] = size;
  const geometry = useMemo(
    () => roundedBox(x, y, z, Math.min(bevel, x / 2, y / 2, z / 2)),
    [x, y, z, bevel]
  );
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      {children}
    </mesh>
  );
}

export interface BlockItem {
  position: Vec3;
  rotation?: Vec3;
  /** Multiplies the shared size. Keep it near 1, or the bevels stretch. */
  scale?: Vec3;
  color: string;
}

interface BlocksProps {
  items: BlockItem[];
  size: Vec3;
  bevel?: number;
  children: ReactNode;
}

/** Many beveled blocks of about the same size, drawn in one call. */
export function Blocks({ items, size, bevel = 0.05, children }: BlocksProps) {
  const mesh = useRef<InstancedMesh>(null);
  const [x, y, z] = size;
  const geometry = useMemo(() => roundedBox(x, y, z, bevel), [x, y, z, bevel]);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const dummy = new Object3D();
    const color = new Color();
    items.forEach((item, i) => {
      dummy.position.set(...item.position);
      dummy.rotation.set(...(item.rotation ?? [0, 0, 0]));
      dummy.scale.set(...(item.scale ?? [1, 1, 1]));
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
      mesh.current?.setColorAt(i, color.set(item.color));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, items.length]} castShadow receiveShadow>
      {children}
    </instancedMesh>
  );
}

interface DrumProps extends Omit<ThreeElements["mesh"], "args"> {
  /** Bottom and top radius. */
  radius: [number, number];
  height: number;
  sides?: number;
  bevel?: number;
  children: ReactNode;
}

/** A round or many-sided stone tier with beveled rims. */
export function Drum({ radius, height, sides = 16, bevel = 0.05, children, ...props }: DrumProps) {
  const [bottom, top] = radius;
  const geometry = useMemo(() => {
    const half = height / 2;
    const outline = [
      [0, -half],
      [bottom - bevel, -half],
      [bottom, -half + bevel],
      [top, half - bevel],
      [top - bevel, half],
      [0, half],
    ];
    const lathe = new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), sides);
    // Wrap the texture at real size. A whole number of repeats hides the seam.
    const repeats = Math.max(1, Math.round(2 * Math.PI * Math.max(bottom, top)));
    const uvs = lathe.getAttribute("uv");
    const points = lathe.getAttribute("position");
    for (let i = 0; i < uvs.count; i++) {
      const row = i % outline.length;
      if (row === 0 || row === outline.length - 1) {
        uvs.setXY(i, 0.5, 0.5);
      } else {
        uvs.setXY(i, uvs.getX(i) * repeats, points.getY(i));
      }
    }
    return lathe;
  }, [bottom, top, height, sides, bevel]);
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      {children}
    </mesh>
  );
}

interface RockProps extends Omit<ThreeElements["mesh"], "args"> {
  size: number;
  seed: number;
  detail?: number;
  /** Cuts the top half off level. */
  flatTop?: boolean;
  children: ReactNode;
}

/** An irregular boulder. The same seed always gives the same rock. */
export function Rock({ size, seed, detail = 1, flatTop = false, children, ...props }: RockProps) {
  const geometry = useMemo(() => {
    const rock = new IcosahedronGeometry(1, detail);
    const points = rock.getAttribute("position");
    const point = new Vector3();
    for (let i = 0; i < points.count; i++) {
      point.fromBufferAttribute(points, i);
      const bump =
        Math.sin(point.x * 2.7 + seed * 1.3) * Math.cos(point.y * 3.1 + seed * 2.1) * 0.14 +
        Math.sin(point.z * 5.3 + seed * 0.7) * 0.07;
      point.multiplyScalar(size * (1 + bump));
      points.setXYZ(i, point.x, flatTop ? Math.min(point.y, 0) : point.y, point.z);
    }
    rock.computeVertexNormals();
    return rock;
  }, [size, seed, detail, flatTop]);
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      {children}
    </mesh>
  );
}

/* ── Light and magic ── */

interface HaloProps {
  color: string;
  size: number;
  opacity?: number;
  position?: Vec3;
}

/** A soft glow that always faces the camera. Much cheaper than a real light. */
export function Halo({ color, size, opacity = 0.5, position }: HaloProps) {
  return (
    <sprite scale={[size, size, 1]} position={position} raycast={() => null}>
      <spriteMaterial
        map={haloTexture()}
        color={color}
        opacity={opacity}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        fog={false}
      />
    </sprite>
  );
}

interface RuneBandProps {
  radius: number;
  height: number;
  color: string;
  active: boolean;
  /** Turns per second. Negative goes the other way. */
  speed: number;
  tilt?: number;
  position?: Vec3;
}

/** A floating ring of glowing runes. */
export function RuneBand({ radius, height, color, active, speed, tilt = 0, position }: RuneBandProps) {
  const ring = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (ring.current) ring.current.rotation.y += delta * speed * Math.PI * 2 * (active ? 2.2 : 1);
  });
  return (
    <group position={position} rotation={[tilt, 0, tilt * 0.6]}>
      <mesh ref={ring} raycast={() => null}>
        <cylinderGeometry args={[radius, radius, height, 64, 1, true]} />
        <meshBasicMaterial
          map={runeBandTexture()}
          color={color}
          transparent
          opacity={active ? 1 : 0.7}
          side={DoubleSide}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

const FLAME_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLAME_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uHeat;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);
    float turbulence = noise(vec2(p.x * 2.4, p.y * 2.6 - uTime * 2.1)) * 0.65
                     + noise(vec2(p.x * 5.5, p.y * 5.0 - uTime * 3.4)) * 0.35;
    p.x += (turbulence - 0.5) * 0.9 * p.y;
    float width = mix(0.62, 0.05, pow(p.y, 0.75));
    float body = 1.0 - smoothstep(0.0, 1.0, abs(p.x) / width);
    body *= 1.0 - smoothstep(0.35 + uHeat * 0.12, 0.95, p.y + (turbulence - 0.5) * 0.7);
    body *= smoothstep(0.0, 0.07, p.y);
    vec3 color = mix(vec3(0.75, 0.07, 0.01), vec3(1.0, 0.3, 0.03), smoothstep(0.05, 0.4, body));
    color = mix(color, vec3(1.0, 0.75, 0.28), smoothstep(0.35, 0.85, body));
    gl_FragColor = vec4(color * (1.7 + uHeat * 0.7), smoothstep(0.03, 0.3, body));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface FlameProps {
  size: [number, number];
  position?: Vec3;
  active?: boolean;
  still: boolean;
  /** Keeps neighbouring flames out of step. */
  seed?: number;
}

/** A living flame that turns to face the camera. Its base sits at `position`. */
export function Flame({ size, position, active = false, still, seed = 0 }: FlameProps) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: seed * 17 }, uHeat: { value: 0 } }), [seed]);
  useFrame((_, delta) => {
    if (!material.current) return;
    const { uTime, uHeat } = material.current.uniforms;
    if (!still) uTime.value += Math.min(delta, 0.1);
    uHeat.value = MathUtils.damp(uHeat.value, active ? 1 : 0, 6, delta);
  });
  return (
    <Billboard position={position} lockX lockZ>
      <mesh position-y={size[1] / 2} raycast={() => null}>
        <planeGeometry args={size} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={FLAME_VERTEX}
          fragmentShader={FLAME_FRAGMENT}
          transparent
          depthWrite={false}
        />
      </mesh>
    </Billboard>
  );
}

/** Uneven brightness for fire light, around 1. */
export function flicker(time: number, seed = 0) {
  return 1 + Math.sin(time * 9 + seed) * 0.09 + Math.sin(time * 23 + seed * 3) * 0.05 + Math.sin(time * 4.1 + seed) * 0.05;
}

const EMBER_COUNT = 46;

/** Sparks that rise from the fire, sway and burn out. */
export function Embers({ active, still }: { active: boolean; still: boolean }) {
  const points = useRef<Points>(null);
  const geometry = useMemo(() => {
    const buffer = new BufferGeometry();
    buffer.setAttribute("position", new BufferAttribute(new Float32Array(EMBER_COUNT * 3), 3));
    buffer.setAttribute("color", new BufferAttribute(new Float32Array(EMBER_COUNT * 3), 3));
    return buffer;
  }, []);
  const age = useRef(3);

  useFrame((_, delta) => {
    if (!points.current) return;
    if (!still) age.current += Math.min(delta, 0.1) * (active ? 1.6 : 1);
    const position = points.current.geometry.getAttribute("position");
    const color = points.current.geometry.getAttribute("color");
    for (let i = 0; i < EMBER_COUNT; i++) {
      const life = (age.current * (0.16 + noise(i) * 0.2) + noise(i + 90)) % 1;
      const sway = Math.sin(life * 7 + i) * 0.28 * life;
      position.setXYZ(
        i,
        (noise(i + 30) - 0.5) * 0.7 + sway,
        0.35 + life * (2 + noise(i + 60) * 1.8),
        (noise(i + 45) - 0.5) * 0.7 + Math.cos(life * 6 + i) * 0.28 * life
      );
      const heat = Math.pow(1 - life, 1.4) * 2;
      color.setXYZ(i, heat, heat * 0.42, heat * 0.1);
    }
    position.needsUpdate = true;
    color.needsUpdate = true;
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false} raycast={() => null}>
      <pointsMaterial
        map={haloTexture()}
        size={0.13}
        vertexColors
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
