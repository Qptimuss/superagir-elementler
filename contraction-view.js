const startCharge = 54;
const endCharge = 118;
const fineStructure = 1 / 137.035999;
const startScale = 1.075;
const models = {
  '1s': {
    label: '1s', shell: 1,
    endScale: 0.60,
    description: '1s yüzeyi küresel kalır. Yüzey büzüldükçe içindeki noktalar sıklaşır ve titreşimleri artar.',
  },
  '2p12': {
    label: '2p₁/₂', shell: 2, endScale: 0.72,
    description: 'Büzülmeyi izlemek için 2p₁/₂, karbon modelindeki temsili 2p papyonuyla çizilir. İki lob birden çekirdeğe doğru küçülür.',
  },
};
const shieldingModels = {
  d: {
    label: 'd', endScale: 1.22, shells: ['3d', '4d', '5d', '6d'],
    shapes: [[-2, 'dₓᵧ'], [1, 'dₓ𝓏'], [-1, 'dᵧ𝓏'], [2, 'd(x²−y²)'], [0, 'd(z²)']],
  },
  f: {
    label: 'f', endScale: 1.26, shells: ['4f', '5f'],
    shapes: [[-2, 'f(xyz)'], [2, 'f(z(x²−y²))'], [0, 'f(z³)'], [1, 'f(xz²)'], [-1, 'f(yz²)'],
      [3, 'f(x(x²−3y²))'], [-3, 'f(y(3x²−y²))']],
  },
};
const percentage = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1, style: 'percent' });
const viewNames = [['combined', 'Birlikte'], ['surface', 'Yüzey'], ['dots', 'Noktalar']];

