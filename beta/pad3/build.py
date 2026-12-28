"""패드 세 메뉴 샘플을 묶는다: python3 beta/pad3/build.py <출력 폴더>. 운영 앱은 읽기만 한다."""
import runpy
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[1])
runpy.run_path(str(HERE.parent / 'ui' / 'build.py'))
h = (OUT / 'index.html').read_text()


def swap(a, b, n=1):
    global h
    assert h.count(a) == n, (h.count(a), a[:80])
    h = h.replace(a, b)


swap("const KEY='eden-ui-sample';", "const KEY='eden-pad3-sample';")
swap('<title>말씀의 동산 새 화면</title>', '<title>패드 세 메뉴 샘플</title>')

# 패드인지: 폰을 옆으로 눕힌 것은 빼고, 자판이 올라와도 바뀌지 않게 기기 크기로 본다
swap("document.body.classList.add('ui');\n", """document.body.classList.add('ui');
const P3 = () => innerWidth > 640 && Math.min(screen.width, screen.height) > 560;
const real = (k) => (P3() && { garden: 'today', share: 'mine' }[k]) || k; /* 패드에서 합쳐진 메뉴 */
""")
# 메뉴 이름과 함께 판의 자리
swap("/* 화면 바꾸기 */\nlet tab = 'today';\nfunction setTab(k) {\n  tab = k;", """/* 화면 바꾸기 */
let tab = 'today';
hero.append(mk('<button id="gstory" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-2-1.6-5-2-8-1.6V18c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6V4.4C17 4 14 4.4 12 6zM12 6v13.6"/></svg>이야기 책<small></small></button>'));
$('#gstory').addEventListener('click', (e) => { e.stopPropagation(); $('#openStory').click(); });
const shareEls = $$('main>[data-t=share]');
function padMenus() {
  const on = P3(); if (document.body.classList.contains('p3') === on) return;
  document.body.classList.toggle('p3', on);
  shareEls.forEach((e) => { e.dataset.t = on ? 'mine' : 'share'; });
  $('#utabs [data-tab=mine]').lastChild.textContent = on ? '기록·함께' : '내 기록';
  if (document.body.dataset.tab && real(tab) !== tab) setTab(tab);
}
addEventListener('resize', padMenus); padMenus();
function setTab(k) {
  k = real(k); tab = k;""")
swap("if (tab === 'today' && !e.target.closest('#veil') && S.resolved) turn('garden');", "if (!P3() && tab === 'today' && !e.target.closest('#veil') && S.resolved) turn('garden');")
swap("function turn(to, act = () => setTab(to)) {\n", "function turn(to, act = () => setTab(to)) {\n  to = real(to);\n")
swap("const to = ORDER[ORDER.indexOf(tab) + k];", "const ord = P3() ? ['mine', 'today', 'wall'] : ORDER, to = ord[ord.indexOf(tab) + k];")
# 오늘이 동산을 겸한다: 자막 자리, 확대, 첫 스티커 안내
swap("function fitBox() {", "const gardenOn = () => tab === 'garden' || (tab === 'today' && P3());\nfunction fitBox() {")
swap("r = hero.clientWidth / H, day = tab === 'today';", "r = hero.clientWidth / H, day = !gardenOn();")
swap("const inGarden = (e) => tab === 'garden' && S.resolved && base && !e.target.closest('#gfull');", "const inGarden = (e) => gardenOn() && S.resolved && base && !e.target.closest('#gfull,#gstory,#count');")
swap("if (tab === 'garden') e.preventDefault();", "if (gardenOn()) e.preventDefault();")
swap("if (tab === 'garden' && (zoomed()", "if (gardenOn() && (zoomed()")
swap("!inRd() && tab === 'garden' && vis(", "!inRd() && gardenOn() && vis(")
swap("$('#sopen').textContent = `열린 장 ${doneList().length} / 66`;", "$('#sopen').textContent = `열린 장 ${doneList().length} / 66`; $('#gstory small').textContent = `${doneList().length}/66`;")

# 나의 구절을 한 번에 여러 개
swap("np=list.length;myP", "PP=document.body.classList.contains('p3')?(innerHeight>900&&innerWidth>800?3:2):1,np=Math.ceil(list.length/PP);myP")
swap("list.slice(myP,myP+1)", "list.slice(Math.max(0,Math.min(myP*PP,list.length-PP)),myP*PP+PP)")
# 예시 기록
swap("my: ['18|0|1', '18|23|1', '42|3|16']", "my: ['18|1|1', '18|23|1', '42|3|16', '18|119|105', '44|8|28', '22|40|31', '49|4|6']")
swap(".filter(k => BIBLE[+k.split('|')[0]][+k.split('|')[1] - 1])", "")
note = lambda n, d, t: f'<div class="nt"><div class="nh"><b>{n}</b><span>{d}일차</span></div><div class="nb">(예시 글) {t}</div></div>'
swap("함께 읽어요.</div></div>';", "함께 읽어요.</div></div>" + note('믿음', 18, '길을 잃은 것 같을 때에도 말씀이 먼저 와 있었습니다.') + note('사랑', 17, '오늘은 짧은 분량이었지만 오래 머물렀습니다. 내일도 같이 읽어요.') + "';")
h += '<style id="pad3css">\n' + (HERE / 'pad3.css').read_text() + '</style>\n'
(OUT / 'index.html').write_text(h)
