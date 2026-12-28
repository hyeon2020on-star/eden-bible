/* 말씀 성벽 입체 시안: 앞뜰(적군) → 성벽(66권) → 성벽 너머의 동산. L = 위협의 정도 0~4 */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import STK from './stk.json';

const $ = (q) => document.querySelector(q), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ez = (x) => x * x * (3 - 2 * x);
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const NAMES = '창세기,출애굽기,레위기,민수기,신명기,여호수아,사사기,룻기,사무엘상,사무엘하,열왕기상,열왕기하,역대상,역대하,에스라,느헤미야,에스더,욥기,시편,잠언,전도서,아가,이사야,예레미야,예레미야애가,에스겔,다니엘,호세아,요엘,아모스,오바댜,요나,미가,나훔,하박국,스바냐,학개,스가랴,말라기,마태복음,마가복음,누가복음,요한복음,사도행전,로마서,고린도전서,고린도후서,갈라디아서,에베소서,빌립보서,골로새서,데살로니가전서,데살로니가후서,디모데전서,디모데후서,디도서,빌레몬서,히브리서,야고보서,베드로전서,베드로후서,요한일서,요한이서,요한삼서,유다서,요한계시록'.split(',');
const NEXT = 50, DAYS = [[0, '0일', 0], [1, '1일', 1], [3, '3일', 2], [7, '7일', 3], [14, '14일', 4]];
const TELL = ['앞뜰이 평안하고 동산에 햇살이 비칩니다.', '정탐꾼이 횃불을 들고 뜰에 나타납니다.', '군대가 모여들고 하늘이 어두워집니다.', '불화살이 동산으로 날아들고 사다리가 걸립니다.', '공성탑까지 밀려와 성벽을 넘기 직전입니다.'];
const SETS = { 16: [6, 28, 30, 33, 34, 35, 36, 42, 52, 54, 55, 56, 60, 62, 63, 64] };
SETS[45] = Array.from({ length: 66 }, (_, i) => i).filter((i) => i !== NEXT && (SETS[16].includes(i) || (i * 7) % 11 < 6)).slice(0, 45); SETS[66] = Array.from({ length: 66 }, (_, i) => i);
let fill = {}, prog = 16;
const reset = () => { fill = prog === 16 ? { 18: 0.15, 19: 0.6 } : {}; SETS[prog].forEach((i) => { fill[i] = 1; }); };

const BW = 4, BH = 1.34, WW = 26, WH = BH * 11, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let R; try { R = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'low-power' }); } catch (e) { $('#st').innerHTML = '<p style="padding:40px 24px;text-align:center">이 기기의 브라우저가 입체 그림을 지원하지 않습니다. 사파리나 크롬으로 열어 주세요.</p>'; throw e; }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping;
const S = new T.Scene(); S.fog = new T.Fog(0xcfe3dd, 70, 190);
const cam = new T.PerspectiveCamera(45, 1, 1, 400);
const hemi = new T.HemisphereLight(0xe8f3ff, 0x6f8a4a, 1.5), sun = new T.DirectionalLight(0xfff1cf, 3); S.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 34, bottom: -30, near: 10, far: 130 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
sun.position.set(-26, 58, 44); sun.target.position.set(0, 6, 0);
const C = (h) => new T.Color(h), lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), VC = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), V2 = new T.Vector3();
/* 여러 조각을 색을 입혀 한 덩어리로 */
function lump(parts) {
  return mergeGeometries(parts.map(([g, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]]) => { g = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); g.applyMatrix4(M4.compose(V.set(...p), Q.setFromEuler(E.set(...r)), V2.set(...s))); const n = g.attributes.position.count, a = new Float32Array(n * 3), k = C(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }));
}
const box = (x, y, z) => new T.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n), ball = (r, d = 1) => new T.IcosahedronGeometry(r, d), cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
const put = (g, m, x = 0, y = 0, z = 0, sh = 3) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); S.add(o); return o; };
function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

/* ───── 하늘 ───── */
const skyU = { a: { value: C(0) }, b: { value: C(0) } };
{ const m = new T.Mesh(new T.SphereGeometry(220, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.3,h)),1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; S.add(m); }
const mtM = lam(0x7fa59a, { flatShading: true }); for (let i = 0; i < 15; i++) { const h = 16 + rnd(i) * 22; put(cone(16 + rnd(i + 3) * 13, h, 6), mtM, (i - 7) * 17 + rnd(i + 7) * 9, h / 2 - 6, -92 - rnd(i + 5) * 26, 0).rotation.y = i; }
const cloudM = new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 }), clouds = [];
for (let i = 0; i < 6; i++) { const m = put(lump([0, 1, 2, 3].map((k) => [ball(2.6 + rnd(i * 4 + k) * 1.7), '#ffffff', [(k - 1.5) * 3.2, rnd(k + i) * 1.4, 0], [0, 0, 0], [1.25, 0.6, 0.9]])), cloudM, (i - 2.5) * 19, 38 + rnd(i) * 9, -64 - rnd(i + 2) * 12, 0); clouds.push(m); }

