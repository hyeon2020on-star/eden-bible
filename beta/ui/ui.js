/* 새 화면 배치 (UI 개선안). 운영 앱 스크립트의 "시작" 바로 앞에 끼워 넣어, 기록·읽기 기능은 그대로 쓰고 배치만 바꾼다. */
{
const mk = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
/* 이모지는 기기마다 입체로 그려져서, 모래시계와 스피커는 선으로 된 평면 그림을 쓴다 */
const HG = ic('<path d="M6 3h12M6 21h12M7.5 3v3.5c0 2.4 4.5 3.6 4.5 5.5s-4.5 3.1-4.5 5.5V21M16.5 3v3.5c0 2.4-4.5 3.6-4.5 5.5s4.5 3.1 4.5 5.5V21"/><path class="f" d="M9 20.2c.3-2 1.6-2.9 3-2.9s2.7.9 3 2.9z"/>');
const SPK = (on) => ic(`<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${on ? '<path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}`);
const main = $('main'), sec = $('.today'), hero = $('#hero');
/* 화면 전체 확대 막기. 아이패드는 메뉴 줄이나 창 위에서 벌리면 앱 대신 화면 전체를 키우는데, 그대로 읽기 화면에 들어가면 옮길 수도 줄일 수도 없다.
   그래도 확대되었으면(기기 설정 등) html.vz로 손가락을 기기에 돌려주어 옮기고 줄이게 하고, 앱의 넘기기·글자 크기·새로 고침은 쉬게 한다. */
{
  const vv = window.visualViewport, big = () => !!vv && vv.scale > 1.02;
  const mark = () => document.documentElement.classList.toggle('vz', big());
  if (vv) { vv.addEventListener('resize', mark); mark(); }
  for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, (e) => { if (big()) e.stopPropagation(); else e.preventDefault(); }, { capture: true, passive: false });
  document.addEventListener('touchstart', (e) => { if (big()) e.stopPropagation(); }, { capture: true, passive: true });
  document.addEventListener('pointerdown', (e) => { if (big() && e.pointerType === 'touch' && e.target.closest('#stage,#hero')) e.stopPropagation(); }, true);
}
const TABS = [
  ['garden', '동산', '<path d="M12 21v-7M12 14a6 6 0 01-5.7-8 6 6 0 0111.4 0A6 6 0 0112 14zM7 21h10"/>'],
  ['mine', '내 기록', '<path d="M7 3h10v18l-5-4-5 4z"/>'],
  ['today', '오늘', '<path d="M12 6c-2-1.6-5-2-8-1.6V18c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6V4.4C17 4 14 4.4 12 6zM12 6v13.6"/>'],
  ['wall', '성벽', '<path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>'],
  ['share', '함께', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 5a3.3 3.3 0 010 6.5M18 14.5c2 .8 3.2 2.7 3.5 5.5"/>'],
];
document.body.classList.add('ui');
const P3 = () => innerWidth > 640 && Math.min(screen.width, screen.height) > 560;
const real = (k) => (P3() && { garden: 'today', share: 'mine' }[k]) || k; /* 패드에서 합쳐진 메뉴 */

/* 자리 옮기기 */
hero.before(mk(`<header id="utop"><div><b>말씀의 동산</b><small>ver.4</small></div><button id="umore">${ic('<path d="M4 7h16M4 12h16M4 17h16"/>')}더보기</button></header>`));
document.body.append(mk(`<nav id="utabs" aria-label="화면 고르기">${TABS.map(([k, n, d]) => `<button data-tab="${k}">${ic(d)}${n}</button>`).join('')}</nav>`));
const put = (tab, ...els) => els.forEach((e) => { e.dataset.t = tab; main.append(e); });
sec.append(mk('<div id="uday"></div>'));
put('today', sec, mk('<section id="uweek" aria-label="이번 주 읽기"></section>'), mk('<button class="uline" id="ufam" hidden></button>'));
/* 동산: 제목과 설명은 그림 위, 이야기 책은 그림 아래 */
hero.before(mk('<div id="ugh"><h2>나의 동산</h2><p>한 권을 다 읽을 때마다 스티커가 하나씩 붙습니다.</p></div>'));
put('garden', $('.treasure'));
/* 내 기록: 진행도와 나의 구절이 한 화면을 채운다. 성벽은 자기 화면이 있다 */
put('mine', mk('<div id="umine"><h2 class="uh">내 기록</h2></div>'));
put('wall', $('#wall'));
$('#umine').append($('.pcard'), $('#myList').closest('.card'));
$('#myList').closest('.card').id = 'umy';
$('#wall').prepend(mk('<div id="whd"><div></div><div id="wring"></div></div>'));
$('#wall .wsub').textContent = '성경을 읽고 말씀의 성벽을 쌓아보세요';
$('#whd').firstElementChild.append(...$$('#wall>h3,#wall>.wsub,#wall>.wm'));
put('share', mk('<h2 class="uh">함께</h2>'), $('#famCard'), $('#noteCard'));
/* 나눔 글은 카드 안에서 따로 굴러간다. 글을 올려 읽는 중에는 당겨서 새로 고침이 끼어들지 않게 한다. */
for (const q of ['#noteList', '#famList']) $(q).addEventListener('touchstart', (e) => { if ($(q).scrollTop > 0) e.stopPropagation(); }, { passive: true });
/* 은혜 나눔 넓게 보기: 함께 화면에는 최근 글만 두 줄씩, "모두 보기"나 글을 누르면 목록(#noteList)을 통째로 전체 화면(#nwide)으로 옮겨 보여 준다.
   어느 글이 펼쳐졌는지와 댓글 쓰기는 가족 모듈(cClick, cBar)이 맡고, 여기서는 자리와 크기만 맡는다 */
{
  const L = $('#noteList'), C = $('#noteCard');
  const all = mk('<button id="nall" type="button" hidden>모두 보기</button>');
  const w = mk('<div class="modal" id="nwide" role="dialog" aria-modal="true" aria-label="은혜 나눔"><header><h2>은혜 나눔</h2><button class="nwr" type="button">✍️ 적기</button><button class="xb" type="button" aria-label="닫기"></button></header><form class="cin" hidden><input maxlength="200" enterkeyhint="send" autocomplete="off" aria-label="댓글"><button>남기기</button></form></div>');
  C.append(all); document.body.append(w);
  /* 판에 온전히 들어가는 글만 보인다. 폰은 세 개까지 */
  const fit = () => {
    const ns = [...L.querySelectorAll('.nt')], wide = w.contains(L); all.hidden = !ns.length;
    ns.forEach((n) => n.classList.remove('xt')); if (wide || !L.clientHeight) return;
    const max = document.body.classList.contains('p3') ? 99 : 3, h = L.clientHeight + 1;
    const cut = ns.findIndex((n, i) => i && (i >= max || n.offsetTop + n.offsetHeight > h));
    if (cut > 0) ns.slice(cut).forEach((n) => n.classList.add('xt'));
  };
  new ResizeObserver(fit).observe(L); new MutationObserver(fit).observe(L, { childList: true, subtree: true });
  /* 자판이 올라오면 보이는 만큼으로 줄여 댓글 칸이 가려지지 않게 */
  const vv = window.visualViewport;
  const room = () => {
    const up = vv && w.classList.contains('on') && vv.scale < 1.02 && innerHeight - vv.height > 100;
    w.classList.toggle('kb', !!up); w.style.height = up ? vv.height + 'px' : ''; w.style.top = up ? vv.offsetTop + 'px' : '';
  };
  if (vv) for (const n of ['resize', 'scroll']) vv.addEventListener(n, room);
  window.noteWide = (on) => {
    if (on === w.classList.contains('on')) return;
    w.classList.toggle('on', on);
    if (on) w.firstElementChild.after(L); else { document.activeElement?.blur(); all.before(L); }
    L.scrollTop = 0; room(); fit();
    dispatchEvent(new CustomEvent('notewide', { detail: on }));
  };
  all.addEventListener('click', () => noteWide(true));
  w.querySelector('.xb').addEventListener('click', () => noteWide(false));
  w.querySelector('.nwr').addEventListener('click', () => $('#noteW').click());
  w.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true }); /* 당겨서 새로 고침이 끼어들지 않게 */
}
/* 폰: 가족 목록은 "5명 중 3명 오늘 읽음" 한 줄로 접어 두고, 누르면 펼친다 */
$('#famCard').classList.add('fold');
$('#famCard h3').after(mk(`<button id="famFold" type="button" aria-expanded="false" aria-controls="famList"><span></span>${ic('<path d="M6 9l6 6 6-6"/>')}</button>`));
$('#famCard').addEventListener('click', (e) => { if (e.target.closest('#famList') || document.body.classList.contains('p3')) return; $('#famFold').setAttribute('aria-expanded', !$('#famCard').classList.toggle('fold')); });
$('.treasure h3').after(mk('<span id="sopen"></span>'));
$('.pcard').append(mk('<button class="btn ghost" data-plan>전체 읽기표 보기</button>'));
const menu = mk('<div class="modal" id="umenu"><div class="sheet"><div class="row"><h2>더보기</h2><button class="x" aria-label="닫기">×</button></div></div></div>');
document.body.append(menu);
$('#howto2').textContent = '사용법 보기';
const hidBtn = mk('<button type="button" id="uhid">숨겨진 기능</button>');
hidBtn.addEventListener('click', () => openManual('hid'));
const planBtn = mk('<button type="button" id="uplanb">읽기표 바꾸기</button>');
planBtn.addEventListener('click', () => planPick('menu'));
menu.firstElementChild.append($('#howto2'), hidBtn, planBtn, $('#howto'), $('#famBtn'), $('#reset'));
while ($('#syncst').nextSibling) $('#syncst').nextSibling.remove(); /* 단추를 옮기고 남은 줄바꿈과 점 */
menu.firstElementChild.append($('main>.note'), $('#appver'));
/* 가족 이름이 들어간 제목을 위 줄에도 */
const name0 = () => { const h = $('.top h1'), n = h && h.querySelector('#myname'); $('#utop b').innerHTML = n && n.textContent ? `말씀의 <em>${esc(n.textContent)}</em> 동산` : '말씀의 동산'; };
if ($('.top h1')) new MutationObserver(name0).observe($('.top h1'), { childList: true, subtree: true, characterData: true });
name0();
menu.addEventListener('click', (e) => { if (e.target === menu || e.target.closest('.x,#howto2,#uhid,#uplanb,#howto,#famBtn')) menu.classList.remove('on'); });
$('#umore').addEventListener('click', () => menu.classList.add('on'));
/* 더보기에서 연 창을 닫으면 더보기로 돌아온다. 창 안에서 할 일을 마친 단추(옮기기, 동산으로 들어가기)로 닫히면 메인에 남는다 */
let mFrom = null; /* { el 연 창, x 닫기를 눌렀는지 } */
const M_TO = { uwhyb: 'uwhy', howto2: 'manual', uhid: 'manual', uplanb: 'uplan', howto: 'guide', famBtn: 'fam' };
document.addEventListener('click', (e) => {
  const b = e.target.closest('#umenu button');
  if (b) { const el = document.getElementById(M_TO[b.id]); mFrom = el ? { el, x: false } : null; if (el) mWatch.observe(el, { attributes: true, attributeFilter: ['class'] }); return; }
  if (!mFrom || !mFrom.el.contains(e.target)) return;
  const { el } = mFrom;
  mFrom.x = e.target === el || !!e.target.closest('.x,.mx,[aria-label="닫기"],[data-x],[data-px],[data-later]');
  /* 시작 안내를 다시 보다 닫을 때는 동산 문이 열리는 장면을 거치지 않는다 */
  if (mFrom.x && el.id === 'guide' && e.target !== el) { e.stopPropagation(); el.classList.remove('on'); document.body.style.overflow = ''; }
}, true);
const mWatch = new MutationObserver(() => {
  const f = mFrom; if (!f || f.el.classList.contains('on')) return;
  setTimeout(() => {
    if (mFrom !== f || f.el.classList.contains('on')) return;
    mFrom = null; mWatch.disconnect();
    if ((f.x || f.el.id === 'manual' || f.el.id === 'uwhy') && !document.querySelector('#reader.on,.modal.on,#gate,#wst')) menu.classList.add('on');
  }, 0);
});

/* 화면 바꾸기 */
let tab = 'today';
/* 이야기 책 가죽책: 패드는 풀밭 위(#gstory), 폰은 동산 메뉴의 이야기 책 칸(#gsmini). 표지 틈으로 빛이 숨 쉬고,
   누르면 표지가 열리며 가장 최근의 스티커가 떠오른 뒤 책이 펼쳐진다 */
const GSB = '<span class="gbk" aria-hidden="true"><i class="gl"></i><i class="sh"></i><span class="gb"><i class="bb"></i><i class="pg"></i><svg class="ps"></svg><i class="rb"></i><span class="cv"><b>동산<br>이야기</b></span></span><i class="st"></i><i class="st"></i></span><em>새 이야기</em>';
hero.append(mk(`<button id="gstory" class="gst" type="button">${GSB}<span class="lb">이야기 책<small></small></span></button>`));
$('#openStory').before(mk(`<button id="gsmini" class="gst" type="button" aria-label="이야기 책 펼치기">${GSB}</button>`));
const gst = $('#gstory'), gsm = $('#gsmini'), GSK = 'eden-story-seen';
/* 아직 펼쳐 보지 않은 이야기가 있으면 책갈피와 "새 이야기"를 단다. 처음 쓰는 기기는 지금까지의 이야기를 본 것으로 친다 */
function storyNew(read) {
  const n = doneList().length, v = localStorage.getItem(GSK), now = read || v == null || +v > n;
  if (now) { try { localStorage.setItem(GSK, n); } catch (e) { /* 저장이 막힌 기기 */ } }
  for (const b of [gst, gsm]) b.classList.toggle('new', !now && +v < n);
}
new MutationObserver(() => { if ($('#smodal').classList.contains('on')) storyNew(true); }).observe($('#smodal'), { attributes: true, attributeFilter: ['class'] });
function storyGo(b) {
  if (b.classList.contains('open')) return;
  const n = doneList().at(-1), ps = b.querySelector('.ps'), go = () => { if (gardenOn()) openStory(true); };
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { go(); return; }
  ps.innerHTML = n == null ? '' : `<g filter="url(#stkf)">${ART[BOOKS[n][1]]()}</g>`;
  if (n != null) { const r = ps.firstChild.getBBox(), m = Math.max(r.width, r.height) / 2 + 2; ps.setAttribute('viewBox', `${r.x + r.width / 2 - m} ${r.y + r.height / 2 - m} ${2 * m} ${2 * m}`); }
  if (S.sound) rustle(); /* 표지가 열리는 종이 소리 */
  b.classList.add('open'); setTimeout(go, 820); setTimeout(() => b.classList.remove('open'), 1500);
}
for (const b of [gst, gsm]) b.addEventListener('click', (e) => { e.stopPropagation(); storyGo(b); });
/* 폰의 "이야기 책 펼치기"도 위의 책이 열린 뒤 펼쳐진다 */
$('#openStory').addEventListener('click', (e) => { if (!gsm.offsetWidth || !e.isTrusted) return; e.stopImmediatePropagation(); storyGo(gsm); }, true);
const shareEls = $$('main>[data-t=share]');
function padMenus() {
  const on = P3(); if (document.body.classList.contains('p3') === on) return;
  document.body.classList.toggle('p3', on);
  shareEls.forEach((e) => { e.dataset.t = on ? 'mine' : 'share'; });
  $('#utabs [data-tab=mine]').lastChild.textContent = on ? '기록·함께' : '내 기록';
  if (document.body.dataset.tab && real(tab) !== tab) setTab(tab);
}
/* 패드의 가족 자리: 가족 목록이 없을 때 자리를 비우거나 없애지 않고 까닭과 할 일을 알려 준다 */
const famNone = mk('<section class="card" id="famNone"><h3>함께 읽는 가족</h3><p></p><button class="btn mini" type="button"></button></section>');
$('#famCard').after(famNone); famNone.dataset.t = 'share'; shareEls.push(famNone);
function famWhy() {
  famNone.hidden = !$('#famCard').hidden;
  if (famNone.hidden) return;
  const st = localStorage.getItem('eden-ok') ? window.famState || 'wait' : 'out';
  const [say, b] = { out: ['이 기기는 아직 가족 모임에 들어와 있지 않습니다. 이름으로 들어오면 가족의 읽기가 보입니다.', $('#famBtn').hidden ? '' : '이름으로 들어가기'], solo: ['아직 함께 읽는 가족이 없습니다. 가족이 들어오면 여기에 읽은 모습이 보입니다.', ''], err: ['가족 소식을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요. 잠시 뒤 스스로 다시 불러옵니다.', '다시 불러오기'], wait: ['가족 소식을 불러오고 있습니다.', ''] }[st] || ['가족 소식을 불러오고 있습니다.', ''];
  famNone.querySelector('p').textContent = say; const btn = famNone.querySelector('button'); btn.textContent = b; btn.hidden = !b; btn.onclick = () => (st === 'out' ? $('#famBtn').click() : location.reload());
}
new MutationObserver(famWhy).observe($('#famCard'), { attributes: true, attributeFilter: ['hidden'] }); addEventListener('famstate', famWhy); famWhy();
addEventListener('resize', padMenus); padMenus();
function setTab(k) {
  k = real(k); const from = tab; tab = k; document.body.dataset.tab = k; zoomOff();
  $$('#utabs button').forEach((b) => { const on = b.dataset.tab === k; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  scrollTo(0, 0);
  if (S.resolved && (k === 'today' || k === 'garden')) refitGarden();
  wallTab(k === 'wall', from === 'wall');
}
$('#utabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; const k = b.dataset.tab; turn(k, () => { if (k === 'today' && VD != null) { VD = null; renderHome(); } /* 다른 날을 보던 중이면 오늘 분량으로 */ setTab(k); }); });
/* 가운데 "오늘"을 꾹 누르면 메인을 거치지 않고 오늘 분량의 본문이 바로 펼쳐진다. 잠긴 날이면 "읽기 시작"과 같은 안내가 나온다 */
{
  const b = $('#utabs [data-tab=today]'); let t = 0, x = 0, y = 0, held = false, up = 0;
  const off = () => { clearTimeout(t); t = 0; b.classList.remove('hold'); };
  b.addEventListener('pointerdown', (e) => {
    off(); free(); if (!e.isPrimary || e.button) return;
    x = e.clientX; y = e.clientY; b.classList.add('hold');
    t = setTimeout(() => {
      off(); if (cube || !S.resolved || edenBusy()) return;
      held = true; addEventListener('click', eat, true); navigator.vibrate?.(15);
      if (VD != null) { VD = null; renderHome(); }
      if (tab !== 'today') setTab('today');
      want = null; $('#go').click();
    }, 550);
  });
  b.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x, e.clientY - y) > 14) off(); });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, off);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  /* 손을 뗄 때 따라오는 누름은 버린다. 그 자리에 막 펼쳐진 본문의 "여기까지 읽음"이 있어 그대로 두면 저절로 체크된다 */
  const eat = (e) => { if (e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, free = () => { held = false; clearTimeout(up); removeEventListener('click', eat, true); };
  const lift = () => { if (held) { clearTimeout(up); up = setTimeout(free, 400); } };
  b.addEventListener('touchend', (e) => { if (held && e.cancelable) e.preventDefault(); lift(); }, { passive: false });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, lift, true);
}
hero.addEventListener('click', (e) => { if (!P3() && tab === 'today' && !e.target.closest('#veil') && S.resolved) turn('garden'); });
/* 화면을 좌우로 밀면 옆 메뉴로. 하루 판(날짜 넘기기)과 여러 쪽인 나의 구절(구절 넘기기)은 원래 밀기를 그대로 쓴다. */
const ORDER = TABS.map((t) => t[0]);
let ts = null, tabSwiped = false;
/* 메뉴를 옮길 때 큐브가 돌아가듯: 지금 화면이 한 면, 다음 화면이 옆면이다. 화면을 사진처럼 떠 두고 돌려서 그림이 많아도 가볍다.
   이 기능이 없는 옛 기기(iOS 17 이하)에서는 다음 화면만 옆면에서 돌아 들어온다. */
