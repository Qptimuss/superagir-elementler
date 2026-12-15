import { elements, types } from './elements.js';
import { fitPeriodTrend } from './ionization-trend.js?v=18';
import { sources } from './lessons.js?v=18';
import { periodicProperties } from './periodic-properties.js';

const dataset = 'https://github.com/lmmentel/mendeleev/blob/b30426e51267179861f217ef02e46605250718aa/mendeleev/elements.db';
const affinityNotes = 'https://github.com/lmmentel/mendeleev/blob/b30426e51267179861f217ef02e46605250718aa/docs/source/data.rst#L576-L578';
const radiusSource = ['Pyykkö ve Atsumi, 2009', 'https://doi.org/10.1002/chem.200800987'];
const ogAffinityStudy = ['Goidenko ve ark., 2003', 'https://doi.org/10.1103/PhysRevA.67.020102'];
const metastableAnions = new Set([2, 4, 7, 18, 54]);
const radius = el => periodicProperties[el.z - 1]?.[0];
const affinity = el => periodicProperties[el.z - 1]?.[2];

export const element121ReviewEnergy = 4.447;

function publishedIonization(element) {
  if (!element.energy) return [];
  const records = [{ value: Number(element.energy), source: sources[element.energySource],
    kind: types[element.kind], reference: element.reference, uncertainty: element.uncertainty }];
  if (element.z === 121) records.push({ value: element121ReviewEnergy, source: sources.smits, kind: types.theory });
  return records;
}

const properties = [
  { title: 'Birinci iyonlaşma enerjisi', unit: 'eV',
    value: el => el.kind === 'experiment' && el.energy ? Number(el.energy) : null,
    published: publishedIonization },
  { title: 'Kovalent yarıçap', definition: 'Tek bağ', unit: 'pm', value: radius,
    published: el => Number.isFinite(radius(el)) ? [{ value: radius(el), source: radiusSource, kind: types.theory }] : [] },
  { title: 'Elektronegatiflik', definition: 'Pauling ölçeği', unit: '', value: el => periodicProperties[el.z - 1]?.[1],
    published: () => [] },
  { title: 'Elektron ilgisi', unit: 'eV', value: el => metastableAnions.has(el.z) ? null : affinity(el),
    published: el => el.z === 118 ? [{ value: affinity(el), source: ['Mendeleev veri tabanı', dataset], kind: types.theory }] : [] },
];
const analogues = { 121: [21, 39, 57, 89] };
const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });
const sourceNumber = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
const signed = new Intl.NumberFormat('tr-TR', { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 });
const link = ([label, url]) => `<a href="${url}">${label}</a>`;
const valueText = (value, unit, formatter = number) => value == null ? '—' : formatter.format(value) + (unit ? ' ' + unit : '');

export const comparisonTargets = elements.filter(el => el.z >= 104 && (el.energy || Number.isFinite(radius(el))));
export const comparisonURL = (z) => '#/veri/karsilastir' + (z ? '/' + z : '');

export function relativeDeviation(prediction, published) {
  if (!Number.isFinite(prediction) || !Number.isFinite(published) || published === 0) return null;
  return (prediction - published) / published;
}

export function propertyComparisons(element) {
  const training = elements.filter(el => el.z <= 118 && el.period < element.period &&
    (analogues[element.z]?.includes(el.z) ?? (element.group != null && element.group === el.group)));
  return properties.map(({ value, published, ...property }) => {
    const rows = training.filter(el => Number.isFinite(value(el)));
    const prediction = fitPeriodTrend(rows, value)?.at(element.period).prediction ?? null;
    const records = published(element).map(record => ({ ...record, deviation: relativeDeviation(prediction, record.value) }));
    return { ...property, rows, prediction, records };
  });
}

function comparisonRows({ title, definition, prediction, records, unit }) {
  const entries = records.length ? records : [null];
  return `<tbody role="rowgroup">${entries.map((entry, index) => `<tr role="row">
    ${index === 0 ? `<th role="rowheader" scope="rowgroup" rowspan="${entries.length}">
        ${title}${definition ? `<small>${definition}</small>` : ''}</th>
      <td role="cell" rowspan="${entries.length}"><span class="property-label" aria-hidden="true">Tahmin</span>${valueText(prediction, unit)}</td>` : ''}
    <td role="cell" class="property-published"><span class="property-label" aria-hidden="true">Yayımlanmış</span>
      ${valueText(entry?.value, unit, sourceNumber)}
      ${entry?.uncertainty ? `<small>± ${valueText(Number(entry.uncertainty), unit, sourceNumber)}</small>` : ''}</td>
    <td role="cell"><span class="property-label" aria-hidden="true">Sapma</span>
      ${entry?.deviation == null ? '—' : `<strong class="property-deviation">${signed.format(entry.deviation)}</strong>`}</td>
  </tr>`).join('')}</tbody>`;
}

