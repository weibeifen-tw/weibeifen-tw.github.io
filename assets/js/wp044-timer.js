(()=>{"use strict";for(const root of document.querySelectorAll("[data-timer-lab]")){
const q=s=>root.querySelector(s),mode=q("[data-timer-mode]"),on=q("[data-timer-on]"),off=q("[data-timer-off]"),power=q("[data-timer-power]"),reset=q("[data-timer-reset]");
let powered=false,stamp=0,delayEnd=0,tick=0;
const seconds=e=>Math.max(1,Math.min(30,Number(e.value)||1));
function draw(){const now=performance.now(),m=mode.value,a=seconds(on),b=seconds(off),elapsed=powered?Math.max(0,(now-stamp)/1000):0;let left=null,right=false,remaining=null,label=powered?"通電":"未通電";
if(m==="on"){right=powered&&elapsed>=a;left=right;if(powered){remaining=Math.max(0,a-elapsed);label=right?"計時完成":"通電計時中";}}
else if(m==="off"){remaining=delayEnd?Math.max(0,(delayEnd-now)/1000):0;right=powered||remaining>0;label=powered?"通電":remaining>0?"斷電延時中":"已復歸";if(!remaining)delayEnd=0;}
else {const offTime=m==="fr"?a:b,phase=elapsed%(a+offTime);right=powered&&phase>=offTime;if(m==="mixed")left=powered;if(m==="two")left=right;if(powered){remaining=right?a+offTime-phase:offTime-phase;label=right?"ON 階段":"OFF 階段";}}
for(const [side,value,x,nc,no] of [["left",left,80,"1–4","1–3"],["right",right,240,"8–5","8–6"]]){const arm=q('[data-timer-arm="'+side+'"]');arm.setAttribute("visibility",value===null?"hidden":"visible");arm.setAttribute("d","M"+x+" 92L"+(x+(value?35:-35))+" 48");const name=side==="left"?"第一組":"第二組";q("[data-timer-"+side+"]").textContent=value===null?name+"：未使用":m==="fr"?name+"（概念）：a "+(value?"導通":"斷開")+"、b "+(value?"斷開":"導通"):name+"："+no+" "+(value?"導通":"斷開")+"；"+nc+" "+(value?"斷開":"導通");}
q("[data-timer-state]").textContent=label;q("[data-timer-time]").textContent="剩餘時間："+(remaining===null?"—":remaining.toFixed(1)+" 秒");power.textContent=powered?"斷電":"通電";mode.disabled=on.disabled=off.disabled=powered||delayEnd>0;reset.disabled=m!=="off"||powered||!delayEnd;
if(!powered&&!delayEnd&&tick){clearInterval(tick);tick=0;}}
power.addEventListener("click",()=>{if(powered){powered=false;delayEnd=mode.value==="off"?performance.now()+seconds(on)*1000:0;}else{powered=true;stamp=performance.now();delayEnd=0;}if(!tick)tick=setInterval(draw,100);draw();});
reset.addEventListener("click",()=>{if(mode.value==="off"&&!powered){delayEnd=0;draw();}});mode.addEventListener("change",draw);on.addEventListener("change",draw);off.addEventListener("change",draw);draw();
}})();