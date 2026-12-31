/* Stepwise pneumatic teaching model. No physical equipment control. */
(function(){
'use strict';
document.querySelectorAll('[data-pneumatic-lab]').forEach(function(root){
 if(root.dataset.airReady)return;root.dataset.airReady='1';
 var kind=root.dataset.pneumaticLab,extend=false,position=0,pilot='',mode='pure';
 function q(s){return root.querySelector(s);}
 function attr(s,k,v){var e=q(s);if(e)e.setAttribute(k,v);}
 function color(k,v){attr('[data-air="'+k+'"]','stroke',v);}
 function setting(k){var e=q('[data-air-setting="'+k+'"]');return e?+e.value:3;}
 function render(){
 var x=position*120/100,px=77+x,blue='#2677b5',orange='#b56a29',green='#16834c',idle='currentColor',single=kind==='single',memory=kind==='memory';
 attr('[data-air-piston]','transform','translate('+x+' 0)');
 attr('[data-air-chamber="left"]','width',px-47);
 attr('[data-air-chamber="right"]','x',px+14);
 attr('[data-air-chamber="right"]','width',273-px-14);
 attr('[data-air-chamber="left"]','fill',extend?'#9bc9eb':'#e7c4a2');
 attr('[data-air-chamber="right"]','fill',single?'none':extend?'#e7c4a2':'#9bc9eb');
 if(single){var d='M'+(px+14)+' 74',span=273-px-14;for(var i=1;i<16;i++)d+='L'+(px+14+span*i/16)+' '+(i%2?66:82);d+='L273 74';attr('[data-air-spring]','d',d);}
 attr('[data-air-position]','x',extend?171:106);
 color('left',extend?blue:orange);color('right',extend?orange:blue);
 color('supply',single&&!extend?idle:blue);
 color('rest',extend?idle:orange);color('active',extend?blue:idle);
 color('exhaustLeft',!extend?orange:idle);color('exhaustRight',extend&&!memory?orange:idle);color('quick',extend?orange:idle);
 color('pilot14',pilot==='14'?green:idle);color('pilot12',pilot==='12'?green:idle);
 color('electric',extend&&mode!=='pure'?green:idle);
 var route=single?(extend?'1→2 供氣；3 封閉':'1 封閉；2→3 排氣'):(extend?'1→4 供氣；2→3 排氣':'1→2 供氣；4→5 排氣');
 if(memory&&extend)route+='（1V3 2→3 就近快排）';
 if(kind==='throttle')route+=extend?'；1V2 節流排氣':'；1V1 節流排氣';
 if(memory&&!extend)route+='；1V2 節流排氣';
 var state=position===100?'伸出到位':position===0?'縮回到位':'行程 '+Math.round(position)+'%';
 var signal=memory?'；氣導 '+(pilot||'已解除')+'；閥位保持':kind==='pilot'?'；14 '+(extend?'有控制壓力':'卸壓'):kind==='electric'?'；'+(mode==='plc'?'PLC Y '+(extend?'ON':'OFF'):mode==='relay'?'線圈 '+(extend?'激磁':'失磁'):'純氣壓命令 '+(extend?'ON':'OFF')):'';
 q('[data-air-status]').textContent=(extend?'伸出命令':'縮回命令')+'；'+route+signal+'；'+state+'。';
 q('[data-air-action="step"]').disabled=extend?position>=100:position<=0;
 }
 function reset(){extend=false;position=0;pilot='';render();}
 root.addEventListener('click',function(e){var b=e.target.closest('[data-air-action]');if(!b)return;var a=b.dataset.airAction;
 if(a==='reset'){reset();return;}
 if(a==='extend'){extend=true;pilot='14';}
 else if(a==='retract'){extend=false;pilot='12';}
 else if(a==='release'){pilot='';if(kind!=='memory')extend=false;}
 else if(a==='step'){var delta=kind==='throttle'?setting(extend?'right':'left')*5:kind==='memory'?(extend?50:setting('left')*3):25;position=Math.max(0,Math.min(100,position+(extend?delta:-delta)));}
 render();
 });
 root.addEventListener('change',function(e){if(e.target.matches('[data-air-mode]')){mode=e.target.value;reset();}else render();});
 render();
});
})();
