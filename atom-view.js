import { elements, types } from './elements.js';
import { sources } from './lessons.js';
import { families, nucleusColors, orbitalColors, subshells } from './atom-geometry.js';
import { createAtomScene, nucleusStart, nucleusZoom, orbitalZoom, startZoom } from './atom-scene.js';
import { isotopeMass, isotopeSources } from './atom-isotopes.js';

const searchKey = value => value.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('ı', 'i');
const viewNames = [['combined', 'Birlikte'], ['surface', 'Yüzey'], ['dots', 'Noktalar']];
const link = source => source ? `<a href="${source[1]}">${source[0]}</a>` : '';
const pill = (color, label) => `<span class="atlas-key"><i style="--key-color:${color}"></i>${label}</span>`;

const icons = {
  search: '<circle cx="10.8" cy="10.8" r="5.8"/><path d="m15 15 4 4"/>',
  fullscreen: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 6m-2-6V5m0 6h6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const tile = element => `<a class="atlas-element" href="#/atom/${element.z}" aria-label="${element.name} (${element.symbol}), atom numarası ${element.z}" title="${element.name}" data-element="${element.z}">
  <span>${element.symbol}</span><small>${element.z}</small></a>`;

export function mountAtom(root) {
  root.innerHTML = `<div class="atlas-studio" id="atom-studio">
    <header class="atlas-bar">
      <h1>Atom Simülasyonu</h1>
      <div class="atlas-mobile-panels">
        <button type="button" data-panel="elements" aria-expanded="false" aria-controls="atom-elements">Elementler</button>
        <button type="button" data-panel="record" aria-expanded="false" aria-controls="atom-record">Atom verisi</button>
      </div>
      <button type="button" id="atom-fullscreen" class="atlas-fullscreen" aria-label="Tam ekran" title="Tam ekran" aria-pressed="false">${icon('fullscreen')}<span>Tam ekran</span></button>
    </header>
    <div class="atlas-workspace">
      <aside class="atlas-elements" id="atom-elements" aria-labelledby="atom-elements-heading">
        <header class="atlas-panel-title"><h2 id="atom-elements-heading">Elementler</h2>
          <button type="button" class="atlas-panel-close" data-panel-close aria-label="Elementler panelini kapat">${icon('close')}</button></header>
        <label class="atlas-search">${icon('search')}<input type="search" id="atom-search" aria-label="Element ara" placeholder="Ad, sembol veya numara" autocomplete="off"></label>
        <p id="atom-empty" role="status" hidden>Aramana uygun element yok.</p>
        <div class="atlas-element-list">
          <section><h3>Bilinen elementler</h3><div class="atlas-elements-grid">${elements.slice(0, 118).map(tile).join('')}</div></section>
          <section><h3>Kuramsal elementler</h3><div class="atlas-elements-grid">${elements.slice(118).map(tile).join('')}</div></section>
        </div>
      </aside>
      <section class="atlas-observer" aria-label="Etkileşimli 3B model">
        <div class="atlas-scene-tools">
          <div class="atlas-view-options" role="group" aria-label="Orbital gösterimi">
            ${viewNames.map(([mode, label]) => `<button type="button" data-view="${mode}" aria-pressed="${mode === 'combined'}">${label}</button>`).join('')}
          </div>
          <label class="atlas-layer-label"><span class="atlas-sr-only">Alt kabuk</span><select id="atom-layer"></select></label>
        </div>
        <div class="atlas-scene">
          <canvas id="atom-canvas" tabindex="0" aria-label="Döndürülebilir 3B atom modeli" aria-describedby="atom-instructions"></canvas>
          <canvas id="carbon-canvas" aria-hidden="true" hidden></canvas>
          <div class="atlas-scene-state"><span id="atom-scale">Orbital görünümü</span><strong id="atom-scene-symbol"></strong></div>
          <p id="atom-graphics-error" class="atlas-graphics-error" role="status" hidden></p>
          <div class="atlas-legend" id="atom-legend"></div>
        </div>
        <div class="atlas-camera">
          <button type="button" id="atom-nucleus" aria-pressed="false">Çekirdeğe yaklaş</button>
          <label class="atlas-zoom" for="atom-zoom"><span>Yakınlaştırma</span><input type="range" id="atom-zoom" min="0" max="100" value="${startZoom}"><output id="atom-zoom-value" for="atom-zoom">100%</output></label>
          <button type="button" id="atom-reset" class="atlas-reset" aria-label="Sıfırla">${icon('reset')}<span>Sıfırla</span></button>
        </div>
        <p class="atlas-instructions" id="atom-instructions">Döndürmek için sürükle veya ok tuşlarını kullan. Tekerlek, + / − veya iki parmakla yakınlaştır.</p>
      </section>
      <aside class="atlas-record" id="atom-record" aria-labelledby="atom-record-title">
        <header class="atlas-panel-title"><h2 id="atom-record-title">Atom verisi</h2>
          <button type="button" class="atlas-panel-close" data-panel-close aria-label="Atom verisi panelini kapat">${icon('close')}</button></header>
        <div id="atom-record-body" aria-live="polite"></div>
        <details class="atlas-method"><summary>Modeli nasıl okumalıyım?</summary>
          <p>Yüzeyler ve noktalar elektron dağılımının biçimini gösterir. Kısmen dolu alt kabuklarda lob yönleri öğretim için seçilmiştir. f ve g için “Tek orbital” seçeneği örnek bir yönelimi gösterir. Tam dolu alt kabukların birleşik dağılımı küreseldir.</p>
          <p>Orbital ve çekirdek boyutları farklı ölçeklerde çizilir. Karbon çekirdeğindeki hareket şematiktir. Proton ve nötron sayıları gösterilen örnek izotopa aittir. Kuramsal bir element için izotop seçilmediğinde yalnızca atom numarasına karşılık gelen protonlar gösterilir.</p>
        </details>
      </aside>
      <button type="button" class="atlas-scrim" data-panel-close aria-label="Yan paneli kapat" tabindex="-1"></button>
    </div>
  </div>`;

  const studio = root.querySelector('#atom-studio');
  const canvas = studio.querySelector('#atom-canvas');
  const carbonCanvas = studio.querySelector('#carbon-canvas');
  const viewport = canvas.parentElement;
  const search = studio.querySelector('#atom-search');
  const empty = studio.querySelector('#atom-empty');
  const layer = studio.querySelector('#atom-layer');
  const zoom = studio.querySelector('#atom-zoom');
  const zoomValue = studio.querySelector('#atom-zoom-value');
  const reset = studio.querySelector('#atom-reset');
  const scaleLabel = studio.querySelector('#atom-scale');
  const nucleusButton = studio.querySelector('#atom-nucleus');
  const fullscreen = studio.querySelector('#atom-fullscreen');
  const graphicsError = studio.querySelector('#atom-graphics-error');
  const legend = studio.querySelector('#atom-legend');
  const observer = studio.querySelector('.atlas-observer');
  const tiles = Array.from(studio.querySelectorAll('[data-element]'));
  const searchTerms = elements.map(element => searchKey(`${element.name} ${element.symbol} ${element.z}`));
  const mobile = matchMedia('(max-width: 870px)');
  const pointerPositions = new Map();
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const defaultYaw = -0.37;
  const defaultPitch = 0.18;
  let scene;
  let carbonScene;
  let carbonLoading;
  let carbonAvailable = false;
  let record;
  let layers = [];
  let selectedTile;
  let neutrons;
  let mode = 'combined';
  let yaw = defaultYaw;
  let pitch = defaultPitch;
  let nextFrame = 0;
  let priorZoom = startZoom;
  let pinchZoom;
  let nucleusVisible = false;
  let lastLegend = '';

  function activeCarbon() {
    return record?.z === 6 && carbonAvailable ? carbonScene : null;
  }

  function syncRenderer() {
    const carbon = activeCarbon();
    carbonCanvas.hidden = !carbon;
    viewport.dataset.renderer = carbon ? 'three' : 'webgl';
    if (carbon || (scene && layers.length)) graphicsError.hidden = true;
  }

  function loadCarbonScene() {
    if (carbonLoading) return;
    carbonLoading = import('./carbon-scene.js').then(({ createCarbonScene }) => {
      if (listeners.signal.aborted) return;
      carbonScene = createCarbonScene(carbonCanvas);
      carbonAvailable = true;
      syncRenderer();
      refresh();
    }).catch(error => console.error('Karbon sahnesi', error));
  }

  function updateLegend() {
    const zoomLevel = +zoom.value;
    const carbon = activeCarbon();
    nucleusVisible = zoomLevel >= nucleusStart + 1;
    scaleLabel.textContent = nucleusVisible ? 'Çekirdek görünümü' : 'Orbital görünümü';
    const magnification = carbon?.magnification(zoomLevel) ?? orbitalZoom(zoomLevel);
    const value = nucleusVisible ? 'Çekirdek' : Math.round(magnification * 100) + '%';
    zoomValue.value = value;
    zoom.setAttribute('aria-valuetext', nucleusVisible ? 'Çekirdek ölçeği, kademe ' + zoomLevel : value);
    nucleusButton.setAttribute('aria-pressed', String(nucleusVisible));
    nucleusButton.textContent = nucleusVisible ? 'Orbitallere dön' : 'Çekirdeğe yaklaş';
    const [key] = layer.value.split(':');
    const visible = key ? layers.filter(item => item.key === key) : layers;
    const kinds = [...families].filter(family => visible.some(item => item.family === family));
    const colors = carbon?.nucleusColors ?? nucleusColors;
    const pills = nucleusVisible && record
      ? pill(colors.proton, `${record.z} proton`) + pill(colors.neutron, neutrons == null ? 'Nötron sayısı bilinmiyor' : `${neutrons} nötron`)
      : kinds.map(kind => carbon && kind === 'p' ? pill(carbon.colors.px, 'pₓ orbitali') + pill(carbon.colors.py, 'pᵧ orbitali') :
        pill(carbon?.colors[kind] ?? orbitalColors[kind], kind + ' orbitali')).join('');
    if (lastLegend !== pills) {
      legend.innerHTML = pills;
      lastLegend = pills;
    }
  }

  function queueDraw() {
    if (nextFrame || (!scene && !activeCarbon())) return;
    nextFrame = requestAnimationFrame(now => {
      nextFrame = 0;
      const renderer = activeCarbon() ?? scene;
      if (renderer?.draw({ yaw, pitch, zoom: +zoom.value, mode, layer: layer.value }, now)) queueDraw();
    });
  }

  function refresh() {
    if (+zoom.value <= nucleusStart - 6) priorZoom = +zoom.value;
    updateLegend();
    queueDraw();
  }

  function setZoom(value) {
    zoom.value = Math.round(Math.max(0, Math.min(100, value)));
    refresh();
  }

  function renderRecord(element, mass) {
    const theory = element.z > 118;
    const group = element.group ?? (theory ? 'Belirtilmemiş' : 'Ayrı seri');
    const configuration = element.config?.replace(/(?<=[\]spdfg⁰¹²³⁴⁵⁶⁷⁸⁹])(?=\d)/gu, ' ') || 'Kaynakta veri yok';
    const energy = element.energy ? `<strong>${element.energy.replace('.', ',')} <small>eV</small></strong>
      <p>${types[element.kind]} · ${link(sources[element.energySource])}</p>` : '<strong class="atlas-no-value">Kaynakta veri yok</strong>';
    return `<div class="atlas-identity"><div class="atlas-symbol"><small>${element.z}</small>${element.symbol}</div>
      <div><h3>${element.name}</h3><span class="atlas-status">${theory ? 'Kuramsal tahmin' : 'Nötr atom'}</span></div></div>
      <div class="atlas-config"><h3>Elektron dizilimi</h3><p>${configuration}</p>${link(sources[element.configSource])}</div>
      <div class="atlas-ionization"><h3>Birinci iyonlaşma enerjisi</h3>${energy}</div>
      <dl class="atlas-facts">
        <div><dt>Atom numarası</dt><dd>${element.z}</dd></div>
        <div><dt>Periyot</dt><dd>${element.period}${theory ? ' · önerilen' : ''}</dd></div>
        <div><dt>Grup</dt><dd>${group}</dd></div>
        <div><dt>Proton / elektron</dt><dd>${element.z} / ${element.z}</dd></div>
        <div><dt>Örnek izotop</dt><dd>${mass ? element.symbol + '-' + mass : 'Belirtilmemiş'}</dd></div>
        <div><dt>Nötron</dt><dd>${mass ? mass - element.z : 'Belirtilmemiş'}</dd></div>
      </dl>
      <div class="atlas-data-links"><a href="#/veri/matris/${element.z}">Veri kaydını aç</a>
      ${mass ? `<a href="${isotopeSources[0][1]}">İzotop verileri</a><a href="${isotopeSources[1][1]}">Radyoaktif izotoplar</a>` : ''}</div>`;
  }

  function resetCamera() {
    yaw = defaultYaw;
    pitch = defaultPitch;
    priorZoom = startZoom;
    setZoom(startZoom);
  }

  function select(arg) {
    const z = /^\d+$/.test(arg ?? '') ? Number(arg) : 6;
    const element = elements[z - 1] || elements[5];
    if (record === element) return;
    record = element;
    const mass = isotopeMass[element.z - 1];
    neutrons = mass == null ? null : mass - element.z;
    layers = subshells(element.config);
    if (layers.reduce((sum, item) => sum + item.electrons, 0) !== element.z) layers = [];
    scene?.setAtom(layers, element.z, neutrons ?? 0);
    if (element.z === 6) {
      carbonScene?.reset();
      loadCarbonScene();
    }
    layer.innerHTML = '<option value="">Tüm alt kabuklar</option>' + layers.map(item => {
      const sample = (item.family === 'f' && item.electrons > 1 && item.electrons < 14) ||
        (item.family === 'g' && item.electrons > 1 && item.electrons < 18);
      return `<option value="${item.key}">${item.key} · ${item.electrons} e⁻</option>` +
        (sample ? `<option value="${item.key}:single">${item.key} · Tek orbital</option>` : '');
    }).join('');
    selectedTile?.removeAttribute('aria-current');
    selectedTile = tiles[element.z - 1];
    selectedTile.setAttribute('aria-current', 'true');
    studio.querySelector('#atom-scene-symbol').textContent = element.symbol + ' · ' + element.name;
    studio.querySelector('#atom-record-body').innerHTML = renderRecord(element, mass);
    graphicsError.hidden = Boolean(scene && layers.length);
    graphicsError.textContent = scene ? 'Bu element için doğrulanmış bir orbital dizilimi bulunamadı.' :
      'Tarayıcı 3B çizimi başlatamadı. Element verileri ve elektron dizilimi kullanılabilir.';
    syncRenderer();
    resetCamera();
    if (mobile.matches && studio.dataset.openPanel) showPanel('');
  }

  function filterElements() {
    const term = searchKey(search.value.trim());
    const atomicNumber = /^\d+$/.test(term) ? Number(term) : null;
    tiles.forEach((tile, index) => { tile.hidden = atomicNumber === null ? !searchTerms[index].includes(term) : index + 1 !== atomicNumber; });
    const groups = [...studio.querySelectorAll('.atlas-element-list section')];
    for (const group of groups) group.hidden = !group.querySelector('[data-element]:not([hidden])');
    empty.hidden = groups.some(group => !group.hidden);
  }

  function showPanel(panel) {
    const previous = studio.dataset.openPanel;
    studio.dataset.openPanel = panel;
    observer.inert = Boolean(panel);
    studio.querySelectorAll('[data-panel]').forEach(button => {
      button.setAttribute('aria-expanded', String(button.dataset.panel === panel));
    });
    if (panel) {
      (panel === 'elements' ? search : studio.querySelector('#atom-record [data-panel-close]')).focus();
    } else if (previous && mobile.matches) {
      studio.querySelector(`[data-panel="${previous}"]`).focus({ preventScroll: true });
    }
  }

  function updateFullscreen() {
    const active = document.fullscreenElement === studio || studio.classList.contains('atlas-expanded');
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.setAttribute('aria-label', active ? 'Tam ekrandan çık' : 'Tam ekran');
    fullscreen.title = fullscreen.getAttribute('aria-label');
    fullscreen.querySelector('span').textContent = fullscreen.title;
    queueDraw();
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement === studio) {
      await document.exitFullscreen();
    } else if (studio.classList.contains('atlas-expanded')) {
      studio.classList.remove('atlas-expanded');
    } else {
      try {
        if (!studio.requestFullscreen) throw new Error('Fullscreen unavailable');
        await studio.requestFullscreen();
      } catch {
        studio.classList.add('atlas-expanded');
      }
    }
    updateFullscreen();
  }

  function transformPointer(event) {
    const previous = pointerPositions.get(event.pointerId);
    if (!previous) return;
    const other = [...pointerPositions].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const oldDistance = Math.hypot(previous.x - other.x, previous.y - other.y);
      const newDistance = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      if (oldDistance > 0 && newDistance > 0) {
        const pinch = (pinchZoom ?? Number(zoom.value)) + Math.log(newDistance / oldDistance) * 38;
        pinchZoom = Math.max(0, Math.min(100, pinch));
        setZoom(pinchZoom);
      }
    } else {
      yaw += (event.clientX - previous.x) * 0.009;
      pitch += (event.clientY - previous.y) * 0.009;
      pitch = activeCarbon()?.limitPitch(pitch) ?? pitch;
      queueDraw();
    }
    pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  studio.addEventListener('click', event => {
    const target = event.target.closest('button, [data-element]');
    if (!target) return;
    if (target.matches('[data-panel]')) showPanel(studio.dataset.openPanel === target.dataset.panel ? '' : target.dataset.panel);
    if (target.matches('[data-panel-close]') || (target === selectedTile && !event.ctrlKey && !event.metaKey && !event.shiftKey)) showPanel('');
    if (target.matches('[data-view]')) {
      mode = target.dataset.view;
      studio.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button === target)));
      if (nucleusVisible) setZoom(priorZoom);
      else queueDraw();
    }
  }, options);

  search.addEventListener('input', filterElements, options);
  search.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    const matches = tiles.filter(tile => !tile.hidden);
    if (matches.length === 1) matches[0].click();
    else matches[0]?.focus();
  }, options);
  zoom.addEventListener('input', refresh, options);
  layer.addEventListener('change', () => {
    if (nucleusVisible) setZoom(priorZoom);
    else refresh();
  }, options);
  nucleusButton.addEventListener('click', () => {
    if (!nucleusVisible) priorZoom = Math.min(+zoom.value, nucleusStart - 6);
    setZoom(nucleusVisible ? priorZoom : nucleusZoom);
  }, options);
  reset.addEventListener('click', resetCamera, options);
  fullscreen.addEventListener('click', toggleFullscreen, options);
  document.addEventListener('fullscreenchange', updateFullscreen, options);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (studio.dataset.openPanel) showPanel('');
    else if (studio.classList.contains('atlas-expanded')) {
      studio.classList.remove('atlas-expanded');
      updateFullscreen();
    }
  }, options);
  mobile.addEventListener('change', () => showPanel(''), options);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', queueDraw, options);
  canvas.addEventListener('wheel', event => {
    if (!scene && !activeCarbon()) return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 14 : event.deltaMode === 2 ? 120 : 1);
    setZoom(+zoom.value + Math.sign(-delta) * Math.min(12, Math.max(1, Math.abs(delta) * 0.067)));
  }, { ...options, passive: false });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || (!scene && !activeCarbon())) return;
    pointerPositions.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    pinchZoom = undefined;
  }, options);
  canvas.addEventListener('pointermove', transformPointer, options);
  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(eventName, event => {
      pointerPositions.delete(event.pointerId);
      pinchZoom = undefined;
    }, options);
  }
  canvas.addEventListener('keydown', event => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (move) {
      event.preventDefault();
      yaw += move[0] * 0.14;
      pitch += move[1] * 0.14;
      pitch = activeCarbon()?.limitPitch(pitch) ?? pitch;
      queueDraw();
    } else if (['+', '=', '-', 'Home'].includes(event.key)) {
      event.preventDefault();
      if (event.key === 'Home') resetCamera();
      else setZoom(+zoom.value + (event.key === '-' ? -5 : 5));
    }
  }, options);

  function initializeScene() {
    try {
      scene = createAtomScene(canvas);
    } catch (error) {
      console.error('Atom sahnesi', error);
    }
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    scene = null;
    if (activeCarbon()) return;
    cancelAnimationFrame(nextFrame);
    nextFrame = 0;
    graphicsError.textContent = '3B çizim bağlantısı kesildi. Geri gelmesi bekleniyor.';
    graphicsError.hidden = false;
  }, options);
  canvas.addEventListener('webglcontextrestored', () => {
    initializeScene();
    if (!scene) return;
    scene.setAtom(layers, record.z, neutrons ?? 0);
    graphicsError.hidden = Boolean(layers.length);
    queueDraw();
  }, options);
  carbonCanvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    carbonAvailable = false;
    syncRenderer();
    refresh();
  }, options);
  carbonCanvas.addEventListener('webglcontextrestored', () => {
    carbonAvailable = Boolean(carbonScene);
    syncRenderer();
    refresh();
  }, options);

  const resize = new ResizeObserver(queueDraw);
  resize.observe(canvas);
  initializeScene();
  return {
    select,
    destroy() {
      listeners.abort();
      resize.disconnect();
      cancelAnimationFrame(nextFrame);
      scene?.destroy();
      carbonScene?.destroy();
    },
  };
}
