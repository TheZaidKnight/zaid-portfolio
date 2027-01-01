/**
 * The rules of Sanctum Siege: movement, combat and waves, with no rendering.
 * The scene steps it once per frame and draws whatever it finds here.
 * Angles follow three.js: an angle of 0 faces +z and grows toward +x.
 */
import { CAMPFIRE, HOTSPOTS, RUINS, TRAY, fromFire } from "../hotspots";

export const MAX_HP = 100;
/** Seconds before the first wave, while the camera flies in. */
export const INTRO_SECONDS = 1.8;
/** How far from the centre anyone may walk. Stays clear of the pillars and the rim. */
export const ARENA_RADIUS = 7.9;
export const PLAYER_START = { x: 0, z: 4.4 };

const PLAYER_SPEED = 4.4;
const PLAYER_RADIUS = 0.4;
const DASH = { seconds: 0.2, speed: 13, cooldown: 0.8, safe: 0.3 };
const LULL_SECONDS = 2.4;
const WAVE_HEAL = 15;

/** The combo: a cut each way, then a spin that hits all around. `arc` is half the width of the cut. */
export const SWINGS = [
  { seconds: 0.36, arc: 1.35, reach: 2.05, damage: 1, push: 6 },
  { seconds: 0.36, arc: 1.35, reach: 2.05, damage: 1, push: 6 },
  { seconds: 0.52, arc: Math.PI, reach: 2.25, damage: 2, push: 9 },
];
/** The part of a swing during which the blade cuts. */
export const CUT = { start: 0.25, end: 0.6 };
const CHAIN_FROM = 0.68;
const COMBO_MEMORY = 0.35;

export type EnemyKind = "raider" | "construct";

const KINDS = {
  raider: { hp: 2, speed: 2, damage: 10, radius: 0.38, reach: 1.45, windUp: 0.65, recover: 0.8, weight: 1 },
  construct: { hp: 5, speed: 1.25, damage: 20, radius: 0.6, reach: 1.85, windUp: 0.95, recover: 1.1, weight: 2.2 },
};
/** How many of each kind can be on the field at once. Each has its own model waiting in the scene. */
export const POOL: EnemyKind[] = [...Array(7).fill("raider"), ...Array(3).fill("construct")];

/** Later waves hit harder, prepare their blows faster and take more killing. */
const toughness = (wave: number) => ({
  damage: 1 + (wave - 1) * 0.08,
  haste: Math.min(1 + (wave - 1) * 0.05, 1.7),
  hp: Math.floor((wave - 1) / 4),
});
/** Past this share of its wind-up, only a heavy hit stops an attack. */
const COMMITTED = 0.45;

export const RISE_SECONDS = 0.7;
export const DEATH_SECONDS = 0.35;

export interface Enemy {
  kind: EnemyKind;
  state: "waiting" | "rising" | "marching" | "winding" | "recovering" | "dying";
  /** Seconds in the current state. */
  t: number;
  x: number;
  z: number;
  facing: number;
  hp: number;
  push: { x: number; z: number };
  /** 1 right after a hit, fading to 0. */
  flash: number;
  /** The swing that last hit it, so one swing never hits twice. */
  lastSwing: number;
}

export interface SiegeInput {
  x: number;
  z: number;
  attack: boolean;
  dash: boolean;
  /** Direction to strike in, when the pointer gave one. */
  aim: number | null;
}

export type SiegePhase = "intro" | "fighting" | "lull" | "over";

