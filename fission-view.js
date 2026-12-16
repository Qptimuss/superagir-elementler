import { presentationMarkup, mountPresentation } from './presentation.js';

const initialProtons = 118;
const neutrons = 176;
const minimumProtons = 90;
const maximumProtons = 126;
const number = new Intl.NumberFormat('tr-TR');
const stages = [
  ['Bütün çekirdek', 'Güçlü nükleer etkileşim birbirine yakın proton ve nötronları bir arada tutar. Protonlar elektriksel olarak birbirini iter.'],
  ['Çekirdek uzuyor', 'Çekirdek şekil değiştirdikçe iki bölümün arasında ince bir boyun oluşabilir.'],
  ['İki fisyon parçası', 'Boyun kopunca çekirdek iki parçaya ayrılır. Süperağır çekirdek çok kısa ömürlüyse bozunmadan önce onu gözlemlemek zorlaşır.'],
];

export function fissionMarkup() {
  return `<section class="contraction fission" aria-labelledby="fission-heading">
    <header class="contraction-header">
      <h2 id="fission-heading">Süperağır çekirdekte fisyon</h2>
      <div class="contraction-actions">${presentationMarkup('fission', 'Çekirdek paneli')}</div>
    </header>
    <div class="contraction-grid">
      <div class="contraction-stage">
        <div class="contraction-scene-label" aria-hidden="true"><strong data-fission-stage></strong><span data-fission-composition></span></div>
        <canvas tabindex="0" aria-label="Proton ve nötronları gösteren döndürülebilir çekirdek" aria-describedby="fission-camera-hint"></canvas>
        <p class="contraction-error" role="status">3B sahne yükleniyor…</p>
        <div class="contraction-camera" role="group" aria-label="Kamera">
          <button type="button" data-fission-turn="-1" aria-label="Kamerayı sola döndür">←</button>
          <button type="button" data-fission-turn="1" aria-label="Kamerayı sağa döndür">→</button>
          <button type="button" data-fission-camera-reset>Ortala</button>
        </div>
        <p id="fission-camera-hint" class="fission-camera-hint">Sürükle veya ok tuşlarını kullan.</p>
      </div>
      <div class="contraction-readout-frame" id="fission-readout"><aside class="contraction-readout">
        <label class="field fission-protons" for="fission-protons">Proton sayısı <output for="fission-protons">${initialProtons}</output>
          <input id="fission-protons" type="range" min="${minimumProtons}" max="${maximumProtons}" value="${initialProtons}" step="1">
        </label>
        <ul class="fission-legend">
          <li><i aria-hidden="true"></i> Proton</li>
          <li><i aria-hidden="true"></i> Nötron · ${neutrons}</li>
        </ul>
        <p class="fission-pairs"><strong data-fission-pairs></strong> itici proton çifti</p>
        <p class="contraction-description" data-fission-description aria-live="polite"></p>
        <p class="contraction-note">Fisyon daha sık gerçekleşirse aynı tür çekirdeklerin yarısı daha kısa sürede bozunur. Bu süreye yarı ömür denir.</p>
        <p class="contraction-note">Modelde proton sayısı arttıkça fisyona geçiş hızlanır. Oynatma süresi temsilidir. Gerçek yarı ömür nötron sayısına, kabuk yapısına ve alfa bozunması gibi diğer yollara da bağlıdır.</p>
      </aside></div>
    </div>
    <div class="contraction-controls-frame" id="fission-controls"><div><div class="contraction-controls">
      <div class="contraction-actions">
        <button type="button" class="primary" data-contraction-play>Fisyonu oynat</button>
        <button type="button" data-fission-reset>Başa dön</button>
      </div>
      <div class="contraction-range">
        <label for="fission-progress">Fisyon geçişi</label>
        <input id="fission-progress" type="range" min="0" max="100" step="1" value="0">
        <div aria-hidden="true"><span>Bütün çekirdek</span><span>İki parça</span></div>
      </div>
    </div></div></div>
  </section>`;
}

