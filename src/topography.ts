import { difference, regionSize, sampleRegion, waterLevel, type Height, type Vector } from './math';

const stops: [number, number, number, number][] = [
  [-23, 19, 52, 70], [-1, 44, 105, 116], [0, 104, 139, 105],
  [3, 120, 153, 109], [8, 161, 170, 115], [13, 195, 178, 126], [23, 234, 220, 166],
];

function color(height: number, shade: number) {
  const i = stops.findIndex(stop => height < stop[0]);
  if (i <= 0) return (i === 0 ? stops[0] : stops[stops.length - 1]).slice(1).map(c => c * shade);
  const [a, ...low] = stops[i - 1];
  const [b, ...high] = stops[i];
  return low.map((c, channel) => shade * (c + (high[channel] - c) * (height - a) / (b - a)));
}

export const contourStep = 2;
const resolution = 128;
const stride = resolution + 1;
const spacing = regionSize / resolution;

export class Topography {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly raster = document.createElement('canvas');
  private contours = new Path2D();
  private major = new Path2D();
  private height: Height = () => 0;
  private origin: Vector = [0, 0];

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.raster.width = resolution;
    this.raster.height = resolution;
  }

  update(height: Height, origin: Vector) {
    this.height = height;
    this.origin = origin;
    const sample = sampleRegion(height, origin, resolution);
    const samples = Array.from({ length: stride ** 2 }, (_, i) => sample(i % stride, resolution - Math.floor(i / stride)));
    const rasterContext = this.raster.getContext('2d')!;
    const pixels = rasterContext.createImageData(resolution, resolution);
    const minor = new Path2D();
    const major = new Path2D();

    for (let j = 0; j < resolution; j++) {
      for (let i = 0; i < resolution; i++) {
        const index = j * stride + i;
        const h = [samples[index], samples[index + 1], samples[index + stride + 1], samples[index + stride]];
        const average = h.reduce((a, b) => a + b) / 4;
        const shade = 0.96 + 0.14 * Math.tanh((h[0] - h[2]) / spacing);
        pixels.data.set([...color(average, shade), 255], 4 * (j * resolution + i));

        const corners: Vector[] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        for (let level = Math.ceil(Math.min(...h) / contourStep) * contourStep; level <= Math.max(...h); level += contourStep) {
          const crossings: Vector[] = [];
          for (let a = 0; a < 4; a++) {
            const b = (a + 1) % 4;
            if ((h[a] < level) === (h[b] < level)) continue;
            const t = (level - h[a]) / (h[b] - h[a]);
            crossings.push([corners[a][0] + t * (corners[b][0] - corners[a][0]),
              corners[a][1] + t * (corners[b][1] - corners[a][1])]);
          }
          const path = level % (3 * contourStep) === 0 ? major : minor;
          const segment = (a: number, b: number) => {
            path.moveTo(...crossings[a]);
            path.lineTo(...crossings[b]);
          };
          if (crossings.length === 2) segment(0, 1);
          if (crossings.length === 4) {
            const above = h.map(value => value - level);
            if (above[0] * above[2] >= above[1] * above[3]) {
              segment(0, 1);
              segment(2, 3);
            } else {
              segment(0, 3);
              segment(1, 2);
            }
          }
        }
      }
    }
    this.contours = minor;
    this.major = major;
    rasterContext.putImageData(pixels, 0, 0);
  }

  pointAt(u: number, v: number): Vector {
    return [this.origin[0] + u * regionSize, this.origin[1] + (1 - v) * regionSize];
  }

  draw(point: Vector, showGradients: boolean, gridSpacing: number, angle: number) {
    const size = Math.min(1280, Math.max(1, Math.round(this.canvas.clientWidth * devicePixelRatio)));
    if (this.canvas.width !== size || this.canvas.height !== size) {
      this.canvas.width = this.canvas.height = size;
    }
    const ctx = this.ctx;
    ctx.setTransform(size / resolution, 0, 0, size / resolution, 0, 0);
    ctx.drawImage(this.raster, 0, 0);
    ctx.lineWidth = 0.28;
    ctx.strokeStyle = '#ecf2c275';
    ctx.stroke(this.contours);
    ctx.lineWidth = 0.48;
    ctx.strokeStyle = '#f4f4d9b5';
    ctx.stroke(this.major);

    if (gridSpacing > 0) {
      ctx.beginPath();
      for (let x = Math.ceil(this.origin[0] / gridSpacing) * gridSpacing; x < this.origin[0] + regionSize; x += gridSpacing) {
        const px = (x - this.origin[0]) / spacing;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, resolution);
      }
      for (let y = Math.ceil(this.origin[1] / gridSpacing) * gridSpacing; y < this.origin[1] + regionSize; y += gridSpacing) {
        const py = resolution - (y - this.origin[1]) / spacing;
        ctx.moveTo(0, py);
        ctx.lineTo(resolution, py);
      }
      ctx.setLineDash([1.2, 1]);
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = '#142328e6';
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (showGradients) {
      for (let y = 9; y < resolution; y += 14) {
        for (let x = 9; x < resolution; x += 14) {
          const world = this.pointAt(x / resolution, y / resolution);
          const gradient = difference(this.height, ...world);
          if (gradient.norm < 0.04) continue;
          const length = 2.5 + Math.min(5, gradient.norm * 2);
          this.arrow(x, y, gradient.angle, length, this.height(...world) < waterLevel ? '#d6f1ec' : '#183a33', 0.55);
        }
      }
    }

    const px = (point[0] - this.origin[0]) / spacing;
    const py = resolution - (point[1] - this.origin[1]) / spacing;
    this.arrow(px, py, angle, 10, '#fff2ac', 1);
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff2ac';
    ctx.fill();
    ctx.strokeStyle = '#152421';
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  private arrow(x: number, y: number, angle: number, length: number, color: string, width: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, 0);
    ctx.lineTo(length - 1.8, -1.25);
    ctx.moveTo(length, 0);
    ctx.lineTo(length - 1.8, 1.25);
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
  }
}