export function contractionMarkup(shielding = false) {
  const orbitals = shielding ? shieldingModels : models;
  return `<section class="contraction" aria-labelledby="contraction-heading">
    <header class="contraction-header">
      <h2 id="contraction-heading">${shielding ? 'Perdeleme ve dış orbitallerin genişlemesi' : 'İç orbitallerin büzülmesi'}</h2>
      <div class="contraction-actions">
        <div class="contraction-switch" role="group" aria-label="Gösterilecek orbital">
          ${Object.entries(orbitals).map(([key, model], index) =>
            `<button type="button" data-orbital="${key}" aria-pressed="${index === 0}">${model.label}</button>`).join('')}
        </div>
        <div class="contraction-presentation-tools" hidden>
          <button type="button" data-panel-toggle="readout" aria-controls="contraction-readout" aria-expanded="true">Hız paneli</button>
          <button type="button" data-panel-toggle="controls" aria-controls="contraction-controls" aria-expanded="true">Alt kontroller</button>
          <details class="contraction-panel-sizes">
            <summary>Boyutlar</summary>
            <div>
              <label for="contraction-readout-width">Hız paneli genişliği</label>
              <input id="contraction-readout-width" data-panel-size="readout" type="range" min="152" max="300" value="184">
              <label for="contraction-controls-height">Alt panel yüksekliği</label>
              <input id="contraction-controls-height" data-panel-size="controls" type="range" min="60" max="150" value="60">
            </div>
          </details>
        </div>
        <button type="button" data-contraction-fullscreen aria-pressed="false">Tam ekran</button>
      </div>
    </header>
    <div class="contraction-grid">
      <div class="contraction-stage">
        <div class="contraction-scene-label" aria-hidden="true"><strong data-orbital-label></strong><span data-contraction-charge>${shielding ? 'Oganesson örneği · Z = 118' : `Çekirdek yükü · Z = ${startCharge}`}</span></div>
        <canvas tabindex="0" aria-label="1s olasılık bulutunun üç boyutlu görünümü" aria-describedby="contraction-camera-hint"></canvas>
        <p class="contraction-error" role="status" hidden></p>
        <div class="contraction-camera" role="group" aria-label="Kamera">
          <button type="button" data-rotate="-1" aria-label="Kamerayı sola döndür">←</button>
          <button type="button" data-rotate="1" aria-label="Kamerayı sağa döndür">→</button>
          <button type="button" data-camera-reset>Ortala</button>
        </div>
        <p id="contraction-camera-hint">Sürükle veya ok tuşlarını kullan.</p>
      </div>
      <div class="contraction-readout-frame" id="contraction-readout"><aside class="contraction-readout">
        <div class="contraction-speed">
          <h3>${shielding ? 'Dış orbitalin göreli boyutu' : 'Tahmini elektron hızı'}</h3>
          <p class="contraction-value"></p>
          <p>${shielding ? 'Başlangıç boyutuna göre' : 'Işık hızına oranı'}</p>
          <div class="contraction-meter" aria-hidden="true"><span></span></div>
          <small>${shielding ? 'Temsili genişleme' : 'Perdelemesiz tek elektron modeli · v/c ≈ Zα/n'}</small>
        </div>
        ${shielding ? `<div class="shielding-options">
          <label class="field">Alt kabuk<select data-shell></select></label>
          <label class="field">Orbital biçimi<select data-shape></select></label>
        </div>` : ''}
        <p class="contraction-description"></p>
        <p class="contraction-note">${shielding ? 'Turkuaz iç elektron bulutu büzülürken d veya f dağılımı genişler. Model, tüm alt kabukların aynı ölçüde genişleyeceğini öngörmez.' : 'Geçişte çekirdek yükü artar. Orbitalin ölçeği ve titreşimi öğretim amaçlıdır.'}</p>
      </aside></div>
    </div>
    <div class="contraction-controls-frame" id="contraction-controls"><div><div class="contraction-controls">
      <div class="contraction-actions">
        <button type="button" class="primary" data-contraction-play>${shielding ? 'Perdelemeyi oynat' : 'Büzülmeyi oynat'}</button>
        <button type="button" data-vibration disabled>Titreşimi sürdür</button>
        <div class="contraction-switch" role="group" aria-label="Orbital görünümü">
          ${viewNames.map(([mode, label]) => `<button type="button" data-mode="${mode}" aria-pressed="${mode === 'combined'}">${label}</button>`).join('')}
        </div>
      </div>
      <div class="contraction-range">
        <label for="contraction-progress">${shielding ? 'Perdeleme geçişi' : 'Büzülme geçişi'}</label>
        <input id="contraction-progress" type="range" min="0" max="100" step="1" value="0">
        <div aria-hidden="true"><span>Başlangıç</span><span>${shielding ? 'Perdeleme artmış' : 'Büzülmüş'}</span></div>
      </div>
    </div></div></div>
  </section>`;
}

