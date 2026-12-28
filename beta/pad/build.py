"""패드 화면 조정 샘플을 묶는다: python3 beta/pad/build.py <출력 폴더>. 운영 앱은 읽기만 한다."""
import runpy
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[1])
runpy.run_path(str(HERE.parent / 'ui' / 'build.py'))
h = (OUT / 'index.html').read_text()


def swap(a, b):
    global h
    assert h.count(a) == 1, (h.count(a), a[:80])
    h = h.replace(a, b)


swap("const KEY='eden-ui-sample';", "const KEY='eden-pad-sample';")
swap('<title>말씀의 동산 새 화면</title>', '<title>패드 화면 조정 샘플</title>')
swap("np=list.length;myP", "PP=innerWidth>640?3:1,np=Math.ceil(list.length/PP);myP")
swap("list.slice(myP,myP+1)", "list.slice(Math.max(0,Math.min(myP*PP,list.length-PP)),myP*PP+PP)")
swap("my: ['18|0|1', '18|23|1', '42|3|16']", "my: ['18|1|1', '18|23|1', '42|3|16', '18|119|105', '44|8|28', '22|40|31', '49|4|6']")
swap(".filter(k => BIBLE[+k.split('|')[0]][+k.split('|')[1] - 1])", "")
# 나눔 글이 몇 개 있을 때의 모습
note = lambda n, d, t: f'<div class="nt"><div class="nh"><b>{n}</b><span>{d}일차</span></div><div class="nb">(예시 글) {t}</div></div>'
swap("함께 읽어요.</div></div>';", "함께 읽어요.</div></div>" + note('믿음', 18, '길을 잃은 것 같을 때에도 말씀이 먼저 와 있었습니다.') + note('사랑', 17, '오늘은 짧은 분량이었지만 오래 머물렀습니다. 내일도 같이 읽어요.') + "';")
h += '<style id="padcss">\n' + (HERE / 'pad.css').read_text() + '</style>\n'
(OUT / 'index.html').write_text(h)
