"use client";
import { Sparkles, Stars } from "@react-three/drei";
import { BackSide } from "three";
import { Halo } from "../parts";
import { stoneTextures } from "../textures";

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  varying vec3 vDirection;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1)), f.x), f.y),
      f.z);
  }

  void main() {
    vec3 d = normalize(vDirection);
    float height = d.y;
    vec3 color = mix(vec3(0.012, 0.017, 0.045), vec3(0.002, 0.003, 0.012), smoothstep(-0.05, 0.65, height));
    color = mix(color, vec3(0.002, 0.003, 0.008), smoothstep(0.0, -0.45, height));
    // A band of faint starlit cloud across the sky
    float cloud = noise(d * 3.0) * 0.55 + noise(d * 7.0) * 0.3 + noise(d * 16.0) * 0.15;
    float band = exp(-pow(dot(d, normalize(vec3(0.45, 0.75, 0.5))) * 2.6, 2.0));
    color += band * smoothstep(0.38, 0.8, cloud) * mix(vec3(0.012, 0.02, 0.05), vec3(0.035, 0.016, 0.05), noise(d * 2.0));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export default function NightSky({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <mesh raycast={() => null}>
        <sphereGeometry args={[130, 32, 24]} />
        <shaderMaterial
          vertexShader={SKY_VERTEX}
          fragmentShader={SKY_FRAGMENT}
          side={BackSide}
          depthWrite={false}
        />
      </mesh>
      <Stars radius={70} depth={30} count={2600} factor={4} fade speed={reducedMotion ? 0 : 0.5} />

      <group position={[-7.5, 8.5, -42]}>
        <mesh rotation-y={-0.6}>
          <sphereGeometry args={[1.9, 48, 32]} />
          <meshBasicMaterial map={stoneTextures().map} color="#f3f6ff" fog={false} />
        </mesh>
        <Halo color="#a9c0ff" size={11} opacity={0.55} />
        <Halo color="#5c7bd8" size={30} opacity={0.22} />
      </group>

      {/* Golden dust in the air, and fireflies near the ground */}
      <Sparkles
        count={50}
        scale={[17, 5, 17]}
        position={[0, 2.8, 0]}
        size={2.2}
        speed={reducedMotion ? 0 : 0.25}
        color="#ffd79a"
        opacity={0.5}
      />
      <Sparkles
        count={34}
        scale={[17, 1.8, 15]}
        position={[0, 1.1, 0.5]}
        size={6}
        noise={2.5}
        speed={reducedMotion ? 0 : 0.5}
        color="#d4ff7a"
        opacity={0.9}
      />
    </>
  );
}
