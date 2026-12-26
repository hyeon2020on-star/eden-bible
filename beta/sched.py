# 읽기 일정(밤 10시 열림·하루 최대 2일치 따라잡기) 베타: index.html -> sched.html (가족 서버 없이 시험용)
import sys,re
src,dst=sys.argv[1],sys.argv[2];PROD=len(sys.argv)>3 and sys.argv[3]=='prod'
s=open(src).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:70],s.count(a));s=s.replace(a,b)
# 1) 일정 계산
rep("const nextDay=()=>{for(let i=0;i<PLAN.length;i++)if(!dayDone(i))return i;return PLAN.length-1};",
"""const nextDay=()=>{for(let i=0;i<PLAN.length;i++)if(!dayDone(i))return i;return PLAN.length-1};
const NOWD=()=>window.__simT?new Date(window.__simT+(Date.now()-window.__simT0)):new Date();const SD=864e5,d0=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
const ymd2=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const rdKey=()=>ymd2(new Date(NOWD().getTime()+2*3600e3));
const monOf=d=>{const x=d0(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return x};
function anchor(){if(window.__simStart)return monOf(new Date(window.__simStart+'T00:00:00'));if(S.startMon)return monOf(new Date(S.startMon+'T00:00:00'));const a1=monOf(new Date((S.resolvedAt||ymd2(new Date()))+'T00:00:00'));if(!S.resolved)return a1;const today=d0(new Date(NOWD().getTime()+2*3600e3)),f=nextDay(),ci=Math.round((today-a1)/SD);let a=a1;if(f>ci){a=monOf(new Date(today.getTime()-f*SD))}S.startMon=ymd2(a);try{saveNow()}catch(e){}return a}
function calIdx(){return Math.max(0,Math.round((d0(new Date(NOWD().getTime()+2*3600e3))-anchor())/SD))}
function doneToday(){return ((S.dt||{})[rdKey()]||[]).length}
function behindN(){return Math.max(0,calIdx()-nextDay()+(dayDone(nextDay())?0:1))}
function dayLock(n){if(n==null||n>=PLAN.length||dayDone(n)||!S.resolved)return null;const ci=calIdx(),f=nextDay();if(n>f)return{why:'order',n};if(n>ci){const u=new Date(anchor().getTime()+n*SD);u.setHours(u.getHours()-2);return{why:'cal',until:u,n}}if(doneToday()>=2){const u=d0(new Date(NOWD().getTime()+2*3600e3));u.setHours(22);return{why:'max',until:u,n}}return null}
function whenTxt(u){const now=NOWD(),t=d0(now),ud=d0(u),dd=Math.round((ud-t)/SD),hm=(u.getHours()===22&&u.getMinutes()===0)?'밤 10시':u.getHours()+'시';return (dd<=0?'오늘 ':dd===1?'내일 ':(u.getMonth()+1)+'월 '+u.getDate()+'일 ')+hm}
function leftTxt(u){const ms=Math.max(0,u-NOWD()),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);return h?h+'시간 '+m+'분':m+'분'}
function lockMsg(L){if(!L)return '';if(L.why==='max')return `<b>🌙 오늘은 여기까지!</b><p>따라잡는 동안에는 하루 최대 2일치까지 읽을 수 있어요.<br>${L.n+1}일차는 <b>${whenTxt(L.until)}</b>부터 읽을 수 있어요.</p><div class="lkc">남은 시간 ${leftTxt(L.until)}</div>`;if(L.why==='cal')return `<b>🌙 오늘의 말씀을 마쳤습니다</b><p>${L.n+1}일차는 <b>${whenTxt(L.until)}</b>에 열립니다.</p><div class="lkc">남은 시간 ${leftTxt(L.until)}</div><p>더 읽고 싶은 마음, 오늘 말씀 안에서 한 번 더 머물러 보세요.</p>`;return '<b>앞의 읽기를 먼저 마쳐 주세요</b>'}
function lockPop(L){let m=document.getElementById('lkm');if(!m){m=document.createElement('div');m.id='lkm';document.body.appendChild(m)}m.innerHTML=`<div class="lkb">${lockMsg(L)}<div class="lkbs"><button data-lk="story">📚 이야기 책</button><button data-lk="my">✨ 나의 구절</button><button data-lk="x" class="ok">확인</button></div></div>`;m.classList.add('on');m.onclick=e=>{const b=e.target.closest('[data-lk]');if(e.target===m||b){m.classList.remove('on');if(b&&b.dataset.lk==='story'){closeReaderIf();openStory()}if(b&&b.dataset.lk==='my'){closeReaderIf();document.getElementById('myList')?.scrollIntoView({behavior:'smooth',block:'center'})}}}}
function closeReaderIf(){if(document.querySelector('#reader.on'))closeReader()}""")
# 2) 하루를 마친 날짜 기록
rep("const first=U.n!=null&&!dayDone(U.n);if(U.n!=null&&first)S.dd.push(U.n);",
    "const first=U.n!=null&&!dayDone(U.n);if(U.n!=null&&first){S.dd.push(U.n);const dt=S.dt||(S.dt={}),rk=rdKey();dt[rk]=(dt[rk]||[]).concat(U.n);Object.keys(dt).sort().slice(0,-10).forEach(k=>delete dt[k])}")
