import { sources } from './lessons.js';

const examples = {
  Fl: {
    name: 'Flerovyum (Fl, Z = 114)',
    initial: { label: '7p', filled: true, position: 43 },
    levels: [
      { label: '7p₃/₂', filled: false, position: 23 },
      { label: '7p₁/₂', filled: true, position: 68 },
    ],
    effect: '7p iki düzeye ayrılıyor',
    explanation: 'Temel hâlin basitleştirilmiş gösteriminde iki elektron, daha düşük enerjili 7p₁/₂ düzeyini doldurur. 7p₃/₂ boş kalır.',
  },
  Cn: {
    name: 'Kopernikyum (Cn, Z = 112)',
    initial: { label: '7s', filled: true, position: 43 },
    levels: [{ label: '7s', filled: true, position: 68 }],
    effect: '7s kararlılaşıyor',
    explanation: 'Görelilik dahil edildiğinde 7s düzeyinin enerjisi düşer. İki elektron yine aynı düzeydedir.',
  },
};

export function energyMarkup() {
  return `<section class="panel energy-levels" aria-labelledby="energy-levels-title">
    <h2 id="energy-levels-title" tabindex="-1">Süperağır elementlerde orbital enerjileri</h2>
    <div class="lab-toolbar">
      <label class="field">Element<select id="energy-element">${Object.entries(examples).map(([symbol, { name }]) => `<option value="${symbol}">${name}</option>`).join('')}</select></label>
      <button type="button" class="primary" id="energy-play">Düzeylerin değişimini oynat</button>
    </div>
    <figure class="energy-figure">
      <div class="energy-diagram" aria-hidden="true"></div>
      <figcaption class="note" id="energy-explanation" aria-live="polite"></figcaption>
    </figure>
    <p class="note">Şematik gösterim · ölçekli değildir. ↑↓ iki elektronu gösterir. <a href="${sources.smits[1]}">Relativistik etkilerin kaynağı</a></p>
  </section>`;
}

function levelMarkup({ label, filled, position }) {
  return `<div class="energy-level${filled ? '' : ' energy-empty'}" style="top: ${position}%">
    <div class="energy-level-label"><span>${label}</span><span class="energy-electrons">${filled ? '↑↓' : 'Boş'}</span></div>
  </div>`;
}

export function mountEnergy(root) {
  const diagram = root.querySelector('.energy-diagram');
  const element = root.querySelector('#energy-element');
  const explanation = root.querySelector('#energy-explanation');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function render() {
    const { initial, levels, effect, explanation: description } = examples[element.value];
    diagram.innerHTML = `<div class="energy-headings"><span>Görelilik hariç</span><span>Görelilik dahil</span></div>
      <div class="energy-plot">
        <span class="energy-axis"><span>Enerji</span></span>
        <div class="energy-connections" style="--energy-start: ${initial.position}%">
          ${levels.map(({ position, filled }) => `<i class="energy-connection${filled ? '' : ' energy-empty'}" style="--energy-end: ${position}%"></i>`).join('')}
        </div>
        <div class="energy-initial">${levelMarkup(initial)}</div>
        <div class="energy-result">${levels.map(levelMarkup).join('')}</div>
      </div>`;
    explanation.innerHTML = `<strong>${effect}.</strong> ${description}`;
  }

  element.addEventListener('change', render);
  root.querySelector('#energy-play').addEventListener('click', () => {
    if (motion.matches) return;
    const { initial } = examples[element.value];
    const connections = diagram.querySelector('.energy-connections');
    for (const animation of connections.getAnimations()) animation.cancel();
    connections.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 820, easing: 'ease-out' });
    for (const line of diagram.querySelectorAll('.energy-result .energy-level')) {
      for (const animation of line.getAnimations()) animation.cancel();
      line.animate([{ top: `${initial.position}%` }, { top: line.style.top }], { duration: 820, easing: 'ease-out' });
    }
  });
  render();
}