let cube = null;
/* dir: 도는 쪽(1이면 다음 메뉴가 오른쪽에서). 주지 않으면 메뉴 순서대로 */
function turn(to, act = () => setTab(to), dir = 0) {
  to = real(to);
  const k = to === tab ? 0 : dir || ORDER.indexOf(to) - ORDER.indexOf(tab), root = document.documentElement;
  if (!k || matchMedia('(prefers-reduced-motion:reduce)').matches) { act(); return; }
  if (!document.startViewTransition) {
    act(); document.body.classList.remove('tabL', 'tabR'); void document.body.offsetWidth; document.body.classList.add(k > 0 ? 'tabL' : 'tabR'); return;
  }
  root.classList.remove('cubeL', 'cubeR'); root.classList.add('cube', k > 0 ? 'cubeL' : 'cubeR');
  /* 도는 동안 되풀이되는 반짝임은 멈추고, 한 번 나타나는 효과는 끝내 둔다. 매 순간 다시 그리지 않아야 매끄럽다. */
  let held = [];
  const v = cube = document.startViewTransition(() => {
    act();
    document.getAnimations().forEach((a) => {
      if (!a.effect || a.playState !== 'running') return;
      if (a.effect.getComputedTiming().endTime === Infinity) { a.pause(); held.push(a); } else a.finish();
    });
  });
  v.ready.catch(() => {}); /* 돌아가는 중에 또 옮기면 앞의 것은 건너뛴다 */
  v.finished.finally(() => { held.forEach((a) => { if (a.playState === 'paused') a.play(); }); if (cube === v) { cube = null; root.classList.remove('cube', 'cubeL', 'cubeR'); } });
}
document.addEventListener('pointerdown', (e) => {
  tabSwiped = false; ts = null;
  if (cube && e.isPrimary) { cube.skipTransition(); ts = { x: e.clientX, y: e.clientY, mid: 1 }; return; } /* 돌아가는 중에 누르거나 밀어도 바로 받는다 */
  if (!S.resolved || !e.isPrimary || !e.target.closest('main,#hero,#ugh,#utop') || e.target.closest('.today,input,textarea')) return;
  if (zoomed() && e.target.closest('#hero')) return; /* 확대한 동안의 한 손가락 밀기는 그림 옮기기 */
  if (e.target.closest('#myList .myv') && $('#myList [data-mp]')) return;
  ts = { x: e.clientX, y: e.clientY };
});
document.addEventListener('pointercancel', () => { ts = null; });
document.addEventListener('pointerup', (e) => {
  if (!ts) return;
  const dx = e.clientX - ts.x, dy = e.clientY - ts.y, k = dx < 0 ? 1 : -1, mid = ts.mid; ts = null;
  if (mid && Math.hypot(dx, dy) < 10) { document.elementFromPoint(e.clientX, e.clientY)?.closest('button')?.click(); return; }
  if (mid && tab === 'wall' && wBox.classList.contains('wsw') && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.5) { flatGo(!isFlat(), dy < 0 ? 1 : -1); return; } /* 성벽으로 넘어오자마자 위아래로 민 때 */
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  tabSwiped = true; setTimeout(() => { tabSwiped = false; }, 60); /* 민 자리에 있던 단추가 눌리지 않게 */
  const ord = P3() ? ['mine', 'today', 'wall'] : ORDER, at = ord.indexOf(tab);
  if (at >= 0) turn(ord[(at + k + ord.length) % ord.length], undefined, k); /* 양 끝은 이어진다: 함께 다음은 동산, 동산 앞은 함께 */
});
document.addEventListener('click', (e) => { if (tabSwiped) { tabSwiped = false; e.stopPropagation(); e.preventDefault(); } }, true);
const garden0 = renderGarden;
/* 그림을 자리의 비율에 맞춰 그린다: 나무가 잘리지 않고 가운데 오도록 하늘과 풀밭을 위아래로 더 그린다. */
window.edenFit = true; /* 원래의 그림 폭 계산을 끈다 */
const FLOOR = 308; /* 연못 바로 아래. 이 밑의 빈 풀밭은 보이지 않게 한다 */
const gardenOn = () => tab === 'garden' || (tab === 'today' && P3());
function fitBox() {
  const H = hero.clientHeight, r = hero.clientWidth / H, day = !gardenOn();
  /* 동산에서는 나무 위에 자막이 지나갈 하늘(px)을 남긴다. 그림이 낮은 폰은 스티커북에 새가 가리지 않게 조금 더 */
  const w = Math.max(day && innerWidth <= 640 ? 340 : 400, (day ? 320 : (FLOOR + 6) / (1 - (innerWidth > 640 ? 76 : H < 400 ? 76 : 58) / H)) * r), h = w / r;
  const y = day ? Math.min(125 - h / 2, FLOOR - h) : FLOOR - h;
  return { k: +Math.max(1, w / 400).toFixed(3), box: [200 - w / 2, y, w, h].map((x) => x.toFixed(1)).join(' ') };
}
function extendBG() {
  for (const id of ['gsky', 'gsun', 'gglow']) { const e = $(`#gbg rect[fill="url(#${id})"]`); e.setAttribute('y', -600); e.setAttribute('height', 900); }
  const line = (id, a, b) => { const g = $('#' + id); g.setAttribute('gradientUnits', 'userSpaceOnUse'); g.setAttribute('y1', a); g.setAttribute('y2', b); g.setAttribute('x2', 0); };
  line('gsky', 0, 300); line('gstrip', 293, 353);
  $('#gbg rect[fill="url(#gstrip)"]').setAttribute('height', 700);
}
/* 동산 자세히 보기: 두 손가락으로 벌리고 오므리고 옮긴다. 확대한 뒤에는 한 손가락으로도 옮긴다.
   손을 대고 있는 동안은 그림을 통째로 늘이고, 손을 떼면 그 자리를 다시 그려 또렷하게 한다. */
const ZMAX = 5, gsvg = $('#gsvg'), fingers = new Map();
let base = null, baseKey = '', view = null, T = { s: 1, x: 0, y: 0 }, G = null, raf = 0;
const zoomed = () => !!view;
const cbox = () => view || base;
hero.append(mk('<button id="gfull" type="button">전체 보기</button>'));
function showView() {
  gsvg.setAttribute('viewBox', cbox().map((x) => x.toFixed(2)).join(' ')); gsvg.style.transform = '';
  T = { s: 1, x: 0, y: 0 }; hero.classList.toggle('zoom', zoomed());
}
function zoomOff() { view = null; G = null; fingers.clear(); if (base) showView(); }
$('#gfull').addEventListener('click', (e) => { e.stopPropagation(); zoomOff(); });
/* 확대 한도와 가장자리를 넘지 않게 */
function clampT(n) {
  const W = hero.clientWidth, H = hero.clientHeight, c = cbox(), z = base[2] / c[2];
  const s = Math.min(ZMAX / z, Math.max(1 / z, n.s)), k = W / c[2];
  const lim = (v, a, len, size) => Math.min(-a * k * s, Math.max(size - (a + len) * k * s, v));
  return { s, x: lim(n.x, base[0] - c[0], base[2], W), y: lim(n.y, base[1] - c[1], base[3], H) };
}
function drawT() { raf = 0; gsvg.style.transform = `translate(${T.x}px,${T.y}px) scale(${T.s})`; }
function commitT() {
  const c = cbox(), k = c[2] / hero.clientWidth, w = c[2] / T.s, h = c[3] / T.s;
  view = base[2] / w < 1.02 ? null : [c[0] - (T.x / T.s) * k, c[1] - (T.y / T.s) * k, w, h];
  cancelAnimationFrame(raf); raf = 0; showView();
}
const spot = () => { const r = hero.getBoundingClientRect(), a = [...fingers.values()].slice(0, 2), b = a[1] || a[0]; return { n: a.length, x: (a[0].x + b.x) / 2 - r.left, y: (a[0].y + b.y) / 2 - r.top, d: Math.hypot(a[0].x - b.x, a[0].y - b.y) }; };
function zoomAt(s, x, y, x0 = x, y0 = y, t0 = T) {
  const c = clampT({ s, x: 0, y: 0 }).s; /* 한도에 걸린 배율로 손가락 밑의 자리를 맞춘다 */
  T = clampT({ s: c, x: x - ((x0 - t0.x) / t0.s) * c, y: y - ((y0 - t0.y) / t0.s) * c });
}
const inGarden = (e) => gardenOn() && S.resolved && base && !e.target.closest('#gfull,#gstory,#gstk,#count');
hero.addEventListener('pointerdown', (e) => {
  if (!inGarden(e)) return;
  if (e.isPrimary) fingers.clear();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size > 1 || zoomed()) G = { ...spot(), t: { ...T }, moved: G?.moved || fingers.size > 1 };
});
document.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId)) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!G) return;
  const p = spot(); if (p.n !== G.n) return;
  if (!G.moved && Math.hypot(p.x - G.x, p.y - G.y) < 6) return;
  G.moved = true; zoomAt(p.n > 1 && G.d > 0 ? G.t.s * (p.d / G.d) : G.t.s, p.x, p.y, G.x, G.y, G.t);
  if (!raf) raf = requestAnimationFrame(drawT);
});
const lift = (e) => {
  if (!fingers.delete(e.pointerId) || !G) return;
  if (fingers.size) { G = { ...spot(), t: { ...T }, moved: G.moved }; return; }
  if (G.moved) { commitT(); tabSwiped = true; setTimeout(() => { tabSwiped = false; }, 60); } /* 옮긴 자리의 그림자가 눌리지 않게 */
  G = null;
};
document.addEventListener('pointerup', lift); document.addEventListener('pointercancel', lift);
/* 컴퓨터: 트랙패드로 벌리기, Ctrl+휠 */
hero.addEventListener('wheel', (e) => {
  if (!e.ctrlKey || !inGarden(e)) return;
  e.preventDefault(); const r = hero.getBoundingClientRect();
  zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top); commitT();
}, { passive: false });
/* 사파리의 화면 전체 확대와 당겨서 새로 고침이 끼어들지 않게 */
for (const n of ['gesturestart', 'gesturechange']) hero.addEventListener(n, (e) => { if (gardenOn()) e.preventDefault(); });
hero.addEventListener('touchstart', (e) => { if (gardenOn() && (zoomed() || e.touches.length > 1)) e.stopPropagation(); }, { passive: true });
renderGarden = function (pop) {
  if (!S.resolved || !hero.clientHeight) return garden0(pop);
  const { k, box } = fitBox();
  if (padSpots(P3() ? (k > 1.5 ? 2 : 1) : 0) | (Math.abs(k - WK) > 0.004)) { WK = k; paintBG(); }
  const low = innerWidth <= 640 && hero.clientHeight < 400; gsk.classList.toggle('low', low); /* 하늘이 낮은 폰에서는 새와 겹치지 않게 작게 */
  gsk.style.setProperty('--u', `${(low ? .5 : innerWidth <= 640 ? .74 : Math.max(.7, Math.min(1.1, hero.clientHeight / 744, hero.clientWidth / 820) * .92)).toFixed(2)}px`);
  gst.style.setProperty('--u', `${Math.max(.62, Math.min(1.15, hero.clientHeight / 744, hero.clientWidth / 820)).toFixed(2)}px`);
  extendBG(); garden0(pop); base = box.split(' ').map(Number);
  if (!view || baseKey !== box) zoomOff();
  baseKey = box; showView(); drawn = doneList().join();
};
/* 메뉴만 옮길 때는 스티커가 그대로면 보이는 범위만 맞춘다. 그림을 통째로 다시 그리면 화면 전환이 늦게 출발한다. */
let drawn = null;
function refitGarden() {
  const { k, box } = hero.clientHeight ? fitBox() : { k: 0 };
  if (!!PADG !== P3() || drawn !== doneList().join() || Math.abs(k - WK) > 0.004) { renderGarden(); return; }
  base = box.split(' ').map(Number); baseKey = box; zoomOff(); showView();
}
new ResizeObserver(() => { if (S.resolved && hero.clientHeight && baseKey !== fitBox().box) refitGarden(); }).observe(hero);

