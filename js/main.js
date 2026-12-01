/* ===== GMR Conventions – main script ===== */

/* ---------- EDIT YOUR REAL DETAILS HERE ---------- */
const CONFIG = {
  phone: '+91 00000 00000',      // shown on the site
  phoneLink: '+910000000000',    // used in tel: links
  whatsapp: '910000000000',      // country code + number, no + or spaces
  packages: { 'Not decided': 0, Silver: 40000, Gold: 75000, Platinum: 120000 },
  rooms: { 'Deluxe AC Room': 1500, 'Family Suite': 2500, 'Bridal Suite': 3500 },
  addons: { Catering: 0, Decoration: 15000, 'Sound & Lights': 8000 }, // Catering is per-plate, quoted separately
  // Dates already booked (YYYY-MM-DD). Sample dates are auto-made below; replace with your real list.
  bookedDates: [],
  // Auspicious dates (Muhurtham) – add your panchangam dates here
  muhurthamDates: []
};

const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const store = {
  get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

/* sample booked / muhurtham dates (only used if the lists above are empty) */
function isBooked(y, m, d) {
  const key = iso(y, m, d);
  if (CONFIG.bookedDates.length) return CONFIG.bookedDates.includes(key);
  return (d * 7 + (m + 1) * 3 + y) % 9 === 0;
}
function isMuhurtham(y, m, d) {
  const key = iso(y, m, d);
  if (CONFIG.muhurthamDates.length) return CONFIG.muhurthamDates.includes(key);
  return (d * 5 + (m + 1) * 2) % 11 === 0;
}
const isDateBooked = str => { const [y, m, d] = str.split('-').map(Number); return isBooked(y, m - 1, d); };

/* ---------- contact details ---------- */
$$('[data-phone]').forEach(a => { a.textContent = CONFIG.phone; a.href = 'tel:' + CONFIG.phoneLink; });
$$('[data-call]').forEach(a => a.href = 'tel:' + CONFIG.phoneLink);
$('#waFloat').href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Hello GMR Conventions, I would like to know more.')}`;
$('#yr').textContent = new Date().getFullYear();

/* ---------- loader ---------- */
window.addEventListener('load', () => setTimeout(() => {
  $('#loader').classList.add('done');
  $$('.hero .reveal').forEach(e => e.classList.add('in'));
}, 1500));

/* ---------- header, progress, back-to-top, parallax ---------- */
const header = $('#header'), toTop = $('#toTop'), heroBg = $('#heroBg'), prog = $('#progress');
function onScroll() {
  const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle('scrolled', y > 60);
  toTop.classList.toggle('show', y > 600);
  prog.style.width = (y / h * 100) + '%';
  if (y < innerHeight) heroBg.style.marginTop = (y * 0.25) + 'px';
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

/* mobile menu */
const burger = $('#burger'), menu = $('#menu');
burger.onclick = () => { burger.classList.toggle('open'); menu.classList.toggle('open'); };
$$('#menu a').forEach(a => a.onclick = () => { burger.classList.remove('open'); menu.classList.remove('open'); });

/* active link highlight */
const links = $$('.menu a[href^="#"]:not(.btn)');
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
links.forEach(l => { const s = $(l.getAttribute('href')); s && secObs.observe(s); });

/* ---------- reveal on scroll + counters ---------- */
const revObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); revObs.unobserve(e.target);
}), { threshold: .15 });
$$('.reveal,.reveal-left,.reveal-right').forEach(el => { if (!el.closest('.hero')) revObs.observe(el); });

const cntObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, to = +el.dataset.count, t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1800, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + (p === 1 ? '+' : '');
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  cntObs.unobserve(el);
}), { threshold: .6 });
$$('[data-count]').forEach(el => cntObs.observe(el));

