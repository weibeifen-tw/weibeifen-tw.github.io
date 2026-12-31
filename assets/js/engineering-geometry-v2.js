/* Offline geometry and manufacturing concepts, not machine instructions. */
(function(){
'use strict';
document.querySelectorAll('[data-geometry-lab]').forEach(function(root){
 if(root.dataset.geoReady)return;root.dataset.geoReady='1';
 var kind=root.dataset.geometryLab,g=root.querySelector('[data-geo-drawing]'),status=root.querySelector('[data-geo-status]');
 var blue='#719fc5',green='#16834c',orange='#b87538',gray='#8b98a4';
 function txt(x,y,s,z){return '<text x="'+x+'" y="'+y+'" font-size="'+(z||12)+'" fill="currentColor" text-anchor="middle">'+s+'</text>';}
 function path(d,c,w,dash){return '<path d="'+d+'" stroke="'+(c||'currentColor')+'" stroke-width="'+(w||2)+'" fill="none"'+(dash?' stroke-dasharray="5 4"':'')+'/>';}
 function rect(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(c||'none')+'" stroke="currentColor"/>';}
 function circle(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(c||'none')+'" stroke="currentColor"/>';}
 function poly(points,c){return '<polygon points="'+points+'" fill="'+(c||'none')+'" stroke="currentColor"/>';}
 function block(x,y,w,h,s,c){return rect(x,y,w,h,c)+txt(x+w/2,y+h/2+4,s);}
 function iso(){return poly('60,100 195,100 275,55 140,55',blue)+poly('60,100 195,100 195,155 60,155','#a7b9c8')+poly('195,100 275,55 275,110 195,155','#7d94a8');}
 function render(){
 var m=root.querySelector('[data-geo-mode]').value,s='',o='';
 switch(kind){
 case 'scale':var w=80*Number(m);s=rect(170-w/2,65,w,55,blue)+path('M'+(170-w/2)+' 125V160M'+(170+w/2)+' 125V160M'+(170-w/2)+' 151H'+(170+w/2))+txt(170,146,'40 mm')+txt(170,195,'圖上長度 '+40*Number(m)+' mm');o='實物尺寸 40 mm；圖面長度 '+40*Number(m)+' mm。';break;
 case 'center':var x=m==='same'?170:205;s=circle(170,105,65)+circle(x,105,26)+path('M90 105H250M170 25V185',gray,1,true)+path('M'+x+' 70V140',orange,1,true)+circle(170,105,3,green)+circle(x,105,3,orange);o=m==='same'?'兩圓同圓心；仍需其他視圖確認同軸。':'兩圓圓心不同。';break;
 case 'tolerance':var v=Number(m),x=45+(v-19.96)/.1*250;s=rect(95,80,100,35,'#a6d5b5')+path('M45 115H295')+txt(95,140,'19.98')+txt(195,140,'20.02')+path('M'+x+' 65V125',orange,3)+txt(x,55,m)+txt(145,101,'允許區間');o='實測 '+m+' mm；'+(v>=19.98&&v<=20.02?'在公差內':'超出公差')+'。';break;
 case 'feature':s=m==='sketch'?rect(60,60,160,100)+txt(140,185,'封閉草圖'):iso();if(m==='hole')s+='<ellipse cx="170" cy="78" rx="23" ry="11" fill="#53687a" stroke="currentColor"/>';o={sketch:'先建立封閉草圖。',solid:'伸長建立實體厚度。',hole:'在已有實體上移除材料。'}[m];break;
 case 'constraint':s=poly(m==='free'?'70,65 248,45 270,155 95,175':'70,60 260,60 260,160 70,160')+path('M35 190H300M50 205V30',gray,1)+circle(50,190,3,orange);if(m==='fixed')s+=path('M70 175H260M70 160V185M260 160V185')+txt(165,172,'寬度固定')+txt(170,207,'位置與高度亦固定');o={free:'形狀、尺寸及位置可變。',partial:'水平垂直已限制；尺寸與位置仍可變。',fixed:'此簡化草圖的位置與尺寸皆定義。'}[m];break;
 case 'form':if(m==='extrude')s=iso();if(m==='rotate')s='<ellipse cx="170" cy="45" rx="60" ry="20" fill="'+blue+'" stroke="currentColor"/>'+rect(110,45,120,110,blue)+'<ellipse cx="170" cy="155" rx="60" ry="20" fill="'+blue+'" stroke="currentColor"/>'+path('M170 10V195',orange,2,true);if(m==='sweep')s=path('M55 165Q55 45 260 45',blue,28)+circle(55,165,14)+path('M55 165Q55 45 260 45',orange,1,true);if(m==='loft')s=poly('70,165 270,165 220,40 120,40',blue)+path('M120 40H220M70 165H270',orange,3);o={extrude:'截面沿方向伸長。',rotate:'截面繞軸旋轉。',sweep:'截面沿指定路徑掃出。',loft:'在不同截面之間建立疊層。'}[m];break;
 case 'pattern':if(m==='linear'){for(var i=0;i<4;i++)s+=circle(55+i*75,110,19,i===0?orange:blue);}else if(m==='circular'){s+=circle(170,105,65)+circle(170,105,3,orange);for(var i=0;i<6;i++)s+=circle(170+65*Math.cos(i*Math.PI/3),105+65*Math.sin(i*Math.PI/3),13,i===0?orange:blue);}else{s=path('M170 20V200',gray,2,true)+poly('45,65 120,65 120,145 85,145 85,100 45,100',orange)+poly('295,65 220,65 220,145 255,145 255,100 295,100',blue);}o={linear:'沿指定方向重複。',circular:'繞指定軸等角重複。',mirror:'相對鏡射基準產生對稱幾何。'}[m];break;
 case 'mate':s=rect(45,65,135,90,gray)+rect(45,91,135,38,'white')+path('M20 110H320',gray,1,true)+rect(m==='face'?180:205,m==='free'?35:98,100,24,blue)+path('M'+(m==='face'?180:205)+' '+(m==='free'?47:110)+'H320',orange,1,true);o={free:'未配合：六個自由度。',axis:'同心配合：保留軸向移動與軸向轉動。',face:'再加端面重合：仍可繞軸轉動。'}[m];break;
 case 'views':s=block(115,85,85,55,'前視圖')+block(115,m==='third'?15:155,85,55,'俯視圖')+block(m==='third'?215:15,85,85,55,'右視圖');o=m==='third'?'第三角法：俯視在上，右視在右。':'第一角法：俯視在下，右視在左。';break;
 case 'tree':var names=['基礎草圖','伸長','孔草圖','除料'];names.forEach(function(v,i){s+=block(85,10+i*50,170,35,v,m==='broken'?(i===0?'#e9b0a4':'#ecd3ae'): '#a6d5b5');if(i<3)s+=path('M170 '+(45+i*50)+'V'+(60+i*50));});o=m==='ok'?'前置特徵正常，依賴鏈可建立。':'基礎草圖失效，後續依賴特徵須重新檢查。';break;
 case 'workflow':var keys=['design','plan','path','verify','post'],names=['幾何','加工規劃','刀具路徑','驗證','後處理'];keys.forEach(function(k,i){s+=block(90,8+i*42,160,30,names[i],k===m?'#a6d5b5':'none');if(i<4)s+=path('M170 '+(38+i*42)+'V'+(50+i*42));});o='目前階段：'+names[keys.indexOf(m)]+'；依序檢查前置條件。';break;
 case 'transform':var shape='M75 145V65H125V90H165V145Z';s=path('M170 15V200M20 145H320',gray,1)+path(shape,gray,1,true)+'<path d="'+shape+'" transform="'+({original:'translate(0 0)',translate:'translate(110 25)',rotate:'rotate(90 170 145)',mirror:'translate(340 0) scale(-1 1)'}[m])+'" fill="'+blue+'" stroke="currentColor"/>';o={original:'原始輪廓。',translate:'平移：方向與形狀保持。',rotate:'旋轉：相對固定中心改變方向。',mirror:'鏡射：相對基準反射。'}[m];break;
 case 'origin':s=rect(65,45,210,130,blue);var x=m==='corner'?65:170,y=m==='corner'?175:110;s+=path('M'+x+' '+y+'H305M'+x+' '+y+'V20',orange,2)+circle(x,y,4,orange)+txt(x+10,y+16,'0,0')+txt(170,205,'物件位置不變');o=m==='corner'?'以左下角為原點。':'以中心為原點，物件未移動。';break;
 case 'cut':s=rect(45,120,250,65,gray)+rect(145,30,50,105,blue)+txt(170,18,'刀具');if(m==='speed')s+=path('M115 65Q170 5 225 65L215 55M225 65L210 70',orange,3);if(m==='feed')s+=path('M90 95H250L235 85M250 95L235 105',orange,3);if(m==='depth')s+=path('M210 120V135M202 120H218M202 135H218',orange,3);if(m==='width')s+=path('M145 150H195M145 142V158M195 142V158',orange,3);o={speed:'主軸轉速：每分鐘旋轉圈數。',feed:'進給速度：刀具與工件相對移動速度。',depth:'切深：軸向切入量示意。',width:'切寬：徑向切入量示意。'}[m];break;
 case 'toolpath':s=rect(35,25,270,170,gray)+rect(85,65,170,90,'none');if(m==='rough'){for(var i=0;i<5;i++)s+=path('M95 '+(75+i*16)+'H245',blue,4);}else s+=path('M85 65H255V155H85Z',orange,4);o=m==='rough'?'粗加工：優先移除材料，保留精加工餘量。':'精加工：沿目標輪廓改善尺寸與表面。';break;
 case 'verify':s=rect(45,120,250,65,gray)+rect(140,25,40,105,blue)+path('M80 95H260',green,3,true);if(m==='stock')s+=rect(120,120,80,25,'white');if(m==='machine')s+=rect(175,85,45,55,'#e9b0a4')+txt(245,78,'干涉示意');o={path:'檢查刀具路徑及移動方向。',stock:'檢查材料移除後的形狀。',machine:'檢查刀具、夾具及機台間的干涉。'}[m];break;
 case 'machine':s=rect(35,20,55,175,m==='guide'?orange:gray)+rect(90,20,145,35,gray)+rect(150,55,45,75,m==='spindle'?orange:blue)+rect(100,150,170,30,m==='table'?orange:gray)+block(260,30,65,65,'CNC',m==='control'?orange:'none');o={spindle:'主軸：提供刀具或工件旋轉。',table:'工作台：承載與定位工件。',guide:'導引：限制運動方向。',control:'CNC 控制器：依程式協調運動。'}[m];break;
 case 'holes':s=rect(55,30,230,160,gray)+rect(135,30,70,m==='through'?160:115,'white');if(m==='thread')for(var i=0;i<8;i++)s+=path('M135 '+(40+i*10)+'l10 5 -10 5M205 '+(40+i*10)+'l-10 5 10 5',orange,1.5);s+=path('M170 15V205',gray,1,true);o={blind:'盲孔：底部未貫穿。',through:'通孔：貫穿工件。',thread:'盲螺紋孔：有效牙深與底孔深度不同。'}[m];break;
 }
 g.innerHTML=s;status.textContent=o;
 }
 root.addEventListener('change',render);render();
});
})();
