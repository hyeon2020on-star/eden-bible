/* 결심 버튼: 보물 빛 + 웅장한 효과음 · window.TREASURE(버튼) */
(function(){
const css=`#trfx{position:fixed;inset:0;z-index:150;pointer-events:none;overflow:hidden}
#trfx .tg{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:radial-gradient(circle,#fffbe8 0,#ffe48a 18%,rgba(255,196,60,.55) 38%,rgba(255,170,40,0) 70%);animation:trg 2.6s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes trg{0%{transform:scale(1);opacity:0}8%{opacity:1}35%{transform:scale(70);opacity:.9}100%{transform:scale(120);opacity:0}}
#trfx .tr{position:absolute;width:260vmax;height:260vmax;margin:-130vmax 0 0 -130vmax;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,226,140,.38) 0deg 3deg,rgba(255,230,150,0) 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 8%,transparent 30%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 8%,transparent 30%);animation:trr 2.8s ease-out forwards}
@keyframes trr{0%{transform:scale(.05) rotate(0);opacity:0}15%{opacity:1}55%{opacity:.7}100%{transform:scale(1) rotate(30deg);opacity:0}}
#trfx .tf{position:absolute;inset:0;background:#fff8dc;opacity:0;animation:trf 1.5s ease-out .18s forwards}
@keyframes trf{0%{opacity:0}12%{opacity:.45}100%{opacity:0}}
#trfx i{position:absolute;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);border-radius:50%;background:radial-gradient(circle,#fff 0,#ffe27a 40%,rgba(255,200,60,0) 70%);animation:trp var(--d) cubic-bezier(.15,.6,.35,1) var(--w) forwards;opacity:0}
#trfx i.st{border-radius:0;background:none}#trfx i.st:before{content:"✦";position:absolute;inset:0;display:grid;place-items:center;color:#fff3b0;font-size:var(--s);text-shadow:0 0 8px #ffd34d}
@keyframes trp{0%{transform:translate(0,0) scale(.3);opacity:0}10%{opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1);opacity:0}}
.trbtn{animation:trb .9s ease-out!important;box-shadow:0 0 0 0 rgba(255,215,90,.9),0 0 60px 20px rgba(255,210,80,.8)!important}
@keyframes trb{0%{transform:scale(1)}20%{transform:scale(.92)}55%{transform:scale(1.12)}100%{transform:scale(1)}}`;
let st;function ensure(){if(st)return;st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}
function sound(){try{const A=new (window.AudioContext||window.webkitAudioContext)();A.resume&&A.resume();const t0=A.currentTime+.03,sr=A.sampleRate;
 const comp=A.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;const master=A.createGain();master.gain.value=.35;master.connect(comp).connect(A.destination);
 /* 잔향 */const L=Math.floor(sr*2.6),ir=A.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let k=0;k<L;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/L,3)}
 const rv=A.createConvolver();rv.buffer=ir;const wet=A.createGain();wet.gain.value=.45;rv.connect(wet).connect(master);
 const bus=A.createGain();bus.connect(master);bus.connect(rv);
 /* 팀파니 */const tim=(t,f,g)=>{const o=A.createOscillator(),og=A.createGain();o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.12);og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(g,t+.01);og.gain.exponentialRampToValueAtTime(.001,t+1.6);o.connect(og).connect(bus);o.start(t);o.stop(t+1.7)};
 tim(t0,55,.9);tim(t0+.22,55,.6);tim(t0+.36,73,.8);
 /* 금관 화음 (C-G-C-E-G) 부풀어 오름 */const brass=(f,t,d,g)=>{[0,-6,6].forEach(dt=>{const o=A.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;const lp=A.createBiquadFilter();lp.type='lowpass';lp.Q.value=1;lp.frequency.setValueAtTime(400,t);lp.frequency.linearRampToValueAtTime(2600,t+.5);lp.frequency.linearRampToValueAtTime(1200,t+d);const og=A.createGain();og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(g,t+.35);og.gain.setValueAtTime(g,t+d-.9);og.gain.linearRampToValueAtTime(0,t+d);o.connect(lp).connect(og).connect(bus);o.start(t);o.stop(t+d+.05)})};
 const tb=t0+.36;[65.4,98,130.8,164.8,196].forEach((f,i)=>brass(f,tb,3.2,.05));[261.6,329.6,392].forEach(f=>brass(f,tb+.5,2.7,.035));
 /* 보물 반짝 소리 (위로 올라가는 종) */[1046.5,1318.5,1568,2093,2637,3136].forEach((f,i)=>{const t=t0+.45+i*.075,o=A.createOscillator(),og=A.createGain();o.type='sine';o.frequency.value=f;og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.09,t+.01);og.gain.exponentialRampToValueAtTime(.001,t+1.8);o.connect(og).connect(bus);o.start(t);o.stop(t+1.9)});
 /* 빛이 퍼지는 바람 소리 */const n=Math.floor(sr*2),nb=A.createBuffer(1,n,sr),nd=nb.getChannelData(0);for(let k=0;k<n;k++)nd[k]=Math.random()*2-1;const ns=A.createBufferSource();ns.buffer=nb;const bp=A.createBiquadFilter();bp.type='bandpass';bp.Q.value=.8;bp.frequency.setValueAtTime(600,t0+.3);bp.frequency.exponentialRampToValueAtTime(5000,t0+1.6);const ng=A.createGain();ng.gain.setValueAtTime(0,t0+.3);ng.gain.linearRampToValueAtTime(.12,t0+.9);ng.gain.linearRampToValueAtTime(0,t0+2.2);ns.connect(bp).connect(ng).connect(bus);ns.start(t0+.3);
 setTimeout(()=>A.close&&A.close(),6000)}catch(e){}}
window.TREASURE=function(btn){ensure();sound();const r=btn.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 btn.classList.add('trbtn');setTimeout(()=>btn.classList.remove('trbtn'),900);
 const fx=document.createElement('div');fx.id='trfx';const at=`left:${cx}px;top:${cy}px`;
 let h=`<div class="tr" style="${at}"></div><div class="tg" style="${at}"></div><div class="tf"></div>`;
 for(let k=0;k<60;k++){const a=Math.random()*6.283,d=120+Math.random()*Math.max(innerWidth,innerHeight)*.55,s=8+Math.random()*(k%4?12:22);
  h+=`<i class="${k%3?'':'st'}" style="${at};--s:${s}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d-80}px;--d:${1.4+Math.random()*1.4}s;--w:${.1+Math.random()*.5}s"></i>`}
 fx.innerHTML=h;document.body.appendChild(fx);setTimeout(()=>fx.remove(),3400)};
})();
