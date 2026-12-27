"""주 단위로 읽기 샘플을 묶는다: python3 beta/week/build.py <출력 폴더>. 운영 앱은 읽기만 한다."""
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


swap("const KEY='eden-ui-sample';", "const KEY='eden-week-sample';")
swap("<span>${esc(u.sub)}</span><h2>", "<span>${esc(wkSub(u))}</span><h2>")
i = h.index("  let h = '';\n  for (let i = a; i < last; i++) {\n    const dn = dayDone(i), cls")
j = h.index("  $('#uweek').innerHTML", i)
h = h[:i] + "  const h = wkStrip(a, last, t, c);\n" + h[j:]
swap("읽기표 특성상 주간표시가 월요일부터 시작됩니다", "${wkNote(w)}")
swap("<b>${w + 1}주차</b>", "<b>${w + 1}주차 <small>7일 중 ${wkCount(w)}일</small></b>")
h = h.replace("<small>${DOW[dw]} · ${i+1}일차</small>", "<small>${i+1}일차</small>")
swap("한 분량만 더 읽으면 가족과 같은 날짜에 하루 더 가까워집니다.<br><small>남은 따라잡기 ${bh}일치 · 오늘 ${doneToday()} / 2</small>", "지난주에서 남은 ${bh}일을 마치면 이번 주 말씀으로 이어집니다.")
# 앱은 한 묶음 안에서만 이름이 통하므로 둘 다 그 안에 넣는다. 규칙은 첫 화면을 그리기 전에, 상황 만들기는 맨 뒤에
rule, case = (HERE / 'week.js').read_text().split('/* 상황 만들기와 날짜 옮기기', 1)
swap("function anchor(){", rule + "function anchor(){")
k = h.index("\n}\n", h.index("window.EDEN={hold:"))
h = h[:k] + "\n/* 상황 만들기와 날짜 옮기기" + case + h[k:]
h += "<style>body.ui #uweek .wkn{white-space:normal;font-size:14px;line-height:19px;margin:-4px 0 0;opacity:1;text-wrap:balance;word-break:keep-all}body.ui #uweek .wh b{white-space:nowrap}body.ui #uweek .wh small{font-size:13px;font-weight:400;white-space:nowrap}@media(max-width:640px) and (max-height:640px){body.ui[data-tab=today]:not(.intro) #hero{flex-basis:78px}}body.ui #uweek .wd7 b{font-size:15px}body.ui #uweek .wd7 .lk b{opacity:.5}</style>\n"
(OUT / 'app.html').write_text(h)
(OUT / 'index.html').write_text((HERE / 'page.html').read_text())
