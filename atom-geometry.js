export const families = 'spdfg';

export const orbitalColors = {
  s: '#8264e9',
  p: '#199f9e',
  d: '#d3577c',
  f: '#a7651d',
  g: '#3a68d8',
};
export const nucleusColors = { proton: '#e64e6c', neutron: '#378bd3' };

const digits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const cores = {
  He: '1s²', Ne: '[He]2s²2p⁶', Ar: '[Ne]3s²3p⁶', Kr: '[Ar]3d¹⁰4s²4p⁶',
  Cd: '[Kr]4d¹⁰5s²', Xe: '[Cd]5p⁶', Hg: '[Xe]4f¹⁴5d¹⁰6s²', Rn: '[Hg]6p⁶',
  No: '[Rn]5f¹⁴7s²', Og: '[No]6d¹⁰7p⁶',
};

export function subshells(config) {
  function expand(value) {
    return value.replace(/\[([A-Za-z]+)\]/g, (_, core) => expand(cores[core] ?? ''));
  }
  const levels = new Map();
  for (const [, n, family, count] of expand(config ?? '').matchAll(/(\d+)([spdfg])(?:[₀-₉]+\/[₀-₉]+)?([⁰¹²³⁴⁵⁶⁷⁸⁹]*)/gu)) {
    const electrons = count ? Number(Array.from(count, digit => digits.indexOf(digit)).join('')) : 1;
    const key = n + family;
    levels.set(key, (levels.get(key) ?? 0) + electrons);
  }
  return Array.from(levels, ([key, electrons]) => ({ key, electrons, n: parseInt(key, 10), family: key.at(-1) }))
    .filter(level => level.electrons > 0)
    .sort((a, b) => (a.n - b.n) || families.indexOf(a.family) - families.indexOf(b.family));
}

const directions = [[0], [1, -1, 0], [-2, 1, 0, -1, 2], [3, -2, 0, 2, -3, 1, -1], [4, -2, 0, 3, -4, 2, -3, 1, -1]];

export function angularComponents(level) {
  const degree = families.indexOf(level.family);
  const filled = level.electrons === 2 * (2 * degree + 1);
  return filled || !degree ? [[0, 0]] : directions[degree].slice(0, level.electrons).map(order => [degree, order]);
}

export function orbitalRadius(n, outer) {
  return n === outer ? 1 : 0.14 + 0.86 * ((n - 0.72) / (outer - 0.72)) ** 1.65;
}

// Real spherical harmonics without the normalization constant, which cancels when fitting each shape.
function harmonic(degree, order, z, phi) {
  const m = Math.abs(order);
  let low = 1;
  for (let i = 1; i <= m; i++) low *= -(2 * i - 1) * Math.sqrt(Math.max(0, 1 - z * z));
  let next = (2 * m + 1) * z * low;
  for (let l = m + 2; l <= degree + 1; l++) {
    [low, next] = [next, ((2 * l - 1) * z * next - (l + m - 1) * low) / (l - m)];
  }
  return low * (order < 0 ? Math.sin(m * phi) : Math.cos(m * phi));
}

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const tau = 2 * Math.PI;
const fromAngles = (z, phi, radius) => {
  const plane = Math.sqrt(Math.max(0, 1 - z * z)) * radius;
  return [plane * Math.cos(phi), plane * Math.sin(phi), z * radius];
};

