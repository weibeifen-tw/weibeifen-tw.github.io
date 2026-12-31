/* Stepwise offline device models. No real equipment control. */
(function(){
'use strict';
document.querySelectorAll('[data-device-lab]').forEach(function(root){
 if(root.dataset.labReady)return;root.dataset.labReady='1';
 var kind=root.dataset.deviceLab,mode=root.querySelector('[data-lab-mode]'),on=false,t=0,age=0,out=false,count=0,history=[[false,false]];
 function q(s){return root.querySelector(s);}
 function set(s,k,v){var e=q(s);if(e)e.setAttribute(k,v);}
 function text(s,v){var e=q(s);if(e)e.textContent=v;}
 function arm(k,v){var e=q('[data-lab-arm="'+k+'"]');if(!e)return;var x=+e.dataset.x,y=+e.dataset.y;e.setAttribute('d','M'+x+' '+(y+78)+'L'+(x+(v?42:-42))+' '+(y+12));}
 function wave(k,i){var y0=i?118:59,y1=i?87:28,d='M54 '+(history[0][i]?y1:y0);for(var j=1;j<history.length;j++)d+='H'+(54+21*j)+'V'+(history[j][i]?y1:y0);set('[data-lab-wave="'+k+'"]','d',d);}
 function record(){history[t]=[on,out];wave('input',0);wave('output',1);set('[data-lab-cursor]','d','M'+(54+t*21)+' 15V135');}
 function render(){
  var m=mode?mode.value:'A';
  if(kind==='wave'||kind==='h3cr'){
   record();text('[data-lab-status]','第 '+t+' 秒；輸入 '+(on?'ON':'OFF')+'；輸出 '+(out?'ON':'OFF')+'；本段經過 '+age+' 秒。');
   q('[data-lab-action="tick"]').disabled=t>=12;
  }else if(kind==='pins'||kind==='digital'){
   var a=on&&(kind==='pins'&&m==='B'||age>=2),b=on&&age>=2;arm('a',a);arm('b',b);
   if(kind==='pins')text('[data-lab-status]',(on?'通電 '+age+' 秒':'斷電復歸')+'；1–'+(a?'3':'4')+' 導通；8–'+(b?'6':'5')+' 導通。');
   else{ text('[data-lab-digit]',String(on?Math.min(age,2):0).padStart(3,'0'));text('[data-lab-status]',(on?(b?'到時':'計時中'):'斷電復歸')+'；兩組 1–'+(b?'4':'2')+' 導通。');}
  }else if(kind==='dial'){
   var n=+q('[data-lab-dial-input]').value,f=+q('[data-lab-factor]').value,u=q('[data-lab-unit]').value;
   set('[data-lab-dial]','transform','rotate('+(-140+n*280/6)+' 170 86)');
   text('[data-lab-status]',n+' × '+f+'＝'+(n*f)+' '+u+'；'+(m==='A'?'兩組限時':'一瞬時一限時'));
  }else if(kind==='counter'){
   var done=count>=5;arm('a',done);set('[data-lab-wheel]','transform','rotate('+count*36+' 82 90)');text('[data-lab-digit]',count);text('[data-lab-status]','輸入 '+(on?'ON':'OFF')+'；計數 '+count+'／5；'+(done?'3–4 導通；1–2 斷開':'3–4 斷開；1–2 導通')+'。');
  }else if(kind==='micro'){
   arm('a',on);set('[data-lab-plunger]','transform',on?'translate(0 12)':'translate(0 0)');set('[data-lab-lever]','d',on?'M42 130L134 145':'M42 130L134 112');text('[data-lab-status]',on?'已作動：COM–NO 導通；COM–NC 斷開。':'未作動：COM–NC 導通；COM–NO 斷開。');
  }
 }
 function reset(){on=false;t=age=count=0;out=false;history=[[false,false]];render();}
 function edge(v){
  if(on===v)return;on=v;age=0;
  var m=mode?mode.value:'A';
  if(kind==='wave'||kind==='h3cr'){
   if(m==='A'||m==='B'){out=false;}
   else if(m==='B2'){out=on;}
   else if(m==='D'){if(on)out=true;}
   else if(m==='E'||m==='J'){if(on)out=true;}
  }
 }
 function tick(){
  if((kind==='wave'||kind==='h3cr')&&t>=12)return;
  t++;age++;
  var m=mode?mode.value:'A';
  if(kind==='wave'||kind==='h3cr'){
   if(m==='A')out=on&&age>=2;
   else if(m==='D'||m==='C'){if(age>=2)out=on;}
   else if(m==='B'){var off=kind==='wave'?3:2;out=on&&(age%(off+2)>=off);}
   else if(m==='B2')out=on&&age%4<2;
   else if(m==='E'||m==='J'){if(age>=2)out=false;}
  }
 }
 root.addEventListener('click',function(e){var b=e.target.closest('[data-lab-action]');if(!b)return;var a=b.dataset.labAction;if(a==='reset'){reset();return;}
 if(kind==='counter'){if(a==='on'&&!on){on=true;count=Math.min(5,count+1);}else if(a==='off')on=false;}
 else if(a==='on')edge(true);else if(a==='off')edge(false);else if(a==='tick')tick();
 render();
 });
 root.addEventListener('input',function(){if(kind==='dial')render();});
 root.addEventListener('change',function(){if(kind==='dial')render();else reset();});
 render();
});
})();