/* ───── 앞뜰 ───── */
const yardM = new T.MeshLambertMaterial({ map: tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#93a860'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#a5b76c', '#84994f', '#b3bd77', '#7b914c'][i % 4]; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(rnd(i) * w, rnd(i + 0.5) * h, 4 + rnd(i * 2) * 14, 2 + rnd(i * 3) * 6, 0, 0, 7); g.fill(); }
  /* 성벽으로 이어지는 흙길 */
  for (let k = 0; k < 420; k++) { const q = k / 420, y = h * mix(0.5, 1, q), s = Math.sin(q * 5) * 26; g.globalAlpha = 0.5; g.fillStyle = k % 3 ? '#c8aa76' : '#b89660'; g.beginPath(); g.ellipse(w / 2 + s + (rnd(k) - 0.5) * 34, y, 40 + rnd(k + 2) * 16, 12, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(rnd(k) * w, h * 0.5 + rnd(k + 9) * 20, 34, 10, 0, 0, 7); g.fill(); }
}) }); { const y = put(new T.PlaneGeometry(130, 130), yardM, 0, 0, 0, 2); y.rotation.x = -Math.PI / 2; }
const farM = lam('#96ab62'); { const y = put(new T.PlaneGeometry(500, 300), farM, 0, -0.08, 0, 0); y.rotation.x = -Math.PI / 2; }
const treeG = lump([[cyl(0.22, 0.38, 2.2, 6), '#6d4c2c', [0, 1.1, 0]], [ball(1.4), '#6f8f46', [0, 2.9, 0], [0, 0, 0], [1.1, 0.85, 1]], [ball(0.95), '#83a353', [0.9, 2.5, 0.3]], [ball(0.9), '#5f7f3d', [-0.9, 2.6, 0.1]]]);
for (const [x, z, s] of [[-16, 9, 1.2], [16.5, 11, 1.3], [-12.6, 23, 1.05], [12.8, 26, 0.95], [-24, 18, 1.5], [24, 20, 1.6], [-30, 6, 1.7], [31, 7, 1.5], [-20, 31, 1.4], [21, 33, 1.4]]) put(treeG, VC, x, 0, z).scale.setScalar(s);
for (let i = 0; i < 26; i++) { const s = 0.25 + rnd(i) * 0.6, x = (rnd(i + 20) - 0.5) * 50; put(ball(1, 0), lam('#9c9686', { flatShading: true }), x, s * 0.2, 4 + rnd(i + 40) * 30).scale.set(s * 1.3, s * 0.8, s); }
/* 뜰의 낮은 울타리 */
for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { put(lump([[box(0.25, 1.4, 0.25), '#7b5a36', [0, 0.7, 0]], [box(3.2, 0.18, 0.14), '#8d6a42', [1.5, 1.05, 0]], [box(3.2, 0.18, 0.14), '#8d6a42', [1.5, 0.55, 0]]]), VC, d > 0 ? 7 + i * 3.1 : -10 - i * 3.1, 0, 15.5).rotation.z = i === 1 ? 0.1 : 0; }

/* ───── 성벽 ───── */
const wallG = new T.Group(); S.add(wallG); const stoneM = lam(0xffffff);
{ /* 속벽: 빈자리의 안쪽 */ const m = put(box(WW, WH, 2), lam('#4a4134'), 0, WH / 2, -1.7); wallG.attach(m); }
const cells = []; { let i = 0; for (let r = 0; r < 11; r++) { const y = WH - (r + 0.5) * BH; let x = -WW / 2; if (r % 2) { cells.push({ i: -1, x: x + 1, y, w: 2 }); x += 2; } for (let k = 0; k < 6; k++, i++) { cells.push({ i, x: x + BW / 2, y, w: BW }); x += BW; } if (!(r % 2)) cells.push({ i: -1, x: x + 1, y, w: 2 }); } }
const brickG = new RoundedBoxGeometry(1, 1, 1, 2, 0.09), bricks = new T.InstancedMesh(brickG, stoneM, 200); bricks.castShadow = bricks.receiveShadow = true; bricks.frustumCulled = false; wallG.add(bricks);
/* 이름표: 한 장의 큰 그림에서 벽돌마다 제자리를 오려 쓴다 */
const LW = 1950, LH = 1320, lc = document.createElement('canvas'); lc.width = LW; lc.height = LH; const labT = new T.CanvasTexture(lc); labT.colorSpace = T.SRGBColorSpace; labT.anisotropy = 8; const labM = new T.MeshBasicMaterial({ map: labT, transparent: true, depthWrite: false, toneMapped: false });
const labels = new T.Mesh(new T.BufferGeometry(), labM); labels.frustumCulled = false; labels.renderOrder = 2; wallG.add(labels);
const merl = new T.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.08), stoneM, 40); merl.castShadow = merl.receiveShadow = true; merl.frustumCulled = false; wallG.add(merl);
put(box(WW, 0.35, 3.2), lam('#a3967b'), 0, WH + 0.1, -1.3);
function buildWall() {
  let n = 0; const g = lc.getContext('2d'), P = [], U = [], I = []; g.clearRect(0, 0, LW, LH); g.textAlign = 'center'; g.textBaseline = 'middle';
  const add = (x, y, z, w, h, d, c) => { bricks.setMatrixAt(n, M4.compose(V.set(x, y, z), Q.identity(), V2.set(w, h, d))); bricks.setColorAt(n++, c); };
  for (const c of cells) {
    const f = c.i < 0 ? 0 : fill[c.i] || 0, col = C(c.i < 0 ? '#a89c84' : c.i < 39 ? '#3f9c5c' : '#d08a34').offsetHSL(0, 0, (rnd(c.x * 3 + c.y) - 0.5) * 0.05);
    if (c.i < 0) { add(c.x, c.y, -0.2, c.w - 0.12, BH - 0.12, 1.5, col); continue; }
    if (f) add(c.x - (c.w * (1 - f)) / 2, c.y, 0, c.w * f - 0.12, BH - 0.12, 1.9, col);
    if (f < 1) { /* 빈자리: 안으로 들어간 거친 돌 부스러기 */ const x0 = c.x - c.w / 2 + c.w * f; for (let k = 0, m = Math.max(1, Math.round(3 * (1 - f))); k < m; k++) { const w = (c.w * (1 - f)) / m; add(x0 + w * (k + 0.5), c.y - BH * 0.32, -0.75, w * 0.86, BH * (0.18 + 0.2 * rnd(c.i * 3 + k)), 0.5, C('#6e6350').offsetHSL(0, 0, (rnd(c.i + k) - 0.5) * 0.08)); } }
    const cx = ((c.x + WW / 2) / WW) * LW, cy = LH - (c.y / WH) * LH, nm = NAMES[c.i], two = nm.startsWith('데살') ? ['데살로니가', nm.slice(5)] : nm === '예레미야애가' ? ['예레미야', '애가'] : [nm], z = two.length > 1 ? 47 : Math.min(66, 270 / nm.length);
    g.font = `${f >= 1 ? 700 : 400} ${z}px "Gowun Dodum","Apple SD Gothic Neo",sans-serif`; two.forEach((t, k) => { const y = cy + (k - (two.length - 1) / 2) * 50; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,16,10,.62)'; g.strokeText(t, cx, y); g.fillStyle = f >= 1 ? '#fff' : '#d9cfb8'; g.fillText(t, cx, y); });
    const zf = f >= 1 ? 0.97 : f ? 0.97 : -0.45, x0 = c.x - c.w / 2, x1 = c.x + c.w / 2, y0 = c.y - BH / 2, y1 = c.y + BH / 2, b = P.length / 3, uu = (x) => (x + WW / 2) / WW, vv = (y) => y / WH;
    P.push(x0, y0, zf, x1, y0, zf, x1, y1, zf, x0, y1, zf); U.push(uu(x0), vv(y0), uu(x1), vv(y0), uu(x1), vv(y1), uu(x0), vv(y1)); I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  bricks.count = n; bricks.instanceMatrix.needsUpdate = true; bricks.instanceColor.needsUpdate = true;
  labels.geometry.dispose(); labels.geometry = new T.BufferGeometry(); labels.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); labels.geometry.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); labels.geometry.setIndex(I); labT.needsUpdate = true;
  /* 성가퀴: 읽은 만큼 온전하고 나머지는 허물어져 있다 */
  const done = Object.values(fill).filter((f) => f >= 1).length / 66, N = 14; for (let k = 0; k < N; k++) { const ok = ((k * 5) % N) / N < done, h = ok ? 1.5 : 0.35 + 0.35 * rnd(k); merl.setMatrixAt(k, M4.compose(V.set(-WW / 2 + (k + 0.5) * (WW / N), WH + 0.25 + h / 2, 0.05), Q.identity(), V2.set((WW / N) * 0.62, h, 0.95))); merl.setColorAt(k, C(ok ? '#cbbd9d' : '#8b806a')); } merl.count = N; merl.instanceMatrix.needsUpdate = true; merl.instanceColor.needsUpdate = true;
}
/* 망대와 옆 성벽: 동산을 감싼다 */
const tw = lump([[cyl(2.5, 2.9, WH + 2.4, 12), '#b3a78c', [0, (WH + 2.4) / 2, 0]], [cyl(3, 2.6, 1, 12), '#c8bb9c', [0, WH + 2.4, 0]], ...Array.from({ length: 8 }, (_, k) => [box(1, 1.2, 0.8), '#c8bb9c', [Math.sin(k * Math.PI / 4) * 2.55, WH + 3.4, Math.cos(k * Math.PI / 4) * 2.55], [0, k * Math.PI / 4, 0]]), [box(1.1, 2, 0.4), '#3a3024', [0, WH - 2.5, 2.55]], [box(1.1, 2, 0.4), '#3a3024', [0, WH - 8, 2.7]]]);
for (const d of [-1, 1]) { put(tw, VC, d * (WW / 2 + 2.1), 0, -1.2); put(lump([[box(2, WH, 40), '#9d9279', [0, WH / 2, 0]], ...Array.from({ length: 13 }, (_, k) => [box(1, 1.3, 1.7), '#b8ab8f', [d * 0.4, WH + 0.6, -18.5 + k * 3.1]])]), VC, d * (WW / 2 + 7), 0, -23).rotation.y = -d * 0.16; }

