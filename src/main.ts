import './style.css';
import { layout } from './ui';
import { mountHelp } from './help';
import { Topography } from './topography';
import { TerrainView } from './terrain-view';
import { articleVectors, atLinearJoin, defaults, difference, directional, makeHeight,
  perlinCell, regionSize, type Algorithm, type Fade, type Vector } from './math';
import { mountArticle } from './unit-cell';

document.querySelector('#app')!.innerHTML = layout;
mountHelp();
const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const buttons = (selector: string) => [...document.querySelectorAll<HTMLButtonElement>(selector)];
const seedInput = element<HTMLInputElement>('seed');
const fadeSelect = element<HTMLSelectElement>('fade');
const mapCanvas = element<HTMLCanvasElement>('topography');
const map = new Topography(mapCanvas);
const angleInput = element<HTMLInputElement>('angle');
const gradients = element<HTMLInputElement>('gradients');
const grid = element<HTMLInputElement>('grid');
const format = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = (value: number) => format.format(Math.abs(value) < 0.005 ? 0 : value);
const settings = { ...defaults };
let region: Vector = [0, 0];
let origin: Vector = [0, 0];
let point: Vector = [42.5, 34.5];
let angle = 0;
let blocks = true;
let height = makeHeight(settings);
let gradient = difference(height, ...point);
let view: TerrainView | undefined;

function unavailable() {
  element('webgl-fallback').hidden = false;
  element('world').classList.add('no-webgl');
  element<HTMLButtonElement>('reset-view').disabled = true;
  buttons('[data-view]').forEach(button => button.disabled = true);
  view = undefined;
}
try {
  view = new TerrainView(element('world'), selectPoint, unavailable);
} catch {
  unavailable();
}

function selectPoint([x, y]: Vector) {
  const limit = (value: number, min: number) => Math.min(min + regionSize, Math.max(min, value));
  point = [limit(x, origin[0]), limit(y, origin[1])];
  inspect();
}

function drawMap() {
  map.draw(point, gradients.checked, grid.checked && settings.algorithm === 'perlin' ? settings.horizontal : 0, angle);
}

function showDirection() {
  const deg = angle * 180 / Math.PI;
  angleInput.value = String(deg);
  element('angle-value').textContent = `${Number(deg.toFixed(1)).toLocaleString('pt-BR')}°`;
  element('needle').style.transform = `rotate(${-deg}deg)`;
  element('direction-result').textContent = fmt(directional(gradient.dx, gradient.dy, angle));
  drawMap();
  view?.select(point, angle);
}

function inspect() {
  gradient = difference(height, ...point);
  element('coordinates').textContent = `(${fmt(point[0])} | ${fmt(point[1])})`;
  element('height').textContent = `${fmt(height(...point))} u`;
  element('dx').textContent = fmt(gradient.dx);
  element('dy').textContent = fmt(gradient.dy);
  element('norm').textContent = fmt(gradient.norm);
  element('join-note').hidden = !atLinearJoin(settings, ...point);
  const flat = gradient.norm < 1e-6;
  element('flat-note').hidden = !flat;
  buttons('[data-direction]').forEach(button => button.disabled = flat);
  showDirection();
}

function refresh() {
  height = makeHeight(settings);
  map.update(height, origin);
  view?.update(height, origin, blocks, settings.seed);
  inspect();
}

let pending = 0;
function queueRefresh() {
  if (pending) cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    pending = 0;
    refresh();
  });
}

function activate(buttonsToUpdate: HTMLButtonElement[], value: string, attr: string) {
  buttonsToUpdate.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[attr] === value)));
}

element<HTMLFormElement>('seed-form').addEventListener('submit', event => {
  event.preventDefault();
  settings.seed = seedInput.value;
  queueRefresh();
});
buttons('[data-seed]').forEach(button => button.addEventListener('click', () => {
  seedInput.value = button.dataset.seed!;
  settings.seed = seedInput.value;
  queueRefresh();
}));

const algorithmButtons = buttons('[data-algorithm]');
algorithmButtons.forEach(button => button.addEventListener('click', () => {
  settings.algorithm = button.dataset.algorithm as Algorithm;
  activate(algorithmButtons, settings.algorithm, 'algorithm');
  fadeSelect.disabled = grid.disabled = settings.algorithm === 'simplex';
  queueRefresh();
}));
fadeSelect.addEventListener('change', () => {
  settings.fade = fadeSelect.value as Fade;
  queueRefresh();
});