export interface Siege {
  phase: SiegePhase;
  /** Seconds in the current phase. */
  t: number;
  wave: number;
  kills: number;
  hp: number;
  /** Enemies of this wave that have yet to appear. */
  queue: EnemyKind[];
  spawnIn: number;
  player: {
    x: number;
    z: number;
    facing: number;
    /** 0 to 1, how fast the knight is running. */
    stride: number;
    /** Which swing of the combo is playing, or -1. */
    swing: number;
    swingT: number;
    swingId: number;
    /** Seconds left in which the next strike continues the combo. */
    memory: number;
    nextSwing: number;
    buffered: number;
    dashT: number;
    dashAngle: number;
    dashCooldown: number;
    safe: number;
    flash: number;
  };
  enemies: Enemy[];
  /** Steps to the player from each cell of the arena, refreshed a few times a second. */
  routes: Float32Array;
  routesIn: number;
  /** Brief slow motion that gives hits some weight. */
  hitStop: number;
  /** 1 on a heavy blow, fading to 0. */
  shake: number;
  /** Where enemies fell since the last time the scene looked. */
  bursts: { x: number; z: number; kind: EnemyKind }[];
}

interface Circle {
  x: number;
  z: number;
  r: number;
}

const [trayX, , trayZ] = fromFire(TRAY.position);
const spot = (id: string) => HOTSPOTS.find((hotspot) => hotspot.id === id)!;
const board = spot("projects");

/** Everything solid in the courtyard. */
export const OBSTACLES: Circle[] = [
  { x: 0, z: 0, r: 1.9 },
  { x: CAMPFIRE.position[0], z: CAMPFIRE.position[2], r: 0.95 },
  { x: trayX, z: trayZ, r: 0.9 },
  { x: spot("contact").position[0], z: spot("contact").position[2], r: 1 },
  { x: spot("experience").position[0], z: spot("experience").position[2], r: 0.9 },
  ...[-1.3, -0.45, 0.45, 1.3].map((along) => ({
    x: board.position[0] + Math.cos(board.rotationY) * along,
    z: board.position[2] - Math.sin(board.rotationY) * along,
    r: 0.55,
  })),
  // The space behind the board, where the camera could not see anyone.
  {
    x: board.position[0] - Math.sin(board.rotationY) * 1.15,
    z: board.position[2] - Math.cos(board.rotationY) * 1.15,
    r: 1.5,
  },
];

/** Just inside each pillar. */
export const GATES = RUINS.angles
  .filter((_, i) => i % 2 === 0)
  .map((angle) => ({ x: Math.sin(angle) * 7.4, z: Math.cos(angle) * 7.4 }));

export function createSiege(): Siege {
  return {
    phase: "intro",
    t: 0,
    wave: 0,
    kills: 0,
    hp: MAX_HP,
    queue: [],
    spawnIn: 0,
    player: {
      ...PLAYER_START,
      facing: 0,
      stride: 0,
      swing: -1,
      swingT: 0,
      swingId: 0,
      memory: 0,
      nextSwing: 0,
      buffered: 0,
      dashT: 0,
      dashAngle: 0,
      dashCooldown: 0,
      safe: 0,
      flash: 0,
    },
    enemies: POOL.map((kind) => ({
      kind,
      state: "waiting",
      t: 0,
      x: 0,
      z: 0,
      facing: 0,
      hp: 0,
      push: { x: 0, z: 0 },
      flash: 0,
      lastSwing: -1,
    })),
    routes: new Float32Array(0),
    routesIn: 0,
    hitStop: 0,
    shake: 0,
    bursts: [],
  };
}

/** Wave 1 is three raiders. Constructs join from wave 3. */
export function waveRoster(wave: number): EnemyKind[] {
  const constructs = Math.min(Math.floor(wave / 3) + (wave > 5 ? 1 : 0), 6);
  const raiders = Math.min(2 + wave, 14) - (constructs > 1 ? 1 : 0);
  const roster: EnemyKind[] = Array(raiders).fill("raider");
  for (let i = 0; i < constructs; i++) roster.splice(1 + i * 3, 0, "construct");
  return roster;
}

const angleTo = (from: { x: number; z: number }, to: { x: number; z: number }) =>
  Math.atan2(to.x - from.x, to.z - from.z);
const distance = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
/** Signed difference between two angles, from -PI to PI. */
const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const fade = (value: number, dt: number) => Math.max(0, value - dt);

