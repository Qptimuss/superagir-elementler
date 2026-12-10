import { angularComponents, nucleusColors, nucleusGeometry, orbitalColors, orbitalGeometry, orbitalRadius } from './atom-geometry.js';

export const startZoom = 40;
export const nucleusZoom = 87;
export const nucleusStart = 69;

const vertexSource = `
  attribute vec3 position;
  attribute vec3 normal;
  uniform mat3 rotation;
  uniform vec2 fit;
  uniform float size;
  uniform float pointSize;
  varying vec3 lightNormal;
  varying float depth;
  void main() {
    vec3 view = rotation * position * size;
    gl_Position = vec4(view.xy * fit, -view.z * 0.38, 1.0);
    gl_PointSize = pointSize;
    lightNormal = rotation * normal;
    depth = view.z;
  }
`;

const fragmentSource = `
  precision mediump float;
  uniform vec3 color;
  uniform float opacity;
  uniform int material;
  varying vec3 lightNormal;
  varying float depth;
  void main() {
    if (material == 1) {
      float d = length(gl_PointCoord - vec2(0.5));
      float edge = 1.0 - smoothstep(0.24, 0.5, d);
      gl_FragColor = vec4(color, edge * opacity * (0.87 + depth * 0.15));
    } else {
      vec3 n = normalize(lightNormal);
      vec3 lamp = normalize(vec3(-0.43, 0.74, 0.75));
      float diffuse = max(dot(n, lamp), 0.0);
      float highlight = pow(max(dot(n, normalize(lamp + vec3(0.0, 0.0, 1.0))), 0.0), 24.0);
      if (material == 2) {
        vec3 shade = mix(color * 0.53, color, 0.28 + 0.72 * diffuse);
        gl_FragColor = vec4(mix(shade, vec3(1.0), 0.18 * diffuse + 0.55 * highlight), opacity);
      } else {
        float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.7);
        vec3 shade = mix(color * 0.69, vec3(1.0), 0.58 * diffuse + 0.25 * highlight);
        gl_FragColor = vec4(shade, opacity * (0.69 + 0.42 * rim));
      }
    }
  }
`;

const smooth = (from, to, value) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function orbitalZoom(value) {
  return value <= startZoom ? 0.45 + 0.55 * value / startZoom : 1 + 0.19 * smooth(startZoom, nucleusStart, value);
}

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

function colorVector(hex) {
  return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16) / 255);
}

