"""ui.css와 ui.js를 운영 index.html의 정해진 자리에 다시 채운다: python3 beta/ui/apply.py

화면을 고칠 때는 ui.css, ui.js를 고치고 이 파일을 돌린 뒤 배포한다. index.html 안의 그 부분은 직접 고치지 않는다.
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent
INDEX = HERE.parent.parent / 'index.html'


def fill(html, start, end, body):
    i = html.index(start) + len(start)
    return html[:i] + body + html[html.index(end, i):]


html = INDEX.read_text()
html = fill(html, '/*ui.js 시작*/', '/*ui.js 끝*/', '\n' + (HERE / 'ui.js').read_text())
html = fill(html, '<style id="uicss">', '</style>', '\n' + (HERE / 'ui.css').read_text())
INDEX.write_text(html)
