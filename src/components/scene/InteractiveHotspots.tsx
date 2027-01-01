"use client";
import { useEffect, useRef, type RefObject } from "react";
import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { AdditiveBlending, MathUtils, Vector3, type Mesh, type MeshBasicMaterial, type ShaderMaterial } from "three";
import { CAMPFIRE, DRAG_THRESHOLD, HOTSPOTS, type FocusId, type Hotspot } from "./hotspots";

export type LabelElements = RefObject<Partial<Record<FocusId, HTMLElement | null>>>;

interface InteractiveHotspotsProps {
  focus: FocusId | null;
  hovered: FocusId | null;
  labels: LabelElements;
  onHover: (id: FocusId | null) => void;
  onSelect: (id: FocusId) => void;
}

interface SceneHotspotsProps extends InteractiveHotspotsProps {
  /** The page element around the canvas, which holds the campfire's label. */
  page: RefObject<HTMLElement | null>;
  reducedMotion: boolean;
}

export default function InteractiveHotspots(props: SceneHotspotsProps) {
  const { focus, hovered, page, reducedMotion, onHover, onSelect } = props;
  // During a game only the game takes clicks, so a near miss never opens a relic.
  const playing = focus === "campfire";

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  return (
    <>
      {HOTSPOTS.map((spot) => (
        <HotspotZone key={spot.id} spot={spot} {...props} />
      ))}
      {!playing && <CampfireZone onHover={onHover} onSelect={onSelect} />}
      <CampfireRing lit={!playing} active={hovered === "campfire"} still={reducedMotion} />
      <CampfireLabel
        page={page}
        focus={focus}
        active={hovered === "campfire"}
        onHover={onHover}
        onSelect={onSelect}
      />
    </>
  );
}

function HotspotZone({
  spot,
  focus,
  hovered,
  labels,
  onHover,
  onSelect,
}: InteractiveHotspotsProps & { spot: Hotspot }) {
  const ring = useRef<Mesh>(null);
  const active = hovered === spot.id || focus === spot.id;

  const anchor = useRef(new Vector3());
  useFrame(({ camera, size }) => {
    const label = labels.current[spot.id];
    if (!label) return;
    const [x, , z] = spot.position;
    const point = anchor.current.set(x, spot.labelHeight, z).project(camera);
    let left = ((point.x + 1) / 2) * size.width;
    const top = ((1 - point.y) / 2) * size.height;
    if (Math.abs(point.x) < 1) {
      left = keepOnScreen(left, label, size.width);
    }
    // Points behind the camera project to z > 1.
    label.style.setProperty("display", point.z > 1 ? "none" : "block");
    label.style.setProperty(
      "transform",
      `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`
    );
  });

  useFrame((_, delta) => {
    if (!ring.current) return;
    const material = ring.current.material as MeshBasicMaterial;
    material.opacity = MathUtils.damp(material.opacity, active ? 0.9 : 0.18, 8, delta);
    ring.current.scale.setScalar(
      MathUtils.damp(ring.current.scale.x, active ? 1.08 : 1, 8, delta)
    );
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta <= DRAG_THRESHOLD) onSelect(spot.id);
  };

  return (
    <group position={spot.position} rotation-y={spot.rotationY}>
      {focus !== "campfire" && (
        <mesh
          visible={false}
          position-y={spot.hitbox[1] / 2}
          onClick={handleClick}
          onPointerOver={(event) => {
            event.stopPropagation();
            onHover(spot.id);
          }}
          onPointerOut={() => onHover(null)}
        >
          <boxGeometry args={spot.hitbox} />
        </mesh>
      )}

      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.15}>
        <ringGeometry args={[spot.ringRadius - 0.07, spot.ringRadius, 48]} />
        <meshBasicMaterial color={spot.color} transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}

function CampfireZone({ onHover, onSelect }: Pick<InteractiveHotspotsProps, "onHover" | "onSelect">) {
  const [x, y, z] = CAMPFIRE.position;
  return (
    <mesh
      visible={false}
      position={[x, y + CAMPFIRE.hitbox[1] / 2, z]}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta <= DRAG_THRESHOLD) onSelect("campfire");
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        onHover("campfire");
      }}
      onPointerOut={() => onHover(null)}
    >
      <boxGeometry args={CAMPFIRE.hitbox} />
    </mesh>
  );
}

const RING_SIZE = 4.4;