/* ───── 성벽 너머의 동산 ───── */
const gy = (x, z) => { const q = cl((-z - 3) / 34); return WH - 2.6 + 7.2 * ez(q) * (1 - 0.25 * Math.pow(Math.abs(x) / 24, 2)) + 0.25 * Math.sin(x * 0.5) * Math.cos(z * 0.4); };
const gardenM = new T.MeshLambertMaterial({ vertexColors: true });
{ const g = new T.PlaneGeometry(44, 44, 60, 60); g.rotateX(-Math.PI / 2); g.translate(0, 0, -25); const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i) * mix(0.72, 1.04, cl((-z - 3) / 42)); p.setX(i, x); p.setY(i, gy(x, z)); C('#8ccf5e').lerp(C('#4f9c46'), cl(0.5 + 0.5 * Math.sin(x * 0.45 + z * 0.3) * Math.cos(z * 0.5) + (rnd(i) - 0.5) * 0.3)).toArray(a, i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.computeVertexNormals(); put(g, gardenM, 0, 0, 0, 2); }
const TZ = -17, TY = gy(0, TZ);
const crown = put(lump([[ball(4.6, 2), '#3f9a45', [0, 7.6, 0]], [ball(3.6, 2), '#4bab4e', [-3.6, 6.4, 0.6]], [ball(3.6, 2), '#48a54c', [3.6, 6.5, 0.6]], [ball(3.2, 2), '#5cba58', [-1.4, 9.8, 0.8]], [ball(3, 2), '#55b254', [2, 9.4, 0.8]], [ball(2.7, 2), '#3c9143', [0, 5.2, 1.6]]]), new T.MeshLambertMaterial({ vertexColors: true }), 0, TY, TZ);
put(lump([[cyl(0.75, 1.35, 5.4, 9), '#7d5330', [0, 2.5, 0]], [cyl(0.25, 0.45, 3.4, 6), '#7d5330', [1.3, 4.2, 0.2], [0, 0, -0.7]], [cyl(0.25, 0.45, 3.4, 6), '#7d5330', [-1.3, 4.2, 0.2], [0, 0, 0.7]], [cyl(0.2, 0.5, 2, 6), '#744b2a', [1.2, 0.1, 0.8], [0.9, 0, -1.1]], [cyl(0.2, 0.5, 2, 6), '#744b2a', [-1.2, 0.1, 0.8], [0.9, 0, 1.1]]]), VC, 0, TY, TZ);
const waterM = new T.MeshLambertMaterial({ color: 0x63b9ea, emissive: 0x1c5c86, emissiveIntensity: 0.35 });
{ const g = new T.CircleGeometry(1, 40); g.rotateX(-Math.PI / 2); g.scale(5.2, 1, 2.9); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy(p.getX(i) - 8.2, p.getZ(i) - 10.4) + 0.12); put(g, waterM, -8.2, 0, -10.4, 2);
  const s = [], ix = []; for (let k = 0; k <= 16; k++) { const q = k / 16, x = mix(0.2, -5.6, q) + Math.sin(q * 6) * 0.6, z = mix(-15.4, -11, q), w = 0.4 + q * 0.7; for (const e of [-1, 1]) s.push(x + e * w * 0.6, gy(x, z) + 0.1, z + e * w * 0.4); if (k) { const b = k * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } } const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(s, 3)); r.setIndex(ix); r.computeVertexNormals(); const m = waterM.clone(); m.side = T.DoubleSide; put(r, m, 0, 0, 0, 2); }
{ const f = new T.InstancedMesh(ball(0.16, 0), lam(0xffffff), 220), b = new T.InstancedMesh(ball(0.8, 1), lam(0xffffff, { flatShading: true }), 26); for (let i = 0; i < 220; i++) { const x = (rnd(i) - 0.5) * 34, z = -5 - rnd(i + 300) * 24; f.setMatrixAt(i, M4.makeTranslation(x, gy(x, z) + 0.15, z)); f.setColorAt(i, C(['#ffffff', '#ffd65c', '#ff9dbb', '#ff7a66', '#c9a2ff'][i % 5])); } for (let i = 0; i < 26; i++) { const x = (i / 25 - 0.5) * 38, z = -29 - rnd(i) * 7, s = 1 + rnd(i + 2); b.setMatrixAt(i, M4.compose(V.set(x, gy(x, z) + 0.6, z), Q.identity(), V2.set(s * 1.3, s * 1.1, s))); b.setColorAt(i, C('#4c9a48').offsetHSL(0, 0, (rnd(i) - 0.5) * 0.09)); } b.castShadow = true; S.add(f, b); }
/* 모은 스티커가 동산에 서 있다 */
const stM = new T.MeshBasicMaterial({ alphaTest: 0.4, transparent: true, toneMapped: false }), stickers = [];
new T.TextureLoader().load('atlas.webp', (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; stM.map = t; stM.needsUpdate = true; });
STK.forEach(([, x, y, m, h], i) => {
  const s = m * 0.085, g = new T.PlaneGeometry(s, s), u = g.attributes.uv, cx = i % 9, cy = Math.floor(i / 9); for (let k = 0; k < 4; k++) u.setXY(k, (cx + u.getX(k)) / 9, 1 - (cy + 1 - u.getY(k)) / 8);
  const tree = Math.abs(x - 200) < 105 && y < 172, air = !tree && y < 172, o = new T.Mesh(g, stM); let X, Y, Z;
  if (tree) { X = (x - 200) * 0.062; Y = TY + 11.6 - (y - h / 2 - 25) * 0.062; Z = TZ + Math.max(1.6, Math.sqrt(Math.max(0, 36 - X * X * 0.8 - (Y - TY - 7.6) ** 2))) + 0.6; } else if (air) { X = (x - 200) * 0.043; Y = TY + 11 - (y - 40) * 0.05; Z = -20; } else { X = (x - 200) * 0.043; Z = -23 + ((y - 190) / 106) * 17.2; if (Math.abs(X) < 1.6 && Z < -14) X += 3; Y = gy(X, Z) + s * 0.5 - (s - h * 0.085) * 0.4; }
  o.position.set(X, Y, Z); o.rotation.x = -0.2; o.userData = { Y, air, i }; o.castShadow = true; S.add(o); stickers.push(o);
});

