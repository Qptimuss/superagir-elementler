import {
  BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, GridHelper, Group,
  HemisphereLight, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial, PerspectiveCamera, Points,
  Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from './vendor/three/build/three.module.min.js';
import { orbitalGeometry, orbitalRadius } from './atom-geometry.js';

export const carbonColors = {
  s: '#8167dc',
  px: '#b9518d',
  py: '#21998c',
};

export const carbonNucleusColors = { proton: '#ed4b65', neutron: '#26a9ce' };

const pointsVertex = `
  uniform float sprite;
  uniform float pixelRatio;
  uniform float phase;
  uniform float vibration;
  varying float volumeLight;

  void main() {
    float offset = dot(position, vec3(71.7, 93.1, 127.3));
    vec3 jitter = sin(phase * vec3(1.0, 1.31, 0.87) + offset * vec3(1.0, 1.8, 2.6));
    vec3 point = position + jitter * vibration;
    vec4 viewPoint = modelViewMatrix * vec4(point, 1.0);
    vec3 localView = mat3(modelViewMatrix) * point;
    volumeLight = clamp(localView.z * 1.2 + localView.y * 0.38 - localView.x * 0.26, -1.0, 1.0);
    gl_Position = projectionMatrix * viewPoint;
    gl_PointSize = clamp(sprite * pixelRatio * 4.4 / max(0.21, -viewPoint.z), 1.0, 6.0 * pixelRatio);
  }
`;

const pointsFragment = `
  uniform vec3 tint;
  uniform float opacity;
  varying float volumeLight;

  void main() {
    vec2 disc = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(disc, disc);
    if (r2 > 1.0) discard;
    float footprint = exp(-2.55 * r2) * (1.0 - smoothstep(0.72, 1.0, r2));
    vec3 shade = mix(tint * 0.80, mix(tint, vec3(1.0), 0.22), volumeLight * 0.5 + 0.5);
    gl_FragColor = vec4(shade, footprint * opacity);
    #include <colorspace_fragment>
  }
`;

const surfaceVertex = `
  varying vec3 litNormal;
  varying vec3 viewDirection;

  void main() {
    vec4 viewPoint = modelViewMatrix * vec4(position, 1.0);
    litNormal = normalize(normalMatrix * normal);
    viewDirection = -viewPoint.xyz;
    gl_Position = projectionMatrix * viewPoint;
  }
`;

const surfaceFragment = `
  uniform vec3 tint;
  uniform float opacity;
  varying vec3 litNormal;
  varying vec3 viewDirection;

  void main() {
    vec3 n = normalize(litNormal);
    vec3 eye = normalize(viewDirection);
    vec3 lamp = normalize(vec3(-0.52, 0.72, 0.66));
    float diffuse = max(0.0, dot(n, lamp));
    float highlight = pow(max(0.0, dot(n, normalize(lamp + eye))), 19.0);
    float rim = pow(1.0 - max(0.0, dot(eye, n)), 1.9);
    vec3 shade = mix(tint * 0.52, mix(tint, vec3(1.0), 0.42), 0.20 + 0.62 * diffuse);
    shade = mix(shade, vec3(1.0), 0.38 * highlight);
    gl_FragColor = vec4(shade, opacity * (0.94 + 0.12 * rim));
    #include <colorspace_fragment>
  }
`;

const tau = Math.PI * 2;
const tip = 0.11;
const length = 1.03;
const lobeOrigin = 0.66;
const zoomStops = [[0, 8.8], [40, 4.4], [56, 3.34], [70, 0.95], [85, 0.34], [100, 0.235]];

function smooth(start, end, value) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function carbonCameraDistance(zoom) {
  const index = zoomStops.findIndex(([stop]) => zoom <= stop);
  if (index <= 0) return zoomStops[index === 0 ? 0 : zoomStops.length - 1][1];
  const [a, far] = zoomStops[index - 1];
  const [b, near] = zoomStops[index];
  return far * (near / far) ** ((zoom - a) / (b - a));
}

function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function lobeRadius(t) {
  return 0.425 * Math.sin(Math.PI * t) ** 0.62 * (0.57 + 0.78 * t);
}

function cloudGeometry(count, seed, sphereRadius) {
  const points = new Float32Array(3 * count);
  const random = generator(seed);
  for (let i = 0; i < points.length;) {
    const t = random();
    const angle = tau * random();
    if (sphereRadius) {
      const radius = sphereRadius * Math.cbrt(random());
      const z = 2 * t - 1;
      const radial = radius * Math.sqrt(1 - z * z);
      points.set([Math.cos(angle) * radial, Math.sin(angle) * radial, z * radius], i);
    } else {
      const width = lobeRadius(t);
      if (random() * 0.45 ** 2 > width * width) continue;
      const radial = width * Math.sqrt(random());
      points.set([Math.cos(angle) * radial, tip + length * t - lobeOrigin, Math.sin(angle) * radial], i);
    }
    i += 3;
  }
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3));
}

