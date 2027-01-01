"use client";
import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  type Group,
  type Points,
  type ShaderMaterial,
} from "three";
import { clamp01, GROUND } from "../npcs/body";
import { haloTexture } from "../textures";
import { CUT, SWINGS, type Siege } from "./engine";

const SLASH_VERTEX = /* glsl */ `
  varying vec2 vPoint;
  void main() {
    vPoint = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// A crescent: full at the leading edge of the cut, thinning to nothing behind it.
const SLASH_FRAGMENT = /* glsl */ `
  uniform float uHead;
  uniform float uSpan;
  uniform float uSide;
  uniform float uFade;
  uniform float uReach;
  varying vec2 vPoint;
  void main() {
    float radius = length(vPoint) / uReach;
    float angle = atan(vPoint.x, vPoint.y) * uSide;
    float behind = uHead - angle;
    if (uSpan > 3.0) behind = mod(behind, 6.28318);
    // The trail only covers what the blade has already crossed.
    float tail = behind / max(0.35, uHead + uSpan * 0.5);
    if (behind < 0.0 || tail > 1.0) discard;
    float thickness = 0.42 * pow(1.0 - tail, 0.8) * smoothstep(0.0, 0.07, tail);
    float outer = 1.0 - 0.05 * tail;
    float body = smoothstep(outer - thickness, outer, radius) * (1.0 - smoothstep(outer, outer + 0.02, radius));
    float edge = smoothstep(outer - 0.1, outer - 0.01, radius) * body;
    float alpha = body * (1.0 - tail * 0.6) * uFade;
    gl_FragColor = vec4(mix(vec3(0.16, 0.62, 1.0), vec3(0.92, 0.99, 1.0), edge) * 1.4, alpha * (0.55 + 0.45 * edge));
    #include <colorspace_fragment>
  }
`;

/** The glowing arc that follows the blade through a cut. */
export function SlashArc({ siege }: { siege: RefObject<Siege> }) {
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uHead: { value: 0 }, uSpan: { value: 1 }, uSide: { value: 1 }, uFade: { value: 0 }, uReach: { value: 1 } }),
    []
  );

  useFrame(() => {
    if (!group.current || !material.current) return;
    const { player } = siege.current;
    const begun = player.swing >= 0 && player.swingT > CUT.start;
    group.current.visible = begun && player.swingT < 0.95;
    if (!group.current.visible) return;
    const { arc, reach } = SWINGS[player.swing];
    const cut = clamp01((player.swingT - CUT.start) / (CUT.end - CUT.start));
    const values = material.current.uniforms;
    values.uSpan.value = arc * 2;
    values.uSide.value = player.swing === 1 ? -1 : 1;
    values.uHead.value = -arc + cut * arc * 2 * 0.98;
    values.uReach.value = reach + 0.1;
    values.uFade.value = 1 - clamp01((player.swingT - CUT.end) / 0.35);
    group.current.position.set(player.x, GROUND + 1.15, player.z);
    group.current.rotation.y = player.facing;
  });

  return (
    <group ref={group} visible={false}>
      {/* Laid flat, with the plane's +y turned to face forward */}
      <mesh rotation={[Math.PI / 2, 0, 0]} frustumCulled={false} raycast={() => null}>
        <planeGeometry args={[5.2, 5.2]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={SLASH_VERTEX}
          fragmentShader={SLASH_FRAGMENT}
          transparent
          depthWrite={false}
          side={DoubleSide}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

const SPARKS = 320;
const PER_BURST = { raider: 38, construct: 64 };

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  span: number;
}

function launch(spark: Spark, x: number, z: number, force: number) {
  const angle = Math.random() * Math.PI * 2;
  const speed = (0.6 + Math.random() * 2.6) * force;
  spark.x = x + Math.sin(angle) * 0.2;
  spark.y = 0.3 + Math.random() * 1.3;
  spark.z = z + Math.cos(angle) * 0.2;
  spark.vx = Math.sin(angle) * speed;
  spark.vy = 1 + Math.random() * 3.4;
  spark.vz = Math.cos(angle) * speed;
  spark.span = spark.life = 0.6 + Math.random() * 0.9;
}

/** Embers that burst out of beaten enemies. */
export function DeathEmbers({ siege }: { siege: RefObject<Siege> }) {
  const points = useRef<Points>(null);
  const next = useRef(0);
  const sparks = useRef<Spark[]>(
    Array.from({ length: SPARKS }, () => ({ x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0, span: 1 }))
  );
  const geometry = useMemo(() => {
    const buffer = new BufferGeometry();
    buffer.setAttribute("position", new BufferAttribute(new Float32Array(SPARKS * 3), 3));
    buffer.setAttribute("color", new BufferAttribute(new Float32Array(SPARKS * 3), 3));
    return buffer;
  }, []);

  useFrame((_, delta) => {
    if (!points.current) return;
    for (const { x, z, kind } of siege.current.bursts.splice(0)) {
      for (let i = 0; i < PER_BURST[kind]; i++) {
        launch(sparks.current[next.current], x, z, kind === "raider" ? 1 : 1.4);
        next.current = (next.current + 1) % SPARKS;
      }
    }
    const dt = Math.min(delta, 0.05);
    const position = points.current.geometry.getAttribute("position");
    const color = points.current.geometry.getAttribute("color");
    sparks.current.forEach((spark, i) => {
      spark.life = Math.max(0, spark.life - dt);
      const drag = Math.exp(-2.4 * dt);
      spark.vx *= drag;
      spark.vz *= drag;
      spark.vy -= 2.2 * dt;
      spark.x += spark.vx * dt;
      spark.y = Math.max(0.2, spark.y + spark.vy * dt);
      spark.z += spark.vz * dt;
      const heat = (spark.life / spark.span) ** 1.3 * 2.4;
      position.setXYZ(i, spark.x, spark.life ? spark.y : -50, spark.z);
      color.setXYZ(i, heat, heat * 0.42, heat * 0.12);
    });
    position.needsUpdate = true;
    color.needsUpdate = true;
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false} raycast={() => null}>
      <pointsMaterial map={haloTexture()} size={0.26} vertexColors transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
    </points>
  );
}
