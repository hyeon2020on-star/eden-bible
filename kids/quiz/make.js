/* 어린이 퀴즈 묶기: node kids/quiz/make.js → kids/quiz.js, 그리고 ui.js의 QN(퀴즈가 있는 날 수).
   근거 구절이 그날 본문 안에 있고 한 절 조각이 그날 읽는 시편·지혜서와 글자까지 같은지 본다. 다르면 멈춘다. */
const fs=require('fs'),path=require('path'),D=__dirname+'/',R=path.join(D,'../../'),rd=f=>fs.readFileSync(f,'utf8');
const B=new Function(rd(R+'bible.js')+';return BIBLE')(),days=JSON.parse(rd(R+'plans/어린이용읽기.json')).days;
const files=fs.readdirSync(D).filter(f=>/^w\d+(-\d+)?\.js$/.test(f)).sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1)));
const W=files.flatMap(f=>new Function(rd(D+f)+';return W')()),bad=[];
W.forEach((d,i)=>{const p=days[i],[b,x,y]=p[2],[wb,wc,wv,wt]=d.w,has=(k,c,v)=>B[k]?.[c-1]?.[v-1];
 if(!(wb===18?p[3].some(r=>r[0]===wc&&r[1]<=wv&&wv<=r[2]):p[4]&&p[4][0]===wb&&p[4][1]===wc))bad.push([i+1,'그날 읽는 곳이 아님',d.w]);
 if(!(has(wb,wc,wv)||'').includes(wt.join(' '))||wt.length!==3||new Set(wt).size!==3)bad.push([i+1,'조각 다름',d.w]);
 if(d.q.length!==2)bad.push([i+1,'이야기 문제는 둘']);
 d.q.forEach(q=>{if(q.r[0]<x||q.r[0]>y||q.r.slice(1).some(v=>!has(b,q.r[0],v)))bad.push([i+1,'범위 밖',q.r])})});
if(W.length%7)bad.push(['한 주가 차지 않음',W.length]);
console.log('날',W.length,'문제',bad);if(bad.length)process.exit(1);
const A=R+'intro/src/';
fs.writeFileSync(R+'kids/quiz.js','/* 만들어진 파일: kids/quiz/make.js가 묶는다. 직접 고치지 말 것 */\n(()=>{const ART='+rd(A+'art.json')+';\n'+rd(A+'scenes.js')+rd(A+'props.js')+'\n'+rd(D+'extra.js')+'\n{const s=document.createElement("style");s.textContent='+JSON.stringify(rd(D+'quiz.css'))+';document.head.append(s)}\n'+rd(D+'quiz.js')+'\nedenQuiz.days='+JSON.stringify(W)+';\n})();\n');
const U=R+'beta/ui/ui.js',u=rd(U),n=u.replace(/const QN = \d+;/,`const QN = ${W.length};`);if(!/const QN = \d+;/.test(u))throw Error('QN');fs.writeFileSync(U,n);
console.log('kids/quiz.js',Math.round(fs.statSync(R+'kids/quiz.js').size/1024)+'KB','QN',W.length);