/* 오늘 카드 */
const today = () => (U.n != null ? U.n : nextDay());
function partsOf(day) {
  const u = day == null ? U : unitOf('d' + day), ids = [...new Set(u.segs.map((x) => x[4] || 0))];
  /* 읽다 만 날: 저장된 자리(pos)와 따로 체크한 절(xm)로 센다 */
  const half = (p) => {
    const pos = (S.pos || {})[u.key] || 0, x = (S.xm || {})[u.key] || [];
    let i = 0, n = 0;
    for (const g of u.segs) for (let v = g[2]; v <= g[3]; v++) { i++; if ((g[4] || 0) === p && (i <= pos || x.includes(i))) n++; }
    return n;
  };
  return ids.map((p, k) => {
    const all = u.segs.reduce((a, x) => a + ((x[4] || 0) === p ? x[3] - x[2] + 1 : 0), 0);
    const got = day == null ? V.reduce((a, x, i) => a + (x.part === p && isCk(i + 1) ? 1 : 0), 0) : dayDone(day) ? all : half(p);
    return { p, name: u.parts[k], all, got };
  });
}
const LOCK = ic('<path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3"/><rect x="4.5" y="11" width="15" height="10" rx="2.5"/><path class="kh" d="M12 14.6v2.8"/>');
/* 다음 분량이 열리는 밤 10시까지 남은 시간. 하루가 넘으면 날수를 앞에 붙이고 초는 뺀다 */
function leftTxt(until) {
  const s = Math.max(0, Math.ceil((until - NOWD()) / 1000)), d = Math.floor(s / 86400), two = (n) => String(n).padStart(2, '0');
  const hm = `${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}`;
  return d ? `${d}일 ${hm}` : `${hm}:${two(s % 60)}`;
}
let calDay = calIdx();
setInterval(() => {
  const e = $('#uleft');
  /* 켜 둔 채 밤 10시를 지나면 새로 열린 날의 잠금을 푼다 */
  if (!document.hidden && !rd.classList.contains('on') && calIdx() !== calDay) { calDay = calIdx(); renderHome(); return; }
  if (!e || document.hidden) return;
  if (NOWD() >= +e.dataset.t) { paintDay(); fitDay(); paintWeek(); } else e.textContent = leftTxt(+e.dataset.t);
}, 1000);
function isKid() { return planId(S) === 'kd'; } /* 어린이용 읽기 */
function paintDay() {
  const other = VD != null && VD !== today(), u = other ? unitOf('d' + VD) : U, ps = partsOf(other ? VD : null);
  const lock = sec.classList.contains('tlock'), got = ps.reduce((a, x) => a + x.got, 0), all = ps.reduce((a, x) => a + x.all, 0);
  const wait = !other && U.n != null ? dayLock(U.n) : null; /* 전날 밤 10시에 열리는 날 */
  const go = wait ? `${LOCK}<span id="uleft" data-t="${+wait.until}" aria-hidden="true">${leftTxt(wait.until)}</span>` : lock ? `${LOCK}<span>잠김</span>` : qLeft(u.n, got === all) ? '퀴즈 풀기' : got === all ? '다시 읽기' : other ? '미리 읽기' : got ? '이어서 읽기' : '읽기 시작';
  const ch = chapters(), kid = isKid(), pc = kid ? readPct() : (ch / 1189) * 100;
  $('#uday').innerHTML = `<div class="d1"><div class="dt"><span>${esc(u.sub)}</span><h2>${esc(u.title)}</h2></div>
      <button id="ugo" class="${wait ? 'wait' : ''}" ${wait ? `aria-label="${whenTxt(wait.until)}에 열립니다"` : ''} ${lock ? 'disabled' : ''}>${go}</button></div>
    <div class="pg"><div class="ps">${kid && u.n != null ? `<button data-kst="${u.n}" class="kst" ${lock || wait ? 'disabled' : ''}><i></i><b>이어 주는 이야기</b><em>먼저 읽기</em></button>` : ''}${ps.map((x) => `<button data-part="${x.p}" class="${x.got === x.all ? 'ok' : ''}" ${lock ? 'disabled' : ''}><i style="--p:${(x.got / x.all) * 100}"></i><b>${esc(x.name)}</b><em>${x.got === x.all ? '다 읽음' : x.got ? `${x.got}/${x.all}절` : `${x.all}절`}</em></button>`).join('')}</div>
    <button id="uring" aria-label="${kid ? `어린이용 읽기 ${pc.toFixed(1)}%` : `성경 전체 1,189장 중 ${ch}장`} 읽음, 내 기록 보기"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5"/><circle class="v" cx="18" cy="18" r="15.5" pathLength="100" stroke-dasharray="${pc.toFixed(2)} 100"/></svg><span><small>${kid ? '어린이용' : '성경 전체'}</small><b>${pc.toFixed(1)}%</b></span></button></div>
    ${lock ? `<div class="veil0"></div>` : ''}
    ${[[-1, '이전 날', '15 4 7 12 15 20'], [1, '다음 날', '9 4 17 12 9 20']].map(([k, n, d]) => `<button class="mv${k}" data-mv="${k}" aria-label="${n}" ${PLAN[(VD ?? today()) + k] ? '' : 'hidden'}>${ic(`<polyline points="${d}"/>`)}</button>`).join('')}
    ${!other && U.n == null ? '<button id="uback" data-plan-day>읽기표로 돌아가기</button>' : ''}`;
}
function paintWeek() {
  const t = today(), c = VD ?? t, w = Math.floor(c / 7), a = w * 7, last = Math.min(PLAN.length, a + 7);
  let h = '';
  for (let i = a; i < last; i++) {
    const dn = dayDone(i), hf = halfDay(i), cls = [dn ? 'dn' : i === t ? (dayLock(i) ? 'td' : 'td now') : `${dayLock(i) ? 'lk' : 'op'}${hf ? ' hf' : ''}`, i === c ? 'sel' : ''].join(' ');
    h += `<button data-day="${i}" class="${cls}" aria-label="${i + 1}일차 ${dn ? '읽음' : dayLock(i) ? '잠김' : i === calIdx() ? '오늘' : '아직 안 읽음'}${!dn && hf ? ', 본문은 읽음' : ''}">${DOW[i % 7]}<b>${dn ? '✓' : i + 1}</b></button>`;
  }
  $('#uweek').innerHTML = `<div class="wh"><b>${w + 1}주차</b><button data-wk="-1" aria-label="앞 주" ${w ? '' : 'disabled'}>‹</button><button data-wk="1" aria-label="다음 주" ${last < PLAN.length ? '' : 'disabled'}>›</button><button data-plan>전체 읽기표</button></div><p class="wkn">${calNote()}</p><div class="wd7">${h}</div>`;
}
function paintLines() {
  $('#storyMeta').textContent = '다 읽은 성경마다 이야기 책이 한 장씩 열립니다.';
  $('#sopen').textContent = `열린 장 ${doneList().length} / 66`; $('#gstory small').textContent = `${doneList().length}/66`; storyNew(); stkCover();
  /* 가족 줄은 "19일, 다 읽은 성경 15권"으로 짧게 */
  $$('#famList .fd').forEach((e) => { const m = /^(\d+)일.*?다 읽은 책 (\d+)권/.exec(e.textContent); if (m) e.textContent = `${m[1]}일, 다 읽은 성경 ${m[2]}권`; });
  const ring = $('#wallBody .wdn'); /* 성벽을 다시 그릴 때마다 그래프를 설명 오른쪽으로 옮긴다 */
  if (ring) $('#wring').replaceChildren(ring);
  $('#ameta').innerHTML = `읽은 장 <b class="chglow">${Object.values(S.cd).reduce((n, x) => n + x.length, 0)}</b>${isKid() ? '장' : ' / 1,189장'}<br>읽은 날 ${daysRead()} / ${PLAN.length}일<br>다 읽은 책 ${S.bd.length} / 66권`;
  const fr = $$('#famList .fr'), f = $('#ufam');
  f.hidden = !fr.length;
  $('#famFold span').textContent = `${fr.length}명 중 ${fr.filter((x) => x.querySelector('.ok')).length}명 오늘 읽음`;
  if (fr.length) f.innerHTML = `<div>오늘 가족 ${fr.length}명 중 ${fr.filter((x) => x.querySelector('.ok')).length}명이 읽었어요</div><span>가족의 읽기와 은혜 나눔 보기</span>`;
}
const today0 = renderToday;
renderToday = function () { const r = today0(); sec.classList.toggle('topen', sec.classList.contains('tpast') && !dayDone(VD)); paintDay(); paintWeek(); paintLines(); return r; };
/* 하루 판: 글자 크기는 날마다 같게 두고, 이름이 길어 오른쪽 그래프에 닿는 줄은 절수를 뺀다. 그래도 닿으면 줄인다 */
function fitDay() {
  const ps = $('#uday .ps');
  if (!ps || !ps.clientWidth) return;
  const edge = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; };
  const end = ps.getBoundingClientRect().right;
  ps.querySelectorAll('button').forEach((row) => {
    const b = row.querySelector('b'), em = row.querySelector('em');
    b.style.fontSize = ''; em.hidden = false;
    if (edge(em) > end) em.hidden = true;
    for (let f = parseFloat(getComputedStyle(b).fontSize); edge(b) > end && f > 10; f -= 0.5) b.style.fontSize = `${f}px`;
  });
}
/* 폰: 나의 구절은 글자 크기를 늘 같게 두고, 남는 높이에 들어가는 줄까지 보여 준다. */
function fitVerse() {
  const list = $('#myList'), mv = list.querySelector('.mv');
  if (!mv || !mv.offsetHeight || innerWidth > 640) return;
  const p = mv.querySelector('p');
  list.style.setProperty('--ml', 1);
  const room = p.offsetHeight + mv.querySelector('.row').getBoundingClientRect().top - mv.querySelector('.ref').getBoundingClientRect().bottom - 8;
  list.style.setProperty('--ml', Math.max(2, Math.floor(room / parseFloat(getComputedStyle(p).lineHeight))));
}
const fit = () => { fitDay(); fitVerse(); };
new MutationObserver(fitVerse).observe($('#myList'), { childList: true });
new MutationObserver(fitDay).observe($('#uday'), { childList: true });
new MutationObserver(fit).observe(document.body, { attributes: true, attributeFilter: ['data-tab', 'class'] });
addEventListener('resize', fit);
document.fonts?.ready.then(fit);
window.fontCss?.then(() => requestAnimationFrame(() => requestAnimationFrame(() => document.fonts?.ready.then(fit))));
new MutationObserver(paintLines).observe($('#famList'), { childList: true });
const showDay = (i) => { VD = i === today() ? null : Math.max(0, Math.min(PLAN.length - 1, i)); renderHome(); };
$('#ufam').addEventListener('click', () => turn('share'));
/* 원래는 단추가 아닌 곳에서만 밀 수 있다. 판 안의 단추 위에서 시작한 밀기도 날짜를 넘기고, 그때는 눌림으로 치지 않는다. */
let sw = null, swiped = false;
const moveDay = (k) => {
  const n = (VD ?? today()) + k;
  if (n < 0 || n >= PLAN.length) return;
  showDay(n); sec.classList.remove('slideL', 'slideR'); void sec.offsetWidth; sec.classList.add(k > 0 ? 'slideL' : 'slideR');
};
sec.addEventListener('pointerdown', (e) => { swiped = false; sw = e.target.closest('button') ? { x: e.clientX, y: e.clientY } : null; });
addEventListener('pointercancel', () => { sw = null; });
addEventListener('pointerup', (e) => {
  if (!sw) return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y, k = dx < 0 ? 1 : -1; sw = null;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
  swiped = true; setTimeout(() => { swiped = false; }, 60);
  moveDay(k);
});
sec.addEventListener('click', (e) => { if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); } }, true);
let want = null;
sec.addEventListener('click', (e) => {
  const p = e.target.closest('[data-part]');
  if (p) { want = +p.dataset.part; $('#go').click(); if (!rd.classList.contains('on')) want = null; }
  const mv = e.target.closest('[data-mv]'); if (mv) moveDay(+mv.dataset.mv);
  if (e.target.closest('#uring')) turn('mine');
  if (e.target.closest('#ugo')) { want = null; const q = e.target.closest('#ugo').textContent === '퀴즈 풀기'; if (!q || VD != null && VD !== today()) $('#go').click(); if (q) qOpen(); }
  if (e.target.closest('[data-plan-day]')) { save(); useUnit('d' + nextDay()); save(); renderHome(); }
});
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-plan]')) openPick();
  const d = e.target.closest('#uweek [data-day]'); if (d) showDay(+d.dataset.day);
  const w = e.target.closest('#uweek [data-wk]');
  if (w) { const t = today(), k = Math.floor((VD ?? t) / 7) + +w.dataset.wk; showDay(Math.floor(t / 7) === k ? t : k * 7); }
});

document.addEventListener('click', (e) => { if (e.target.closest('#lkm [data-lk=my]')) { $('#lkm').classList.remove('on'); if (rd.classList.contains('on')) closeReader(true); setTab('mine'); e.stopPropagation(); } }, true);

/* 읽기 화면 */
const rd = $('#reader');
localStorage.setItem('eden-fshint', '1');
/* 나가기는 엄지가 닿는 책장 오른쪽 아래에(목사님), 쪽수는 왼쪽 아래에 둔다 */
$('#stage').insertAdjacentHTML('beforeend', `<button id="uclose">${ic('<path d="M10 4H5v16h5M10 12h10M16 8l4 4-4 4"/>')}나가기</button>`);
$('#back').style.display = 'none';
{
  const b = $('#uclose'), nav0 = navPos;
  navPos = function () {
    nav0(); const st = $('#stage').getBoundingClientRect(), pg = pages[cur]?.el; if (!st.width || !pg) return;
    const r = $('#book').getBoundingClientRect(), v = pg.querySelector('.vs').offsetHeight + pg.querySelector('.vs').offsetTop, k = r.height / (pg.offsetHeight || 1); /* 모래시계와 같은 높이 */
    b.style.right = `${Math.max(8, st.right - r.right + 10)}px`; b.style.bottom = `${Math.max(2, st.bottom - r.bottom + ((pg.offsetHeight - v) * 0.36 + 9) * k - b.offsetHeight / 2)}px`;
  };
  addEventListener('resize', () => setTimeout(() => navPos(), 300));
  /* 책장을 넘기려고 이 자리에서 밀기 시작한 것은 나가기로 치지 않고 책장을 넘긴다 */
  let at = null, slid = false;
  b.addEventListener('pointerdown', (e) => { e.stopPropagation(); at = { x: e.clientX, y: e.clientY }; slid = false; });
  b.addEventListener('pointerup', (e) => { if (!at) return; const dx = e.clientX - at.x, dy = e.clientY - at.y; at = null; slid = Math.hypot(dx, dy) > 14; if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1)); });
  b.addEventListener('pointercancel', () => { at = null; });
  b.addEventListener('click', () => { if (slid) { slid = false; return; } if (!wallLeave()) $('#back').click(); });
}
const pen = mk(`<button class="pill" id="upen">${ic('<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>')}<span>필기</span></button>`);
$('.rbar').append($('#aa'), pen);
$('#aa').querySelector('span').textContent = '글자';
const row2 = mk('<div id="row2"><div id="uparts"></div></div>');
$('#tools').before(row2); row2.append($('#tools'));
$('.navc').append(mk('<button id="uread"></button>'), $('#pno'));
$('.navc').prepend($('#prog'));
$('#prev').insertAdjacentHTML('beforeend', '<span>이전</span>'); $('#next').insertAdjacentHTML('afterbegin', '<span>다음</span>');
$('#fontp h3').after($('#fsSamp'));
const more = mk('<details id="uset"><summary>넘김 효과와 소리</summary></details>');
[...$('#sets').children].forEach((x) => { if (!x.matches('.pclose,.hint')) more.append(x); });
$('#fontp').append(more);

