"use client";
import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { RotateCcw } from "lucide-react";
import { MathUtils, Vector3, type PerspectiveCamera } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { CAMPFIRE, HOTSPOTS, OVERVIEW, overviewScale, siegeView, type FiresideGame, type FocusId } from "./hotspots";

// Keep camera moves on real time, so they do not crawl on machines that drop frames.
gsap.ticker.lagSmoothing(0);

interface CameraRigProps {
  focus: FocusId | null;
  /** The game being played, while the campfire is focused. */
  game: FiresideGame | null;
  /** Flies to the arena and leaves the camera to the game. */
  siege: boolean;
  /** Changes on every request, so "reset" also works when nothing is focused. */
  request: number;
  reducedMotion: boolean;
}

/** Below this width the drawer covers the lower part of the screen instead of the right side. */
const DRAWER_BREAKPOINT = 640;

/** Fraction of the canvas to shift the view by, so the drawer never covers the relic. */
function drawerShift(focus: FocusId | null, width: number) {
  if (!focus) return { x: 0, y: 0 };
  // The games only have a small panel at the bottom.
  if (focus === "campfire") return { x: 0, y: 0.1 };
  return width >= DRAWER_BREAKPOINT
    ? { x: Math.min(250 / width, 0.3), y: 0 }
    : { x: 0, y: 0.26 };
}

export default function CameraRig({ focus, game, siege, request, reducedMotion }: CameraRigProps) {
  const get = useThree((state) => state.get);
  const controlsReady = useThree((state) => state.controls !== null);
  const shift = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const { size } = get();
    const controls = get().controls as OrbitControlsImpl | null;
    if (!controlsReady || !controls) return;
    const camera = get().camera as PerspectiveCamera;
    const gameCamera = game && CAMPFIRE.cameras[game];
    const view = gameCamera ?? HOTSPOTS.find((h) => h.id === focus)?.camera;
    const scale = overviewScale(size.width / size.height);
    // The space above the phone drawer is short, so step back to fit the relic in it.
    let stepBack = size.width >= DRAWER_BREAKPOINT ? 1 : 1.9;
    if (gameCamera) {
      const [from, to] = [new Vector3(...gameCamera.position), new Vector3(...gameCamera.target)];
      const visibleWidth =
        2 * from.distanceTo(to) * Math.tan(MathUtils.degToRad(camera.fov / 2)) * (size.width / size.height);
      stepBack = Math.max(1, gameCamera.width / visibleWidth);
    }
    const destination = siege
      ? siegeView(size.width / size.height)
      : view
      ? {
          position: view.position.map((v, i) => view.target[i] + (v - view.target[i]) * stepBack),
          target: view.target,
        }
      : {
          position: OVERVIEW.position.map((v) => v * scale),
          target: OVERVIEW.target,
        };

    const from = {
      position: camera.position.toArray(),
      target: controls.target.toArray(),
      shift: { ...shift.current },
    };
    const toShift = drawerShift(focus, size.width);
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    // Rise a little mid-flight between low viewpoints so the camera clears the props.
    const lift = view && !gameCamera && from.position[1] < 4 ? 1.8 : 0;
    const progress = { t: 0 };

    controls.enabled = false;
    const tween = gsap.to(progress, {
      t: 1,
      duration: reducedMotion ? 0 : 1.6,
      ease: "power3.inOut",
      onUpdate: () => {
        const { t } = progress;
        const [x, y, z] = [0, 1, 2].map((i) =>
          mix(from.position[i], destination.position[i], t)
        );
        const [tx, ty, tz] = [0, 1, 2].map((i) => mix(from.target[i], destination.target[i], t));
        camera.position.set(x, y + Math.sin(Math.PI * t) * lift, z);
        controls.target.set(tx, ty, tz);
        shift.current = {
          x: mix(from.shift.x, toShift.x, t),
          y: mix(from.shift.y, toShift.y, t),
        };
        const { width, height } = get().size;
        camera.setViewOffset(
          width,
          height,
          shift.current.x * width,
          shift.current.y * height,
          width,
          height
        );
        controls.update();
      },
      onComplete: () => {
        controls.enabled = !siege;
      },
    });

    return () => {
      tween.kill();
      controls.enabled = true;
    };
  }, [controlsReady, focus, game, get, reducedMotion, request, siege]);

  return null;
}

export function CameraResetButton({ onReset }: { onReset: () => void }) {
  return (
    <button
      type="button"
      onClick={onReset}
      className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-champagne/25 bg-espresso/80 px-4 py-2.5 text-xs font-medium text-champagne backdrop-blur-md transition-colors hover:border-champagne/60 hover:bg-espresso-raised/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
    >
      <RotateCcw size={14} aria-hidden />
      Reset view
    </button>
  );
}
