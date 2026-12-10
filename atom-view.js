import { elements, types } from './elements.js';
import { sources } from './lessons.js';
import { families, model } from './orbital-shapes.js';

const letters = 'spdfg';
const raised = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const palette = [256, 174, 326, 41, 207];
const coreConfigs = {
  Ne: '1s² 2s² 2p⁶', Ar: '[Ne] 3s² 3p⁶', Kr: '[Ar] 3d¹⁰ 4s² 4p⁶', Cd: '[Kr] 4d¹⁰ 5s²',
  Xe: '[Cd] 5p⁶', Hg: '[Xe] 4f¹⁴ 5d¹⁰ 6s²', Rn: '[Hg] 6p⁶', No: '[Rn] 5f¹⁴ 7s²',
  Og: '[No] 6d¹⁰ 7p⁶',
};

export function atomLayers(config) {
  const expanded = String(config || '').replace(/\[([A-Za-z]+)\]/g, (_, core) =>
    atomLayers(coreConfigs[core]).map(l => l.key + l.electrons.toString().replace(/\d/g, digit => raised[digit])).join(' '));
  const layers = new Map();
  for (const [, n, family, superscript] of expanded.matchAll(/(\d+)([spdfg])(?:[₀-₉]+\/[₀-₉]+)?([⁰¹²³⁴⁵⁶⁷⁸⁹]*)/g)) {
    const key = n + family;
    const electrons = superscript ? Number([...superscript].map(digit => raised.indexOf(digit)).join('')) : 1;
    layers.set(key, (layers.get(key) ?? 0) + electrons);
  }
  return [...layers].map(([key, electrons]) => ({key, electrons, n: Number(key[0]), family: key[1]}))
    .filter(l => l.electrons > 0).sort((a,b) => a.n-b.n || letters.indexOf(a.family)-letters.indexOf(b.family));
}

const src = key => key ? `<a href="${sources[key][1]}">${sources[key][0]}</a>` : 'Kaynakta veri yok';

