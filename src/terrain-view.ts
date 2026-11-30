import {
  AmbientLight, ArrowHelper, BoxGeometry, BufferGeometry, Color, DirectionalLight, DoubleSide, EdgesGeometry,
  Float32BufferAttribute, Group, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, Object3D, OrthographicCamera, PlaneGeometry, Raycaster,
  Scene, SphereGeometry, Vector2, Vector3, WebGLRenderer, type Material,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { coordinateHash, difference, quantize, regionSize, sampleRegion, seedHash, waterLevel,
  type Height, type Vector } from './math';

const half = regionSize / 2;
const subdivisions = 128;
const terrain = {
  meadow: new Color('#6a9854'), ridge: new Color('#9a917b'),
  sand: new Color('#b4ad77'), bed: new Color('#416e66'), summit: new Color('#cbc1a1'),
};

function terrainColor(value: number, slope: number, variation: number) {
  const color = terrain.meadow.clone();
  if (value < waterLevel) color.copy(terrain.bed);
  else if (value < waterLevel + 1.7) color.copy(terrain.sand);
  else color.lerp(terrain.ridge, Math.min(0.92, Math.max(0, (slope - 0.45) * 0.75)))
    .lerp(terrain.summit, Math.min(0.68, Math.max(0, (value - 8) / 11)));
  return color.multiplyScalar(0.88 + 0.22 * variation);
}

export class TerrainView {
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-60, 60, 46, -46, 0.1, 500);
  private readonly renderer: WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly ray = new Raycaster();
  private readonly pin = new Group();
  private readonly arrow = new ArrowHelper(new Vector3(1, 0, 0), new Vector3(), 5.5, 0xffed98, 1.5, 1);
  private ground = new Group();
  private pickable: Object3D | null = null;
  private origin: Vector = [0, 0];
  private height: Height = () => 0;
  private blocks = true;
  private bottom = -18;

  constructor(private readonly host: HTMLElement, onSelect: (point: Vector) => void, onUnavailable: () => void) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setClearColor(0, 0);
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-label', 'Terreno interativo em três dimensões. Use o mapa para seleção pelo teclado.');
    host.prepend(canvas);
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      onUnavailable();
    });

    const sun = new DirectionalLight(0xffedc8, 2.2);
    sun.position.set(-38, 60, 21);
    const sky = new AmbientLight(0xc2e8ed, 1.23);
    this.scene.add(sun, sky, this.ground);

    const pinHead = new Mesh(new SphereGeometry(0.84, 16, 12), new MeshBasicMaterial({ color: 0xffed98 }));
    pinHead.position.y = 2.5;
    const pinStem = new Mesh(new BoxGeometry(0.2, 2.5, 0.2), new MeshBasicMaterial({ color: 0xffed98 }));
    pinStem.position.y = 1.25;
    this.arrow.position.y = 1;
    this.pin.add(pinHead, pinStem, this.arrow);
    this.scene.add(this.pin);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.minZoom = 0.65;
    this.controls.maxZoom = 4;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.addEventListener('change', () => this.render());
    this.reset();
    new ResizeObserver(() => this.resize()).observe(host);

    let down: Vector | null = null;
    canvas.addEventListener('pointerdown', event => {
      down = event.isPrimary && event.button === 0 ? [event.clientX, event.clientY] : null;
    });
    canvas.addEventListener('pointerup', event => {
      const start = down;
      down = null;
      if (!event.isPrimary || !start || Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 5 || !this.pickable) return;
      const rect = canvas.getBoundingClientRect();
      const pointer = new Vector2(2 * (event.clientX - rect.left) / rect.width - 1,
        1 - 2 * (event.clientY - rect.top) / rect.height);
      this.ray.setFromCamera(pointer, this.camera);
      const hit = this.ray.intersectObject(this.pickable, false)[0];
      if (!hit) return;
      if (this.blocks && hit.instanceId !== undefined) {
        onSelect([this.origin[0] + hit.instanceId % regionSize + 0.5,
          this.origin[1] + Math.floor(hit.instanceId / regionSize) + 0.5]);
      } else {
        onSelect([this.origin[0] + hit.point.x + half, this.origin[1] - hit.point.z + half]);
      }
    });
  }

  reset() {
    this.controls.target.set(0, -8, 0);
    this.camera.position.set(74, 66, 86);
    this.camera.zoom = 1;
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.render();
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.host;
    if (!width || !height) return;
    const aspect = width / height;
    const extent = Math.max(42, 47 / aspect);
    this.camera.left = -extent * aspect;
    this.camera.right = extent * aspect;
    this.camera.top = extent;
    this.camera.bottom = -extent;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.render();
  }

  private render() {
    this.renderer.render(this.scene, this.camera);
  }

  update(height: Height, origin: Vector, blocks: boolean, seed: string) {
    this.scene.remove(this.ground);
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    this.ground.traverse(object => {
      if (object instanceof Mesh || object instanceof LineSegments) {
        geometries.add(object.geometry);
        materials.add(object.material as Material);
        if (object instanceof InstancedMesh) object.dispose();
      }
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());

    this.height = height;
    this.origin = origin;
    this.blocks = blocks;
    this.ground = new Group();
    this.scene.add(this.ground);
    const sample = sampleRegion(height, origin, subdivisions);
    const heights = new Float32Array((subdivisions + 1) ** 2);
    let low = Infinity;
    for (let j = 0; j <= subdivisions; j++) {
      for (let i = 0; i <= subdivisions; i++) {
        const h = sample(i, subdivisions - j);
        heights[j * (subdivisions + 1) + i] = h;
        low = Math.min(low, h);
      }
    }
    this.bottom = Math.min(-18, Math.floor(low) - 1);
    this.pickable = blocks ? this.buildColumns(seedHash(seed)) : this.buildSurface(heights);

    const water = new Mesh(new PlaneGeometry(regionSize, regionSize), new MeshLambertMaterial({
      color: '#4ba9af', transparent: true, opacity: 0.75, depthWrite: false,
    }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = waterLevel + 0.035;
    water.renderOrder = 3;
    this.ground.add(water);

    const base = new Mesh(new BoxGeometry(regionSize, 1.2, regionSize), new MeshLambertMaterial({ color: '#3b5047' }));
    base.position.y = this.bottom - 0.6;
    const border = new LineSegments(new EdgesGeometry(base.geometry), new LineBasicMaterial({ color: '#607568' }));
    base.add(border);
    this.ground.add(base);
    this.ground.updateMatrixWorld(true);
    this.render();
  }

  private buildColumns(seed: number) {
    const geometry = new BoxGeometry();
    const colors = geometry.attributes.position;
    const n = geometry.attributes.normal;
    const rgb = [];
    for (let i = 0; i < colors.count; i++) {
      const factor = n.getY(i) > 0.5 ? 1 : 0.72;
      rgb.push(factor, factor, factor);
    }
    geometry.setAttribute('color', new Float32BufferAttribute(rgb, 3));
    const columns = new InstancedMesh(geometry, new MeshLambertMaterial({ vertexColors: true }), regionSize ** 2);
    const transform = new Object3D();
    const trees: { x: number; y: number; z: number; size: number }[] = [];
    const [ox, oy] = this.origin;
    for (let j = 0; j < regionSize; j++) {
      for (let i = 0; i < regionSize; i++) {
        const x = ox + i + 0.5;
        const y = oy + j + 0.5;
        const h = quantize(this.height(x, y));
        const slope = difference(this.height, x, y, 0.32).norm;
        const random = coordinateHash(seed, ox + i, oy + j) / 4294967296;
        transform.position.set(i + 0.5 - half, (h + this.bottom) / 2, half - j - 0.5);
        transform.scale.set(1, h - this.bottom, 1);
        transform.updateMatrix();
        const index = j * regionSize + i;
        columns.setMatrixAt(index, transform.matrix);
        columns.setColorAt(index, terrainColor(h, slope, random));
        if (h > 1.75 && h < 10.5 && slope < 1.38 && random > 0.955 && i > 0 && j > 0 && i < regionSize - 1 && j < regionSize - 1) {
          trees.push({ x: transform.position.x, y: h, z: transform.position.z, size: 0.78 + 6 * (random - 0.955) });
        }
      }
    }
    this.ground.add(columns);

    const trunks = new InstancedMesh(new BoxGeometry(), new MeshLambertMaterial({ color: '#755641' }), trees.length);
    const leaves = new InstancedMesh(new BoxGeometry(), new MeshLambertMaterial({ color: '#61904e' }), trees.length * 2);
    trees.forEach(({ x, y, z, size }, i) => {
      transform.position.set(x, y + 0.75 * size, z);
      transform.scale.set(0.24, 1.5 * size, 0.24);
      transform.updateMatrix();
      trunks.setMatrixAt(i, transform.matrix);
      transform.position.y = y + 1.58 * size;
      transform.scale.set(1.35 * size, 0.71 * size, 1.35 * size);
      transform.updateMatrix();
      leaves.setMatrixAt(2 * i, transform.matrix);
      transform.position.y = y + 2.05 * size;
      transform.scale.set(0.82 * size, 0.45 * size, 0.82 * size);
      transform.updateMatrix();
      leaves.setMatrixAt(2 * i + 1, transform.matrix);
    });
    this.ground.add(trunks, leaves);
    return columns;
  }

  private buildSurface(heights: Float32Array) {
    const surface = new PlaneGeometry(regionSize, regionSize, subdivisions, subdivisions);
    surface.rotateX(-Math.PI / 2);
    const positions = surface.attributes.position;
    const colors = new Float32Array(positions.count * 3);
    for (let i = 0; i < positions.count; i++) {
      const x = this.origin[0] + positions.getX(i) + half;
      const y = this.origin[1] - positions.getZ(i) + half;
      const h = heights[i];
      const gradient = difference(this.height, x, y);
      positions.setY(i, h);
      terrainColor(h, gradient.norm, 0.55).toArray(colors, 3);
    }
    surface.setAttribute('color', new Float32BufferAttribute(colors, 3));
    surface.computeVertexNormals();

    const walls = [];
    for (let side = 0; side < 4; side++) {
      const edge = (t: number): Vector => {
        const a = -half + regionSize * t;
        const b = half - regionSize * t;
        const edges: Vector[] = [[a, -half], [half, a], [b, half], [-half, b]];
        return edges[side];
      };
      for (let i = 0; i < subdivisions; i++) {
        const [ax, az] = edge(i / subdivisions);
        const [bx, bz] = edge((i + 1) / subdivisions);
        const ah = this.height(this.origin[0] + ax + half, this.origin[1] - az + half);
        const bh = this.height(this.origin[0] + bx + half, this.origin[1] - bz + half);
        walls.push(ax, ah, az, bx, bh, bz, ax, this.bottom, az, bx, bh, bz, bx, this.bottom, bz, ax, this.bottom, az);
      }
    }
    const curtain = new BufferGeometry();
    curtain.setAttribute('position', new Float32BufferAttribute(walls, 3));
    curtain.computeVertexNormals();
    this.ground.add(new Mesh(curtain, new MeshLambertMaterial({ color: '#546854', side: DoubleSide })));
    const mesh = new Mesh(surface, new MeshLambertMaterial({ vertexColors: true }));
    this.ground.add(mesh);
    return mesh;
  }

  select([x, y]: Vector, angle: number) {
    const wx = x - this.origin[0];
    const wy = y - this.origin[1];
    const cellX = Math.max(0, Math.min(regionSize - 1, Math.floor(wx))) + 0.5;
    const cellY = Math.max(0, Math.min(regionSize - 1, Math.floor(wy))) + 0.5;
    const h = this.blocks ? quantize(this.height(this.origin[0] + cellX, this.origin[1] + cellY)) : this.height(x, y);
    this.pin.position.set(wx - half, Math.max(h, waterLevel), half - wy);
    this.arrow.setDirection(new Vector3(Math.cos(angle), 0, -Math.sin(angle)));
    this.render();
  }
}
