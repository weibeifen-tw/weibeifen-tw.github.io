(function(){'use strict';const root=document.querySelector('[data-eng-demo]');if(!root)return;const states={front:{w:100,h:67,label:'前視圖',desc:'前視圖保留寬度60 mm與高度40 mm。'},top:{w:100,h:50,label:'俯視圖',desc:'俯視圖保留寬度60 mm與深度30 mm。'},right:{w:50,h:67,label:'右側視圖',desc:'右側視圖保留深度30 mm與高度40 mm。'}};const base={front:'#b4c5d0',top:'#d6e0e6',right:'#91a6b6'};const buttons=root.querySelectorAll('[data-eng-view]');buttons.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.engView,s=states[k];if(!s)return;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));root.querySelectorAll('[data-eng-face]').forEach(f=>f.setAttribute('fill',f.dataset.engFace===k?'#c68c59':base[f.dataset.engFace]));const p=root.querySelector('[data-eng-projection]');p.setAttribute('width',s.w);p.setAttribute('height',s.h);p.setAttribute('x',270-s.w/2);p.setAttribute('y',84-s.h/2);root.querySelector('[data-eng-label]').textContent=s.label;root.querySelector('[data-eng-description]').textContent=s.desc;}));})();

(function(){
'use strict';
const root=document.querySelector('[data-step-demo]');if(!root)return;
const model=root.querySelector('[data-step-model]'),buttons=[...root.querySelectorAll('[data-step-view]')];
const svgNS='http://www.w3.org/2000/svg';
const outline=[[0,0],[60,0],[60,40],[30,40],[30,22.5],[0,22.5]];
const faces=[{p:outline.map(([x,z])=>[x,0,z]),n:[0,-1,0],c:'#b4c5d0'},{p:outline.map(([x,z])=>[x,30,z]),n:[0,1,0],c:'#b4c5d0'}];
for(let i=0;i<outline.length;i++){const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];faces.push({p:[[x,0,z],[u,0,v],[u,30,v],[x,30,z]],n:[v-z,0,x-u],c:v===z?'#d6e0e6':'#91a6b6'});}
const states={front:[0,0],top:[0,Math.PI/2],right:[Math.PI/2,0]};
const desc={front:'前視：保留寬60 mm、高40 mm；左低右高。',top:'俯視：保留寬60 mm、深30 mm；中間實線是階梯分界。',right:'右側：保留深30 mm、高40 mm；低階被遮蔽，以虛線表示。'};
let current=[0.48,0.40],frame=0;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function draw(a,b){
const eye=[Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)],right=[Math.cos(a),Math.sin(a),0],up=[-Math.sin(a)*Math.sin(b),Math.cos(a)*Math.sin(b),Math.cos(b)];
const visible=faces.filter(f=>dot(f.n,eye)>1e-7).sort((f,g)=>dot(f.p.reduce((s,p)=>s.map((x,i)=>x+p[i]/f.p.length),[0,0,0]),eye)-dot(g.p.reduce((s,p)=>s.map((x,i)=>x+p[i]/g.p.length),[0,0,0]),eye));
model.replaceChildren();for(const f of visible){const el=document.createElementNS(svgNS,'polygon');el.setAttribute('points',f.p.map(p=>{const q=[p[0]-30,p[1]-15,p[2]-20];return (160+2*dot(q,right)).toFixed(2)+','+(88-2*dot(q,up)).toFixed(2);}).join(' '));el.setAttribute('fill',f.c);model.appendChild(el);}
}
function choose(k,reset=false){cancelAnimationFrame(frame);const start=current.slice(),end=reset?[0.48,0.40]:states[k];const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const t0=performance.now();function tick(t){const u=reduced?1:Math.min(1,(t-t0)/450),e=u*u*(3-2*u);current=start.map((x,i)=>x+(end[i]-x)*e);draw(...current);if(u<1)frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);
buttons.forEach(b=>b.setAttribute('aria-pressed',String(!reset&&b.dataset.stepView===k)));root.querySelectorAll('[data-step-panel]').forEach(p=>{p.setAttribute('stroke',!reset&&p.dataset.stepPanel===k?'#b45309':'#30465b');p.setAttribute('stroke-width',!reset&&p.dataset.stepPanel===k?'2.5':'1.5');});root.querySelector('[data-step-label]').textContent=reset?'立體零件':{front:'正面觀察',top:'上方觀察',right:'右側觀察'}[k];root.querySelector('[data-step-description]').textContent=reset?'選擇觀察方向，對照下方三視圖。':desc[k];}
buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.stepView)));root.querySelector('[data-step-reset]').addEventListener('click',()=>choose('front',true));choose('front',true);
})();

(function(){
'use strict';
const root=document.querySelector('[data-miter-demo]');if(!root)return;
const prev=root.querySelector('[data-miter-prev]'),next=root.querySelector('[data-miter-next]'),reset=root.querySelector('[data-miter-reset]'),status=root.querySelector('[data-miter-status]');
const descriptions=['先畫前視圖與俯視圖，左右對齊。','在俯視圖右方、右側視圖上方畫45°輔助線。','把俯視圖的前後兩條邊水平延伸至45°線。','從交點向下投影，再由前視圖水平轉移高度。','完成右側視圖：深30 mm、高40 mm。深度沒有改變，只是換了方向。'];
let step=1;
function render(){root.querySelectorAll('[data-miter-stage]').forEach(g=>{const n=Number(g.dataset.miterStage);g.style.display=n<=step?'':'none';if(n===step&&typeof g.animate==='function'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)g.animate([{opacity:0},{opacity:1}],{duration:300});});prev.disabled=step===1;next.disabled=step===5;status.textContent='步驟'+step+'／5：'+descriptions[step-1];}
prev.addEventListener('click',()=>{step=Math.max(1,step-1);render();});next.addEventListener('click',()=>{step=Math.min(5,step+1);render();});reset.addEventListener('click',()=>{step=1;render();});render();
})();