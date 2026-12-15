const orbitals = {
  s: ['s', 0, .69, 'Kesik çizginin tepesi sola kayar. s orbitalinde elektron bulma olasılığı daha küçük uzaklıklarda yoğunlaşır.'],
  p12: ['p₁/₂', 1, .75, 'p₁/₂ için çekirdeğe doğru kayma belirgindir. p₃/₂ ile iki temsil arasındaki farkı inceleyebilirsin.'],
  p32: ['p₃/₂', 1, .98, 'Bu örnekte p₃/₂ dağılımı daha az değişir. Gerçek atomlarda etkinin büyüklüğü hesap koşullarına bağlıdır.'],
  d: ['d', 2, 1.26, 'İç elektronların perdelemesi artarsa bazı d orbitalleri daha dışa yayılabilir.'],
  f: ['f', 3, 1.17, 'Bu örnekte f dağılımı daha geniş bir uzay bölgesine yayılır.'],
};

function radialMarkup(l, scale) {
  const power = 2 + l * 2;
  const rate = power + 1;
  const density = (r, s) => (r / s) ** power * Math.exp(-rate * r / s) / s;
  const maximum = density(power / rate, 1) / Math.min(1, scale) * 1.12;
  const curve = (s) => Array.from({ length: 101 }, (_, i) =>
    (44 + i * 5.7).toFixed(1) + ',' + (137 - 112 * density(i / 32, s) / maximum).toFixed(1)).join(' ');
  return `<svg class="chart-svg" viewBox="0 0 650 185" role="img" aria-label="Temsili radyal olasılık dağılımları">
    <path d="M44 19V137H614" fill="none" stroke="#847c9a"/><path d="M44 80H614" stroke="#e0dcee"/>
    <polyline points="${curve(1)}" fill="none" stroke="#5233b5" stroke-width="3"/>
    <polyline points="${curve(scale)}" fill="none" stroke="#087779" stroke-width="3" stroke-dasharray="6 4"/>
    <text x="44" y="14">Göreli olasılık yoğunluğu</text><text x="44" y="154">0</text>
    <text x="329" y="175" text-anchor="middle">Çekirdekten uzaklık · göreli ölçek</text>
  </svg>`;
}

export function radialComparisonMarkup(type, expanded) {
  const initial = Object.hasOwn(orbitals, type) ? type : 's';
  const [, degree, scale, explanation] = orbitals[initial];
  return `<details class="panel radial" id="radial-comparison" ${expanded ? 'open' : ''}>
    <summary>Radyal olasılık eğrileri</summary>
    <p class="note">Eğrinin tepesi, elektronun çekirdekten en çok hangi uzaklıkta bulunabileceğini gösterir. Eğriler temsili ölçek kullanır.</p>
    <label class="field">Eğri için orbital<select id="radial-orbital">
      ${Object.entries(orbitals).map(([key, [label]]) => `<option value="${key}" ${key === initial ? 'selected' : ''}>${label}</option>`).join('')}
    </select></label>
    <div class="legend"><span><i class="swatch"></i> Relativistik olmayan</span><span><i class="swatch theory"></i> Relativistik · kesik çizgi</span></div>
    <div id="radial-chart">${radialMarkup(degree, scale)}</div>
    <p id="orbital-explanation" class="note">${explanation}</p>
  </details>`;
}

export function mountRadialComparison(root) {
  root.querySelector('#radial-orbital').addEventListener('change', event => {
    const [, degree, scale, explanation] = orbitals[event.target.value];
    root.querySelector('#radial-chart').innerHTML = radialMarkup(degree, scale);
    root.querySelector('#orbital-explanation').textContent = explanation;
  });
}