/* ───── 군사 ───── */
const foeG = lump([[cone(0.62, 1.75, 9), '#2a2033', [0, 0.88, 0]], [cyl(0.36, 0.46, 0.5, 8), '#3a2c3f', [0, 1.35, 0]], [ball(0.31, 1), '#17111d', [0, 1.85, 0]], [new T.SphereGeometry(0.36, 10, 6, 0, 6.3, 0, 1.7), '#57505c', [0, 1.9, 0]], [box(0.09, 0.34, 0.66), '#c0341f', [0, 2.33, 0]], [box(0.86, 1.25, 0.05), '#7d2318', [0, 0.92, 0.5], [0.16, 0, 0]]]);
const foeArm = lump([[cyl(0.035, 0.035, 3, 5), '#6e4d2d', [0.62, 1.5, -0.1]], [cone(0.1, 0.4, 5), '#dcdcd6', [0.62, 3.15, -0.1]], [cyl(0.48, 0.48, 0.09, 14), '#8c5a2c', [-0.62, 1.05, -0.15], [Math.PI / 2, 0, 0.5]], [cyl(0.15, 0.15, 0.13, 8), '#e0b34d', [-0.62, 1.05, -0.17], [Math.PI / 2, 0, 0.5]]]);
const climbArm = lump([[cyl(0.1, 0.1, 0.95, 5), '#2a2033', [0.42, 1.75, -0.35], [-0.5, 0, 0]], [cyl(0.1, 0.1, 0.95, 5), '#2a2033', [-0.42, 1.6, -0.35], [-0.5, 0, 0]]]);
const flagG = lump([[cyl(0.05, 0.05, 5, 5), '#5a3d22', [0.62, 2.5, 0]], [box(1.7, 1.1, 0.05), '#b32a1c', [1.5, 4.3, 0]], [box(0.5, 0.5, 0.07), '#f0c75a', [1.5, 4.3, 0]]]);
const eyeG = mergeGeometries([ball(0.07, 0).translate(-0.12, 1.86, -0.3), ball(0.07, 0).translate(0.12, 1.86, -0.3)]);
const NF = 96, NC = 21, im = (g, m, n) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = true; o.frustumCulled = false; S.add(o); return o; };
const foeI = im(foeG, VC, NF + NC + 8), armI = im(foeArm, VC, NF + 8), clI = im(climbArm, VC, NC), flagI = im(flagG, VC, 12), eyeI = im(eyeG, new T.MeshBasicMaterial({ color: 0xff5b2e }), NF + NC + 8); eyeI.castShadow = false;
const foes = Array.from({ length: NF }, (_, i) => { const r = Math.floor(i / 12), c = i % 12, j = (rnd(i) - 0.5) * 1.1; const o = (i * 41) % NF / NF; return { x: (c - 5.5) * 2.45 + (r % 2) * 1.1 + j, z: 5.6 + r * 2.75 + rnd(i + 200) * 1.1, th: 0.25 + 3.4 * Math.pow(o, 0.75), q: 0, sp: 0.8 + rnd(i + 9) * 0.5, fire: i % 7 === 3, flag: i % 13 === 5, s: 1.05 + rnd(i + 5) * 0.2 }; });
const LAD = [-9.6, -4.9, 3.2, 7.4, 11.2, -12, 0.2].map((x, i) => ({ x, th: 2.35 + i * 0.24, q: 0 }));
const ladG = lump([[box(0.16, 18.4, 0.16), '#8a6236', [-0.6, 9.2, 0]], [box(0.16, 18.4, 0.16), '#8a6236', [0.6, 9.2, 0]], ...Array.from({ length: 17 }, (_, k) => [box(1.2, 0.13, 0.13), '#a0743f', [0, 1 + k * 1.05, 0]])]);
const ladI = im(ladG, VC, 7), LF = 5.4, LT = 1.15, LA = Math.atan2(LF - LT, WH + 1.2);
/* 성벽 위 파수꾼 */
const guardG = (horn) => lump([[cone(0.62, 1.9, 9), '#f2ead6', [0, 0.95, 0]], [box(0.86, 1.2, 0.08), '#2f78b0', [0, 1, -0.5], [-0.16, 0, 0]], [ball(0.33, 1), '#dda97c', [0, 1.95, 0]], [new T.SphereGeometry(0.38, 10, 6, 0, 6.3, 0, 1.5), '#fbf6e8', [0, 2.02, -0.02]], [box(0.34, 0.28, 0.14), '#53382a', [0, 1.78, 0.27]], ...(horn ? [[cone(0.2, 1.3, 8), '#f4d791', [0.35, 2.15, 0.85], [-1.9, 0, 0.35]]] : [[cyl(0.04, 0.04, 3.3, 5), '#8a6236', [0.66, 1.65, 0.1]], [cone(0.12, 0.45, 5), '#ffffff', [0.66, 3.45, 0.1]], [cyl(0.52, 0.52, 0.1, 16), '#d9a53a', [-0.55, 1.15, 0.42], [Math.PI / 2, 0, 0.2]], [cyl(0.2, 0.2, 0.14, 12), '#fff0bf', [-0.55, 1.15, 0.46], [Math.PI / 2, 0, 0.2]]])]);
const guards = [-11, -7.3, -3.6, 0, 3.8, 7.5, 11.1].map((x, i) => { const m = put(guardG(i === 3), VC, x + 0.9, WH + 0.25, -1.1); m.scale.setScalar(i === 3 ? 1.35 : 1.2); return m; });

