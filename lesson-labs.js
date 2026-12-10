const activities = {
  'dolayli-etki': [
    ['Çekirdeğin çekimini gör', 'Pozitif çekirdek, gösterilen dış elektronu kendine çeker. Ok çekimin yönünü ve şemadaki göreli gücünü gösteriyor.'],
    ['İç elektronları ekle', 'İç elektronların itmesi çekirdeğe doğru olan net çekimi azaltır. Dış elektronun hissettiği çekimin bu şekilde azalmasına perdeleme denir.'],
    ['İç bulutu büz', 'İç dağılım çekirdeğe yaklaşınca negatif yükün daha büyük kısmı dış elektronun bulunduğu bölgenin iç tarafında kalabilir. Çekim biraz daha zayıflarsa bazı d ve f orbitalleri daha dışa yayılabilir.'],
  ],
  'relativistik-etkiler': [
    ['Tek p düzeyiyle başla', 'Spin-yörünge etkisini hesaba katmadan p alt kabuğu tek çizgiyle gösterilir. Dikey eksende yukarı çıktıkça enerji artar.'],
    ['Spin-yörünge etkisini ekle', 'Spin ile orbitalin açısal momentumu birleştiğinde iki enerji düzeyi ortaya çıkar. p₁/₂ en fazla iki, p₃/₂ en fazla dört elektron alır.'],
    ['Daha ağır bir atom düşün', 'Daha ağır bir atomda enerji farkı büyüyebilir. p₁/₂ düzeyi daha düşük enerjide kaldığında buradaki elektronları bağ yapmaya katmak daha zor olabilir.'],
  ],
  'kararlilik-adasi': [
    ['İzotopları haritaya koy', 'Her nokta bir proton ve nötron birleşimidir. Aynı yatay sıradaki çekirdekler aynı elementin farklı izotoplarıdır. Örnek noktalar haritayı okumayı öğretir.'],
    ['Nötron sayısını değiştir', 'Yatay ok aynı proton sayısında kalıp daha çok nötron eklemeyi gösterir. N=184, pek çok modelde nötron kabuğunun dolabileceği bir bölgedir.'],
    ['Tahmin bölgesini aç', 'Kesikli alan, bazı çekirdeklerin çevrelerindekilere göre daha uzun yaşayabileceği öngörüsünü gösterir. Bu bir ölçüm haritası değildir. Adanın yeri ve yarı ömürler modele göre değişir.'],
  ],
  'dirac-fock': [
    ['İlk tahmini yap', 'Hesap, elektronların dağılımları için başlangıç tahminleriyle başlar. Örneğin her elektronun çekirdek çevresinde tek başına nasıl dağılacağını tahmin edebilirsin.'],
    ['Ortalama alanı kullan', 'Çekirdeğin çekimi ve diğer elektronların dağılımı birlikte her elektronun hissettiği alanı belirler. Dirac denklemi bu alanda elektronun dağılımını yeniden hesaplamak için kullanılır.'],
    ['Tahmini sonuçla karşılaştır', 'Yeni dağılım alanı değiştirir. Önemli bir fark kalmışsa hesap yeniden başlar. Sonuçlar artık yeterince az değişiyorsa buna kendiyle tutarlı çözüm denir.'],
  ],
};