function orbital(scene, key, color, axis, geometry, particleGeometry) {
  const group = new Group();
  if (axis) {
    group.position.copy(axis).multiplyScalar(lobeOrigin);
    group.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), axis);
  }
  const points = new Points(particleGeometry, new ShaderMaterial({
    uniforms: {
      tint: { value: new Color(color) }, opacity: { value: 1 }, sprite: { value: 2.5 },
      pixelRatio: { value: 1 }, phase: { value: 0 }, vibration: { value: 0 },
    },
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  }));
  const surface = new Mesh(geometry, new ShaderMaterial({
    uniforms: { tint: { value: new Color(color) }, opacity: { value: 1 } },
    vertexShader: surfaceVertex,
    fragmentShader: surfaceFragment,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  }));
  group.add(surface, points);
  scene.add(group);
  return { key, color, group, points, surface, viewDepth: 0 };
}

function carbonOrbitals(atom, isolated) {
  const profile = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    return new Vector2(lobeRadius(t), tip + t * length - lobeOrigin);
  });
  const pGeometry = new LatheGeometry(profile, 52);
  pGeometry.computeVertexNormals();
  const axes = [[1, 0, 0, 'px'], [-1, 0, 0, 'px'], [0, 1, 0, 'py'], [0, -1, 0, 'py']];
  return [
    ...(!isolated ? [orbital(atom, '2s', carbonColors.s, null, new SphereGeometry(0.237, 44, 30), cloudGeometry(8900, 23, 0.237))] : []),
    orbital(atom, '1s', carbonColors.s, null, new SphereGeometry(0.136, 36, 24), cloudGeometry(4300, 29, 0.136)),
    ...axes.slice(0, isolated ? 2 : 4).map(([x, y, z, color], index) =>
      orbital(atom, '2p', carbonColors[color], new Vector3(x, y, z), pGeometry, cloudGeometry(15000, 123 + 71 * index))),
  ];
}

function disposeOrbitals(orbitals) {
  const geometries = new Set(orbitals.flatMap(item => [item.points.geometry, item.surface.geometry]));
  for (const geometry of geometries) geometry.dispose();
  for (const item of orbitals) {
    item.points.material.dispose();
    item.surface.material.dispose();
  }
}

function shieldingOrbitals(atom) {
  const items = [];
  for (const [family, degree, first, last, color] of [['d', 2, 3, 6, '#da6b9a'], ['f', 3, 4, 5, '#e9a35f']]) {
    for (let order = -degree; order <= degree; order++) {
      const { surface, points } = orbitalGeometry(degree, order, 22, 6500);
      const positions = new Float32Array(surface.length / 2);
      const normals = new Float32Array(positions.length);
      for (let i = 0, j = 0; i < surface.length; i += 6, j += 3) {
        positions.set(surface.subarray(i, i + 3), j);
        normals.set(surface.subarray(i + 3, i + 6), j);
      }
      const shape = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(positions, 3))
        .setAttribute('normal', new Float32BufferAttribute(normals, 3));
      const cloud = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3));
      items.push(orbital(atom, family + ':' + order, color, null, shape, cloud));
    }
    for (let shell = first; shell <= last; shell++) {
      const radius = orbitalRadius(shell, last);
      const shade = new Color(color).lerp(new Color('#fcddf8'), (last - shell) * 0.17);
      const item = orbital(atom, shell + family, '#' + shade.getHexString(), null, new SphereGeometry(radius, 32, 22),
        cloudGeometry(2100, shell * 37, radius));
      items.push(item);
    }
  }
  items.push(orbital(atom, 'inner', '#72e3dd', null, new SphereGeometry(0.20, 26, 18), cloudGeometry(550, 61, 0.20)));
  return items;
}