/* ───── 공성 무기 ───── */
const wheel = (x, z, r = 0.7) => [cyl(r, r, 0.25, 12), '#4b331d', [x, r, z], [0, 0, Math.PI / 2]];
const ram = new T.Group(), logM = new T.Mesh(lump([[cyl(0.42, 0.42, 6, 9), '#7a522c', [0, 0, 0], [Math.PI / 2, 0, 0]], [cone(0.55, 1, 9), '#8f8c88', [0, 0, -3.3], [-Math.PI / 2, 0, 0]]]), VC); logM.position.y = 1.5; ram.add(logM, new T.Mesh(lump([wheel(-1.4, -1.5), wheel(1.4, -1.5), wheel(-1.4, 1.5), wheel(1.4, 1.5), ...[-1, 1].flatMap((d) => [[box(0.2, 3, 0.2), '#6b4727', [d * 1.2, 1.9, -1.5]], [box(0.2, 3, 0.2), '#6b4727', [d * 1.2, 1.9, 1.5]], [box(1.9, 0.18, 4.4), d > 0 ? '#8c5c33' : '#7c4f2a', [d * 0.75, 3.75, 0], [0, 0, -d * 0.6]]])]), VC)); S.add(ram);
const towers = [-10.6, 10.4].map((x, i) => { const g = new T.Group(); g.add(new T.Mesh(lump([[box(3.6, 16, 3.4), '#77502c', [0, 9, 0]], ...Array.from({ length: 8 }, (_, k) => [box(3.8, 0.22, 3.6), '#5b3b1f', [0, 2 + k * 2, 0]]), ...[-1.2, 0, 1.2].map((q) => [box(0.12, 16, 0.1), '#916439', [q, 9, 1.76]]), [box(4.2, 0.4, 4), '#5b3b1f', [0, 17.1, 0]], [box(4.2, 1.3, 0.25), '#8a5d33', [0, 17.8, 1.9]], [box(0.25, 1.3, 4), '#8a5d33', [-2, 17.8, 0]], [box(0.25, 1.3, 4), '#8a5d33', [2, 17.8, 0]], [box(1.8, 2.4, 0.1), '#b32a1c', [0, 12, 1.85]], [box(0.7, 0.7, 0.12), '#f0c75a', [0, 12, 1.88]], wheel(-1.9, 1.2, 1), wheel(1.9, 1.2, 1), wheel(-1.9, -1.2, 1), wheel(1.9, -1.2, 1)]), VC)); g.scale.set(0.8, WH / 16, 0.85); g.userData = { x, th: 3.1 + i * 0.3, q: 0 }; S.add(g); return g; });
const cats = [-11.5, 11].map((x, i) => { const g = new T.Group(), a = new T.Group(); a.position.y = 1.7; a.add(new T.Mesh(lump([[box(0.24, 4.2, 0.24), '#8a5d33', [0, 1.4, 0]], [cyl(0.7, 0.4, 0.4, 9), '#5b3b1f', [0, 3.5, 0]], [box(1.1, 1, 0.9), '#6f6a62', [0, -1, 0]]]), VC)); g.add(a, new T.Mesh(lump([[box(0.25, 0.3, 4.2), '#6b4727', [-1, 0.8, 0]], [box(0.25, 0.3, 4.2), '#6b4727', [1, 0.8, 0]], [box(0.22, 1.6, 0.22), '#6b4727', [-1, 1.5, 0]], [box(0.22, 1.6, 0.22), '#6b4727', [1, 1.5, 0]], [box(2.2, 0.25, 0.25), '#6b4727', [0, 1.75, 0]], wheel(-1.3, -1.4, 0.6), wheel(1.3, -1.4, 0.6), wheel(-1.3, 1.4, 0.6), wheel(1.3, 1.4, 0.6)]), VC)); g.userData = { x, a, th: 2.55 + i * 0.5, q: 0, t: i * 2.2, off: 1 }; S.add(g); return g; });
[ram, ...towers, ...cats].forEach((g) => g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }));

