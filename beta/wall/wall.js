'use strict';
/* 말씀 성벽 시안. 그림은 모두 캔버스에 그린다. L = 위협의 정도(0 평안 ~ 4 가장 큼) */
const $ = (q) => document.querySelector(q), cv = $('#c'), X = cv.getContext('2d');
const NAMES = '창세기,출애굽기,레위기,민수기,신명기,여호수아,사사기,룻기,사무엘상,사무엘하,열왕기상,열왕기하,역대상,역대하,에스라,느헤미야,에스더,욥기,시편,잠언,전도서,아가,이사야,예레미야,예레미야애가,에스겔,다니엘,호세아,요엘,아모스,오바댜,요나,미가,나훔,하박국,스바냐,학개,스가랴,말라기,마태복음,마가복음,누가복음,요한복음,사도행전,로마서,고린도전서,고린도후서,갈라디아서,에베소서,빌립보서,골로새서,데살로니가전서,데살로니가후서,디모데전서,디모데후서,디도서,빌레몬서,히브리서,야고보서,베드로전서,베드로후서,요한일서,요한이서,요한삼서,유다서,요한계시록'.split(',');
const READ0 = [6, 28, 30, 33, 34, 35, 36, 42, 52, 54, 55, 56, 60, 62, 63, 64], NEXT = 50;
let fill = {}; const reset = () => { fill = { 18: 0.15, 19: 0.6 }; READ0.forEach((i) => { fill[i] = 1; }); }; reset();
const CON = [
  ['가. 파수꾼의 성벽', '성 안에서 성벽을 바라봅니다. 읽은 책은 돌이 되어 튀어나오고, 안 읽은 책은 빈자리로 남습니다. 적은 성벽 너머에서 몰려와 사다리를 타고 넘어옵니다.'],
  ['나. 성 밖의 전장', '성 밖에서 전쟁터 전체를 봅니다. 군대가 불화살을 쏘고 통나무로 들이받으며 성벽을 공격합니다. 벽돌이 작아서 폰에서는 책 이름이 안 보입니다.'],
  ['다. 등불과 그림자', '말씀의 등불이 성벽을 비춥니다. 안 읽을수록 어둠이 좁혀 오고, 그림자 손과 비웃는 말이 다가옵니다. 읽으면 빛이 다시 넓어집니다.'],
];
const DAYS = [[0, '0일', 0], [1, '1일', 1], [3, '3일', 2], [7, '7일', 3], [14, '14일', 4]];
const WIN = [
  ['우리 하나님이 우리를 위하여 싸우시리라', '느헤미야 4:20'],
  ['우리의 모든 대적과 주위에 있는 이방 족속들이 이를 듣고 다 두려워하여 크게 낙담하였으니', '느헤미야 6:16'],
  ['주의 말씀은 내 발에 등이요 내 길에 빛이니이다', '시편 119:105'],
];
const TAUNT = ['내일 읽어도 되잖아', '오늘은 너무 피곤해', '이미 많이 밀렸는데', '너 하나 안 읽는다고', '여우가 올라가도 무너지리라'];
let con = 0, day = 0, L = 0, want = 0, W = 0, H = 0, u = 1, win = -1, drop = null, sh = 0, dust = [], arrows = [], lastHit = 0, now = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ez = (x) => x * x * (3 - 2 * x);
const rgb = (a, b, k) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()})`;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

/* ───── 성벽 ───── */
let wall = null, B = null;
function layout() {
  if (con === 1) { const w = Math.min(W * 0.94, H * 1.5), h = H * 0.36; return { x: (W - w) / 2, y: H * 0.33, w, h, names: w / 6.5 > 88 }; }
  const top = con === 0 ? H * 0.37 : H * 0.15; return { x: 0, y: top, w: W, h: H - top, names: true };
}
function cells(b) {
  const rh = b.h / 11, bw = b.w / 6.5, out = []; let i = 0;
  for (let r = 0; r < 11; r++) { let x = b.x; if (r % 2) { out.push({ x, y: b.y + r * rh, w: bw / 2, h: rh, i: -1 }); x += bw / 2; } for (let k = 0; k < 6; k++, i++) { out.push({ x, y: b.y + r * rh, w: bw, h: rh, i }); x += bw; } if (!(r % 2)) out.push({ x, y: b.y + r * rh, w: bw / 2, h: rh, i: -1 }); }
  return out;
}
/* 튀어나온 돌 하나: 앞면, 윗면, 옆면, 아래 그림자 */
function stone(g, x, y, w, h, c, d, seed) {
  const [r, gg, b] = c, s = (k) => `rgb(${[r, gg, b].map((v) => Math.round(cl(v * k, 0, 255))).join()})`;
  g.fillStyle = 'rgba(0,0,0,.42)'; rr(g, x + d * 0.7, y + d * 0.9, w, h + d * 0.7, 4 * u); g.fill();
  g.fillStyle = s(0.42); g.beginPath(); g.moveTo(x + 2, y + h - 3); g.lineTo(x + w - 1, y + h - 3); g.lineTo(x + w + d * 0.5, y + h + d * 0.6); g.lineTo(x + d * 0.5, y + h + d * 0.6); g.fill();
  g.fillStyle = s(0.58); g.beginPath(); g.moveTo(x + w - 3, y + 2); g.lineTo(x + w + d * 0.5, y + d * 0.6); g.lineTo(x + w + d * 0.5, y + h + d * 0.6); g.lineTo(x + w - 3, y + h); g.fill();
  const f = g.createLinearGradient(x, y, x + w * 0.25, y + h); f.addColorStop(0, s(1.22)); f.addColorStop(0.5, s(1)); f.addColorStop(1, s(0.78)); g.fillStyle = f; rr(g, x, y, w, h, 3.5 * u); g.fill();
  g.save(); g.clip();
  for (let k = 0; k < 13; k++) { const a = rnd(seed * 31 + k), q = rnd(seed * 17 + k * 3); g.fillStyle = k % 2 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(x + a * w, y + q * h, (2 + 7 * rnd(k + seed)) * u, (1 + 2.5 * rnd(k * 7 + seed)) * u, a * 3, 0, 7); g.fill(); }
  g.restore();
  g.lineWidth = 1.6 * u; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(x + 2, y + h - 4); g.lineTo(x + 2, y + 1.5); g.lineTo(x + w - 4, y + 1.5); g.stroke();
}
/* 아직 비어 있는 자리 */
function socket(g, x, y, w, h, seed) {
  g.fillStyle = '#15130f'; rr(g, x, y, w, h, 3 * u); g.fill(); g.save(); g.clip();
  let f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, 'rgba(0,0,0,.75)'); f.addColorStop(0.45, 'rgba(58,50,40,.55)'); f.addColorStop(1, 'rgba(112,98,76,.75)'); g.fillStyle = f; g.fillRect(x, y, w, h);
  f = g.createLinearGradient(x, 0, x + 9 * u, 0); f.addColorStop(0, 'rgba(0,0,0,.6)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(x, y, 9 * u, h);
  for (let k = 0; k < 6; k++) { const a = rnd(seed * 9 + k), z = (2 + 4.5 * rnd(seed + k * 5)) * u; g.fillStyle = k % 2 ? '#6b5d48' : '#4b4133'; g.beginPath(); g.ellipse(x + a * w, y + h - z * 0.4, z * 1.3, z, 0, 0, 7); g.fill(); }
  g.restore();
}
const GREEN = [58, 138, 82], GOLD = [193, 126, 48], GREY = [124, 116, 100];
function label(g, c, on) {
  const n = NAMES[c.i]; let two = n.length > 5 ? (n.startsWith('데살') ? ['데살로니가', n.slice(5)] : n.length > 5 ? ['예레미야', '애가'] : [n]) : [n];
  let z = Math.min(c.h * (two.length > 1 ? 0.33 : 0.44), c.w / Math.max(...two.map((t) => t.length)) * 1.0, 22 * u);
  g.font = `${on ? 700 : 400} ${z}px "Gowun Dodum",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  two.forEach((t, k) => { const y = c.y + c.h / 2 + (k - (two.length - 1) / 2) * z * 1.12; g.lineWidth = 3 * u; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(t, c.x + c.w / 2, y); g.fillStyle = on ? '#fff' : '#d8cfbb'; g.fillText(t, c.x + c.w / 2, y); });
}
function buildWall() {
  const D = Math.min(2, devicePixelRatio || 1); wall = document.createElement('canvas'); wall.width = W * D; wall.height = H * D; const g = wall.getContext('2d'); g.scale(D, D);
  const b = B = layout(); b.cells = cells(b); const gap = Math.max(1.5, 2.6 * u), d = con === 1 ? 3 * u : 5 * u;
  /* 성가퀴와 파수 길 */
  const mh = b.mh = Math.max(16, con === 1 ? H * 0.042 : H * 0.05), n = b.n = Math.max(7, Math.round(b.w / (56 * u))), mw = b.w / n;
  g.fillStyle = '#6d6453'; g.fillRect(b.x, b.y - mh * 0.5, b.w, mh * 0.5 + 2);
  const q = g.createLinearGradient(0, b.y - mh * 0.5, 0, b.y); q.addColorStop(0, '#a2967e'); q.addColorStop(1, '#5a5142'); g.fillStyle = q; g.fillRect(b.x, b.y - mh * 0.5, b.w, mh * 0.5);
  for (let k = 0; k < n; k++) stone(g, b.x + k * mw + mw * 0.18, b.y - mh * 1.5, mw * 0.62, mh * 1.35, [150, 139, 116], 4 * u, k + 90);
  g.fillStyle = '#3a3328'; g.fillRect(b.x, b.y, b.w, b.h);
  for (const c of b.cells) if (c.i >= 0 && (fill[c.i] || 0) < 1) socket(g, c.x + gap / 2, c.y + gap / 2, c.w - gap, c.h - gap, c.i);
  for (const c of b.cells) {
    const x = c.x + gap / 2, y = c.y + gap / 2, w = c.w - gap, h = c.h - gap - (con === 1 ? 1 : 2);
    if (c.i < 0) { stone(g, x, y, w, h, GREY, d * 0.5, c.y + c.x); continue; }
    const f = fill[c.i] || 0; if (f) stone(g, x, y, w * f, h, c.i < 39 ? GREEN : GOLD, d, c.i + 3);
    if (b.names) label(g, c, f >= 1);
  }
  const s = g.createLinearGradient(0, b.y, 0, b.y + b.h); s.addColorStop(0, 'rgba(255,240,200,.10)'); s.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = s; g.fillRect(b.x, b.y, b.w, b.h);
}

