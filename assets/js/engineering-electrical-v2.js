/* Offline electrical SVG models. All drawing text comes from validated numerical inputs or fixed labels. */
(function(){
'use strict';
document.querySelectorAll('[data-electrical-lab]').forEach(function(root){
 if(root.dataset.elReady)return;root.dataset.elReady='1';
 var kind=root.dataset.electricalLab,drawing=root.querySelector('[data-el-drawing]'),status=root.querySelector('[data-el-status]');
 var blue='#347db5',green='#16834c',orange='#bb7838',gray='#8995a5';
 function n(k){var e=root.querySelector('[data-el-value="'+k+'"]');return Number(e.value);}
 function mode(){var e=root.querySelector('[data-el-mode]');return e?e.value:'';}
 function fmt(v){return Number(v.toFixed(3)).toString();}
 function text(x,y,v,z){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+(z||12)+'" fill="currentColor">'+v+'</text>';}
 function path(d,c,w){return '<path d="'+d+'" stroke="'+(c||'currentColor')+'" stroke-width="'+(w||2)+'" fill="none" stroke-linejoin="round"/>';}
 function rect(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="3" fill="'+(c||'none')+'" stroke="currentColor" stroke-width="1"/>';}
 function circle(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(c||'none')+'" stroke="currentColor"/>';}
 function block(x,y,w,h,label,value){return rect(x,y,w,h)+text(x+w/2,y+21,label)+text(x+w/2,y+h-12,value,15);}
 function bar(y,label,value,max,unit,c){return text(170,y-8,label+'：'+fmt(value)+' '+unit)+rect(35,y,270,20)+rect(36,y+1,268*Math.min(1,Math.abs(value)/max),18,c||blue);}
 function arrow(x1,y1,x2,y2,c){var a=Math.atan2(y2-y1,x2-x1);return path('M'+x1+' '+y1+'L'+x2+' '+y2+'M'+(x2-8*Math.cos(a-.5))+' '+(y2-8*Math.sin(a-.5))+'L'+x2+' '+y2+'L'+(x2-8*Math.cos(a+.5))+' '+(y2-8*Math.sin(a+.5)),c,2.5);}
 function wave(x,y,w,h,type){var d='';for(var i=0;i<=100;i++){var a=i/100*4*Math.PI,v=type==='dc'?.55:type==='square'?(Math.sin(a)>=0?1:-1):Math.sin(a);d+=(i?'L':'M')+(x+w*i/100)+' '+(y-h*v);}return path('M'+x+' '+y+'h'+w,gray,1)+path(d,blue,2.5);}
 function needle(ratio,label){var a=(-135+270*ratio)*Math.PI/180,x=170+65*Math.sin(a),y=125-65*Math.cos(a),s=circle(170,125,5,gray)+path('M170 125L'+x+' '+y,orange,3);for(var i=0;i<=10;i++){var b=(-135+27*i)*Math.PI/180;s+=path('M'+(170+78*Math.sin(b))+' '+(125-78*Math.cos(b))+'L'+(170+88*Math.sin(b))+' '+(125-88*Math.cos(b)),gray,1.5);}return s+text(170,207,label);}
 function resistor(x1,y1,x2,y2,label){return path('M'+x1+' '+y1+'L'+x2+' '+y2)+text((x1+x2)/2,(y1+y2)/2-8,label);}
 function render(){
  var inputs=Array.from(root.querySelectorAll('input[type=number]'));
  if(inputs.some(function(e){return e.value===''||!e.validity.valid||!Number.isFinite(+e.value);})){drawing.innerHTML=text(170,110,'請輸入有效數值');status.textContent='請確認數值在欄位允許範圍內。';return;}
  var m=mode(),s='',out='',a,b,c,p,v,r,i,u,f,k,x,y,z;
  switch(kind){
   case 'motor':
    p=n('p');v=n('v');a=n('pf');b=n('eff');i=p/(v*a*b*(m==='3'?Math.sqrt(3):1));
    s=block(10,40,100,64,'視在功率',fmt(p/a/b)+' VA')+arrow(110,72,120,72,blue)+block(120,40,100,64,'有效輸入',fmt(p/b)+' W')+arrow(220,72,230,72,blue)+block(230,40,100,64,'機械輸出',fmt(p)+' W')+bar(150,'損耗',p/b-p,p/b,'W',orange)+text(170,205,'估算電流 '+fmt(i)+' A');
    out='估算電流 '+fmt(i)+' A；輸入有效功率 '+fmt(p/b)+' W；視在功率 '+fmt(p/a/b)+' VA。';break;
   case 'convert':
    s=wave(15,80,130,42,m.startsWith('ac')?'sine':'dc')+wave(195,80,130,42,m.endsWith('ac')?'sine':'dc')+arrow(145,80,195,80,green)+text(80,142,m.startsWith('ac')?'AC 輸入':'DC 輸入')+text(260,142,m.endsWith('ac')?'AC 輸出':'DC 輸出');
    out={acdc:'AC → DC：整流及後續調節。',dcdc:'DC → DC：直流電壓轉換。',dcac:'DC → AC：逆變。',acac:'AC → AC：交流電壓或頻率轉換。'}[m];break;
   case 'supply':
    a=n('a');b=n('b');c=n('c');i=a+b+c;p=24*i;
    s=bar(42,'PLC',a,3,'A')+bar(88,'HMI',b,3,'A')+bar(134,'感測器',c,3,'A')+bar(180,'總功率（60 W 比較）',p,60,'W',p>60?orange:green);out='總電流 '+fmt(i)+' A；輸出功率 '+fmt(p)+' W；'+(p>60?'高於 60 W 比較值':'未超過 60 W 比較值')+'，不代表選型合格。';break;
   case 'clamp':
    a=n('a');b=n('b');s='<ellipse cx="'+(m==='both'?170:95)+'" cy="100" rx="'+(m==='both'?135:65)+'" ry="75" fill="none" stroke="'+blue+'" stroke-width="4"/>'+circle(95,100,22)+circle(245,100,22)+circle(95,100,4,green)+path('M232 87L258 113M258 87L232 113',orange,3)+text(95,145,'+'+fmt(a)+' A')+text(245,145,'−'+fmt(b)+' A');out='圈內瞬時代數和 '+fmt(a-(m==='both'?b:0))+' A；不是交流有效值。';break;
   case 'kcl':
    a=n('r');b=n('t');c=-a-b;s=rect(195,20,125,180)+text(255,110,'負載邊界');[a,c,b].forEach(function(v,j){var yy=50+60*j;s+=arrow(v>=0?25:195,yy,v>=0?195:25,yy,v>=0?green:orange)+text(105,yy-12,['R','S','T'][j]+'：'+fmt(v)+' A');});out='iS＝−('+fmt(a)+'＋('+fmt(b)+'))＝'+fmt(c)+' A；三相代數和＝0 A。';break;
   case 'turns':
    k=n('n');i=120/k;s=rect(70,25,200,145)+rect(100,55,140,85)+text(170,19,'CT 窗口，同向穿越');for(var j=0;j<k;j++)s+=circle(112+24*j,96,8,blue)+circle(112+24*j,96,2,'white');s+=text(170,200,fmt(i)+' A × '+k+' 匝＝120 安匝');out='一次電流 '+fmt(i)+' A；同向 '+k+' 匝，固定 120 安匝。';break;
   case 'insulation':
    a=n('a');b=n('b');c=(b-a)/a*100;s=bar(60,'第一次',a,200,'MΩ')+bar(125,'第二次',b,200,'MΩ',orange)+text(170,190,'原始變化 '+fmt(c)+'%');out='原始差值 '+fmt(b-a)+' MΩ；相對第一次變化 '+fmt(c)+'%；須核對溫度等條件。';break;
   case 'switch':
    var groups=m==='a'?[false,true,false]:m==='b'?[true,false,true]:[false,false,true];groups.forEach(function(v,j){var yy=45+j*65;s+=text(32,yy+4,['A','B','C'][j])+path('M60 '+yy+'H120M170 '+yy+'H275')+circle(120,yy,3)+circle(170,yy,3)+path('M120 '+yy+'L170 '+(v?yy:yy-22),v?green:gray,3)+text(302,yy+4,v?'閉':'斷');});out='位置 '+({a:'甲',b:'乙',c:'丙'}[m])+'；閉合：'+['A','B','C'].filter(function(_,j){return groups[j];}).join('、')+'。';break;
   case 'loading':
    r=n('r');a=10*r/(10+r);v=12*a/(10+a);
    s=circle(45,110,24)+text(45,114,'12 V')+path('M45 86V25H150V35M150 75V105M150 145V185H45V134')+rect(136,35,28,40)+text(191,60,'10 kΩ')+rect(136,105,28,40)+text(191,130,'10 kΩ')+path('M150 90H280V110M280 160V185H150')+circle(280,135,25)+text(280,139,'V')+text(280,175,r+' kΩ')+circle(150,90,3,green)+circle(150,185,3,green);
    out='未接表 6 V；接表後 '+fmt(v)+' V；相對偏差 '+fmt((v-6)/6*100)+'%。';break;
   case 'pt':
    v=n('v');s=block(15,50,100,74,'一次換算',fmt(v*4)+' V')+block(225,50,100,74,'二次讀值',fmt(v)+' V')+rect(142,30,56,115)+text(170,90,'4 : 1')+arrow(115,87,142,87,blue)+arrow(198,87,225,87,blue);out='一次換算 '+fmt(v*4)+' V（理想變比 4）。';break;
   case 'burden':
    i=n('i');r=n('r');p=i*i*r;s=block(15,30,145,64,'二次電流',fmt(i)+' A')+block(180,30,145,64,'外部電阻',fmt(r)+' Ω')+bar(145,'視在功率',p,10,'VA',p>10?orange:green);out='純電阻負擔 '+fmt(p)+' VA；'+(p>10?'高於':'未超過')+' 10 VA 比較值。';break;
   case 'scale':
    a=n('p');v=a*Number(m)/250;s=needle(a/250,'0～250 線性刻度：'+a)+text(170,30,'量程 '+m+' V');out='刻度 '+a+'；讀值 '+fmt(v)+' V。';break;
   case 'over':
    a=n('n');s=bar(70,'一般區上限',10,10*a,'A')+bar(135,'延伸顯示上限',10*a,10*a,'A',orange);out='顯示上限 '+10*a+' A；一般區假設誤差 ±0.15 A；不代表可連續承受。';break;
   case 'accuracy':
    f=n('f');r=n('r');if(r>f){s=text(170,110,'指示值不可超過滿刻度');out='請降低指示值或提高滿刻度。';break;}a=f*.015;s=needle(r/f,'指示 '+r+' V／滿刻度 '+f+' V')+text(170,30,'±'+fmt(a)+' V');out='誤差限值 ±'+fmt(a)+' V；相對指示值 '+fmt(a/r*100)+'%。';break;
   case 'rms':
    p=n('p');v=m==='square'?p:p/Math.sqrt(2);a=m==='square'?p:2*p/Math.PI;s=wave(20,80,300,48,m)+bar(155,'有效值',v,p,'V')+text(170,205,'峰值 '+p+' V；平均值 0 V');out='有效值 '+fmt(v)+' V；整流平均值 '+fmt(a)+' V；正弦校正平均式理想指示 '+fmt(a*Math.PI/(2*Math.sqrt(2)))+' V。';break;
   case 'thevenin':
    r=n('r');i=6/(2+r);s=block(10,30,100,70,'原網路','9 V, 3/6 Ω')+arrow(110,65,135,65,green)+block(135,30,100,70,'等效源','6 V, 2 Ω')+arrow(235,65,250,65,green)+block(250,30,80,70,'負載',r+' Ω')+bar(150,'負載電壓',i*r,6,'V');out='Rth＝2 Ω；Voc＝6 V；負載電流 '+fmt(i)+' A；負載電壓 '+fmt(i*r)+' V。';break;
   case 'delta':
    a=n('ab');b=n('bc');c=n('ca');z=a+b+c;x=a*c/z;y=a*b/z;v=b*c/z;s=resistor(25,60,135,60,'ab '+a)+resistor(135,60,80,165,'bc '+b)+resistor(80,165,25,60,'ca '+c)+arrow(145,110,195,110,green)+resistor(260,110,220,45,'a '+fmt(x))+resistor(260,110,320,45,'b '+fmt(y))+resistor(260,110,260,185,'c '+fmt(v));out='Ra＝'+fmt(x)+' Ω；Rb＝'+fmt(y)+' Ω；Rc＝'+fmt(v)+' Ω。';break;
   case 'maximum':
    r=n('r');p=22500*r/Math.pow(15+r,2);var d='';for(var j=1;j<=60;j++){var yy=175-145*(22500*j/Math.pow(15+j,2))/375;d+=(j===1?'M':'L')+(25+j*4.8)+' '+yy;}s=path('M25 25V175H315',gray)+path(d,blue,3)+circle(25+r*4.8,175-145*p/375,5,green)+text(170,210,'負載 Ω；峰值在 15 Ω');out='負載功率 '+fmt(p)+' W；最大功率 375 W（RL＝15 Ω）。';break;
   case 'damping':
    function response(t){var z=m==='under'?.35:m==='critical'?1:2;if(z===1)return 1-(1+t)*Math.exp(-t);if(z<1){var w=Math.sqrt(1-z*z);return 1-Math.exp(-z*t)*(Math.cos(w*t)+z/w*Math.sin(w*t));}var q=Math.sqrt(z*z-1),r1=-z+q,r2=-z-q;return 1-(r2*Math.exp(r1*t)-r1*Math.exp(r2*t))/(r2-r1);}
    a=n('t');var d='';for(var j=0;j<=100;j++)d+=(j?'L':'M')+(25+2.9*j)+' '+(175-100*response(j/10));s=path('M25 20V175H315',gray)+path('M25 75H315',gray,1)+path(d,blue,3)+circle(25+29*a,175-100*response(a),5,green)+text(170,207,'無因次時間');out='目前反應 '+fmt(response(a)*100)+'%（目標 100%）；理想二階模型。';break;
   case 'meter':
    v=n('v');i=n('i')/1000;a=v/.00005-2000;b=.00005*2000/(i-.00005);s=block(15,30,310,65,'伏特計串聯倍增電阻',fmt(a)+' Ω')+block(15,125,310,65,'安培計並聯分流電阻',fmt(b)+' Ω');out='Rs＝'+fmt(a)+' Ω；Rp＝'+fmt(b)+' Ω。';break;
   case 'segment':
    a=n('digit');var map=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'],lit=map[a],coords={a:[120,20,80,12],b:[205,35,12,68],c:[205,115,12,68],d:[120,188,80,12],e:[103,115,12,68],f:[103,35,12,68],g:[120,104,80,12]};Object.keys(coords).forEach(function(k){var q=coords[k];s+=rect(q[0],q[1],q[2],q[3],lit.includes(k)?'#df5555':gray)+text(q[0]+q[2]/2,q[1]+q[3]/2+4,k,9);});s+=text(55,100,'BCD')+text(55,120,a.toString(2).padStart(4,'0'))+text(280,100,m==='anode'?'低有效':'高有效');out='BCD '+a.toString(2).padStart(4,'0')+'；亮段 '+lit.split('').join('、')+'；'+(m==='anode'?'有效低電位':'有效高電位')+'。';break;
  }
  drawing.innerHTML=s;status.textContent=out;
 }
 root.addEventListener('input',render);root.addEventListener('change',render);render();
});
})();
