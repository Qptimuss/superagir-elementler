import { blockRows, elements, types } from './elements.js';
import { sources } from './lessons.js';
import { mountIonizationTrend, trendURL } from './ionization-trend.js?v=13';

const tabs = [
  ['grafik', 'İyonlaşma grafiği'], ['karsilastir', 'Karşılaştır'],
  ['matris', 'Elektron dizilimi matrisi'], ['bloklar', '8.–9. periyotlar'],
];
const viewURL = (tab) => '#/veri/' + tab;
const source = (key) => key ? `<a href="${sources[key][1]}">${sources[key][0]}</a>` : 'Kaynakta veri yok';
const validZ = (id, fallback) => /^\d+$/.test(id || '') && Number(id) >= 1 && Number(id) <= 172 ? Number(id) : fallback;
const groupText = (el) => el.group ?? 'Ayrı seri';
const energyText = (el) => el.energy ? el.energy.replace('.', ',') + ' eV' : 'Kaynakta veri yok';
const pill = (kind) => `<span class="pill ${kind}">${types[kind]}</span>`;

function filterMarkup(includeRange) {
  return `<label class="field">Grup<select id="group-filter"><option value="">Tümü</option>
    ${Array.from({length: 18}, (_, i) => `<option>${i + 1}</option>`).join('')}<option value="detached">Ayrı seri</option></select></label>
    <label class="field">Blok<select id="block-filter"><option value="">Tümü</option>${[...'spdfg'].map((x) => `<option>${x}</option>`).join('')}</select></label>
    <label class="field">İyonlaşma verisi<select id="kind-filter"><option value="">Tümü</option>
      ${Object.entries(types).filter(([key]) => !includeRange || key !== 'missing').map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
    </select></label>`;
}

function filterValues(root) {
  const group = root.querySelector('#group-filter').value;
  const block = root.querySelector('#block-filter').value;
  const kind = root.querySelector('#kind-filter').value;
  return elements.filter((el) => (!group || group === String(el.group ?? 'detached')) &&
    (!block || block === el.block) && (!kind || kind === el.kind));
}