export function mountAtom(root, arg) {
  const element = /^\d+$/.test(arg || '') ? elements[Number(arg)-1] || elements[5] : elements[5];
  const layers = atomLayers(element.config);
  const total = layers.reduce((sum, l) => sum+l.electrons, 0);
  const available = total === element.z;
  const candidates = elements.map(e => `<option value="${e.z}" ${e === element ? 'selected' : ''}>${e.z} · ${e.name} (${e.symbol})</option>`).join('');
  root.innerHTML = `<div class="page container">
    <div class="breadcrumbs"><a href="#/">Konular</a><span aria-hidden="true">/</span><span>Atom Simülasyonu</span></div>
    <header class="page-head"><h1>Atom Simülasyonu</h1><p>Bir element seç ve elektron dağılımlarını aynı atomda birlikte gör.</p></header>
    <div class="atom-layout">
      <section class="panel atom-model" aria-label="Etkileşimli atom modeli">
        <div class="filters atom-filters">
          <label class="field">Element<select id="atom-select">${candidates}</select></label>
          <label class="field">Gösterim<select id="atom-mode"><option value="dots">Nokta bulutu</option><option value="surface">Yarı saydam yüzey</option></select></label>
          <label class="field">Alt kabuk<select id="atom-layer"><option value="">Tüm alt kabuklar</option>
          ${layers.map(l => `<option value="${l.key}">${l.key} · ${l.electrons} e⁻</option>`).join('')}</select></label>
        </div>
        <figure class="shape-stage"><canvas id="atom-canvas" tabindex="0" aria-label="Döndürülebilir atom modeli. Ok tuşlarıyla döndürebilirsin." aria-describedby="atom-caption"></canvas></figure>
        <p class="note" id="atom-caption">${available ? 'İç katmanları görmek için modeli sürükle, saydamlığı değiştir ya da bir alt kabuk seç.' : 'Kaynak dizilimi doğrulanamadığı için bu elementin modeli çizilemiyor.'}</p>
        <div class="shape-controls atom-controls">
          <div class="quick-actions"><button type="button" data-atom-turn="left" aria-label="Sola döndür">←</button><button type="button" data-atom-turn="right" aria-label="Sağa döndür">→</button>
          <button type="button" data-atom-turn="up" aria-label="Yukarı döndür">↑</button><button type="button" data-atom-turn="down" aria-label="Aşağı döndür">↓</button><button type="button" id="atom-reset">Sıfırla</button></div>
          <label class="field">Yakınlaştır<input type="range" id="atom-zoom" min="65" max="150" value="100"></label>
          <label class="field">Opaklık<input type="range" id="atom-opacity" min="20" max="75" value="45"></label>
        </div>
        <div class="legend atom-legend" id="atom-legend"></div>
        <details><summary>Bu modeli nasıl okumalıyım?</summary>
          <p>Parlak merkez çekirdeği, çevresindeki katmanlar elektronların bulunabileceği bölgeleri gösterir. Tam dolu bir alt kabuğun birleşik açısal dağılımı küreseldir. Kısmen dolu alt kabuklarda lobların yönü öğretim için seçilmiştir.</p>
          <p>Katmanların boyutu ve aralarındaki farklar şematiktir. Spin-yörüngeyle bölünmüş düzeyler çizimde aynı alt kabukta birleştirilir. Renkler alt kabuk türünü ayırır. Noktalar ve yüzeyler ölçülmüş atom görüntüleri değildir.</p>
        </details>
      </section>
      <aside class="panel atom-record" aria-labelledby="atom-record-heading">
        <div class="element-heading"><span class="element-symbol">${element.symbol}</span><div><h2 id="atom-record-heading">${element.name}</h2><p>${element.z > 118 ? 'Teorik element' : 'Nötr atom'}</p></div></div>
        <dl><dt>Atom numarası (Z)</dt><dd>${element.z} proton · ${element.z} elektron</dd>
        <dt>Periyot ve grup</dt><dd>${element.period}. periyot · ${element.group ? 'Grup ' + element.group : 'Ayrı seri'}${element.z > 118 ? ' · model önerisi' : ''}</dd>
        <dt>Elektron dizilimi</dt><dd>${element.config || 'Kaynakta veri yok'}<br>${src(element.configSource)}</dd>
        <dt>Birinci iyonlaşma enerjisi</dt><dd>${element.energy ? `${element.energy.replace('.', ',')} eV · ${types[element.kind]}<br>${src(element.energySource)}` : 'Kaynakta veri yok'}</dd></dl>
        <a class="button lesson-link" href="#/veri/matris/${element.z}">Veri kaydını aç</a>
      </aside>
    </div></div>`;
  const select = root.querySelector('#atom-select');
  select.addEventListener('change', () => { location.hash = '#/atom/' + select.value; });
  if (!available) return;
  const canvas = root.querySelector('#atom-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    root.querySelector('#atom-caption').textContent = 'Bu tarayıcı 3B modeli açamadı. Element bilgisi ve elektron dizilimi kullanılabilir.';
    return;
  }
  const mode = root.querySelector('#atom-mode'), layer = root.querySelector('#atom-layer');
  const zoom = root.querySelector('#atom-zoom'), opacity = root.querySelector('#atom-opacity');
  const turns = {left:[-.18,0], right:[.18,0], up:[0,-.18], down:[0,.18]};
  let yaw = .48, pitch = -.34, frame = 0, drag = null;
  const maxN = Math.max(...layers.map(l => l.n));
  const prepared = layers.map(l => {
    const degree = letters.indexOf(l.family);
    const full = l.electrons === (2*degree + 1)*2;
    const functions = full ? families.s : families[l.family].slice(0, Math.min(2*degree+1,l.electrons));
    return {...l, degree, meshes:functions.map(([,fn]) => model(fn, full ? 0 : degree, true)),
      radius: (.23 + .77*(l.n/maxN)**1.3)*(degree ? 1+.045*degree : .92), spherical: full || degree === 0};
  });

  function draw() {
    frame = 0;
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 1.5);
    const w = Math.round(rect.width*dpr), h = Math.round(rect.height*dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.clearRect(0,0,w,h);
    const cx=w/2, cy=h/2, size=Math.min(w,h)*.36*Number(zoom.value)/100;
    const alpha = Number(opacity.value)/100;
    const sinX=Math.sin(pitch), cosX=Math.cos(pitch), sinY=Math.sin(yaw), cosY=Math.cos(yaw);
    const rotate = ([x,y,z]) => {
      const depth = -x*sinY+z*cosY;
      return [x*cosY+z*sinY, y*cosX-depth*sinX, y*sinX+depth*cosX];
    };
    const visible = layer.value ? prepared.filter(l => l.key === layer.value) : prepared;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx,cy,3.5*dpr,0,2*Math.PI);
    ctx.fill();
    for (const item of visible) {
      const hue = palette[item.degree], r = size*item.radius;
      if (mode.value === 'surface' && item.spherical) {
        const grad = ctx.createRadialGradient(cx-r*.22,cy-r*.25,r*.04,cx,cy,r);
        grad.addColorStop(0,`hsla(${hue} 82% 77% / ${alpha*.25})`);
        grad.addColorStop(.82,`hsla(${hue} 68% 68% / ${alpha*.08})`);
        grad.addColorStop(1,`hsla(${hue} 80% 73% / ${alpha*.64})`);
        ctx.fillStyle = grad;
        ctx.strokeStyle = `hsla(${hue} 83% 79% / ${alpha*.58})`;
        ctx.beginPath();
        ctx.arc(cx,cy,r,0,2*Math.PI);
        ctx.fill();
        ctx.stroke();
        continue;
      }
      for (const mesh of item.meshes) {
        if (mode.value === 'dots') {
          ctx.fillStyle = `hsla(${hue} 85% 77% / ${alpha*(item.spherical ? .24 : .63)})`;
          for (const dot of mesh.dots) {
            const [x,y] = rotate(dot);
            ctx.fillRect(cx+x*r*.66,cy-y*r*.66,1.5*dpr,1.5*dpr);
          }
        } else {
          for (const face of mesh.faces) {
            const [nx,ny,nz] = rotate(face.normal);
            if (nz < 0) continue;
            const light = Math.max(0,.35*nx+.4*ny+.85*nz);
            ctx.fillStyle = `hsla(${hue} 74% ${45+light*33}% / ${alpha})`;
            ctx.beginPath();
            face.points.forEach((point,i) => {
              const [x,y] = rotate(point);
              if (i) ctx.lineTo(cx+x*r,cy-y*r);
              else ctx.moveTo(cx+x*r,cy-y*r);
            });
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  function refresh() {
    const shown = layer.value ? layers.filter(l => l.key === layer.value) : layers;
    root.querySelector('#atom-legend').innerHTML = [...new Set(shown.map(l => l.family))].map(family =>
      `<span><i class="atom-swatch" style="background:hsl(${palette[letters.indexOf(family)]} 63% 45%)"></i>${family} alt kabukları</span>`).join('');
    schedule();
  }
  function turn([x,y]) { yaw += x; pitch += y; schedule(); }
  for (const field of [mode, layer, zoom, opacity]) field.addEventListener('input', field === layer ? refresh : schedule);
  root.querySelectorAll('[data-atom-turn]').forEach(button => button.addEventListener('click', () => turn(turns[button.dataset.atomTurn])));
  root.querySelector('#atom-reset').addEventListener('click', () => { yaw=.48; pitch=-.34; zoom.value=100; opacity.value=45; schedule(); });
  canvas.addEventListener('pointerdown', e => { drag=[e.clientX,e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    turn([(e.clientX-drag[0])*.015,(e.clientY-drag[1])*.015]);
    drag=[e.clientX,e.clientY];
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event, () => { drag = null; });
  canvas.addEventListener('keydown', event => {
    const direction = turns[event.key.slice(5).toLowerCase()];
    if (!event.key.startsWith('Arrow') || !direction) return;
    event.preventDefault();
    turn(direction);
  });
  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  refresh();
  return () => { observer.disconnect(); cancelAnimationFrame(frame); };
}