/* ---------- cute ambience: floating petals, sparkles, cursor trail ---------- */
(function ambience() {
  const c = $('#ambience'), x = c.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let W, H; const items = [], trail = [];
  const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  addEventListener('resize', resize); resize();
  const mk = () => ({
    x: Math.random() * W, y: -20, s: 4 + Math.random() * 7, vy: .4 + Math.random() * .8,
    vx: (Math.random() - .5) * .6, r: Math.random() * 6, vr: (Math.random() - .5) * .05,
    t: Math.random() < .55 ? 'petal' : 'spark', ph: Math.random() * 6
  });
  for (let i = 0; i < 26; i++) { const p = mk(); p.y = Math.random() * H; items.push(p); }
  addEventListener('pointermove', e => { if (Math.random() < .5) trail.push({ x: e.clientX, y: e.clientY, life: 1 }); });
  (function loop(t) {
    x.clearRect(0, 0, W, H);
    items.forEach((p, i) => {
      p.y += p.vy; p.x += p.vx + Math.sin(t / 900 + p.ph) * .5; p.r += p.vr;
      if (p.y > H + 20) items[i] = mk();
      x.save(); x.translate(p.x, p.y); x.rotate(p.r);
      if (p.t === 'petal') {
        x.fillStyle = 'rgba(255,160,40,.55)';
        x.beginPath(); x.ellipse(0, 0, p.s, p.s / 2.2, 0, 0, 7); x.fill();
      } else {
        x.globalAlpha = .5 + Math.sin(t / 300 + p.ph) * .4;
        x.fillStyle = '#f1d77a'; x.shadowColor = '#d4af37'; x.shadowBlur = 10;
        x.beginPath(); x.arc(0, 0, p.s / 3, 0, 7); x.fill();
      }
      x.restore();
    });
    trail.forEach((s, i) => {
      s.life -= .03; s.y -= .5;
      if (s.life <= 0) return trail.splice(i, 1);
      x.globalAlpha = s.life; x.fillStyle = '#f1d77a'; x.font = (8 + s.life * 10) + 'px serif'; x.fillText('✦', s.x, s.y);
    });
    x.globalAlpha = 1;
    requestAnimationFrame(loop);
  })(0);
})();

/* ---------- rooms: view photo + book ---------- */
const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('p', lb);
let lbList = [], lbIdx = 0;
function openLB(list, i) { lbList = list; lbIdx = i; showLB(); lb.classList.add('open'); }
function showLB() { const it = lbList[lbIdx]; lbImg.src = it.src; lbImg.alt = it.cap; lbCap.textContent = it.cap; lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = ''; }
const stepLB = d => { lbIdx = (lbIdx + d + lbList.length) % lbList.length; showLB(); };
$('.lb-close', lb).onclick = () => lb.classList.remove('open');
$('.lb-prev', lb).onclick = () => stepLB(-1);
$('.lb-next', lb).onclick = () => stepLB(1);
lb.onclick = e => { if (e.target === lb) lb.classList.remove('open'); };
addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') lb.classList.remove('open');
  if (e.key === 'ArrowLeft') stepLB(-1);
  if (e.key === 'ArrowRight') stepLB(1);
});

const roomCards = $$('.room');
const roomList = roomCards.map(r => ({ src: $('img', r).getAttribute('src'), cap: r.dataset.room }));
roomCards.forEach((r, i) => {
  $('.view-img', r).onclick = () => openLB(roomList, i);
  $('.book-room', r).onclick = () => {
    $('[name=addon][value=Rooms]').checked = true;
    $('#bRoom').value = r.dataset.room;
    updateEstimate();
    switchFormTab('book');
    $('#booking').scrollIntoView({ behavior: 'smooth' });
  };
});

/* ---------- gallery ---------- */
const figs = $$('#galleryGrid figure');
function galleryList() { return figs.filter(f => !f.classList.contains('hide')).map(f => ({ src: $('img', f).getAttribute('src'), cap: $('figcaption', f).textContent, el: f })); }
figs.forEach(f => f.onclick = () => { const l = galleryList(); openLB(l, l.findIndex(i => i.el === f)); });
$$('.filters .chip').forEach(b => b.onclick = () => {
  $$('.filters .chip').forEach(x => x.classList.remove('active')); b.classList.add('active');
  figs.forEach(f => f.classList.toggle('hide', b.dataset.f !== 'all' && f.dataset.c !== b.dataset.f));
});

