(function(){'use strict';
const fmt=n=>String(Number(n.toFixed(6)));
for(const root of document.querySelectorAll('[data-el-demo]')){
const controls=[...root.querySelectorAll('[data-el-input]')],initial=controls.map(e=>e.value);
const set=(k,t)=>{const e=root.querySelector('[data-el-text="'+k+'"]');if(e)e.textContent=t;};
const group=(k,v)=>root.querySelectorAll('[data-el-group]').forEach(e=>{if(e.dataset.elGroup.startsWith(k+':'))e.setAttribute('display',e.dataset.elGroup===k+':'+v?'inline':'none');});
const highlight=v=>root.querySelectorAll('[data-el-highlight]').forEach(e=>e.setAttribute('display',e.dataset.elHighlight===v?'inline':'none'));
function render(){
const x=Object.fromEntries(controls.map(e=>[e.dataset.elInput,e.value])),n=k=>Number(x[k]),a=n('a'),b=n('b'),c=n('c'),r=n('r');let result='';
for(const e of controls){const o=root.querySelector('[data-el-value="'+e.dataset.elInput+'"]');if(o)o.textContent=e.value;}
switch(root.dataset.elDemo){
case 'potentiometer':{const p=n('p'),w=240*p/100,x=50+w,index=Math.min(23,Math.floor(w/10)),fraction=w/10-index,ys=[85,...Array.from({length:24},(_,i)=>i===23?85:i%2===0?76:94)],y=ys[index]+(ys[index+1]-ys[index])*fraction;root.querySelector('[data-el-pot-left]').setAttribute('width',w);const right=root.querySelector('[data-el-pot-right]');right.setAttribute('x',x);right.setAttribute('width',240-w);root.querySelector('[data-el-pot-wiper]').setAttribute('transform',`translate(${x} 0)`);root.querySelector('[data-el-pot-stem]').setAttribute('d',`M0 151 V${y+13}`);root.querySelector('[data-el-pot-tip]').setAttribute('d',`M0 ${y} l-6 13 h12 Z`);set('ac','A–C：'+p+' Ω');set('cb','C–B：'+(100-p)+' Ω');result='A–C＝'+p+' Ω；C–B＝'+(100-p)+' Ω；A–B＝100 Ω。';break;}
case 'resist':{const l=n('l'),rho=n('rho');const w=80+22*l,h=26*Math.sqrt(a),left=165-w/2,right=165+w/2,wire=root.querySelector('[data-el-wire]'),dim=root.querySelector('[data-el-dimension]');if(wire){for(const [k,v] of Object.entries({x:left,y:89-h/2,width:w,height:h,fill:root.querySelector('[data-el-input="rho"]').selectedOptions[0].dataset.color}))wire.setAttribute(k,v);}if(dim)dim.setAttribute('d',`M${left} 48 V60 M${right} 48 V60 M${left} 54 H${right}`);set('len','L＝'+l+' m');set('area','A＝'+a+' mm²');set('rho','ρ＝'+rho+' Ω·mm²/m');result='R＝'+rho+'×'+l+'÷'+a+'＝'+fmt(rho*l/a)+' Ω。';break;}
case 'source':{const v=x.mode==='voltage'?12:2*r,i=x.mode==='voltage'?12/r:2;group('mode',x.mode);set('r','R＝'+r+' Ω');set('source',x.mode==='voltage'?'12 V 電壓源':'2 A 電流源');set('i','I＝'+fmt(i)+' A');result='V＝'+fmt(v)+' V；I＝'+fmt(i)+' A。';break;}
case 'nodes':{highlight(x.node);result=({'1':'節點 1：電壓源與第一個電阻相接。','2':'節點 2：三個電阻的共同接點。','3':'節點 3：右上方的導線都屬同一節點。','4':'節點 4：下方整條導線及四個接點電位相同。'})[x.node];break;}
case 'loops':highlight(x.loop);result=({left:'a → b → e → f → a',right:'b → c → d → e → b',outer:'a → b → c → d → e → f → a'})[x.loop];break;
case 'short-circuit':{const short=x.mode==='short',va=short?6:8,vb=short?6:4,ir=short?0:2,total=short?3:2;group('mode',x.mode);set('va','a：'+va+' V');set('vb','b：'+vb+' V');set('vr',(va-vb)+' V');set('ir',ir+' A');set('total','總電流 '+total+' A');result='a＝'+va+' V；b＝'+vb+' V；R₂ 壓降 '+(va-vb)+' V；R₂ 電流 '+ir+' A；總電阻 '+(short?4:6)+' Ω；總電流 '+total+' A。';break;}
case 'resistors':{group('mode',x.mode);const s=x.mode==='series',eq=s?a+b:a*b/(a+b),i=12/eq,i1=s?i:12/a,i2=s?i:12/b;result='R總＝'+fmt(eq)+' Ω；總電流＝'+fmt(i)+' A；R1：'+fmt(i1)+' A、'+fmt(i1*a)+' V；R2：'+fmt(i2)+' A、'+fmt(i2*b)+' V。';break;}
case 'battery':{group('mode',x.mode);const v=x.mode==='series'?3:x.mode==='reverse'?0:1.5;set('v','兩端電壓 '+v+' V');result='等效電壓＝'+v+' V；負載電流＝'+fmt(v/r)+' A。';break;}
case 'kcl':{const i=n('i'),out=i-a;set('in',i+' A');set('left',a+' A');set('right',out+' A');const p=root.querySelector('[data-el-arrow="out"]');p.setAttribute('d',out<0?'M252 139 L185 91 l6 11 m-6 -11 l12 2':'M185 91 L252 139 l-12 -2 m12 2 l-6 -11');p.setAttribute('visibility',out===0?'hidden':'visible');result=i+'＝'+a+'＋('+out+') A；右側'+(out<0?'向內 '+(-out):out===0?'無電流，0':'向外 '+out)+' A。';break;}
case 'kvl-sources':{const p=n('s1'),q=n('s2'),t=n('s3'),net=8*p+2*q+4*t;for(const [key,sign] of [['s1',p],['s2',-q],['s3',t]]){set(key+'p',sign>0?'+':'−');set(key+'n',sign>0?'−':'+');}const signed=String(net).replace('-','−');set('net','等效電壓 '+signed+' V');result=(p>0?'8':'−8')+(q>0?'＋2':'−2')+(t>0?'＋4':'−4')+'＝'+signed+' V；'+(net>0?'電流順時針。':net<0?'電流逆時針。':'無電流。');break;}
case 'kvl':{const i=12/(a+b),d1=i*a,d2=i*b;group('direction',x.direction);set('d1',fmt(d1)+' V');set('d2',fmt(d2)+' V');result='I＝'+fmt(i)+' A；'+(x.direction==='cw'?'12−'+fmt(d1)+'−'+fmt(d2):'−12＋'+fmt(d2)+'＋'+fmt(d1))+'≈0 V（顯示值四捨五入）。';break;}
case 'classroom-current':{group('step',x.step);result=['12 mA 向上、3 mA 向下；目標是右側 1 kΩ 的向下電流 I。','12−3＝9 mA；由 KCL 可知兩條電阻支路的總電流。','1.5×1.5÷(1.5＋1.5)＝0.75 kΩ。','2.2＋0.75＝2.95 kΩ。','2.95×1÷(2.95＋1)＝2.95/3.95 kΩ，約 0.747 kΩ。','V＝9×(2.95/3.95)≈6.72 V。','兩條支路仍共用上下節點，兩端電壓均約 6.72 V。','I＝6.7215…÷1≈6.72 mA，向下；另一支路約 2.28 mA，合計 9 mA。'][n('step')];break;}
case 'mixed':{const rp=b*c/(b+c),eq=a+rp,i=12/eq,v=i*rp;set('node','節點 '+fmt(v)+' V');set('i',fmt(i)+' A');result='R並＝'+fmt(rp)+' Ω；R總＝'+fmt(eq)+' Ω；I總＝'+fmt(i)+' A；節點＝'+fmt(v)+' V；I2＝'+fmt(v/b)+' A；I3＝'+fmt(v/c)+' A。';break;}
case 'power':{const v=n('v'),i=v/r,p=v*i,e=p*n('h');set('v',v+' V');set('r',r+' Ω');set('i','I＝'+fmt(i)+' A');set('p','P＝'+fmt(p)+' W');set('e','E＝'+fmt(e)+' Wh');result='I＝'+fmt(i)+' A；P＝'+fmt(p)+' W；E＝'+fmt(e)+' Wh（'+fmt(e/1000)+' kWh）。';break;}
}
root.querySelector('[data-el-result]').textContent=result;
}
controls.forEach(e=>{e.addEventListener('input',render);e.addEventListener('change',render);});
root.querySelector('[data-el-reset]').addEventListener('click',()=>{controls.forEach((e,i)=>e.value=initial[i]);render();});render();
}
})();