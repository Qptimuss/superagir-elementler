import { elements, types } from './elements.js';
import { sources } from './lessons.js';

const defaultTarget = 120;
const overviewRoute = 'tumu';
const energy = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
const coefficient = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 4 });
const t95 = [null, 12.706205, 4.302653, 3.182446, 2.776445, 2.570582];
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const periodTerm = period => 1 / period ** 2;

export const trendURL = (z = defaultTarget) => `#/veri/grafik/sapma/${z}`;

export function fitIonizationTrend(group, beforePeriod = 8) {
  if (group == null) return null;
  const rows = elements.filter(el => el.z <= 118 && el.group === group && el.period < beforePeriod && el.kind === 'experiment' && el.energy);
  return fitPeriodTrend(rows, row => Number(row.energy));
}

export function fitPeriodTrend(rows, valueOf) {
  const n = rows.length;
  const critical = t95[n - 2];
  if (!critical) return null;

  const xs = rows.map(row => periodTerm(row.period));
  const ys = rows.map(valueOf);
  const xMean = mean(xs);
  const yMean = mean(ys);
  const xx = xs.reduce((sum, x) => sum + (x - xMean) ** 2, 0);
  if (!xx) return null;

  const slope = xs.reduce((sum, x, i) => sum + (x - xMean) * (ys[i] - yMean), 0) / xx;
  const intercept = yMean - slope * xMean;
  const residualSum = xs.reduce((sum, x, i) => sum + (ys[i] - intercept - slope * x) ** 2, 0);
  const residualSD = Math.sqrt(residualSum / (n - 2));

  return {
    rows, intercept, slope,
    at(period) {
      const x = periodTerm(period);
      const prediction = intercept + slope * x;
      const margin = critical * residualSD * Math.sqrt(1 + 1 / n + (x - xMean) ** 2 / xx);
      return { prediction, lower: prediction - margin, upper: prediction + margin };
    },
  };
}

const targets = elements.filter(el => el.z >= 104 && el.group != null && el.energy)
  .flatMap(element => {
    const fit = fitIonizationTrend(element.group, element.period);
    if (!fit) return [];
    const range = fit.at(element.period);
    return [{ element, fit, ...range, delta: Number(element.energy) - range.prediction }];
  });

function trendNavigation(overview) {
  return `<nav class="tabs trend-views" aria-label="Trend sapması görünümleri">
    <a href="${trendURL()}" ${overview ? '' : 'aria-current="page"'}>Tek element</a>
    <a href="${trendURL(overviewRoute)}" ${overview ? 'aria-current="page"' : ''}>${targets.length} elementi karşılaştır</a>
  </nav>`;
}

function mountTrendOverview(root) {
  const ranked = [...targets].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const limit = Math.ceil(Math.abs(ranked[0].delta)) || 1;
  const tick = new Intl.NumberFormat('tr-TR', { signDisplay: 'exceptZero', maximumFractionDigits: 1 });
  root.innerHTML = `<section class="ionization-trend" aria-labelledby="trend-overview-title">
    <h2 id="trend-overview-title">Grup eğiliminden en çok hangi element sapıyor?</h2>
    ${trendNavigation(true)}
    <p class="note">${ranked.length} element mutlak sapmaya göre sıralı. Bir çubuğu seçerek elementin tahminini, kaynak değerini ve tahmin aralığını inceleyebilirsin.</p>
    <figure class="trend-figure trend-ranking">
      <figcaption><h3>Birinci iyonlaşma enerjisinde trend sapması (eV)</h3></figcaption>
      <div class="trend-directions" aria-hidden="true"><span>Eğilimin altında</span><span>Eğilimin üstünde</span></div>
      <div class="trend-ranking-ticks" aria-hidden="true">${[-limit, -limit / 2, 0, limit / 2, limit].map(value => `<span>${tick.format(value)}</span>`).join('')}</div>
      <ol class="trend-rank-list">
        ${ranked.map(({ element, delta }) => {
          const value = `${signed.format(delta)} eV`;
          return `<li><a class="trend-rank-row" href="${trendURL(element.z)}" aria-label="${element.name}, ${element.symbol}, ${value}, ${types[element.kind]} değer. Ayrıntıları aç.">
            <span class="trend-rank-label"><strong>${element.symbol}</strong>${element.kind === 'estimate' ? '<sup>*</sup>' : ''}${element.z <= 118 ? `<span>${element.name}</span>` : ''}</span>
            <span class="trend-rank-track" aria-hidden="true"><span class="trend-rank-bar ${delta < 0 ? 'negative' : 'positive'}" style="--bar-size: ${Math.abs(delta) / limit * 50}%"></span></span>
            <strong class="trend-rank-value">${value}</strong>
          </a></li>`;
        }).join('')}
      </ol>
      <p class="trend-rank-footnote">* Yarı ampirik kaynak değeri</p>
    </figure>
    <p class="note">Sıralama yayımlanmış değer ile grup tahmini arasındaki eV farkına dayanır. Tahmin aralığı gruba göre değişir ve elementin ayrıntılarında gösterilir.</p>
  </section>`;
}

