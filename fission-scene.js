import { PerspectiveCamera, Vector3 } from './vendor/three/build/three.module.min.js';
import { nucleusColors, nucleusParticles } from './atom-geometry.js?v=22';

function smooth(start, end, value) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function fissionLayout(protons, neutrons) {
  const { radius, particles } = nucleusParticles(protons, neutrons);
  const ordered = particles.sort((a, b) => a.center[0] - b.center[0]);
  const midpoint = Math.floor(ordered.length / 2);
  const fragments = [ordered.slice(0, midpoint), ordered.slice(midpoint)].map((members, index) => {
    const direction = index === 0 ? -1 : 1;
    const fragmentProtons = members.filter(particle => particle.kind === 'proton').length;
    const fragment = nucleusParticles(fragmentProtons, members.length - fragmentProtons);
    const packingScale = radius / fragment.radius;
    const positions = fragment.particles.sort((a, b) => a.center[0] - b.center[0]);
    return members.map((particle, i) => ({
      ...particle, direction, target: positions[i].center.map(value => value * packingScale),
    }));
  });
  return { radius, particles: fragments.flat() };
}

function nucleonSprite(kind) {
  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const context = sprite.getContext('2d');
  const gradient = context.createRadialGradient(23, 20, 2, 32, 32, 34);
  gradient.addColorStop(0, kind === 'proton' ? '#ffd8df' : '#d4f5ff');
  gradient.addColorStop(0.42, nucleusColors[kind]);
  gradient.addColorStop(0.84, kind === 'proton' ? '#9d294b' : '#1a5497');
  gradient.addColorStop(1, kind === 'proton' ? '#471a35' : '#102c58');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(32, 32, 31.5, 0, 2 * Math.PI);
  context.fill();
  return sprite;
}

export function createFissionScene(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  const sprites = { proton: nucleonSprite('proton'), neutron: nucleonSprite('neutron') };
  const camera = new PerspectiveCamera(38, 1, 0.05, 30);
  const cameraPoint = new Vector3();
  const projected = new Vector3();

  return function draw(layout, progress, yaw, pitch) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 1.75);
    const pixelWidth = Math.round(width * ratio), pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const distance = 5.65;
    const horizontal = distance * Math.cos(pitch);
    camera.position.set(horizontal * Math.sin(yaw), distance * Math.sin(pitch), horizontal * Math.cos(yaw));
    camera.lookAt(0, 0, 0);
    camera.aspect = width / height;
    camera.zoom = Math.min(1, 0.84 * camera.aspect);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    const focal = height * camera.projectionMatrix.elements[5] / 2;
    const centerX = width / 2, centerY = height / 2;
    function project(x, y, z) {
      cameraPoint.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      projected.copy(cameraPoint).applyMatrix4(camera.projectionMatrix);
      return { x: centerX * (1 + projected.x), y: centerY * (1 - projected.y), depth: -cameraPoint.z };
    }

    context.beginPath();
    for (let i = -5; i <= 5; i++) {
      for (const [from, to] of [[project(i, -1.13, -4), project(i, -1.13, 4)],
        [project(-5, -1.13, i), project(5, -1.13, i)]]) {
        if (from.depth <= camera.near || to.depth <= camera.near) continue;
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
      }
    }
    context.strokeStyle = '#aea8d849';
    context.stroke();

    const stretch = smooth(0.06, 0.57, progress);
    const split = smooth(0.52, 0.80, progress);
    const separation = 1.10 * split + 0.29 * smooth(0.80, 1, progress);
    const onscreen = layout.particles.map(({ center: [x, y, z], direction, target, kind }) => {
      const squeeze = 1 - stretch * (0.16 + 0.50 * Math.exp(-7 * x * x));
      return {
        ...project(
          (1 - split) * x * (1 + 0.51 * stretch) + split * target[0] + direction * separation,
          (1 - split) * y * squeeze + split * target[1],
          (1 - split) * z * squeeze + split * target[2],
        ),
        kind,
      };
    }).sort((a, b) => b.depth - a.depth);

    for (const { x, y, depth, kind } of onscreen) {
      const radius = focal * layout.radius / depth;
      context.drawImage(sprites[kind], x - radius, y - radius, 2 * radius, 2 * radius);
    }
  };
}
