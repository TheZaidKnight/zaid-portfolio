"use client";
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { MathUtils, type Group, type MeshStandardMaterial } from "three";
import { projects, type Project } from "@/data/projects";
import { DRAG_THRESHOLD, HOTSPOTS } from "./hotspots";

const BOARD = HOTSPOTS.find((spot) => spot.id === "projects")!;

/** Where each contract hangs on the board. The first projects in src/data fill these slots. */
const SLOTS = [
  { x: -0.92, y: 2.02, width: 0.72, height: 0.92, tilt: 0.05 },
  { x: 0, y: 1.9, width: 0.8, height: 1.08, tilt: -0.03 },
  { x: 0.93, y: 2.04, width: 0.7, height: 0.86, tilt: 0.07 },
];

interface QuestNoticesProps {
  /** The contract open in the Quest Log, if any. */
  openId: string | null;
  /** Off while another activity owns the pointer. */
  enabled: boolean;
  onOpen: (projectId: string) => void;
}

export default function QuestNotices({ openId, enabled, onOpen }: QuestNoticesProps) {
  return (
    <group position={BOARD.position} rotation-y={BOARD.rotationY}>
      {projects.slice(0, SLOTS.length).map((project, i) => (
        <Notice
          key={project.id}
          project={project}
          slot={SLOTS[i]}
          open={project.id === openId}
          enabled={enabled}
          onOpen={onOpen}
        />
      ))}
    </group>
  );
}

interface NoticeProps {
  project: Project;
  slot: (typeof SLOTS)[number];
  open: boolean;
  enabled: boolean;
  onOpen: (projectId: string) => void;
}

function Notice({ project, slot, open, enabled, onOpen }: NoticeProps) {
  const { x, y, width, height, tilt } = slot;
  const [hovered, setHovered] = useState(false);
  const paper = useRef<Group>(null);
  const parchment = useRef<MeshStandardMaterial>(null);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (!paper.current || !parchment.current) return;
    const lift = hovered ? 1 : open ? 0.5 : 0;
    paper.current.position.z = MathUtils.damp(paper.current.position.z, 0.09 + lift * 0.26, 9, delta);
    paper.current.rotation.x = MathUtils.damp(paper.current.rotation.x, lift * -0.16, 9, delta);
    parchment.current.emissiveIntensity = MathUtils.damp(
      parchment.current.emissiveIntensity,
      0.05 + lift * 0.4,
      9,
      delta
    );
  });

  return (
    <group position={[x, y, 0]}>
      {/* Fixed click volume, so the notice can lift without flickering in and out of hover */}
      {enabled && (
        <mesh
          visible={false}
          position-z={0.2}
          onClick={(event) => {
            event.stopPropagation();
            if (event.delta > DRAG_THRESHOLD) return;
            setHovered(false);
            onOpen(project.id);
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
        >
          <boxGeometry args={[width, height, 0.16]} />
        </mesh>
      )}

      <group ref={paper} position-z={0.09} rotation-z={tilt}>
        <mesh castShadow>
          <boxGeometry args={[width, height, 0.02]} />
          <meshStandardMaterial
            ref={parchment}
            color="#e3cf9f"
            emissive={BOARD.color}
            emissiveIntensity={0.05}
            roughness={0.9}
          />
        </mesh>
        {[0.2, 0.06, -0.08, -0.22].map((line, i) => (
          <mesh key={line} position={[i === 3 ? -0.08 : 0, line * height, 0.015]}>
            <boxGeometry args={[width * (i === 3 ? 0.45 : 0.7), 0.03, 0.01]} />
            <meshStandardMaterial color="#5d4526" />
          </mesh>
        ))}
        <mesh position={[0, height * 0.42, 0.03]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#a5322a" roughness={0.4} metalness={0.5} flatShading />
        </mesh>
      </group>

      {hovered && (
        <Html
          center
          position={[0, height / 2 + 0.35, 0.4]}
          zIndexRange={[30, 30]}
          style={{ pointerEvents: "none" }}
        >
          <div className="w-60 rounded-md border border-[#c8a45c]/60 bg-[#17130f]/95 p-3 text-left shadow-xl shadow-black/50">
            <p className="font-rpg text-sm font-semibold text-[#f6e7c8]">{project.title}</p>
            <p className="mt-0.5 text-xs text-[#d9c39a]">{project.tagline}</p>
            <p className="mt-2 text-xs text-stone-300">{project.tags.slice(0, 3).join(" · ")}</p>
          </div>
        </Html>
      )}
    </group>
  );
}