function drawTrend(canvas, { element: target, fit, prediction, delta }) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);

  const left = 40;
  const right = width - 14;
  const top = 18;
  const bottom = height - 49;
  const first = fit.rows[0].period;
  const last = fit.rows.at(-1).period;
  const actual = Number(target.energy);
  const sample = (start, end) => Array.from({ length: 41 }, (_, i) => {
    const period = start + (end - start) * i / 40;
    return { period, ...fit.at(period) };
  });
  const fitted = sample(first, last);
  const extrapolated = sample(last, target.period);
  const reference = fit.rows.map(row => Number(row.energy));
  const low = Math.min(...extrapolated.map(point => point.lower), ...reference, actual, fitted[0].prediction);
  const high = Math.max(...extrapolated.map(point => point.upper), ...reference, actual, fitted[0].prediction);
  const step = [0.25, 0.5, 1, 2, 5, 10].find(size => (high - low) / size <= 8) ?? 20;
  const min = Math.floor(low / step) * step;
  const max = Math.ceil(high / step) * step;
  const x = period => left + 12 + (period - first) / (target.period - first) * (right - left - 83);
  const y = value => bottom - (value - min) / (max - min) * (bottom - top);
  const targetX = x(target.period);
  const forecastY = y(prediction);
  const actualY = y(actual);
  const ink = '#f4efff', muted = '#d2c8e8', lavender = '#c8b7ff';
  const comparisonColor = target.kind === 'estimate' ? '#ffd494' : '#91e5d7';

  function line(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function trace(points, key) {
    for (const point of points) ctx.lineTo(x(point.period), y(point[key]));
  }

  function dot(cx, cy, radius, color) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff0d';
  ctx.fillRect(x(last), top, right - x(last), bottom - top);
  ctx.font = '12px system-ui';
  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.strokeStyle = '#ffffff24';
  for (let value = min; value <= max; value += step) {
    line(left, y(value), right, y(value));
    ctx.fillText(value.toLocaleString('tr-TR'), left - 8, y(value) + 4);
  }
  ctx.textAlign = 'center';
  for (let period = first; period <= target.period; period++) ctx.fillText(period, x(period), bottom + 20);
  ctx.fillText('Periyot', (left + right) / 2, height - 8);

  ctx.fillStyle = '#c8b7ff38';
  ctx.beginPath();
  trace(extrapolated, 'upper');
  trace(extrapolated.slice().reverse(), 'lower');
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = lavender;
  ctx.lineWidth = 2;
  ctx.beginPath();
  trace(fitted, 'prediction');
  ctx.stroke();
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  trace(extrapolated, 'prediction');
  ctx.stroke();
  ctx.setLineDash([]);

  for (const row of fit.rows) {
    const px = x(row.period), py = y(Number(row.energy));
    dot(px, py, 4, ink);
    ctx.fillText(row.symbol, px, py < top + 14 ? py + 18 : py - 10);
  }

  ctx.strokeStyle = comparisonColor;
  line(targetX, actualY, targetX, forecastY);
  dot(targetX, forecastY, 5, lavender);
  dot(targetX, forecastY, 3, '#191238');
  ctx.fillStyle = comparisonColor;
  ctx.beginPath();
  ctx.moveTo(targetX, actualY - 7);
  ctx.lineTo(targetX + 7, actualY);
  ctx.lineTo(targetX, actualY + 7);
  ctx.lineTo(targetX - 7, actualY);
  ctx.closePath();
  ctx.fill();
  ctx.font = '700 12px system-ui';
  ctx.fillText(target.symbol, targetX, actualY - 12);
  ctx.textAlign = 'left';
  ctx.fillText(`${signed.format(delta)} eV`, targetX + 10, (actualY + forecastY) / 2 + 4);
}

