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
case 'kvl-sources':{const p=n('s1'),q=n('s2'),t=n('s3'),net=8*p+2*q+4*t;for(const [key,sign] of [['s1',p],['s2',-q],['s3',t]]){set(key+'p',sign>0?'+':'−');set(key+'n',sign>0?'−':'+');}const signed=String(net).replace('-','−');set('net','等效電壓 '+signed+' V');set('current','I＝'+fmt(net/12).replace('-','−')+' mA');result=(p>0?'8':'−8')+(q>0?'＋2':'−2')+(t>0?'＋4':'−4')+'＝'+signed+' V；'+(net>0?'電流順時針。':net<0?'電流逆時針。':'無電流。')+'I＝'+fmt(net/12).replace('-','−')+' mA（順時針為正）。';break;}
case 'kvl':{const i=12/(a+b),d1=i*a,d2=i*b;group('direction',x.direction);set('d1',fmt(d1)+' V');set('d2',fmt(d2)+' V');result='I＝'+fmt(i)+' A；'+(x.direction==='cw'?'12−'+fmt(d1)+'−'+fmt(d2):'−12＋'+fmt(d2)+'＋'+fmt(d1))+'≈0 V（顯示值四捨五入）。';break;}
case 'classroom-current':{group('step',x.step);result=['12 mA 向上、3 mA 向下；目標是右側 1 kΩ 的向下電流 I。','12−3＝9 mA；由 KCL 可知兩條電阻支路的總電流。','1.5×1.5÷(1.5＋1.5)＝0.75 kΩ。','2.2＋0.75＝2.95 kΩ。','2.95×1÷(2.95＋1)＝2.95/3.95 kΩ，約 0.747 kΩ。','V＝9×(2.95/3.95)≈6.72 V。','兩條支路仍共用上下節點，兩端電壓均約 6.72 V。','I＝6.7215…÷1≈6.72 mA，向下；另一支路約 2.28 mA，合計 9 mA。'][n('step')];break;}
case 'r10-open':{group('mode',x.mode);result=["I＝0 A；電阻壓降 0 V；Vab＝12 V。","I＝2 A；電阻壓降 12 V；Vab＝0 V。"][n('mode')];break;}
case 'r10-series-short':{group('mode',x.mode);result=["R總＝20 Ω；總電流 0.5 A。","R總＝10 Ω；總電流 1 A；10 Ω 電阻電流 0 A。"][n('mode')];break;}
case 'r10-parallel-short':{group('mode',x.mode);result=["R並＝12/11 Ω；總電流約 1.642 A；並聯區約 1.791 V。","R並＝0 Ω；總電流 2 A；三顆電阻均 0 A、0 V。"][n('mode')];break;}
case 'r10-symmetry':{group('mode',x.mode);result=["a＝b＝6 V；中間 4 Ω 電流 0 A；總電阻 2 Ω。","移除零電流的中間支路後，總電阻仍為 2 Ω。","a≈7.58 V；b≈6.32 V；中間電流約 0.316 A，由 a 往 b；不能直接移除。"][n('mode')];break;}
case 'r10-q1':{group('mode',x.mode);result=["28 V；求 R總 與 I。","4＋8＝12 Ω。","3×6÷(3＋6)＝2 Ω。","R總＝12＋2＝14 Ω。","I＝28÷14＝2 A。"][n('mode')];break;}
case 'r10-q2':{group('mode',x.mode);result=["110 V；求 R₄（50 Ω）電流。","R₂＋R₃＝60 Ω。","60//60＝30 Ω。","100//100＝50 Ω。","50//50＝25 Ω。","R總＝30＋25＝55 Ω；I＝110÷55＝2 A。","右組 V＝2×25＝50 V。","R₄ 電流＝50÷50＝1 A。"][n('mode')];break;}
case 'r10-q4':{group('mode',x.mode);result=["求 I、V₁、V₂、I₁、I₂。","3//6＝2 Ω。","R總＝8＋2＝10 Ω；I＝30÷10＝3 A。","V₁＝8×3＝24 V；V₂＝30−24＝6 V。","I₁＝6÷3＝2 A；I₂＝6÷6＝1 A；2＋1＝3 A。"][n('mode')];break;}
case 'r10-q5':{group('mode',x.mode);result=["由左端看入，求 R總。","2＋4＝6 Ω。","1/R並＝1/6＋1/9＋1/18＋1/6＝1/2；R並＝2 Ω。","R總＝10＋2＝12 Ω。"][n('mode')];break;}
case 'r10-q6':{group('mode',x.mode);result=["60 V 與 12 V 電源反向作用；求 I。","4＋10＝14 Ω。","14//14＝7 Ω。","R總＝3＋7＋2＝12 Ω；V淨＝60−12＝48 V；I＝4 A。"][n('mode')];break;}
case 'r10-redraw':{group('mode',x.mode);result=["a、e 由上方藍線直接相連，屬於同一節點。R₁ 與 R₄ 都接在 a/e 與 c 之間。","R₁、R₄ 的兩端接點保持不變；R₅ 與 R₆ 中間 f 沒有分支，可以合併為 R₅＋R₆。","線條外觀改變，但 R₁、R₄ 仍共用同一對節點，因此是並聯。","先求 R₁ ∥ R₄，再和 R₂ 串聯。","左支路為 (R₁ ∥ R₄)＋R₂，右支路為 R₅＋R₆，最後與 R₃ 串聯。"][n('mode')];break;}
case 'r10-fig51':{group('mode',x.mode);result=["先認出 R₂、R₃ 共用同一對節點。","R₄＝R₂ ∥ R₃；R₁ 與 R₄ 串聯。","Rₜ＝R₁＋R₄；電源兩端電壓與總電流不變。"][n('mode')];break;}
case 'r10-power':{group('mode',x.mode);result=["3 Ω、6 Ω 並聯；總電流 6 A。","R總＝2 Ω；V＝2×6＝12 V。","P₁＝48 W；P₂＝24 W；P總＝72 W；48＋24＝72 W。"][n('mode')];break;}
case 'r10-linear':{const i=n('i'),non=x.mode==='nonlinear',u=(-56+Math.sqrt(56*56+4*184*48*i))/(2*184),v=non?(208*u-68*u*u)/28:i;const point=root.querySelector('[data-el-curve-point]');point.setAttribute('cx',42+48*i);point.setAttribute('cy',170-28*v);point.setAttribute('fill',non?'#a65b22':'#237c60');result='I＝'+i+' A；V＝'+fmt(v)+' V；V/I＝'+fmt(v/i)+' Ω。';break;}
case 'r10-copper-temp':{const t=n('temp'),v=100*(234.5+t)/256.5,pt=root.querySelector('[data-el-temp-point]');pt.setAttribute('cx',55+235*(t+16)/46);pt.setAttribute('cy',150-5*(v-80));result='R＝100×(234.5'+(t<0?'−'+Math.abs(t):'＋'+t)+')÷256.5＝'+Number(v.toFixed(2))+' Ω。';break;}
case 'mixed':{const rp=b*c/(b+c),eq=a+rp,i=12/eq,v=i*rp;set('node','節點 '+fmt(v)+' V');set('i',fmt(i)+' A');result='R並＝'+fmt(rp)+' Ω；R總＝'+fmt(eq)+' Ω；I總＝'+fmt(i)+' A；節點＝'+fmt(v)+' V；I2＝'+fmt(v/b)+' A；I3＝'+fmt(v/c)+' A。';break;}
case 'power':{const v=n('v'),i=v/r,p=v*i,e=p*n('h');set('v',v+' V');set('r',r+' Ω');set('i','I＝'+fmt(i)+' A');set('p','P＝'+fmt(p)+' W');set('e','E＝'+fmt(e)+' Wh');result='I＝'+fmt(i)+' A；P＝'+fmt(p)+' W；E＝'+fmt(e)+' Wh（'+fmt(e/1000)+' kWh）。';break;}
}
root.querySelector('[data-el-result]').textContent=result;
}
controls.forEach(e=>{e.addEventListener('input',render);e.addEventListener('change',render);});
root.querySelector('[data-el-reset]').addEventListener('click',()=>{controls.forEach((e,i)=>e.value=initial[i]);render();});render();
}
})();