const tool0 = setTool;
setTool = function (t) { tool0(t); rd.classList.toggle('wr', t !== 'hand'); pen.classList.toggle('on', t !== 'hand'); pen.querySelector('span').textContent = t === 'hand' ? '필기' : '필기 끝'; };
pen.addEventListener('click', () => { setTool(tool === 'hand' ? lastDraw : 'hand'); toast(tool === 'hand' ? '손가락으로 밀어 책장을 넘길 수 있어요' : '글자 위에 바로 써 보세요'); });
const jump0 = jump;
jump = function (i) { if (want != null) { const k = V.findIndex((x) => x.part === want); want = null; if (k >= 0) { const e = V.findIndex((x, j) => x.part === V[k].part && !isCk(j + 1)); i = pageOf((e < 0 ? k : e) + 1); } } jump0(i); };
const here = () => (pages[cur] ? pages[cur].v : []);
/* 성경 전체에서 읽은 장: 이미 마친 장 + 오늘 분량에서 방금 다 체크한 장 */
function chapters() {
  const done = new Set(Object.entries(S.cd).flatMap(([b, a]) => a.map((c) => b + '_' + c)));
  let k = 0;
  U.segs.forEach(([b, c, f, t]) => { const n = t - f + 1, a = k; k += n; if (n === clen(b, c) && V.slice(a, k).every((x, i) => isCk(a + i + 1))) done.add(b + '_' + c); });
  return done.size;
}
function paintRead() {
  if (!pages.length) return;
  const ids = [...new Set(V.map((x) => x.part))], now = curPart();
  $('#rtitle').textContent = U.title;
  const box = $('#uparts'), draw = (f) => { box.innerHTML = ids.map((p, k) => `<button data-up="${p}" class="${p === now ? 'on' : ''} ${V.every((x, i) => x.part !== p || isCk(i + 1)) ? 'ok' : ''}">${esc(f(U.parts[k]))}</button>`).join(''); };
  draw((x) => x);
  if (box.scrollWidth > box.clientWidth + 1) draw(shortRef); /* 좁은 폰에서는 약어로 */
  $('#uread').textContent = cur === pages.length - 1 && S.last === V.length ? qNeed() ? '퀴즈 풀기' : '동산으로 가기' : '여기까지 읽음';
}
/* 모래시계(남은 최소 읽기 시간)는 책장 아래 가운데, 쪽수는 그 왼쪽 끝. 책장마다 넣어 넘길 때 함께 넘어간다. */
const hg0 = hgPaint;
hgPaint = function () {
  hg0(); const h = $('#hg'), t = h.hidden ? '' : h.textContent;
  for (const i of [cur - 1, cur, cur + 1]) {
    const el = pages[i]?.el; if (!el) continue;
    const g = el.querySelector('.hgp') || el.querySelector('.pf').insertAdjacentElement('afterend', mk('<div class="hgp"><span></span></div>'));
    g.hidden = !t; if (g.firstChild.dataset.t !== t) { g.firstChild.dataset.t = t; g.firstChild.innerHTML = HG + esc(t.replace(/^\S+\s*/, '')); }
  }
};
window.edenSpk = SPK(true); /* 환영 화면의 소리 안내 */
MAN.forEach((m) => { m.forEach((x, i) => { if (typeof x === 'string' && x.includes('⏳')) m[i] = x.replace('⏳', HG); }); });
/* 패드는 메뉴가 셋이라 사용법의 메뉴 이름도 맞춘다 */
if (P3()) {
  const say = (k, ...r) => { const m = MAN.find((x) => x[0] === k); r.forEach(([from, to]) => { m[1] = m[1].replace(from, to); m[2] = m[2].replace(from, to); }); };
  const my = ['<b>내 기록</b>', '<b>기록·함께</b>'];
  say('share', ['<b>함께</b>', '<b>기록·함께</b>']); say('mybook', my); say('cards', my); say('gold', my);
  say('story', ['아래 <b>동산</b>에서 <b>이야기 책 펼치기</b>를', '<b>오늘</b> 화면의 동산 그림에서 <b>이야기 책</b>을'], ['이야기 책 펼치기를', '이야기 책을']);
  say('zoom', ['아래 <b>동산</b>에서 그림을', '<b>오늘</b> 화면의 동산 그림을']);
  say('jump', ['는 내 기록으로, <b>동산 그림</b>은 동산으로, <b>가족 줄</b>은 함께로', '와 <b>가족 줄</b>은 기록·함께로']);
}
const mbUI0 = mbSndUI;
mbSndUI = function () { mbUI0(); const b = $('#mybook .mbs'); if (b) b.innerHTML = SPK(!!MBK()); };
const go0 = go; go = function (i, q) { go0(i, q); paintRead(); };
const checks0 = paintChecks; paintChecks = function () { checks0(); paintRead(); markRead(); };
$('#uparts').addEventListener('click', (e) => { const b = e.target.closest('[data-up]'); if (b) go(pageOf(V.findIndex((x) => x.part === +b.dataset.up) + 1)); });
/* 여기까지 읽음: 펼친 쪽의 마지막 절까지(보고 있는 성경 안에서만) 체크하고, 메인으로 나가 마무리 창을 띄운다. */
const bye = mk('<div id="ubye" role="dialog" aria-modal="true" aria-label="읽기 마무리"><div></div></div>');
document.body.append(bye);
let byeHome = null; /* 마무리 창을 닫고 갈 곳 */
const byeOff = () => { if (!bye.classList.contains('on')) return; bye.classList.remove('on'); document.body.style.overflow = ''; const f = byeHome; byeHome = null; f?.(); };
const busy0 = window.edenBusy;
window.edenBusy = () => bye.classList.contains('on') || busy0();
/* 오늘 분량을 마친 뒤: 읽기 화면을 닫고 성벽 장면, 마침 글, 스티커로 이어진다. 퀴즈를 메인에서 풀었으면(읽기 화면이 닫혀 있으면) 성벽을 볼 것이 없어도 마침 글을 띄운다 */
function dayEnd() {
  const inR = rd.classList.contains('on');
  finishUnit(); if (inR && !wallReady()) return;
  const got = [S.fresh, S.pfx], gift = !!(got[0]?.length || got[1]), say = $('#doneTxt').innerHTML, more = $('#nextCh').style.display !== 'none' && $('#nextCh').textContent;
  if (got[0]?.length) S.rb = got[0].at(-1); /* 방금 마친 책이 있으면 그 자리에 돌이 박힌다 */
  S.fresh = false; S.pfx = null; closeReader(true); [S.fresh, S.pfx] = got; saveNow();
  const home = () => { if (gift) closeReader(); else setTab('today'); };
  const end = () => { bye.firstChild.innerHTML = `<h2>오늘 분량을 마쳤습니다</h2><p class="ok">${say}</p><button data-main>${gift ? '동산으로 가기' : '메인 화면 보기'}</button>${more && !gift ? `<button data-more>${more}</button>` : ''}`; byeHome = home; bye.classList.add('on'); document.body.style.overflow = 'hidden'; };
  if (wallReady()) wallWin(end, () => { if (gift) setTimeout(closeReader, 0); }); else end();
}
$('#uread').addEventListener('click', () => {
  if (cur === pages.length - 1 && S.last === V.length) { $('#book [data-home]').click(); return; }
  let n = here().at(-1), wait = 0;
  const part = V[n - 1].part, first = V.findIndex((x) => x.part === part) + 1, add = [];
  for (let i = first; i <= n; i++) if (!isCk(i)) add.push(i);
  /* 최소 읽기 시간이 남았으면 그 성경의 마지막 한 절만 남기고 저장한다 */
  if (add.length && V.every((x, i) => x.part !== part || i < n || isCk(i + 1))) {
    wait = rtLeft(part);
    if (wait) { n = add.pop() - 1 || 1; }
  }
  const at = V[n - 1];
  if (add.length) {
    XK().push(...add); ckNorm(); save(); paintChecks();
    if (S.last === V.length) { /* 오늘 분량을 다 마치면 성벽 장면 뒤에 마침 글과 스티커로 이어진다 */
      if (qNeed()) qOpen(); else dayEnd();
      return;
    }
  }
  const got = ckN(), all = V.length, where = `${NB[at.b]} ${at.c}${unit(at.b)} ${at.v}절`, was = RET;
  if (was) toast(`${where}까지 읽음으로 저장했습니다`);
  const play = wallReady();
  closeReader(true); if (!play) setTab('today'); saveNow();
  if (was && play) wallWin();
  if (was) return; /* 지난 날을 다시 읽던 중이면 메인으로만 돌아간다 */
  bye.firstChild.innerHTML = `<h2>오늘은 여기까지</h2><p class="at">${esc(where)}까지 읽었습니다</p>
    <div class="ubar"><i style="width:${(got / all) * 100}%"></i></div><p>오늘 분량 ${all}절 중 ${got}절</p>
    ${wait ? `<p>마지막 한 절이 남았습니다.<br>모래시계 남은 시간 ${fmtS(wait)}</p>` : ''}<p class="ok">읽은 곳을 저장했습니다.<br>이제 앱을 닫으셔도 됩니다.</p>
    <button data-main>메인 화면 보기</button><button data-more>이어서 더 읽기</button>`;
  const show = () => { byeHome = () => setTab('today'); bye.classList.add('on'); document.body.style.overflow = 'hidden'; };
  if (play) wallWin(show, () => toast('읽은 곳을 저장했습니다')); else show();
});
bye.addEventListener('click', (e) => { if (e.target.closest('[data-main]')) byeOff(); if (e.target.closest('[data-more]')) { byeOff(); want = null; $('#go').click(); } });
/* 앱을 내렸다가 다시 열면 메인 화면부터 보인다 */
let hid = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) hid = bye.classList.contains('on'); else if (hid) { hid = false; byeOff(); } });

/* 절을 체크한 뒤 어느 단추로 읽기 화면을 나가도(나가기, 마침 창과 본문 끝의 동산으로 가기) 성벽 장면을 먼저 보여 준다. 새로 붙을 스티커나 조각이 있으면 장면 뒤에 동산으로 이어진다 */
function wallLeave() {
  if (!wallReady()) return false;
  const got = [S.fresh, S.pfx], gift = !!(got[0]?.length || got[1]), next = () => { if (gift) closeReader(); };
  if (got[0]?.length) S.rb = got[0].at(-1);
  S.fresh = false; S.pfx = null; closeReader(true); [S.fresh, S.pfx] = got; saveNow();
  wallWin(next, () => { if (gift) setTimeout(closeReader, 0); else toast('읽은 곳을 저장했습니다'); });
  return true;
}

/* 한 권을 마쳐 스티커가 날아갈 때는 동산 화면에서 보여 준다 */
$('#toGarden').textContent = '동산으로 가기';
const reward = () => { if ((Array.isArray(S.fresh) && S.fresh.length) || Array.isArray(S.pfx)) setTab('garden'); else if (tab !== 'today') setTab('today'); };
new MutationObserver(() => { const on = rd.classList.contains('on'); if (!on && rd.dataset.was) { rd.dataset.was = ''; if (tab === 'today') renderGarden(); } if (on) rd.dataset.was = 1; }).observe(rd, { attributes: true, attributeFilter: ['class'] });
/* now가 true이면 성벽을 거치지 않고 바로 닫는다 */
const close0 = closeReader; closeReader = function (now) { if (now !== true && rd.classList.contains('on') && wallLeave()) return; reward(); close0(); };
for (const q of ['#back', '#toGarden']) $(q).addEventListener('click', (e) => { if (wallLeave()) e.stopImmediatePropagation(); else reward(); }, true);
/* 말씀 성벽(입체): 그림은 wall3/wall.js가 그리고, 여기서는 언제 어떤 장면을 보일지 정한다.
   평소에는 들 끝의 적군, 읽은 뒤에는 돌이 날아오는 장면, 3일과 7일을 쉬면 앱을 열 때 성벽부터 보인다.
   S.rday 마지막으로 읽은 날, S.rts 그 시각(가족 화면의 '오늘 읽음'), S.wnew 아직 성벽에서 보지 않은 새 읽음(1 읽는 중, 2 하루 분량을 다 읽음), S.rb 마지막에 읽은 책.
   돌이 날아오는 장면은 하루에 두 번까지: 처음 읽고 나갈 때(S.wday 본 날)와 그날 분량을 다 읽었을 때(S.wfin 본 날). 한 번에 다 읽으면 한 번만 보인다.
   ?demo=wall3, ?demo=wall7 로 쉰 날의 장면을, ?demo=letter 로 완독 장면을 기록 없이 볼 수 있다. */
