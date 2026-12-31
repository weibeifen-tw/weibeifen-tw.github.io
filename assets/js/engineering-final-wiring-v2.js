/* Offline motor and relay concepts. No equipment interface. */
(function(){'use strict';document.querySelectorAll('[data-final-wiring]').forEach(function(root){
if(root.dataset.finalReady)return;root.dataset.finalReady='1';var g=root.querySelector('[data-final-drawing]'),status=root.querySelector('[data-final-status]'),blue='#5487b5',orange='#b87538',green='#16834c',gray='#8e9ba8';
function t(x,y,s,z){return '<text x="'+x+'" y="'+y+'" font-size="'+(z||12)+'" text-anchor="middle" fill="currentColor">'+s+'</text>';}
function p(d,c,w,dash){return '<path d="'+d+'" stroke="'+(c||'currentColor')+'" stroke-width="'+(w||2)+'" fill="none"'+(dash?' stroke-dasharray="5 4"':'')+'/>';}
function r(x,y,w,h,f){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+(f||'none')+'" stroke="currentColor"/>';}
function c(x,y,a,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+a+'" fill="'+(f||'none')+'" stroke="currentColor"/>';}
function b(x,y,w,h,label,f){return r(x,y,w,h,f)+t(x+w/2,y+h/2+4,label);}
function bar(y,v,max,label,col){return t(170,y-8,label)+r(25,y,290,24)+r(26,y+1,288*v/max,22,col);}
function fmt(n){return Number(n.toFixed(3)).toString();}
function render(){var k=root.dataset.finalWiring,m=root.querySelector('[data-final-mode]').value,s='',o='';
switch(k){
case 'phase':
 ['R','S','T'].forEach(function(a,j){var y=40+j*45,live=m!=='cut'&&j!==1;s+=t(20,y+4,a)+p(live?'M35 '+y+'H105':'M35 '+y+'H60M80 '+y+'H105',live?blue:gray,3);if(!live)s+=p('M60 '+y+'l20 -12',orange,2);});
 s+=c(205,85,65)+c(205,85,32,gray)+t(205,89,'IM')+p('M105 40H125V65H143M105 85H140M105 130H125V105H143',gray,1)+t(205,175,m==='rest'?'靜止':m==='run'?'可能繼續轉動':'可能慣性滑行');
 o={rest:'靜止時欠相：理想對稱馬達無淨起動轉矩，繞組仍可能有電流。',run:'運轉中欠相：可能繼續轉動，也可能減速停轉；仍有過熱風險。',cut:'保護已切離：失去電源提供的轉矩，可能慣性滑行。'}[m];break;
case 'protect':
 s+=b(10,25,115,55,'SET 電流訊號')+b(10,140,115,55,'三相電壓相序');
 [['oc','OC 過電流',20],['open','OPEN 欠相',80],['rvs','RVS 逆相',140]].forEach(function(a){var y=a[2];s+=b(155,y,110,42,a[1],m===a[0]?'#a6d5b5':'none')+p('M125 '+(a[0]==='rvs'?167:52)+'H140V'+(y+21)+'H155',m===a[0]?green:gray)+p('M265 '+(y+21)+'H278V105H292',m===a[0]?green:gray);});s+=r(292,90,38,30)+t(311,109,'RY',10);
 o={oc:'OC：電流訊號達指定動作條件；須核對設定與持續時間。',open:'OPEN：從電流訊號波形辨認欠相特徵，不能定位斷線處。',rvs:'RVS：從三相電壓判別相序與預期相反。'}[m];break;
case 'capacitor':
 var type=m.split('-')[0],start=m.endsWith('-start'),aux=type!=='csir'||start,runCap=type!=='csir',startCap=type!=='psc'&&start;
 s+=p('M25 25V190M315 25V190',gray,2)+p('M25 45H105M235 45H315',green,3)+p('M105 45q10 -18 20 0t20 0t20 0t20 0t20 0t20 0t10 0',green,3)+t(170,25,'主繞組');
 if(type!=='psc'){s+=p('M25 95H60M90 95H112M128 95H155',startCap?green:gray,2)+p(startCap?'M60 95H90':'M60 95L90 79',startCap?green:orange,2)+p('M112 83V107M128 83V107',startCap?green:gray,3)+t(120,73,'起動電容',10);}
 if(runCap){s+=p('M25 145H112M128 145H155M112 133V157M128 133V157',green,2)+t(120,175,'運轉電容',10);}
 if(type==='cscr')s+=p('M155 95V145',green,2);var y=type==='csir'?95:145;s+=p('M155 '+y+'H175M275 '+y+'H315',aux?green:gray,3)+p('M175 '+y+'q10 -18 20 0t20 0t20 0t20 0t20 0',aux?green:gray,3)+t(225,y+28,'副繞組',10);
 o=type==='csir'?(start?'CSIR 起動：起動電容與副繞組參與。':'CSIR 運轉：整條起動支路切離。'):type==='psc'?'PSC：運轉電容與副繞組持續參與。':start?'CSCR 起動：起動電容及運轉電容參與。':'CSCR 運轉：起動電容切離，運轉電容及副繞組仍參與。';break;
case 'torque':var k=Number(m)/100,v=50*k*k;s=bar(45,50,50,'全壓起動 50 N·m',blue)+bar(110,v,50,'降壓起動 '+fmt(v)+' N·m',orange)+p('M227.6 30V152',gray,2,true)+t(227.6,170,'負載 35 N·m',10)+t(170,205,'電壓比平方 '+fmt(k*k));
 o='起動轉矩約 '+fmt(v)+' N·m；'+(v>35?'大於假設起步阻力（不保證全程加速）':v===35?'等於假設起步阻力，無淨加速轉矩':'低於假設起步阻力')+'。';break;
case 'efficiency':var v=Number(m),x=35+(v-2.2)/1.5*270,high=v>=2.95;s=p('M35 100H305',gray,3)+p('M35 85V115M170 75V125M305 85V115',gray,2)+t(35,140,'2.2 kW')+t(170,140,'2.95 kW')+t(305,140,'3.7 kW')+c(x,100,6,orange)+t(x,65,m+' kW')+b(55,165,230,38,high?'查 3.7 kW 列：89.5%':'查 2.2 kW 列', '#a6d5b5');
 o='銘牌仍為 '+m+' kW；依本文歷史表註，'+(high?'查 3.7 kW 列，四極全閉型 89.5%':'查 2.2 kW 列')+'。';break;
case 'shift':var a=Number(m),v=6*Math.sin(a*Math.PI/180);function wave(shift,col){var d='';for(var j=0;j<=100;j++){var x=25+290*j/100,y=75-35*Math.sin(2*Math.PI*j/100-shift);d+=(j?'L':'M')+x+' '+y;}return p(d,col,2.5);}s=p('M25 75H315',gray,1)+wave(0,blue)+wave(a*Math.PI/180,orange)+t(80,15,'主繞組')+t(260,15,'副繞組')+bar(155,v,6,'理想轉矩 '+fmt(v)+' N·m',green);o='相位差 '+m+'°；角度因子 '+fmt(Math.sin(a*Math.PI/180))+'；理想起動轉矩 '+fmt(v)+' N·m。';break;
case 'symbol':var im=m==='im'||m==='wound';s=c(170,105,65)+t(170,110,im?'IM':'G',28);if(m==='dc')s+=p('M150 130H190',gray,3);if(m==='ac')s+=p('M145 130q12 -15 25 0t25 0',gray,3);if(m==='wound'){s+=c(170,105,45);for(var j=0;j<3;j++)s+=p('M'+(150+20*j)+' 40V15M'+(150+20*j)+' 150V195',gray,2);}o={dc:'歷史 CNS 405 D 001：通用直流發電機。',ac:'歷史 CNS 406 A 001：通用交流發電機。',im:'單圈 IM：可辨感應電動機，相數待查。',wound:'雙圈與轉子引線：可與歷史 CNS 406 A 006 對照。'}[m];break;
case 'relay':var em=m.startsWith('em'),on=m.endsWith('-on');s=b(15,25,110,52,em?'線圈輸入':'半導體輸入',on?'#a6d5b5':'none')+p('M125 51H165V90',gray,1,true)+t(170,112,'功能隔離示意')+p('M20 160H120M220 160H320',on?green:gray,3);
 if(em)s+=c(120,160,4)+c(220,160,4)+p(on?'M120 160H220':'M120 160L220 130',on?green:orange,3);
 else s+=b(120,139,100,42,on?'SSR 導通':'SSR 關斷',on?'#a6d5b5':'none');s+=t(170,208,'輸出額定與輸入額定分開核對');o=em?(on?'電磁式：線圈激磁，示意 a 接點閉合。':'電磁式：線圈失磁，示意 a 接點斷開。'):(on?'SSR：半導體輸出導通，仍須核對負載與散熱。':'SSR：半導體輸出關斷，仍可能有漏電流。');break;
}g.innerHTML=s;status.textContent=o;}
root.addEventListener('change',render);render();});})();