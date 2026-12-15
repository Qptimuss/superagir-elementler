import { presentationMarkup, mountPresentation } from './presentation.js';

// Real spherical harmonics on the unit sphere. Overall factors do not change the shapes.
export const families = {
  s: [['s', () => 1]],
  p: [['pₓ', (x) => x], ['pᵧ', (x, y) => y], ['p𝓏', (x, y, z) => z]],
  d: [['dₓᵧ', (x, y) => x*y], ['dₓ𝓏', (x, y, z) => x*z], ['dᵧ𝓏', (x, y, z) => y*z],
    ['d(x²−y²)', (x, y) => x*x-y*y], ['d(z²)', (x, y, z) => 3*z*z-1]],
  f: [['f(xyz)', (x, y, z) => x*y*z], ['f(z(x²−y²))', (x, y, z) => z*(x*x-y*y)],
    ['f(z³)', (x, y, z) => z*(5*z*z-3)], ['f(xz²)', (x, y, z) => x*(5*z*z-1)],
    ['f(yz²)', (x, y, z) => y*(5*z*z-1)], ['f(x(x²−3y²))', (x, y) => x*(x*x-3*y*y)],
    ['f(y(3x²−y²))', (x, y) => y*(3*x*x-y*y)]],
  g: [['g(z⁴)', (x, y, z) => 35*z**4-30*z*z+3],
    ['g(xz³)', (x, y, z) => x*z*(7*z*z-3)], ['g(yz³)', (x, y, z) => y*z*(7*z*z-3)],
    ['g(z²(x²−y²))', (x, y, z) => (x*x-y*y)*(7*z*z-1)], ['g(xyz²)', (x, y, z) => x*y*(7*z*z-1)],
    ['g(xz(x²−3y²))', (x, y, z) => x*z*(x*x-3*y*y)], ['g(yz(3x²−y²))', (x, y, z) => y*z*(3*x*x-y*y)],
    ['g(x⁴−6x²y²+y⁴)', (x, y) => x**4-6*x*x*y*y+y**4], ['g(xy(x²−y²))', (x, y) => x*y*(x*x-y*y)]],
};

const names = {s: 'Küre', p: 'İki lob', d: 'Dört lob veya iki lob ve halka', f: 'Loblar ve bazı biçimlerde halkalar', g: 'Daha çok açısal düğüm ve lob'};
const meshCache = new Map();
const atomMeshCache = new Map();

function direction(z, phi) {
  const r = Math.sqrt(Math.max(0, 1-z*z));
  return [r*Math.cos(phi), r*Math.sin(phi), z];
}

export function model(evaluate, degree, compact = false) {
  const cache = compact ? atomMeshCache : meshCache;
  if (cache.has(evaluate)) return cache.get(evaluate);
  const positions = compact ? 28 : 64;
  const bands = compact ? 16 : 36;
  let max = 0;
  const vertices = Array.from({length: bands+1}, (_, j) =>
    Array.from({length: positions}, (_, i) => {
      const unit = direction(Math.cos(Math.PI*j/bands), 2*Math.PI*i/positions);
      const value = evaluate(...unit);
      max = Math.max(max, Math.abs(value));
      return [unit, value];
    }));
  const vertices3d = vertices.map(row => row.map(([unit, value]) =>
    [unit.map(n => n * (Math.abs(value)/max)**.72), value]));
  const faces = [];
  const addFace = (...vertices) => {
    const sign = Math.sign(vertices.reduce((sum, [, value]) => sum+value, 0));
    if (!sign || vertices.some(([, value]) => value*sign < -max*.004)) return;
    const [a, b, c] = vertices.map(([point]) => point);
    const u = b.map((n, i) => n-a[i]), v = c.map((n, i) => n-a[i]);
    const normal = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
    const length = Math.hypot(...normal);
    if (length < .000001) return;
    const faceSide = Math.sign(normal.reduce((sum, n, i) => sum + n*a[i], 0));
    faces.push({points: [a,b,c], normal: normal.map(n => n*faceSide/length), sign});
  };
  for (let j=0; j<bands; j++) for (let i=0; i<positions; i++) {
    const next = (i+1)%positions;
    const a = vertices3d[j][i], b = vertices3d[j+1][i];
    const c = vertices3d[j+1][next], d = vertices3d[j][next];
    addFace(a,b,c);
    addFace(a,c,d);
  }
  let seed = 15272;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)+1)/4294967297;
  const dots = [];
  while (dots.length < (compact ? 1050 : 3200)) {
    const unit = direction(2*random()-1, 2*Math.PI*random());
    if (random() > (evaluate(...unit)/(max*1.03))**2) continue;
    const power = 3+2*degree;
    let radius = 0;
    for (let i=0; i<power; i++) radius -= Math.log(random())/power;
    dots.push(unit.map(n => n*radius));
  }
  const geometry = {faces, dots};
  cache.set(evaluate, geometry);
  return geometry;
}

