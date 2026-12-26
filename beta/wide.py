# 패드·컴퓨터 넓은 동산 + 메인 비율 맞춤 (index.html -> wide.html)
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:70],s.count(a));s=s.replace(a,b)
i=s.find('function gardenBG(){');j=s.find('\n}',i);g=s[i:j]
def gr(a,b,c=1):
    global g
    assert g.count(a)==c,(a[:70],g.count(a));g=g.replace(a,b)
gr('function gardenBG(){\n const trees=[[18,166,7],[34,170,5],[58,164,6],[318,162,6],[336,166,5],[364,160,7],[390,165,5],[120,170,4],[276,168,4]];',
 "function gardenBG(){const kw=WK,M=x=>+(200+(x-200)*kw).toFixed(1),X0=+(200-200*kw).toFixed(1),VW=+(400*kw).toFixed(1),ST=`translate(200 0) scale(${kw} 1) translate(-200 0)`,SX=M(345);\n const trees=[[18,166,7],[34,170,5],[58,164,6],[318,162,6],[336,166,5],[364,160,7],[390,165,5],[120,170,4],[276,168,4]].map(([x,y,r])=>[M(x),y,r]);if(kw>1.05){const L=200*kw-200;for(let q=0;q<Math.round(L/22);q++){const f=(q+.5)/Math.round(L/22);trees.push([+(X0+f*L*.95).toFixed(1),162+(q*7)%10,4+(q*5)%4]);trees.push([+(400+L-f*L*.95).toFixed(1),161+(q*5)%11,4+(q*3)%4])}}")
gr("const tufts=[];for(let i=0;i<70;i++){const x=(i*53)%400,",
   "const tufts=[];for(let i=0;i<Math.round(70*kw);i++){const x=+(X0+((i*53)%400)*kw+(i%7)).toFixed(1),")
gr("const dots=[];for(let i=0;i<46;i++){const x=(i*71+13)%400,",
   "const dots=[];for(let i=0;i<Math.round(46*kw);i++){const x=+(X0+((i*71+13)%400)*kw+(i%5)).toFixed(1),")
gr('cx="345" cy="46" r="150"','cx="${SX}" cy="46" r="${150*Math.min(kw,1.6)}"')
gr('<rect width="400" height="300" fill="url(#gsky)"/>\n<rect width="400" height="300" fill="url(#gsun)"/>',
   '<rect x="${X0}" width="${VW}" height="300" fill="url(#gsky)"/>\n<rect x="${X0}" width="${VW}" height="300" fill="url(#gsun)"/>')
gr('<path d="M345 46L${-40+k*70} 300L${-10+k*70} 300Z"/>','<path d="M${SX} 46L${M(-40+k*70)} 300L${M(-10+k*70)} 300Z"/>')
gr('<circle cx="345" cy="46" r="20" fill="#ffe27a"/><circle cx="345" cy="46" r="15" fill="#fff0b0"/>',
   '<circle cx="${SX}" cy="46" r="20" fill="#ffe27a"/><circle cx="${SX}" cy="46" r="15" fill="#fff0b0"/>')
gr('[[66,40,1],[236,28,.8],[160,14,.6]].map(([x,y,s])=>','[[66,40,1],[236,28,.8],[160,14,.6]].concat(kw>1.3?[[M(-60),22,.7],[M(470),30,.75]]:[]).map(([x,y,s])=>(x=M(x),0)||')
gr('<path d="M0 166L36 138','<g transform="${ST}"><path d="M0 166L36 138')
gr('T400 164V220H0Z" fill="#8fbf8a" opacity=".85"/>','T400 164V220H0Z" fill="#8fbf8a" opacity=".85"/></g>')
gr('<path d="M0 186Q70 162','<g transform="${ST}"><path d="M0 186Q70 162')
gr('fill="#b4e08a" opacity=".4"/>','fill="#b4e08a" opacity=".4"/></g>')
gr('<path d="M28 188C20','<g transform="translate(${M(43)-43} 0)"><path d="M28 188C20')
gr('42 179 36 178Z" fill="#c2bcb2"/>','42 179 36 178Z" fill="#c2bcb2"/></g>')
gr('<path d="M361 257C','<g transform="translate(${M(379)-379} 0)"><path d="M361 257C')
gr('375 241 368 243Z" fill="#c2bcb2"/>','375 241 368 243Z" fill="#c2bcb2"/></g>')
gr('<rect width="400" height="300" fill="url(#gglow)"/>','<rect x="${X0}" width="${VW}" height="300" fill="url(#gglow)"/>')
gr('<path d="M194 210C182','<g transform="${ST}"><path d="M194 210C182')
gr("+(i%2?el(x-1,y-12,1,2.6,'#7a4a28'):'')).join('')}","+(i%2?el(x-1,y-12,1,2.6,'#7a4a28'):'')).join('')}</g>")
s=s[:i]+g+s[j:]
# 스티커 위치: 나무에 붙은 것은 그대로, 나머지는 넓어진 만큼 퍼짐
rep("function stickerPlace(name,i,mode){let [x,y,s0,fl,base]=POS[name];",
    "let WK=1;const WTREE=new Set(['유자','살구','석류','대추야자','사과','무화과','복숭아','오디','포도','올리브','산딸기','체리','참새','꾀꼬리','부엉이','원숭이','다람쥐','장수풍뎅이']);\nfunction stickerPlace(name,i,mode){let [x,y,s0,fl,base]=POS[name];if(WK!==1&&!WTREE.has(name))x=+(200+(x-200)*WK).toFixed(1);")
rep("$('#gbg').innerHTML=gardenBG()+'<defs>","const paintBG=()=>{$('#gbg').innerHTML=gardenBG()+'<defs>")
rep('<rect x="-60" y="293" width="520" height="60" fill="url(#gstrip)"/>\';',
    '<rect x="\'+(200-260*WK)+\'" y="293" width="\'+(520*WK)+\'" height="60" fill="url(#gstrip)"/>\'};paintBG();')
rep("$('#gsvg').setAttribute('viewBox',S.resolved?'0 0 400 344':'0 0 400 300');",
    "{const hr=$('#hero'),W0=hr.clientWidth||innerWidth,H0=Math.max(260,Math.min(W0*.75,innerHeight*.68)),nk=S.resolved&&innerWidth>=641?Math.max(1,W0/H0*344/400):1;if(Math.abs(nk-WK)>.004){WK=+nk.toFixed(3);paintBG()}}$('#gsvg').setAttribute('viewBox',S.resolved?`${(200-200*WK).toFixed(1)} 0 ${(400*WK).toFixed(1)} 344`:'0 0 400 300');")
# 메인 정보: 아이패드 세로 화면 비율 그대로 넓은 화면에 맞춤
rep("const hot=window.claude?.hot;",
    "{const mz=()=>{const m=document.querySelector('main');if(!m)return;const z=innerWidth>=901?innerWidth/820:1;m.style.zoom=z===1?'':z.toFixed(3)};mz();let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{mz();if(typeof renderGarden==='function'&&S.resolved)renderGarden()},200)})}\nconst hot=window.claude?.hot;")
open(dst,'w').write(s)
print('ok')