const layerLabels = ['1', '½', '¼', '⅛', '¹⁄₁₆'];
const presets = buttons('[data-layers]');
for (const key of ['layers', 'horizontal', 'vertical'] as const) {
  const input = element<HTMLInputElement>(key);
  const update = () => {
    settings[key] = input.valueAsNumber;
    element(`${key}-value`).textContent = input.value;
    if (key === 'layers') {
      element('weights').textContent = layerLabels.slice(0, settings.layers).join(' + ');
      activate(presets, input.value, 'layers');
    }
  };
  update();
  input.addEventListener('input', () => {
    update();
    queueRefresh();
  });
}
presets.forEach(button => button.addEventListener('click', () => {
  const input = element<HTMLInputElement>('layers');
  input.value = button.dataset.layers!;
  input.dispatchEvent(new Event('input'));
}));

function moveRegion(x: number, y: number) {
  if (Math.abs(x) > 9999 || Math.abs(y) > 9999) return;
  point = [point[0] + (x - region[0]) * regionSize, point[1] + (y - region[1]) * regionSize];
  region = [x, y];
  origin = [x * regionSize, y * regionSize];
  element('region-value').textContent = `[${region.join(', ')}]`;
  element('world-region').textContent = `REGIÃO (${region.join(', ')})`;
  element('map-axis').textContent = `(${origin[0]}, ${origin[1]})`;
  queueRefresh();
}
buttons('[data-region]').forEach(button => button.addEventListener('click', () => {
  const [dx, dy] = button.dataset.region!.split(',').map(Number);
  moveRegion(region[0] + dx, region[1] + dy);
}));
element('region-home').addEventListener('click', () => moveRegion(0, 0));

const viewButtons = buttons('[data-view]');
viewButtons.forEach(button => button.addEventListener('click', () => {
  blocks = button.dataset.view === 'blocks';
  activate(viewButtons, button.dataset.view!, 'view');
  view?.update(height, origin, blocks, settings.seed);
  view?.select(point, angle);
}));
element('reset-view').addEventListener('click', () => view?.reset());

mapCanvas.addEventListener('click', event => {
  const rect = mapCanvas.getBoundingClientRect();
  selectPoint(map.pointAt((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height));
});
mapCanvas.addEventListener('keydown', event => {
  const moves: Record<string, Vector> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  selectPoint([point[0] + move[0], point[1] + move[1]]);
});
new ResizeObserver(drawMap).observe(mapCanvas);
gradients.addEventListener('change', drawMap);
grid.addEventListener('change', drawMap);
angleInput.addEventListener('input', () => {
  angle = angleInput.valueAsNumber * Math.PI / 180;
  showDirection();
});
buttons('[data-direction]').forEach(button => button.addEventListener('click', () => {
  angle = (gradient.angle + Number(button.dataset.direction) * Math.PI / 180 + 2 * Math.PI) % (2 * Math.PI);
  showDirection();
}));

const guide = element('guide');
const steps = [
  { group: 'seed-group', text: 'Troque UTFPR por CALCULO3. Volte a UTFPR e veja o relevo original reaparecer.' },
  { group: 'layers-group', text: 'Compare 1 e 3 camadas. Observe os detalhes que os pesos ½ e ¼ acrescentam.' },
  { group: 'direction-group', text: 'Selecione uma encosta no mapa. Compare Subida, Tangente e Descida e observe ∇H · u.' },
  { group: 'algorithm-group', text: 'Alterne entre Perlin e Simplex e compare as formas com a mesma semente e as mesmas escalas.' },
];
const stepButtons = buttons('[data-step]');
const guideNext = element('guide-next');
const presentation = element('presentation');
let step = 0;
function showStep(index: number) {
  step = index;
  steps.forEach(({ group }, i) => element(group).classList.toggle('spotlight', i === step && guide.hidden === false));
  activate(stepButtons, String(step), 'step');
  element('guide-help').textContent = steps[step].text;
  guideNext.textContent = step === steps.length - 1 ? 'Concluir ✓' : 'Próxima etapa →';
}
function toggleGuide(active: boolean) {
  guide.hidden = !active;
  presentation.setAttribute('aria-expanded', String(active));
  showStep(active ? 0 : step);
  if (!active) presentation.focus();
}
presentation.addEventListener('click', () => toggleGuide(Boolean(guide.hidden)));
guideNext.addEventListener('click', () => step === steps.length - 1 ? toggleGuide(false) : showStep(step + 1));
stepButtons.forEach(button => button.addEventListener('click', () => showStep(Number(button.dataset.step))));

const article = element('article');
const articleToggle = element<HTMLButtonElement>('article-toggle');
const articleBody = element('article-body');
function toggleArticle(open: boolean) {
  articleBody.hidden = !open;
  articleToggle.setAttribute('aria-expanded', String(open));
}
articleToggle.addEventListener('click', () => toggleArticle(Boolean(articleBody.hidden)));
element('article-link').addEventListener('click', () => {
  toggleArticle(true);
  articleToggle.focus({ preventScroll: true });
  article.scrollIntoView({ block: 'start' });
});
mountArticle(element, articleVectors, perlinCell);

moveRegion(0, 0);