/* ---------- 360° panorama viewer (no libraries) ---------- */
(function pano() {
  const view = $('#pano'), vctx = view.getContext('2d');
  const RW = 720, RH = 405;
  const out = document.createElement('canvas'); out.width = RW; out.height = RH;
  const octx = out.getContext('2d'), img = octx.createImageData(RW, RH);
  const SW = 2048, SH = 1024;
  let src = null;

  /* procedurally painted equirectangular hall (stage at centre, dining at the back) */
  function paint() {
    const c = document.createElement('canvas'); c.width = SW; c.height = SH;
    const g = c.getContext('2d');
    const gold = '#d4af37';
    // ceiling
    let gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#0d0806'); gr.addColorStop(1, '#4a2a10');
    g.fillStyle = gr; g.fillRect(0, 0, SW, 300);
    g.strokeStyle = 'rgba(212,175,55,.35)'; g.lineWidth = 3;
    for (let i = 0; i < 32; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 300); g.stroke(); }
    for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(0, j * 75); g.lineTo(SW, j * 75); g.stroke(); }
    // walls
    gr = g.createLinearGradient(0, 300, 0, 650); gr.addColorStop(0, '#f1dfb6'); gr.addColorStop(1, '#b99a55');
    g.fillStyle = gr; g.fillRect(0, 300, SW, 350);
    g.strokeStyle = 'rgba(122,17,38,.6)'; g.lineWidth = 4;
    for (let i = 0; i < 16; i++) g.strokeRect(i * 128 + 18, 340, 92, 240);
    g.fillStyle = 'rgba(212,175,55,.8)'; g.fillRect(0, 300, SW, 16); g.fillRect(0, 640, SW, 14);
    // floor
    gr = g.createLinearGradient(0, 650, 0, SH); gr.addColorStop(0, '#6e1a2b'); gr.addColorStop(1, '#2a0911');
    g.fillStyle = gr; g.fillRect(0, 650, SW, SH - 650);
    g.strokeStyle = 'rgba(212,175,55,.25)'; g.lineWidth = 2;
    for (let i = 0; i < 64; i++) { g.beginPath(); g.moveTo(i * 32, 650); g.lineTo(i * 32, SH); g.stroke(); }
    for (let j = 0; j < 7; j++) { const y = 650 + Math.pow(j / 7, 1.4) * 374; g.beginPath(); g.moveTo(0, y); g.lineTo(SW, y); g.stroke(); }
    // pillars
    for (let i = 0; i < 12; i++) {
      const x = i * (SW / 12) + 40; if (Math.abs(x - SW / 2) < 330) continue;
      const pg = g.createLinearGradient(x, 0, x + 56, 0); pg.addColorStop(0, '#3a2a10'); pg.addColorStop(.5, '#a8832a'); pg.addColorStop(1, '#3a2a10');
      g.fillStyle = pg; g.fillRect(x, 250, 56, 420);
      g.fillStyle = gold; g.fillRect(x - 8, 250, 72, 22); g.fillRect(x - 8, 640, 72, 26);
    }
    // stage + mandapam (centre)
    const cx = SW / 2;
    g.fillStyle = '#2b1608'; g.fillRect(cx - 300, 380, 600, 270);
    g.strokeStyle = gold; g.lineWidth = 6; g.strokeRect(cx - 300, 380, 600, 270);
    g.beginPath(); g.moveTo(cx - 330, 380); g.quadraticCurveTo(cx, 170, cx + 330, 380); g.lineWidth = 12; g.stroke();
    for (let i = 0; i < 28; i++) {
      const t = i / 27, px = cx - 320 + t * 640, py = 380 - Math.sin(t * Math.PI) * 105 + 10;
      g.fillStyle = i % 2 ? '#e53935' : '#ff9a1f'; g.beginPath(); g.arc(px, py, 12, 0, 7); g.fill();
    }
    g.fillStyle = '#7a1126'; g.fillRect(cx - 120, 520, 240, 110); g.strokeStyle = gold; g.lineWidth = 4; g.strokeRect(cx - 120, 520, 240, 110);
    g.fillStyle = '#a3182f'; g.beginPath(); g.roundRect(cx - 80, 460, 160, 90, 40); g.fill(); g.stroke();
    g.fillStyle = '#ffd66b'; g.font = '700 54px serif'; g.textAlign = 'center'; g.fillText('GMR', cx, 425);
    // red carpet to stage
    g.fillStyle = '#8f1230';
    g.beginPath(); g.moveTo(cx - 60, 650); g.lineTo(cx + 60, 650); g.lineTo(cx + 200, SH); g.lineTo(cx - 200, SH); g.fill();
    // chairs (rows on both sides of carpet)
    for (let r = 0; r < 5; r++) {
      const y = 690 + r * 55, s = 1 + r * .35;
      for (let k = 0; k < 6; k++) for (const side of [-1, 1]) {
        const x = cx + side * (150 + k * 50 * s * .9 + r * 20);
        g.fillStyle = '#e8d8a8'; g.fillRect(x - 14 * s, y, 28 * s, 24 * s);
        g.fillStyle = gold; g.fillRect(x - 14 * s, y - 14 * s, 28 * s, 6 * s);
      }
    }
    // dining tables at the back (x≈0 / SW)
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) {
      let x = (k - 3) * 120 + (r % 2) * 40; x = (x + SW) % SW;
      const y = 700 + r * 90, s = 1 + r * .3;
      g.fillStyle = '#f6efdc'; g.strokeStyle = gold; g.lineWidth = 3;
      g.beginPath(); g.ellipse(x, y, 46 * s, 18 * s, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#7a1126'; g.beginPath(); g.arc(x - 24 * s, y + 24 * s, 10 * s, 0, 7); g.arc(x + 24 * s, y + 24 * s, 10 * s, 0, 7); g.fill();
    }
    // chandeliers
    [[300, 140], [800, 120], [1270, 140], [1750, 120], [SW / 2, 100], [30, 130], [SW - 30, 130]].forEach(([x, y]) => {
      g.strokeStyle = gold; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke();
      const rg = g.createRadialGradient(x, y + 20, 5, x, y + 20, 90); rg.addColorStop(0, 'rgba(255,230,150,.9)'); rg.addColorStop(1, 'rgba(255,200,80,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y + 20, 90, 0, 7); g.fill();
      g.fillStyle = gold; g.beginPath(); g.ellipse(x, y, 36, 16, 0, 0, 7); g.fill();
      for (let i = -3; i <= 3; i++) { g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x + i * 11, y + 24 + Math.abs(i) * -2, 4, 0, 7); g.fill(); }
    });
    // garland lights along wall top
    for (let i = 0; i < 128; i++) { g.fillStyle = i % 2 ? '#ff9a1f' : '#ffe08a'; g.beginPath(); g.arc(i * 16 + 8, 330 + Math.sin(i * .8) * 6, 5, 0, 7); g.fill(); }
    return c;
  }

  let srcData = null;
  function setSource(canvasOrImg) {
    const c = document.createElement('canvas'); c.width = SW; c.height = SH;
    c.getContext('2d').drawImage(canvasOrImg, 0, 0, SW, SH);
    srcData = c.getContext('2d').getImageData(0, 0, SW, SH).data; dirty = true;
  }

  /* camera */
  let yaw = 0, pitch = 0, fov = 100, dirty = true, auto = true, dragging = false, lastX = 0, lastY = 0, target = null;
  const rad = Math.PI / 180;

  function render() {
    if (!srcData) return;
    const th = Math.tan(fov * rad / 2), asp = RW / RH, d = img.data;
    const cp = Math.cos(pitch * rad), sp = Math.sin(pitch * rad), cy = Math.cos(yaw * rad), sy = Math.sin(yaw * rad);
    let o = 0;
    for (let j = 0; j < RH; j++) {
      const ny = -((j + .5) / RH - .5) * 2 * th;
      for (let i = 0; i < RW; i++) {
        const nx = ((i + .5) / RW - .5) * 2 * th * asp;
        // ray (nx, ny, 1): pitch about X then yaw about Y
        const y1 = ny * cp + sp, z1 = -ny * sp + cp;
        const x2 = nx * cy + z1 * sy, z2 = -nx * sy + z1 * cy;
        const lon = Math.atan2(x2, z2), lat = Math.atan2(y1, Math.hypot(x2, z2));
        let u = ((lon / (2 * Math.PI) + .5) * SW) | 0, v = ((.5 - lat / Math.PI) * SH) | 0;
        if (u >= SW) u = SW - 1; if (v < 0) v = 0; if (v >= SH) v = SH - 1;
        const s = (v * SW + u) * 4;
        d[o++] = srcData[s]; d[o++] = srcData[s + 1]; d[o++] = srcData[s + 2]; d[o++] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    vctx.imageSmoothingEnabled = true; vctx.imageSmoothingQuality = 'high';
    vctx.drawImage(out, 0, 0, view.width, view.height);
  }

  function loop() {
    if (target) {
      const dy = ((target.yaw - yaw + 540) % 360) - 180;
      yaw += dy * .08; pitch += (target.pitch - pitch) * .08;
      if (Math.abs(dy) < .3) target = null; dirty = true;
    } else if (auto && !dragging) { yaw += .12; dirty = true; }
    if (dirty) { dirty = false; render(); }
    requestAnimationFrame(loop);
  }

  /* interaction */
  view.addEventListener('pointerdown', e => { dragging = true; auto = false; target = null; lastX = e.clientX; lastY = e.clientY; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', e => {
    if (!dragging) return;
    const k = fov / view.clientWidth;
    yaw -= (e.clientX - lastX) * k; pitch += (e.clientY - lastY) * k;
    pitch = Math.max(-75, Math.min(75, pitch)); lastX = e.clientX; lastY = e.clientY; dirty = true;
  });
  const end = () => dragging = false;
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  view.addEventListener('wheel', e => { e.preventDefault(); fov = Math.max(40, Math.min(110, fov + e.deltaY * .05)); dirty = true; }, { passive: false });
  const pts = new Map(); let pd = 0;
  view.addEventListener('pointerdown', e => pts.set(e.pointerId, e));
  view.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pd) { fov = Math.max(40, Math.min(110, fov - (d - pd) * .2)); dirty = true; } pd = d; }
  });
  const clr = e => { pts.delete(e.pointerId); pd = 0; };
  view.addEventListener('pointerup', clr); view.addEventListener('pointercancel', clr);

  const views = { hall: { yaw: 90, pitch: 0 }, stage: { yaw: 0, pitch: 4 }, dining: { yaw: 180, pitch: -6 } };
  $$('.tour-ui [data-view]').forEach(b => b.onclick = () => {
    $$('.tour-ui [data-view]').forEach(x => x.classList.remove('active')); b.classList.add('active');
    auto = false; target = views[b.dataset.view]; $('#autoBtn').classList.remove('active');
  });
  $('#autoBtn').onclick = e => { auto = !auto; e.currentTarget.classList.toggle('active', auto); };
  $('#autoBtn').classList.add('active');
  $('#fsBtn').onclick = () => { const t = $('.tour'); document.fullscreenElement ? document.exitFullscreen() : t.requestFullscreen && t.requestFullscreen(); };
  document.addEventListener('fullscreenchange', () => { view.width = document.fullscreenElement ? 1280 : 960; view.height = document.fullscreenElement ? 720 : 540; dirty = true; });

  setSource(paint());
  // use your own photo if present
  const photo = new Image();
  photo.onload = () => setSource(photo);
  photo.src = 'images/panorama.jpg';
  loop();
})();