export function mountPropertyComparison(root, ...requested) {
  const initial = requested.map(id => comparisonTargets.find(el => String(el.z) === id)).find(Boolean)
    ?? comparisonTargets.find(el => el.z === 121);
  const options = targets => targets.map(el => `<option value="${el.z}" ${el === initial ? 'selected' : ''}>
    ${el.z} · ${el.z <= 118 ? `${el.symbol} · ${el.name}` : el.name}</option>`).join('');
  root.innerHTML = `<section class="property-comparison" aria-labelledby="property-comparison-heading">
    <h2 id="property-comparison-heading">Süperağır elementleri karşılaştır</h2>
    <p class="note">Atom numarası 104 ve üzerindeki elementler yaygın olarak süperağır element sayılır. 104–118 arasındakiler sentezlendi. 119–122 için henüz doğrulanmış bir sentez yok.</p>
    <label class="field property-target">Süperağır element<select id="comparison-element">
      <optgroup label="Sentezlenmiş elementler">${options(comparisonTargets.filter(el => el.z <= 118))}</optgroup>
      <optgroup label="Öngörülen elementler">${options(comparisonTargets.filter(el => el.z > 118))}</optgroup>
    </select></label>
    <div id="property-results" aria-live="polite"></div>
    <details class="plain-details table-detail property-method">
      <summary>Hesap yöntemi, referanslar ve kaynaklar</summary>
      <p class="note">Periyot numarası <var>n</var> olmak üzere her özellik için <var>a</var> + <var>b</var>/<var>n</var>² eğrisi referans verilere en küçük karelerle uydurulur. Ardından eğri, hedef elementin periyoduna uzatılır. En az üç referans değer gerekir.</p>
      <p class="note"><strong>Yüzde sapma = 100 × (eğilim tahmini − kaynak değeri) / kaynak değeri.</strong> Örneğin 300 pm ve 240 pm için sonuç +%25 olur. Göreliliğin katkısını ölçmek için aynı atomun aynı yöntemle, görelilik dahil ve hariç hesaplanması gerekir.</p>
      <p class="note">Kovalent yarıçapın eğilim girdileri ve hedef değerleri aynı çalışmadan gelir. ${link(radiusSource)}</p>
      <p class="note">Elektron ilgisi uyumunda He, Be, N, Ar ve Xe için verilen yarı kararlı iyon enerjileri dışarıda tutulur. <a href="${affinityNotes}">Veri tabanının elektron ilgisi notu</a></p>
      <div id="property-training"></div>
      <div id="property-sources"></div>
    </details>
  </section>`;

  const selector = root.querySelector('#comparison-element');
  function render() {
    const element = comparisonTargets.find(el => el.z === Number(selector.value));
    const comparisons = propertyComparisons(element);
    root.querySelector('#property-results').innerHTML = `
      <div class="property-table">
        <table role="table" aria-describedby="property-results-note">
          <caption><strong>${element.name}</strong><span>Z = ${element.z}, ${element.period}. periyot</span></caption>
          <thead role="rowgroup"><tr role="row">
            <th role="columnheader" scope="col">Özellik</th><th role="columnheader" scope="col">Eğilim tahmini</th>
            <th role="columnheader" scope="col">Yayımlanmış değer</th><th role="columnheader" scope="col">Sapma</th>
          </tr></thead>
          ${comparisons.map(comparisonRows).join('')}
        </table>
      </div>
      <p class="note" id="property-results-note">Çizgi, değerin bulunmadığını veya sapmanın hesaplanamadığını gösterir.</p>`;

    const sourceEntries = comparisons.flatMap(({ title, unit, records }) => records.map(entry =>
      `<li><strong>${title} (${valueText(entry.value, unit, sourceNumber)})</strong> · ${[entry.kind, entry.reference, link(entry.source)].filter(Boolean).join(' · ')}</li>`));
    root.querySelector('#property-sources').innerHTML = `
      <h3>Yayımlanmış değerlerin kaynakları</h3>
      <ul class="source-list">${sourceEntries.join('')}</ul>
      ${element.z === 118 ? `<p class="note">Oganesson için pozitif elektron ilgisi, eklenen elektronun bağlanabildiğini gösterir. Pyykkö de Oganesson anyonunun bağlanma enerjisini inceleyen çalışmanın yazarlarındandır. ${link(ogAffinityStudy)}</p>` : ''}`;

    const references = [...new Set(comparisons.flatMap(property => property.rows))].sort((a, b) => a.z - b.z);
    const grouping = {
      121: `Z = 121 için skandiyum, itriyum, lantan ve aktinyum referans alınır. Bu seçim Seaborg’un 3. grup yerleşimine dayanır. Pyykkö elementi 5g dizisine yerleştirir. <a href="#/periyodik-tablolar/seaborg">Seaborg’un genişletilmiş tablosu</a> · ${link(sources.pyykko)}`,
      122: 'Z = 122 için bu eğilim modelinde bir referans grubu tanımlı olmadığı için yalnızca yayımlanmış değer gösterilir.',
    }[element.z] ?? 'Referanslar aynı gruptaki daha erken periyotlardan alınır.';
    root.querySelector('#property-training').innerHTML = `
      <p class="note">${grouping}</p>
      ${references.length ? `<div class="scroll-table" tabindex="0" role="region" aria-label="Eğilim girdileri">
        <table><caption>Kullanılan referanslar</caption><thead><tr><th scope="col">Element</th><th scope="col">Periyot</th>
          ${properties.map(({ title }) => `<th scope="col">${title}</th>`).join('')}</tr></thead>
          <tbody>${references.map(el => `<tr><th scope="row">${el.symbol}</th><td>${el.period}</td>
            ${properties.map(({ unit, value }) => `<td>${valueText(value(el), unit, sourceNumber)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="note">Deneysel temelli iyonlaşma enerjisi girdileri NIST’ten alınır. Kovalent yarıçap, Pauling elektronegatifliği ve elektron ilgisi girdileri Mendeleev veri tabanından alınır. ${link(sources.nist)} · <a href="${dataset}">Mendeleev veri tabanı</a></p>` : ''}`;
  }
  selector.addEventListener('change', () => {
    history.replaceState(history.state, '', comparisonURL(selector.value));
    render();
  });
  render();
}
