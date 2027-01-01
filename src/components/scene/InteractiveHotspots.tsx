"use client";
import { useEffect, useRef, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { MathUtils, Vector3, type Mesh, type MeshBasicMaterial } from "three";
import { CAMPFIRE, DRAG_THRESHOLD, HOTSPOTS, type FocusId, type Hotspot } from "./hotspots";

export type LabelElements = RefObject<Partial<Record<FocusId, HTMLElement | null>>>;

interface InteractiveHotspotsProps {
  focus: FocusId | null;
  hovered: FocusId | null;
  labels: LabelElements;
  onHover: (id: FocusId | null) => void;
  onSelect: (id: FocusId) => void;
}

export default function InteractiveHotspots(props: InteractiveHotspotsProps) {
  const { hovered } = props;
  // During a game only the game takes clicks, so a near miss never opens a relic.
  const playing = props.focus === "campfire";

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
      {!playing && <CampfireZone onHover={props.onHover} onSelect={props.onSelect} />}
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
      // Keep labels near the edge of a narrow screen fully readable.
      const margin = label.offsetWidth / 2 + 6;
      left = MathUtils.clamp(left, margin, Math.max(margin, size.width - margin));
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

/** An Easter egg: clickable like the relics, but with no ring or label to give it away. */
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

/** Page-level buttons that follow the relics, so they also work by keyboard and screen reader. */
export function HotspotLabels({ focus, hovered, labels, onHover, onSelect }: InteractiveHotspotsProps) {
  const lastFocus = useRef<FocusId | null>(null);
  const campfireLabel = useRef<HTMLDivElement>(null);

  // Return keyboard focus to the relic's label once its drawer closes.
  useEffect(() => {
    if (!focus && lastFocus.current) {
      const label =
        lastFocus.current === "campfire" ? campfireLabel.current : labels.current[lastFocus.current];
      label?.querySelector("button")?.focus({ preventScroll: true });
    }
    lastFocus.current = focus;
  }, [focus, labels]);

  const relicLabels = HOTSPOTS.map((spot) => {
    const active = hovered === spot.id;
    return (
      <div
        key={spot.id}
        ref={(element) => {
          labels.current[spot.id] = element;
        }}
        className={`absolute left-0 top-0 z-20 w-max ${focus ? "invisible" : ""}`}
      >
        <button
          type="button"
          onClick={() => onSelect(spot.id)}
          onPointerEnter={() => onHover(spot.id)}
          onPointerLeave={() => onHover(null)}
          style={{ borderColor: active ? spot.color : undefined }}
          className={`block -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-white/15 bg-[#0d0f16]/80 px-2.5 py-1.5 text-center leading-tight backdrop-blur-sm transition-[border-color,scale] duration-200 focus-visible:outline-2 focus-visible:outline-amber-300 sm:px-3.5 sm:py-2 ${
            active ? "scale-105" : ""
          }`}
        >
          <span className="font-rpg block text-[11px] font-semibold text-amber-50 sm:text-sm">
            {spot.title}
          </span>
          <span className="block text-[10px] text-slate-300 sm:text-xs">{spot.subtitle}</span>
        </button>
      </div>
    );
  });

  return (
    <>
      {relicLabels}
      {/* Stays hidden until someone tabs to it, so keyboard users can find the fire too */}
      <div
        ref={campfireLabel}
        className={`absolute left-6 top-36 z-20 ${focus ? "invisible" : ""}`}
      >
        <button
          type="button"
          onClick={() => onSelect("campfire")}
          className="sr-only rounded-md bg-[#17130f] text-sm text-amber-50 focus-visible:not-sr-only focus-visible:px-3 focus-visible:py-2 focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          Sit by the campfire
        </button>
      </div>
    </>
  );
}