const W3V = 4; /* wall3/ 안의 파일을 고치면 하나 올린다 */
const has3 = (() => { try { const g = document.createElement('canvas').getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch (e) { return false; } })();
const w3 = mk(`<div id="w3"><canvas class="w3-c" role="img" aria-label="성 밖에서 바라본 말씀 성벽과 동산"></canvas><p class="w3-wait">성벽을 불러오는 중입니다</p>
<div class="w3-say"><div></div></div><div class="w3-msg" role="status"><p>오늘 읽은 성경이<br>성벽 재건의 속도를 높였습니다</p></div><p class="w3-tip">책 이름을 누르면 그림책이 열립니다</p>
<button type="button" class="w3-snd" hidden>나팔소리 끄기</button><div class="w3-sec" hidden><b></b><small></small><button type="button" aria-label="닫기">×</button><p></p><em>다 읽으면 그림책이 열립니다</em></div></div>`);
$('#wall').append(w3); $('#wall').classList.toggle('has3', has3);
let w3p = null, wTask = null, wEnd = null, wBye = null;
const wallUrl = () => `wall3/wall.js?v=${W3V}`;
function wallLoad() {
  if (!w3p) w3p = new Promise((ok, no) => {
    window.edenWallCfg = { root: w3, base: new URL('wall3/', location.href).href, v: W3V, vol: () => (S.sound ? VOL() : 0), hold: () => edenCover(), tap: () => { try { localStorage.setItem('eden-w3tip', 1); } catch (e) {} w3.querySelector('.w3-tip').hidden = true; },
      order: () => S.bd, note: (i) => `읽은 장 ${(S.cd[i] || []).length}${isKid() ? '' : ` / ${CN[i]}`}`,
      frac: (i) => (S.bd.includes(i) ? 1 : isKid() ? Math.min(0.99, bookPart(i) + (S.rb === i ? 0.02 : 0)) : Math.min(0.99, ((S.cd[i] || []).length + (S.rb === i ? 0.1 : 0)) / CN[i])) };
    const s = document.createElement('script'), bad = () => { clearTimeout(t); s.remove(); w3p = null; no(new Error('wall3')); }, t = setTimeout(bad, 20000);
    s.src = wallUrl(); s.onerror = bad; s.onload = () => { if (!window.edenWall) { $('#wall').classList.remove('has3'); return bad(); } clearTimeout(t); w3.classList.add('ok'); ok(window.edenWall); };
    document.head.append(s);
  });
  return w3p;
}
try { w3.querySelector('.w3-tip').hidden = !!localStorage.getItem('eden-w3tip'); } catch (e) {}
/* 그림책이나 편지가 성벽을 덮고 있으면 그리기를 쉰다 */
const edenCover = () => !!document.querySelector('#ibk.on,#let.on:not(.off),#reader.on,#fam.on');
const wDay = (t) => { const [y, m, d] = t.split('-').map(Number); return Date.UTC(y, m - 1, d) / SD; };
const wDemo = +(/[?&]demo=wall(\d+)/.exec(location.search) || [])[1] || 0;
/* 마지막으로 읽은 뒤 지난 날. 이 기능이 생기기 전의 기록은 마친 날(S.dt)로 짐작하고, 짐작하기 어려우면 하루로 본다 */
function restDays() {
  if (wDemo) return wDemo;
  const today = ymd(NOWD());
  if (!S.rday) { const k = Object.keys(S.dt || {}).sort().at(-1), part = (S.pos?.[S.unit] || 0) > 0 || S.xm?.[S.unit]?.length; S.rday = k && !part ? (k < today ? k : today) : S.dd.length || part ? ymd(new Date(NOWD().getTime() - SD)) : S.resolvedAt || today; saveNow(); }
  return Math.max(0, wDay(today) - wDay(S.rday));
}
/* 읽기 화면에서 체크한 절이 늘면 오늘 읽은 것으로 적는다. 다른 분량을 펼치거나 다른 기기의 기록이 합쳐진 것은 세지 않는다 */
let rSeen = null;
function markRead() {
  if (!rd.classList.contains('on') || !U) { rSeen = null; return; }
  const n = S.last + (S.xm?.[U.key]?.length || 0), was = rSeen; rSeen = { k: U.key, n };
  if (was && was.k === U.key && n > was.n) { S.rday = ymd(NOWD()); S.rts = NOWD().getTime(); if (!wNew()) S.wnew = S.wday === S.rday ? 0 : 1; S.rb = V[Math.max(0, Math.max(S.last, ...(S.xm?.[U.key] || [0])) - 1)].b; save(); }
}
new MutationObserver(() => { rSeen = null; if (rd.classList.contains('on')) { markRead(); if (has3 && !w3p) setTimeout(wallFetch, 1500); } }).observe(rd, { attributes: true, attributeFilter: ['class'] });
const wDone = () => S.bd.length >= 66 || (S.ltr && S.dd.length >= PLAN.length);
const wMode = () => { const d = restDays(); return wDemo ? (d > 6 ? 'siege' : 'near') : wDone() ? 'done' : d > 6 ? 'siege' : d > 2 ? 'near' : d === 0 && S.rday === ymd(NOWD()) && S.rb != null ? 'calm' : 'base'; };
const wNew = () => !!S.wnew && (S.wnew === 2 ? S.wfin : S.wday) !== ymd(NOWD()); /* 오늘 이미 본 장면은 다시 나오지 않는다. 그 사이에 읽은 것은 장면 없이 쌓인다 */
const wFin0 = finishUnit; finishUnit = function () {
  const n = U.n, first = n != null && !dayDone(n), r = wFin0();
  if (first && dayDone(n) && S.wfin !== ymd(NOWD())) { S.wnew = 2; save(); }
  return r;
};
const wallReady = () => has3 && wNew() && $('#wall').classList.contains('has3');
/* 돌이 날아오는 장면으로. end는 장면이 끝난 뒤, left는 다 보지 않고 다른 메뉴로 갔을 때 */
function wallWin(end, left) { wEnd = end || null; wBye = left || null; wTask = 'win'; if (tab === 'wall') wallShow(); else setTab('wall'); }
function wallFinale() { wTask = 'finale'; if (tab === 'wall') wallShow(); else setTab('wall'); }
function wallEnd() { const f = wEnd; wEnd = wBye = null; f?.(); }
function wallShow() {
  if (!has3) return;
  /* 저절로 나오는 장면(읽은 뒤, 완독, 사흘 넘게 쉰 뒤)은 늘 입체로. 그 밖에는 마지막에 고른 성벽 */
  if (wTask || (wNew() && !wDemo) || /near|siege/.test(wMode())) flatPut(false); else if (wFlat) { flatPut(true); return; }
  wallLoad().then((W) => {
    if (tab !== 'wall') return;
    const task = wTask || (wNew() && !wDemo && 'win'); wTask = null;
    if (task === 'finale') { S.wnew = 0; saveNow(); W.finale(); }
    else if (task) { if (S.wnew === 2) S.wfin = ymd(NOWD()); S.wnew = 0; S.wday = ymd(NOWD()); saveNow(); W.win(S.rb ?? 0, wallEnd); }
    else if (!W.busy) W.scene(wMode());
  }).catch(() => { wTask = null; if (tab === 'wall') { $('#wall').classList.remove('has3'); wallEnd(); } });
}
function wallTab(on, was) {
  if (on) { if (!(was && window.edenWall?.busy)) { if (!w3p) $('#wall').classList.toggle('has3', has3); wallShow(); } return; }
  window.edenWall?.off(); wTask = null; if (was && wBye) { const f = wBye; wEnd = wBye = null; f(); }
}
/* 입체 성벽과 처음의 평면 성벽: 성벽을 위나 아래로 밀거나 제목 옆 단추로 바꾼다. 고른 쪽은 이 기기에 남는다 */
let wFlat = false; try { wFlat = localStorage.getItem('eden-wflat') === '1'; } catch (e) {}
const wBox = $('#wall'), wSeg = mk('<span id="wseg" role="group" aria-label="성벽 모양"><button type="button" data-fl="0">입체</button><button type="button" data-fl="1">평면</button></span>');
$('#wall h3').append(wSeg);
const isFlat = () => wBox.classList.contains('wflat');
function flatPut(f) { wBox.classList.toggle('wflat', f); wSeg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.fl === '1') === f)); if (f) window.edenWall?.off(); }
flatPut(wFlat);
/* up: 1이면 위로 밀어 다음 것이 아래에서 올라온다 */
function flatGo(f, up = f ? 1 : -1) {
  if (f === isFlat() || !wBox.classList.contains('has3') || window.edenWall?.busy) return false;
  wFlat = f; try { localStorage.setItem('eden-wflat', f ? 1 : 0); } catch (e) {}
  flatPut(f); if (!f) wallLoad().then((W) => { if (tab === 'wall' && !isFlat() && !W.busy) W.scene(wMode()); }).catch(() => { wBox.classList.remove('has3'); });
  const el = f ? $('#wallBody') : w3;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) el.animate([{ transform: `translateY(${up * 45}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
  return true;
}
wSeg.addEventListener('click', (e) => { const b = e.target.closest('[data-fl]'); if (b) flatGo(b.dataset.fl === '1'); });
{
  let at = null; const view = () => (isFlat() ? $('#wallBody') : w3);
  const back = (y) => { const v = view(); v.style.transform = ''; if (y) v.animate([{ transform: `translateY(${y}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); };
  /* 화면이 짧아 아래로 굴러가는 때(눕힌 폰)는 밀기가 굴리기라서 단추로만 바꾼다. 패드는 조금 넘치더라도 늘 밀기로 바꾼다 */
  const free = () => wBox.classList.contains('has3') && (P3() || document.documentElement.scrollHeight - innerHeight < 3);
  const fitTouch = () => wBox.classList.toggle('wsw', free());
  addEventListener('resize', () => setTimeout(fitTouch, 200)); new MutationObserver(() => setTimeout(fitTouch, 60)).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  wBox.addEventListener('touchstart', (e) => { if (wBox.classList.contains('wsw') && e.target.closest('#w3,#wallBody')) e.stopPropagation(); }, { passive: true }); /* 당겨서 새로 고침 대신 성벽 바꾸기 */
  wBox.addEventListener('pointerdown', (e) => { at = e.isPrimary && !cube && wBox.classList.contains('wsw') && e.target.closest('#w3,#wallBody') && !e.target.closest('.w3-sec,.w3-snd') && !window.edenWall?.busy ? { x: e.clientX, y: e.clientY, id: e.pointerId, d: 0 } : null; });
  addEventListener('pointermove', (e) => { if (!at || e.pointerId !== at.id) return; const dx = e.clientX - at.x, dy = e.clientY - at.y; at.d = Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.5 ? dy * 0.35 : 0; view().style.transform = at.d ? `translateY(${at.d}px)` : ''; });
  addEventListener('pointercancel', () => { if (at) back(at.d); at = null; });
  addEventListener('pointerup', (e) => {
    if (!at || e.pointerId !== at.id) return;
    const dx = e.clientX - at.x, dy = e.clientY - at.y, d = at.d; at = null;
    if (d) { tabSwiped = true; setTimeout(() => { tabSwiped = false; }, 60); }
    if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.5) { view().style.transform = ''; if (flatGo(!isFlat(), dy < 0 ? 1 : -1)) return; }
    back(d);
  });
}
/* 다른 기기의 기록이 합쳐지면 성벽도 다시 맞춘다 */
const wall0 = renderWall; renderWall = function () { wall0(); const W = window.edenWall; if (tab !== 'wall' || !W || W.busy || !W.mode) return; if (W.mode !== 'done' && W.mode !== wMode()) W.scene(wMode()); else W.refresh(); };
/* 사흘 넘게 쉬었다가 앱을 열면 성벽부터. 다른 창이 떠 있으면 닫힐 때까지 기다린다 */
let wAsk = 0;
function wallAsk() {
  clearInterval(wAsk);
  wAsk = setInterval(() => {
    if (!S.resolved || document.hidden || cube || edenBusy() || document.querySelector('.modal.on,#tipw.on,#mybook.on')) { if (rd.classList.contains('on')) clearInterval(wAsk); return; }
    clearInterval(wAsk);
    if (has3 && tab !== 'wall' && (wDemo || (!wDone() && restDays() > 2))) setTab('wall');
  }, 150);
}
let wHid = 0; wallAsk();
/* 성벽을 빨리 띄우기: 앱을 열면 파일을 먼저 받아 두고, 손을 쉬는 틈에 장면까지 갖추어 둔다. 바로 성벽부터 열 사람은 기다리지 않고 시작한다 */
let wGot = 0, wTouch = 0;
function wallFetch() { if (wGot || w3p) return; wGot = 1; for (const u of [wallUrl(), `wall3/atlas.webp?v=${W3V}`]) fetch(u).catch(() => { wGot = 0; }); }
for (const e of ['pointerdown', 'pointermove', 'keydown', 'scroll']) addEventListener(e, () => { wTouch = Date.now(); }, { passive: true, capture: true });
function wallWarm() {
  if (!has3 || window.edenWall || w3p || navigator.connection?.saveData) return;
  if (document.hidden || cube || !S.resolved || edenBusy() || Date.now() - wTouch < 1200 || document.querySelector('.modal.on,#tipw.on,#mybook.on,#ibk.on') || rd.classList.contains('on')) { setTimeout(wallWarm, 1500); return; }
  const go = () => wallLoad().then((W) => { if (!W.mode) return W.warm(); }).catch(() => {});
  window.requestIdleCallback ? requestIdleCallback(go, { timeout: 3000 }) : setTimeout(go, 50);
}
if (has3) { if (S.resolved && (wDemo || (!wDone() && restDays() > 2))) wallLoad().catch(() => {}); else { setTimeout(wallFetch, 900); setTimeout(wallWarm, 2500); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) wHid = Date.now(); else if (wHid && Date.now() - wHid > 18e5) wallAsk(); });
{ const busyW = window.edenBusy; window.edenBusy = () => !!window.edenWall?.busy || busyW(); }

