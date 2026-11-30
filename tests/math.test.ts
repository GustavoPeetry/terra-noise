import assert from 'node:assert/strict';
import test from 'node:test';
import { articleVectors, atLinearJoin, defaults, difference, directional, makeHeight, octaveSum,
  perlinCell, regionSize, sampleRegion, type Algorithm } from '../src/math.ts';

for (const algorithm of ['perlin', 'simplex'] as const satisfies readonly Algorithm[]) {
  test(`${algorithm}: semente de texto reproduz valores e outra semente muda o relevo`, () => {
    const settings = { ...defaults, algorithm, seed: 'Cálculo·UTFPR🌱' };
    const a = makeHeight(settings);
    const b = makeHeight({ ...settings });
    const c = makeHeight({ ...settings, seed: 'CALCULO3' });
    for (const [x, y] of [[5.75, 12.125], [-79.3, 32.8], [611.9, -320.7]]) {
      assert.equal(a(x, y), b(x, y));
      assert.notEqual(a(x, y), c(x, y));
    }
  });

  test(`${algorithm}: regiões adjacentes amostram a mesma borda em coordenadas globais`, () => {
    const left = makeHeight({ ...defaults, algorithm });
    const right = makeHeight({ ...defaults, algorithm });
    for (const chunk of [-2, -1, 0, 1]) {
      const low = chunk * regionSize;
      const high = (chunk + 1) * regionSize;
      const tile = sampleRegion(left, [low, low], 128);
      const east = sampleRegion(right, [high, low], 128);
      const north = sampleRegion(right, [low, high], 128);
      for (let i = 0; i <= 128; i++) {
        assert.equal(tile(128, i), east(0, i));
        assert.equal(tile(i, 128), north(i, 0));
        assert.ok(Math.abs(left(high - 1e-6, low + i / 2) - right(high + 1e-6, low + i / 2)) < 1e-4);
      }
    }
  });
}

test('cada camada dobra a frequência e reduz a amplitude à metade', () => {
  const visited: number[][] = [];
  const sample = (x: number, y: number) => {
    visited.push([x, y]);
    return x * y;
  };
  assert.equal(octaveSum(sample, 2, 3, 3), 6 + 24 / 2 + 96 / 4);
  assert.deepEqual(visited, [[2, 3], [4, 6], [8, 12]]);
  assert.equal(octaveSum(() => 1, 2, 3, 5), 2 * (1 - 2 ** -5));
});

test('gradiente de um plano e direções de subida, tangência e descida', () => {
  const g = difference((x, y) => 3 * x - 4 * y + 2, 1, 2);
  assert.equal(g.dx, 3);
  assert.equal(g.dy, -4);
  assert.equal(g.norm, 5);
  for (const [offset, expected] of [[0, 5], [Math.PI / 2, 0], [Math.PI, -5]]) {
    assert.ok(Math.abs(directional(g.dx, g.dy, g.angle + offset) - expected) < 1e-12);
  }
});

test('célula do artigo: quatro produtos escalares e altura 0,25', () => {
  const cell = perlinCell(0.5, 0.5, articleVectors, 'quintic');
  assert.deepEqual(cell.displacements, [[0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]]);
  assert.deepEqual(cell.products, [0.5, 0.5, -0.5, 0.5]);
  assert.deepEqual(cell.rows, [0.5, 0]);
  assert.equal(cell.height, 0.25);
});

test('a suavização afeta apenas Perlin e a detecção considera junções de oitavas secundárias', () => {
  const perlinSettings = { ...defaults, fade: 'linear' as const };
  const smooth = makeHeight(defaults);
  assert.notEqual(makeHeight(perlinSettings)(6, 4), smooth(6, 4));
  assert.equal(atLinearJoin(perlinSettings, 7, 4), true);
  assert.equal(atLinearJoin(perlinSettings, 8, 4), false);
  assert.equal(atLinearJoin(defaults, 7, 4), false);
  const simplexSettings = { ...perlinSettings, algorithm: 'simplex' as const };
  assert.equal(atLinearJoin(simplexSettings, 7, 4), false);
  assert.equal(makeHeight(simplexSettings)(6, 4), makeHeight({ ...simplexSettings, fade: 'quintic' })(6, 4));
});