export function mountIonizationTrend(root, initialZ) {
  if (initialZ === overviewRoute) return mountTrendOverview(root);
  const initial = targets.find(({ element }) => String(element.z) === initialZ)
    ?? targets.find(({ element }) => element.z === defaultTarget);
  const option = ({ element }) => `<option value="${element.z}" ${element === initial.element ? 'selected' : ''}>
    ${element.z} · ${element.z <= 118 ? `${element.name} (${element.symbol})` : element.symbol} · Grup ${element.group}</option>`;
  root.innerHTML = `<section class="ionization-trend" aria-labelledby="trend-title">
    <h2 id="trend-title">Grup eğilimi ve sapma</h2>
    ${trendNavigation(false)}
    <p class="note">Seçtiğin elementin birinci iyonlaşma enerjisini, aynı grubun daha erken periyotlarındaki deneysel temelli kayıtlardan hesaplanan eğilimle karşılaştır.</p>
    <label class="field trend-element">Element<select id="trend-element">
      <optgroup label="Bilinen süperağır elementler">${targets.filter(({ element }) => element.z <= 118).map(option).join('')}</optgroup>
      <optgroup label="118 sonrası kuramsal elementler">${targets.filter(({ element }) => element.z > 118).map(option).join('')}</optgroup>
    </select></label>
    <figure class="trend-figure">
      <figcaption><h3></h3><p>Birinci iyonlaşma enerjisi (eV)</p></figcaption>
      <ul class="trend-legend" aria-label="Grafik açıklaması">
        <li><i class="trend-reference" aria-hidden="true"></i> Deneysel temelli</li>
        <li><i class="trend-curve" aria-hidden="true"></i> Grup eğilimi</li>
        <li><i class="trend-band" aria-hidden="true"></i> %95 tahmin aralığı</li>
        <li><i class="trend-theory" aria-hidden="true"></i> <span id="trend-kind"></span></li>
      </ul>
      <canvas class="trend-canvas" aria-hidden="true"></canvas>
    </figure>
    <div id="trend-values" aria-live="polite"></div>
    <p class="note">Trend sapması, kaynak değeri ile grup eğiliminden beklenen değer arasındaki farktır. Göreliliğin katkısını belirlemek için aynı atomun görelilik dahil ve hariç, karşılaştırılabilir hesapları gerekir.</p>
    <details class="plain-details trend-method"><summary>Tahmin nasıl hesaplandı?</summary>
      <p>Periyot numarası n olmak üzere E = a + b/n² modeli, ilk 118 elementin içinden aynı grubun önceki periyotlarındaki deneysel temelli kayıtlara en küçük karelerle uydurulur. Kesikli çizgi, eğilimin seçilen elementin periyoduna uzatılmasını gösterir. Az referansla tahmin aralığı genişleyebilir. Sıfırın altına inen alt sınır, modelin belirsizliğini gösterir.</p>
      <div id="trend-reference-values"></div>
    </details>
  </section>`;

  const select = root.querySelector('#trend-element');
  const canvas = root.querySelector('.trend-canvas');
  const figure = root.querySelector('.trend-figure');
  const values = root.querySelector('#trend-values');
  const referenceValues = root.querySelector('#trend-reference-values');
  const legendKind = root.querySelector('#trend-kind');
  let selection = initial;
  const redraw = () => drawTrend(canvas, selection);
  const observer = new ResizeObserver(redraw);

  function render() {
    selection = targets.find(({ element }) => String(element.z) === select.value);
    const { element: target, fit, prediction, lower, upper, delta } = selection;
    const actual = Number(target.energy);
    const name = target.z <= 118 ? `${target.name} (${target.symbol})` : target.name;
    figure.querySelector('h3').textContent = `${name} · Grup ${target.group}`;
    figure.dataset.kind = target.kind;
    legendKind.textContent = `${types[target.kind]} değer`;
    values.innerHTML = `<dl class="trend-results">
      <div><dt>Grup eğiliminin tahmini</dt><dd>${energy.format(prediction)} eV</dd></div>
      <div><dt>${types[target.kind]} değer</dt><dd>${energy.format(actual)} eV</dd></div>
      <div><dt>Trend sapması</dt><dd>${signed.format(delta)} eV</dd></div>
    </dl><p class="note">%95 model tahmin aralığı ${energy.format(lower)} ile ${energy.format(upper)} eV · ${fit.rows.length} referans · <a href="${sources[target.energySource][1]}">${sources[target.energySource][0]}</a></p>`;
    referenceValues.innerHTML = `<p class="note">Katsayılar (eV) · a = ${coefficient.format(fit.intercept)} · b = ${coefficient.format(fit.slope)}</p>
    <div class="scroll-table"><table>
      <caption>${fit.rows.length} referans element</caption>
      <thead><tr><th scope="col">Element</th><th scope="col">Periyot</th><th scope="col">Enerji (eV)</th></tr></thead>
      <tbody>${fit.rows.map(row => `<tr><th scope="row">${row.symbol}</th><td>${row.period}</td><td>${row.energy.replace('.', ',')}</td></tr>`).join('')}</tbody>
    </table></div><p class="note"><a href="${sources.nist[1]}">${sources.nist[0]}</a></p>`;
    redraw();
  }

  select.addEventListener('change', () => {
    history.replaceState(history.state, '', trendURL(select.value));
    render();
  });
  render();
  observer.observe(canvas);
  return () => observer.disconnect();
}