/** Keeps a body on the stones and out of the relics. */
function confine(body: { x: number; z: number }, radius: number) {
  for (const { x, z, r } of OBSTACLES) {
    const gap = Math.hypot(body.x - x, body.z - z);
    const needed = r + radius;
    if (gap >= needed) continue;
    const [nx, nz] = gap > 0.001 ? [(body.x - x) / gap, (body.z - z) / gap] : [0, 1];
    body.x = x + nx * needed;
    body.z = z + nz * needed;
  }
  const out = Math.hypot(body.x, body.z);
  if (out > ARENA_RADIUS) {
    body.x *= ARENA_RADIUS / out;
    body.z *= ARENA_RADIUS / out;
  }
}

export function stepSiege(siege: Siege, input: SiegeInput, delta: number) {
  // Long frames would let bodies jump through things.
  const real = Math.min(delta, 0.05);
  siege.shake = fade(siege.shake, real * 3.5);
  siege.hitStop = fade(siege.hitStop, real);
  const dt = siege.hitStop > 0 ? real * 0.12 : real;
  siege.t += dt;

  if (siege.phase === "intro" && siege.t >= INTRO_SECONDS) startWave(siege);
  if (siege.phase === "lull" && siege.t >= LULL_SECONDS) startWave(siege);
  if (siege.phase === "fighting") spawn(siege, dt);
  if (siege.phase !== "over" && siege.phase !== "intro") movePlayer(siege, input, dt);
  if (siege.phase === "over") siege.player.stride = 0;
  siege.player.flash = fade(siege.player.flash, dt * 4);

  siege.routesIn -= dt;
  if (siege.routesIn <= 0) {
    siege.routes = mapRoutes(siege.player);
    siege.routesIn = 0.2;
  }
  siege.enemies.forEach((enemy) => moveEnemy(siege, enemy, dt));
  separate(siege);

  const cleared = siege.queue.length === 0 && siege.enemies.every(({ state }) => state === "waiting");
  if (siege.phase === "fighting" && cleared) {
    siege.phase = "lull";
    siege.t = 0;
    siege.hp = Math.min(MAX_HP, siege.hp + WAVE_HEAL);
  }
}

function startWave(siege: Siege) {
  siege.phase = "fighting";
  siege.t = 0;
  siege.wave += 1;
  siege.queue = waveRoster(siege.wave);
  siege.spawnIn = 0.3;
}

function spawn(siege: Siege, dt: number) {
  siege.spawnIn -= dt;
  if (siege.spawnIn > 0 || siege.queue.length === 0) return;
  const enemy = siege.enemies.find(({ kind, state }) => state === "waiting" && kind === siege.queue[0]);
  if (!enemy) return;
  siege.queue.shift();
  siege.spawnIn = Math.max(0.45, 1.5 - siege.wave * 0.1);
  const gate = GATES[Math.floor(Math.random() * GATES.length)];
  Object.assign(enemy, {
    state: "rising",
    t: 0,
    x: gate.x + Math.random() - 0.5,
    z: gate.z + Math.random() - 0.5,
    hp: KINDS[enemy.kind].hp + toughness(siege.wave).hp,
    push: { x: 0, z: 0 },
    flash: 0,
    lastSwing: -1,
  });
  enemy.facing = angleTo(enemy, siege.player);
}