function arrangeShielding(orbitals, { layer, shell, shape, progress, cloudScale }) {
  for (const item of orbitals) {
    const inner = item.key === 'inner';
    const combined = shell === 'all' || shape === 'filled';
    item.group.visible = inner || (combined
      ? item.key.length === 2 && item.key.endsWith(layer) && (shell === 'all' || item.key === shell)
      : item.key === layer + ':' + shape);
    const base = combined || inner ? 1 : orbitalRadius(Number(shell[0]), layer === 'd' ? 6 : 5);
    item.group.scale.setScalar(inner ? 1 - 0.43 * progress : base * cloudScale);
  }
}

function carbonNucleus(atom) {
  const group = new Group();
  const geometry = new SphereGeometry(0.0198, 30, 22);
  const materials = Object.values(carbonNucleusColors).map(color => new MeshPhysicalMaterial({
    color, roughness: 0.24, metalness: 0.04, clearcoat: 0.57, clearcoatRoughness: 0.25,
  }));
  const particles = [];
  const phi = (1 + Math.sqrt(5)) / 2;
  for (let axis = 0; axis < 3; axis++) {
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        const coordinates = [0, 0, 0];
        coordinates[(axis + 1) % 3] = a;
        coordinates[(axis + 2) % 3] = b * phi;
        const center = new Vector3(...coordinates).normalize().multiplyScalar(0.048);
        const mesh = new Mesh(geometry, materials[(a === b ? 1 : 0) ^ (axis % 2)]);
        mesh.position.copy(center);
        group.add(mesh);
        particles.push({ mesh, center });
      }
    }
  }
  atom.add(group);
  return { group, particles, geometry, materials };
}

function limitCarbonPitch(pitch) {
  return Math.max(-1.48, Math.min(1.17, pitch));
}

function orbitCamera(camera, yaw, pitch, distance) {
  const elevation = 0.155 + limitCarbonPitch(pitch);
  const horizontal = distance * Math.cos(elevation);
  camera.position.set(-horizontal * Math.sin(yaw), distance * Math.sin(elevation), horizontal * Math.cos(yaw));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
}