/* ---------- food carousel ---------- */
(function carousel() {
  const root = $('#foodCarousel'), track = $('.car-track', root), n = track.children.length, dots = $('.car-dots', root);
  let i = 0, timer;
  for (let k = 0; k < n; k++) { const d = document.createElement('i'); d.onclick = () => go(k); dots.appendChild(d); }
  function go(k) {
    i = (k + n) % n; track.style.transform = `translateX(-${i * 100}%)`;
    $$('i', dots).forEach((d, x) => d.classList.toggle('on', x === i)); restart();
  }
  const restart = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 4500); };
  $('.prev', root).onclick = () => go(i - 1); $('.next', root).onclick = () => go(i + 1);
  let sx = 0;
  root.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  root.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); });
  go(0);
})();

/* menu tabs */
$$('.menu-tabs .tab').forEach(t => t.onclick = () => {
  $$('.menu-tabs .tab').forEach(x => x.classList.remove('active')); t.classList.add('active');
  $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 't-' + t.dataset.t));
});

/* testimonials */
(function testi() {
  const root = $('#testi'), q = $$('blockquote', root), dots = $('.dots', root); let i = 0;
  q.forEach((_, k) => { const d = document.createElement('i'); d.onclick = () => show(k); dots.appendChild(d); });
  function show(k) { i = k; q.forEach((b, x) => b.classList.toggle('show', x === i)); $$('i', dots).forEach((d, x) => d.classList.toggle('on', x === i)); }
  show(0); setInterval(() => show((i + 1) % q.length), 5000);
})();