function movePlayer(siege: Siege, input: SiegeInput, dt: number) {
  const { player } = siege;
  const length = Math.hypot(input.x, input.z);
  const moving = length > 0.15;
  const heading = Math.atan2(input.x, input.z);

  player.safe = fade(player.safe, dt);
  player.dashCooldown = fade(player.dashCooldown, dt);
  player.memory = fade(player.memory, dt);
  // Remember a press made slightly too early.
  player.buffered = input.attack ? 0.22 : fade(player.buffered, dt);

  if (input.dash && player.dashCooldown === 0) {
    player.dashT = DASH.seconds;
    player.dashAngle = moving ? heading : player.facing;
    player.dashCooldown = DASH.cooldown;
    player.safe = DASH.safe;
    player.swing = -1;
  }

  let speed = moving ? PLAYER_SPEED * Math.min(length, 1) : 0;
  let direction = heading;
  if (player.dashT > 0) {
    player.dashT = fade(player.dashT, dt);
    player.facing = player.dashAngle;
    [speed, direction] = [DASH.speed, player.dashAngle];
  } else {
    swing(siege, input, dt);
    if (player.swing >= 0) {
      // Strikes slow the knight down, and carry him toward whoever he is striking at.
      speed = moving ? speed * 0.45 : nearestAngle(siege) === null ? 0 : 0.9;
      if (!moving) direction = player.facing;
    } else if (moving) {
      player.facing += turn(player.facing, heading) * (1 - Math.exp(-16 * dt));
    }
  }

  const pace = moving || player.dashT > 0 ? Math.min(speed / PLAYER_SPEED, 1.2) : 0;
  player.stride += (pace - player.stride) * (1 - Math.exp(-12 * dt));
  player.x += Math.sin(direction) * speed * dt;
  player.z += Math.cos(direction) * speed * dt;
  confine(player, PLAYER_RADIUS);
}

function swing(siege: Siege, input: SiegeInput, dt: number) {
  const { player } = siege;
  if (player.swing >= 0) {
    player.swingT += dt / SWINGS[player.swing].seconds;
    if (player.swingT >= CUT.start && player.swingT <= CUT.end) cut(siege);
    if (player.swingT >= 1) {
      player.swing = -1;
      player.memory = COMBO_MEMORY;
    }
  }
  const free = player.swing < 0 || player.swingT >= CHAIN_FROM;
  if (!free || player.buffered === 0) return;

  const chained = player.swing >= 0 || player.memory > 0;
  player.swing = chained ? player.nextSwing : 0;
  player.nextSwing = (player.swing + 1) % SWINGS.length;
  player.swingT = 0;
  player.swingId += 1;
  player.buffered = 0;
  player.facing = input.aim ?? nearestAngle(siege) ?? player.facing;
}

/** Turns keyboard strikes toward the closest enemy in reach. */
function nearestAngle({ enemies, player }: Siege) {
  let best: Enemy | null = null;
  for (const enemy of enemies) {
    if (!isSolid(enemy) || distance(enemy, player) > 2.9) continue;
    if (!best || distance(enemy, player) < distance(best, player)) best = enemy;
  }
  return best && angleTo(player, best);
}

const isSolid = ({ state }: Enemy) => state !== "waiting" && state !== "dying";

function cut(siege: Siege) {
  const { player } = siege;
  const { arc, reach, damage, push } = SWINGS[player.swing];
  for (const enemy of siege.enemies) {
    const { radius, weight } = KINDS[enemy.kind];
    if (!isSolid(enemy) || enemy.lastSwing === player.swingId) continue;
    if (distance(player, enemy) > reach + radius) continue;
    const angle = angleTo(player, enemy);
    if (Math.abs(turn(player.facing, angle)) > arc) continue;

    enemy.lastSwing = player.swingId;
    enemy.hp -= damage;
    enemy.flash = 1;
    enemy.push = { x: (Math.sin(angle) * push) / weight, z: (Math.cos(angle) * push) / weight };
    siege.hitStop = damage > 1 ? 0.09 : 0.05;
    siege.shake = Math.max(siege.shake, damage > 1 ? 0.5 : 0.25);
    if (enemy.hp <= 0) {
      enemy.state = "dying";
      enemy.t = 0;
      siege.kills += 1;
      siege.bursts.push({ x: enemy.x, z: enemy.z, kind: enemy.kind });
    } else if (damage > 1 || (enemy.kind === "raider" && !isCommitted(siege, enemy))) {
      // Breaks the attack it was preparing. Constructs shrug off light hits.
      enemy.state = "marching";
      enemy.t = 0;
    }
  }
}

