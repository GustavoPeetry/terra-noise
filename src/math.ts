export type Vector = readonly [number, number];
export type Fade = 'linear' | 'cubic' | 'quintic';
export type Algorithm = 'perlin' | 'simplex';
export type Height = (x: number, y: number) => number;

export interface TerrainSettings {
  seed: string;
  algorithm: Algorithm;
  fade: Fade;
  layers: number;
  horizontal: number;
  vertical: number;
}

export const defaults: TerrainSettings = {
  seed: 'UTFPR', algorithm: 'perlin', fade: 'quintic', layers: 3,
  horizontal: 28, vertical: 23,
};

export const regionSize = 64;
export const waterLevel = -0.9;
export const blockHeight = 0.9;
export const quantize = (height: number) => Math.round(height / blockHeight) * blockHeight;
export const octaveWeight = (layer: number) => 2 ** -layer;

export const fades: Record<Fade, (t: number) => number> = {
  linear: t => t,
  cubic: t => t * t * (3 - 2 * t),
  quintic: t => t * t * t * (t * (t * 6 - 15) + 10),
};

export const articleVectors: readonly Vector[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const corners: readonly Vector[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function perlinCell(x: number, y: number, vectors: readonly Vector[], fade: Fade) {
  const displacements = corners.map(([cx, cy]): Vector => [x - cx, y - cy]);
  const products = displacements.map((offset, i) => dot(vectors[i], offset));
  const u = fades[fade](x);
  const v = fades[fade](y);
  const rows = [lerp(products[0], products[1], u), lerp(products[2], products[3], u)];
  return { displacements, products, u, v, rows, height: lerp(rows[0], rows[1], v) };
}

export function seedHash(seed: string) {
  let hash = 2166136261;
  for (const byte of new TextEncoder().encode(seed)) {
    hash = Math.imul(hash ^ byte, 16777619);
  }
  return hash >>> 0;
}

export function coordinateHash(seed: number, x: number, y: number) {
  let hash = seed ^ Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca77);
  hash = Math.imul(hash ^ (hash >>> 16), 0x7feb352d);
  hash = Math.imul(hash ^ (hash >>> 15), 0x846ca68b);
  return (hash ^ (hash >>> 16)) >>> 0;
}

const directions: Vector[] = Array.from({ length: 16 }, (_, index) => {
  const angle = index * Math.PI / 8;
  return [Math.cos(angle), Math.sin(angle)];
});

function gradient(seed: number, x: number, y: number) {
  return directions[coordinateHash(seed, x, y) & 15];
}

export function perlin(x: number, y: number, seed: number, fade: Fade) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  return perlinCell(x - i, y - j, corners.map(([cx, cy]) => gradient(seed, i + cx, j + cy)), fade).height;
}

const skew = (Math.sqrt(3) - 1) / 2;
const unskew = (3 - Math.sqrt(3)) / 6;

export function simplex(x: number, y: number, seed: number) {
  const s = (x + y) * skew;
  const i = Math.floor(x + s);
  const j = Math.floor(y + s);
  const t = (i + j) * unskew;
  const dx = x - (i - t);
  const dy = y - (j - t);
  const stepX = dx > dy ? 1 : 0;
  const stepY = 1 - stepX;

  function contribution(cx: number, cy: number, ox: number, oy: number) {
    const weight = 0.5 - ox * ox - oy * oy;
    if (weight <= 0) return 0;
    return weight ** 4 * dot(gradient(seed, cx, cy), [ox, oy]);
  }

  return 70 * (
    contribution(i, j, dx, dy) +
    contribution(i + stepX, j + stepY, dx - stepX + unskew, dy - stepY + unskew) +
    contribution(i + 1, j + 1, dx - 1 + 2 * unskew, dy - 1 + 2 * unskew)
  );
}

export function octaveSum(sample: Height, x: number, y: number, layers: number) {
  let sum = 0;
  for (let layer = 0; layer < layers; layer++) {
    const weight = octaveWeight(layer);
    sum += weight * sample(x / weight, y / weight);
  }
  return sum;
}

export function makeHeight(settings: TerrainSettings): Height {
  const { algorithm, fade, layers, horizontal, vertical } = settings;
  const seed = seedHash(settings.seed);
  const sample: Height = algorithm === 'perlin'
    ? (x, y) => perlin(x, y, seed, fade)
    : (x, y) => simplex(x, y, seed) * 0.55;
  return (x, y) => vertical * octaveSum(sample, x / horizontal, y / horizontal, layers);
}

export function sampleRegion(height: Height, [ox, oy]: Vector, subdivisions: number) {
  return (i: number, j: number) => height(ox + regionSize * i / subdivisions, oy + regionSize * j / subdivisions);
}

export function difference(height: Height, x: number, y: number, step = 0.015625) {
  const dx = (height(x + step, y) - height(x - step, y)) / (2 * step);
  const dy = (height(x, y + step) - height(x, y - step)) / (2 * step);
  return { dx, dy, norm: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
}

export function directional(dx: number, dy: number, angle: number) {
  return dx * Math.cos(angle) + dy * Math.sin(angle);
}

export function atLinearJoin(settings: TerrainSettings, x: number, y: number, tolerance = 0.015625) {
  if (settings.algorithm !== 'perlin' || settings.fade !== 'linear') return false;
  for (let layer = 0; layer < settings.layers; layer++) {
    const spacing = settings.horizontal * octaveWeight(layer);
    if ([x, y].some(value => Math.abs(value - Math.round(value / spacing) * spacing) <= tolerance)) return true;
  }
  return false;
}
