import assert from 'node:assert/strict';
import test from 'node:test';
import { fitIonizationTrend } from '../ionization-trend.js';
import { comparisonTargets, propertyComparisons, relativeDeviation } from '../property-comparison.js';

test('property deviation divides by the published value', () => {
  assert.equal(relativeDeviation(300, 240), 0.25);
  assert.equal(relativeDeviation(180, 240), -0.25);
  assert.equal(relativeDeviation(300, null), null);
  assert.equal(relativeDeviation(300, 0), null);
});

test('element 121 compares both published energies against the same known group analogues', () => {
  const element = comparisonTargets.find(el => el.z === 121);
  const [ionization, ...otherProperties] = propertyComparisons(element);
  assert.deepEqual(ionization.rows.map(el => el.symbol), ['Sc', 'Y', 'La', 'Ac']);
  assert.equal(ionization.prediction.toFixed(2), '5.30');
  assert.deepEqual(ionization.records.map(record => record.value), [3.07, 4.447]);
  assert.deepEqual(ionization.records.map(record => (record.deviation * 100).toFixed(1)), ['72.6', '19.2']);
  assert.ok(otherProperties.every(property => property.prediction > 0 && !property.records.length));
});

test('known superheavy elements compare against earlier periods and use published covalent radii', () => {
  assert.deepEqual(comparisonTargets.map(el => el.z), Array.from({ length: 19 }, (_, i) => 104 + i));
  const flerovium = comparisonTargets.find(el => el.z === 114);
  const [ionization, radius, electronegativity] = propertyComparisons(flerovium);
  assert.deepEqual(radius.rows.map(el => el.symbol), ['C', 'Si', 'Ge', 'Sn', 'Pb']);
  assert.equal(radius.prediction.toFixed(2), '142.38');
  assert.equal(radius.records[0].value, 143);
  assert.equal((radius.records[0].deviation * 100).toFixed(1), '-0.4');
  assert.equal(ionization.records[0].value, 8.65);
  assert.ok(electronegativity.prediction > 0);
  assert.equal(electronegativity.records.length, 0);
});

test('published values remain visible when there are too few comparable references', () => {
  const oganesson = comparisonTargets.find(el => el.z === 118);
  const affinity = propertyComparisons(oganesson)[3];
  assert.deepEqual(affinity.rows, []);
  assert.equal(affinity.prediction, null);
  assert.equal(affinity.records[0].value.toFixed(3), '0.056');
  assert.equal(affinity.records[0].deviation, null);

  const element122 = comparisonTargets.find(el => el.z === 122);
  const [ionization] = propertyComparisons(element122);
  assert.equal(ionization.prediction, null);
  assert.equal(ionization.records[0].value, 5.651);
  assert.equal(ionization.records[0].deviation, null);
});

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
