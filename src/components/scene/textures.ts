import {
  CanvasTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from "three";
import { RUNES } from "./runes";

/** Repeatable pseudo-random value in [0, 1), so every load looks the same. */
export function noise(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

/** Smooth noise that tiles every `period` cells. */
function tiledNoise(x: number, y: number, period: number, seed: number) {
  const cell = (cx: number, cy: number) =>
    noise((((cx % period) + period) % period) * 57 + (((cy % period) + period) % period) * 131 + seed);
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  const [fx, fy] = [ease(x - ix), ease(y - iy)];
  const top = cell(ix, iy) * (1 - fx) + cell(ix + 1, iy) * fx;
  const bottom = cell(ix, iy + 1) * (1 - fx) + cell(ix + 1, iy + 1) * fx;
  return top * (1 - fy) + bottom * fy;
}

const SIZE = 128;

/** Grayscale texture from a height function over [0, 1), scaled into [low, 1]. */
function grainTexture(height: (u: number, v: number) => number, low: number) {
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const value = low + (1 - low) * height((i % SIZE) / SIZE, Math.floor(i / SIZE) / SIZE);
    data.fill(Math.round(value * 255), i * 4, i * 4 + 3);
    data[i * 4 + 3] = 255;
  }
  const texture = new DataTexture(data, SIZE, SIZE);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const stoneHeight = (u: number, v: number) =>
  tiledNoise(u * 4, v * 4, 4, 1) * 0.4 +
  tiledNoise(u * 12, v * 12, 12, 2) * 0.35 +
  tiledNoise(u * 40, v * 40, 40, 3) * 0.25;
/** Long streaks along u. */
const woodHeight = (u: number, v: number) =>
  tiledNoise(u * 3, v * 22, 66, 4) * 0.65 + tiledNoise(u * 6, v * 60, 60, 5) * 0.35;

const cache = new Map<string, Texture>();

function cached<T extends Texture>(key: string, create: () => T): T {
  let texture = cache.get(key) as T | undefined;
  if (!texture) {
    texture = create();
    cache.set(key, texture);
  }
  return texture;
}

export function stoneTextures() {
  return {
    map: cached("stone-map", () => {
      const texture = grainTexture(stoneHeight, 0.55);
      texture.colorSpace = SRGBColorSpace;
      return texture;
    }),
    bumpMap: cached("stone-bump", () => grainTexture(stoneHeight, 0)),
  };
}

/** Wood grain runs along the texture's u axis, or along v for upright posts. */
export function woodTextures(upright: boolean) {
  const height = upright ? (u: number, v: number) => woodHeight(v, u) : woodHeight;
  const key = upright ? "upright" : "level";
  return {
    map: cached(`wood-map-${key}`, () => {
      const texture = grainTexture(height, 0.45);
      texture.colorSpace = SRGBColorSpace;
      return texture;
    }),
    bumpMap: cached(`wood-bump-${key}`, () => grainTexture(height, 0)),
  };
}

function canvasTexture(
  key: string,
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void
) {
  return cached(key, () => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (context) draw(context);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  });
}

/** Soft round glow, white so the material can tint it. */
export function haloTexture() {
  return canvasTexture("halo", 128, 128, (context) => {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.2, "rgba(255,255,255,0.45)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.12)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  });
}

/** Worn plate: cloudy tarnish under a web of fine scratches. White enough to tint. */
export function steelTexture() {
  const texture = canvasTexture("steel", 256, 256, (context) => {
    context.fillStyle = "#c9ccd2";
    context.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) {
      context.fillStyle = i % 3 ? "rgba(70,72,82,0.1)" : "rgba(255,255,255,0.12)";
      context.beginPath();
      context.arc(noise(i) * 256, noise(i + 70) * 256, 8 + noise(i + 140) * 30, 0, Math.PI * 2);
      context.fill();
    }
    for (let i = 0; i < 130; i++) {
      const [x, y, angle] = [noise(i + 300) * 256, noise(i + 450) * 256, noise(i + 600) * Math.PI];
      const length = 8 + noise(i + 750) * 44;
      context.strokeStyle = i % 2 ? "rgba(255,255,255,0.5)" : "rgba(40,42,52,0.5)";
      context.lineWidth = 0.6 + noise(i + 900) * 1.1;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      context.stroke();
    }
  });
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** Strokes a rune centred on (x, y), with a soft glow around it. */
function strokeRune(
  context: CanvasRenderingContext2D,
  path: string,
  x: number,
  y: number,
  size: number,
  rotation = 0
) {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.scale(size / 32, size / 32);
  context.translate(-16, -16);
  context.strokeStyle = "#fff";
  context.lineWidth = 2.6;
  context.lineCap = context.lineJoin = "round";
  context.shadowColor = "#fff";
  context.shadowBlur = size / 6;
  context.stroke(new Path2D(path));
  context.restore();
}

export function runeTexture(path: string) {
  return canvasTexture(`rune-${path}`, 256, 256, (context) => strokeRune(context, path, 128, 128, 190));
}

/** A strip of runes between two lines, to wrap around a floating ring. */
export function runeBandTexture() {
  return canvasTexture("rune-band", 1536, 96, (context) => {
    context.fillStyle = "#fff";
    context.globalAlpha = 0.12;
    context.fillRect(0, 0, 1536, 96);
    context.globalAlpha = 1;
    context.fillRect(0, 4, 1536, 3);
    context.fillRect(0, 89, 1536, 3);
    for (let i = 0; i < 18; i++) {
      strokeRune(context, RUNES[(i * 5) % RUNES.length].path, (i + 0.5) * (1536 / 18), 48, 58);
    }
  });
}

/** The circle engraved around the Oathblade. It fills the texture from edge to edge. */
export function runeCircleTexture() {
  return canvasTexture("rune-circle", 1024, 1024, (context) => {
    context.strokeStyle = "#fff";
    context.shadowColor = "#fff";
    context.shadowBlur = 10;
    context.translate(512, 512);
    for (const [radius, width] of [[500, 5], [482, 2], [386, 2], [368, 5]]) {
      context.lineWidth = width;
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const [x, y] = [Math.sin(angle) * 434, -Math.cos(angle) * 434];
      if (i % 4 === 0) {
        context.save();
        context.translate(x, y);
        context.rotate(angle + Math.PI / 4);
        context.lineWidth = 4;
        context.strokeRect(-20, -20, 40, 40);
        context.strokeRect(-8, -8, 16, 16);
        context.restore();
      } else {
        strokeRune(context, RUNES[(i * 5) % RUNES.length].path, x, y, 68, angle);
      }
    }
  });
}