/* 이 앱을 만든 마음: 색 없는 동산이 채워지는 그림 네 장을 넘겨 본다 */
const WHY = [
  [0, '색을 잃은 동산', '<p>성경을 펼쳤다가 끝까지 읽지 못한 적이 있으신가요?</p><p>말씀의 동산은 그 마음을 돕고 싶어 시작했습니다.</p>'],
  [0, '시작이 반이듯<br>결심만 해도 색이 바뀝니다', '<p>하루에 읽을 만큼만 읽으면 됩니다. 21주면 성경 전체를 한 번 읽습니다.</p><p>놓친 날이 있어도 괜찮습니다.</p>'],
  [1, '한 권에 하나씩 자랍니다', '<p>한 권을 마칠 때마다 열매와 새와 꽃이 찾아옵니다.</p><p>말씀이 들어간 마음도 이렇게 살아난다고 믿습니다.</p>'],
  [2, '함께 가꾸는 동산', '<p>내 마음에서 가정으로, 가정에서 교회로 말씀의 기쁨이 흘러가기를 꿈꿉니다.</p><p class="q">너는 물 댄 동산 같겠고<br><small>이사야 58:11</small></p>'],
];
const why = mk(`<div class="modal" id="uwhy" role="dialog" aria-modal="true" aria-labelledby="uwt"><div class="sheet"><div class="row"><h2 id="uwt">이 앱을 만든 마음</h2><button class="x" aria-label="닫기">×</button></div><div class="wys" tabindex="0">${WHY.map(([g, t, b], k) => `<section class="${k ? '' : 'g0'}"><img data-src="why/g${g}.jpg" alt=""><h3>${t}</h3>${b}</section>`).join('')}</div><div class="wyn"><span>${WHY.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</span><button>다음</button></div></div></div>`);
document.body.append(why);
const wys = why.querySelector('.wys'), wyb = why.querySelector('.wyn button');
const wyAt = () => Math.round(wys.scrollLeft / (wys.clientWidth || 1));
const wyMark = () => { const n = wyAt(); why.querySelectorAll('.wyn i').forEach((e, k) => e.classList.toggle('on', k === n)); wyb.textContent = n === WHY.length - 1 ? '닫기' : '다음'; };
wys.addEventListener('scroll', wyMark, { passive: true });
const whyBtn = mk('<button type="button" id="uwhyb">이 앱을 만든 마음</button>');
menu.querySelector('.row').after(whyBtn);
whyBtn.addEventListener('click', () => {
  menu.classList.remove('on'); why.querySelectorAll('[data-src]').forEach((e) => { e.src = e.dataset.src; e.removeAttribute('data-src'); });
  why.classList.add('on'); wys.scrollLeft = 0; wyMark();
});
why.addEventListener('click', (e) => {
  if (e.target === why || e.target.closest('.x')) why.classList.remove('on');
  else if (e.target === wyb) { if (wyAt() === WHY.length - 1) why.classList.remove('on'); else wys.scrollTo({ left: (wyAt() + 1) * wys.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
});
why.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });

/* 완독 편지: 비둘기가 두루마리를 물고 와서, 봉인을 누르면 펼쳐진다. 글은 여기 HTML에서 고친다. ?demo=letter 로 기록 없이 볼 수 있다. */
{
const L=mk(`<div id="let"><div class="lt-bg"></div><div class="lt-ray"></div><div class="lt-big"><b>66권을 모두<br>읽으셨습니다</b><span>말씀의 동산이 완성되었습니다</span></div>
<div class="lt-scr"><div class="lt-pw"><div class="lt-pap"><div class="lt-pin"><div class="lt-txt" tabindex="0"><h2>말씀의 동산을 완성하신 분께</h2>
<p>창세기부터 요한계시록까지, 66권 1,189장을 모두 읽으셨습니다. 참 수고 많으셨습니다.</p>
<p>성경을 처음부터 끝까지 읽고 싶은 마음은 있지만, 혼자서 끝까지 가기는 쉽지 않습니다. 그 마음을 돕고 싶어 하루에 읽을 만큼씩 나누고, 그 길을 함께 걸을 동산을 하나 그렸습니다.</p>
<p>처음 만난 동산에는 색이 없었습니다. 지금은 열매와 새와 꽃이 가득합니다. 날마다 말씀 앞에 앉으신 그 마음에도 이렇게 열매가 맺혔으리라 믿습니다.</p>
<p>읽기 힘든 날도, 며칠 놓친 날도 있으셨을 것입니다. 그때마다 다시 펼치셨기에 오늘이 왔습니다.</p>
<p>이제 이 말씀의 기쁨이 가정으로, 교회로 흘러가기를 기도합니다. 그리고 첫 장을 다시 펼치시는 날, 이 동산에서 또 뵙겠습니다.</p>
<p class="lt-v">너는 물 댄 동산 같겠고<br>물이 끊어지지 아니하는 샘 같을 것이라<small>이사야 58:11</small></p>
<p class="lt-s">말씀의 동산을 만든 목사 드림<small id="ltdt"></small></p></div><div class="lt-more">아래로 밀어 이어 읽기</div></div></div></div>
<div class="lt-rod lt-r1"><i></i></div><div class="lt-rod lt-r2"><i></i></div><div class="lt-tie"></div>
<button class="lt-seal" aria-label="봉인을 눌러 편지 열기"></button></div>
<div class="lt-dove"><svg viewBox="-9.4 -14.7 20.8 18.4"></svg></div>
<div class="lt-say"><b>편지가 도착했습니다</b><span>붉은 봉인을 눌러 열어 보세요</span></div><button class="lt-cl">편지 간직하기</button></div>`);
document.body.append(L);
const q=(s)=>L.querySelector(s),scr=q('.lt-scr'),pap=q('.lt-pap'),pin=q('.lt-pin'),txt=q('.lt-txt'),r1=q('.r1,.lt-r1'),r2=q('.lt-r2'),dv=q('.lt-dove'),seal=q('.lt-seal'),say=q('.lt-say'),big=q('.lt-big'),cl=q('.lt-cl'),more=q('.lt-more'),tie=q('.lt-tie');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,zz=ms=>new Promise(r=>setTimeout(r,ms));
const go=(e,k,o)=>e.animate(k,{fill:'both',...o,duration:calm?1:o.duration}).finished;
/* 봉인: 둘레가 울퉁불퉁한 밀랍. 가운데에서 지그재그로 갈라진다 */
const wax=(()=>{let d='';for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=36+Math.sin(a*5)*2+Math.sin(a*3+1)*1.6;d+=(i?'L':'M')+(40+Math.cos(a)*r).toFixed(1)+' '+(40+Math.sin(a)*r).toFixed(1)}return d+'Z'})();
const half=(id,poly)=>`<svg viewBox="0 0 80 80" class="${id}"><defs><radialGradient id="g${id}" cx=".36" cy=".3"><stop offset="0" stop-color="#e2505c"/><stop offset=".55" stop-color="#b3202e"/><stop offset="1" stop-color="#7a0f1b"/></radialGradient><clipPath id="c${id}"><polygon points="${poly}"/></clipPath></defs><g clip-path="url(#c${id})"><path d="${wax}" fill="url(#g${id})"/><circle cx="40" cy="40" r="25" fill="#a01a28" stroke="#6d0c17" stroke-width="1.5"/><path d="M40 60V44M40 44c-11 0-14-7-13-14 8 0 12 4 13 10 1-6 5-10 13-10 1 7-2 14-13 14zM33 60h14M40 34v-9M36 28.500h8" fill="none" stroke="#f0a5a0" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
seal.innerHTML=half('lta','-9,-9 42,-9 36,20 45,38 35,56 41,89 -9,89')+half('ltb','89,-9 42,-9 36,20 45,38 35,56 41,89 89,89');
/* 소리: 모두 그 자리에서 만들어 낸다(파일 없음) */
let ac=null,vol=0;
const on=()=>{vol=Math.min(.8,VOL()*1.7);ac=S.sound?edenAC():null;return ac};
const tone=(f,t,len,v,type='sine')=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),T=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v*vol,T+.012);g.gain.exponentialRampToValueAtTime(.0001,T+len);o.connect(g).connect(ac.destination);o.start(T);o.stop(T+len+.05)};
const harp=(ns,gap,t=0,v=.16)=>ns.forEach((f,i)=>{tone(f,t+i*gap,2.2,v,'triangle');tone(f*2,t+i*gap,1.1,v*.25)});
let nb=null;const noise=(t,len,f0,f1,q,shape)=>{if(!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),T=ac.currentTime+t;s.buffer=nb;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,T);b.frequency.linearRampToValueAtTime(f1,T+len);g.gain.setValueCurveAtTime(Float32Array.from(shape,x=>x*vol),T,len);s.connect(b).connect(g).connect(ac.destination);s.start(T,Math.random()*.5);s.stop(T+len+.02)};
const SND={done:()=>harp([392,493.9,587.3,784,987.8,1174.7],.13),wing:n=>{for(let i=0;i<n;i++)noise(i*.34,.24,420,900,.8,[0,.34*(1-i/n*.3),.1,0])},land:()=>{noise(0,.16,180,90,1,[0,.8,.2,0]);tone(98,0,.3,.3)},
crack:()=>{noise(0,.07,2600,1200,1.2,[0,1,.3,0]);noise(.07,.1,1500,700,1,[0,.6,.1,0]);tone(150,0,.14,.35)},
/* 종이: 바스락거림이 고르지 않게 */paper:len=>{const n=Math.round(len*26),a=Array.from({length:n},(_,i)=>(.1+Math.random()*.24)*Math.sin(Math.PI*Math.min(1,(i+1)/n*1.05))**.5||0);a[0]=a[n-1]=0;noise(0,len,2300,3400,.6,a);noise(0,len,700,520,.7,a.map(x=>x*.7))},
song:()=>{harp([261.6,329.6,392,523.3],.32,0,.11);harp([220,261.6,329.6,440],.32,1.6,.11);harp([174.6,220,261.6,349.2],.32,3.2,.11);harp([196,246.9,293.7,392,523.3],.32,4.8,.11)}};
for(let i=0;i<14;i++){const p=document.createElement('i');p.className='lt-pt';p.style.cssText=`left:${(i*7.3+3)%100}%;--x:${(i%5-2)*34}px;animation-duration:${8+i%6*1.7}s;animation-delay:${-i*1.9}s;scale:${.7+i%4*.2};background:${['#ffd3dc','#ffe9b0','#d8f0c4'][i%3]}`;if(!calm)q('.lt-bg').after(p)}
let demo=false,first=false,H=0,mid=0,busy=false,opened=false;const R=46;
/* 편지 길이는 화면에 맞추고, 넘치는 글은 종이 안에서 굴려 읽는다 */
function size(){const top=scr.offsetTop,h=innerHeight-top-(cl.offsetHeight+26+Math.max(0,parseFloat(getComputedStyle(cl).bottom)-14));H=Math.min(h,txt.scrollHeight+R+4,1000);if(H<h)H=Math.min(h,Math.max(H,320));scr.style.setProperty('--H',H+'px');mid=innerHeight*.46-R/2-top}
const roll=o=>`translateY(${o}px)`,moreOn=()=>more.classList.toggle('on',opened&&txt.scrollTop+txt.clientHeight<txt.scrollHeight-40);
const show=()=>{const b=txt.getBoundingClientRect().bottom;[...txt.children].forEach(e=>{if(e.getBoundingClientRect().top<b-30)e.classList.add('lt-in')})};
txt.addEventListener('scroll',()=>{moreOn();show()},{passive:true});
function reset(){L.className='on';L.getAnimations({subtree:true}).forEach(a=>{if(!(a instanceof CSSAnimation||a instanceof CSSTransition))a.cancel()});[scr,dv].forEach(e=>e.style.visibility='hidden');[big,say,cl,more].forEach(e=>e.classList.remove('on'));[...txt.children].forEach(e=>e.classList.remove('lt-in'));txt.scrollTop=0;seal.disabled=true;seal.style.pointerEvents='';opened=false}
async function ltPlay(again,test){if(L.classList.contains('on'))return;demo=!!test;first=!again;if(isKid()){txt.querySelector('p').textContent='창세기부터 요한계시록까지, 66권의 이야기를 모두 만나셨습니다. 참 수고 많으셨습니다.';big.querySelector('b').innerHTML='66권 이야기를<br>모두 만났습니다'}if(first&&has3)wallLoad().catch(()=>{});{const n=S.ltr?new Date(S.ltr+'T00:00'):new Date();q('#ltdt').textContent=`${n.getFullYear()}년 ${n.getMonth()+1}월 ${n.getDate()}일`}
q('.lt-dove svg').innerHTML=ART['비둘기']();L.style.setProperty('--ltbg','url(why/letter.jpg)');document.body.style.overflow='hidden';reset();size();on();
if(again)L.classList.add('lt-night');else{await zz(500);big.classList.add('on');SND.done();await zz(2900);big.classList.remove('on');L.classList.add('lt-night');await zz(900)}

/* 비둘기가 두루마리를 물고 온다 */
const W=innerWidth,Y=innerHeight;scr.style.visibility=dv.style.visibility='visible';dv.classList.add('lt-flap');SND.wing(9);go(r2,[{transform:roll(-(H-R))},{transform:roll(-(H-R))}],{duration:1});go(pap,[{transform:roll(-(H-R-12))},{transform:roll(-(H-R-12))}],{duration:1});go(pin,[{transform:roll(H-R-12)},{transform:roll(H-R-12)}],{duration:1});
const path=[[W*.62,-Y*.5,.5,14],[W*.22,-Y*.12,.66,-6],[-W*.12,-Y*.2,.8,8],[0,-34,1,0]],off=[0,.4,.72,1];
await Promise.all([go(dv,path.map(([x,y,s,r],i)=>({offset:off[i],transform:`translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`,easing:'ease-in-out'})),{duration:3000}),
go(scr,path.map(([x,y,s,r],i)=>({offset:off[i],transform:`translate(${x*(1-.05*s)}px,${mid+y+ (i<3?18*s:0)}px) scale(${s*(i<3?.62:.7)}) rotate(${-r*.8}deg)`,transformOrigin:`50% ${R/2}px`,easing:'ease-in-out'})),{duration:3000})]);
SND.wing(6);go(dv,[{transform:'translate(0,-34px)'},{transform:`translate(${-W*.2}px,${-Y*.2}px) scale(.85) rotate(-8deg)`,offset:.45},{transform:`translate(${-W*.75}px,${-Y*.55}px) scale(.5) rotate(-14deg)`}],{duration:2000,easing:'ease-in'}).then(()=>{dv.style.visibility='hidden';dv.classList.remove('lt-flap')});
setTimeout(SND.land,330);await go(scr,[{transform:roll(mid-34)+' scale(.7)',transformOrigin:`50% ${R/2}px`},{transform:roll(mid+12)+' scale(1.03)',offset:.55,transformOrigin:`50% ${R/2}px`},{transform:roll(mid-5)+' scale(1)',offset:.8,transformOrigin:`50% ${R/2}px`},{transform:roll(mid)+' scale(1)',transformOrigin:`50% ${R/2}px`}],{duration:700,easing:'ease-in-out'});
say.classList.add('on');scr.classList.add('lt-wait');seal.disabled=false;seal.focus({preventScroll:true})}
async function open(){if(opened||busy)return;busy=true;if(!demo&&!S.ltr){S.ltr=ymd(new Date());save();ltBtn()}on();seal.disabled=true;scr.classList.remove('lt-wait');say.classList.remove('on');SND.crack();const [a,b]=seal.children;
await go(seal,[{transform:'scale(1)'},{transform:'scale(.9)'},{transform:'scale(1.05)'}],{duration:180});
go(a,[{transform:'none',opacity:1},{transform:'translate(-16px,-8px) rotate(-14deg)',opacity:1,offset:.3},{transform:'translate(-70px,210px) rotate(-120deg)',opacity:0}],{duration:1000,easing:'ease-in'});go(b,[{transform:'none',opacity:1},{transform:'translate(16px,-8px) rotate(12deg)',opacity:1,offset:.3},{transform:'translate(74px,230px) rotate(130deg)',opacity:0}],{duration:1050,easing:'ease-in'});
await go(tie,[{transform:'none',opacity:1},{transform:'translateY(26px) scaleY(.5) rotate(18deg)',opacity:0}],{duration:520,easing:'ease-in'});
await unroll(true);opened=true;SND.song();show();moreOn();cl.classList.add('on');busy=false;txt.focus({preventScroll:true})}
/* 펼치기와 말기: 종이가 드러나는 만큼 아래 막대가 내려가고, 말린 두께는 줄어든다 */
function unroll(out){const D=out?3000:1900,E='cubic-bezier(.45,.05,.3,1)',o={duration:D,easing:E,direction:out?'normal':'reverse'};if(ac)SND.paper(D/1000*.9);if(out)[...txt.children].forEach((e,i)=>setTimeout(()=>e.getBoundingClientRect().top<innerHeight-60&&e.classList.add('lt-in'),calm?0:700+i*330));
return Promise.all([go(scr,[{transform:roll(mid)},{transform:roll(0)}],o),go(pap,[{transform:roll(-(H-R-12))},{transform:roll(0)}],o),go(pin,[{transform:roll(H-R-12)},{transform:roll(0)}],o),go(r2,[{transform:roll(-(H-R))+' scaleY(1)'},{transform:roll(0)+' scaleY(.72)'}],o),go(r1,[{transform:'scaleY(1)'},{transform:'scaleY(.72)'}],o),...[...L.querySelectorAll('.lt-rod i')].map(e=>go(e,[{backgroundPositionY:'0px'},{backgroundPositionY:'270px'}],o))])}
seal.addEventListener('click',open);
cl.addEventListener('click',async()=>{if(busy)return;busy=true;opened=false;cl.classList.remove('on');more.classList.remove('on');on();await unroll(false);harp([523.3,659.3,784],.12);await go(scr,[{transform:roll(mid),opacity:1},{transform:roll(mid-30)+' scale(.5)',opacity:0}],{duration:600,easing:'ease-in'});if(first&&has3){wallFinale();await go(L,[{opacity:1},{opacity:0}],{duration:1300,easing:'ease-in-out'});L.getAnimations().forEach(a=>a.cancel())}busy=false;ltOff();if(!demo)toast('편지는 내 기록에서 다시 펼쳐 볼 수 있습니다')});
addEventListener('resize',()=>{if(!opened)return;L.getAnimations({subtree:true}).forEach(a=>{if([scr,pap,pin].includes(a.effect.target)||a.effect.target===r2)a.cancel()});size();moreOn();requestAnimationFrame(()=>{show()})});
const ltOff=()=>{L.className='';document.body.style.overflow=''};
L.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
/* 내 기록에서 다시 펼치기 */
const ltb=mk('<button type="button" id="ultb" hidden>완독 편지 펼치기</button>');$('#umine .uh').append(ltb);
const ltBtn=()=>{ltb.hidden=!S.ltr};ltb.addEventListener('click',()=>ltPlay(true));
/* 147일을 모두 읽었거나 66권을 다 채웠을 때, 스티커 축하와 이야기 책이 끝나고 조용해지면 한 번 온다.
   봉인을 열어야 받은 것으로 남으므로, 그 전에 앱을 닫으면 다음에 다시 온다. */
const busy2=window.edenBusy;window.edenBusy=()=>L.classList.contains('on')||busy2();
let still=0;setInterval(()=>{ltBtn();if(!$('#reader').classList.contains('on'))$('#done').classList.remove('on'); /* 읽기 화면과 함께 닫힌 마침 창이 켜진 것으로 남아 있으면 정리한다 */
if(S.ltr||!S.resolved||(S.dd.length<PLAN.length&&S.bd.length<66)||document.hidden||cube||edenBusy()||S.fresh?.length||document.querySelector('.modal.on,#mybook.on,#ubye.on,#tipw.on')){still=0;return}
if(++still>3){still=0;ltPlay()}},700);
if(/[?&]demo=letter/.test(location.search)){let n=0;const t=setInterval(()=>{if(++n>120)clearInterval(t);else if(S.resolved&&!edenBusy()&&!document.querySelector('.modal.on')){clearInterval(t);ltPlay(false,true)}},700)}
}

/* 읽기표 고르기: 처음 시작하는 분은 결심과 시작 안내 뒤에, 읽던 분은 앱을 열었을 때 한 번 묻는다. 뒤에는 더보기에서 바꾼다.
   막대는 5주차부터의 요일별 평균 시간(분). 기록을 옮기는 계산은 index.html의 movePlan */
const PINFO = {
  wk: ['평일은 가볍게, 토·일에 넉넉히 읽습니다.', '평일 14분 · 주말 33분', [13, 13, 14, 14, 14, 33, 33]],
  mt: ['월·화에 많이 읽고, 주말은 가볍게 보냅니다.', '월화 33분 · 다른 날 14분', [33, 33, 14, 14, 14, 13, 13]],
  eq: ['요일과 상관없이 날마다 비슷하게 읽습니다.', '날마다 19분쯤', [17, 17, 21, 21, 21, 18, 18]],
  kd: ['하루 한두 장을 읽고, 건너뛴 장은 짧은 이야기로 만납니다.', '날마다 17분쯤, 소리 내어', [17, 17, 16, 17, 19, 16, 17]],
  book: ['주중에는 짧은 책, 주말에는 긴 책을 읽습니다.', '평일 11분 · 주말 37분', [10, 10, 11, 11, 11, 37, 37]],
};
const uplan = mk('<div class="modal" id="uplan" role="dialog" aria-modal="true" aria-labelledby="upt"><div class="sheet"></div></div>');
document.body.append(uplan);
{ const busyP = window.edenBusy; window.edenBusy = () => uplan.classList.contains('on') || busyP(); }
let pMode = 'menu', pSel = 'wk';
const begun = () => S.dd.length > 0 || S.last > 0 || Object.keys(S.cd).length > 0 || Object.values(S.pos).some((v) => v > 0) || Object.values(S.xm || {}).some((a) => a.length > 0);
/* 아직 고르지 않은 분에게만. 시작 안내가 생기기 전부터 읽던 분은 S.guided가 없으므로 읽은 기록으로 가린다. "나중에 고를게요"를 누르면 사흘 뒤에 다시 묻는다 */
function planAsk() {
  if (S.plan || !S.resolved || (!S.guided && !begun()) || S.bd.length >= 66 || S.dd.length >= PLAN.length || /[?&]demo=/.test(location.search)) return false;
  return !S.plLater || wDay(ymd(NOWD())) - wDay(S.plLater) >= 3;
}
const pBars = (id) => `<span class="pb" aria-hidden="true">${PINFO[id][2].map((v) => `<i style="height:${(v / 37) * 100}%"></i>`).join('')}</span>`;
/* ×: 고르는 창과 확인 창에서는 바꾸지 않고 닫고, 고른 뒤의 안내에서는 확인과 같다. 처음 시작하는 분은 하나를 골라야 하므로 없다 */
const pHead = (t) => `<div class="row"><h2 id="upt">${t}</h2><button type="button" class="x" data-px aria-label="닫기">×</button></div>`;
function planList() {
  const cur = planId(S), fresh = pMode === 'new', ids = ['wk', 'mt', 'eq'].filter((id) => fresh || id !== cur);
  if (!fresh) { ids.unshift(cur); if (cur !== 'book' && S.plb) ids.push('book'); }
  if (!ids.includes('kd')) ids.push('kd'); /* 어린이용은 늘 맨 아래 */
  if (!ids.includes(pSel)) pSel = ids[0];
  const row = (id) => {
    const keep = !fresh && id === cur, [say, time] = PINFO[id];
    return `<button type="button" role="radio" aria-checked="${id === pSel}" data-pl="${id}"${id === 'kd' ? ' class="kd"' : ''}><b>${keep ? '지금 읽기표 그대로' : PLANS[id].nm}</b><span>${fresh || (id === 'kd' && !keep) ? `${say}<br>` : keep && S.plan ? `${PLANS[id].nm}<br>` : ''}${time}</span>${pBars(id)}</button>`;
  };
  uplan.firstElementChild.innerHTML = `${fresh ? '<h2 id="upt">어떻게 읽을까요?</h2>' : pHead('읽기표를 다시 고를 수 있습니다')}
    <p>${fresh ? '위의 세 가지는 21주에 성경 한 번을 읽습니다. 어린이용은 어른과 함께 21주 동안 66권의 이야기를 읽습니다.' : '주말이 바쁜 분, 날마다 고르게 읽고 싶은 분을 위해 새로 만들었습니다. <strong>읽은 말씀과 스티커는 그대로 있습니다.</strong>'}</p>
    <div class="pl" role="radiogroup" aria-labelledby="upt">${ids.map(row).join('')}</div>
    <p class="pn">막대는 월요일부터 일요일까지의 분량입니다. ${fresh ? '첫 3주는 모두 하루 한 권씩 짧게 시작합니다. ' : ''}시간은 5주차부터의 평균입니다.</p>
    <button type="button" class="go" data-next>${fresh ? '이 읽기표로 시작하기' : pSel === cur ? '그대로 읽기' : '다음'}</button>
    ${fresh ? '<p class="pn c">나중에 더보기에서 바꿀 수 있습니다</p>' : `<button type="button" class="ln" data-later>${pMode === 'ask' ? '나중에 고를게요' : '닫기'}</button>`}`;
}
const josa = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return w + (k >= 0 && k % 28 ? a : b); };
const names = (l) => (l.length > 3 ? `${l.slice(0, 3).join(', ')} 등 ${l.length}권` : l.join(', '));
/* 옮긴 뒤를 미리 계산해 무엇이 남고 무엇이 달라지는지 보여 준다 */
function planCheck() {
  save();
  const X = movePlan(JSON.parse(JSON.stringify({ ...S, strokes: undefined })), pSel), B = PLANS[pSel].d, uniq = (a) => [...new Set(a)];
  const len = (m) => { let n = 0; for (let c = m[1]; c <= m[2]; c++) n += clen(m[0], c); return n; };
  const ahead = uniq(B.filter(([, , m], i) => !X.dd.includes(i) && (X.pos['d' + i] || 0) >= len(m)).map((d) => d[2][0])).filter((b) => X.bd.includes(b)).map((b) => NB[b]);
  const gap = Object.keys(X.gap || {}).map(Number), gb = uniq(gap.map((i) => B[i][2][0])).filter((b) => !X.bd.includes(b)).map((b) => NB[b]);
  const part = B.some(([, , m], i) => !X.bd.includes(m[0]) && ((X.cd[m[0]] || []).length || X.pos['d' + i]));
  const li = ['읽은 장은 새 읽기표에도 읽음으로 표시됩니다.'], kb = (X.kb || []).length;
  if (pSel === 'kd') li.unshift('하루 한두 장을 읽습니다. 건너뛴 장은 짧은 이야기로 들려줍니다.');
  else if (kb) li.push(`어린이용으로 마친 ${kb}권의 스티커와 벽돌은 그대로 두고, 건너뛰었던 장은 그 차례에 새로 읽습니다.`);
  if (ahead.length) li.push(`이미 읽은 ${josa(names(ahead), '은', '는')} 그 차례가 되면 본문이 체크되어 있어, 시편과 지혜서만 읽으면 됩니다.`);
  if (part) li.push('읽다가 만 책은 그 차례가 되면 읽던 절부터 이어집니다.');
  if (gap.length) li.push(`앞쪽에 더 읽을 날이 ${gap.length}일${gb.length ? `(${names(gb)})` : ''} 생깁니다. 모두 열려 있고, 밀린 것으로 세지 않습니다.`);
  if (Object.values(S.strokes).some((a) => (a || []).length)) li.push('지금까지 쓴 필기는 전체 읽기표의 "지난 필기"에서 볼 수 있습니다.');
  uplan.firstElementChild.innerHTML = `${pHead(`${josa(PLANS[pSel].nm, '으로', '로')} 옮길까요?`)}
    <div class="pk"><div><b>${daysRead(X)}일</b>읽은 날</div><div><b>${X.bd.length}개</b>스티커</div><div><b>${X.bd.length}개</b>성경 벽돌</div></div>
    <p>모두 그대로 이어집니다.</p><ul>${li.map((t) => `<li>${t}</li>`).join('')}</ul>
    <button type="button" class="go" data-move>이대로 옮기기</button><button type="button" class="ln" data-back>다른 읽기표 보기</button>`;
  uplan.firstElementChild.scrollTop = 0;
}
window.planPick = function (mode) { pMode = mode; pSel = mode === 'menu' ? planId(S) : 'wk'; planList(); uplan.classList.add('on'); uplan.firstElementChild.scrollTop = 0; };
/* 어린이용 읽기: 건너뛴 장을 짧게 이어 주는 글. 본문을 펴면 먼저 보이고, 오늘 화면의 첫 줄에서 다시 볼 수 있다.
   글은 kids/story.json에 일차 순서로 있다([제목, 이어 주는 이야기, 책을 마친 뒤 이야기?]) */
const kst = mk('<div class="modal" id="kst" role="dialog" aria-modal="true" aria-labelledby="kstt"><div class="sheet"></div></div>');
document.body.append(kst);
{ const busyK = window.edenBusy; window.edenBusy = () => kst.classList.contains('on') || busyK(); }
let kTxt = null, kTail = null, kSeen = null, kDay = 0;
const kLoad = () => (kTxt ||= fetch(`kids/story.json?v=${window.APP_VER || ''}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { kTxt = null; throw e; }));
/* 이 날 본문 앞에서 건너뛴 장: 같은 책을 지난번에 읽은 데까지와 오늘 사이 */
function kSkip(n) {
  const [b, a] = PLANS.kd.d[n][2]; let e = 0;
  for (let i = 0; i < n; i++) if (PLANS.kd.d[i][2][0] === b) e = PLANS.kd.d[i][2][2];
  return a > e + 1 ? `${NB[b]} ${range(e + 1, a - 1)}장` : '';
}
async function kShow(n, tail) {
  const box = kst.firstElementChild, m = PLANS.kd.d[n][2], inR = rd.classList.contains('on'), skip = kSkip(n), ref = `${NB[m[0]]} ${range(m[1], m[2])}장`;
  kDay = n; kst.classList.add('on');
  const paint = (x) => {
    const end = x && x[2] && (tail || dayDone(n)), first = !tail;
    box.innerHTML = `<h2 id="kstt">${tail ? '그 뒤 이야기' : '이어 주는 이야기'}</h2><p class="kd1">${n + 1}일차, ${ref}</p>
      <div class="ktx">${x === null ? '<p>이야기를 불러오는 중입니다.</p>' : !x ? '<p>이야기를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</p>' : `${first ? `<p>${esc(x[1])}</p>` : ''}${end ? `${first ? '<h3>그 뒤 이야기</h3>' : ''}<p>${esc(x[2])}</p>` : ''}`}</div>
      ${x ? `<p class="kn">${first && skip ? `건너뛴 ${skip}을 간추린 글입니다. ` : ''}성경 본문이 아닙니다.</p>` : ''}
      <button type="button" class="go" data-kgo>${tail ? '닫기' : `${ref} 읽기`}</button>${first && !inR ? '<button type="button" class="ln" data-kx>닫기</button>' : ''}`;
    box.scrollTop = 0;
  };
  kst.dataset.tail = tail ? 1 : ''; paint(null);
  let x = false; try { x = (await kLoad())[n]; } catch (e) {}
  if (kDay === n && kst.classList.contains('on')) { paint(x); box.querySelector('.go').focus({ preventScroll: true }); }
}
kst.addEventListener('click', (e) => {
  if (e.target.closest('[data-kx]')) kst.classList.remove('on');
  if (!e.target.closest('[data-kgo]')) return;
  kst.classList.remove('on'); kSeen = kDay;
  if (!kst.dataset.tail && !rd.classList.contains('on')) { want = 0; $('#go').click(); if (!rd.classList.contains('on')) want = null; }
});
$('#uday').addEventListener('click', (e) => { const b = e.target.closest('[data-kst]'); if (b) kShow(+b.dataset.kst); });
const kOpen0 = openReader, kUnit0 = toUnit, kFin0 = finishUnit;
/* 아직 한 절도 읽지 않은 날의 본문을 펼 때만 저절로 보인다 */
const kAuto = () => { if (qNeed()) qLoad().catch(() => {}); if (isKid() && U.n != null && kSeen !== U.n && !dayDone(U.n) && !ckN() && !want) kShow(U.n); };
openReader = function () { const r = kOpen0(); kAuto(); return r; };
toUnit = async function (k) { const r = kUnit0(k); kAuto(); return r; };
finishUnit = function () {
  if (qNeed()) { qOpen(); return; }
  const n = U.n, first = n != null && !dayDone(n), r = kFin0();
  if (first && isKid() && dayDone(n)) kLoad().then((l) => { if (l[n][2]) kTail = n; }).catch(() => {});
  return r;
};
if (isKid()) kLoad().catch(() => {});
/* 어린이 퀴즈: 다 읽은 뒤 그림·퍼즐 문제 셋을 풀어야 그날을 마친 것이 되고 스티커 조각을 받는다. 문제는 kids/quiz.js에 1일차부터 QN일치가 있고(kids/quiz/make.js가 묶고 QN도 고친다), 없는 날은 전처럼 바로 마친다.
   다 읽고 퀴즈를 남긴 날은 S.pos만 끝까지 가 있고 S.dd에는 없다. 따로 저장하는 기록은 없다. 문제를 내려받지 못하면 막지 않고 마친다. */
