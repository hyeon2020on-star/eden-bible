"""UI 개선안 샘플을 한 폴더로 모은다: python3 build.py <출력 폴더>

운영 앱(저장소 루트 index.html)은 읽기만 한다. 가족 서버 연결(로그인·동기화·알림)과 자동 갱신을 뺀
사본에 ui.css와 ui.js를 끼워 넣고, 기록도 다른 키에 저장해 실제 읽기 기록과 섞이지 않는다.
"""
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = Path(sys.argv[1])

SEED = r'''<script>
/* 예시 기록: 18일을 읽은 상태로 시작한다. 가족 이름과 글도 예시다. */
if (!EDEN.S.resolved) {
  const cd = {}, dd = [], bd = [], bat = {};
  for (let n = 0; n < 18; n++) {
    dd.push(n);
    EDEN.unitOf('d' + n).segs.forEach(([b, c, , t]) => { if (t === BIBLE[b][c - 1].length) { const a = cd[b] ??= []; if (!a.includes(c)) a.push(c); if (a.length === BIBLE[b].length && !bd.includes(b)) { bd.push(b); bat[b] = EDEN.ymd(new Date()); } } });
  }
  EDEN.apply({resolved: true, guided: 1, resolvedAt: EDEN.ymd(new Date(Date.now() - 18 * 864e5)), dd, cd, bd, bat, tipW: 99, unit: 'd18', strokes: {}, my: ['18|0|1', '18|23|1', '42|3|16'].filter(k => BIBLE[+k.split('|')[0]][+k.split('|')[1] - 1]), gold: []});
}
{
  const q = s => document.querySelector(s), row = (n, d, b, ok) => `<div class="fr"><b>${n}</b><div class="fb2"><i style="width:${d / 1.47}%"></i></div><span class="fs${ok ? ' ok' : ''}">${ok ? '오늘 읽음 ✓' : '어제 읽음'}</span><div class="fd">${d}일 / 147일 · 다 읽은 책 ${b}권</div></div>`;
  q('#famCard').hidden = q('#noteCard').hidden = false;
  q('#famList').innerHTML = row('나', 18, 15, false) + row('믿음', 19, 16, true) + row('소망', 19, 16, true) + row('사랑', 17, 14, false);
  q('#noteList').innerHTML = '<div class="nt"><div class="nh"><b>소망</b><span>18일차</span></div><div class="nb">(예시 글) 오늘 시편을 읽으며 마음이 차분해졌습니다. 함께 읽어요.</div></div>';
  q('#noteW').onclick = () => EDEN.toast('샘플에서는 글을 저장하지 않습니다');
}
bootOff();
</script>
'''


def cut(html, start, end):
    i = html.index(start)
    j = html.index(end, i) + len(end)
    return html[:i] + html[j:]


def page():
    h = (ROOT / 'index.html').read_text()
    h = cut(h, '<script type="module">\nimport {initializeApp}', '</script>')
    h = cut(h, "<script>\n(function(){const APP_VER=", '</script>')
    h = cut(h, '<script>/* 홈 화면 아이콘이 바뀐 것을', '</script>')
    h = re.sub(r'<link rel="(?:apple-touch-icon|icon|manifest)"[^>]*>|<meta property="og:[^>]*>|<meta name="twitter:[^>]*>', '', h)
    h, n = re.subn(r'<title>.*?</title>', '<title>말씀의 동산 새 화면</title>', h, count=1)
    h, m = re.subn(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="성경 읽기 앱의 새 화면 배치 샘플. 오늘, 동산, 내 기록, 함께의 네 메뉴로 나뉘고, 오늘 화면에서 하루 분량을 보고 바로 읽기를 시작합니다. 초록과 금색의 동산 그림이 있는 화면입니다. 예시 기록이 들어 있습니다.">', h, count=1)
    for old, new in (("const KEY='eden-family-v1';", "const KEY='eden-ui-sample';"), ('if(Math.abs(nk-WK)>.004)', 'if(!window.edenFit&&Math.abs(nk-WK)>.004)'), ("hn.textContent='🔊 화면을", "hn.innerHTML=(window.edenSpk||'')+' 화면을"), ('/* 시작 */\n', (HERE / 'ui.js').read_text() + '/* 시작 */\n')):
        assert h.count(old) == 1, old
        h = h.replace(old, new)
    assert n == m == 1 and 'initializeApp' not in h and 'apiKey' not in h
    return h + '<style id="uicss">\n' + (HERE / 'ui.css').read_text() + '</style>\n' + SEED


OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'index.html').write_text(page())
shutil.copy(ROOT / 'bible.js', OUT / 'bible.js')
for d in ('howto', 'snd'):
    shutil.copytree(ROOT / d, OUT / d, dirs_exist_ok=True)