/* ───── 불빛, 화살, 먼지 ───── */
const GN = 420, glowI = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex(64, 64, (g) => { const f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#fff'); f.addColorStop(0.25, 'rgba(255,255,255,.6)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); }), blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false }), GN); glowI.frustumCulled = false; glowI.renderOrder = 5; S.add(glowI);
let gn = 0; const gc = new T.Color(); const glow = (x, y, z, s, r, g, b, h = 1) => { if (gn >= GN) return; glowI.setMatrixAt(gn, M4.compose(V.set(x, y, z), cam.quaternion, V2.set(s, s * h, s))); glowI.setColorAt(gn++, gc.setRGB(r, g, b)); };
const fire = (x, y, z, s, t) => { const f = 0.85 + 0.15 * Math.sin(t * 13 + x * 9); glow(x, y, z, s * 4.2, 0.3 * f, 0.12 * f, 0.03); glow(x, y + s * 0.25, z, s * 1.25, 1, 0.42, 0.08, 1.7 * f); glow(x + 0.05 * s * Math.sin(t * 17 + z), y + s * 0.15, z, s * 0.65, 1, 0.85, 0.4, 1.5); };
const arI = im(lump([[cyl(0.045, 0.045, 1.8, 4), '#4a3018', [0, 0, 0]], [cone(0.13, 0.4, 5), '#2c2c2c', [0, 1, 0]]]), VC, 60), rockI = im(ball(0.6, 0), lam('#4a4038', { flatShading: true }), 10), dustI = im(ball(1, 0), new T.MeshLambertMaterial({ color: 0xcbbb98, transparent: true, opacity: 0.75, flatShading: true }), 90); dustI.castShadow = false;
let shots = [], dust = [], sh = 0; const UP = new T.Vector3(0, 1, 0);
function shoot(a, b, h, d, rock) { shots.push({ a, b, h, d, t: 0, rock }); }
function puff(x, y, z, n, s = 0.35, v = 3) { for (let k = 0; k < n && dust.length < 88; k++) dust.push({ p: [x + (Math.random() - 0.5) * 2, y, z], v: [(Math.random() - 0.5) * v, Math.random() * v * 0.7, Math.random() * v * 0.6], s: s * (0.5 + Math.random()), l: 1.3 }); }
const at = (s, q) => V.set(mix(s.a[0], s.b[0], q), mix(s.a[1], s.b[1], q) + s.h * 4 * q * (1 - q), mix(s.a[2], s.b[2], q));

/* ───── 읽었을 때 ───── */
const WIN = '우리 하나님이 우리를 위하여 싸우시리라<small>느헤미야 4:20</small>';
const drop = new T.Mesh(brickG, lam('#e39a3c', { emissive: 0xffb648, emissiveIntensity: 0.4 })); drop.castShadow = true; drop.visible = false; S.add(drop);
const ring = new T.Mesh(new T.RingGeometry(0.86, 1, 64), new T.MeshBasicMaterial({ color: 0xffe09a, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); ring.rotation.x = -Math.PI / 2; ring.visible = false; S.add(ring);
let L = 0, want = 0, now = 0, win = -1, set = false, day = 0, lastRam = 0, hitN = 0, nextAr = 0, yaw = 0, yawT = 0;

const DAYC = { sky: ['#5fb0e6', '#dff1ee'], fog: '#cfe3dd', sun: '#fff1cf', yard: '#ffffff', mt: '#8db3a8', cloud: '#ffffff' }, NIGHT = { sky: ['#1a1024', '#b8472a'], fog: '#5a3034', sun: '#ff9a6a', yard: '#c9a9a0', mt: '#3a2a3a', cloud: '#3b2c3a' };
Object.keys(DAYC).forEach((k) => { for (const o of [DAYC, NIGHT]) o[k] = Array.isArray(o[k]) ? o[k].map(C) : C(o[k]); });
const FARC = C('#92a65f');
function mood() {
  const k = cl(L / 3.2), a = (x, n, i) => x.copy(i == null ? DAYC[n] : DAYC[n][i]).lerp(i == null ? NIGHT[n] : NIGHT[n][i], k);
  a(skyU.a.value, 'sky', 0); a(skyU.b.value, 'sky', 1); a(S.fog.color, 'fog'); a(sun.color, 'sun'); a(yardM.color, 'yard'); a(mtM.color, 'mt'); farM.color.copy(yardM.color).multiply(FARC); a(cloudM.color, 'cloud');
  sun.intensity = mix(3, 1.7, k); hemi.intensity = mix(1.7, 1.5, k); const g = mix(1, 0.6, k); stM.color.setRGB(g, g * mix(1, 0.94, k), g); labM.color.setScalar(mix(1, 0.86, k)); R.toneMappingExposure = mix(1.05, 1, k);
}
const go = (o, dt, sp) => { const w = L > o.th ? 1 : 0; o.q += cl(w - o.q, -dt * sp * 1.9, dt * sp); return o.q; };
function frame(dt) {
  const t = now, fleeing = win >= 0 && want === 0; gn = 0; let nf = 0, na = 0, nc = 0, nfl = 0; mood();
  const foe = (x, y, z, ry, s, kind, rx = 0) => { M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0, 'YXZ')), V2.setScalar(s)); foeI.setMatrixAt(nf, M4); eyeI.setMatrixAt(nf++, M4); if (kind === 1) armI.setMatrixAt(na++, M4); else if (kind === 2) clI.setMatrixAt(nc++, M4); };
  /* 뜰을 가로질러 다가오는 군대. 물러날 때는 돌아서 달아난다 */
  foes.forEach((f, i) => { const w = L > f.th, q = go(f, dt, 0.26 * f.sp); if (q <= 0) return; const e = q, z = mix(46, f.z, e), x = mix(f.x * 1.35, f.x, e), mv = q < 1, y = mv ? Math.abs(Math.sin(t * 9 + i)) * 0.28 : Math.max(0, Math.sin(t * 2.4 + i * 1.7)) * 0.1; const ry = w ? Math.sin(t * 0.8 + i) * 0.12 : Math.PI + Math.sin(i) * 0.3; foe(x, y, z, ry, f.s, 1, mv ? -0.12 : 0); if (f.flag && nfl < 12) flagI.setMatrixAt(nfl++, M4); if (f.fire) fire(x + 0.66, y + 3.5, z - 0.1, 0.62, t + i); });
  /* 사다리와 기어오르는 적 */
  LAD.forEach((l, i) => { const q = ez(go(l, dt, 0.7)); ladI.setMatrixAt(i, M4.compose(V.set(l.x, 0, LF), Q.setFromEuler(E.set(mix(1.45, -LA, q), 0, 0)), V2.setScalar(q > 0.01 ? 1 : 0.001))); if (q < 0.98) return;
    for (let k = 0; k < 3; k++) { const p = (t * 0.075 + i * 0.29 + k / 3) % 1, top = L > 3.4 ? 1 : 0.86; if (p < 0.78) { const u = (p / 0.78) * top, z = mix(LF, LT, u) + 0.75; foe(l.x, u * (WH + 0.6) - 0.3, z, Math.sin(t * 6 + k + i) * 0.1, 1.15, 2, 0.12); } else { const u = (p - 0.78) / 0.22; foe(l.x + u * 1.5 * (i % 2 ? 1 : -1), mix(top * WH, 0, u * u), LT + 1 + u * 5, 0, 1.15, 2, 0.12 + u * 2.6); if (u > 0.93 && Math.random() < 0.3) puff(l.x, 0.3, LT + 6, 2); } } });
  /* 성벽을 들이받는 통나무 */
  ram.userData.th = 2.45; ram.userData.q ??= 0; { const q = go(ram.userData, dt, 0.4); ram.visible = q > 0; ram.position.set(-1, 0, mix(48, 6.6, ez(q))); const c = (t % 3) / 3, d = q < 1 ? 0 : c < 0.75 ? ez(c / 0.75) * 1.6 : mix(1.6, -1.5, Math.pow((c - 0.75) / 0.25, 2)); logM.position.z = d; const n = Math.floor(t / 3); if (q >= 1 && n !== lastRam) { lastRam = n; if (win < 0) { sh = L > 3.5 ? 0.42 : 0.26; puff(-1, 1.8, 1.4, 16, 0.4, 5); for (let k = 0; k < 9; k++) puff((Math.random() - 0.5) * 24, 3 + Math.random() * 12, 1.2, 1, 0.22, 2); } } }
  towers.forEach((g) => { const q = go(g.userData, dt, 0.24); g.visible = q > 0; g.position.set(g.userData.x, 0, mix(52, 4.6, q)); g.rotation.z = q < 1 && q > 0 ? Math.sin(t * 7) * 0.012 : 0; if (g.visible) { for (const d of [-0.9, 0.9]) foe(g.position.x + d * 0.8, 17.3 * WH / 16, g.position.z, Math.sin(t * 2 + d) * 0.3, 1.1, 1); } });
  cats.forEach((g) => { const u = g.userData, q = go(u, dt, 0.35); g.visible = q > 0; g.position.set(u.x, 0, mix(50, 17.5, ez(q))); if (q >= 1 && win < 0) { const p = (u.t += dt) % 4.4; if (p < u.last) { shoot([u.x, 5.5, 16], [(Math.random() - 0.5) * 20, 0, -7 - Math.random() * 14], 9, 1.9, true); } u.last = p; u.a.rotation.x = p < 0.25 ? mix(1.25, -0.35, p / 0.25) : mix(-0.35, 1.25, ez(cl((p - 0.5) / 2.5))); } });
  /* 불화살: 뜰에서 날아올라 성벽을 넘어 동산에 떨어진다 */
  if (win < 0 && L > 2.5 && t > nextAr) { nextAr = t + (L > 3.4 ? 0.3 : 0.75); const f = foes[Math.floor(Math.random() * NF)]; if (f.q >= 1) shoot([f.x, 2.4, f.z], Math.random() < 0.78 ? [f.x * 0.7 + (Math.random() - 0.5) * 8, 0, -6 - Math.random() * 17] : [f.x + (Math.random() - 0.5) * 3, 5 + Math.random() * 9, 0.95], 7, 1.5); }
  let nr = 0, nw = 0; shots = shots.filter((s) => { s.t += dt; if (s.b[1] === 0) s.b[1] = gy(s.b[0], s.b[2]) + 0.4; const q = cl(s.t / s.d), stay = s.rock ? 2.6 : 2.2; if (q >= 1 && !s.hit) { s.hit = 1; puff(s.b[0], s.b[1], s.b[2] + 0.4, s.rock ? 9 : 3, s.rock ? 0.4 : 0.2); if (s.rock) sh = Math.max(sh, 0.16); } const p = at(s, q).clone(), p2 = at(s, Math.max(0, q - 0.02)).clone(); if (s.rock) { if (nw < 10) { rockI.setMatrixAt(nw++, M4.compose(p, Q.setFromEuler(E.set(s.t * 5, s.t * 4, 0)), V2.setScalar(1))); } } else if (nr < 60) arI.setMatrixAt(nr++, M4.compose(p, Q.setFromUnitVectors(UP, V.copy(p).sub(p2).normalize()), V2.setScalar(1.15))); const fade = cl(s.d + stay - s.t); fire(p.x, p.y + 0.1, p.z + 0.1, (s.rock ? 1.6 : 0.85) * fade, t + s.a[0]); if (q < 1) for (let k = 1; k < 9; k++) { const w = at(s, Math.max(0, q - k * 0.02)); glow(w.x, w.y, w.z, (s.rock ? 2.2 : 1.25) * (1 - k * 0.1), 0.6, 0.22, 0.04); } return s.t < s.d + stay; });
  if (win < 0 && L > 3) for (let k = 0; k < 4; k++) if (L > 3 + k * 0.22) { const x = [-12, 9, -4, 13][k], z = [-13, -8, -8, -17][k]; fire(x, gy(x, z) + 0.5, z, 1.25, t + k * 3); }
  /* 성벽 위 횃불 */
  for (const x of [-12.6, -5.2, 5.6, 12.8]) fire(x, WH + 2.3, 0.1, 0.55, t + x);
  let nd = 0; dust = dust.filter((d) => { d.l -= dt; d.v[1] -= 7 * dt; for (let k = 0; k < 3; k++) d.p[k] += d.v[k] * dt; if (d.l > 0) dustI.setMatrixAt(nd++, M4.compose(V.set(...d.p), Q.identity(), V2.setScalar(d.s * cl(d.l)))); return d.l > 0; });
  guards.forEach((g, i) => { g.position.y = WH + 0.25 + (L > 2 ? Math.abs(Math.sin(t * 4 + i)) * 0.12 : 0); g.rotation.y = Math.sin(t * 0.7 + i) * (L > 2 ? 0.45 : 0.2); });
  stickers.forEach((o) => { const u = o.userData; o.visible = (fill[u.i] || 0) >= 1; o.position.y = u.Y + (u.air ? Math.sin(t * 1.4 + u.i) * 0.35 : Math.max(0, Math.sin(t * 2 + u.i * 1.3)) * 0.14); o.rotation.z = Math.sin(t * (L > 2.5 ? 16 : 1.2) + u.i) * (L > 2.5 ? 0.05 : 0.03); });
  crown.rotation.z = Math.sin(t * 0.7) * 0.012; clouds.forEach((c, i) => { c.position.x += dt * (0.5 + i * 0.12); if (c.position.x > 62) c.position.x = -62; });
  /* 평안할 때 동산에 떠다니는 빛 */
  const pe = cl(1.4 - L); if (pe > 0) for (let i = 0; i < 26; i++) { const x = (rnd(i) - 0.5) * 30, z = -6 - rnd(i + 60) * 18, b = pe * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 2)); glow(x + Math.sin(t * 0.4 + i) * 1.2, gy(x, z) + 1.5 + rnd(i + 5) * 6 + Math.sin(t * 0.6 + i), z, 0.55, b, 0.85 * b, 0.4 * b); }
  glow(26, 40, -80, mix(34, 26, cl(L / 3)), mix(0.9, 0.75, cl(L / 3)), mix(0.75, 0.18, cl(L / 3)), mix(0.4, 0.08, cl(L / 3)));
  /* 읽었을 때: 돌이 날아와 박히고 빛이 퍼진다 */
  if (win >= 0) { const p = t - win, c = cells.find((q) => q.i === NEXT); if (p < 0.95) { const e = Math.pow(p / 0.95, 2.4); drop.visible = true; const k = mix(1.6, 1, e); drop.scale.set((BW - 0.12) * k, (BH - 0.12) * k, 1.9 * k); drop.position.set(mix(0, c.x, e), mix(24, c.y, e), mix(20, 0.05, e)); drop.rotation.set((1 - e) * -0.6, (1 - e) * 1.2, (1 - e) * 0.4); glow(drop.position.x, drop.position.y, drop.position.z, 9, 0.6, 0.42, 0.15); }
    else if (!set) { set = true; drop.visible = false; fill[NEXT] = 1; buildWall(); sh = 0.5; puff(c.x, c.y, 1.4, 22, 0.4, 5); want = 0; ring.visible = true; }
    if (p > 0.95) { const q = (p - 0.95) / 1.5; ring.scale.setScalar(4 + q * 46); ring.position.set(0, 0.6, 2); ring.material.opacity = cl(1.2 - q) * 0.8; if (q > 1.2) ring.visible = false; const b = cl(1.3 - q); if (b > 0) { glow(c.x, c.y + 3, 6, Math.min(26, 12 + q * 30), b * 0.7, b * 0.5, b * 0.2); } }
    if (p > 1.5) $('#say').classList.add('on'); if (p > 8) { win = -1; $('#say').classList.remove('on'); } }
  [[foeI, nf], [eyeI, nf], [armI, na], [clI, nc], [flagI, nfl], [arI, nr], [rockI, nw], [dustI, nd], [glowI, gn], [ladI, 7]].forEach(([o, n]) => { o.count = n; o.instanceMatrix.needsUpdate = true; }); if (glowI.instanceColor) glowI.instanceColor.needsUpdate = true;
  view(dt); R.render(S, cam);
}
let D = 60;
function view(dt) { sh *= Math.exp(-dt * 6); yaw += (yawT + (calm ? 0 : Math.sin(now * 0.22) * 0.055) - yaw) * Math.min(1, dt * 4); const el = 0.5, tx = 0, ty = 8.2, tz = -1; cam.position.set(tx + Math.sin(yaw) * Math.cos(el) * D, ty + Math.sin(el) * D, tz + Math.cos(yaw) * Math.cos(el) * D); cam.position.x += Math.sin(now * 71) * sh; cam.position.y += Math.cos(now * 63) * sh; cam.lookAt(tx, ty + up, tz); }
let up = 2;
function size() { const r = $('#st').getBoundingClientRect(); if (!r.width) return; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(r.width, r.height, false); const a = r.width / r.height, k = Math.tan((cam.fov * Math.PI) / 360); cam.aspect = a; D = Math.max(51, 15.1 / (k * a) + 1); up = a < 0.7 ? 1.2 : 3; cam.updateProjectionMatrix(); S.fog.near = D + 25; S.fog.far = D + 150; view(0); R.render(S, cam); }

