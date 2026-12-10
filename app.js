import { chapters, lessons, sources, startingPoints } from './lessons.js';
import { mountLab, mountPlate, orbitals } from './orbitals.js';
import { mountData } from './data-view.js';
import { mountShapes, shapesMarkup } from './orbital-shapes.js';

const main = document.querySelector('main');
const order = (i) => String(i + 1).padStart(2, '0');
const lessonURL = (i) => '#/ders/' + lessons[i].id;
const sourceItem = (key) => `<li><a href="${sources[key][1]}">${sources[key][0]}</a></li>`;
const icons = {
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  wave: 'M2 12h4l3-7 5 14 3-7h5',
  in: 'M4 4l5 5M4 9h5V4m11 16-5-5m5 0h-5v5M12 12h.01',
  out: 'm9 9-5-5m0 5V4h5m6 11 5 5m0-5v5h-5M12 12h.01',
  loop: 'M20 9A8 8 0 0 0 6 6L4 8m0-5v5h5m-5 7a8 8 0 0 0 14 3l2-2m0 5v-5h-5',
  island: 'M3 17h18M4 14l4-5 4 3 3-7 5 9M7 20h10',
  collision: 'M2 12h5m10 0h5M5 9l3 3-3 3m14-6-3 3 3 3M12 4v4m0 8v4',
  limit: 'M3 4v16h18M6 7c7 0 9 3 11 11M6 15h14',
  compare: 'M4 8h16m-4-4 4 4-4 4m4 4H4m4-4-4 4 4 4',
};
function icon(name) {
  return `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg></span>`;
}

function home() {
  main.innerHTML = `<div class="container">
    <section class="hero">
      <div><h1>Süperağır<br>elementler</h1>
      <p>Çekirdek yükü büyüdükçe elektronlar nasıl davranır? Periyodik tablonun ötesini dersler, orbital modelleri ve atom verileriyle keşfet.</p>
      <a class="button primary" href="${lessonURL(0)}">Derse başla <span aria-hidden="true">→</span></a></div>
      <a class="hero-graphic" href="#/ders/dogrudan-etki">
        <div class="plates"><canvas id="hero-orbital" role="img" aria-label="Aynı ölçekte iki s orbital bulutu. Sağdaki relativistik temsil daha dar.">Büzülme örneğinde orbital dağılımı çekirdeğe yaklaşır.</canvas></div>
        <div class="plate-foot"><strong>s orbitali · Temsili karşılaştırma</strong><span>Büzülmeyi incele <span aria-hidden="true">↗</span></span></div>
      </a>
    </section>
    <section class="topics" aria-labelledby="topics-title">
      <div class="topics-heading"><h2 id="topics-title">Konular</h2><span>10 ders</span></div>
      ${chapters.map((chapter, ci) => `<section class="chapter"><h3>${chapter}</h3><ol>
        ${lessons.map((lesson, i) => lesson.chapter !== ci ? '' : `<li><a class="lesson-card" href="${lessonURL(i)}">${icon(lesson.icon)}
          <span><strong>${lesson.title}</strong><small>${lesson.intro}</small></span><span class="order" aria-label="Ders ${i + 1}">${order(i)}</span>
        </a></li>`).join('')}</ol></section>`).join('')}
    </section>
  </div>`;
  return mountPlate(main.querySelector('#hero-orbital'), 's');
}