/* ---------- availability calendar ---------- */
(function calendar() {
  const root = $('#cal'); const now = new Date(); let y = now.getFullYear(), m = now.getMonth();
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function draw() {
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let h = `<div class="cal-head"><button id="cp">‹</button><span>${names[m]} ${y}</span><button id="cn">›</button></div><div class="cal-grid">`;
    ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(d => h += `<div class="dow">${d}</div>`);
    for (let i = 0; i < first; i++) h += '<div></div>';
    const sel = $('#bDate').value;
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d), past = dt < today, b = isBooked(y, m, d), k = iso(y, m, d);
      const cls = ['d', past ? 'past' : b ? 'booked' : 'free', isMuhurtham(y, m, d) && !past ? 'muhurtham' : '', sel === k ? 'sel' : ''].join(' ');
      h += `<div class="${cls}" data-date="${k}" title="${past ? '' : b ? 'Booked' : 'Available'}">${d}</div>`;
    }
    root.innerHTML = h + '</div>';
    $('#cp').onclick = () => { m--; if (m < 0) { m = 11; y--; } draw(); };
    $('#cn').onclick = () => { m++; if (m > 11) { m = 0; y++; } draw(); };
    $$('.d.free', root).forEach(el => el.onclick = () => {
      $('#bDate').value = el.dataset.date; switchFormTab('book'); updateEstimate();
      $('#booking').scrollIntoView({ behavior: 'smooth' }); draw();
    });
  }
  draw(); window.redrawCal = draw;
})();

