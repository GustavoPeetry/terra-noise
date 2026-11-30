import { type Vector, perlinCell } from './math';

export function mountArticle(
  element: <T extends HTMLElement = HTMLElement>(id: string) => T,
  vectors: readonly Vector[],
  calculate: typeof perlinCell,
) {
  const canvas = element<HTMLCanvasElement>('cell');
  const ctx = canvas.getContext('2d')!;
  const corners: Vector[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const precision = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const value = (n: number) => precision.format(Math.abs(n) < 0.0005 ? 0 : n).replace('-', '−');
  const pair = (p: Vector) => `(${p.map(value).join(' ; ')})`;
  const cellSize = 214;
  const pos = ([x, y]: Vector): Vector => [63 + x * cellSize, 277 - y * cellSize];
  let point: Vector = [0.5, 0.5];

  function line(from: Vector, to: Vector) {
    ctx.beginPath();
    ctx.moveTo(...from);
    ctx.lineTo(...to);
    ctx.stroke();
  }

  function draw() {
    const result = calculate(...point, vectors, 'quintic');
    element('cell-point').textContent = pair(point);
    element('cell-rows').innerHTML = corners.map((corner, i) =>
      `<tr><th scope="row">${pair(corner)}</th><td>${pair(vectors[i])}</td><td>${pair(result.displacements[i])}</td><td>${value(result.products[i])}</td></tr>`).join('');
    element('cell-interpolation').textContent =
      `Pesos da quíntica: u = ${value(result.u)}, v = ${value(result.v)}. Interpolação em x: ${value(result.rows[0])} e ${value(result.rows[1])}.`;
    element('cell-height').textContent = value(result.height);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#1c322c';
    ctx.fillRect(63, 63, cellSize, cellSize);
    ctx.strokeStyle = '#4b6e5d';
    ctx.lineWidth = 2;
    ctx.strokeRect(63, 63, cellSize, cellSize);
    ctx.lineWidth = 1;
    for (let t = 0.25; t < 1; t += 0.25) {
      line(pos([t, 0]), pos([t, 1]));
      line(pos([0, t]), pos([1, t]));
    }
    ctx.fillStyle = '#bbcbbd';
    ctx.font = '14px system-ui';
    ctx.fillText('y', 51, 40);
    ctx.fillText('x', 300, 282);
    ctx.fillText('0', 48, 297);
    ctx.fillText('1', 273, 297);
    ctx.fillText('1', 44, 69);

    for (const [i, corner] of corners.entries()) {
      const p = pos(corner);
      ctx.strokeStyle = '#d5c37b';
      ctx.setLineDash([5, 5]);
      line(p, pos(point));
      ctx.setLineDash([]);
      const [dx, dy] = vectors[i];
      ctx.save();
      ctx.translate(...p);
      ctx.rotate(Math.atan2(-dy, dx));
      ctx.strokeStyle = '#aee599';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      line([0, 0], [46, 0]);
      line([46, 0], [36, -6]);
      line([46, 0], [36, 6]);
      ctx.restore();
    }
    ctx.fillStyle = '#ffeaa1';
    ctx.beginPath();
    ctx.arc(...pos(point), 6, 0, 2 * Math.PI);
    ctx.fill();
  }

  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  function move(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    point = [clamp(((event.clientX - rect.left) * canvas.width / rect.width - 63) / cellSize),
      clamp((277 - (event.clientY - rect.top) * canvas.height / rect.height) / cellSize)];
    draw();
  }
  canvas.addEventListener('pointerdown', event => {
    canvas.setPointerCapture(event.pointerId);
    move(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (canvas.hasPointerCapture(event.pointerId)) move(event);
  });
  canvas.addEventListener('keydown', event => {
    const moves: Record<string, Vector> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (!moves[event.key]) return;
    event.preventDefault();
    const [dx, dy] = moves[event.key];
    point = [clamp(point[0] + dx * 0.025), clamp(point[1] + dy * 0.025)];
    draw();
  });
  element('center-cell').addEventListener('click', () => {
    point = [0.5, 0.5];
    draw();
  });
  draw();
}
