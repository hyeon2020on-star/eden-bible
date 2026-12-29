"""본문(bible.js)을 고친 뒤 돌린다: python3 beta/speed/bible.py

index.html에는 권마다 장의 절 수(BN)와 본문 파일의 지문(BV)만 들어 있다. 본문은 지문이 같으면 기기에 담아 둔 것을 쓰고,
지문이 바뀌면 새로 받는다. 그래서 본문을 고치고 이 파일을 돌리지 않으면 가족들 기기에 새 본문이 가지 않는다.
"""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
src = (ROOT / 'bible.js').read_bytes()
text = src.decode()
assert text.startswith('const BIBLE=') and text.rstrip().endswith('];')
books = json.loads(text[len('const BIBLE='):].rstrip().rstrip(';'))
counts = json.dumps([[len(c) for c in b] for b in books], separators=(',', ':'))
html = (ROOT / 'index.html').read_text()
html, a = re.subn(r"/\*BV\*/'[^']*'", "/*BV*/'%s'" % hashlib.sha256(src).hexdigest()[:12], html)
html, b = re.subn(r'/\*BN\*/\[.*?\]\]', lambda _: '/*BN*/' + counts, html)
assert a == b == 1, (a, b)
(ROOT / 'index.html').write_text(html)
