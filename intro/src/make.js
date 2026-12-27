/* 그림책 묶기: node make.js → intro/book.js. 인용 구절이 bible.js와 다르면 멈춘다. */
const fs=require('fs'),path=require('path'),D=__dirname+'/',ROOT=process.argv[2]||path.join(D,'../..');
const rd=f=>fs.readFileSync(D+f,'utf8'),BIBLE=new Function(fs.readFileSync(ROOT+'/bible.js','utf8')+';return BIBLE')();
const html=fs.readFileSync(ROOT+'/index.html','utf8'),i0=html.indexOf('const BOOKS=')+12,NB=new Function('return '+html.slice(i0,html.indexOf('];',i0)+1))().map(x=>x[0]);
const AB=[...'창출레민신수삿룻',...'삼상 삼하 왕상 왕하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말 마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계'.split(' ')];
let ok=0;const bad=[],look=(b,c,v,t)=>{(BIBLE[b]?.[c-1]?.[v-1]||'').includes(t)?ok++:bad.push([NB[b],c,v,t])};
const ref=(r,t)=>{const m=r.match(/^(\D+) (\d+):(\d+)$/),b=AB.indexOf(m[1]);look(b,+m[2],+m[3],t);return[`${NB[b]} ${m[2]}:${m[3]}`,b]};
const end=t=>/(라|다|냐|까|오|자|구나|도다|소서|노니|지어다|함이요|뿐이라)$/.test(t)?t:t+'…';
const BK=new Function(rd('data.js')+';return BK')();
for(const B of BK){for(const p of B.P){const[n,r]=p.q[0].split(' '),[c,v]=r.split(':');look(NB.indexOf(n),+c,+v,p.q[1]);p.q[1]=end(p.q[1]);p.b=p.b.map(b=>{b[4]&&look(...b[4].split(' ').map(Number),b[0]);return b.slice(0,4)})}B.S=B.S.map(x=>x[1])}
const bk=(id,sub,[a,b,t,p1,p2,r,v],P,S)=>BK.push({id,name:NB[id],sub,P:[{s:[a,b],t,x:[p1,p2],q:[ref(r,v)[0],end(v)],b:[]},...P.map(([s,t,p1,p2,r,v,bt,x,y,k,br])=>{bt&&ref(br,bt);return{s,t,x:[p1,p2],q:[ref(r,v)[0],end(v)],b:bt?[[bt,x,y,k]]:[]}})],S});
new Function('bk',rd('b1.js')+rd('b2.js')+rd('b3.js'))(bk);BK.sort((a,b)=>a.id-b.id);
console.log('권',BK.length,'구절 일치',ok,'다름',bad.length,bad);if(bad.length||BK.length!==66)process.exit(1);
fs.writeFileSync(ROOT+'/intro/book.js','/* 만들어진 파일: intro/src/make.js가 묶는다. 직접 고치지 말 것 */\n(()=>{const ART='+rd('art.json')+';\n'+rd('scenes.js')+rd('props.js')+'const BK='+JSON.stringify(BK)+';\n'+rd('run.js')+'})();\n');
console.log('쪽',BK.reduce((a,b)=>a+b.P.length+2,0),'크기',fs.statSync(ROOT+'/intro/book.js').size);