/* ───── 단추 ───── */
const mark = (q, i) => [...$(q).querySelectorAll('button')].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
function pickDay(i) { day = i; want = DAYS[i][2]; win = -1; drop.visible = ring.visible = false; $('#say').classList.remove('on'); $('#tell').textContent = TELL[i]; mark('#ds', i); if (i && prog !== 66 && fill[NEXT]) { reset(); buildWall(); } if (calm) L = want; }
DAYS.forEach(([, n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => pickDay(i); $('#ds').append(b); });
[16, 45, 66].forEach((n, i) => { const b = document.createElement('button'); b.textContent = `${n}권`; b.onclick = () => { prog = n; reset(); buildWall(); mark('#ps', i); }; $('#ps').append(b); });
$('#go').onclick = () => { if (prog === 66) { prog = 45; mark('#ps', 1); } reset(); buildWall(); win = now; set = false; $('#say').classList.remove('on'); mark('#ds', 0); $('#tell').textContent = '새 돌이 박히고 적들이 달아납니다.'; };
$('#say div').innerHTML = WIN;
let px = null; const stg = $('#st'); stg.addEventListener('pointerdown', (e) => { px = [e.clientX, yawT]; }); addEventListener('pointermove', (e) => { if (px) yawT = cl(px[1] - (e.clientX - px[0]) * 0.0026, -0.42, 0.42); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { px = null; });
let last = 0; function loop(ms) { requestAnimationFrame(loop); if (document.hidden) return; const s = ms / 1000; let dt = s - last; if (dt < 0.024) return; last = s; dt = Math.min(dt, 0.05); step(dt); }
function step(dt) { now += dt; L += (want - L) * (1 - Math.exp(-dt * (want < L ? 2.2 : 0.95))); if (Math.abs(L - want) < 0.01) L = want; frame(dt); }
window.__sim = (sec) => { for (let k = 0; k < sec * 20; k++) { const r = R.render; if (k < sec * 20 - 1) R.render = () => {}; step(0.05); R.render = r; } }; window.__info = () => R.info.render;
reset(); buildWall(); new ResizeObserver(size).observe(stg); size(); mark('#ps', 0); pickDay(3); if (document.fonts) document.fonts.ready.then(buildWall); requestAnimationFrame(loop);
