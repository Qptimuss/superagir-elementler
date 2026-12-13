import assert from 'node:assert/strict';
import test from 'node:test';
import { fitIonizationTrend } from '../ionization-trend.js';

test('period 8 predictions use only experimental reference elements in the selected group', () => {
  const examples = [
    { group: 1, symbols: ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'], expected: [4.053400, 3.175533, 4.931267] },
    { group: 2, symbols: ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'], expected: [5.269688, 4.112073, 6.427304] },
  ];

  for (const { group, symbols, expected } of examples) {
    const fit = fitIonizationTrend(group);
    assert.deepEqual(fit.rows.map(row => row.symbol), symbols);
    assert.ok(fit.rows.every(row => row.kind === 'experiment' && row.z <= 118));
    const { prediction, lower, upper } = fit.at(8);
    assert.deepEqual([prediction, lower, upper].map(value => Number(value.toFixed(6))), expected);
  }
  assert.equal(fitIonizationTrend(null), null);
});

test('period 7 predictions use earlier periods and retain wide model intervals', () => {
  const flerovium = fitIonizationTrend(14, 7);
  assert.deepEqual(flerovium.rows.map(row => row.symbol), ['C', 'Si', 'Ge', 'Sn', 'Pb']);
  assert.ok(flerovium.rows.every(row => row.period < 7));
  assert.equal(flerovium.at(7).prediction.toFixed(2), '7.04');

  const copernicium = fitIonizationTrend(12, 7);
  assert.deepEqual(copernicium.rows.map(row => row.symbol), ['Zn', 'Cd', 'Hg']);
  const { prediction, lower, upper } = copernicium.at(7);
  assert.equal(prediction.toFixed(2), '10.16');
  assert.ok(lower < 0 && upper > 25);
});
