(function(){'use strict';document.querySelectorAll('[data-capacitor-demo]').forEach(function(p){
function add(tag,t,parent){var e=document.createElement(tag);if(t)e.textContent=t;(parent||p).appendChild(e);return e;}
function range(label,min,max,step,value){var l=add('label',label),i=add('input',null,l);i.type='range';i.min=min;i.max=max;i.step=step;i.value=value;return i;}
var f=range('頻率（Hz）',10,120,10,60),c=range('電容量（μF）',100,500,100,100),t=range('經過時間（RC 時間常數倍數）',0,5,.1,1);
var l=add('label','動作'),s=add('select',null,l);['充電','放電'].forEach(function(v){add('option',v,s);});
var o=add('p');o.setAttribute('role','status');var m=add('meter');m.min=0;m.max=12;m.setAttribute('aria-label','電容端電壓');
function update(){var hz=Number(f.value),uf=Number(c.value),time=Number(t.value),v=12*(s.selectedIndex===0?1-Math.exp(-time):Math.exp(-time));m.value=v;o.textContent='頻率 '+hz+' Hz；電容量 '+uf+' μF；容抗 '+(1/(2*Math.PI*hz*uf*1e-6)).toFixed(2)+' Ω；12 V 時電荷量 '+(uf*12/1000).toFixed(2)+' mC；經過 '+time.toFixed(1)+' RC，端電壓 '+v.toFixed(2)+' V。';}
[f,c,t,s].forEach(function(e){e.addEventListener('input',update);e.addEventListener('change',update);});update();
});})();