/* Idealized liquid-level control, no equipment interface. */
(function(){
'use strict';
document.querySelectorAll('[data-liquid-lab]').forEach(function(root){
 if(root.dataset.levelReady)return;root.dataset.levelReady='1';
 var kind=root.dataset.liquidLab,source=0,dest=0,u1=false,u2=false,pump=1,alarm=false,trip1=false,trip2=false;
 function q(s){return root.querySelector(s);}
 function text(s,v){var e=q(s);if(e)e.textContent=v;}
 function attr(s,k,v){var e=q(s);if(e)e.setAttribute(k,v);}
 function val(k){var e=q('[data-level="'+k+'"]');return e?e.value:'';}
 function hold(level,old){return level>=2?true:level===0?false:old;}
 function water(k,l){var y=[140,90,55,34][l];attr('[data-water="'+k+'"]','y',y);attr('[data-water="'+k+'"]','height',172-y);text('[data-tank-state="'+k+'"]',['低於 E2','中間水位','到達 E1','到達 E4'][l]);}
 function contact(k,closed,live){var e=q('[data-contact="'+k+'"]');if(!e)return;e.setAttribute('d','M'+e.dataset.x+' '+e.dataset.y+'l30 '+(closed?0:-12));e.setAttribute('stroke',live&&closed?'#16834c':'currentColor');}
 function coil(k,on){attr('[data-coil="'+k+'"]','fill',on?'#86d5a7':'none');attr('[data-coil="'+k+'"]','stroke',on?'#16834c':'currentColor');}
 function flow(k,on){attr('[data-flow="'+k+'"]','stroke',on?'#16834c':'currentColor');}
 function render(){
  water('source',source);water('dest',dest);water('alarm',dest);
  if(kind==='g1'){
   var mc=u1&&!u2;
   contact('u1',u1,mc);contact('u2',!u2,mc);coil('mc',mc);flow('main',mc);
   text('[data-level-status]','U1 '+(u1?'激磁（水源允許）':'失磁（水源不足）')+'；U2 '+(u2?'激磁（停止給水）':'失磁（要求補水）')+'；MC '+(mc?'ON':'OFF')+'；X '+(alarm?'自保持':'失磁')+'；BZ '+(alarm?'鳴響':'停止')+'。');
  }else if(kind==='g2'){
   contact('u2',!u2,!u2);contact('u1',dest===3,dest===3);
   text('[data-level-status]','U2 '+(u2?'激磁':'失磁')+'；Tb1 '+(u2?'斷開':'導通')+'；U1 '+(dest===3?'激磁':'失磁')+'；Ta2 '+(dest===3?'異常高水警報':'無高水警報')+'。');
  }else{
   var cos=val('cos'),selected=cos==='auto'?pump:cos==='manual'?+val('manual'):0;
   var mc1=!u2&&selected===1&&!trip1,mc2=!u2&&selected===2&&!trip2;
   contact('fsb',!u2,!u2);contact('fsa',u2,u2);coil('mc1',mc1);coil('mc2',mc2);flow('mc1',mc1);flow('mc2',mc2);
   text('[data-level-status]','FS '+(u2?'激磁':'失磁')+'；MR '+(u2?'激磁':'失磁')+'；MR 記憶泵'+pump+'；MC1 '+(mc1?'ON':'OFF')+'；MC2 '+(mc2?'ON':'OFF')+'；BZ '+(trip1||trip2?'鳴響':'停止')+'。');
  }
 }
 function reset(){source=dest=0;u1=u2=alarm=trip1=trip2=false;pump=1;root.querySelectorAll('select').forEach(function(e){e.selectedIndex=0;});render();}
 root.addEventListener('change',function(e){
  var k=e.target.dataset.level;
  if(k==='source'){source=+val('source');u1=hold(source,u1);if(u1)alarm=false;}
  if(k==='dest'){dest=+val('dest');var before=u2;u2=hold(dest,u2);if(kind==='pump'&&!before&&u2)pump=3-pump;}
  render();
 });
 root.addEventListener('click',function(e){var b=e.target.closest('[data-level-action]');if(!b)return;var a=b.dataset.levelAction;if(a==='reset'){reset();return;}if(a==='alarm'&&!u1)alarm=true;if(a==='trip1')trip1=true;if(a==='trip2')trip2=true;render();});
 render();
});
})();