export function shapesMarkup() {
  return `<section class="shape-lab contraction" aria-labelledby="shape-title">
    <header class="contraction-header">
      <h2 id="shape-title">Orbital şekillerini keşfet</h2>
      <div class="contraction-actions">${presentationMarkup('shape', 'Orbital paneli')}</div>
    </header>
    <div class="contraction-grid">
      <figure class="shape-stage contraction-stage"><canvas id="shape-orbital" tabindex="0" aria-label="Döndürülebilir orbital modeli. Ok tuşlarıyla döndürebilirsin." aria-describedby="shape-description"></canvas></figure>
      <div class="contraction-readout-frame" id="shape-readout"><aside class="contraction-readout">
        <div class="filters">
          <label class="field">Orbital türü<select id="shape-family">${Object.keys(families).map(key => `<option>${key}</option>`).join('')}</select></label>
          <label class="field">Orbital biçimi<select id="shape-form"></select></label>
          <label class="field">Gösterim<select id="shape-mode"><option value="surface">3B lob yüzeyi</option><option value="dots">3B nokta bulutu</option></select></label>
          <label class="field">Bakış yönü<select id="shape-axis"><option value="free">Serbest</option><option value="x">x ekseninden</option><option value="y">y ekseninden</option><option value="z">z ekseninden</option></select></label>
        </div>
        <p class="note" id="shape-description" aria-live="polite"></p>
      </aside></div>
    </div>
    <div class="contraction-controls-frame" id="shape-controls"><div><div class="shape-controls contraction-controls">
      <div class="quick-actions" aria-label="Modeli döndür">
        <button type="button" data-turn="left" aria-label="Sola döndür">←</button><button type="button" data-turn="right" aria-label="Sağa döndür">→</button>
        <button type="button" data-turn="up" aria-label="Yukarı döndür">↑</button><button type="button" data-turn="down" aria-label="Aşağı döndür">↓</button>
        <button type="button" id="shape-reset">Sıfırla</button>
      </div>
      <label class="field">Yakınlaştır<input type="range" id="shape-zoom" min="65" max="145" value="100"></label>
    </div></div></div>
  </section>
  <details class="panel shape-explanation">
    <summary>Noktalar ve renkler neyi gösteriyor?</summary>
    <p>Orbital, elektronun bulunabileceği bölgeleri tanımlayan bir modeldir. pₓ, pᵧ ve p𝓏, aynı iki loblu biçimin farklı eksenlere bakan örnekleridir.</p>
    <p>Nokta bulutunda daha sık nokta bulunan bölgelerde elektronu bulma olasılığı daha yüksektir. Modeldeki noktalar tek tek elektronları göstermez.</p>
    <p>Yüzey, dalga fonksiyonunun yöne göre nasıl değiştiğini gösterir. Dalga fonksiyonu, olasılığı hesaplamak için kullanılan matematiksel ifadedir. Turkuaz (+) ve mor (−) bu ifadenin işaretidir. İkisi de aynı negatif yüklü elektrona aittir. İfadenin sıfır olduğu yönlere düğüm denir.</p>
    <p>Bu açısal modeller şekli öğretmek için çizildi. Lobların ölçüsü ve nokta bulutunun uzaklık ölçeği temsilidir. x, y ve z uzaydaki üç dik yönü gösterir. <a href="https://physchem.no/physchem_book/chapters-11-hydrogen.html">Orbital gösterimlerinin kaynağı</a></p>
  </details>`;
}

