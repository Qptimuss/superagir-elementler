import assert from 'node:assert/strict';
import test from 'node:test';
import { elements } from '../elements.js';
import { angularComponents, nucleusGeometry, orbitalGeometry, subshells } from '../atom-geometry.js';
import { isotopeMass } from '../atom-isotopes.js';
import { nucleusStart, orbitalZoom, startZoom } from '../atom-scene.js';
import { carbonCameraDistance } from '../carbon-scene.js';
import { fissionLayout } from '../fission-scene.js';

test('subshells preserve neutral electron counts and use the sourced f and g occupancies', () => {
  for (const { name, z, config } of elements) {
    const levels = subshells(config);
    assert.equal(levels.reduce((total, level) => total + level.electrons, 0), z, name);
    assert.ok(levels.every(level => angularComponents(level).length > 0), name);
  }
  assert.equal(subshells(elements[59].config).find(({ key }) => key === '4f').electrons, 4);
  assert.equal(subshells(elements[125].config).find(({ key }) => key === '5g').electrons, 2);
  assert.ok(!subshells(elements[120].config).some(({ key }) => key === '5g'));
});

test('real harmonic surfaces and compact points stay inside the orbital frame', () => {
  for (let degree = 0; degree <= 4; degree++) {
    for (let order = -degree; order <= degree; order++) {
      const { surface, points } = orbitalGeometry(degree, order, 18, 300);
      assert.ok(surface.every(Number.isFinite));
      for (let i = 0; i < points.length; i += 3) {
        assert.ok(Math.hypot(...points.subarray(i, i + 3)) <= 0.986);
      }
    }
  }
  assert.equal(orbitalZoom(startZoom), 1);
  assert.ok(orbitalZoom(nucleusStart) * 0.78 < 1);
});

test('nucleus preserves proton and neutron mesh counts within the same frame', () => {
  const unitSphere = orbitalGeometry(0, 0, 10, 0).surface;
  assert.equal(isotopeMass.length, 118);
  assert.equal(isotopeMass[20], 45);
  for (const protons of [1, 6, 11, 21, 60, 118, 126]) {
    const neutrons = (isotopeMass[protons - 1] ?? protons) - protons;
    const geometry = nucleusGeometry(protons, neutrons, unitSphere);
    assert.equal(geometry.proton.length, protons * unitSphere.length);
    assert.equal(geometry.neutron.length, neutrons * unitSphere.length);
    for (const mesh of Object.values(geometry)) {
      for (let i = 0; i < mesh.length; i += 6) {
        assert.ok(Math.hypot(...mesh.subarray(i, i + 3)) <= 1.00001);
      }
    }
  }
});

test('Carbon zoom continuously approaches the same centre through the nucleus scale', () => {
  let distance = carbonCameraDistance(0);
  for (let zoom = 0.25; zoom <= 100; zoom += 0.25) {
    const next = carbonCameraDistance(zoom);
    assert.ok(next > 0.068 && next < distance);
    assert.ok(next / distance > 0.97);
    distance = next;
  }
  assert.ok(carbonCameraDistance(nucleusStart) > 2 * carbonCameraDistance(87));
});

test('the fission model divides the nucleus without losing protons or neutrons', () => {
  for (const protons of [90, 118, 125, 126]) {
    const { particles, radius } = fissionLayout(protons, 176);
    assert.equal(particles.filter(particle => particle.kind === 'proton').length, protons);
    assert.equal(particles.filter(particle => particle.kind === 'neutron').length, 176);
    assert.equal(particles.filter(particle => particle.direction === -1).length, Math.floor(particles.length / 2));
    assert.ok(particles.every(particle => Math.hypot(...particle.target) + radius < 1));
  }
});