const plotColors = { experiment: '#5233b5', theory: '#087779', estimate: '#a65a10' };
function chartMarkup(rows, lower, upper) {
  const x = (z) => 53 + (z - lower) / Math.max(1, upper - lower) * 695;
  const y = (v) => 259 - Number(v) / 26 * 225;
  const tickCount = Math.min(9, upper - lower + 1);
  const xTicks = Array.from({ length: tickCount }, (_, i) =>
    Math.round(lower + (upper - lower) * i / Math.max(1, tickCount - 1)));
  return `<svg class="chart-svg" viewBox="0 0 780 312" role="group" aria-label="Atom numarasına göre birinci iyonlaşma enerjisi">
    <text x="53" y="17">Birinci iyonlaşma enerjisi (eV)</text>
    ${[0, 5, 10, 15, 20, 25].map((v) => `<path d="M53 ${y(v)}H748" stroke="#e0dcee"/><text x="44" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${xTicks.map((z) => `<text x="${x(z)}" y="280" text-anchor="middle">${z}</text>`).join('')}
    <text x="400" y="303" text-anchor="middle">Atom numarası (Z)</text>
    ${rows.map((el, i) => {
      const next = rows[i + 1];
      if (next?.z !== el.z + 1 || el.kind !== next.kind || el.energySource !== next.energySource) return '';
      return `<path d="M${x(el.z)} ${y(el.energy)}L${x(next.z)} ${y(next.energy)}" stroke="${plotColors[el.kind]}" ${el.kind !== 'experiment' ? 'stroke-dasharray="5 4"' : ''} fill="none"/>`;
    }).join('')}
    ${rows.map((el) => {
      const px = x(el.z), py = y(el.energy), color = plotColors[el.kind];
      const marker = el.kind === 'theory' ? `<rect x="${px-4}" y="${py-4}" width="8" height="8" fill="${color}"/>`
        : el.kind === 'estimate' ? `<path d="M${px} ${py-5}l5 5-5 5-5-5z" fill="${color}"/>`
        : `<circle cx="${px}" cy="${py}" r="3.4" fill="${color}"/>`;
      return `<a href="${viewURL('karsilastir')}/${el.z}/${el.z === 82 ? 114 : 82}" data-z="${el.z}" aria-label="${el.name}, ${energyText(el)}, ${types[el.kind]}. Karşılaştır.">${marker}<circle class="hit" cx="${px}" cy="${py}" r="8"/></a>`;
    }).join('')}
  </svg>`;
}

function chart(root) {
  root.innerHTML = `<h2>Birinci iyonlaşma enerjisi</h2><p class="note">Yatay eksende atom numarası (proton sayısı), dikey eksende nötr atomdan ilk elektronu koparmak için gereken enerji var. eV, atom ölçeğinde kullanılan enerji birimi elektronvoltun kısaltmasıdır. Nokta ne kadar yukarıdaysa elektronu koparmak için o kadar fazla enerji gerekir. Bir noktayı seçerek elementin kaydını aç.</p>
    <div class="filters">${filterMarkup(true)}
      <label class="field">İlk Z<input id="start-z" type="number" min="1" max="172" value="1"></label>
      <label class="field">Son Z<input id="end-z" type="number" min="1" max="172" value="172"></label>
      <button type="button" id="zoom-in">Yakınlaştır</button><button type="button" id="reset-chart">Sıfırla</button>
    </div>
    <div class="legend"><span><i class="swatch"></i> ● Deneysel temelli</span><span><i class="swatch theory"></i> ■ Teorik</span><span><i class="swatch estimate"></i> ◆ Yarı ampirik</span></div>
    <p class="note chart-swipe">Ekran darsa grafiği yana kaydırabilir veya aşağıdaki değer tablosunu açabilirsin.</p>
    <div id="energy-chart" tabindex="0" role="region" aria-label="Kaydırılabilir iyonlaşma grafiği"></div><p id="energy-readout" class="chart-readout" aria-live="polite"></p>
    <details class="table-detail"><summary>Grafikteki değerleri tablo olarak göster</summary><div id="energy-values"></div></details>`;
  const lo = root.querySelector('#start-z'), hi = root.querySelector('#end-z');
  const display = root.querySelector('#energy-chart');
  const readout = root.querySelector('#energy-readout');
  const render = () => {
    const min = validZ(lo.value, 1), max = validZ(hi.value, 172);
    const lower = Math.min(min, max), upper = Math.max(min, max);
    const rows = filterValues(root).filter((el) => el.energy && el.z >= lower && el.z <= upper);
    display.innerHTML = rows.length ? chartMarkup(rows, lower, upper) : '';
    readout.textContent = rows.length ? `Z = ${lower}–${upper} · ${rows.length} değer` : 'Bu aralık ve filtreler için enerji kaydı bulunamadı.';
    root.querySelector('#energy-values').innerHTML = rows.length ? `<div class="scroll-table" tabindex="0" role="region" aria-label="Grafik değerleri"><table>
      <thead><tr><th scope="col">Z</th><th scope="col">Element</th><th scope="col">Enerji</th><th scope="col">Belirsizlik (eV)</th><th scope="col">Veri türü</th></tr></thead>
      <tbody>${rows.map((el) => `<tr><td>${el.z}</td><td><a href="${viewURL('karsilastir')}/${el.z}/${el.z === 82 ? 114 : 82}">${el.name}</a></td><td>${energyText(el)}</td><td>${el.uncertainty?.replace('.', ',') || '—'}</td><td>${pill(el.kind)}</td></tr>`).join('')}</tbody>
    </table></div>` : '';
  };
  const describe = (event) => {
    const point = event.target.closest('[data-z]');
    if (!point) return;
    const el = elements[point.dataset.z - 1];
    readout.textContent = `${el.symbol} · Z = ${el.z} · ${energyText(el)} · ${types[el.kind]} · ${sources[el.energySource][0]}`;
  };
  display.addEventListener('pointerover', describe);
  display.addEventListener('focusin', describe);
  root.querySelector('.filters').addEventListener('input', render);
  root.querySelector('#zoom-in').addEventListener('click', () => {
    const min = Math.min(validZ(lo.value, 1), validZ(hi.value, 172));
    const max = Math.max(validZ(lo.value, 1), validZ(hi.value, 172));
    const trim = Math.ceil((max - min) / 4);
    if (max - min < 4) return;
    lo.value = min + trim;
    hi.value = max - trim;
    render();
  });
  root.querySelector('#reset-chart').addEventListener('click', () => {
    lo.value = 1;
    hi.value = 172;
    root.querySelectorAll('.filters select').forEach((field) => { field.value = ''; });
    render();
  });
  render();
}

function record(el) {
  const configKind = el.configSource === 'nist' ? 'NIST değerlendirmesi' : 'Teorik';
  return `<article class="panel record">
    <h3>${el.symbol} · ${el.name}</h3>
    <dl><dt>Atom numarası</dt><dd>${el.z}</dd>
    <dt>${el.z > 118 ? 'Önerilen yerleşim' : 'Periyodik tablodaki konum'}</dt>
    <dd>${el.period}. periyot · ${el.block} bloğu${el.group ? ' · Grup ' + el.group : ''}${el.orbital ? ' · ' + el.orbital : ''}
      <br>${source(el.z > 118 ? 'pyykko' : el.identitySource)}</dd>
    <dt>Nötr temel hâl elektron dizilimi</dt><dd>${el.config || 'Kaynakta veri yok'}
      ${el.config ? `<br><span class="pill">${configKind}</span> ${source(el.configSource)}` : ''}</dd>
    ${el.alternative ? `<dt>İkinci model · nötr</dt><dd>${el.alternative} · ${source('pyykko')}</dd>` : ''}
    <dt>Birinci iyonlaşma enerjisi</dt><dd>${energyText(el)} ${el.uncertainty ? ' ± ' + el.uncertainty.replace('.', ',') + ' eV' : ''}
      ${el.energy ? `<br>${pill(el.kind)} ${source(el.energySource)}${el.reference ? ' · ' + el.reference : ''}` : ''}
      ${el.z === 121 ? `<br>Başka bir hesap seçkisi: 4,447 eV · ${source('smits')}` : ''}</dd>
    ${el.z > 118 ? `<dt>İyon örnekleri · kısa gösterim</dt><dd>
      ${el.ions.length ? el.ions.map(([q, config]) => `+ ${q} yük: ${config}`).join('<br>') + '<br>' + source('pyykko') : 'Kaynakta seçili iyon dizilimi yok'}${el.z <= 164 ? '<p class="note">Pyykkö bu bölgedeki blok yerleşiminde iyon hesaplarını da kullanır.</p>' : ''}</dd>` : ''}</dl>
  </article>`;
}

function compare(root, a, b) {
  const selector = (label, id, z) => `<label class="field">${label}<select id="${id}">${elements.map((el) =>
    `<option value="${el.z}" ${el.z === z ? 'selected' : ''}>${el.z} · ${el.name} (${el.symbol})</option>`).join('')}</select></label>`;
  root.innerHTML = `<h2>İki elementi karşılaştır</h2><div class="filters">
    ${selector('Birinci element', 'compare-a', a)}${selector('İkinci element', 'compare-b', b)}
  </div><div class="compare-grid">${record(elements[a - 1])}${record(elements[b - 1])}</div>
  ${[a, b].includes(82) && [a, b].includes(114) ? '<p class="note">Pb ve Fl 14. grubu paylaşır. Pb’nin iyonlaşma enerjisi deneysel temellidir. Fl değeri relativistik teoriden gelir. <a href="#/ders/grup-benzerligi">Bu farkı yorumla</a>.</p>' : ''}`;
  root.querySelector('.filters').addEventListener('change', () => {
    location.hash = viewURL('karsilastir') + '/' + root.querySelector('#compare-a').value + '/' + root.querySelector('#compare-b').value;
  });
}

function matrix(root, id) {
  const selected = validZ(id, 0);
  root.innerHTML = `<h2>Elektron dizilimi matrisi</h2>
    <p class="note">Z=119–172 aralığındaki 54 teorik kayıt başlangıçta gösterilir. Veri kümesi seçicisinden bilinen 118 elementi de açabilirsin.</p>
    ${selected ? `<div id="selected-record" class="table-detail">${record(elements[selected - 1])}
      <a class="button lesson-link" href="${viewURL('karsilastir')}/${selected}/${selected === 82 ? 114 : 82}">Bu elementi karşılaştır</a></div>` : ''}
    <div class="filters">
      <label class="field">Veri kümesi<select id="dataset"><option value="predicted">Z = 119–172</option><option value="known">Z = 1–118</option><option value="all">Tümü</option></select></label>
      <label class="field">Element ara<input type="search" id="element-search" placeholder="Örn. 121 veya Altın"></label>
      ${filterMarkup(false)}
      <label class="field">Atom numarası<select id="matrix-order"><option value="asc">Küçükten büyüğe</option><option value="desc">Büyükten küçüğe</option></select></label>
      <button type="button" id="csv">CSV indir</button>
    </div><p id="row-count" class="note" aria-live="polite"></p>
    <div class="scroll-table" tabindex="0" role="region" aria-label="Element veri matrisi">
      <table><thead><tr><th scope="col">Z</th><th scope="col">Element</th><th scope="col">Periyot · blok</th><th scope="col">Nötr dizilim</th><th scope="col">Dizilim kaynağı</th><th scope="col">İyonlaşma</th></tr></thead>
      <tbody id="matrix-body"></tbody></table>
    </div>`;
  if (selected && selected <= 118) root.querySelector('#dataset').value = 'known';
  let rows;
  const render = () => {
    const query = root.querySelector('#element-search').value.trim().toLocaleLowerCase('tr');
    const dataset = root.querySelector('#dataset').value;
    rows = filterValues(root).filter((el) => {
      if (dataset === 'known' && el.z > 118 || dataset === 'predicted' && el.z <= 118) return false;
      return /^\d+$/.test(query) ? String(el.z).startsWith(query) :
        (el.name + ' ' + el.symbol).toLocaleLowerCase('tr').includes(query);
    });
    if (root.querySelector('#matrix-order').value === 'desc') rows.reverse();
    root.querySelector('#row-count').textContent = rows.length + ' kayıt';
    root.querySelector('#csv').disabled = !rows.length;
    root.querySelector('#matrix-body').innerHTML = rows.length ? rows.map((el) =>
      `<tr><td>${el.z}</td><td><a href="${viewURL('matris')}/${el.z}">${el.symbol} · ${el.name}</a></td>
      <td>${el.period} · ${el.block}</td><td>${el.config || '—'}</td><td>${source(el.configSource)}</td>
      <td>${el.energy ? energyText(el) + '<br>' + pill(el.kind) : pill('missing')}</td></tr>`).join('')
      : '<tr><td colspan="6">Bu filtreler için kayıt yok.</td></tr>';
  };
  root.querySelector('.filters').addEventListener('input', render);
  root.querySelector('#csv').addEventListener('click', () => {
    const columns = ['Z', 'Simge', 'Element', 'Periyot', 'Blok', 'Grup', 'Nötr dizilim', 'Dizilim türü', 'Dizilim kaynağı',
      'Yerleşim kaynağı', 'Birinci iyonlaşma (eV)', 'Tür', 'Belirsizlik (eV)', 'Enerji kaynağı'];
    const records = rows.map((el) => [el.z, el.symbol, el.name, el.period, el.block, groupText(el), el.config,
      el.configSource === 'nist' ? 'NIST değerlendirmesi' : el.config ? 'Teorik' : 'Kaynakta veri yok',
      sources[el.configSource]?.[1], sources[el.z > 118 ? 'pyykko' : 'iupac'][1],
      el.energy, types[el.kind], el.uncertainty, sources[el.energySource]?.[1]]);
    const csv = [columns, ...records].map((row) => row.map((field) => '"' + String(field ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], {type: 'text/csv;charset=utf-8'}));
    const anchor = Object.assign(document.createElement('a'), {href: url, download: 'orbital-atlas-elementler.csv'});
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  });
  render();
}

function blocks(root) {
  root.innerHTML = `<h2>Pyykkö’nün 8. ve 9. periyot önerisi</h2>
    <p class="note">Her sayı bir atom numarasıdır. Önerilen grup bilgisi hücrenin kaydında gösterilir. 8p₃/₂’nin 8. periyoda yerleştirilmesi nedeniyle şema artan Z sırasını izlemez.</p>
    ${[8, 9].map((period) => `<section class="panel table-detail"><h3>${period}. periyot</h3><div class="block-map">
      ${blockRows.filter(([p]) => p === period).map(([, orbital, list]) => `<div class="block-line"><strong>${orbital}</strong><div class="block-tiles ${orbital[1]}">
      ${list.map((z) => `<a href="${viewURL('matris')}/${z}" aria-label="Z ${z}, ${orbital} önerisi">${z}</a>`).join('')}</div></div>`).join('')}
    </div></section>`).join('')}
    <p class="note">${source('pyykko')} · Şekil 3</p>`;
}

export function mountData(main, type, id, other) {
  const active = tabs.some(([key]) => key === type) ? type : 'grafik';
  const trend = active === 'grafik' && id === 'sapma';
  main.innerHTML = `<div class="container page">
    <div class="breadcrumbs"><a href="#/">Konular</a><span aria-hidden="true">/</span><span>Veri Keşfi</span></div>
    <header class="page-head"><h1>Veri Keşfi</h1><p>Periyodik eğilimleri karşılaştır ve 118’den sonra önerilen elektron dizilimlerinin kaynaklarına ulaş.</p></header>
    <nav class="tabs" aria-label="Veri araçları">${tabs.map(([key, label]) => `<a href="${viewURL(key)}" ${active === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    ${active === 'grafik' ? `<nav class="tabs trend-modes" aria-label="İyonlaşma grafiği görünümleri">
      <a href="${viewURL('grafik')}" ${trend ? '' : 'aria-current="page"'}>Atom numarasına göre</a>
      <a href="${trendURL()}" ${trend ? 'aria-current="page"' : ''}>Grup eğilimi ve sapma</a>
    </nav>` : ''}
    <div class="data-panel"></div></div>`;
  const root = main.querySelector('.data-panel');
  if (trend) return mountIonizationTrend(root, other);
  if (active === 'karsilastir') compare(root, validZ(id, 82), validZ(other, 114));
  else if (active === 'matris') matrix(root, id);
  else if (active === 'bloklar') blocks(root);
  else chart(root);
}