const QN = 28;
let qzP = null, qAt = {}, qFree = null, qBusy = false;
const qLoad = () => (qzP ||= new Promise((ok, no) => {
  const s = document.createElement('script'), bad = () => { clearTimeout(t); s.remove(); qzP = null; no(new Error('quiz')); }, t = setTimeout(bad, 12000);
  s.src = `kids/quiz.js?v=${window.APP_VER || ''}`; s.onerror = bad; s.onload = () => { clearTimeout(t); window.edenQuiz?.days ? ok(window.edenQuiz) : bad(); };
  document.head.append(s);
}));
function qLeft(n, read) { return read && isKid() && n != null && n < QN && !dayDone(n); }
function qNeed() { return qLeft(U.n, true) && qFree !== U.n; }
/* index.html에서도 부르므로 async가 아닌 보통 함수여야 한다(ui.js는 블록 안이라 async 함수는 밖에서 보이지 않는다) */
function qOpen() { qRun(); }
async function qRun() {
  if (qBusy) return; qBusy = true;
  const n = U.n, end = () => { if (U.n !== n || !isKid() || dayDone(n)) return; qFree = n; try { dayEnd(); } finally { qFree = null; } };
  let Q = null; const slow = setTimeout(() => toast('퀴즈를 불러오는 중입니다'), 500);
  try { Q = await qLoad(); } catch (e) {} clearTimeout(slow); qBusy = false;
  if (U.n !== n || !qNeed() || S.last < V.length) return;
  if (!Q) { toast('퀴즈를 불러오지 못해 오늘은 읽기만으로 마칩니다'); end(); return; }
  const m = PLANS.kd.d[n][2];
  Q.open({ ...Q.days[n], name: NB[m[0]], from: qAt[n], verse: (b, c, v) => esc(BIBLE[b || m[0]][c - 1][v - 1]), done: end,
    close: (k) => { qAt[n] = k; if (k < 3) { toast('퀴즈를 마치면 스티커 조각을 받습니다'); if (!rd.classList.contains('on')) renderHome(); } } });
}
{ const busyQ = window.edenBusy; window.edenBusy = () => !!document.querySelector('#kqz.on') || busyQ(); }
/* 책을 마친 날의 "그 뒤 이야기"는 스티커와 그림책이 다 지나간 뒤에 보인다 */
setInterval(() => {
  if (kTail == null || document.hidden || cube || edenBusy() || S.fresh?.length || document.querySelector('.modal.on,#mybook.on,#ubye.on,#tipw.on,#lkm.on')) return;
  const n = kTail; kTail = null; if (isKid()) kShow(n, true);
}, 900);
/* 고른 뒤에 한 번: 어디에서 다시 바꾸는지 알려 준다. after는 확인을 누른 다음에 할 일 */
let pAfter = null;
function planTell(title, after) {
  pAfter = after;
  uplan.firstElementChild.innerHTML = `${pHead(title)}
    <p>읽기표는 <strong>언제든 다시 고를 수 있습니다.</strong> 화면 오른쪽 위의 <strong>더보기</strong>를 누르고 <strong>읽기표 바꾸기</strong>를 선택하세요.</p>
    <div class="pw" aria-hidden="true"><span>${ic('<path d="M4 7h16M4 12h16M4 17h16"/>')}더보기</span><i>›</i><span>읽기표 바꾸기</span></div>
    <p>바꾸어도 읽은 말씀과 스티커는 그대로 이어집니다.</p>
    <button type="button" class="go" data-told>확인</button>`;
  uplan.classList.add('on'); uplan.firstElementChild.scrollTop = 0;
}
function planTold() { const f = pAfter; pAfter = null; uplan.classList.remove('on'); if (f) f(); }
function planSet(id) {
  save(); saveNow();
  const was = planId(S), moved = begun() && id !== was;
  /* 만일을 위해 옮기기 직전의 기록을 이 기기에 하나 남긴다(필기는 지워지지 않으므로 뺀다) */
  if (moved) try { localStorage.setItem('eden-before-plan', JSON.stringify({ ...S, strokes: undefined })); } catch (e) {}
  if (was === 'book' && begun()) S.plb = 1;
  movePlan(S, id); S.planAt = Date.now(); RET = null; VD = null;
  useUnit(S.unit); save(); saveNow(); uplan.classList.remove('on'); kSeen = null; if (id === 'kd') kLoad().catch(() => {}); renderHome(); renderGarden();
  const name = josa(PLANS[id].nm, '으로', '로'), after = moved ? () => openPick(null, 'plan') : null; /* 처음 시작하는 분께는 비추는 안내(COACH)가 이어진다 */
  if (pMode !== 'menu') planTell(moved ? `${name} 옮겼습니다` : pMode === 'new' ? `${name} 시작합니다` : '지금 읽기표로 계속 읽습니다', after);
  else if (moved) { toast(`${name} 옮겼습니다`); after(); }
}
uplan.addEventListener('click', (e) => {
  const o = e.target.closest('[data-pl]');
  if (o) { pSel = o.dataset.pl; planList(); uplan.querySelector(`[data-pl=${pSel}]`).focus({ preventScroll: true }); return; }
  if (e.target.closest('[data-next]')) { if (pMode !== 'new' && pSel !== planId(S) && begun()) planCheck(); else if (pMode === 'menu' && pSel === planId(S)) uplan.classList.remove('on'); else planSet(pSel); return; }
  if (e.target.closest('[data-move]')) return planSet(pSel);
  if (e.target.closest('[data-back]')) return planList();
  const px = e.target.closest('[data-px]');
  if (e.target.closest('[data-told]') || (px && uplan.querySelector('[data-told]'))) return planTold();
  if (px || e.target.closest('[data-later]')) { if (pMode === 'ask') { S.plLater = ymd(NOWD()); save(); planTell('나중에 고르셔도 됩니다', null); } else uplan.classList.remove('on'); }
});
let pCalm = 0;
setInterval(() => {
  if (!planAsk() || document.hidden || cube || edenBusy() || document.querySelector('.modal.on,#mybook.on,#ubye.on,#tipw.on,#lkm.on')) { pCalm = 0; return; }
  if (++pCalm > (begun() ? 4 : 1)) { pCalm = 0; planPick(begun() ? 'ask' : 'new'); }
}, 600);

/* 스티커북: 스티커 개수를 누르면 열린다. 성경 순서(BOOKS 순서)대로 네 쪽이고, 넓은 화면은 두 쪽씩 펼친다.
   아직 못 모은 자리는 회색 그림자와 물음표, 모은 자리는 스티커. 새로 모은 것은 처음 열 때 한 번 붙는 모습을 보여 준다. */
