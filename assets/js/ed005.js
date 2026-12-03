(function(){
'use strict';
const root=document.querySelector('[data-plane-demo]');if(!root)return;
const range=root.querySelector('[data-plane-range]'),card=root.querySelector('[data-plane-card]'),projection=root.querySelector('[data-plane-projection]'),edge=root.querySelector('[data-plane-edge]');
function render(){const a=Number(range.value),r=a*Math.PI/180,c=a===90?0:Math.cos(r),w=110*c,dy=18*Math.sin(r),x=80-w/2;
card.setAttribute('d','M'+x+' '+(45+dy)+' L'+(x+w)+' '+(45-dy)+' L'+(x+w)+' '+(122-dy)+' L'+x+' '+(122+dy)+' Z');
projection.setAttribute('x',240-w/2);projection.setAttribute('width',w);projection.setAttribute('visibility',a===90?'hidden':'visible');edge.setAttribute('visibility',a===90?'visible':'hidden');
const mm=Number((100*c).toFixed(2));root.querySelector('[data-plane-angle]').textContent=a+'°';root.querySelector('[data-plane-width]').textContent='投影寬'+mm+' mm';root.querySelector('[data-plane-result]').textContent=(a===0?'真形':a===90?'邊視':'縮形')+'：'+mm+' × 70 mm（投影外接尺寸）；實際卡片尺寸不變。';}
range.addEventListener('input',render);root.querySelectorAll('[data-plane-set]').forEach(b=>b.addEventListener('click',()=>{range.value=b.dataset.planeSet;render();}));render();
})();