import { useEffect, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { Plane, Raycaster, Vector2, Vector3 } from "three";
import type { Siege, SiegeInput } from "./engine";

const MOVES: Record<string, [number, number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
// E is there because tapping Shift repeatedly opens Sticky Keys on Windows.
const DASHES = ["ShiftLeft", "ShiftRight", "KeyE"];

const FLOOR = new Plane(new Vector3(0, 1, 0), -1);

/** Keyboard and mouse for the siege. Touch buttons write to the same input from the HUD. */
export function useSiegeControls(inputRef: RefObject<SiegeInput>, siege: RefObject<Siege>) {
  const get = useThree((state) => state.get);
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const held = new Set<string>();
    const applyMoves = () => {
      let [x, z] = [0, 0];
      held.forEach((code) => {
        x += MOVES[code][0];
        z += MOVES[code][1];
      });
      Object.assign(inputRef.current, { x: Math.sign(x), z: Math.sign(z) });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || siege.current.phase === "over") return;
      if (event.code in MOVES) {
        held.add(event.code);
        applyMoves();
      } else if (event.code === "Space") {
        // Let Space press a button someone has tabbed to.
        if (event.target instanceof HTMLButtonElement) return;
        Object.assign(inputRef.current, { attack: true, aim: null });
      } else if (DASHES.includes(event.code)) {
        if (!event.repeat) inputRef.current.dash = true;
      } else {
        return;
      }
      event.preventDefault();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (held.delete(event.code)) applyMoves();
      if (event.code === "Space") inputRef.current.attack = false;
    };
    const release = () => {
      held.clear();
      Object.assign(inputRef.current, { x: 0, z: 0, attack: false, dash: false });
    };

    // A click strikes toward the pointer. Touches use the on-screen buttons.
    const raycaster = new Raycaster();
    const point = new Vector3();
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      const pointer = new Vector2(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2
      );
      raycaster.setFromCamera(pointer, get().camera);
      const { player } = siege.current;
      const aim = raycaster.ray.intersectPlane(FLOOR, point)
        ? Math.atan2(point.x - player.x, point.z - player.z)
        : null;
      Object.assign(inputRef.current, { attack: true, aim });
    };
    const onPointerUp = () => {
      inputRef.current.attack = false;
    };

    // Otherwise Space would press whichever button started the game.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", release);
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      release();
    };
  }, [canvas, get, inputRef, siege]);
}
