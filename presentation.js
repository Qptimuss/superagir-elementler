export function presentationMarkup(prefix, label) {
  return `<div class="contraction-presentation-tools" hidden>
          <button type="button" data-panel-toggle="readout" aria-controls="${prefix}-readout" aria-expanded="true">${label}</button>
          <button type="button" data-panel-toggle="controls" aria-controls="${prefix}-controls" aria-expanded="true">Alt kontroller</button>
          <details class="contraction-panel-sizes">
            <summary>Boyutlar</summary>
            <div>
              <label for="${prefix}-readout-width">${label} genişliği</label>
              <input id="${prefix}-readout-width" data-panel-size="readout" type="range" min="152" max="300" value="184">
              <label for="${prefix}-controls-height">Alt panel yüksekliği</label>
              <input id="${prefix}-controls-height" data-panel-size="controls" type="range" min="60" max="150" value="60">
            </div>
          </details>
        </div>
        <button type="button" data-contraction-fullscreen aria-pressed="false">Tam ekran</button>`;
}

export function mountPresentation(root, redraw) {
  const fullscreen = root.querySelector('[data-contraction-fullscreen]');
  const presentationTools = root.querySelector('.contraction-presentation-tools');
  const panelToggles = [...presentationTools.querySelectorAll('[data-panel-toggle]')];
  const listeners = new AbortController();
  const options = { signal: listeners.signal };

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
    redraw();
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

  return () => {
    listeners.abort();
    if (document.fullscreenElement === root) document.exitFullscreen().catch(() => {});
    root.classList.remove('contraction-expanded');
  };
}