# 3) 마침 창: 독려 / 잠김 안내
rep('<p id="doneTxt">오늘 분량을 모두 읽었어요.</p>','<p id="doneTxt">오늘 분량을 모두 읽었어요.</p><div id="doneLk"></div>')
rep("setTimeout(()=>$('#done').classList.add('on'),500)}",
    "{const dl=$('#doneLk');dl.innerHTML='';dl.className='';if(U.n!=null&&nx){const L=dayLock(U.n+1),bh=behindN();if(L){$('#nextCh').style.display='none';dl.className='lk';dl.innerHTML=lockMsg(L)+(L.why==='cal'&&doneToday()>=2&&S.dt&&!S.caught?(S.caught=1,save(),'<p class=\"cg\">🎉 따라잡기 완료! 이제 가족과 같은 날 같은 말씀을 읽어요.</p>'):'')}else if(bh>0){dl.className='enc';dl.innerHTML=`<b>🌿 조금 더 읽어 볼 수 있어요</b><p>한 분량만 더 읽으면 가족과 같은 날짜에 하루 더 가까워집니다.<br><small>남은 따라잡기 ${bh}일치 · 오늘 ${doneToday()} / 2</small></p>`;$('#nextCh').textContent=`📖 한 분량 더 읽기 (${U.n+2}일차)`}}}setTimeout(()=>$('#done').classList.add('on'),500)}")
# 4) 여는 곳마다 잠김 확인
rep("$('#nextCh').addEventListener('click',e=>{const k=e.target.dataset.k;if(!k)return;if(k[0]==='d'){const nd=+k.slice(1);",
    "$('#nextCh').addEventListener('click',e=>{const k=e.target.dataset.k;if(!k)return;if(k[0]==='d'){const nd=+k.slice(1);{const L=dayLock(nd);if(L){lockPop(L);return}}")
rep("if(nd>ND&&!dayDone(nd)){warn('아직 열리지 않은 날입니다');return}",
    "if(nd>ND&&!dayDone(nd)){warn('아직 열리지 않은 날입니다');return}{const L=dayLock(nd);if(L){lockPop(L);return}}")
rep("$('#go').addEventListener('click',()=>{const T=U.n!=null?U.n:nextDay();",
    "$('#go').addEventListener('click',()=>{const T=U.n!=null?U.n:nextDay();if(VD==null&&U.n!=null){const L=dayLock(U.n);if(L){lockPop(L);return}}")
rep("function openCh(){const o=new Set(),nd=nextDay();for(let i=0;i<=nd;i++)",
    "function openCh(){const o=new Set(),nd=nextDay(),lim=dayLock(nd)?nd-1:nd;for(let i=0;i<=lim;i++)")