/** How far through its wind-up an enemy is, from 0 to 1. */
export function windUp({ wave }: Siege, { kind, state, t }: Enemy) {
  return state === "winding" ? Math.min(1, (t * toughness(wave).haste) / KINDS[kind].windUp) : 0;
}

const isCommitted = (siege: Siege, enemy: Enemy) => windUp(siege, enemy) > COMMITTED;

function moveEnemy(siege: Siege, enemy: Enemy, dt: number) {
  if (enemy.state === "waiting") return;
  const { player } = siege;
  const kind = KINDS[enemy.kind];
  enemy.t += dt;
  enemy.flash = fade(enemy.flash, dt * 6);

  enemy.x += enemy.push.x * dt;
  enemy.z += enemy.push.z * dt;
  const drag = Math.exp(-7 * dt);
  enemy.push.x *= drag;
  enemy.push.z *= drag;

  const gap = distance(enemy, player);
  const toPlayer = angleTo(enemy, player);

  switch (enemy.state) {
    case "dying":
      if (enemy.t >= DEATH_SECONDS) enemy.state = "waiting";
      return;
    case "rising":
      if (enemy.t >= RISE_SECONDS) enemy.state = "marching";
      break;
    case "marching": {
      if (siege.phase === "over") break;
      const stunned = Math.hypot(enemy.push.x, enemy.push.z) > 1.2;
      if (gap <= kind.reach * 0.88 && !stunned && enemy.t > 0.25) {
        enemy.state = "winding";
        enemy.t = 0;
        enemy.facing = toPlayer;
        break;
      }
      const heading = steer(siege, enemy, toPlayer, kind.radius);
      enemy.facing += turn(enemy.facing, heading) * (1 - Math.exp(-7 * dt));
      if (stunned || gap < kind.reach * 0.7) break;
      const speed = kind.speed * Math.min(1 + siege.wave * 0.05, 1.7);
      enemy.x += Math.sin(heading) * speed * dt;
      enemy.z += Math.cos(heading) * speed * dt;
      break;
    }
    case "winding":
      if (windUp(siege, enemy) < 1) break;
      enemy.state = "recovering";
      enemy.t = 0;
      if (gap <= kind.reach + PLAYER_RADIUS * 0.5 && Math.abs(turn(enemy.facing, toPlayer)) < 0.9) {
        hurt(siege, Math.round(kind.damage * toughness(siege.wave).damage));
      }
      break;
    case "recovering":
      if (enemy.t >= kind.recover) {
        enemy.state = "marching";
        enemy.t = 0;
      }
  }
  confine(enemy, kind.radius);
}

/* ── Finding a way around the relics ── */

const CELL = 0.4;
const SPAN = Math.ceil((ARENA_RADIUS * 2) / CELL) + 1;
/** Room a body needs. The widest enemy sets it, so every route suits everyone. */
const CLEARANCE = KINDS.construct.radius + 0.05;
const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

const cellAt = (value: number) => Math.round((value + ARENA_RADIUS) / CELL);
const cellCentre = (column: number, row: number) => ({
  x: column * CELL - ARENA_RADIUS,
  z: row * CELL - ARENA_RADIUS,
});
const OPEN = Array.from({ length: SPAN * SPAN }, (_, i) => {
  const point = cellCentre(i % SPAN, Math.floor(i / SPAN));
  return (
    Math.hypot(point.x, point.z) <= ARENA_RADIUS &&
    OBSTACLES.every((obstacle) => distance(point, obstacle) >= obstacle.r + CLEARANCE)
  );
});

