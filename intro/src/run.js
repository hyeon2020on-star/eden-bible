/* 성벽의 완성된 벽돌을 누르면 열리는 개론 그림책 */
const css=`#ibk{--gd:#12291f;--pp:#fbf4e2;--ik:#33281c;--sb:#75624a;position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:radial-gradient(circle at 50% 30%,#24493a,var(--gd) 75%);padding:env(safe-area-inset-top) 0 calc(env(safe-area-inset-bottom)*.55);color:#f3ecd8;font-family:'Gowun Dodum',sans-serif;word-break:keep-all;overflow-wrap:anywhere;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#ibk *{box-sizing:border-box;margin:0}#ibk.on{display:flex;animation:ibin .35s ease-out}@keyframes ibin{from{opacity:0;transform:scale(.94)}}
#ibk button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;box-shadow:none;padding:0;width:auto}#ibk button:focus-visible{outline:3px solid #e9c46a;outline-offset:-3px}
#ibk .ib-top{display:flex;align-items:center;justify-content:space-between;height:46px;padding:0 6px 0 16px;flex:none}#ibk .ib-top b{font:700 17px 'Gowun Batang',serif}#ibk .ib-top button{width:44px;height:44px;font-size:26px}
#ibk .ib-st{flex:1;position:relative;min-height:0;perspective:1800px;margin:0 10px;touch-action:pan-y}
#ibk .ib-pg{position:absolute;inset:0;background:var(--pp);color:var(--ik);border-radius:6px 12px 12px 6px;overflow:hidden;display:flex;flex-direction:column;transform-origin:left center;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 8px 24px #0006}
#ibk .ib-pg::before{content:'';position:absolute;inset:0 auto 0 0;width:14px;background:linear-gradient(90deg,#5a421f38,transparent);z-index:3;pointer-events:none}
#ibk .ib-pic{position:relative;flex:none;width:100%;aspect-ratio:4/3;overflow:hidden}#ibk .ib-fr{position:relative;container-type:inline-size;width:100%;aspect-ratio:4/3}#ibk .ib-fr>svg{display:block;width:100%;height:100%;transform-origin:50% 60%}
#ibk .ib-b{position:absolute;transform:translate(-50%,-50%);width:max-content;max-width:52cqw;padding:.45em .8em;border-radius:1.1em;background:#fffdf5;color:#2e2417;font-size:max(13px,3.5cqw);line-height:1.4;text-align:center;box-shadow:0 2px 5px #0004;text-wrap:balance}
#ibk .ib-b.s::after{content:'';position:absolute;left:50%;top:calc(100% - 1px);border:.5em solid transparent;border-top:.75em solid #fffdf5;border-bottom:0;transform:translateX(-50%)}
#ibk .ib-b.g{background:#fff3c9f0;border:2px solid #d9a441;font-family:'Gowun Batang',serif;font-weight:700;max-width:76cqw;box-shadow:0 0 22px #ffe9a0b0}#ibk .ib-b.l{background:#2c2015d9;color:#fbf0d2;border-radius:.5em;font-size:max(12px,3cqw);max-width:62cqw}
#ibk .ib-tx{flex:1;min-height:0;overflow:auto;padding:14px 20px 14px 24px;display:flex;flex-direction:column}#ibk .ib-tx>div{margin:auto 0}
#ibk h2{font:700 20px/1.35 'Gowun Batang',serif;margin-bottom:8px;text-wrap:balance;color:inherit;text-align:left}#ibk .ib-tx p{font-size:16px;line-height:1.65;margin-bottom:7px;color:inherit}
#ibk .ib-q{border-left:3px solid #c9973d;padding:1px 0 1px 11px;margin-top:10px;font:400 15px/1.55 'Gowun Batang',serif;color:#5b4527}#ibk .ib-q small{display:block;font-size:13px;color:var(--sb);font-family:'Gowun Dodum'}
#ibk .cov .ib-pic{flex:1;aspect-ratio:auto;height:auto;min-height:0}#ibk .cov .ib-fr{height:100%;aspect-ratio:auto}#ibk .ib-ti{flex:none;position:relative;z-index:2;margin-top:-26px;padding:40px 22px 24px 26px;background:linear-gradient(transparent,#2a1d12 26px);color:#fff7e2}#ibk .ib-ti h2{font-size:clamp(34px,10.5vw,60px);margin:0 0 6px}#ibk .ib-ti p{font-size:17px;line-height:1.55}
#ibk dl{display:grid;gap:11px}#ibk dt{font-size:13.5px;color:#8a5a1c;font-weight:700}#ibk dd{margin:1px 0 0;font-size:15.5px;line-height:1.55}
#ibk .ib-nav{flex:none;height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 8px}#ibk .ib-nav button{min-width:72px;height:44px;font-size:16px}#ibk .ib-nav button:disabled{opacity:.25}#ibk .ib-nav span{font-size:15px;font-variant-numeric:tabular-nums;color:#cfdccb}
@media(min-width:700px){#ibk .ib-st{margin:0 auto;width:min(94vw,820px)}#ibk h2{font-size:28px}#ibk .ib-tx{padding:20px 44px}#ibk .ib-tx p{font-size:22px}#ibk .ib-q{font-size:20px}#ibk .ib-q small{font-size:15px}#ibk dt{font-size:16px}#ibk dd{font-size:21px}#ibk dl{gap:18px}}
@media(min-width:760px) and (orientation:landscape){#ibk .ib-st{width:min(94vw,1240px)}#ibk .ib-pg:not(.cov):not(.sum){flex-direction:row}#ibk .ib-pg:not(.cov):not(.sum) .ib-pic{width:56%;aspect-ratio:auto;height:100%;padding-left:20px;display:grid;place-items:center}#ibk .ib-pg:not(.cov) .ib-fr{border-radius:8px;overflow:hidden}#ibk .ib-tx{padding:20px 32px 20px 34px}#ibk h2{font-size:clamp(22px,2.5vw,30px)}#ibk .ib-tx p{font-size:clamp(16px,1.6vw,20px)}#ibk .sum .ib-tx>div{width:min(100%,860px);margin:auto}}
@media(max-height:480px){#ibk .ib-tx p{font-size:14.5px;line-height:1.5}#ibk h2{font-size:19px}#ibk .ib-q{font-size:14px;margin-top:4px}#ibk .ib-top{height:40px}#ibk .ib-nav{height:46px}#ibk .ib-tx{padding:8px 20px}#ibk dd{font-size:15px}#ibk dl{gap:8px}}
@media(max-width:699px) and (max-height:700px){#ibk .ib-tx{padding:9px 16px 9px 20px}#ibk .ib-tx p{font-size:16px;line-height:1.52;margin-bottom:5px}#ibk .ib-q{margin-top:6px;font-size:14.5px;line-height:1.48}#ibk h2{margin-bottom:5px}#ibk dd{font-size:15px;line-height:1.48}#ibk dl{gap:8px}}
#ibk .tw{animation:ibtw 2.6s ease-in-out infinite}#ibk .tw:nth-child(3n){animation-delay:-1.1s}@keyframes ibtw{50%{opacity:.25}}#ibk .now .ib-b{animation:ibpop .5s .35s cubic-bezier(.3,1.5,.6,1) both}#ibk .now .ib-b+.ib-b{animation-delay:.95s}@keyframes ibpop{from{opacity:0;transform:translate(-50%,-50%) scale(.6)}}#ibk .now .ib-fr>svg{animation:ibzz 9s ease-out both}@keyframes ibzz{from{transform:scale(1.05)}}
@media(prefers-reduced-motion:reduce){#ibk,#ibk *{animation:none!important}}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<section id="ibk" role="dialog" aria-modal="true" aria-label="개론 그림책"><div class="ib-top"><b></b><button aria-label="닫기">×</button></div><div class="ib-st"></div><div class="ib-nav"><button>‹ 이전</button><span></span><button>다음 ›</button></div></section>');
const R0=document.getElementById('ibk'),q=s=>R0.querySelector(s),ST=q('.ib-st'),[PV,NX]=R0.querySelectorAll('.ib-nav button');let B=null,n=0,busy=0,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 표지로 쓸 장면(P의 차례). 없으면 마지막 장면 */
const CV={2:1,3:1,5:1,6:3,8:3,10:2,13:1,14:3,15:2,16:3,17:1,24:1,40:2,46:2,51:3,53:3,56:1,59:2};
const draw=s=>Array.isArray(s)?SC.map(...s):SC[s]?SC[s]():scene(s);
const pic=(s,b,cov)=>`<div class="ib-pic"><div class="ib-fr"><svg viewBox="0 0 400 300" preserveAspectRatio="${cov||'xMid'}YMid ${cov?'slice':'meet'}" aria-hidden="true">${draw(s)}</svg>${b.map(([t,x,y,k])=>`<div class="ib-b ${k}" style="left:${x}%;top:${y}%">${t}</div>`).join('')}</div></div>`;
function page(i){const d=document.createElement('article'),L=B.P.length;d.className='ib-pg';
if(i===0){d.classList.add('cov');d.innerHTML=pic(B.P[CV[B.id]||L-1].s,[],B.id===0?'xMax':B.id===7?'xMin':'xMid')+`<div class="ib-ti"><h2>${B.name}</h2><p>${B.sub}</p></div>`}
else if(i>L){d.classList.add('sum');d.innerHTML=`<div class="ib-tx"><div><h2>하나님 나라 이야기 속의 ${B.name}</h2><dl>${B.S.map((b,k)=>`<div><dt>${['하나님 나라','언약','그리스도',B.id===65?'지금 우리는':'다음 이야기','함께 나눌 질문'][k]}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div>`}
else{const p=B.P[i-1];d.innerHTML=pic(p.s,p.b)+`<div class="ib-tx"><div><h2>${p.t}</h2>${p.x.map(t=>`<p>${t}</p>`).join('')}<div class="ib-q">${p.q[1]}<small>${p.q[0]}</small></div></div></div>`}
return d}
const fit=d=>d.querySelectorAll('.ib-b').forEach(b=>{const p=b.parentNode.clientWidth,h=b.parentNode.clientHeight,w=b.offsetWidth/2,x=parseFloat(b.style.left)/100*p,y=parseFloat(b.style.top)/100*h;b.style.left=Math.min(p-w-6,Math.max(w+8,x))+'px';b.style.top=Math.max(b.offsetHeight/2+5,y)+'px'});
const bar=()=>{const T=B.P.length+1;q('.ib-nav span').textContent=`${n+1} / ${T+1}`;PV.disabled=n<1;NX.textContent=n>=T?'덮기':'다음 ›'};
function go(k){if(busy)return;const T=B.P.length+1;if(k>T)return shut();if(k<0)return;const old=ST.lastElementChild,d=page(k),f=k>n;n=k;bar();
if(!old||calm()){ST.innerHTML='';ST.append(d);fit(d);d.classList.add('now');return}
busy=1;f?ST.prepend(d):ST.append(d);fit(d);d.classList.add('now');
const m=f?old:d,K=[{transform:'rotateY(0)',filter:'brightness(1)'},{transform:'rotateY(-96deg)',filter:'brightness(.6)'}],a=m.animate(f?K:K.reverse(),{duration:620,easing:'cubic-bezier(.45,.05,.4,1)',fill:'forwards'});
a.onfinish=()=>{old.remove();a.cancel();busy=0}}
let from=null;function shut(){R0.classList.remove('on');ST.innerHTML='';busy=0;from&&from.focus&&from.focus({preventScroll:true})}
q('.ib-top button').onclick=shut;PV.onclick=()=>go(n-1);NX.onclick=()=>go(n+1);
let sx=null,sy=0;const end=(x,y)=>{if(sx===null)return;const d=x-sx,v=y-sy;sx=null;if(Math.abs(d)>40&&Math.abs(d)>Math.abs(v)*1.3&&(d>0||n<=B.P.length))go(n+(d<0?1:-1))};
ST.addEventListener('pointerdown',e=>{if(!e.isPrimary)return sx=null;sx=e.clientX;sy=e.clientY});ST.addEventListener('pointerup',e=>end(e.clientX,e.clientY));ST.addEventListener('touchend',e=>{const t=e.changedTouches[0];end(t.clientX,t.clientY)});
['pointerdown','touchstart','touchmove','click'].forEach(t=>R0.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
addEventListener('keydown',e=>{if(!R0.classList.contains('on'))return;if(e.key==='ArrowRight')go(n+1);else if(e.key==='ArrowLeft')go(n-1);else if(e.key==='Escape')shut();else return;e.stopImmediatePropagation()},true);
window.edenIntro={open(i,el){B=BK.find(b=>b.id===i);if(!B)return false;from=el||null;n=0;busy=0;ST.innerHTML='';q('.ib-top b').textContent=B.name+' 그림책';R0.classList.add('on');go(0);return true},BK,go,shut,draw};