/* ---------- forms ---------- */
const todayStr = new Date().toISOString().slice(0, 10);
['#qDate', '#bDate'].forEach(s => $(s).min = todayStr);

$('#quickForm').onsubmit = e => {
  e.preventDefault();
  const d = $('#qDate').value, msg = $('#qMsg');
  if (!d) return;
  if (isDateBooked(d)) { msg.className = 'strip-msg bad'; msg.textContent = '😔 Sorry, that date is already booked. Please try another date.'; return; }
  msg.className = 'strip-msg ok'; msg.textContent = '🎉 Great news – that date is available! Taking you to booking…';
  $('#bDate').value = d; $('#bType').value = $('#qType').value; $('#bGuests').value = $('#qGuests').value;
  updateEstimate(); setTimeout(() => { switchFormTab('book'); $('#booking').scrollIntoView({ behavior: 'smooth' }); }, 900);
};

function switchFormTab(t) {
  $$('.form-card > .tabs .tab').forEach(x => x.classList.toggle('active', x.dataset.ft === t));
  $('#bookForm').classList.toggle('show', t === 'book'); $('#enqForm').classList.toggle('show', t === 'enq');
}
$$('.form-card > .tabs .tab').forEach(t => t.onclick = () => switchFormTab(t.dataset.ft));
$$('[data-pack]').forEach(a => a.addEventListener('click', () => { $('#bPack').value = a.dataset.pack; updateEstimate(); }));

