import { chapters, lessons, sources, startingPoints } from './lessons.js?v=22';
import { mountRadialComparison, radialComparisonMarkup } from './orbitals.js?v=9';
import { mountData } from './data-view.js?v=21';
import { mountShapes, shapesMarkup } from './orbital-shapes.js?v=9';
import { lessonActivity, mountActivity } from './lesson-labs.js?v=9';
import { contractionMarkup, mountContraction } from './contraction-view.js?v=9';
import { fissionMarkup, mountFission } from './fission-view.js?v=22';
import { mountPeriodicTables, periodicURL } from './periodic-tables.js?v=16';
import { energyMarkup, mountEnergy } from './orbital-energy.js?v=17';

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
      <div class="hero-simulations">
        <a class="hero-graphic" href="#/ders/dogrudan-etki">
          <img src="./assets/buzulme.webp" width="640" height="371" alt="">
          <span>Büzülmeyi incele <span aria-hidden="true">↗</span></span>
        </a>
        <a class="hero-graphic" href="#/ders/dolayli-etki">
          <img src="./assets/perdeleme.webp" width="640" height="371" alt="">
          <span>Perdelemeyi incele <span aria-hidden="true">↗</span></span>
        </a>
      </div>
    </section>
    <section class="topics" aria-labelledby="topics-title">
      <div class="topics-heading"><h2 id="topics-title">Konular</h2><span>10 ders</span></div>
      ${chapters.map((chapter, ci) => `<section class="chapter"><h3>${chapter}</h3><ol>
        ${lessons.map((lesson, i) => lesson.chapter !== ci ? '' : `<li><a class="lesson-card" href="${lessonURL(i)}">${icon(lesson.icon)}
          <span><strong>${lesson.title}</strong><small>${lesson.intro}</small></span><span class="order" aria-label="Ders ${i + 1}">${order(i)}</span>
        </a></li>`).join('')}</ol></section>`).join('')}
    </section>
  </div>`;
}

const diagrams = {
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
  const contraction = l.id === 'dogrudan-etki';
  const shielding = l.id === 'dolayli-etki';
  const fission = l.id === 'uretim';
  const activity = lessonActivity(l.id);
  const content = activity || diagrams[l.diagram] || (l.visual?.[1]
    ? `<ol class="figure-steps">${l.visual[1].map(label => `<li>${label}</li>`).join('')}</ol>` : '');
  main.innerHTML = `<article class="page container">
    <div class="breadcrumbs"><a href="#/">Konular</a><span aria-hidden="true">/</span><span>Ders ${index + 1} / ${lessons.length}</span></div>
    <header class="page-head"><h1>${l.title}</h1><p>${l.intro}</p></header>
    ${fission ? fissionMarkup() : contraction || shielding ? contractionMarkup(shielding) : ''}
    <div class="lesson-layout"><div class="lesson-copy">
      ${[startingPoints[l.id], ...l.sections].map(([title, copy]) => `<section><h2>${title}</h2><p>${copy}</p></section>`).join('')}
      <details class="plain-details"><summary>Biraz daha derine in</summary><p>${l.detail}</p></details>
      <section class="question"><h2>Düşün ve yanıtla</h2><p>${l.question[0]}</p><details><summary>Örnek yanıt</summary><p>${l.question[1]}</p></details></section>
      <details class="refs"><summary>Dersin kaynakları</summary><ul>${l.refs.map(sourceItem).join('')}</ul></details>
    </div><aside>
      ${content ? `<figure class="lesson-figure">${content}<figcaption>${l.visual[0]}</figcaption></figure>` : ''}
      ${l.link ? `<a class="button lesson-link" href="${l.link[0]}">${l.link[1]} <span aria-hidden="true">→</span></a>` : ''}
      ${l.id === 'grup-benzerligi' ? '<a class="button lesson-link" href="#/laboratuvar/enerji">Orbital enerji diyagramını aç →</a>' : ''}
    </aside></div>
    <nav class="lesson-actions" aria-label="Dersler arasında geçiş">
      <a class="button" href="${index ? lessonURL(index - 1) : '#/'}">← ${index ? 'Önceki ders' : 'Tüm konular'}</a>
      <a class="button primary" href="${index < lessons.length - 1 ? lessonURL(index + 1) : '#/veri'}">${index < lessons.length - 1 ? 'Sonraki ders' : 'Veri Keşfi'} →</a>
    </nav>
  </article>`;
  if (activity) mountActivity(main, l.id);
  if (contraction || shielding) return mountContraction(main.querySelector('.contraction'), shielding);
  if (fission) return mountFission(main.querySelector('.fission'));
}

function labPage(type, section) {
  const shielding = ['perdeleme', 'd', 'f'].includes(type);
  const contraction = ['buzulme', 's', 'p12', 'p32'].includes(type);
  const energy = type === 'enerji';
  const shapes = !shielding && !contraction && !energy;
  const selected = energy ? 'enerji' : shapes ? 'sekiller' : shielding ? 'perdeleme' : 'buzulme';
  const radial = section === 'radyal' || type === 'p32';
  const radialType = type === 'perdeleme' ? 'd' : type;
  main.innerHTML = `<div class="container page">
    <div class="breadcrumbs"><a href="#/">Konular</a><span aria-hidden="true">/</span><span>Orbital Laboratuvarı</span></div>
    <header class="page-head"><h1>Orbital Laboratuvarı</h1><p>Orbital biçimlerini keşfet, büzülmeyi ve perdelemeyi üç boyutlu modellerle incele.</p></header>
    <nav class="tabs" aria-label="Laboratuvar bölümleri">
      ${[['sekiller','Orbital şekilleri'], ['buzulme','Büzülme'], ['perdeleme','Perdeleme'], ['enerji','Orbital enerji diyagramı']].map(([key, label]) =>
        `<a href="#/laboratuvar${key === 'sekiller' ? '' : '/' + key}" ${key === selected ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    ${energy ? energyMarkup() : shapes ? shapesMarkup() : contractionMarkup(shielding) + radialComparisonMarkup(radialType, radial)}
    <a class="button lesson-link" href="${shapes ? '#/periyodik-tablolar' : energy ? '#/ders/grup-benzerligi' : shielding ? '#/ders/dolayli-etki' : '#/ders/dogrudan-etki'}">
      ${shapes ? 'Periyodik tabloları incele' : 'İlgili derse git'} <span aria-hidden="true">→</span>
    </a>
  </div>`;
  if (energy) return mountEnergy(main);
  const scene = main.querySelector('.contraction');
  if (shapes) return mountShapes(scene);
  mountRadialComparison(main);
  if (radial) {
    const chart = main.querySelector('#radial-comparison');
    requestAnimationFrame(() => chart.scrollIntoView());
  }
  const initialLayer = shielding ? (type === 'f' ? 'f' : 'd') : (type === 'p12' || type === 'p32' ? '2p12' : '1s');
  return mountContraction(scene, shielding, initialLayer);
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
const navigation = { '': 'home', ders: 'home', laboratuvar: 'lab', 'periyodik-tablolar': 'periodic', veri: 'data' };
function render() {
  if (location.hash && !location.hash.startsWith('#/')) return;
  if (/^#\/atom(?:\/|$)/.test(location.hash)) history.replaceState(history.state, '', '#/laboratuvar');
  const oldTable = location.hash.match(/^#\/veri\/(tablolar|bloklar)(?:\/([^/]+))?(?:\/|$)/);
  if (oldTable) history.replaceState(history.state, '', periodicURL(oldTable[1] === 'bloklar' ? 'pyykko' : oldTable[2]));
  const [page, arg, id, other] = location.hash.slice(2).split('/');
  const activeField = document.activeElement?.id;
  cleanup?.();
  cleanup = undefined;
  const index = lessons.findIndex((l) => l.id === arg);
  const navKey = navigation[page];
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === navKey) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  if (!page) cleanup = home();
  else if (page === 'ders' && index >= 0) cleanup = lessonPage(index);
  else if (page === 'laboratuvar') cleanup = labPage(arg, id);
  else if (page === 'periyodik-tablolar') mountPeriodicTables(main, arg);
  else if (page === 'veri') cleanup = mountData(main, arg, id, other);
  else if (page === 'kaynaklar') sourcePage();
  else main.innerHTML = '<div class="container not-found"><h1>Sayfa bulunamadı</h1><a href="#/">Konulara dön</a></div>';
  document.title = main.querySelector('h1').textContent + ' · Orbital Atlas';
  if (!first) {
    const replacement = ['compare-a', 'compare-b'].includes(activeField) && document.getElementById(activeField);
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