export function orbitalGeometry(degree, order, rings = degree >= 3 ? 42 : 34, pointCount = 6600) {
  let max = 0;
  for (let i = 0; i <= 384; i++) max = Math.max(max, Math.abs(harmonic(degree, order, 2 * i / 384 - 1, order < 0 ? Math.PI / (-2 * order) : 0)));
  const amplitude = (z, phi) => Math.min(1, Math.abs(harmonic(degree, order, z, phi)) / max);
  const lobeProfile = degree === 1 ? 1.28 : 0.80;
  const position = (theta, phi) => {
    const z = Math.cos(theta);
    return fromAngles(z, phi, amplitude(z, phi) ** lobeProfile);
  };
  const segments = 2 * rings;
  const stride = segments + 1;
  const vertices = [];
  for (let i = 0; i <= rings; i++) {
    const theta = Math.PI * i / rings;
    for (let j = 0; j <= segments; j++) {
      const phi = tau * j / segments;
      const p = position(theta, phi);
      const t = Math.max(0.001, Math.min(Math.PI - 0.001, theta));
      const a = position(t + 0.0005, phi);
      const b = position(t - 0.0005, phi);
      const c = position(t, phi + 0.0005);
      const d = position(t, phi - 0.0005);
      const [x, y, z] = a.map((v, k) => v - b[k]);
      const [u, v, w] = c.map((value, k) => value - d[k]);
      const normal = [y * w - z * v, z * u - x * w, x * v - y * u];
      const length = Math.hypot(...normal);
      vertices.push([...p, ...(length > 1e-12 ? normal.map(value => value / length) : fromAngles(Math.cos(t), phi, 1))]);
    }
  }
  const surface = new Float32Array(rings * segments * 36);
  let offset = 0;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * stride + j;
      const b = a + stride;
      for (const index of [a, b, b + 1, a, b + 1, a + 1]) {
        surface.set(vertices[index], offset);
        offset += 6;
      }
    }
  }

  const points = new Float32Array(pointCount * 3);
  const random = randomSequence(degree * 233 + order * 47 + 227);
  for (let i = 0; i < points.length;) {
    const z = 2 * random() - 1;
    const phi = tau * random();
    const strength = amplitude(z, phi);
    if (random() > strength ** 1.5) continue;
    const radius = strength ** lobeProfile * (0.985 * random() ** 0.36);
    points.set(fromAngles(z, phi, radius), i);
    i += 3;
  }
  return { surface, points };
}

export function nucleusParticles(protons, neutrons) {
  const total = protons + neutrons;
  const limit = Math.ceil(Math.cbrt(total)) + 1;
  const cells = [];
  for (let x = -limit; x <= limit; x++) {
    for (let y = -limit; y <= limit; y++) {
      for (let z = -limit; z <= limit; z++) {
        if ((x + y + z) % 2 === 0) cells.push({ point: [x, y, z], distance: x*x + y*y + z*z });
      }
    }
  }
  const cluster = cells.sort((a, b) => a.distance - b.distance).slice(0, total);
  const center = [0, 1, 2].map(axis => cluster.reduce((sum, cell) => sum + cell.point[axis], 0) / total);
  const particleRadius = 0.84;
  const extent = Math.max(...cluster.map(({ point }) => Math.hypot(...point.map((value, axis) => value - center[axis])))) + particleRadius;
  const species = Array.from({ length: total }, (_, index) => index < protons ? 'proton' : 'neutron');
  const random = randomSequence(total);
  for (let i = species.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [species[i], species[j]] = [species[j], species[i]];
  }
  return {
    radius: particleRadius / extent,
    particles: cluster.map(({ point }, index) => ({
      center: point.map((value, axis) => (value - center[axis]) / extent),
      kind: species[index],
    })),
  };
}

export function nucleusGeometry(protons, neutrons, unitSphere) {
  const { particles, radius } = nucleusParticles(protons, neutrons);
  const mesh = { proton: new Float32Array(protons * unitSphere.length), neutron: new Float32Array(neutrons * unitSphere.length) };
  const cursor = { proton: 0, neutron: 0 };
  for (const { center, kind } of particles) {
    const start = cursor[kind];
    for (let i = 0; i < unitSphere.length; i += 6) {
      for (let axis = 0; axis < 3; axis++) {
        mesh[kind][start + i + axis] = center[axis] + radius * unitSphere[i + axis];
        mesh[kind][start + i + axis + 3] = unitSphere[i + axis + 3];
      }
    }
    cursor[kind] += unitSphere.length;
  }
  return mesh;
}
