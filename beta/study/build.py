"""연구모드 베타를 한 폴더로 모은다: python3 build.py <출력 폴더>

운영 앱(저장소 루트 index.html)은 읽기만 한다. 권별통독 자리에 들어갈 garden.html은
운영 앱에서 가족 서버 연결(로그인·동기화·알림)과 자동 갱신을 뺀 사본이고,
기록도 다른 키에 저장해 실제 읽기 기록과 섞이지 않는다.
"""
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = Path(sys.argv[1])

BRIDGE = r'''<style>html{touch-action:pan-y}</style>
<script>
/* 예시 기록: 20일을 읽은 상태로 시작한다 */
if (!EDEN.S.resolved) {
  const cd = {}, dd = [], bd = [], bat = {};
  for (let n = 0; n < 20; n++) {
    dd.push(n);
    EDEN.unitOf('d' + n).segs.forEach(([b, c, , t]) => { if (t === BIBLE[b][c - 1].length) { const a = cd[b] ??= []; if (!a.includes(c)) a.push(c); if (a.length === BIBLE[b].length) { bd.push(b); bat[b] = EDEN.ymd(new Date()); } } });
  }
  EDEN.apply({resolved: true, guided: 1, resolvedAt: EDEN.ymd(new Date(Date.now() - 20 * 864e5)), dd, cd, bd, bat, tipW: 99, unit: 'd20', strokes: {}});
}
bootOff();
/* 바깥 모드 화면과 잇기: 좌우 밀기와 읽기 화면 열림을 알린다 */
(() => {
  const say = m => parent.postMessage({eden: m}, '*'), own = '.today,#myList,#reader,.modal,#guide,#manual,#mybook,input';
  let d = null;
  /* 마우스: 끄는 만큼 따라 움직인다 */
  addEventListener('pointerdown', e => { d = e.pointerType === 'mouse' && !e.button && !e.target.closest(own) ? {x: e.clientX, y: e.clientY} : null; }, true);
  addEventListener('pointermove', e => {
    if (!d || !e.isPrimary) return;
    const dx = e.screenX - (d.sx ??= e.screenX), dy = e.clientY - d.y;
    if (!d.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { d = null; return; } if (Math.abs(dx) < 12) return; d.on = true; }
    say({drag: dx});
  }, true);
  const end = e => { if (d?.on) { say({drop: e.type === 'pointercancel' ? 0 : e.screenX - d.sx}); addEventListener('click', stop, {capture: true, once: true}); setTimeout(() => removeEventListener('click', stop, true), 50); } d = null; };
  const stop = e => { e.stopPropagation(); e.preventDefault(); };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  /* 손가락·펜슬: 끄는 동안 이 화면이 움직이면 아이패드에서 좌표가 흔들리고 브라우저 스크롤에 손길을 빼앗긴다.
     그래서 옆으로 미는 것이 분명해지면 스크롤을 막고, 방향만 한 번 알려 넘긴다. */
  let t = null;
  addEventListener('touchstart', e => { const p = e.touches[0]; t = e.touches.length === 1 && !e.target.closest(own) ? {x: p.clientX, y: p.clientY} : null; }, {capture: true, passive: true});
  addEventListener('touchmove', e => {
    if (!t || e.touches.length > 1) { t = null; return; }
    const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
    if (!t.side) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
      if (Math.abs(dx) <= Math.abs(dy)) { t = null; return; }
      t.side = true;
    }
    if (e.cancelable) e.preventDefault();
    if (!t.sent && Math.abs(dx) > 32) { t.sent = true; say({go: dx < 0 ? 1 : -1}); }
  }, {capture: true, passive: false});
  for (const k of ['touchend', 'touchcancel']) addEventListener(k, () => { t = null; }, true);
  const r = document.getElementById('reader');
  new MutationObserver(() => say({full: r.classList.contains('on')})).observe(r, {attributes: true, attributeFilter: ['class']});
})();
</script>
'''


def cut(html, start, end):
    i = html.index(start)
    j = html.index(end, i) + len(end)
    return html[:i] + html[j:]


def garden():
    h = (ROOT / 'index.html').read_text()
    h = cut(h, '<script type="module">\nimport {initializeApp}', '</script>')
    h = cut(h, "<script>\n(function(){const APP_VER=", '</script>')
    h = cut(h, '<script>/* 홈 화면 아이콘이 바뀐 것을', '</script>')
    h = re.sub(r'<link rel="(?:apple-touch-icon|icon|manifest)"[^>]*>|<meta property="og:[^>]*>|<meta name="twitter:[^>]*>', '', h)
    assert h.count("const KEY='eden-family-v1';") == 1
    h = h.replace("const KEY='eden-family-v1';", "const KEY='eden-garden-sample';")
    assert 'initializeApp' not in h and 'apiKey' not in h
    i = h.rindex('</body>') if '</body>' in h else len(h)
    return h[:i] + BRIDGE + h[i:]


OUT.mkdir(parents=True, exist_ok=True)
for f in ('index.html', 'study.css', 'study.js'):
    shutil.copy(HERE / f, OUT / f)
shutil.copy(ROOT / 'bible.js', OUT / 'bible.js')
for d in ('howto', 'snd'):
    shutil.copytree(ROOT / d, OUT / d, dirs_exist_ok=True)
(OUT / 'garden.html').write_text(garden())
print(*sorted(str(p.relative_to(OUT)) for p in OUT.rglob('*') if p.is_file()), sep='\n')