const diagrams = {
  spin: `<svg class="diagram" viewBox="0 0 390 218" role="img" aria-label="Şematik enerji diyagramı. p düzeyi, daha düşük enerjili p bir bölü iki ve daha yüksek enerjili p üç bölü iki olarak ayrılıyor.">
    <path d="M41 183V31l-5 8m5-8 5 8" fill="none" stroke="#62548a"/>
    <path d="M78 108h82m116-53h80m-80 106h80" fill="none" stroke="#5233b5" stroke-width="3"/>
    <path d="M160 108l116-53m-116 53 116 53" fill="none" stroke="#8e7fb6" stroke-dasharray="5 5"/>
    <text x="119" y="98" text-anchor="middle">p</text><text x="314" y="45" text-anchor="middle">p₃/₂</text>
    <text x="314" y="151" text-anchor="middle">p₁/₂</text><text x="16" y="115" transform="rotate(-90 16 115)">Enerji</text>
    <text x="121" y="198" text-anchor="middle">Ayrılma öncesi</text><text x="308" y="198" text-anchor="middle">Ayrılmış düzeyler</text>
  </svg>`,
  island: `<svg class="diagram" viewBox="0 0 390 218" role="img" aria-label="Şematik proton ve nötron haritası. Nötron sayısı 184 yakınındaki tahmin alanı kesik çizgiyle işaretli.">
    <defs><pattern id="map-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#cec1ed"/></pattern></defs>
    <path d="M48 20V181H362" fill="none" stroke="#62548a"/><rect x="49" y="20" width="300" height="160" fill="url(#map-grid)"/>
    <ellipse cx="264" cy="77" rx="68" ry="38" fill="#ded3fb" stroke="#5233b5" stroke-dasharray="5 4"/>
    <path d="M264 26v155" stroke="#5233b5" stroke-dasharray="3 5"/>
    <text x="264" y="80" text-anchor="middle">Tahmin bölgesi</text><text x="264" y="196" text-anchor="middle">184</text>
    <text x="196" y="211" text-anchor="middle">Nötron sayısı (N)</text><text x="15" y="112" transform="rotate(-90 15 112)">Proton sayısı (Z)</text>
  </svg>`,
  limit: `<svg class="diagram" viewBox="0 0 390 218" role="img" aria-label="Şematik enerji grafiğinde 1s düzeyi Z yaklaşık 172–173 iken negatif enerji sürekliliğine giriyor.">
    <path d="M42 20V174H362" fill="none" stroke="#62548a"/><rect x="43" y="131" width="318" height="42" fill="#ddd1f8"/>
    <path d="M43 131h318M287 132v41" stroke="#5233b5" stroke-dasharray="5 5"/>
    <path d="M54 37C165 50 218 72 287 131S335 153 357 158" fill="none" stroke="#5233b5" stroke-width="3"/>
    <text x="57" y="28">1s düzeyi</text><text x="54" y="120">−mₑc²</text>
    <text x="54" y="154">Negatif enerji sürekliliği</text><text x="289" y="193" text-anchor="middle">≈172–173</text>
    <text x="192" y="210" text-anchor="middle">Atom numarası (Z)</text><text x="15" y="112" transform="rotate(-90 15 112)">Enerji</text>
  </svg>`,
};

function lessonPage(index) {
  const l = lessons[index];
  const content = l.orbital
    ? `<div class="plates"><canvas id="lesson-plate" role="img" aria-label="Orbitalin relativistik ve relativistik olmayan temsilleri"></canvas></div>
       <div class="figure-labels"><span>Relativistik olmayan</span><span>Relativistik</span></div>`
    : diagrams[l.diagram] || `<ol class="figure-steps">${l.visual[1].map((label) => `<li>${label}</li>`).join('')}</ol>`;
  main.innerHTML = `<article class="page container">
    <div class="breadcrumbs"><a href="#/">Konular</a><span aria-hidden="true">/</span><span>Ders ${index + 1} / ${lessons.length}</span></div>
    <header class="page-head"><h1>${l.title}</h1><p>${l.intro}</p></header>
    <div class="lesson-layout"><div class="lesson-copy">
      ${[startingPoints[l.id], ...l.sections].map(([title, copy]) => `<section><h2>${title}</h2><p>${copy}</p></section>`).join('')}
      <details class="plain-details"><summary>Biraz daha derine in</summary><p>${l.detail}</p></details>
      <section class="question"><h2>Düşün ve yanıtla</h2><p>${l.question[0]}</p><details><summary>Örnek yanıt</summary><p>${l.question[1]}</p></details></section>
      <details class="refs"><summary>Dersin kaynakları</summary><ul>${l.refs.map(sourceItem).join('')}</ul></details>
    </div><aside>
      <figure class="lesson-figure">${content}<figcaption>${l.visual[0]}</figcaption></figure>
      ${l.link ? `<a class="button lesson-link" href="${l.link[0]}">${l.link[1]} <span aria-hidden="true">→</span></a>` : ''}
    </aside></div>
    <nav class="lesson-actions" aria-label="Dersler arasında geçiş">
      <a class="button" href="${index ? lessonURL(index - 1) : '#/'}">← ${index ? 'Önceki ders' : 'Tüm konular'}</a>
      <a class="button primary" href="${index < lessons.length - 1 ? lessonURL(index + 1) : '#/veri'}">${index < lessons.length - 1 ? 'Sonraki ders' : 'Veri Keşfi'} →</a>
    </nav>
  </article>`;
  if (l.orbital) return mountPlate(main.querySelector('#lesson-plate'), l.orbital);
}

