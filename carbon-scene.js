import {
  BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, GridHelper, Group,
  HemisphereLight, LatheGeometry, Mesh, MeshPhysicalMaterial, PerspectiveCamera, Points,
  Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from './vendor/three/build/three.module.min.js';

export const carbonColors = {
  s: '#8167dc',
  px: '#b9518d',
  py: '#21998c',
};

export const carbonNucleusColors = { proton: '#ed4b65', neutron: '#26a9ce' };

const pointsVertex = `
  uniform float sprite;
  uniform float pixelRatio;
  varying float volumeLight;

  void main() {
    vec4 viewPoint = modelViewMatrix * vec4(position, 1.0);
    vec3 localView = mat3(modelViewMatrix) * position;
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
    uniforms: { tint: { value: new Color(color) }, opacity: { value: 1 }, sprite: { value: 2.5 }, pixelRatio: { value: 1 } },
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
  return { key, group, points, surface, viewDepth: 0 };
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

export function createCarbonScene(canvas) {
  const nucleusMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.003, 45);
  const atom = new Group();
  scene.add(atom);
  const pProfile = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    return new Vector2(lobeRadius(t), tip + t * length - lobeOrigin);
  });
  const pGeometry = new LatheGeometry(pProfile, 52);
  pGeometry.computeVertexNormals();
  const orbitals = [
    orbital(atom, '2s', carbonColors.s, null, new SphereGeometry(0.237, 44, 30), cloudGeometry(8900, 23, 0.237)),
    orbital(atom, '1s', carbonColors.s, null, new SphereGeometry(0.136, 36, 24), cloudGeometry(4300, 29, 0.136)),
    ...[[1, 0, 0, 'px'], [-1, 0, 0, 'px'], [0, 1, 0, 'py'], [0, -1, 0, 'py']].map(([x, y, z, color], index) =>
      orbital(atom, '2p', carbonColors[color], new Vector3(x, y, z), pGeometry, cloudGeometry(15000, 123 + 71 * index))),
  ];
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

  function draw({ yaw, pitch, zoom, mode, layer }, now) {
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
    const move = lastFrame == null || reduce ? 1 : 1 - Math.exp(-elapsed / 47);
    const fly = lastFrame == null || reduce ? 1 : 1 - Math.exp(-elapsed / 70);
    const stillMoving = Math.abs((currentYaw ?? yaw) - yaw) > 0.001 ||
      Math.abs((currentPitch ?? pitch) - pitch) > 0.001 || Math.abs((currentZoom ?? zoom) - zoom) > 0.04;
    currentYaw = (currentYaw ?? yaw) + (yaw - (currentYaw ?? yaw)) * move;
    currentPitch = (currentPitch ?? pitch) + (pitch - (currentPitch ?? pitch)) * move;
    currentZoom = (currentZoom ?? zoom) + (zoom - (currentZoom ?? zoom)) * fly;
    lastFrame = now;

    const distance = carbonCameraDistance(currentZoom);
    const [subshell] = layer.split(':');
    const isolatedScale = subshell === '1s' ? 5.3 : subshell === '2s' ? 2.85 : 0;
    camera.aspect = width / height;
    camera.zoom = Math.min(1, camera.aspect) * (1 + isolatedScale * (1 - smooth(54, 70, currentZoom)));
    camera.updateProjectionMatrix();
    camera.position.set(0, distance * 0.155, distance);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    atom.rotation.set(currentPitch * 0.9, currentYaw, 0, 'YXZ');
    atom.updateMatrixWorld();
    floor.material.opacity = 0.33 * (1 - smooth(48, 67, currentZoom));
    floor.visible = floor.material.opacity > 0.005;

    const showSurface = 1 - smooth(53, 74, currentZoom);
    const pointFade = 1 - 0.64 * smooth(65, 98, currentZoom);
    const pointSize = 2.30 - 1.62 * smooth(55, 91, currentZoom);
    for (const item of orbitals) {
      const visible = subshell === '' || subshell === item.key;
      item.group.visible = visible;
      item.surface.visible = mode !== 'dots' && showSurface > 0.005;
      item.points.visible = mode !== 'surface' || currentZoom > 58;
      item.surface.material.uniforms.opacity.value = (mode === 'surface' ? 0.96 : 0.43) * showSurface;
      item.points.material.uniforms.opacity.value = 0.76 * pointFade *
        (mode === 'surface' ? smooth(58, 71, currentZoom) : 1);
      item.points.material.uniforms.sprite.value = pointSize;
      item.points.material.uniforms.pixelRatio.value = dpr;
      item.viewDepth = depthPoint.setFromMatrixPosition(item.group.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
    }
    // Sort lobe centres in camera space so nearer translucent clouds cover farther lobes.
    sorted.sort((a, b) => a.viewDepth - b.viewDepth);
    sorted.forEach((item, index) => {
      item.surface.renderOrder = 2 * index;
      item.points.renderOrder = 2 * index + 1;
    });

    const glimpse = smooth(59, 73, currentZoom);
    nucleus.group.visible = glimpse > 0.025;
    if (nucleus.group.visible) {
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
    return !reduce && (stillMoving || nucleus.group.visible);
  }

  return {
    colors: carbonColors,
    nucleusColors: carbonNucleusColors,
    magnification(zoom) { return carbonCameraDistance(40) / carbonCameraDistance(zoom); },
    draw,
    reset() { lastFrame = undefined; },
    destroy() {
      const geometries = new Set(orbitals.flatMap(item => [item.points.geometry, item.surface.geometry]));
      for (const geometry of geometries) geometry.dispose();
      for (const item of orbitals) {
        item.points.material.dispose();
        item.surface.material.dispose();
      }
      for (const material of nucleus.materials) material.dispose();
      nucleus.geometry.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      renderer.dispose();
    },
  };
}
