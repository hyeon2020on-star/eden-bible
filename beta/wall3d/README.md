만들기: npm i three esbuild 뒤 npx esbuild main.js --bundle --minify --format=iife --outfile=wall3d.js

## 두 번째 구도 (main2.js, v2/index.html)
지평선까지 펼친 동산, 좌우 끝까지 이어진 성벽, 여섯 장면. 묶기:
`npx esbuild main2.js --bundle --minify --format=iife --loader:.json=json --outfile=v2/wall2.js` 뒤 `atlas.webp`를 v2에 함께 둔다.

## 마지막 시험판 (main3.js, v3/index.html)
앱에서 일어나는 상황별로 장면이 나온다. 묶는 법은 위와 같고 파일 이름만 main3.js, v3/wall3.js.

## 운영 앱에 들어간 것 (app.js → 루트 wall3/wall.js)
three와 esbuild가 있는 폴더에 app.js, stk.json을 두고 묶는다:
`npx esbuild app.js --bundle --minify --format=iife --loader:.json=json --outfile=<저장소>/wall3/wall.js`
고친 뒤에는 beta/ui/ui.js의 W3V를 하나 올린다. 언제 어떤 장면을 보일지는 ui.js의 "말씀 성벽(입체)" 부분에 있다.
