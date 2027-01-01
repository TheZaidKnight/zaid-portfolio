export type HotspotId = "about" | "projects" | "experience" | "contact";
/** Anything the camera can focus on, including the campfire and its games. */
export type FocusId = HotspotId | "campfire";
/** The games played beside the campfire. */
export type FiresideGame = "dice" | "runes";
export type Vec3 = [number, number, number];

/** Pointer travel in pixels above which a click is really a camera drag. */
export const DRAG_THRESHOLD = 6;

export interface Hotspot {
  id: HotspotId;
  title: string;
  subtitle: string;
  color: string;
  /** Ground position and facing of the relic. A .glb swapped in later should keep both. */
  position: Vec3;
  rotationY: number;
  labelHeight: number;
  /** Size of the invisible click volume, standing on the ground. */
  hitbox: Vec3;
  ringRadius: number;
  camera: { position: Vec3; target: Vec3 };
}

/** Places the camera in front of a relic, along the direction it faces. */
function frame(position: Vec3, rotationY: number, distance: number, height: number, lookAt: number) {
  const [x, y, z] = position;
  return {
    position: [
      x + Math.sin(rotationY) * distance,
      y + height,
      z + Math.cos(rotationY) * distance,
    ] as Vec3,
    target: [x, y + lookAt, z] as Vec3,
  };
}

const BOARD: Vec3 = [-5, 0, -2.2];
const BANNER: Vec3 = [6, 0, -1.4];
const STONE: Vec3 = [3.3, 0, 4.6];

export const HOTSPOTS: Hotspot[] = [
  {
    id: "about",
    title: "The Oathblade",
    subtitle: "About & Skills",
    color: "#22b8ff",
    position: [0, 0, 0],
    rotationY: 0,
    labelHeight: 4.3,
    hitbox: [2.6, 3.8, 2.6],
    ringRadius: 3.2,
    camera: frame([0, 0, 0], 0, 6.6, 2.9, 1.6),
  },
  {
    id: "projects",
    title: "Notice Board",
    subtitle: "Quest Log",
    color: "#f2b04a",
    position: BOARD,
    rotationY: 0.65,
    labelHeight: 4,
    // Thin, so the pinned notices stand in front of it and get the pointer first.
    hitbox: [3.6, 3.5, 0.2],
    ringRadius: 2,
    camera: frame(BOARD, 0.65, 5.8, 2.5, 1.7),
  },
  {
    id: "experience",
    title: "Hall of Deeds",
    subtitle: "Experience & Education",
    color: "#ff7a5c",
    position: BANNER,
    rotationY: -0.65,
    labelHeight: 4.6,
    hitbox: [2.8, 4.2, 1.8],
    ringRadius: 1.8,
    camera: frame(BANNER, -0.65, 6.2, 2.7, 1.9),
  },
  {
    id: "contact",
    title: "Sending Stone",
    subtitle: "Contact",
    color: "#8f6bff",
    position: STONE,
    rotationY: 0.2,
    labelHeight: 3.1,
    hitbox: [1.9, 2.7, 1.7],
    ringRadius: 1.35,
    camera: frame(STONE, 0.2, 4.8, 2.1, 1.3),
  },
];

const FIRE: Vec3 = [-3.9, 0, 3.6];

const FIRE_FACING = 0.3;

/** Converts a spot measured from the fire (x to the right, z toward the viewer) to world space. */
export function fromFire([x, y, z]: Vec3): Vec3 {
  const [sin, cos] = [Math.sin(FIRE_FACING), Math.cos(FIRE_FACING)];
  return [FIRE[0] + x * cos + z * sin, y, FIRE[2] - x * sin + z * cos];
}

/** The dice tray on its barrel, measured from the fire. `size` is width and depth. */
export const TRAY = {
  position: [2.05, 0, 0.55] as Vec3,
  height: 0.72,
  size: [1.75, 1.25] as [number, number],
};

export const CAMPFIRE = {
  title: "Hearth & Dice",
  subtitle: "Mini-Games",
  color: "#ff9a3c",
  labelHeight: 2.15,
  /** Just outside the stones. */
  ringRadius: 1.06,
  position: FIRE,
  rotationY: FIRE_FACING,
  hitbox: [2, 1.7, 2] as Vec3,
  /** One viewpoint per game. `width` is how much of the scene must fit across the screen. */
  cameras: {
    dice: {
      position: fromFire([TRAY.position[0] - 0.1, 3.75, TRAY.position[2] + 3.1]),
      target: fromFire([TRAY.position[0] - 0.1, 1.1, TRAY.position[2] - 0.5]),
      width: 2.9,
    },
    runes: { position: fromFire([0.1, 2.9, 4.9]), target: fromFire([0.1, 0.95, -0.4]), width: 5 },
  } satisfies Record<FiresideGame, { position: Vec3; target: Vec3; width: number }>,
};

/** The ring of pillars (even places) and broken walls (odd places) around the back. */
export const RUINS = {
  radius: 8.7,
  angles: [-0.72, -0.5, -0.28, 0, 0.28, 0.5, 0.72].map((turn) => Math.PI + turn * 1.9),
};

export const OVERVIEW: { position: Vec3; target: Vec3 } = {
  position: [0, 5.9, 15.5],
  target: [0, 2.1, 0],
};

/** Where TheZaidKnight keeps watch, behind and to the right of the Oathblade. */
export const KNIGHT = { position: [2.45, 0.12, -3.6] as Vec3, rotationY: 0.12 };

/** Where the Innkeeper stands: behind his tray for a duel, otherwise warming up by the fire. */
export const INNKEEPER = {
  tray: { position: fromFire([TRAY.position[0] - 0.05, 0, TRAY.position[2] - 1.15]), rotationY: FIRE_FACING },
  fire: { position: fromFire([-2.45, 0, 0.1]), rotationY: FIRE_FACING + 0.55 },
  /** He walks around the back of the fire, not through it. */
  via: fromFire([-0.4, 0, -3]),
};

/** The arena from above, looking toward the pillars. Sits further back on narrow screens. */
export function siegeView(aspect: number): { position: Vec3; target: Vec3 } {
  const scale = Math.min(Math.max(1.3 / aspect, 1), 1.6);
  return { position: [0, 0.8 + 8.6 * scale, 2.6 + 9.4 * scale], target: [0, 0.8, 2.6] };
}

/** Pulls the overview back on narrow screens so the whole courtyard stays in frame. */
export function overviewScale(aspect: number) {
  return Math.min(Math.max(1.35 / aspect, 1), 3);
}
