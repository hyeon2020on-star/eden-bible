/* 주 단위로 읽기(샘플). 분량에 요일을 붙이지 않고, 한 주 안에서는 순서대로 어느 날에나 읽는다.
   S.wk0 = 1주차 월요일. 하루는 전날 밤 10시에 시작한다. */
const hop = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const rday = () => d0(new Date(NOWD().getTime() + 2 * 3600e3));
const dayGap = (a, b) => Math.round((a - b) / SD);
function wkA() {
  if (!S.wk0) { const r = d0(new Date((S.resolvedAt || ymd2(NOWD())) + 'T00:00:00')), m = monOf(r); S.wk0 = ymd2(+m === +r ? m : hop(m, 7)); } /* 주중 시작은 다음 월요일부터 1주차 */
  return new Date(S.wk0 + 'T00:00:00');
}
const wkNow = () => Math.floor(dayGap(rday(), wkA()) / 7); /* 달력으로 몇째 주(0부터). 시작 전이면 음수 */
const wkFirst = () => { const f = nextDay(); return dayDone(f) ? PLAN.length : f; };
const wkLeft = () => Math.max(0, wkNow() * 7 - wkFirst()); /* 지난주까지 남은 날 */
/* 지난주에서 나흘 넘게 남으면 그 주를 이번 주에 이어 가고, 일정 전체를 한 주 단위로 미룬다 */
function wkSettle() {
  if (!S.resolved) return;
  const l = wkLeft();
  if (l < 4) return;
  const k = Math.ceil((l - 3) / 7);
  S.wk0 = ymd2(hop(wkA(), 7 * k)); S.wkSh = { k, on: ymd2(monOf(rday())) }; saveNow();
}
anchor = wkA;
calIdx = () => Math.max(0, dayGap(rday(), wkA()));
behindN = wkLeft;
dayLock = (n) => {
  if (n == null || n >= PLAN.length || dayDone(n) || !S.resolved) return null;
  if (n > nextDay()) return { why: 'order', n };
  if (Math.floor(n / 7) > Math.max(0, wkNow())) { const u = hop(wkA(), Math.floor(n / 7) * 7); u.setHours(-2); return { why: 'week', until: u, n }; }
  if (doneToday() >= 2) { const u = rday(); u.setHours(22); return { why: 'max', until: u, n }; }
  return null;
};
lockMsg = (L) => !L ? '' : L.why === 'week'
  ? `<b>이번 주 말씀을 모두 마쳤습니다</b><p>${Math.floor(L.n / 7) + 1}주차는 <b>${whenTxt(L.until)}</b>에 열립니다.<br>그때까지 읽은 말씀에 머물러 보세요.</p>`
  : L.why === 'max' ? `<b>오늘은 여기까지</b><p>하루에 이틀 치까지 읽을 수 있습니다.<br>${L.n + 1}일차는 <b>${whenTxt(L.until)}</b>에 열립니다.</p>` : '<b>앞의 읽기를 먼저 마쳐 주세요</b>';