/* ───── 사람과 적 ───── */
/* 적: 얼굴 없는 그림자 군사. s = 키 */
function foe(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); if (o.r) g.rotate(o.r); g.scale(s / 100, s / 100);
  const bob = Math.sin(t * 5 + x) * 2; g.translate(0, bob);
  if (o.flag) { g.strokeStyle = '#2a1a14'; g.lineWidth = 4; g.beginPath(); g.moveTo(34, 0); g.lineTo(34, -165); g.stroke(); g.fillStyle = '#8f2a20'; g.beginPath(); g.moveTo(34, -165); for (let k = 0; k <= 6; k++) g.lineTo(34 + k * 10, -165 + Math.sin(t * 6 - k) * 4 * (k / 6)); for (let k = 6; k >= 0; k--) g.lineTo(34 + k * 10, -132 + Math.sin(t * 6 - k) * 4 * (k / 6)); g.fill(); }
  else if (!o.climb) { g.strokeStyle = '#3b2a22'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 4); g.lineTo(32, -140); g.stroke(); g.fillStyle = '#a7a39a'; g.beginPath(); g.moveTo(32, -160); g.lineTo(39, -136); g.lineTo(25, -136); g.fill(); }
  const f = g.createLinearGradient(-30, 0, 34, 0); f.addColorStop(0, '#0d0a12'); f.addColorStop(0.75, '#231a28'); f.addColorStop(1, '#6b2e24'); g.fillStyle = f;
  g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(-34, -60, -17, -70); g.lineTo(17, -70); g.quadraticCurveTo(34, -60, 32, 0); g.fill();
  if (o.climb) { g.lineCap = 'round'; g.strokeStyle = '#1b1420'; g.lineWidth = 13; const a = Math.sin(t * 4 + x) * 9; g.beginPath(); g.moveTo(-20, -56); g.lineTo(-34, -92 + a); g.moveTo(20, -56); g.lineTo(34, -92 - a); g.stroke(); }
  if (o.climb) { g.strokeStyle = 'rgba(255,120,60,.55)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(17, -70); g.quadraticCurveTo(34, -60, 32, 0); g.moveTo(21, -84); g.quadraticCurveTo(20, -110, 0, -112); g.stroke(); }
  g.fillStyle = f; g.beginPath(); g.ellipse(0, -84, 17, 19, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-21, -82); g.quadraticCurveTo(-20, -110, 0, -112); g.quadraticCurveTo(20, -110, 21, -82); g.lineTo(13, -90); g.lineTo(-13, -90); g.fill();
  g.fillStyle = '#7d2219'; g.beginPath(); g.moveTo(-4, -110); g.quadraticCurveTo(0, -132, 15, -122); g.lineTo(5, -108); g.fill();
  if (!o.back) { const bl = Math.sin(t * 1.3 + x * 3) > 0.97 ? 0.1 : 1; g.fillStyle = '#ff5a35'; g.shadowColor = '#ff3a1a'; g.shadowBlur = 8; g.beginPath(); g.ellipse(-6.5, -83, 3.4, 2.4 * bl, 0.25, 0, 7); g.ellipse(6.5, -83, 3.4, 2.4 * bl, -0.25, 0, 7); g.fill(); g.shadowBlur = 0; }
  if (!o.climb) { g.fillStyle = '#3a2523'; g.beginPath(); g.arc(-17, -38, 21, 0, 7); g.fill(); g.strokeStyle = '#8b5a3a'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = '#8b5a3a'; g.beginPath(); g.arc(-17, -38, 5, 0, 7); g.fill(); }
  g.restore();
}
/* 파수꾼: 한 손에 창이나 나팔 */
function guard(g, x, y, s, t, horn, face = 1) {
  g.save(); g.translate(x, y); g.scale((s / 100) * face, s / 100); const br = Math.sin(t * 2 + x) * 1.5;
  if (!horn) { g.strokeStyle = '#7a5427'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(28, 0); g.lineTo(28, -142); g.stroke(); g.fillStyle = '#f4ecd2'; g.beginPath(); g.moveTo(28, -165); g.lineTo(36, -138); g.lineTo(20, -138); g.fill(); }
  g.fillStyle = '#e9dfc6'; g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(-25, -60, -14, -72 + br); g.lineTo(14, -72 + br); g.quadraticCurveTo(25, -60, 24, 0); g.fill();
  g.fillStyle = '#3f7fae'; g.beginPath(); g.moveTo(-14, -72 + br); g.lineTo(0, -72 + br); g.lineTo(-10, 0); g.lineTo(-24, 0); g.quadraticCurveTo(-25, -60, -14, -72 + br); g.fill();
  g.fillStyle = '#c1873a'; g.fillRect(-22, -38, 44, 6);
  g.fillStyle = '#d9a679'; g.beginPath(); g.arc(0, -86 + br, 14, 0, 7); g.fill(); g.fillStyle = '#4a3222'; g.beginPath(); g.arc(0, -82 + br, 14, 0.15, Math.PI - 0.15); g.fill(); g.fillStyle = '#d9a679'; g.beginPath(); g.arc(0, -88 + br, 10.5, 0, 7); g.fill();
  g.fillStyle = '#f7f1df'; g.beginPath(); g.arc(0, -91 + br, 14.5, Math.PI, 0); g.lineTo(14.5, -84 + br); g.lineTo(-14.5, -88 + br); g.fill();
  g.fillStyle = '#2b1c12'; g.beginPath(); g.arc(-4, -86 + br, 1.7, 0, 7); g.arc(5, -86 + br, 1.7, 0, 7); g.fill();
  if (horn) { g.strokeStyle = '#e9dfc6'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, -58); g.lineTo(26, -74); g.stroke(); g.strokeStyle = '#f1d79a'; g.lineWidth = 7; g.beginPath(); g.moveTo(10, -80); g.quadraticCurveTo(38, -76, 50, -104); g.stroke(); g.fillStyle = '#fbe9b8'; g.beginPath(); g.ellipse(51, -107, 10, 6, -0.4, 0, 7); g.fill(); }
  else { g.fillStyle = '#b8862f'; g.beginPath(); g.ellipse(-16, -40, 17, 23, 0, 0, 7); g.fill(); g.strokeStyle = '#f0cf7a'; g.lineWidth = 3; g.stroke(); }
  g.restore();
}
function flame(g, x, y, s, t) {
  const glow = g.createRadialGradient(x, y, 0, x, y, s * 5); glow.addColorStop(0, 'rgba(255,176,70,.45)'); glow.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = glow; g.fillRect(x - s * 5, y - s * 5, s * 10, s * 10);
  [['#f2701d', 1], ['#ffb43a', 0.68], ['#fff0b0', 0.36]].forEach(([c, k]) => { const w = Math.sin(t * 11 + x) * s * 0.25; g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.55 * k, y); g.quadraticCurveTo(x - s * 0.6 * k, y - s * 0.9 * k, x + w * k, y - s * 2 * k * (1 + 0.12 * Math.sin(t * 17 + x))); g.quadraticCurveTo(x + s * 0.6 * k, y - s * 0.9 * k, x + s * 0.55 * k, y); g.fill(); });
}
function ladder(g, x0, y0, x1, y1, w) { g.strokeStyle = '#6e4a26'; g.lineWidth = Math.max(2.5, w * 0.12); g.lineCap = 'round'; const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2, n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (w * 0.5)); g.beginPath(); g.moveTo(x0 - dx, y0 - dy); g.lineTo(x1 - dx, y1 - dy); g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1 + dx, y1 + dy); for (let k = 1; k < n; k++) { const q = k / n, x = mix(x0, x1, q), y = mix(y0, y1, q); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); } g.stroke(); }