const money = n => '₹' + n.toLocaleString('en-IN');
function updateEstimate() {
  const f = $('#bookForm'); let total = CONFIG.packages[f.pack.value] || 0;
  $$('[name=addon]:checked', f).forEach(c => {
    if (c.value === 'Rooms') total += (CONFIG.rooms[$('#bRoom').value] || 0) * (+$('#bRoomQty').value || 1);
    else total += CONFIG.addons[c.value] || 0;
  });
  $('#estimate b').textContent = money(total);
}
$('#bookForm').addEventListener('input', updateEstimate); updateEstimate();

function bookingText(f) {
  const addons = $$('[name=addon]:checked', f).map(c => c.value === 'Rooms' ? `${$('#bRoomQty').value} × ${$('#bRoom').value}` : c.value).join(', ') || 'None';
  return `*GMR Conventions – Booking Request*\nName: ${f.name.value}\nPhone: ${f.phone.value}\nEvent: ${f.type.value}\nDate: ${f.date.value}\nGuests: ${f.guests.value}\nPackage: ${f.pack.value}\nAdd-ons: ${addons}\nEstimate: ${$('#estimate b').textContent}\nMessage: ${f.msg.value || '-'}`;
}
function validBook(f, msg) {
  msg.className = 'form-msg bad';
  if (!f.name.value.trim()) return msg.textContent = 'Please enter your name.', false;
  if (!/^[6-9]\d{9}$/.test(f.phone.value)) return msg.textContent = 'Please enter a valid 10-digit mobile number.', false;
  if (!f.date.value) return msg.textContent = 'Please choose your event date.', false;
  if (isDateBooked(f.date.value)) return msg.textContent = 'That date is already booked – please pick another from the calendar.', false;
  return true;
}
$('#bookForm').onsubmit = e => {
  e.preventDefault(); const f = e.target, msg = $('#bookMsg');
  if (!validBook(f, msg)) return;
  saveRequest('bookings', { ...Object.fromEntries(new FormData(f)), at: Date.now() });
  msg.className = 'form-msg ok'; msg.textContent = '✅ Opening WhatsApp with your request…';
  open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(bookingText(f))}`, '_blank');
};
$('#saveBook').onclick = () => {
  const f = $('#bookForm'), msg = $('#bookMsg'); if (!validBook(f, msg)) return;
  saveRequest('bookings', { ...Object.fromEntries(new FormData(f)), at: Date.now() });
  msg.className = 'form-msg ok'; msg.textContent = '✅ Request saved on this device. Please also send it on WhatsApp or call us to confirm.';
};
$('#enqForm').onsubmit = e => {
  e.preventDefault(); const f = e.target, msg = $('#enqMsg'); msg.className = 'form-msg bad';
  if (!f.name.value.trim() || !/^[6-9]\d{9}$/.test(f.phone.value) || !f.msg.value.trim()) { msg.textContent = 'Please fill name, a valid 10-digit mobile and your question.'; return; }
  saveRequest('enquiries', { ...Object.fromEntries(new FormData(f)), at: Date.now() });
  msg.className = 'form-msg ok'; msg.textContent = '✅ Opening WhatsApp…';
  const t = `*GMR Conventions – Enquiry*\nName: ${f.name.value}\nPhone: ${f.phone.value}\nEmail: ${f.email.value || '-'}\nQuestion: ${f.msg.value}`;
  open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`, '_blank');
};
function saveRequest(key, obj) { const l = store.get('gmr_' + key, []); l.push(obj); store.set('gmr_' + key, l); }