export function createAtomScene(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = createProgram(gl);
  const uniform = Object.fromEntries(['rotation', 'fit', 'size', 'pointSize', 'color', 'opacity', 'material']
    .map(name => [name, gl.getUniformLocation(program, name)]));
  const position = gl.getAttribLocation(program, 'position');
  const normal = gl.getAttribLocation(program, 'normal');
  const shapes = new Map();
  const sphere = orbitalGeometry(0, 0, 10, 0).surface;
  const orbitalPalette = Object.fromEntries(Object.entries(orbitalColors).map(([key, value]) => [key, colorVector(value)]));
  const secondPColor = colorVector('#548ab2');
  const nucleusPalette = Object.fromEntries(Object.entries(nucleusColors).map(([key, value]) => [key, colorVector(value)]));
  let levels = [];
  let nucleus = [];
  let counts;
  gl.useProgram(program);
  gl.enableVertexAttribArray(position);
  gl.clearColor(0, 0, 0, 0);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function upload(array, points = false) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
    return { buffer, length: array.length / (points ? 3 : 6), points };
  }

  function shape(degree, order) {
    const key = degree + '/' + order;
    if (!shapes.has(key)) {
      const { surface, points } = orbitalGeometry(degree, order);
      shapes.set(key, { surface: upload(surface), dots: upload(points, true) });
    }
    return shapes.get(key);
  }

  function mesh(model, scale, color, opacity, material, points = model.length) {
    gl.bindBuffer(gl.ARRAY_BUFFER, model.buffer);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, model.points ? 12 : 24, 0);
    if (model.points) {
      gl.disableVertexAttribArray(normal);
      gl.vertexAttrib3f(normal, 0, 0, 1);
    } else {
      gl.enableVertexAttribArray(normal);
      gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 24, 12);
    }
    gl.uniform1f(uniform.size, scale);
    gl.uniform3fv(uniform.color, color);
    gl.uniform1f(uniform.opacity, opacity);
    gl.uniform1i(uniform.material, material);
    gl.drawArrays(model.points ? gl.POINTS : gl.TRIANGLES, 0, points);
  }

  function setAtom(shells, protons, neutrons) {
    nucleus.forEach(({ model }) => gl.deleteBuffer(model.buffer));
    nucleus = [];
    counts = [protons, neutrons];
    const outer = Math.max(...shells.map(level => level.n));
    levels = shells.map(level => {
      const components = angularComponents(level);
      const spherical = components[0][0] === 0;
      // Keep the spherical s region inside the exterior p lobes of the same shell.
      const innerS = level.family === 's' && shells.some(item => item.n === level.n && item.family === 'p');
      return { ...level, radius: orbitalRadius(level.n, outer) * (innerS ? 0.30 : 1), spherical,
        shapes: components.map(([degree, order]) => shape(degree, order)),
        colors: components.map(([degree, order]) => degree === 1 && order === 1 ? secondPColor : orbitalPalette[level.family]) };
    }).sort((a, b) => b.radius - a.radius || a.spherical - b.spherical);
  }

  function draw({ yaw, pitch, zoom, mode, layer }) {
    const dpr = Math.min(2, window.devicePixelRatio);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const size = Math.min(width, height) * 0.78;
    gl.uniform2f(uniform.fit, size / width, size / height);
    const [cy, sy, cx, sx] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    gl.uniformMatrix3fv(uniform.rotation, false, [cy, sx*sy, -cx*sy, 0, cx, sx, sy, -sx*cy, cx*cy]);
    gl.uniform1f(uniform.pointSize, Math.max(2.05, Math.min(3.2, size / dpr * 0.0047)) * dpr);
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const fade = 1 - smooth(63, 85, zoom);
    if (fade > 0 && levels.length) {
      const [key, single] = layer.split(':');
      const visible = key ? levels.filter(level => level.key === key) : levels;
      const frame = (layer ? 0.95 / visible[0].radius : 1) * orbitalZoom(zoom);
      const crowded = visible.length > 6;
      if (mode !== 'dots') {
        for (const item of visible) {
          const opacity = item.spherical && visible.length > 1 ? (crowded ? 0.047 : 0.79) : (mode === 'surface' ? 0.9 : 0.73);
          const models = single ? item.shapes.slice(0, 1) : item.shapes;
          models.forEach((model, index) => {
            mesh(model.surface, frame * item.radius, item.colors[index], fade * opacity / Math.sqrt(models.length), 0);
          });
        }
      }
      if (mode !== 'surface') {
        for (const item of visible) {
          const compactSphere = item.spherical && visible.length > 1;
          const density = compactSphere ? (crowded ? 220 : 850) : 6600;
          const opacity = compactSphere ? (crowded ? 0.21 : 0.4) : (mode === 'dots' ? 0.82 : 0.63);
          const models = single ? item.shapes.slice(0, 1) : item.shapes;
          models.forEach((model, index) => {
            mesh(model.dots, frame * item.radius, item.colors[index], opacity * fade, 1,
              Math.min(model.dots.length, Math.ceil(density / Math.sqrt(models.length))));
          });
        }
      }
    }
    const reveal = smooth(nucleusStart, 85, zoom);
    if (reveal > 0 && counts) {
      if (!nucleus.length) {
        nucleus = Object.entries(nucleusGeometry(...counts, sphere)).filter(([, array]) => array.length)
          .map(([kind, array]) => ({ model: upload(array), color: nucleusPalette[kind] }));
      }
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const nucleusSize = 0.045 + reveal * 0.79 + 0.3 * smooth(85, 100, zoom);
      for (const { model, color } of nucleus) mesh(model, nucleusSize, color, 1, 2);
    }
  }

  return {
    setAtom, draw,
    destroy() {
      for (const { surface, dots } of shapes.values()) {
        gl.deleteBuffer(surface.buffer);
        gl.deleteBuffer(dots.buffer);
      }
      nucleus.forEach(({ model }) => gl.deleteBuffer(model.buffer));
      gl.deleteProgram(program);
    },
  };
}
