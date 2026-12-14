import { blockRows, elements } from './elements.js';
import { sources } from './lessons.js?v=16';

const range = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => first + i);
const known = elements.slice(0, 118);
const groups = range(1, 18).map(group => [group, group, 1]);
const periodPosition = (period, series) => `${period}. periyot · ${series}`;
const groupPosition = (period, group) => periodPosition(period, `Grup ${group}`);
export const periodicURL = model => '#/periyodik-tablolar' + (model ? `/${model}` : '');

function cell(z, column, block, position) {
  return { element: elements[z - 1], column, block, position };
}

function groupCell(z, period, group, block, orbital) {
  const position = groupPosition(period, group) + (orbital ? ` · ${orbital}` : '');
  return cell(z, group, block, position);
}

function compactRows(seaborg) {
  return range(1, 7).map(period => {
    const main = known.filter(element => element.period === period && element.group != null);
    const cells = main.map(({ z, group, block }) => groupCell(z, period, group, block));
    if (seaborg && period >= 6) cells.splice(2, 0, groupCell(period === 6 ? 57 : 89, period, 3, 'd'));
    const series = period === 6 ? 'Lantanitler' : 'Aktinitler';
    return { label: period, cells, marker: !seaborg && period >= 6 ? series : '' };
  });
}

function seriesRow(label, numbers, period, block, position) {
  return {
    label,
    cells: numbers.map((z, i) => cell(z, i + 1, block, periodPosition(period, position))),
  };
}

function lanthanideAndActinideRows(seaborg) {
  return [
    seriesRow('Lantanitler', range(seaborg ? 58 : 57, 71), 6, 'f', 'Lantanit dizisi'),
    seriesRow('Aktinitler', range(seaborg ? 90 : 89, 103), 7, 'f', 'Aktinit dizisi'),
  ];
}

function seaborgTable() {
  // Seaborg's futuristic table in the Berkeley Lab archive (XBL 751-2036).
  const eighth = [
    groupCell(119, 8, 1, 's', '8s'), groupCell(120, 8, 2, 's', '8s'), groupCell(121, 8, 3, 'd'),
    ...range(154, 162).map((z, i) => groupCell(z, 8, i + 4, 'd', '7d')),
    ...range(163, 168).map((z, i) => groupCell(z, 8, i + 13, 'p', '8p')),
  ];
  return {
    columns: 18, headers: groups, axis: 'Periyot',
    rows: [...compactRows(true), { label: 8, cells: eighth }],
    series: [
      ...lanthanideAndActinideRows(true),
      seriesRow('8. periyot · 5g', range(122, 139), 8, 'g', 'Süperaktinit dizisi · 5g'),
      seriesRow('8. periyot · 6f', range(140, 153), 8, 'f', 'Süperaktinit dizisi · 6f'),
    ],
  };
}

function janetTable() {
  const subshellRows = [
    [['1s', 1, 2]],
    [['2s', 3, 4]],
    [['2p', 5, 10], ['3s', 11, 12]],
    [['3p', 13, 18], ['4s', 19, 20]],
    [['3d', 21, 30], ['4p', 31, 36], ['5s', 37, 38]],
    [['4d', 39, 48], ['5p', 49, 54], ['6s', 55, 56]],
    [['4f', 57, 70], ['5d', 71, 80], ['6p', 81, 86], ['7s', 87, 88]],
    [['5f', 89, 102], ['6d', 103, 112], ['7p', 113, 118], ['8s', 119, 120]],
  ];
  const start = { f: 1, d: 15, p: 25, s: 31 };
  const rows = subshellRows.map((subshells, i) => ({
    label: i + 1,
    cells: subshells.flatMap(([orbital, first, last]) => {
      const block = orbital[1];
      return range(first, last).map((z, offset) => cell(z, start[block] + offset, block, `${i + 1}. satır (n + ℓ = ${i + 1}) · ${orbital} bölümü`));
    }),
  }));
  return { columns: 32, headers: [['f', 1, 14], ['d', 15, 10], ['p', 25, 6], ['s', 31, 2]], axis: 'n + ℓ', rows, series: [] };
}