function labPage(type) {
  main.innerHTML = `<div class="container page">
    <div class="breadcrumbs"><a href="#/">Konular</a><span aria-hidden="true">/</span><span>Orbital Laboratuvarı</span></div>
    <header class="page-head"><h1>Orbital Laboratuvarı</h1><p>Önce orbitallerin şekillerine bak, sonra güçlü çekirdek çekiminin dağılımı nasıl değiştirebildiğini incele.</p></header>
    <button type="button" class="lesson-link" id="jump-compare">Büzülme ve genişlemeyi karşılaştır ↓</button>
    ${shapesMarkup()}
    <section class="relativity-lab" aria-labelledby="relativity-title">
    <h2 id="relativity-title" tabindex="-1">Büzülme ve genişleme</h2>
    <p class="note">İki çizim aynı ölçeği kullanır. Soldaki, görelilik hesaba katılmadığında kullanılan temsildir. Sağdaki, görelilik dahil edildiğinde dağılımın nasıl değişebileceğini gösterir. Buradaki p₁/₂ ve p₃/₂ adları enerji düzeylerini ayırır. Yukarıdaki pₓ, pᵧ ve p𝓏 adları ise şeklin uzaydaki yönünü belirtir.</p>
    <div class="lab-toolbar">
      <label class="field">Orbital<select id="orbital-type">${Object.entries(orbitals).map(([key, [label]]) => `<option value="${key}" ${key === type ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      <label class="field">Görünüm<select id="view-mode"><option value="3d">3B bulut ve eğri</option><option value="2d">Yalnızca 2B eğri</option></select></label>
      <button id="play" class="primary" type="button">Geçişi oynat</button><button id="reset-orbital" type="button">Görünümü sıfırla</button>
    </div>
    <div class="lab-cards">
      ${['Relativistik olmayan', 'Relativistik'].map((label) => `<figure><canvas tabindex="0" class="interactive" aria-label="${label} olasılık bulutu. Ok tuşları döndürür." aria-describedby="lab-instructions">2B olasılık eğrisine geçerek karşılaştır.</canvas><figcaption>${label}</figcaption></figure>`).join('')}
    </div>
    <p id="lab-instructions" class="note">Bulutu sürükle veya ok tuşlarıyla döndür. Her iki model birlikte hareket eder.</p>
    <div class="lab-toolbar">
      <label class="field grow">Geçiş<input id="orbital-progress" type="range" min="0" max="100" value="100"></label>
      <label class="field grow">Yakınlaştırma<input id="zoom" type="range" min="55" max="160" value="100"></label>
    </div>
    <section class="panel radial"><h3>Çekirdekten uzaklığa göre olasılık</h3>
      <p class="note">Yatay eksende sağa doğru gittikçe çekirdekten uzaklaşırsın. Eğrinin tepesi, elektronun en çok hangi uzaklık civarında bulunabileceğini gösterir. Tepe sola kayarsa dağılım çekirdeğe yaklaşır.</p>
      <div class="legend"><span><i class="swatch"></i> Relativistik olmayan</span><span><i class="swatch theory"></i> Relativistik · kesik çizgi</span></div>
      <div id="radial-chart"></div><p id="orbital-explanation" class="note"></p>
      <p class="note">Eğri ve bulut öğretim amaçlı temsillerdir. Ölçek değişimi örnek amaçlıdır. Noktalar elektron bulma olasılığını gösterir.</p>
    </section></section>
    <div class="quick-actions lesson-link"><a class="button" href="#/ders/${['d', 'f'].includes(type) ? 'dolayli-etki' : 'dogrudan-etki'}">İlgili derse git</a>
      <a class="button" href="#/veri/karsilastir/82/114">Pb ve Fl verilerini karşılaştır →</a></div>
  </div>`;
  main.querySelector('#jump-compare').addEventListener('click', () => {
    const heading = main.querySelector('#relativity-title');
    heading.focus();
    heading.scrollIntoView();
  });
  main.querySelector('#orbital-type').addEventListener('change', (e) => { location.hash = '#/laboratuvar/' + e.target.value; });
  const cleanShapes = mountShapes(main);
  const cleanLab = mountLab(main, type);
  if (location.hash.split('/')[2]) requestAnimationFrame(() => main.querySelector('#relativity-title')?.scrollIntoView());
  return () => { cleanLab(); cleanShapes(); };
}

function sourcePage() {
  main.innerHTML = `<article class="container page"><h1>Kaynaklar ve yöntem</h1>
    <div class="lesson-copy source-copy">
      <p>İlk 118 elementin kimliği IUPAC tablosuna dayanır. NIST ASD nötr atom sorgusu 1–108 için temel hâl kabuk bilgisi ve mevcut birinci iyonlaşma enerjilerini sağlar. Bu enerjiler kaynağın parantez işaretlerine göre deneysel temelli, yarı ampirik veya teorik olarak sınıflandırılır. 109–118 için yayımlanmış teorik değerler kullanılır. [No], 102 elektronlu nobelyum çekirdek diziliminin kısaltmasıdır.</p>
      <p class="note">119–172 için nötr dizilimler Fricke ve Soff (1977), Tablo I’den gelir. Blok şeması Pyykkö (2011), Şekil 3’ün bloklar halinde düzenlenmiş gösterimidir. İyon örnekleri Pyykkö’nün tablolarındaki kısa gösterimle yüklerine göre listelenir. 121’in birinci iyonlaşma enerjisi Pyykkö’nün nötr hesabından çevrilmiştir.</p>
      <p class="note">3B bulutlar ve radyal eğriler nitel karşılaştırma için hazırlanmıştır. Dirac–Fock hesaplamasının sayısal çıktısı olarak kullanılmaz.</p>
      <ul class="source-list">${Object.keys(sources).map(sourceItem).join('')}</ul>
    </div></article>`;
}

let cleanup;
let first = true;
function render() {
  if (location.hash && !location.hash.startsWith('#/')) return;
  const activeField = document.activeElement?.id;
  cleanup?.();
  cleanup = undefined;
  const [page, arg, id, other] = location.hash.slice(2).split('/');
  const index = lessons.findIndex((l) => l.id === arg);
  const navKey = page === 'laboratuvar' ? 'lab' : page === 'veri' ? 'data' : ['', 'ders'].includes(page) ? 'home' : '';
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === navKey) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  if (!page) cleanup = home();
  else if (page === 'ders' && index >= 0) cleanup = lessonPage(index);
  else if (page === 'laboratuvar') cleanup = labPage(Object.hasOwn(orbitals, arg) ? arg : 's');
  else if (page === 'veri') mountData(main, arg, id, other);
  else if (page === 'kaynaklar') sourcePage();
  else main.innerHTML = '<div class="container not-found"><h1>Sayfa bulunamadı</h1><a href="#/">Konulara dön</a></div>';
  document.title = main.querySelector('h1').textContent + ' · Orbital Atlas';
  if (!first) {
    const replacement = ['orbital-type', 'compare-a', 'compare-b'].includes(activeField) && document.getElementById(activeField);
    if (replacement) replacement.focus({ preventScroll: true });
    else {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }
  first = false;
}

document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
window.addEventListener('hashchange', render);
render();