export function mountShapes(root) {
  const canvas = root.querySelector('#shape-orbital');
  const ctx = canvas.getContext('2d');
  const family = root.querySelector('#shape-family'), form = root.querySelector('#shape-form');
  const mode = root.querySelector('#shape-mode'), axis = root.querySelector('#shape-axis');
  const zoom = root.querySelector('#shape-zoom'), description = root.querySelector('#shape-description');
  const camera = {free: [.56, -.29], x: [-Math.PI/2, 0], y: [0, Math.PI/2], z: [0, 0]};
  const turns = {left: [-.19,0], right: [.19,0], up: [0,-.19], down: [0,.19]};
  let [yaw,pitch] = camera.free, drag = null, frame = 0;

  function draw() {
    frame = 0;
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio, 1.6);
    const w = Math.round(rect.width*ratio), h = Math.round(rect.height*ratio);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.clearRect(0,0,w,h);
    const [label, evaluate] = families[family.value][Number(form.value)];
    const {faces, dots} = model(evaluate, Object.keys(families).indexOf(family.value));
    const full = document.fullscreenElement === root || root.classList.contains('contraction-expanded');
    const cx = w * .5, cy = h * .5;
    const size = Math.min(w, h) * (full ? .33 : .27) * Number(zoom.value) / 100;
    const rotate = ([x,y,z]) => {
      const newX = x*Math.cos(yaw)+z*Math.sin(yaw);
      const depth = -x*Math.sin(yaw)+z*Math.cos(yaw);
      return [newX, y*Math.cos(pitch)-depth*Math.sin(pitch), y*Math.sin(pitch)+depth*Math.cos(pitch)];
    };
    const project = ([x,y,z]) => [cx+x*size,cy-y*size,z];
    if (mode.value === 'surface') {
      const triangles = faces.map(face => {
        const points = face.points.map(p => project(rotate(p)));
        return {...face, points, depth:points.reduce((sum,p)=>sum+p[2],0)};
      }).sort((a,b) => a.depth-b.depth);
      for (const face of triangles) {
        const [x,y,z] = rotate(face.normal);
        const light = Math.max(0,-.32*x+.49*y+.8*z);
        ctx.fillStyle = face.sign > 0 ? `hsl(172 66% ${29+light*36}%)` : `hsl(266 78% ${38+light*37}%)`;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1;
        ctx.beginPath();
        face.points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#94e9e4';
      for (const point of dots) {
        const [x,y,z] = project(rotate(point.map(n => n*.77)));
        ctx.globalAlpha = Math.max(.1, Math.min(.9,.38+z*.2));
        ctx.fillRect(x,y,ratio*1.5,ratio*1.5);
      }
      ctx.globalAlpha = 1;
    }
    ctx.font = `bold ${15*ratio}px system-ui`;
    ctx.lineWidth = ratio;
    for (const [i, letter] of [...'xyz'].entries()) {
      const vector = [0,0,0];
      vector[i] = Math.min(w,h)*.423/size;
      const [x,y] = project(rotate(vector));
      ctx.strokeStyle = '#ffffffa0';
      ctx.beginPath();
      ctx.moveTo(cx,cy);
      ctx.lineTo(x,y);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText(letter, x+(x>=cx ? 5 : -12)*ratio, y+(y>=cy ? 13 : -3)*ratio);
    }
    ctx.fillStyle = '#fff';
    ctx.fillText(label, 13*ratio, 25*ratio);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  function updateDescription() {
    const label = families[family.value][Number(form.value)][0];
    description.textContent = `${label} · ${names[family.value]}. ${mode.value === 'dots' ? 'Nokta sıklığı olasılığı gösterir.' : 'Turkuaz (+) ve mor (−), dalga fonksiyonunun işaretlerini gösterir.'}`;
    schedule();
  }
  function populate() {
    form.replaceChildren(...families[family.value].map(([name], i) => new Option(name, i)));
    updateDescription();
  }
  function turn([x,y]) { yaw += x; pitch += y; axis.value = 'free'; schedule(); }
  family.addEventListener('change', populate);
  form.addEventListener('change', updateDescription);
  mode.addEventListener('change', updateDescription);
  axis.addEventListener('change', () => { [yaw,pitch] = camera[axis.value]; schedule(); });
  zoom.addEventListener('input', schedule);
  root.querySelector('#shape-reset').addEventListener('click', () => {
    axis.value = 'free'; zoom.value = 100; [yaw,pitch] = camera.free; schedule();
  });
  root.querySelectorAll('[data-turn]').forEach(button => button.addEventListener('click', () => turn(turns[button.dataset.turn])));
  canvas.addEventListener('pointerdown', event => {
    drag = [event.clientX,event.clientY];
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag) return;
    turn([(event.clientX-drag[0])*.015,(event.clientY-drag[1])*.015]);
    drag = [event.clientX,event.clientY];
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event, () => { drag = null; });
  canvas.addEventListener('keydown', event => {
    const key = event.key.replace('Arrow','').toLowerCase();
    if (!event.key.startsWith('Arrow') || !turns[key]) return;
    event.preventDefault();
    turn(turns[key]);
  });
  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  const cleanPresentation = mountPresentation(root, schedule);
  populate();
  if (!ctx) description.textContent += ' Bu tarayıcı 3B çizimi açamadı.';
  return () => { cleanPresentation(); observer.disconnect(); cancelAnimationFrame(frame); };
}