export function createContractionScene(canvas, softwareOnly = false, shielding = false) {
  if (!softwareOnly) {
    try {
      // A browser can expose WebGL2 even when Three.js cannot initialize it.
      if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
        return { canvas, ...createCarbonScene(canvas, { contraction: true, shielding }) };
      }
    } catch (error) {
      console.warn('Orbital sahnesi Canvas çizimine geçiyor.', error);
    }
  }

  // A canvas that acquired WebGL cannot subsequently acquire a 2D context.
  const replacement = canvas.cloneNode();
  const context = replacement.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  canvas.replaceWith(replacement);
  canvas = replacement;
  const camera = new PerspectiveCamera(38, 1, 0.003, 45);
  const atom = new Group();
  const orbitals = shielding ? shieldingOrbitals(atom) : carbonOrbitals(atom, true);
  const grid = new GridHelper(9, 20);
  const lines = grid.geometry.getAttribute('position').array;
  const point = new Vector3();
  const transform = new Matrix4();
  const viewProjection = new Matrix4();
  const contour = new Float64Array(64);

  function draw(state) {
    const { yaw, pitch, layer, mode, cloudScale, phase, vibration } = state;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return false;
    const dpr = Math.min(devicePixelRatio, 1.75);
    const pixelWidth = Math.round(width * dpr), pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);

    const isS = layer === '1s';
    const stageScale = isS ? 0.16 : 1;
    camera.aspect = width / height;
    camera.zoom = Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    orbitCamera(camera, yaw, pitch, isS ? 0.64 : 4.15);
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const screenX = () => (1 + point.x) * width / 2;
    const screenY = () => (1 - point.y) * height / 2;

    context.beginPath();
    for (let i = 0; i < lines.length; i += 6) {
      point.set(lines[i] * stageScale, -1.23 * stageScale, lines[i + 2] * stageScale).applyMatrix4(viewProjection);
      const x = screenX(), y = screenY(), visible = point.z < 1;
      point.set(lines[i + 3] * stageScale, -1.23 * stageScale, lines[i + 5] * stageScale).applyMatrix4(viewProjection);
      if (!visible || point.z >= 1) continue;
      context.moveTo(x, y);
      context.lineTo(screenX(), screenY());
    }
    context.strokeStyle = '#aea8d849';
    context.stroke();

    const nucleusRadius = Math.min(width, height) * 0.015;
    context.beginPath();
    context.arc(width / 2, height / 2, nucleusRadius, 0, tau);
    context.fillStyle = carbonNucleusColors.proton;
    context.fill();

    if (shielding) arrangeShielding(orbitals, state);
    else atom.scale.setScalar(cloudScale);
    atom.updateMatrixWorld(true);
    const visible = orbitals.filter(item => shielding ? item.group.visible : item.key === layer);
    for (const item of visible) {
      item.viewDepth = point.setFromMatrixPosition(item.group.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
    }
    visible.sort((a, b) => a.viewDepth - b.viewDepth);
    for (const item of visible) {
      transform.multiplyMatrices(viewProjection, item.group.matrixWorld);
      const inner = item.key === 'inner';
      const opacity = inner ? 0.30 : mode === 'surface' && state.shell !== 'all' ? 0.94 : 0.48;
      if (mode !== 'dots' || inner) {
        point.set(0, 0, 0).applyMatrix4(transform);
        const cx = screenX(), cy = screenY();
        const vertices = item.surface.geometry.getAttribute('position').array;
        if (shielding && item.key.includes(':')) {
          const gradient = context.createLinearGradient(0, cy - height * .29, 0, cy + height * .29);
          gradient.addColorStop(0, '#fff3ff');
          gradient.addColorStop(0.46, item.color);
          gradient.addColorStop(1, '#573048');
          context.fillStyle = gradient;
          context.globalAlpha = opacity;
          context.beginPath();
          for (let i = 0; i < vertices.length; i += 9) {
            point.fromArray(vertices, i).applyMatrix4(transform);
            const ax = screenX(), ay = screenY();
            point.fromArray(vertices, i + 3).applyMatrix4(transform);
            const bx = screenX(), by = screenY();
            point.fromArray(vertices, i + 6).applyMatrix4(transform);
            const cx = screenX(), cy = screenY();
            if (Math.abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) < 0.005) continue;
            if ((bx - ax) * (cy - ay) < (by - ay) * (cx - ax)) continue;
            context.moveTo(ax, ay);
            context.lineTo(bx, by);
            context.lineTo(cx, cy);
            context.closePath();
          }
          context.fill();
        } else {
          contour.fill(0);
          // Sample the outline of each projected Carbon mesh in angular bins.
          for (let i = 0; i < vertices.length; i += 3) {
            point.set(vertices[i], vertices[i + 1], vertices[i + 2]).applyMatrix4(transform);
            const dx = screenX() - cx, dy = screenY() - cy;
            const bin = Math.round(Math.atan2(dy, dx) / tau * contour.length + contour.length) % contour.length;
            contour[bin] = Math.max(contour[bin], dx * dx + dy * dy);
          }
          const radius = Math.sqrt(Math.max(...contour));
          const glow = context.createRadialGradient(cx - radius * 0.21, cy - radius * 0.38, 0, cx, cy, radius * 1.07);
          glow.addColorStop(0, '#fff3ff');
          glow.addColorStop(0.38, item.color);
          glow.addColorStop(1, '#352341');
          context.beginPath();
          contour.forEach((distance, i) => {
            const angle = i * tau / contour.length;
            const r = Math.sqrt(distance || (contour[(i + 1) % contour.length] + contour[(i + contour.length - 1) % contour.length]) / 2);
            context.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
          });
          context.closePath();
          context.globalAlpha = opacity;
          context.fillStyle = glow;
          context.fill();
        }
      }
      if (mode !== 'surface' && !inner) {
        const points = item.points.geometry.getAttribute('position').array;
        context.fillStyle = item.color;
        context.globalAlpha = mode === 'dots' ? 0.63 : 0.51;
        const amplitude = vibration * stageScale;
        for (let i = 0; i < points.length; i += 3) {
          const x = points[i], y = points[i + 1], z = points[i + 2];
          const offset = x * 71.7 + y * 93.1 + z * 127.3;
          point.set(
            x + Math.sin(phase + offset) * amplitude,
            y + Math.sin(phase * 1.31 + offset * 1.8) * amplitude,
            z + Math.sin(phase * 0.87 + offset * 2.6) * amplitude,
          ).applyMatrix4(transform);
          context.fillRect(screenX(), screenY(), 1.35, 1.35);
        }
      }
      context.globalAlpha = 1;
    }
    return false;
  }

  return {
    canvas,
    draw,
    limitPitch: limitCarbonPitch,
    destroy() {
      disposeOrbitals(orbitals);
      grid.geometry.dispose();
      grid.material.dispose();
    },
  };
}