rep("function renderHome(){","let lkT=0;function lockPaint(){clearTimeout(lkT);if(VD!=null||U.n==null)return;const L=dayLock(U.n),g=$('#go');if(!L)return;g.textContent=L.why==='max'?'🌙 오늘은 여기까지':'🔒 '+whenTxt(L.until)+' 열림';$('#ptext').textContent=L.why==='max'?'하루 최대 2일치 · '+whenTxt(L.until)+'에 다음 말씀':whenTxt(L.until)+'에 열립니다 · 남은 시간 '+leftTxt(L.until);if(L.until)lkT=setTimeout(()=>renderHome(),Math.min(6e4,Math.max(1e3,L.until-NOWD()+500)))}\nfunction renderHome(){setTimeout(lockPaint,0);")
# 5) 스타일
rep('<style id="darkfx">\n','<style id="darkfx">\n#doneLk.enc,#doneLk.lk{border-radius:16px;padding:12px 14px;text-align:center;line-height:1.55}#doneLk.enc{background:rgba(47,107,69,.1);border:1px solid rgba(47,107,69,.3)}#doneLk.lk{background:#fffdf6;border:2px solid #e9c46a}#doneLk>b,#lkm .lkb>b{font-family:"Gowun Batang",serif;font-size:18px;display:block}#doneLk p,#lkm p{margin:4px 0;font-size:14px}.lkc{font-size:21px;font-weight:700;color:#2f6b45;margin:6px 0}.cg{color:#b4762a;font-weight:700}#lkm{position:fixed;inset:0;z-index:120;background:rgba(10,20,14,.55);display:none;place-items:center;padding:16px}#lkm.on{display:grid}#lkm .lkb{background:#fffdf6;color:#1d2a20;border-radius:20px;padding:18px;max-width:380px;width:100%;text-align:center;border:2px solid #e9c46a}.lkbs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:12px}.lkbs button{border:0;border-radius:12px;padding:9px 4px;background:#f3efe2;font:inherit;font-size:13px;cursor:pointer}.lkbs .ok{background:#2f6b45;color:#fff}\n')
# 6) 시험용: 가족 서버 끄고 별도 저장, 시험 패널
if not PROD:
  s=re.sub(r'<script type="module">.*?</script>','<script>/* 시험판: 가족 서버 연결 없음 */</script>',s,count=1,flags=re.S)
  rep("const KEY='eden-family-v1';","const KEY='eden-sched-beta';")
  rep("function rtFree(pp){return ","function rtFree(pp){if(window.__fast)return true;return ")
  panel = r'''<div id="simp" style="position:fixed;left:8px;bottom:8px;z-index:400;background:rgba(20,32,24,.94);color:#fff;border-radius:14px;padding:10px 12px;font:13px/1.5 'Gowun Dodum',sans-serif;max-width:300px;box-shadow:0 6px 20px rgba(0,0,0,.35)">
  <b style="font-size:14px">🧪 일정 시험 패널</b> <button id="simx" style="float:right;background:none;border:0;color:#fff;font-size:16px">–</button>
  <div id="simb"><label>결심한 날 <input type="date" id="simS"></label><br><label>지금 시각 <input type="datetime-local" id="simN"></label><br>
  <label><input type="checkbox" id="simF" checked> 읽기 시간 제한 끄기(빠른 시험)</label><br>
  <button id="simA" style="margin-top:4px">적용</button> <button id="simR">기록 처음부터</button> <button id="simP">+1시간</button> <button id="simD">+1일</button>
  <div id="simI" style="margin-top:6px;opacity:.85"></div></div></div>
  <script>(function(){const $=q=>document.querySelector(q),ss=sessionStorage;const pad=n=>String(n).padStart(2,'0');const lo=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
  function load(){const st=ss.getItem('simS')||'2026-12-31',nw=ss.getItem('simN')||'2026-12-31T09:00';window.__simStart=st;window.__simT=Date.parse(nw);window.__simT0=+(ss.getItem('simT0')||Date.now());window.__fast=ss.getItem('simF')!=='0';$('#simS').value=st;$('#simF').checked=window.__fast;tick()}
  function tick(){const n=new Date(window.__simT+(Date.now()-window.__simT0));$('#simN').value=lo(n);try{const E=window.EDEN;if(E&&E.sched)$('#simI').innerHTML=E.sched()}catch(e){}}
  function apply(nw){ss.setItem('simS',$('#simS').value);ss.setItem('simN',nw||$('#simN').value);ss.setItem('simT0',String(Date.now()));ss.setItem('simF',$('#simF').checked?'1':'0');load();const E=window.EDEN;if(E&&E.S){E.S.resolvedAt=$('#simS').value;E.rerender()}}
  $('#simA').onclick=()=>apply();$('#simP').onclick=()=>{const n=new Date(Date.parse($('#simN').value)+36e5);apply(lo(n))};$('#simD').onclick=()=>{const n=new Date(Date.parse($('#simN').value)+864e5);apply(lo(n))};
  $('#simR').onclick=()=>{localStorage.removeItem('eden-sched-beta');ss.setItem('simReset','1');location.reload()};$('#simx').onclick=()=>{const b=$('#simb');b.hidden=!b.hidden};
  load();setInterval(tick,5000);addEventListener('load',()=>setTimeout(()=>{window.bootOff&&bootOff();const E=window.EDEN;if(E&&E.S&&!E.S.resolved){E.S.resolved=true;E.S.guided=true;E.S.resolvedAt=$('#simS').value;E.rerender()}document.getElementById('bootc')?.remove();tick()},800))})();</script>
  </body>'''
  rep('</body>',panel)
rep("get S(){return S},","get S(){return S},rerender:()=>{save();renderHome();renderGarden()},sched:()=>{const a=anchor(),f=nextDay();return '기준 월요일 '+(a.getMonth()+1)+'/'+a.getDate()+' · 달력상 오늘 칸 <b>'+(calIdx()+1)+'일차</b><br>다음 읽을 날 '+(f+1)+'일차 · 오늘 읽음 '+doneToday()+' · 따라잡기 '+behindN()+'일치'},")
open(dst,'w').write(s);print('ok')