/* ───── 하늘과 땅 ───── */
function sky(g, t, h) {
  const k = cl(L / 3), f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, rgb([92, 158, 205], [18, 14, 30], k)); f.addColorStop(0.6, rgb([190, 218, 214], [66, 28, 38], k)); f.addColorStop(1, rgb([255, 226, 160], [150, 58, 34], k)); g.fillStyle = f; g.fillRect(0, 0, W, h);
  const sx = W * 0.78, sy = h * mix(0.42, 0.25, k), sr = 24 * u; const gl = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 5); gl.addColorStop(0, k > 0.6 ? 'rgba(255,110,70,.45)' : 'rgba(255,240,190,.8)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, h); g.fillStyle = rgb([255, 246, 210], [222, 92, 62], k); g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
  for (let i = 0; i < 6; i++) { const x = ((rnd(i) * 1.4 * W + t * (5 + i * 2) * u) % (W * 1.4)) - W * 0.2, y = h * (0.1 + rnd(i + 9) * 0.45), z = (26 + rnd(i + 4) * 34) * u; g.fillStyle = k > 0.5 ? `rgba(18,10,20,${0.6 * k})` : 'rgba(255,255,255,.72)'; g.beginPath(); g.ellipse(x, y, z * 1.5, z * 0.32, 0, 0, 7); g.ellipse(x - z * 0.4, y - z * 0.22, z * 0.6, z * 0.36, 0, 0, 7); g.ellipse(x + z * 0.4, y - z * 0.16, z * 0.75, z * 0.34, 0, 0, 7); g.fill(); }
  /* 새: 평안할 때 흰 비둘기, 위태로우면 까마귀 */
  for (let i = 0; i < (k > 0.5 ? 7 : 4); i++) { const x = ((rnd(i + 40) * W + t * (22 + i * 5) * u) % (W + 60)) - 30, y = h * (0.12 + 0.34 * rnd(i + 50)) + Math.sin(t + i) * 6, a = Math.sin(t * 9 + i * 2) * 5 * u; g.strokeStyle = k > 0.5 ? '#0c0810' : '#fff'; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(x - 10 * u, y - a); g.quadraticCurveTo(x - 4 * u, y - 4 * u, x, y); g.quadraticCurveTo(x + 4 * u, y - 4 * u, x + 10 * u, y - a); g.stroke(); }
}
function hills(g, y, amp, seed, a, b) { const k = cl(L / 3); g.fillStyle = rgb(a, b, k); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, y - amp * (0.5 + 0.35 * Math.sin(x / (90 * u) + seed) + 0.15 * Math.sin(x / (31 * u) + seed * 3))); g.lineTo(W, H); g.fill(); }
/* i번째 적이 나타난 정도 */
const pres = (i, n, from, to) => ez(cl((L - mix(from, to, i / n)) * 2.2));