export function createCarbonScene(canvas, { contraction = false, shielding = false } = {}) {
  const nucleusMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.003, 45);
  const atom = new Group();
  scene.add(atom);
  const orbitalGroup = new Group();
  atom.add(orbitalGroup);
  const orbitals = shielding ? shieldingOrbitals(orbitalGroup) : carbonOrbitals(orbitalGroup, contraction);
  const nucleus = carbonNucleus(atom);
  const floor = new GridHelper(9, 20, '#aba5d4', '#aea8d8');
  floor.position.y = -1.23;
  floor.material.transparent = true;
  floor.material.depthWrite = false;
  floor.renderOrder = -5;
  scene.add(floor, new HemisphereLight('#f5fcff', '#6d578f', 1.94));
  const key = new DirectionalLight('#fff5f3', 2.34);
  key.position.set(-1.9, 2.65, 2.1);
  const rim = new DirectionalLight('#9edaff', 1.45);
  rim.position.set(2, 0.8, -2);
  scene.add(key, rim);

  const sorted = [...orbitals];
  const depthPoint = new Vector3();
  let currentYaw, currentPitch, currentZoom, lastFrame;
  let cssWidth = 0, cssHeight = 0, dpr = 0;

  function draw(state, now) {
    const { yaw, pitch, zoom, mode, layer, cloudScale = 1, phase = 0, vibration = 0 } = state;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return false;
    const pixelRatio = Math.min(devicePixelRatio, 1.75);
    if (width !== cssWidth || height !== cssHeight || pixelRatio !== dpr) {
      cssWidth = width;
      cssHeight = height;
      dpr = pixelRatio;
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
    }

    const reduce = nucleusMotion.matches;
    const elapsed = Math.min(40, now - (lastFrame ?? now));
    const move = lastFrame == null || reduce ? 1 : 1 - Math.exp(-elapsed / 26);
    const fly = lastFrame == null || reduce ? 1 : 1 - Math.exp(-elapsed / 70);
    const stillMoving = Math.abs((currentYaw ?? yaw) - yaw) > 0.001 ||
      Math.abs((currentPitch ?? pitch) - pitch) > 0.001 || Math.abs((currentZoom ?? zoom) - zoom) > 0.04;
    currentYaw = (currentYaw ?? yaw) + (yaw - (currentYaw ?? yaw)) * move;
    currentPitch = (currentPitch ?? pitch) + (pitch - (currentPitch ?? pitch)) * move;
    currentZoom = (currentZoom ?? zoom) + (zoom - (currentZoom ?? zoom)) * fly;
    lastFrame = now;

    const [subshell] = layer.split(':');
    const isS = subshell === '1s';
    const distance = contraction ? (isS ? 0.64 : 4.15) : carbonCameraDistance(currentZoom);
    const isolatedScale = contraction ? 0 : isS ? 5.3 : subshell === '2s' ? 2.85 : 0;
    camera.aspect = width / height;
    camera.zoom = Math.min(1, camera.aspect) * (1 + isolatedScale * (1 - smooth(54, 70, currentZoom)));
    camera.updateProjectionMatrix();
    orbitCamera(camera, currentYaw, currentPitch, distance);
    if (contraction) {
      if (shielding) arrangeShielding(orbitals, state);
      else orbitalGroup.scale.setScalar(cloudScale);
      nucleus.group.scale.setScalar(isS ? 0.13 : 0.70);
      floor.scale.setScalar(isS ? 0.16 : 1);
      floor.position.y = isS ? -0.197 : -1.23;
    }
    atom.updateMatrixWorld();
    floor.material.opacity = 0.33 * (1 - smooth(48, 67, currentZoom));
    floor.visible = floor.material.opacity > 0.005;

    const showSurface = 1 - smooth(53, 74, currentZoom);
    const pointFade = 1 - 0.64 * smooth(65, 98, currentZoom);
    const pointSize = contraction && isS ? 0.44 : 2.30 - 1.62 * smooth(55, 91, currentZoom);
    for (const item of orbitals) {
      const visible = shielding ? item.group.visible : subshell === '' || subshell === item.key;
      item.group.visible = visible;
      const inner = item.key === 'inner';
      item.surface.visible = inner || (mode !== 'dots' && showSurface > 0.005);
      item.points.visible = !inner && (mode !== 'surface' || currentZoom > 58);
      item.surface.material.uniforms.opacity.value = (inner ? 0.30 : mode === 'surface' && state.shell !== 'all' ? 0.96 : 0.43) * showSurface;
      const amplitude = reduce ? 0 : vibration * (isS ? 0.16 : 1);
      item.points.material.uniforms.opacity.value = 0.76 * pointFade *
        (mode === 'surface' ? smooth(58, 71, currentZoom) : 1);
      item.points.material.uniforms.sprite.value = pointSize;
      item.points.material.uniforms.pixelRatio.value = dpr;
      item.points.material.uniforms.phase.value = phase;
      item.points.material.uniforms.vibration.value = amplitude;
      item.viewDepth = depthPoint.setFromMatrixPosition(item.group.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
    }
    // Sort lobe centres in camera space so nearer translucent clouds cover farther lobes.
    sorted.sort((a, b) => a.viewDepth - b.viewDepth);
    sorted.forEach((item, index) => {
      item.surface.renderOrder = 2 * index;
      item.points.renderOrder = 2 * index + 1;
    });

    const glimpse = smooth(59, 73, currentZoom);
    nucleus.group.visible = contraction || glimpse > 0.025;
    if (!contraction && nucleus.group.visible) {
      nucleus.group.scale.setScalar(glimpse);
      const seconds = reduce ? 0 : now / 1000;
      nucleus.group.rotation.set(0.12 * Math.sin(seconds * 0.69), seconds * 0.26, 0.10 * Math.sin(seconds * 0.83));
      nucleus.particles.forEach(({ mesh, center }, index) => {
        const phase = seconds * 2.1 + index * 2.4;
        mesh.position.set(center.x + 0.0017 * Math.sin(phase), center.y + 0.0016 * Math.sin(phase * 0.71),
          center.z + 0.0014 * Math.cos(phase * 0.88));
      });
    }
    renderer.render(scene, camera);
    return !reduce && (stillMoving || (!contraction && nucleus.group.visible));
  }

  return {
    colors: carbonColors,
    nucleusColors: carbonNucleusColors,
    limitPitch: limitCarbonPitch,
    magnification(zoom) { return carbonCameraDistance(40) / carbonCameraDistance(zoom); },
    draw,
    reset() { lastFrame = undefined; },
    destroy() {
      disposeOrbitals(orbitals);
      for (const material of nucleus.materials) material.dispose();
      nucleus.geometry.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      renderer.dispose();
    },
  };
}
