export const orbitals = {
  s: ['s', 0, .69, 'Geçiş tamamlandığında kesik çizginin tepesi sola kayar. s orbitalinde elektron bulma olasılığı daha küçük uzaklıklarda yoğunlaşır.'],
  p12: ['p₁/₂', 1, .75, 'p₁/₂ için çekirdeğe doğru kayma belirgindir. p₃/₂ seçerek iki temsil arasındaki farkı incele.'],
  p32: ['p₃/₂', 1, .98, 'Bu örnekte p₃/₂ dağılımı daha az değişir. Gerçek atomlarda etkinin büyüklüğü hesap koşullarına bağlıdır.'],
  d: ['d', 2, 1.26, 'İç elektronların perdelemesi artarsa bazı d orbitalleri daha dışa yayılabilir.'],
  f: ['f', 3, 1.17, 'Bu örnekte f dağılımı daha geniş bir uzay bölgesine yayılır.'],
};

const colors = ['#b8a1fa', '#7ce6df'];
const cloudCache = new Map();

function cloudFor(l) {
  if (cloudCache.has(l)) return cloudCache.get(l);
  let seed = 3241;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) + 1) / 4294967297;
  const points = [];
  while (points.length < 2500) {
    const y = 2 * random() - 1;
    const azimuth = random() * Math.PI * 2;
    const equator = Math.sqrt(1 - y * y);
    const x = equator * Math.cos(azimuth);
    const z = equator * Math.sin(azimuth);
    const amplitude = [1, y, 2 * x * y, 3 * x * y * z][l];
    if (random() > amplitude * amplitude) continue;
    // A gamma-shaped radial distribution provides an illustrative, normalized profile.
    let radius = 0;
    for (let i = 0; i < 3 + l * 2; i++) radius -= Math.log(random());
    radius /= 3 + l * 2;
    points.push([x * radius, y * radius, z * radius]);
  }
  cloudCache.set(l, points);
  return points;
}

function fit(canvas) {
  const dpr = Math.min(devicePixelRatio, 2);
  const rect = canvas.getBoundingClientRect();
  const width = Math.round(rect.width * dpr);
  const height = Math.round(rect.height * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return [width, height];
}

function drawCloud(ctx, width, height, l, cx, cy, scale, yaw, pitch, color, dense = false) {
  const grid = Math.min(width, height) * .087;
  ctx.strokeStyle = '#d5c6ff1f';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, i * grid, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 4.3 * grid, cy);
  ctx.lineTo(cx + 4.3 * grid, cy);
  ctx.moveTo(cx, cy - 4.3 * grid);
  ctx.lineTo(cx, cy + 4.3 * grid);
  ctx.stroke();
  const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const zoom = Math.min(width, height) * .203 * scale;
  const pointSize = Math.max(.9, Math.min(width, height) * (dense ? .0065 : .0048));
  ctx.fillStyle = color;
  for (const [x, y, z] of cloudFor(l)) {
    const depth = -x * sinY + z * cosY;
    const projectedZ = y * sinX + depth * cosX;
    const perspective = 1 / Math.max(.65, (1 - projectedZ * .12));
    const screenX = cx + (x * cosY + z * sinY) * zoom * perspective;
    const screenY = cy + (y * cosX - depth * sinX) * zoom * perspective;
    ctx.globalAlpha = Math.max(.09, Math.min(.73, .22 + .24 * projectedZ));
    ctx.fillRect(screenX, screenY, pointSize * perspective, pointSize * perspective);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(2.2, grid * .1), 0, Math.PI * 2);
  ctx.fill();
}

export function mountPlate(canvas, type) {
  const [, l, scale] = orbitals[type];
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const observer = new ResizeObserver(() => {
    const [w, h] = fit(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#d5c6ff35';
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(w / 2, h * .16);
    ctx.lineTo(w / 2, h * .84);
    ctx.stroke();
    ctx.setLineDash([]);
    drawCloud(ctx, w / 2, h, l, w * .25, h * .5, 1, .54, -.27, colors[0], true);
    drawCloud(ctx, w / 2, h, l, w * .75, h * .5, scale, .54, -.27, colors[1], true);
  });
  observer.observe(canvas);
  return () => observer.disconnect();
}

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

export function mountLab(root, type) {
  const [, l, target, explanation] = orbitals[type];
  const canvases = [...root.querySelectorAll('.lab-cards canvas')];
  const contexts = canvases.map((canvas) => canvas.getContext('2d'));
  const mode = root.querySelector('#view-mode');
  const play = root.querySelector('#play');
  const progress = root.querySelector('#orbital-progress');
  const radial = root.querySelector('#radial-chart');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let yaw = .54, pitch = -.27, zoom = 1, frame = 0, start = null, drag = null;
  const scaleAt = () => 1 + (target - 1) * Number(progress.value) / 100;
  const draw = () => {
    const scale = scaleAt();
    const is3d = mode.value === '3d' && contexts.every(Boolean);
    root.querySelector('.lab-cards').hidden = !is3d;
    root.querySelector('#zoom').disabled = !is3d;
    if (is3d) canvases.forEach((canvas, i) => {
      const [w, h] = fit(canvas);
      contexts[i].clearRect(0, 0, w, h);
      drawCloud(contexts[i], w, h, l, w / 2, h / 2, zoom * (i ? scale : 1), yaw, pitch, colors[i]);
    });
    radial.innerHTML = radialMarkup(l, scale);
    progress.setAttribute('aria-valuetext', progress.value + '% geçiş');
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    start = null;
    play.textContent = 'Geçişi oynat';
  };
  const animate = (time) => {
    start ??= time;
    progress.value = Math.min(100, (time - start) / 19);
    draw();
    if (Number(progress.value) < 100) frame = requestAnimationFrame(animate);
    else stop();
  };
  root.querySelector('#orbital-explanation').textContent = explanation;
  if (!contexts.every(Boolean)) {
    mode.value = '2d';
    mode.querySelector('[value="3d"]').disabled = true;
  }
  play.addEventListener('click', () => {
    if (frame) return stop();
    if (reduce.matches) {
      progress.value = Number(progress.value) === 100 ? 0 : 100;
      return draw();
    }
    play.textContent = 'Duraklat';
    if (Number(progress.value) === 100) progress.value = 0;
    start = performance.now() - Number(progress.value) * 19;
    frame = requestAnimationFrame(animate);
  });
  root.querySelector('#reset-orbital').addEventListener('click', () => {
    stop();
    progress.value = 100;
    yaw = .54;
    pitch = -.27;
    zoom = 1;
    root.querySelector('#zoom').value = 100;
    draw();
  });
  mode.addEventListener('change', draw);
  progress.addEventListener('input', () => { stop(); draw(); });
  root.querySelector('#zoom').addEventListener('input', (event) => { zoom = Number(event.target.value) / 100; draw(); });
  const observer = new ResizeObserver(draw);
  observer.observe(root.querySelector('.lab-cards'));
  for (const canvas of canvases) {
    canvas.addEventListener('pointerdown', (e) => {
      drag = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      yaw += (e.clientX - drag[0]) * .016;
      pitch += (e.clientY - drag[1]) * .016;
      drag = [e.clientX, e.clientY];
      draw();
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, () => { drag = null; });
    canvas.addEventListener('keydown', (e) => {
      const delta = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16] }[e.key];
      if (!delta) return;
      e.preventDefault();
      yaw += delta[0];
      pitch += delta[1];
      draw();
    });
  }
  draw();
  return () => { stop(); observer.disconnect(); };
}