const md = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`;
const wkCount = (w) => { let c = 0; for (let i = w * 7; i < w * 7 + 7; i++) c += dayDone(i) ? 1 : 0; return c; };
const wkSub = (u) => u.n == null ? u.sub : `${u.w}주차 말씀`;
function wkNote(w) {
  const now = wkNow(), l = wkLeft(), f = wkFirst(), sh = S.wkSh && S.wkSh.on === ymd2(monOf(rday()));
  if (w !== Math.floor(Math.min(f, PLAN.length - 1) / 7)) return w * 7 < f ? '다 읽은 주입니다' : `${md(hop(wkA(), w * 7))}부터 읽는 주입니다`;
  if (now < 0) return `1주차는 ${md(wkA())} 월요일부터입니다. 미리 읽어도 좋습니다`;
  if (l) return `지난주에서 남은 ${l}일을 마치면 이번 주 말씀으로 이어집니다`;
  if (sh) return `지난주에 다 못 읽어 이번 주에 ${w + 1}주차를 이어 갑니다. 마치는 날은 ${md(hop(wkA(), PLAN.length - 1))}입니다`;
  if (w > now) return '이번 주 말씀을 모두 마쳤습니다';
  const r = 7 - dayGap(rday(), hop(wkA(), now * 7));
  return `어느 요일에 읽어도 됩니다. ${r > 1 ? `오늘까지 넣어 ${r}일 남았습니다` : '이번 주의 마지막 날입니다'}`;
}
function wkStrip(a, last, t, c) {
  let h = '';
  for (let i = a; i < last; i++) {
    const dn = dayDone(i), cur = i === t;
    h += `<button data-day="${i}" class="${dn ? 'dn' : cur ? 'td' : 'lk'}${i === c ? ' sel' : ''}" aria-label="${i + 1}일차 ${dn ? '읽음' : cur ? '다음 차례' : '아직'}">${i + 1}<b>${dn ? '✓' : cur ? '차례' : '–'}</b></button>`;
  }
  return h;
}
/* 상황 만들기와 날짜 옮기기: 위쪽 샘플 조작 줄이 보내는 말을 받는다 */
const CASES = {
  now: { start: '2026-12-14', at: '2026-12-27T21:00', read: 11, today: 2 },
  sat: { start: '2026-12-19', at: '2026-12-19T09:00', read: 0 },
  mid: { start: '2026-12-14', at: '2026-12-25T07:00', read: 9 },
  left: { start: '2026-12-14', at: '2026-12-28T07:00', read: 12 },
  far: { start: '2026-12-14', at: '2026-12-28T07:00', read: 8 },
  fast: { start: '2026-12-14', at: '2026-12-25T20:00', read: 14, today: 1 },
};
function markDay(n) {
  unitOf('d' + n).segs.forEach(([b, c, , t]) => {
    if (t !== clen(b, c)) return;
    const a = S.cd[b] || (S.cd[b] = []);
    if (!a.includes(c)) a.push(c);
    if (a.length >= BIBLE[b].length && !S.bd.includes(b)) { S.bd.push(b); (S.bat || (S.bat = {}))[b] = ymd2(NOWD()); }
  });
  if (!S.dd.includes(n)) S.dd.push(n);
}
const setNow = (t) => { window.__simT = +new Date(t); window.__simT0 = Date.now(); };
function wkPaint() {
  wkSettle(); VD = null; RET = null; useUnit('d' + nextDay()); renderGarden(); renderHome();
  document.querySelectorAll('#done.on,#lkm.on').forEach((e) => e.classList.remove('on'));
  const n = NOWD(), f = wkFirst();
  parent.postMessage({ wk: `${md(n)} ${DOW[(n.getDay() + 6) % 7] === '일' ? '주일' : DOW[(n.getDay() + 6) % 7] + '요일'} ${n.getHours() < 12 ? '오전' : '저녁'} ${n.getHours() % 12 || 12}시, ${f}일차까지 읽음`, lock: !!dayLock(f) }, '*');
}
function wkCase(k) {
  const c = CASES[k]; setNow(c.at);
  Object.assign(S, { resolved: true, guided: 1, coOff: 1, resolvedAt: c.start, wk0: '', wkSh: null, startMon: '', dd: [], cd: {}, bd: [], bat: {}, dt: {}, pos: {}, xm: {}, rt: {}, fresh: [], pfx: null, tipW: 99 });
  for (let i = 0; i < c.read; i++) markDay(i);
  if (c.today) S.dt[rdKey()] = Array.from({ length: c.today }, (_, i) => c.read - 1 - i);
  wkPaint();
}
addEventListener('message', (e) => {
  const m = e.data || {};
  if (e.source !== parent) return;
  if (m.kase) wkCase(m.kase);
  if (m.next) { const d = hop(NOWD(), 1); setNow(d); wkPaint(); }
  if (m.read) { const f = wkFirst(), L = dayLock(f); if (f >= PLAN.length) return; if (L) { lockPop(L); return; } markDay(f); (S.dt[rdKey()] || (S.dt[rdKey()] = [])).push(f); wkPaint(); }
});
wkCase('now');