function pyykkoTable() {
  const rows = [8, 9].map(period => ({
    label: period,
    marker: period === 8 ? '5g / 6f' : '',
    cells: blockRows.filter(([p]) => p === period).flatMap(([, orbital, numbers]) => numbers.flatMap(z => {
      const { group, block } = elements[z - 1];
      return group == null ? [] : [groupCell(z, period, group, block, orbital)];
    })),
  }));
  const extension = blockRows.filter(([, , numbers]) => elements[numbers[0] - 1].group == null)
    .map(([period, orbital, numbers]) => seriesRow(`${period}. periyot · ${orbital}`, numbers, period, orbital[1], `${orbital} dizisi`));
  return {
    columns: 18, headers: groups, axis: 'Periyot',
    rows: [...compactRows(false), ...rows],
    series: [...lanthanideAndActinideRows(false), ...extension],
  };
}

const models = {
  seaborg: {
    name: 'Glenn T. Seaborg',
    description: 'Genişletilmiş periyot düzeni 168’e kadar uzanır.',
    explanation: [
      ['Aktinitlerden süperaktinitlere', 'Seaborg, lantanitler ve aktinitlerde iç f alt kabuklarının dolmasına benzer bir seri öngördü. Sekizinci periyotta 5g ve 6f alt kabuklarının dolacağını varsaydığı elementleri süperaktinitler olarak grupladı. Bu tabloda 5g ve 6f ayrı satırlarda gösteriliyor.'],
      ['Element 121 neden Grup 3’te?', 'Seaborg, sekizinci periyodun başını önceki periyotlara benzetti. 119 ve 120’yi Grup 1 ve 2’ye, 121’i de lantanyum ve aktinyumun bulunduğu Grup 3’e koydu. Süperaktinit dizisi bu yerleşimde 122 ile başlar.'],
    ],
    references: [sources.seaborg, ['Seaborg’un özgün şeması · XBL 751-2036', 'https://www.meta-synthesis.com/webbook/35_pt/pt_database.php?PT_id=945']],
    build: seaborgTable,
  },
  janet: {
    name: 'Charles Janet',
    description: 'Sol basamak tablosu 120’ye kadar uzanır.',
    explanation: [
      ['Satırları n + ℓ belirler', 'n kabuğu, ℓ ise alt kabuğun türünü belirtir. Aynı n + ℓ toplamına sahip alt kabuklar bir satıra yerleşir. Örneğin 2p ile 3s’nin toplamı 3’tür. Aynı toplamda daha küçük n önce geldiğinden 2p, 3s’nin solunda görünür.'],
      ['Helyum neden berilyumun üzerinde?', 'Janet’in blok düzeninde s alt kabuğunun iki hücresi sağdadır. Helyum 1s², berilyum ise dış kabuğunda 2s² dizilimine sahip olduğu için ikisi s bloğunun aynı sütununa yerleşir.'],
    ],
    references: [sources.janet],
    build: janetTable,
  },
  pyykko: {
    name: 'Pekka Pyykkö',
    description: 'İlk yedi periyot güncel kompakt düzende gösterilir. 8. ve 9. periyotlar Pyykkö’nün 172’ye kadar uzanan önerisidir.',
    explanation: [
      ['Atom ve iyon hesapları blokları belirler', 'Pyykkö, göreliliği hesaba katan Dirac–Fock yöntemiyle nötr atomları ve iyonları inceledi. Bu yüzden Element 121 tabloda 5g dizisindeyken, sitedeki nötr atom hesabı [Og] 8s² 8p₁/₂¹ dizilimini verir. Yerleşimde iyon hesapları da rol oynar.'],
      ['8p hücreleri neden ayrılıyor?', 'Spin-yörünge etkileşimi 8p alt kabuğunu iki enerji düzeyine ayırır. Daha düşük enerjili 8p₁/₂ bölümü 139 ve 140’a, 8p₃/₂ bölümü ise 169–172’ye karşılık gelir. Bu yüzden aynı 8. periyotta atom numaraları kesintisiz ilerlemez.'],
    ],
    references: [sources.pyykko],
    build: pyykkoTable,
  },
};

function tile({ element, column, block }) {
  return `<button type="button" class="periodic-tile${element.z > 118 ? ' is-predicted' : ''}" data-block="${block}" data-element="${element.z}" aria-haspopup="dialog"
    aria-label="${element.name}, atom numarası ${element.z}" style="grid-column: ${column + 1}">
    <small>${element.z}</small><strong>${element.symbol}</strong>
  </button>`;
}

function tableRow({ label, cells, marker }) {
  return `<div class="periodic-row">
    <span class="periodic-row-label">${label}</span>
    ${cells.map(tile).join('')}
    ${marker ? `<span class="periodic-series-mark" title="${marker}">↳<span class="periodic-sr-only"> ${marker}</span></span>` : ''}
  </div>`;
}