export function mountContraction(root, shielding = false) {
  const orbitals = shielding ? shieldingModels : models;
  let canvas = root.querySelector('canvas');
  const slider = root.querySelector('#contraction-progress');
  const shellSelect = root.querySelector('[data-shell]');
  const shapeSelect = root.querySelector('[data-shape]');
  const chargeLabel = root.querySelector('[data-contraction-charge]');
  const speedValue = root.querySelector('.contraction-value');
  const speedMeter = root.querySelector('.contraction-meter span');
  const play = root.querySelector('[data-contraction-play]');
  const fullscreen = root.querySelector('[data-contraction-fullscreen]');
  const presentationTools = root.querySelector('.contraction-presentation-tools');
  const panelToggles = [...presentationTools.querySelectorAll('[data-panel-toggle]')];
  const vibrationButton = root.querySelector('[data-vibration]');
  const choices = [...root.querySelectorAll('[data-orbital]')];
  const views = [...root.querySelectorAll('[data-mode]')];
  const cameraControls = [...root.querySelectorAll('.contraction-camera button')];
  const error = root.querySelector('.contraction-error');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const defaultYaw = -0.43;
  const defaultPitch = 0.17;
  const duration = 2600;
  let layer = shielding ? 'd' : '1s', mode = 'combined', progress = 0, phase = 0;
  let yaw = defaultYaw, pitch = defaultPitch;
  let scene, createScene, frame = 0, lastTime, pointer;
  let playing = false, vibrating = false;
  let displayedCharge, displayedLayer, targetReading, renderedReading;

  function orbitalScale() {
    const start = shielding ? 1 : startScale;
    const eased = progress * progress * (3 - 2 * progress);
    return start + (orbitals[layer].endScale - start) * eased;
  }

  function drawReading(elapsed) {
    const previous = renderedReading;
    if (previous === targetReading) return false;
    if (previous === undefined || reduced.matches || !scene || Math.abs(targetReading - previous) < 0.0004) {
      renderedReading = targetReading;
    } else {
      renderedReading += (targetReading - previous) * (1 - Math.exp(-elapsed / 65));
    }
    speedValue.textContent = percentage.format(renderedReading);
    const fill = shielding ? (renderedReading - 1) / (orbitals[layer].endScale - 1) : renderedReading;
    speedMeter.style.width = 100 * Math.max(0, Math.min(1, fill)) + '%';
    return renderedReading !== targetReading;
  }

  function updateReading() {
    if (shielding) {
      targetReading = orbitalScale();
      slider.setAttribute('aria-valuetext', `Başlangıç boyutuna oranı ${percentage.format(targetReading)}`);
      if (!scene || reduced.matches) drawReading(0);
      return;
    }
    const charge = Math.round(startCharge + (endCharge - startCharge) * progress);
    if (charge === displayedCharge && layer === displayedLayer) return;
    displayedCharge = charge;
    displayedLayer = layer;
    targetReading = charge * fineStructure / orbitals[layer].shell;
    chargeLabel.textContent = charge === endCharge ? `Oganesson örneği · Z = ${charge}` : `Çekirdek yükü · Z = ${charge}`;
    slider.setAttribute('aria-valuetext', `Çekirdek yükü ${charge}, ışık hızına oranı ${percentage.format(targetReading)}`);
    if (!scene || reduced.matches) drawReading(0);
  }

  function updatePlay() {
    if (reduced.matches) play.textContent = progress >= 1 ? 'Başlangıcı göster' : shielding ? 'Genişlemiş hâli göster' : 'Büzülmüş hâli göster';
    else play.textContent = playing ? 'Duraklat' : progress >= 1 ? 'Yeniden oynat' : progress ? 'Sürdür' : shielding ? 'Perdelemeyi oynat' : 'Büzülmeyi oynat';
    vibrationButton.hidden = reduced.matches;
    vibrationButton.disabled = !error.hidden || progress === 0 || playing || mode === 'surface';
    vibrationButton.textContent = vibrating ? 'Titreşimi durdur' : 'Titreşimi sürdür';
  }

  function updateModel() {
    const model = orbitals[layer];
    root.dataset.orbital = layer;
    const all = shielding && shellSelect.value === 'all';
    const filled = shielding && shapeSelect.value === 'filled';
    const label = shielding ? all ? layer + ' alt kabukları' : shellSelect.value : model.label;
    root.querySelector('[data-orbital-label]').textContent = label;
    root.querySelector('.contraction-description').textContent = all || filled
      ? 'Dolu alt kabukların toplam yoğunluğu küreseldir. Bu görünümde alt kabuklar iç içe gösterilir.'
      : shielding ? 'İç elektronlar perdelemeyi artırdığında dış orbital çekirdeğin çekimini daha zayıf hissedebilir ve genişleyebilir.'
        : model.description;
    if (shielding) shapeSelect.disabled = all;
    canvas.setAttribute('aria-label', label + ' olasılık bulutunun üç boyutlu görünümü');
    choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice.dataset.orbital === layer)));
  }

  function draw(now) {
    frame = 0;
    if (!scene || !error.hidden) return;
    const elapsed = now - (lastTime ?? now);
    lastTime = now;
    if (playing) {
      progress = Math.min(1, progress + elapsed / duration);
      slider.value = Math.round(progress * 100);
      updateReading();
      if (progress >= 1) {
        playing = false;
        vibrating = true;
        updatePlay();
      }
    }
    const movingPoints = (playing || vibrating) && mode !== 'surface';
    const frequency = shielding ? 24 - 8 * progress : (5.5 + 32 * progress) * Math.sqrt(1 / orbitals[layer].shell);
    if (movingPoints) phase += (Math.min(elapsed, 50) / 1000) * frequency;
    const speedMoving = drawReading(elapsed);
    const eased = progress * progress * (3 - 2 * progress);
    const moving = scene.draw({
      yaw, pitch, zoom: 40, mode, layer: shielding || layer === '1s' ? layer : '2p', phase,
      cloudScale: orbitalScale(), progress: eased, shell: shellSelect?.value, shape: shapeSelect?.value,
      vibration: phase ? (shielding ? 0.014 - 0.005 * eased : 0.003 + 0.021 * eased - 0.002 * eased ** 2) : 0,
    }, now);
    if (playing || movingPoints || moving || speedMoving) queueDraw();
  }

  function queueDraw() {
    if (!frame && scene && error.hidden) frame = requestAnimationFrame(draw);
  }

  function setProgress(value, manual = false) {
    if (!playing && !vibrating) lastTime = undefined;
    playing = false;
    vibrating = manual && value > 0 && !reduced.matches;
    progress = value;
    if (!vibrating) phase = 0;
    slider.value = Math.round(value * 100);
    updateReading();
    updatePlay();
    queueDraw();
  }

  function setAvailable(available, message = '') {
    error.textContent = message;
    error.hidden = available;
    for (const control of [play, slider, ...cameraControls, ...views]) control.disabled = !available;
    updatePlay();
    if (available) queueDraw();
  }

  function rotate(deltaYaw, deltaPitch) {
    if (!scene || !error.hidden) return;
    yaw += deltaYaw;
    pitch = scene.limitPitch(pitch + deltaPitch);
    queueDraw();
  }

  function resetCamera() {
    yaw = defaultYaw;
    pitch = defaultPitch;
    queueDraw();
  }

  function updateShieldingOptions() {
    const { shells, shapes } = orbitals[layer];
    shellSelect.replaceChildren(...shells.map(shell => new Option(shell, shell)), new Option('Tüm alt kabuklar', 'all'));
    shellSelect.value = shells.at(-1);
    shapeSelect.replaceChildren(...shapes.map(([order, label]) => new Option(label, order)),
      new Option('Alt kabuğun toplamı', 'filled'));
  }

  function updateFullscreen() {
    const active = document.fullscreenElement === root || root.classList.contains('contraction-expanded');
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.textContent = active ? 'Tam ekrandan çık' : 'Tam ekran';
    presentationTools.hidden = !active;
    if (!active) presentationTools.querySelector('details').open = false;
    for (const toggle of panelToggles) {
      const closed = root.classList.contains('contraction-hide-' + toggle.dataset.panelToggle);
      toggle.setAttribute('aria-expanded', String(!closed));
      root.querySelector('#' + toggle.getAttribute('aria-controls')).inert = active && closed;
    }
    queueDraw();
  }

  presentationTools.addEventListener('click', event => {
    const toggle = event.target.closest('[data-panel-toggle]');
    if (!toggle) return;
    root.classList.toggle('contraction-hide-' + toggle.dataset.panelToggle);
    updateFullscreen();
  }, options);
  presentationTools.addEventListener('input', event => {
    const size = event.target.dataset.panelSize;
    if (size) root.style.setProperty('--contraction-' + size + '-size', event.target.valueAsNumber + 'px');
  }, options);

  fullscreen.addEventListener('click', async () => {
    if (document.fullscreenElement === root) {
      await document.exitFullscreen();
    } else if (root.classList.contains('contraction-expanded')) {
      root.classList.remove('contraction-expanded');
    } else {
      try {
        await root.requestFullscreen();
      } catch {
        if (root.isConnected) root.classList.add('contraction-expanded');
      }
    }
    updateFullscreen();
  }, options);
  document.addEventListener('fullscreenchange', updateFullscreen, options);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && root.classList.contains('contraction-expanded')) {
      root.classList.remove('contraction-expanded');
      updateFullscreen();
      fullscreen.focus({ preventScroll: true });
    }
  }, options);

  choices.forEach(choice => choice.addEventListener('click', () => {
    if (layer === choice.dataset.orbital) return;
    layer = choice.dataset.orbital;
    if (shielding) updateShieldingOptions();
    updateModel();
    setProgress(0);
  }, options));

  if (shielding) {
    updateShieldingOptions();
    for (const select of [shellSelect, shapeSelect]) select.addEventListener('change', () => {
      updateModel();
      queueDraw();
    }, options);
  }

  views.forEach(view => view.addEventListener('click', () => {
    mode = view.dataset.mode;
    views.forEach(button => button.setAttribute('aria-pressed', String(button === view)));
    lastTime = undefined;
    updatePlay();
    queueDraw();
  }, options));
  vibrationButton.addEventListener('click', () => {
    vibrating = !vibrating;
    lastTime = undefined;
    updatePlay();
    queueDraw();
  }, options);

  slider.addEventListener('input', () => setProgress(slider.valueAsNumber / 100, true), options);
  play.addEventListener('click', () => {
    if (reduced.matches) {
      setProgress(progress >= 1 ? 0 : 1);
      return;
    }
    if (!playing && progress >= 1) setProgress(0);
    playing = !playing;
    vibrating = false;
    lastTime = undefined;
    updatePlay();
    queueDraw();
  }, options);
  reduced.addEventListener('change', () => setProgress(progress), options);
  root.querySelectorAll('[data-rotate]').forEach(button => button.addEventListener('click', () => {
    rotate(Number(button.dataset.rotate) * 0.28, 0);
  }, options));
  root.querySelector('[data-camera-reset]').addEventListener('click', resetCamera, options);
  const resize = new ResizeObserver(queueDraw);
  resize.observe(root.querySelector('.contraction-stage'));

  function mountScene(softwareOnly = false) {
    try {
      const hadFocus = document.activeElement === canvas;
      scene?.destroy();
      scene = createScene(canvas, softwareOnly, shielding);
      canvas = scene.canvas;
      if (hadFocus) canvas.focus({ preventScroll: true });
      pointer = undefined;
      bindCanvas();
      setAvailable(true);
    } catch (error) {
      console.error('Orbital sahnesi', error);
      setAvailable(false, 'Tarayıcı orbital sahnesini başlatamadı.');
    }
  }

  function bindCanvas() {
    canvas.addEventListener('keydown', event => {
      const movement = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 0.18], ArrowDown: [0, -0.18] }[event.key];
      if (!movement && event.key !== 'Home') return;
      event.preventDefault();
      if (movement) rotate(...movement);
      else resetCamera();
    }, options);
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || pointer || !scene || !error.hidden) return;
      pointer = event;
      canvas.setPointerCapture(event.pointerId);
    }, options);
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId !== pointer?.pointerId) return;
      rotate((event.clientX - pointer.clientX) * 0.009, (event.clientY - pointer.clientY) * 0.008);
      pointer = event;
    }, options);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(type, event => {
        if (event.pointerId === pointer?.pointerId) pointer = undefined;
      }, options);
    }

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      lastTime = undefined;
      mountScene(true);
    }, options);
  }

  updateModel();
  updateReading();
  setAvailable(false, '3B sahne yükleniyor…');
  import('./carbon-scene.js?v=8').then(({ createContractionScene }) => {
    if (listeners.signal.aborted) return;
    createScene = createContractionScene;
    mountScene();
  }).catch(error => {
    if (listeners.signal.aborted) return;
    console.error('Orbital sahnesi yüklenemedi.', error);
    setAvailable(false, 'Orbital sahnesi yüklenemedi. Sayfayı yenileyip tekrar dene.');
  });

  return () => {
    listeners.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    scene?.destroy();
  };
}