function drawing(id, step) {
  let content;
  if (id === 'dolayli-etki') {
    const x = step === 2 ? 289 : 252;
    content = `
      ${step ? `<circle cx="88" cy="86" r="${step === 2 ? 31 : 47}" fill="#d6ccf5" stroke="#7253b9" stroke-dasharray="4 3"/><text x="88" y="28" text-anchor="middle">İç elektron bulutu</text>` : ''}
      <circle cx="88" cy="86" r="16" fill="#5233b5"/><text x="88" y="91" text-anchor="middle" style="fill:#fff">+</text>
      <text x="88" y="151" text-anchor="middle">Çekirdek</text>
      <path d="M${x - 23} 86H${step === 0 ? 122 : step === 1 ? 165 : 222}" stroke="#6b46af" stroke-width="${5-step}" marker-end="url(#step-arrow)"/>
      <circle cx="${x}" cy="86" r="13" fill="#087779"/><text x="${x}" y="91" text-anchor="middle" style="fill:#fff">−</text>
      <text x="${x}" y="151" text-anchor="middle">Dış elektron</text>`;
  } else if (id === 'relativistik-etkiler') {
    const gap = step === 1 ? 20 : 45;
    content = `<path d="M43 151V24" stroke="#62548a" marker-end="url(#step-arrow)"/>
      <text x="13" y="110" transform="rotate(-90 13 110)">Enerji</text>
      <path d="M75 87h90" stroke="#5233b5" stroke-width="3"/><text x="110" y="77">p</text>
      ${step ? `<path d="M165 87 248 ${87-gap}m-83 ${gap} 83 ${gap}" fill="none" stroke="#766591" stroke-dasharray="4 4"/>
      <path d="M248 ${87-gap}h80m-80 ${gap*2}h80" stroke="#087779" stroke-width="3"/>
      <text x="278" y="${78-gap}">p₃/₂</text><text x="278" y="${103+gap}">p₁/₂</text>` : ''}`;
  } else if (id === 'dirac-fock') {
    const labels = ['İlk tahmin', 'Ortalama alan', 'Yeni dağılım'];
    content = labels.map((text, index) => `<rect x="${10+116*index}" y="56" width="107" height="45" rx="8"
      fill="${step === index ? '#d5c7f7' : '#fff'}" stroke="#7253b9"/>
      <text x="${63+116*index}" y="83" text-anchor="middle">${text}</text>`).join('') +
      (step === 2 ? '<path d="M296 109v27H64v-27" fill="none" stroke="#7253b9" marker-end="url(#step-arrow)"/><text x="180" y="157" text-anchor="middle">Değişim varsa yinele</text>' : '');
  } else {
    content = `<path d="M56 24V142H354" fill="none" stroke="#62548a"/>
      <text x="15" y="122" transform="rotate(-90 15 122)">Proton sayısı (Z)</text>
      <text x="245" y="175">Nötron sayısı (N)</text>
      ${step > 1 ? '<ellipse cx="277" cy="70" rx="49" ry="34" fill="#d4c5f6" stroke="#5233b5" stroke-dasharray="4 3"/><text x="277" y="75" text-anchor="middle">Tahmin bölgesi</text>' : ''}
      ${[[101,113],[126,98],[151,98],[176,98],[130,122],[164,115]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#5233b5"/>`).join('')}
      ${step ? '<path d="M185 98H273" stroke="#087779" stroke-width="3" marker-end="url(#step-arrow)"/><path d="M277 104v38" stroke="#5233b5" stroke-dasharray="4 3"/><text x="267" y="158">184</text>' : ''}`;
  }
  return `<svg class="diagram" viewBox="0 0 365 182" aria-hidden="true">
    <defs><marker id="step-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 5 2.5 0 5Z" fill="#5233b5"/></marker></defs>
    ${content}</svg>`;
}

export function lessonActivity(id) {
  if (!activities[id]) return '';
  return `<div class="lesson-activity"><div data-step-picture></div>
    <div class="step-body"><p class="step-counter"></p>
    <div class="step-explanation" aria-live="polite"><strong data-step-title></strong><p data-step-copy></p></div>
    <div class="step-buttons"><button type="button" data-step-back>Önceki</button><button class="primary" type="button" data-step-next>Sonraki adım</button></div>
    <small>Şematik gösterim</small></div></div>`;
}

export function mountActivity(root, id) {
  const steps = activities[id];
  if (!steps) return;
  let step = 0;
  const get = selector => root.querySelector(selector);
  const previous = get('[data-step-back]'), next = get('[data-step-next]');
  function update() {
    const [title, copy] = steps[step];
    get('[data-step-picture]').innerHTML = drawing(id, step);
    get('.step-counter').textContent = `Adım ${step + 1} / ${steps.length}`;
    get('[data-step-title]').textContent = title;
    get('[data-step-copy]').textContent = copy;
    previous.disabled = step === 0;
    next.textContent = step === steps.length - 1 ? 'Başa dön' : 'Sonraki adım';
  }
  previous.addEventListener('click', () => { step--; update(); });
  next.addEventListener('click', () => { step = (step + 1) % steps.length; update(); });
  update();
}