export function mountPeriodicTables(root, requestedModel) {
  const key = Object.hasOwn(models, requestedModel) ? requestedModel : 'seaborg';
  const { name, description, explanation, references, build } = models[key];
  const { columns, headers, axis, rows, series } = build();
  const entries = new Map([...rows, ...series].flatMap(row => row.cells.map(entry => [String(entry.element.z), entry])));
  root.innerHTML = `<div class="container page periodic-models">
    <div class="breadcrumbs"><a href="#/">Konular</a><span aria-hidden="true">/</span><span>Periyodik Tablolar</span></div>
    <header class="page-head"><h1>Periyodik Tablolar</h1><p>Seaborg, Janet ve Pyykkö’nün düzenlerini karşılaştır. Bilgilerini görmek için tablodaki bir elemente tıkla.</p></header>
    <nav class="tabs periodic-model-tabs" aria-label="Periyodik tablo modelleri">
      ${Object.entries(models).map(([id, model]) => `<a href="${periodicURL(id)}" ${key === id ? 'aria-current="page"' : ''}>${model.name}</a>`).join('')}
    </nav>
    <h2 id="periodic-model-name">${name}</h2>
    <p class="note">${description}</p>
    <p class="note">Kesik kenarlı hücreler kuramsal yerleşimlerdir. Geniş tablolarda yana kaydırabilirsin.</p>
    <ul class="periodic-legend" aria-label="Orbital blokları">
      ${[...(key === 'janet' ? 'spdf' : 'spdfg')].map(block => `<li><i data-block="${block}" aria-hidden="true"></i>${block} bloğu</li>`).join('')}
    </ul>
    <div class="periodic-scroll" role="region" aria-labelledby="periodic-model-name" tabindex="0">
      <div class="periodic-board" style="--periodic-columns: ${columns}">
        <div class="periodic-row periodic-head"><span class="periodic-row-label">${axis}</span>
          ${headers.map(([label, start, span]) => `<span style="grid-column: ${start + 1} / span ${span}">${label}</span>`).join('')}
        </div>
        ${rows.map(tableRow).join('')}
        ${series.length ? `<div class="periodic-series">${series.map(tableRow).join('')}</div>` : ''}
      </div>
    </div>
    <section class="panel periodic-explanation" aria-labelledby="periodic-explanation-title">
      <h3 id="periodic-explanation-title">Elementler neden böyle yerleşiyor?</h3>
      <div class="periodic-reasons">${explanation.map(([title, copy]) => `<div><h4>${title}</h4><p>${copy}</p></div>`).join('')}</div>
    </section>
    <p class="note">Nötr elektron dizilimleri projenin ortak veri kümesinden alınır. ${references.map(([label, url]) => `<a href="${url}">${label}</a>`).join(' · ')}</p>
    <dialog class="periodic-dialog" aria-labelledby="periodic-element-name">
      <div class="periodic-dialog-head">
        <h3 id="periodic-element-name"></h3>
        <form method="dialog"><button type="submit" autofocus>Kapat</button></form>
      </div>
      <dl></dl>
    </dialog>
  </div>`;

  const scroll = root.querySelector('.periodic-scroll');
  if (key === 'janet') scroll.scrollLeft = scroll.scrollWidth;
  const dialog = root.querySelector('.periodic-dialog');
  scroll.addEventListener('click', event => {
    const tile = event.target.closest('[data-element]');
    if (!tile) return;
    const { element, position, block } = entries.get(tile.dataset.element);
    const config = element.config?.replace(/(?<=[\]spdfg⁰¹²³⁴⁵⁶⁷⁸⁹])(?=\d)/gu, ' ');
    dialog.querySelector('h3').textContent = `${element.name} (${element.symbol})`;
    dialog.querySelector('dl').innerHTML = `<div><dt>Atom numarası</dt><dd>${element.z}</dd></div>
      <div><dt>Periyodik tablodaki konumu</dt><dd>${position}</dd></div>
      <div><dt>Nötr hâldeki elektron dizilimi</dt><dd class="periodic-config">${config || 'Kaynakta veri yok'}</dd></div>
      <div><dt>Blok</dt><dd><span class="periodic-block-label" data-block="${block}">${block} bloğu</span></dd></div>`;
    dialog.showModal();
  });
}
