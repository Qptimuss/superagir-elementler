import { elements } from './elements.js';
import { fitPeriodTrend } from './ionization-trend.js?v=18';
import { sources } from './lessons.js?v=18';
import { periodicProperties } from './periodic-properties.js';

const dataset = 'https://github.com/lmmentel/mendeleev/blob/b30426e51267179861f217ef02e46605250718aa/mendeleev/elements.db';
const radiusPaper = 'https://doi.org/10.1002/chem.200800987';
const properties = [
  { title: 'Birinci iyonlaşma enerjisi', unit: 'eV', value: el => el.kind === 'experiment' && el.energy ? Number(el.energy) : null },
  { title: 'Atom yarıçapı', definition: 'Tek bağ kovalent yarıçapı', unit: 'pm', value: el => periodicProperties[el.z - 1][0] },
  { title: 'Elektronegatiflik', definition: 'Pauling ölçeği', unit: '', value: el => periodicProperties[el.z - 1][1] },
  { title: 'Elektron ilgisi', unit: 'eV', value: el => periodicProperties[el.z - 1][2] },
];
const analogues = { 121: [21, 39, 57, 89] };
const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat('tr-TR', { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 });
const link = ([label, url]) => `<a href="${url}">${label}</a>`;
const valueText = (value, unit) => value == null ? '—' : number.format(value) + (unit ? ' ' + unit : '');

export const comparisonTargets = elements.filter(el => el.z > 118 && el.energySource === 'pyykko' && el.energy);
export const comparisonURL = (z) => '#/veri/karsilastir' + (z ? '/' + z : '');

export function relativeDeviation(prediction, relativistic) {
  if (!Number.isFinite(prediction) || !Number.isFinite(relativistic) || relativistic === 0) return null;
  return (prediction - relativistic) / relativistic;
}

export function propertyComparisons(element) {
  const training = elements.filter(el => el.z <= 118 && el.period < element.period &&
    (analogues[element.z]?.includes(el.z) ?? (element.group != null && element.group === el.group)));
  return properties.map((property, index) => {
    const rows = training.filter(el => Number.isFinite(property.value(el)));
    const prediction = fitPeriodTrend(rows, property.value)?.at(element.period).prediction ?? null;
    const published = index === 0 && element.energySource === 'pyykko' && element.energy ? Number(element.energy) : null;
    return { ...property, rows, prediction, published, deviation: relativeDeviation(prediction, published) };
  });
}

export function mountPropertyComparison(root, ...requested) {
  const initial = requested.map(id => comparisonTargets.find(el => String(el.z) === id)).find(Boolean) ?? comparisonTargets[0];
  root.innerHTML = `<section class="property-comparison" aria-labelledby="property-comparison-heading">
    <h2 id="property-comparison-heading">Süperağır elementlerde trend sapması</h2>
    <p class="note">İlk 118 elementten seçilen benzer elementlerin eğilimini, Pekka Pyykkö’nün yayımladığı relativistik hesapla karşılaştır.</p>
    <label class="field property-target">Süperağır element<select id="comparison-element">
      ${comparisonTargets.map(el => `<option value="${el.z}" ${el === initial ? 'selected' : ''}>Z = ${el.z} · ${el.symbol}</option>`).join('')}
    </select></label>
    <div id="property-results" aria-live="polite"></div>
    <details class="plain-details table-detail">
      <summary>Hesap yöntemi ve referans değerler</summary>
      <p class="note">Periyot numarası <var>n</var> olmak üzere her özellik için <var>a</var> + <var>b</var>/<var>n</var>² eğrisi referans verilere en küçük karelerle uydurulur. Ardından eğri, hedef elementin periyoduna uzatılır. En az üç referans değer gerekir.</p>
      <p class="note"><strong>Yüzde sapma = 100 × (eğilim tahmini − relativistik değer) / relativistik değer.</strong> Örneğin 300 pm ve 240 pm için sonuç +%25 olur. Pozitif işaret, eğilim tahmininin daha yüksek olduğunu gösterir.</p>
      <p class="note">Referans veriler gerçek atomlardan gelir ve göreliliğin etkisini de içerir. Yüzde, eğilimden sapmayı ölçer. Göreliliğin tek başına katkısını ölçmek için aynı atomun aynı yöntemle, görelilik dahil ve hariç hesaplanması gerekir.</p>
      <div id="property-training"></div>
    </details>
  </section>`;

  const selector = root.querySelector('#comparison-element');
  function render() {
    const element = comparisonTargets.find(el => el.z === Number(selector.value));
    const comparisons = propertyComparisons(element);
    root.querySelector('#property-results').innerHTML = `
      <div class="scroll-table property-table" tabindex="0" role="region" aria-label="Özellik karşılaştırma tablosu">
        <table>
          <caption>Z = ${element.z} · ${element.period}. periyot</caption>
          <thead><tr><th scope="col">Özellik</th><th scope="col">Eğilim tahmini</th><th scope="col">Pyykkö’nün relativistik değeri</th><th scope="col">Sapma</th></tr></thead>
          <tbody>${comparisons.map(({ title, definition, prediction, published, deviation, unit }) => `
            <tr><th scope="row">${title}${definition ? `<small>${definition}</small>` : ''}</th>
              <td>${valueText(prediction, unit)}</td>
              <td>${published == null ? '<span class="property-missing">Eşleşen değer yok</span>' :
                `${valueText(published, unit)}<small>${link(sources.pyykko)} · ${element.reference}</small>`}</td>
              <td>${deviation == null ? '—' : `<strong class="property-deviation">${signed.format(deviation)}</strong>`}</td>
            </tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="note">Sapma için aynı tanımdaki iki değer gerekir. Kaynakta karşılığı doğrulanamayan özelliklerde eğilim tahmini gösterilir.</p>`;

    const references = [...new Set(comparisons.flatMap(property => property.rows))].sort((a, b) => a.z - b.z);
    const grouping = analogues[element.z]
      ? `Z = ${element.z} için Seaborg’un 3. grup benzerliği kullanılır. Pyykkö, elementi 5g dizisine yerleştirir.`
      : `Referanslar aynı gruptaki daha erken periyotlardan alınır.`;
    root.querySelector('#property-training').innerHTML = `
      <p class="note">${grouping}</p>
      <div class="scroll-table" tabindex="0" role="region" aria-label="Eğilim girdileri">
        <table><caption>Kullanılan referanslar</caption><thead><tr><th scope="col">Element</th><th scope="col">Periyot</th>
          ${properties.map(({ title }) => `<th scope="col">${title}</th>`).join('')}</tr></thead>
          <tbody>${references.map(el => `<tr><th scope="row">${el.symbol}</th><td>${el.period}</td>
            ${properties.map(({ unit, value }) => `<td>${valueText(value(el), unit)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="note">İyonlaşma enerjisi için ${link(sources.nist)}. Yarıçap tanımı için <a href="${radiusPaper}">Pyykkö ve Atsumi, 2009</a>. Yarıçap, Pauling elektronegatifliği ve elektron ilgisi için <a href="${dataset}">Mendeleev veri tabanı</a>.</p>`;
  }
  selector.addEventListener('change', () => {
    history.replaceState(history.state, '', comparisonURL(selector.value));
    render();
  });
  render();
}