/** Ember light around the foot of the stones, with a slow ripple that says the fire can be clicked. */
function CampfireRing({ lit, active, still }: { lit: boolean; active: boolean; still: boolean }) {
  const ring = useRef<Mesh>(null);
  const [x, y, z] = CAMPFIRE.position;

  useFrame(({ clock }, delta) => {
    if (!ring.current) return;
    const { uniforms } = ring.current.material as ShaderMaterial;
    const strength = lit ? (active ? 1.5 : 0.85) : 0;
    uniforms.strength.value = MathUtils.damp(uniforms.strength.value, strength, 6, delta);
    if (!still) uniforms.time.value = clock.elapsedTime;
  });

  return (
    <mesh ref={ring} position={[x, y + 0.16, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[RING_SIZE, RING_SIZE]} />
      <shaderMaterial
        args={[RING_SHADER]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

const RING_SHADER = {
  uniforms: { time: { value: 0 }, strength: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec2 place;
    void main() {
      place = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float time;
    uniform float strength;
    varying vec2 place;
    void main() {
      float edge = ${CAMPFIRE.ringRadius.toFixed(2)};
      float distance = length(place);
      float pulse = 0.72 + 0.28 * sin(time * 2.0);
      float line = smoothstep(0.045, 0.01, abs(distance - edge));
      float glow = exp(-abs(distance - edge) * 4.5) * 0.55;
      // One ripple at a time leaves the stones and fades before the next.
      float age = fract(time / 3.2);
      float ripple = smoothstep(0.07, 0.0, abs(distance - edge - age * 0.95)) * (1.0 - age) * 0.5;
      float fade = smoothstep(${(RING_SIZE / 2).toFixed(2)}, 1.5, distance);
      vec3 ember = mix(vec3(1.0, 0.3, 0.06), vec3(1.0, 0.66, 0.26), line);
      gl_FragColor = vec4(ember, ((line + glow) * pulse + ripple) * fade * strength);
    }
  `,
};

interface CampfireLabelProps extends Pick<InteractiveHotspotsProps, "focus" | "onHover" | "onSelect"> {
  active: boolean;
}

function CampfireLabel({
  page,
  focus,
  active,
  onHover,
  onSelect,
}: CampfireLabelProps & Pick<SceneHotspotsProps, "page">) {
  const label = useRef<HTMLDivElement>(null);
  const [x, , z] = CAMPFIRE.position;
  return (
    <Html
      // Without a fixed home, Html moves once the canvas connects its events, and React
      // reports an error as the label is torn down and rebuilt in the middle of a render.
      portal={page as RefObject<HTMLElement>}
      position={[x, CAMPFIRE.labelHeight, z]}
      zIndexRange={[20, 20]}
      calculatePosition={(anchor, camera, size) => {
        const point = new Vector3().setFromMatrixPosition(anchor.matrixWorld).project(camera);
        const left = ((point.x + 1) / 2) * size.width;
        return [
          Math.abs(point.x) < 1 ? keepOnScreen(left, label.current, size.width) : left,
          ((1 - point.y) / 2) * size.height,
        ];
      }}
    >
      <CampfireButton ref={label} focus={focus} active={active} onHover={onHover} onSelect={onSelect} />
    </Html>
  );
}

/** Rendered inside Html, so its effect runs once the label itself is back on screen. */
function CampfireButton({
  ref,
  focus,
  active,
  onHover,
  onSelect,
}: CampfireLabelProps & { ref: RefObject<HTMLDivElement | null> }) {
  const lastFocus = useRef<FocusId | null>(null);

  // Return keyboard focus here once the games close.
  useEffect(() => {
    if (!focus && lastFocus.current === "campfire") {
      ref.current?.querySelector("button")?.focus({ preventScroll: true });
    }
    lastFocus.current = focus;
  }, [focus, ref]);

  return (
    <div ref={ref} className={`w-max ${focus ? "invisible" : ""}`}>
      <LabelButton
        {...CAMPFIRE}
        active={active}
        className="border-burnt/70 shadow-[0_0_18px_-4px_rgba(219,143,66,0.65)]"
        onHover={(over) => onHover(over ? "campfire" : null)}
        onSelect={() => onSelect("campfire")}
      />
    </div>
  );
}

/** Keeps labels near the edge of a narrow screen fully readable. */
function keepOnScreen(left: number, label: HTMLElement | null, width: number) {
  const margin = (label?.offsetWidth ?? 0) / 2 + 6;
  return MathUtils.clamp(left, margin, Math.max(margin, width - margin));
}

interface LabelButtonProps {
  title: string;
  subtitle: string;
  color: string;
  active: boolean;
  className?: string;
  onHover: (over: boolean) => void;
  onSelect: () => void;
}

/** The sign above a relic, centred on its anchor. */
function LabelButton({
  title,
  subtitle,
  color,
  active,
  className = "border-white/15",
  onHover,
  onSelect,
}: LabelButtonProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      style={{ borderColor: active ? color : undefined }}
      className={`block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border bg-espresso/80 px-2.5 py-1.5 text-center leading-tight backdrop-blur-sm transition-[border-color,scale] duration-200 focus-visible:outline-2 focus-visible:outline-champagne sm:px-3.5 sm:py-2 ${className} ${
        active ? "scale-105" : ""
      }`}
    >
      <span className="font-display block text-[11px] font-semibold text-champagne sm:text-sm">{title}</span>
      <span className="block text-[10px] text-sand sm:text-xs">{subtitle}</span>
    </button>
  );
}

/** Page-level buttons that follow the relics, so they also work by keyboard and screen reader. */
export function HotspotLabels({ focus, hovered, labels, onHover, onSelect }: InteractiveHotspotsProps) {
  const lastFocus = useRef<FocusId | null>(null);

  // Return keyboard focus to the relic's label once its drawer closes.
  useEffect(() => {
    if (!focus && lastFocus.current) {
      labels.current[lastFocus.current]?.querySelector("button")?.focus({ preventScroll: true });
    }
    lastFocus.current = focus;
  }, [focus, labels]);

  return HOTSPOTS.map((spot) => {
    const active = hovered === spot.id;
    return (
      <div
        key={spot.id}
        ref={(element) => {
          labels.current[spot.id] = element;
        }}
        className={`absolute left-0 top-0 z-20 w-max ${focus ? "invisible" : ""}`}
      >
        <LabelButton
          {...spot}
          active={active}
          onHover={(over) => onHover(over ? spot.id : null)}
          onSelect={() => onSelect(spot.id)}
        />
      </div>
    );
  });
}
