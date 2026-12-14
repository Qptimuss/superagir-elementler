import { elements } from './elements.js';
import { sources } from './lessons.js';

const pSeries = [
  ['Tek 7p elektronu alt düzeyde', 'Nihonyumun bir 7p elektronu, daha düşük enerjili 7p₁/₂ düzeyinde yer alır. Üstteki 7p₃/₂ düzeyi boştur.'],
  ['Alt düzey doluyor', 'Flerovyumun iki 7p elektronu, iki elektron alabilen 7p₁/₂ düzeyini doldurur. Üstteki 7p₃/₂ düzeyi boş kalır.'],
  ['Üst düzey dolmaya başlıyor', 'Moskovyumda 7p₁/₂ düzeyi iki elektronla doludur. Üçüncü 7p elektronu, dört elektron alabilen 7p₃/₂ düzeyine yerleşir.'],
  ['Üst düzey yarı dolu', 'Livermoryumun dört 7p elektronunun ikisi alt düzeydedir. Diğer ikisi 7p₃/₂ düzeyinin kapasitesinin yarısını doldurur.'],
  ['Üst düzeyde bir boş yer kalıyor', 'Tennessinin beş 7p elektronunun ikisi alt, üçü üst düzeydedir. Üst düzey bir elektron daha alabilir.'],
  ['İki düzey de dolu', 'Oganessonun altı 7p elektronu, 7p₁/₂ düzeyini iki ve 7p₃/₂ düzeyini dört elektronla doldurur. Birlikte kapalı 7p alt kabuğunu oluştururlar.'],
];

const copernicium = {
  element: elements[111],
  initial: { label: '7s', electrons: 2, capacity: 2, position: 43 },
  levels: [{ label: '7s', electrons: 2, capacity: 2, position: 68 }],
  effect: '7s kararlılaşıyor',
  explanation: 'Kopernikyumun 7s düzeyi, görelilik hesaba katıldığında daha düşük enerjiye iner. 7s iki elektronla dolu kalır ve enerji düşüşü bu elektronların daha sıkı bağlanmasıyla ilişkilidir.',
};

const examples = new Map([copernicium, ...pSeries.map(([effect, explanation], i) => {
  const electrons = i + 1;
  const lower = Math.min(2, electrons);
  return {
    element: elements[112 + i],
    initial: { label: '7p', electrons, capacity: 6, position: 43 },
    levels: [
      { label: '7p₃/₂', electrons: electrons - lower, capacity: 4, position: 23 },
      { label: '7p₁/₂', electrons: lower, capacity: 2, position: 68 },
    ],
    effect, explanation,
  };
})].map(example => [example.element.symbol, example]));

export function energyMarkup() {
  return `<section class="panel energy-levels" aria-labelledby="energy-levels-title">
    <h2 id="energy-levels-title" tabindex="-1">Süperağır elementlerde orbital enerjileri</h2>
    <p class="note">Bir element seçerek enerji düzeylerinin görelilikle nasıl değiştiğini ve elektronların hangi düzeyleri doldurduğunu incele.</p>
    <div class="lab-toolbar">
      <label class="field">Element<select id="energy-element">${Array.from(examples.values(), ({ element: { name, symbol, z } }) =>
        `<option value="${symbol}" ${symbol === 'Fl' ? 'selected' : ''}>${name} (${symbol}, Z = ${z})</option>`).join('')}</select></label>
      <button type="button" class="primary" id="energy-play">Düzeylerin değişimini oynat</button>
    </div>
    <figure class="energy-figure">
      <div class="energy-diagram" aria-hidden="true"></div>
      <figcaption class="note" id="energy-explanation" aria-live="polite"></figcaption>
    </figure>
    <section class="energy-guide" aria-labelledby="energy-guide-title">
      <h3 id="energy-guide-title">Grafik nasıl okunur?</h3>
      <div class="energy-guide-grid">
        <p><strong>Yükseklik enerjiyi gösterir.</strong> Enerji yukarı doğru artar. Çizgilerin konumu şematiktir. Sayısal orbital enerjilerini karşılaştırmak için eV cinsinden hesaplara ihtiyaç vardır.</p>
        <p><strong>İki farklı değişim var.</strong> Kopernikyumda 7s düzeyi aşağı kayar. Nihonyumdan Oganesson’a kadar 7p örneklerinde spin-yörünge etkileşimi tek 7p düzeyini, alttaki 7p₁/₂ ve üstteki 7p₃/₂ olarak ayırır.</p>
        <p><strong>Noktalar elektronları sayar.</strong> Dolu noktalar elektronları, boş halkalar kullanılabilir yerleri gösterir. 7p₁/₂ iki, 7p₃/₂ dört elektron alabilir.</p>
      </div>
      <p class="note">Dizilimler nötr atomların temel hâlinin basitleştirilmiş gösterimidir. <a href="${sources.smits[1]}">Smits ve ark. · Relativistik atom verileri</a></p>
    </section>
  </section>`;
}

function levelMarkup({ label, electrons, capacity, position }) {
  return `<div class="energy-level${electrons ? '' : ' energy-empty'}" style="top: ${position}%">
    <div class="energy-level-label"><span>${label}</span><span class="energy-electrons">${electrons}/${capacity}</span></div>
    <div class="energy-slots">${Array.from({ length: capacity }, (_, i) => `<i${i < electrons ? ' class="occupied"' : ''}></i>`).join('')}</div>
  </div>`;
}

export function mountEnergy(root) {
  const diagram = root.querySelector('.energy-diagram');
  const element = root.querySelector('#energy-element');
  const explanation = root.querySelector('#energy-explanation');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function render() {
    const { initial, levels, effect, explanation: description } = examples.get(element.value);
    diagram.innerHTML = `<div class="energy-headings"><span>Görelilik hariç</span><span>Görelilik dahil</span></div>
      <div class="energy-plot">
        <span class="energy-axis"><span>Enerji</span></span>
        <div class="energy-connections" style="--energy-start: ${initial.position}%">
          ${levels.map(({ position, electrons }) => `<i class="energy-connection${electrons ? '' : ' energy-empty'}" style="--energy-end: ${position}%"></i>`).join('')}
        </div>
        <div class="energy-initial">${levelMarkup(initial)}</div>
        <div class="energy-result">${levels.map(levelMarkup).join('')}</div>
      </div>`;
    explanation.innerHTML = `<strong>${effect}.</strong> ${description}`;
  }

  element.addEventListener('change', render);
  root.querySelector('#energy-play').addEventListener('click', () => {
    if (motion.matches) return;
    const { initial } = examples.get(element.value);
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