const SBP = [[0, 20, '구약'], [20, 39, '구약'], [39, 53, '신약'], [53, 66, '신약']], SBK = 'eden-stkb-seen', sbBox = {};
const stkb = mk('<div class="modal" id="stkb" role="dialog" aria-modal="true" aria-labelledby="sbt"><div class="sheet"><div class="row"><h2 id="sbt">스티커북</h2><span id="sbn"></span><button class="x" aria-label="닫기">×</button></div><div id="sbk"></div><p id="sbi" aria-live="polite"></p><div id="sbv"><button data-go="-1" aria-label="앞 장">‹</button><span></span><button data-go="1" aria-label="다음 장">›</button></div></div></div>');
document.body.append(stkb);
const sbk = $('#sbk');
let sbAt = 0, sbNew = [], sbTurning = false, sbX = null;
const sbTwo = () => innerWidth > 640, sbLast = () => (sbTwo() ? 2 : SBP.length) - 1;
const sbOf = (i) => { const p = SBP.findIndex(([a, z]) => i >= a && i < z); return sbTwo() ? p >> 1 : p; };
const sbHint = () => { $('#sbi').textContent = '스티커나 물음표를 눌러 보세요.'; };
function sbPage(p) {
  const [a, z, t] = SBP[p], got = new Set(doneList());
  return `<div class="sbp${t === '신약' ? ' nt' : ''}"><h3>${t} <small>${NB[a]} ~ ${NB[z - 1]}</small></h3><div class="sbg">${BOOKS.slice(a, z).map(([, name], k) => {
    const i = a + k, on = got.has(i), n = sbNew.indexOf(i);
    return `<button data-b="${i}" class="${on ? 'on' : ''}${n < 0 ? '' : ' new'}" style="--r:${((i * 37) % 13) - 6}deg;--d:${Math.min(n, 9) * 0.13 + 0.3}s" aria-label="${NB[i]}, ${on ? `${name} 스티커` : '아직 모으지 못한 스티커'}"><span><svg aria-hidden="true"><g filter="url(#${on ? 'stkf' : 'ghf'})">${ART[name] ? ART[name]() : ''}</g></svg>${on ? '' : '<i>?</i>'}</span>${NB[i]}</button>`;
  }).join('')}</div></div>`;
}
/* 그림마다 크기가 달라서, 그려진 만큼을 재어 칸에 맞춘다 */
function sbFit(el) {
  $$('#sbk svg').filter((v) => el.contains(v)).forEach((v) => {
    const i = v.closest('button').dataset.b;
    if (!sbBox[i]) { const b = v.firstChild.getBBox(), m = Math.max(b.width, b.height) / 2 + 2; sbBox[i] = `${b.x + b.width / 2 - m} ${b.y + b.height / 2 - m} ${2 * m} ${2 * m}`; }
    v.setAttribute('viewBox', sbBox[i]);
  });
}
function sbDraw() {
  const s = mk('<div class="sbs"></div>');
  s.innerHTML = sbTwo() ? sbPage(sbAt * 2) + sbPage(sbAt * 2 + 1) : sbPage(sbAt);
  sbk.append(s); sbFit(s);
  const shown = new Set([...s.querySelectorAll('.new')].map((b) => +b.dataset.b));
  if (shown.size) { sbNew = sbNew.filter((i) => !shown.has(i)); localStorage.setItem(SBK, JSON.stringify(doneList().filter((i) => !sbNew.includes(i)))); setTimeout(chime, 450); }
  $('#sbv span').innerHTML = Array.from({ length: sbLast() + 1 }, (_, k) => `<i class="${k === sbAt ? 'on' : ''}"></i>`).join('');
  $('#sbv [data-go="-1"]').disabled = sbAt === 0; $('#sbv [data-go="1"]').disabled = sbAt === sbLast();
  return s;
}
/* 책장 넘기기: 폰은 한 쪽이 왼쪽 등을 축으로, 펼친 책은 가운데를 축으로 반 장씩 돈다 */
async function sbGo(d) {
  const to = sbAt + d;
  if (sbTurning || to < 0 || to > sbLast()) return;
  sbTurning = true; sbAt = to; sbHint(); rustle();
  const old = sbk.lastElementChild, s = sbDraw(), two = s.children.length > 1;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && s.animate) {
    const rot = (e, a, b, ms, easing) => e.animate([{ transform: `rotateY(${a}deg)` }, { transform: `rotateY(${b}deg)` }], { duration: ms, easing, fill: 'both' }).finished;
    if (!two) { const e = d > 0 ? old : s; e.style.zIndex = 2; await (d > 0 ? rot(e, 0, -100, 480, 'ease-in') : rot(e, -100, 0, 480, 'ease-out')).catch(() => {}); }
    else {
      const [a, b] = d > 0 ? [old.children[1], s.children[0]] : [old.children[0], s.children[1]];
      old.style.zIndex = 2; (d > 0 ? s.children[0] : s.children[1]).style.visibility = 'hidden';
      await rot(a, 0, d > 0 ? -90 : 90, 280, 'ease-in').catch(() => {});
      b.style.visibility = ''; s.style.zIndex = 3; await rot(b, d > 0 ? 90 : -90, 0, 280, 'ease-out').catch(() => {});
    }
    s.style.zIndex = ''; s.getAnimations({ subtree: true }).forEach((x) => { if (!(x instanceof CSSAnimation)) x.cancel(); });
  }
  old.remove(); sbTurning = false;
}
function sbOpen() {
  if (!S.resolved) return;
  let was = []; try { was = JSON.parse(localStorage.getItem(SBK)) || []; } catch (e) { /* 처음 여는 것으로 본다 */ }
  const got = doneList(); sbNew = got.filter((i) => !was.includes(i)).sort((a, b) => a - b);
  sbAt = got.length ? sbOf(sbNew.length ? sbNew[0] : got.at(-1)) : 0; sbTurning = false;
  $('#sbn').textContent = `${got.length} / 66`; sbHint();
  stkb.classList.add('on'); sbk.innerHTML = ''; sbDraw();
}
$('#count').addEventListener('click', sbOpen);
/* 동산 그림 왼쪽 위의 스티커북(폰은 동산, 패드는 오늘): 위로 넘기는 스프링 앨범. 표지에는 최근에 모은 스티커가 붙어 있고,
   아직 스티커북에서 못 본 스티커는 귀퉁이에 매달린다. 누르면 표지가 넘어가고 스티커가 톡톡 붙은 뒤 스티커북이 열린다. 폰의 오늘 화면은 개수(#count)만 */
hero.append(mk(`<button id="gstk" type="button"><span class="lb">스티커북<small></small></span><span class="ab" aria-hidden="true"><i class="sh"></i><i class="p3"></i><i class="p2"></i><span class="p1">${'<i></i>'.repeat(6)}</span><span class="cv"><span class="in"></span></span><span class="rg">${'<i></i>'.repeat(7)}</span><span class="hg"></span><em></em></span></button>`));
const gsk = $('#gstk'); let gskKey = '';
function stkArt(i) {
  const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), name = BOOKS[i][1];
  v.innerHTML = `<g filter="url(#stkf)">${ART[name] ? ART[name]() : ''}</g>`; return v;
}
/* 그려진 만큼을 재어 칸에 맞춘다. 숨은 화면에서는 잴 수 없으므로 보일 때 다시 온다 */
const stkFit = (el) => el.querySelectorAll('svg').forEach((v) => { const b = v.firstChild.getBBox(), m = Math.max(b.width, b.height) / 2 + 2; if (b.width) v.setAttribute('viewBox', `${b.x + b.width / 2 - m} ${b.y + b.height / 2 - m} ${2 * m} ${2 * m}`); });
function stkCover() {
  const got = doneList(); gsk.querySelector('small').textContent = `${got.length} / 66`;
  gsk.setAttribute('aria-label', `스티커북 펼치기, 66개 중 ${got.length}개`);
  if (!S.resolved || !gsk.offsetWidth || gsk.classList.contains('open')) return;
  let was = []; try { was = JSON.parse(localStorage.getItem(SBK)) || []; } catch (e) { /* 처음 */ }
  const fresh = got.filter((i) => !was.includes(i)), key = `${got.join()}|${fresh.length}`;
  if (key === gskKey) return; gskKey = key;
  const hang = fresh.at(-1), on = got.filter((i) => i !== hang).slice(hang == null ? -3 : -2), inn = gsk.querySelector('.in'), hg = gsk.querySelector('.hg');
  inn.replaceChildren(...[0, 1, 2].map((k) => { const s = document.createElement('span'); if (on[k] != null) s.append(stkArt(on[k])); else s.className = 'no'; return s; }));
  hg.replaceChildren(...(hang == null ? [] : [stkArt(hang)])); stkFit(inn); stkFit(hg);
  gsk.querySelector('em').textContent = fresh.length ? `+${fresh.length}` : ''; gsk.classList.toggle('new', fresh.length > 0);
}
new ResizeObserver(stkCover).observe(gsk);
new MutationObserver(() => { if (!stkb.classList.contains('on')) setTimeout(stkCover, 50); }).observe(stkb, { attributes: true, attributeFilter: ['class'] });
gsk.addEventListener('click', (e) => {
  e.stopPropagation(); if (gsk.classList.contains('open')) return;
  const go = () => { if (gardenOn()) sbOpen(); };
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { go(); return; }
  const last = doneList().slice(-6), p = gsk.querySelectorAll('.p1 i');
  p.forEach((c, k) => { c.replaceChildren(...(last[k] == null ? [] : [stkArt(last[k])])); stkFit(c); });
  if (S.sound) rustle(); tok(last.map((_, k) => .5 + k * .09)); /* 넘어가는 소리, 이어서 스티커가 붙는 소리 */
  gsk.classList.add('open'); setTimeout(go, last.length ? 620 + last.length * 90 : 560);
  setTimeout(() => { gsk.classList.remove('open'); p.forEach((c) => c.replaceChildren()); stkCover(); }, 1900);
});
stkb.addEventListener('click', (e) => {
  if (e.target === stkb || e.target.closest('.x')) { stkb.classList.remove('on'); return; }
  const g = e.target.closest('[data-go]'); if (g) { sbGo(+g.dataset.go); return; }
  const b = e.target.closest('[data-b]'); if (!b) return;
  const i = +b.dataset.b, on = b.classList.contains('on'), day = on && (S.bat || {})[i], [, m, d] = day ? day.split('-').map(Number) : [];
  $('#sbi').innerHTML = on ? `<b>${NB[i]} · ${BOOKS[i][1]}</b>${m ? ` ${m}월 ${d}일에 모았어요.` : ' 모은 스티커입니다.'}` : `<b>${NB[i]}</b> 끝까지 읽으면 여기에 붙어요.`;
  if (b.animate) b.firstChild.animate([{ transform: 'none' }, { transform: on ? 'scale(1.18)' : 'rotate(-7deg)' }, { transform: on ? 'none' : 'rotate(7deg)' }, { transform: 'none' }], 320);
});
sbk.addEventListener('pointerdown', (e) => { sbX = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; });
stkb.addEventListener('pointerup', (e) => { if (!sbX) return; const dx = e.clientX - sbX.x, dy = e.clientY - sbX.y; sbX = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { tabSwiped = true; setTimeout(() => { tabSwiped = false; }, 60); sbGo(dx < 0 ? 1 : -1); } });
stkb.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true }); /* 당겨서 새로 고침이 끼어들지 않게 */
addEventListener('keydown', (e) => { if (!stkb.classList.contains('on')) return; if (e.key === 'Escape') stkb.classList.remove('on'); else if (e.key === 'ArrowRight') sbGo(1); else if (e.key === 'ArrowLeft') sbGo(-1); });
addEventListener('resize', () => { if (!stkb.classList.contains('on') || sbTurning) return; const n = sbk.querySelectorAll('.sbp').length > 1; if (n === sbTwo()) return; const i = +sbk.querySelector('[data-b]').dataset.b; sbAt = sbOf(i); sbk.innerHTML = ''; sbDraw(); });

/* 처음 쓰는 분께만, 그 순간이 왔을 때 한 가지씩 비추어 알려 준다. S.co = 본 안내의 번호, S.coOff = 그만 보기.
   첫 안내는 아직 하루도 읽지 않은 사람에게만 나오고, 나머지는 앞의 안내를 본 사람에게만 나온다. 이미 읽던 분께는 나오지 않는다. */
const seen = (n) => (S.co || []).includes(n), inRd = () => rd.classList.contains('on');
/* 화면 안에 온전히 보이는 첫 번째 것 */
const vis = (q) => $$(q).find((e) => { const r = e.getBoundingClientRect(); return r.width && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; });
const COACH = [
  { n: 1, t: '여기서 시작해요', s: '누르면 오늘 읽을 말씀이 펼쳐집니다.', el: () => !S.dd.length && tab === 'today' && VD == null && !inRd() && vis('#ugo:not(.wait):not(:disabled)') },
  { n: 2, t: '읽은 절에 체크해요', s: '구절을 살짝 톡 누르거나 동그라미를 누르면 앞 절까지 함께 체크됩니다.', el: () => seen(1) && !S.dd.length && !ckN() && inRd() && vis('#book .v .chk') },
  { n: 3, t: '마칠 때는 여기를 눌러요', s: '읽은 곳을 저장하고 나갑니다. 다음에 이어서 읽습니다.', el: () => seen(2) && !S.dd.length && ckN() && inRd() && vis('#uread') },
  { n: 4, t: '첫 스티커가 붙었어요', s: '성경 한 권을 다 읽을 때마다 하나씩 붙고, 이야기 책도 한 장 열립니다.', el: () => seen(2) && S.bd.length && !inRd() && gardenOn() && vis(`#stickers [data-i="${S.bd.at(-1)}"]`) },
  { n: 5, t: '마음에 닿는 구절은 꾹', s: '손가락으로 꾹 누르고 있으면 황금 상자에 담겨 내 기록에 모입니다.', el: () => seen(2) && S.dd.length && !(S.gold || []).length && inRd() && vis('#book .v') },
];
const coach = mk('<div id="ucoach" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="uct" hidden><i></i><div class="cb"><b id="uct"></b><p></p><div><button data-off>그만 보기</button><button data-ok>알겠어요</button></div></div></div>');
document.body.append(coach);
let now = null, aim = null, calm = 0;
const busy1 = window.edenBusy;
window.edenBusy = () => !!now || busy1();
function coachAt() {
  const r = aim.getBoundingClientRect(), pad = 7, h = coach.firstChild.style, b = coach.lastChild;
  h.left = `${r.left - pad}px`; h.top = `${r.top - pad}px`; h.width = `${r.width + pad * 2}px`; h.height = `${r.height + pad * 2}px`;
  const below = r.bottom + 20 + b.offsetHeight < innerHeight - 12;
  b.style.top = `${below ? r.bottom + 20 : Math.max(12, r.top - 20 - b.offsetHeight)}px`;
  b.style.left = `${Math.max(16, Math.min(innerWidth - b.offsetWidth - 16, r.left + r.width / 2 - b.offsetWidth / 2))}px`;
}
function coachOff(all) {
  if (!now) return;
  S.co = [...(S.co || []), now.n]; if (all) S.coOff = 1;
  now = aim = null; calm = 0; coach.hidden = true; saveNow();
}
/* 다른 창이나 효과가 떠 있거나 필기 중이면 기다린다 */
const other = () => window.__fxRun || document.body.classList.contains('wrev') || (inRd() && rd.dataset.tool && rd.dataset.tool !== 'hand')
  || document.querySelector(':is(#fx,#pfx,#smodal,#stkb,#uwhy,#manual,#guide,#done,#notem,#fam,#umenu,#pick,#pmodal,#uplan,#sets,#story,#mybook,#ubye,#tipw,#warn,.modal).on,#gate,#wst,#bootc,#osm,#icontip');
setInterval(() => {
  if (now) { if (!aim.isConnected || !aim.getBoundingClientRect().width) { now = aim = null; coach.hidden = true; } else coachAt(); return; }
  if (S.coOff || !S.resolved || !S.guided || document.hidden || cube) { calm = 0; return; }
  if (planAsk()) { calm = 0; return; } /* 읽기표를 고른 다음에 */
  if (seen(1) ? COACH.every((c) => seen(c.n)) : S.dd.length) return;
  const c = !other() && COACH.find((x) => !seen(x.n) && x.el());
  if (!c) { calm = 0; return; }
  if (++calm < 3) return; /* 화면이 자리를 잡고 1초쯤 뒤에 */
  now = c; aim = c.el();
  coach.querySelector('b').textContent = c.t; coach.querySelector('p').textContent = c.s;
  coach.hidden = false; coachAt(); coach.focus({ preventScroll: true });
}, 400);
coach.addEventListener('click', (e) => {
  const r = coach.firstChild.getBoundingClientRect(), inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
  const hit = now && now.n < 4 && inside && !e.target.closest('.cb') && aim; /* 비춘 단추를 바로 누르면 그대로 눌린다 */
  coachOff(!!e.target.closest('[data-off]')); if (hit) hit.click();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && now) { e.stopPropagation(); coachOff(); } }, true);
document.body.dataset.tab = tab;
queueMicrotask(() => setTab('today'));
}

/* 성벽의 완성된 벽돌 → 개론 그림책. 그림과 글(intro/book.js)은 처음 누를 때 받는다. */
{
  let want = null;
  const wall = $('#wallBody');
  const open = (i, el) => edenIntro.open(i, el);
  const tap = (el) => {
    const i = +el.dataset.ib;
    if (window.edenIntro) return open(i, el);
    const first = want == null;
    want = [i, el];
    if (!first) return;
    toast('그림책을 펼치는 중입니다');
    const s = document.createElement('script');
    s.src = 'intro/book.js?v=' + (window.APP_VER || '');
    s.onload = () => { const w = want; want = null; if (document.body.dataset.tab === 'wall') open(...w); };
    s.onerror = () => { want = null; s.remove(); toast('그림책을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요'); };
    document.head.append(s);
  };
  for (const box of [wall, $('#w3')]) box.addEventListener('click', (e) => { const b = e.target.closest('[data-ib]'); if (b) tap(b); });
  wall.addEventListener('keydown', (e) => { const b = e.target.closest('[data-ib]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(b); } });
}