export function mountFission(root) {
  const canvas = root.querySelector('canvas');
  const protons = root.querySelector('#fission-protons');
  const slider = root.querySelector('#fission-progress');
  const play = root.querySelector('[data-contraction-play]');
  const stateLabel = root.querySelector('[data-fission-stage]');
  const description = root.querySelector('[data-fission-description]');
  const composition = root.querySelector('[data-fission-composition]');
  const pairs = root.querySelector('[data-fission-pairs]');
  const protonOutput = root.querySelector('output');
  const status = root.querySelector('.contraction-error');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const initialYaw = 0.35, initialPitch = 0.30;
  let yaw = initialYaw, pitch = initialPitch;
  let drawScene, buildLayout, layout, pointer;
  let stage, progress = 0, playing = false, frame = 0, lastTime;

  function updateStage() {
    const nextStage = progress < 0.19 ? 0 : progress < 0.79 ? 1 : 2;
    if (nextStage !== stage) {
      stage = nextStage;
      const [label, detail] = stages[stage];
      stateLabel.textContent = label;
      description.textContent = detail;
    }
    slider.setAttribute('aria-valuetext', `${slider.value}% · ${stages[stage][0]}`);
  }

  function updatePlay() {
    if (reduce.matches) play.textContent = progress === 1 ? 'Başlangıcı göster' : 'Parçaları göster';
    else play.textContent = playing ? 'Duraklat' : progress === 1 ? 'Yeniden oynat' : progress ? 'Sürdür' : 'Fisyonu oynat';
  }

  function updateProgress(value) {
    progress = value;
    slider.value = Math.round(value * 100);
    updateStage();
  }

  function draw(now) {
    frame = 0;
    if (playing) {
      const elapsed = now - (lastTime ?? now);
      lastTime = now;
      const charge = (protons.valueAsNumber - minimumProtons) / (maximumProtons - minimumProtons);
      // Playback speed illustrates the trend without assigning a measured lifetime to the nucleus.
      updateProgress(Math.min(1, progress + elapsed / (5100 - 1650 * charge)));
      if (progress === 1) {
        playing = false;
        updatePlay();
      }
    }
    if (layout) drawScene(layout, progress, yaw, pitch);
    if (playing) queueDraw();
  }

  function queueDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function setProgress(value) {
    playing = false;
    updateProgress(value);
    updatePlay();
    queueDraw();
  }

  function updateNucleus() {
    const charge = protons.valueAsNumber;
    layout = buildLayout?.(charge, neutrons);
    protonOutput.value = String(charge);
    composition.textContent = `Z = ${charge} · N = ${neutrons}`;
    pairs.textContent = number.format(charge * (charge - 1) / 2);
    setProgress(0);
  }

  function rotate(dx, dy) {
    yaw += dx;
    pitch = Math.max(-1.2, Math.min(1.2, pitch + dy));
    queueDraw();
  }

  protons.addEventListener('input', updateNucleus, options);
  slider.addEventListener('input', () => setProgress(slider.valueAsNumber / 100), options);
  root.querySelector('[data-fission-reset]').addEventListener('click', () => setProgress(0), options);
  play.addEventListener('click', () => {
    if (reduce.matches) {
      setProgress(progress === 1 ? 0 : 1);
      return;
    }
    if (progress === 1) updateProgress(0);
    playing = !playing;
    lastTime = undefined;
    updatePlay();
    queueDraw();
  }, options);
  reduce.addEventListener('change', () => setProgress(progress), options);

  for (const button of root.querySelectorAll('[data-fission-turn]')) {
    button.addEventListener('click', () => rotate(Number(button.dataset.fissionTurn) * 0.24, 0), options);
  }
  root.querySelector('[data-fission-camera-reset]').addEventListener('click', () => {
    yaw = initialYaw;
    pitch = initialPitch;
    queueDraw();
  }, options);
  const keys = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 0.18], ArrowDown: [0, -0.18] };
  canvas.addEventListener('keydown', event => {
    const turn = keys[event.key];
    if (!turn) return;
    event.preventDefault();
    rotate(...turn);
  }, options);
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  }, options);
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    rotate((event.clientX - pointer.x) * 0.009, (event.clientY - pointer.y) * 0.008);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, event => {
      if (event.pointerId === pointer?.id) pointer = undefined;
    }, options);
  }

  const cleanPresentation = mountPresentation(root, queueDraw);
  const resize = new ResizeObserver(queueDraw);
  resize.observe(canvas);
  updateNucleus();
  import('./fission-scene.js?v=22').then(({ createFissionScene, fissionLayout }) => {
    if (listeners.signal.aborted) return;
    drawScene = createFissionScene(canvas);
    if (!drawScene) throw new Error('Canvas unavailable');
    buildLayout = fissionLayout;
    status.hidden = true;
    layout = buildLayout(protons.valueAsNumber, neutrons);
    queueDraw();
  }).catch(error => {
    if (listeners.signal.aborted) return;
    console.error('Fisyon sahnesi', error);
    status.textContent = 'Tarayıcı fisyon sahnesini açamadı.';
  });

  return () => {
    listeners.abort();
    cleanPresentation();
    resize.disconnect();
    cancelAnimationFrame(frame);
  };
}