/* ───── 부딪힘, 먼지, 화살 ───── */
function hit(p) { sh = 9 * u * p; for (let k = 0; k < 26 * p; k++) dust.push({ x: B.x + Math.random() * B.w, y: B.y + Math.random() * B.h * 0.8, vx: (Math.random() - 0.5) * 20, vy: 10 + Math.random() * 40, r: (1.5 + Math.random() * 4) * u, l: 1.4 }); }
function fx(g, dt) {
  dust = dust.filter((p) => (p.l -= dt) > 0); for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; g.fillStyle = `rgba(196,180,148,${cl(p.l) * 0.75})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
  arrows = arrows.filter((a) => (a.t += dt) < a.d + 2.4);
  for (const a of arrows) { const q = Math.min(1, a.t / a.d), x = mix(a.x0, a.x1, q), y = mix(a.y0, a.y1, q) - Math.sin(q * Math.PI) * a.h, q2 = q - 0.03, x2 = mix(a.x0, a.x1, q2), y2 = mix(a.y0, a.y1, q2) - Math.sin(q2 * Math.PI) * a.h, an = Math.atan2(y - y2, x - x2), al = cl((a.d + 2.4 - a.t) * 1.5); g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(an); g.strokeStyle = '#3a2618'; g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(0, 0); g.lineTo(-26 * u, 0); g.stroke(); g.restore(); g.globalAlpha = al; flame(g, x, y, 5 * u, now); g.globalAlpha = 1; }
}
let nextArrow = 0;
function battle(t) {
  if (win >= 0) return;
  if (con < 2 && L > 2.5 && t - lastHit > (L > 3.5 ? 2.6 : 3.8)) { lastHit = t; hit(L > 3.5 ? 1 : 0.6); }
  if (con < 2 && L > 2.6 && t > nextArrow) { nextArrow = t + (L > 3.5 ? 0.45 : 1.1); const x = Math.random() * W; arrows.push(con ? { x0: x, y0: H * 0.86, x1: B.x + Math.random() * B.w, y1: B.y + Math.random() * B.h * 0.7, h: H * 0.2, d: 1.1, t: 0 } : { x0: x, y0: B.y - B.mh, x1: cl(x + (Math.random() - 0.5) * W * 0.5, 20, W - 20), y1: B.y + (0.15 + Math.random() * 0.6) * B.h, h: H * 0.26, d: 1.3, t: 0 }); }
}

/* ───── 가: 성 안에서 ───── */
function sceneA(g, t) {
  const y = B.y, s = H * 0.085;
  sky(g, t, y); hills(g, y * 0.72, 34 * u, 1, [126, 168, 150], [38, 22, 32]);
  army(g, t, y * 0.76, s * 0.34, 34, 0.15, 3.2, 1); hills(g, y * 0.88, 26 * u, 4, [104, 154, 98], [28, 16, 24]);
  army(g, t, y * 0.93, s * 0.62, 20, 0.9, 3.4, 2); army(g, t, y * 1.0 - B.mh * 0.2, s * 1.05, Math.round(W / (44 * u)), 1.7, 3.8, 3);
  /* 사다리로 넘어오는 적 */
  const cs = climbers(); for (const c of cs) if (c.on > 0) { ladder(g, c.x + 8 * u, y + 10, c.x, y - B.mh * mix(0, 2.7, c.on), 34 * u); const q = climb(t, c); foe(g, c.x, y + s * mix(0.95, -0.12, q * c.on), s * 1.4, t, { climb: 1 }); }
  g.drawImage(wall, 0, 0, W, H);
  /* 가장 위급할 때: 성벽 위로 상체가 넘어온다 */
  for (const c of cs) { const o = c.on * cl((L - 3.3) * 2), q = climb(t, c); if (o > 0 && q > 0.75) { const k = (q - 0.75) * 4 * o; g.save(); g.beginPath(); g.rect(0, 0, W, y + 3 * u); g.clip(); foe(g, c.x, y + s * mix(0.3, 0.05, k), s * 1.5, t, { climb: 1 }); g.restore(); g.fillStyle = '#1b1420'; for (const d of [-1, 1]) { rr(g, c.x + d * 24 * u - 6 * u, y - 5 * u, 12 * u, 13 * u * k + 4, 5 * u); g.fill(); } } }
  const gs = [[0.12, 0], [0.5, 1], [0.88, 0]]; if (W > 700) gs.push([0.31, 0], [0.7, 0]);
  gs.forEach(([x, horn], i) => guard(g, W * x, y + 2 * u, s * 1.2, t, horn, i % 2 ? 1 : -1 + 2 * (i === 0)));
  for (const x of W > 700 ? [0.03, 0.22, 0.41, 0.6, 0.79, 0.97] : [0.03, 0.31, 0.69, 0.97]) { g.fillStyle = '#4a3520'; g.fillRect(W * x - 2 * u, y - B.mh * 1.7, 4 * u, B.mh * 1.7); flame(g, W * x, y - B.mh * 1.7, 7 * u, t); }
  /* 빈자리 틈으로 보이는 눈 */
  for (const c of B.cells) { if (c.i < 0 || (fill[c.i] || 0) > 0.5) continue; const o = pres((c.i * 29) % 66, 66, 1.8, 4.9) * (Math.sin(t * 0.8 + c.i * 2.3) > -0.35 ? 1 : 0); if (o) eyes(g, c.x + c.w * (0.2 + 0.6 * (rnd(c.i) > 0.5)), c.y + c.h * 0.3 + Math.sin(t + c.i) * 1.5, c.h * 0.11, o, t + c.i); }
}
const climbers = () => [0.21, 0.4, 0.62, 0.78, 0.97, 0.05].map((x, i) => ({ x: W * x, i, on: ez(cl((L - (2.35 + i * 0.27)) * 2.4)) }));
const climb = (t, c) => { const p = (t * 0.28 + c.i * 0.37) % 1; return p < 0.35 ? ez(p / 0.35) : p < 0.8 ? 1 - 0.06 * Math.sin(p * 40) : 1 - ez((p - 0.8) / 0.2); };
function eyes(g, x, y, r, o, t) { const b = Math.sin(t * 1.7) > 0.96 ? 0.15 : 1; g.globalAlpha = o; const f = g.createRadialGradient(x, y, 0, x, y, r * 7); f.addColorStop(0, 'rgba(255,60,20,.4)'); f.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = f; g.fillRect(x - r * 7, y - r * 7, r * 14, r * 14); g.fillStyle = '#ffb08a'; g.beginPath(); g.ellipse(x - r * 1.6, y, r, r * 0.7 * b, 0.3, 0, 7); g.ellipse(x + r * 1.6, y, r, r * 0.7 * b, -0.3, 0, 7); g.fill(); g.globalAlpha = 1; }
function army(g, t, y, s, n, a, b, seed, back) {
  for (let i = 0; i < n; i++) { const o = pres((i * 7) % n, n, a, b); if (!o) continue; const x = (i + 0.5 + (rnd(i + seed * 50) - 0.5) * 0.7) / n * W, dy = rnd(i * 3 + seed) * s * 0.35; foe(g, x, y + dy + (1 - o) * s * 1.7, s, t, { flag: i % 6 === 2, back }); if (i % 5 === 0) flame(g, x + s * 0.32, y + dy + (1 - o) * s * 1.7 - s * 1.4, s * 0.09, t); }
}

/* ───── 나: 성 밖에서 ───── */
function city(g, t, y) {
  const k = cl(L / 3), n = Math.round(W / (30 * u));
  for (let i = 0; i < n; i++) { const w = (30 + rnd(i) * 26) * u, h = (18 + rnd(i + 5) * 44) * u, x = i / n * W; g.fillStyle = rgb([222, 205, 170], [70, 54, 56], k * (0.7 + 0.3 * rnd(i))); g.fillRect(x, y - h, w, h); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + w * 0.72, y - h, w * 0.28, h); g.fillStyle = k > 0.35 ? '#ffce73' : '#6b5a44'; if (rnd(i + 8) > 0.35) g.fillRect(x + w * 0.3, y - h * 0.68, 5 * u, 7 * u); }
  /* 성전: 빛이 새어 나온다 */
  const x = W / 2, w = 118 * u, h = 96 * u, gl = g.createRadialGradient(x, y - h * 0.55, 0, x, y - h * 0.55, h * 1.9); gl.addColorStop(0, `rgba(255,224,140,${0.35 + 0.35 * k})`); gl.addColorStop(1, 'rgba(255,224,140,0)'); g.fillStyle = gl; g.fillRect(x - h * 2, y - h * 2.5, h * 4, h * 3);
  g.fillStyle = rgb([247, 236, 205], [190, 158, 110], k); g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = '#d6a746'; g.fillRect(x - w / 2 - 5 * u, y - h - 7 * u, w + 10 * u, 8 * u); g.fillStyle = '#ffe9a8'; g.fillRect(x - 13 * u, y - h * 0.72, 26 * u, h); g.fillStyle = '#c69a4a'; for (const d of [-0.4, -0.24, 0.24, 0.4]) g.fillRect(x + d * w - 4 * u, y - h, 8 * u, h);
}
function sceneB(g, t) {
  const y = B.y, base = y + B.h, s = H * 0.075, k = cl(L / 3);
  sky(g, t, y); hills(g, y * 0.92, 26 * u, 2, [128, 170, 150], [40, 24, 34]); city(g, t, y - B.mh * 0.5);
  const f = g.createLinearGradient(0, base, 0, H); f.addColorStop(0, rgb([150, 160, 92], [66, 44, 36], k)); f.addColorStop(1, rgb([98, 128, 66], [30, 20, 22], k)); g.fillStyle = f; g.fillRect(0, y, W, H);
  if (B.x > 4) { for (const x of [B.x - 4, B.x + B.w - B.x * 0.9]) { stone(g, x < W / 2 ? -10 : x + 2, y - B.mh * 3, B.x + 14, B.h + B.mh * 3, [128, 118, 98], 8 * u, 5); } }
  const gs = [0.16, 0.34, 0.5, 0.66, 0.84]; gs.forEach((x, i) => guard(g, W * x, y - B.mh * 0.4, s * 0.95, t, i === 2, i < 2 ? -1 : 1));
  g.drawImage(wall, 0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, base, W, 7 * u);
  climbers().forEach((c) => { if (c.on <= 0) return; const x = c.x, yb = base + 26 * u, yt = y - 6 * u; g.globalAlpha = c.on; ladder(g, x + 26 * u, yb, x, mix(yb, yt, c.on), 26 * u); for (let q = 0; q < 2; q++) { const p = ((t * 0.09 + c.i * 0.31 + q * 0.5) % 1) * 0.86; foe(g, mix(x + 26 * u, x, p), mix(yb, yt, p) + s * 0.4, s * 0.9, t, { climb: 1, back: 1 }); } g.globalAlpha = 1; });
  army(g, t, base + (H - base) * 0.32, s * 0.72, Math.round(W / (30 * u)), 0.3, 3.4, 4, 1);
  const ro = ez(cl((L - 2.3) * 2)); if (ro) ram(g, t, W * 0.5, base + (H - base) * 0.52 + (1 - ro) * H * 0.3, s, ro);
  army(g, t, base + (H - base) * 0.72, s * 1.05, Math.round(W / (46 * u)), 1.2, 3.8, 5, 1); army(g, t, H + s * 0.35, s * 1.5, Math.round(W / (74 * u)), 2.1, 3.9, 6, 1);
}
function ram(g, t, x, y, s, o) { const c = (t - lastHit), p = c < 0.18 ? 1 - c / 0.18 * 0.6 : 0.4 * Math.max(0, 1 - (c - 0.18)) , d = -s * 1.1 * p; g.save(); g.globalAlpha = o; g.translate(x, y); g.fillStyle = '#3a2718'; for (const q of [-1, 1]) { g.beginPath(); g.arc(q * s * 0.62, s * 0.1, s * 0.2, 0, 7); g.fill(); } g.fillStyle = '#6b4526'; g.beginPath(); g.moveTo(-s * 0.15, d - s * 1.1); g.lineTo(s * 0.15, d - s * 1.1); g.lineTo(s * 0.24, d + s * 0.35); g.lineTo(-s * 0.24, d + s * 0.35); g.fill(); g.fillStyle = '#8d8a86'; g.beginPath(); g.arc(0, d - s * 1.1, s * 0.21, 0, 7); g.fill(); g.strokeStyle = '#53351d'; g.lineWidth = s * 0.09; g.beginPath(); g.moveTo(-s * 0.7, s * 0.1); g.lineTo(0, -s * 0.95); g.lineTo(s * 0.7, s * 0.1); g.stroke(); g.restore(); }

/* ───── 다: 등불과 그림자 ───── */
let dark = null;
function sceneC(g, t) {
  const y = B.y, s = H * 0.095, nb = B.cells.find((c) => c.i === NEXT), lx = nb.x + nb.w / 2, ly = nb.y - 2;
  sky(g, t, y); hills(g, y * 1.0, 20 * u, 3, [120, 160, 140], [22, 14, 26]);
  g.drawImage(wall, 0, 0, W, H);
  /* 한 손에 흙손, 허리에 칼을 찬 사람 */
  const wx = cl(lx - nb.w * 0.8, 40 * u, W - 60 * u), wy = nb.y + nb.h; g.strokeStyle = '#8a5f30'; g.lineWidth = 5 * u; g.beginPath(); g.moveTo(wx - 40 * u, wy + 3 * u); g.lineTo(wx + 78 * u, wy + 3 * u); g.stroke(); g.lineWidth = 3.4 * u; g.beginPath(); for (const d of [-32, 70]) { g.moveTo(wx + d * u, wy); g.lineTo(wx + d * u, H); } g.stroke();
  guard(g, wx, wy, s * 1.15, t, false, 1);
  const lp = { x: wx + 58 * u, y: wy - s * 0.42 }; g.strokeStyle = '#8a5f30'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(lp.x, wy); g.lineTo(lp.x, lp.y); g.stroke();
  const hit = win >= 0 ? ez(cl((now - win) / 1.6)) : 0, R = mix(Math.hypot(W, H) * 1.05, Math.min(W, H) * 0.3, ez(cl(L / 4))) * (1 + 0.03 * Math.sin(t * 7)) + hit * Math.hypot(W, H);
  /* 어둠 */
  const D = 0.5; dark = dark || document.createElement('canvas'); if (dark.width !== Math.ceil(W * D)) { dark.width = Math.ceil(W * D); } if (dark.height !== Math.ceil(H * D)) dark.height = Math.ceil(H * D);
  const d = dark.getContext('2d'); d.setTransform(D, 0, 0, D, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.globalAlpha = cl(L * 0.55) * 0.93; d.fillStyle = '#07040d'; d.fillRect(0, 0, W, H); d.globalAlpha = 1;
  d.globalCompositeOperation = 'destination-out'; const f = d.createRadialGradient(lp.x, lp.y, R * 0.25, lp.x, lp.y, R); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(0.55, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = f; d.fillRect(0, 0, W, H);
  g.drawImage(dark, 0, 0, W, H);
  const w = g.createRadialGradient(lp.x, lp.y, 0, lp.x, lp.y, R * 0.7); w.addColorStop(0, 'rgba(255,190,90,.34)'); w.addColorStop(1, 'rgba(255,170,70,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = w; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  /* 그림자 손: 등불 쪽으로 뻗는다 */
  const hs = [[-0.02, 0.32, 0], [1.02, 0.42, 0.5], [-0.02, 0.62, 1.2], [1.02, 0.2, 1.7], [0.3, -0.02, 2.2], [1.02, 0.9, 2.6], [-0.02, 0.97, 2.9]];
  hs.forEach(([x, yy, th], i) => { const o = ez(cl((L - 0.7 - th * 0.95) * 1.4)); if (!o) return; const x0 = W * x, y0 = H * yy, dx = lp.x - x0, dy = lp.y - y0, m = Math.hypot(dx, dy), len = Math.max(60 * u, m - R * 0.42) * o * (0.9 + 0.08 * Math.sin(t * 1.1 + i)); hand(g, x0, y0, Math.atan2(dy, dx) + 0.09 * Math.sin(t * 0.9 + i * 2), len, (15 + 9 * o) * u, t + i); });
  for (let i = 0; i < 22; i++) { const o = pres(i, 22, 0.8, 4), x = W * rnd(i + 70), yy = H * rnd(i + 90); if (o && Math.hypot(x - lp.x, yy - lp.y) > R * 0.72 && Math.sin(t * 0.7 + i * 1.9) > -0.3) eyes(g, x, yy, (2.4 + 2.6 * rnd(i)) * u, o, t + i); }
  flame(g, lp.x, lp.y, 9 * u, t);
  /* 비웃는 말 */
  if (win < 0 && L > 0.8) { const n = L > 2.6 ? 2 : 1; for (let j = 0; j < n; j++) { const p = (t / 4.6 + j * 0.5), q = p % 1, m = TAUNT[(Math.floor(p) * 2 + j * 2) % TAUNT.length], a = Math.sin(q * Math.PI); const left = j % 2, z = 17 * u; g.globalAlpha = cl(a * 1.6); g.font = `700 ${z}px "Gowun Batang",serif`; g.textAlign = left ? 'left' : 'right'; g.textBaseline = 'middle'; const tx = left ? 14 * u : W - 14 * u, ty = H * (left ? 0.5 : 0.28) - q * 14 * u; g.lineWidth = 6 * u; g.strokeStyle = 'rgba(10,4,14,.9)'; g.strokeText(`“${m}”`, tx, ty); g.fillStyle = '#ff9d84'; g.fillText(`“${m}”`, tx, ty); g.globalAlpha = 1; } }
}
function hand(g, x, y, a, len, w, t) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#05030a'; g.strokeStyle = '#05030a'; g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(120,50,150,.75)'; g.shadowBlur = 12;
  g.beginPath(); g.moveTo(-20, -w * 1.5); g.quadraticCurveTo(len * 0.5, -w * 1.1 + Math.sin(t) * 6, len - w * 1.4, -w * 0.6); g.lineTo(len - w * 1.4, w * 0.6); g.quadraticCurveTo(len * 0.5, w * 1.1 + Math.sin(t) * 6, -20, w * 1.5); g.fill();
  g.beginPath(); g.ellipse(len - w, 0, w * 1.05, w * 0.95, 0, 0, 7); g.fill(); g.shadowBlur = 0; g.lineWidth = w * 0.42;
  [-0.95, -0.42, -0.05, 0.32, 0.75].forEach((q, i) => { const c = 0.18 * Math.sin(t * 2 + i), l = w * (i ? 2 : 1.35); const bx = len - w + Math.cos(q) * w * 0.8, by = Math.sin(q) * w * 0.8, mx = bx + Math.cos(q * 0.8) * l * 0.55, my = by + Math.sin(q * 0.8) * l * 0.55; g.lineWidth = w * 0.42; g.beginPath(); g.moveTo(bx, by); g.lineTo(mx, my); g.stroke(); g.lineWidth = w * 0.26; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(q * 0.3 + c) * l * 0.6, my + Math.sin(q * 0.3 + c + 0.25) * l * 0.6); g.stroke(); });
  g.restore();
}

/* ───── 읽었을 때: 나팔, 돌이 박힘, 빛, 적이 물러남 ───── */
function victory(g, t) {
  if (win < 0) return; const p = t - win, c = B.cells.find((q) => q.i === NEXT), cx = c.x + c.w / 2, cy = c.y + c.h / 2;
  if (p < 0.75) { const q = p / 0.75, e = q * q, z = mix(2.6, 1, e), w = c.w * z, h = c.h * z; g.save(); g.globalAlpha = cl(q * 3); stone(g, cx - w / 2, mix(cy - H * 0.35, cy, e) - h / 2, w, h, GOLD, mix(26, 5, e) * u, 7); g.restore(); }
  else if (!drop) { drop = 1; fill[NEXT] = 1; buildWall(); hit(0.8); want = 0; }
  if (p > 0.75 && p < 3) { const q = (p - 0.75) / 1.5, r = q * Math.hypot(W, H); if (q < 1.4) { g.globalCompositeOperation = 'lighter'; const f = g.createRadialGradient(cx, cy, Math.max(0, r * 0.55), cx, cy, r + 1); f.addColorStop(0, 'rgba(255,214,120,0)'); f.addColorStop(0.82, `rgba(255,220,140,${0.6 * cl(1.4 - q)})`); f.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } }
  if (p > 1.2 && !$('#say').classList.contains('on')) { $('#say div').innerHTML = `${WIN[con][0]}<small>${WIN[con][1]}</small>`; $('#say').classList.add('on'); }
  if (p > 7) { win = -1; drop = null; $('#say').classList.remove('on'); }
}

let last = 0, skip = false;
function frame(ms) {
  requestAnimationFrame(frame); if (document.hidden) return; const t = ms / 1000; let dt = t - last; if (dt < 0.028) return; last = t; dt = Math.min(dt, 0.05); now = calm ? 1 : now + dt; if (calm && win >= 0) now = win + 8;
  L += (want - L) * (1 - Math.exp(-dt * (want < L ? 2.6 : 1.7))); if (Math.abs(L - want) < 0.004 || calm) L = want;
  draw(dt);
}
function draw(dt) {
  if (!wall) return; X.clearRect(0, 0, W, H); X.save(); sh *= Math.exp(-dt * 7); if (sh > 0.2) X.translate(Math.sin(now * 70) * sh * 0.5, Math.cos(now * 61) * sh * 0.4);
  battle(now); [sceneA, sceneB, sceneC][con](X, now); fx(X, dt); victory(X, now); X.restore();
}
function size() { const r = $('#st').getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; u = cl(Math.min(W / 390, H / 520), 0.75, 2); cv.width = W * D; cv.height = H * D; X.setTransform(D, 0, 0, D, 0, 0); buildWall(); }
function pickDay(i) { day = i; want = DAYS[i][2]; win = -1; drop = null; $('#say').classList.remove('on'); if (i && fill[NEXT]) { reset(); buildWall(); } [...$('#ds').querySelectorAll('button')].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); }
function pickCon(i) { con = i; arrows = []; dust = []; $('#ds2').textContent = CON[i][1]; [...$('#tabs').children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); reset(); size(); pickDay(day); }
CON.forEach(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => pickCon(i); $('#tabs').append(b); });
DAYS.forEach(([, n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => pickDay(i); $('#ds').append(b); });
$('#go').onclick = () => { reset(); buildWall(); arrows = []; win = now; drop = null; $('#say').classList.remove('on'); if (L < 0.5) { L = 0.5; } [...$('#ds').querySelectorAll('button')].forEach((b, k) => b.classList.toggle('on', k === 0)); };
new ResizeObserver(size).observe($('#st')); day = 3; pickCon(0); if (document.fonts) document.fonts.ready.then(() => buildWall());
requestAnimationFrame(frame);