/** Steps to the player from every open cell, spreading outward from where the player stands. */
function mapRoutes(player: { x: number; z: number }) {
  const steps = new Float32Array(SPAN * SPAN).fill(Infinity);
  const nearby = OPEN.map((open, i) => ({
    i,
    gap: open ? distance(player, cellCentre(i % SPAN, Math.floor(i / SPAN))) : Infinity,
  }));
  const closest = Math.min(...nearby.map(({ gap }) => gap));
  let edge = nearby.filter(({ gap }) => gap <= closest + CELL / 2).map(({ i }) => i);
  edge.forEach((i) => (steps[i] = 0));
  while (edge.length) {
    const next: number[] = [];
    for (const i of edge) {
      for (const [dx, dz] of NEIGHBOURS) {
        const [column, row] = [(i % SPAN) + dx, Math.floor(i / SPAN) + dz];
        const cell = row * SPAN + column;
        if (column < 0 || row < 0 || column >= SPAN || row >= SPAN || !OPEN[cell]) continue;
        const cost = steps[i] + Math.hypot(dx, dz);
        if (cost >= steps[cell] - 0.001) continue;
        steps[cell] = cost;
        next.push(cell);
      }
    }
    edge = next;
  }
  return steps;
}

function hasClearPath(from: { x: number; z: number }, to: { x: number; z: number }, radius: number) {
  const [dx, dz] = [to.x - from.x, to.z - from.z];
  const length = dx * dx + dz * dz || 1;
  return OBSTACLES.every(({ x, z, r }) => {
    const along = Math.min(1, Math.max(0, ((x - from.x) * dx + (z - from.z) * dz) / length));
    return Math.hypot(from.x + dx * along - x, from.z + dz * along - z) >= r + radius * 0.9;
  });
}

/** Straight at the player when nothing is in the way, otherwise along the shortest route. */
function steer(siege: Siege, enemy: Enemy, toPlayer: number, radius: number) {
  if (hasClearPath(enemy, siege.player, radius)) return toPlayer;
  const [column, row] = [cellAt(enemy.x), cellAt(enemy.z)];
  let best = { score: Infinity, heading: toPlayer };
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      const steps = siege.routes[(row + dz) * SPAN + column + dx];
      if (steps === undefined || steps === Infinity || (dx === 0 && dz === 0)) continue;
      const point = cellCentre(column + dx, row + dz);
      const score = steps + distance(enemy, point) / CELL;
      if (score < best.score - 0.01) best = { score, heading: angleTo(enemy, point) };
    }
  }
  return best.heading;
}

function hurt(siege: Siege, damage: number) {
  const { player } = siege;
  if (player.safe > 0 || siege.phase === "over") return;
  siege.hp = Math.max(0, siege.hp - damage);
  siege.shake = 1;
  player.flash = 1;
  player.safe = 0.45;
  if (siege.hp === 0) {
    siege.phase = "over";
    siege.t = 0;
    player.swing = -1;
  }
}

/** Pushes enemies apart, and off the player, so they never stand inside each other. */
function separate(siege: Siege) {
  const solid = siege.enemies.filter(isSolid);
  solid.forEach((enemy, i) => {
    const { radius } = KINDS[enemy.kind];
    for (const other of solid.slice(i + 1)) {
      const needed = radius + KINDS[other.kind].radius + 0.15;
      const gap = distance(enemy, other);
      if (gap >= needed) continue;
      const angle = gap > 0.001 ? angleTo(enemy, other) : i;
      const shift = (needed - gap) / 2;
      enemy.x -= Math.sin(angle) * shift;
      enemy.z -= Math.cos(angle) * shift;
      other.x += Math.sin(angle) * shift;
      other.z += Math.cos(angle) * shift;
    }
    const gap = distance(enemy, siege.player);
    const needed = radius + PLAYER_RADIUS;
    if (gap < needed) {
      const angle = angleTo(siege.player, enemy);
      enemy.x += Math.sin(angle) * (needed - gap);
      enemy.z += Math.cos(angle) * (needed - gap);
    }
    confine(enemy, radius);
  });
}
