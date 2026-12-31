/* Native SVG teaching models: isolated, no network or equipment control. */
(function(){
'use strict';
document.querySelectorAll('[data-vector-demo]').forEach(function(root){
 if(root.dataset.vectorReady)return;root.dataset.vectorReady='1';
 var kind=root.dataset.vectorDemo,on=false,power=true,trip=false;
 var q=function(s){return root.querySelector(s);};
 var set=function(s,k,v){var e=q(s);if(e)e.setAttribute(k,v);};
 var text=function(s,v){var e=q(s);if(e)e.textContent=v;};
 function render(){
  if(kind==='chain'){
   var mc=on&&!trip;
   set('[data-vector-control]','stroke',on?'#16834c':'currentColor');
   for(var i=0;i<3;i++){var x=125+i*45;set('[data-vector-pole="'+i+'"]','d','M'+x+' 119'+(mc?'V145':'l14 23'));set('[data-vector-pole="'+i+'"]','stroke',mc?'#16834c':'currentColor');}
   text('[data-vector-motor]',mc?'M 運轉':'M 停止');
   text('[data-vector-status]',(trip?'過載已跳脫':'控制許可正常')+'；RY '+(on?'吸合':'釋放')+'；MC '+(mc?'吸合':'釋放')+'；馬達'+(mc?'取得驅動電源':'無驅動電源'));
  }else{
   set('[data-vector-blade]','d',kind==='relay'?'M210 120L268 '+(on?85:155):'M90 120L225 '+(on?62:178));
   set('[data-vector-blade]','stroke','#16834c');
   set('[data-vector-arm]','transform',on?'rotate(8 40 70)':'rotate(0 40 70)');
   set('[data-vector-lamp]','fill',on?'#e5af36':'#a5aeb8');
   set('[data-vector-no]','fill',on&&power?'#e5af36':'#a5aeb8');
   set('[data-vector-nc]','fill',!on&&power?'#e5af36':'#a5aeb8');
   if(kind==='relay')text('[data-vector-status]','線圈'+(on?'激磁':'失磁')+'；COM–'+(on?'NO':'NC')+' 閉合；NO 負載燈'+(on?'亮起':'熄滅')+'。');
   else if(kind==='memory')text('[data-vector-status]',(on?'置位':'復歸')+'狀態；兩線圈不激磁；'+(power?(on?'NO':'NC')+' 路指示燈亮':'失電，兩燈熄滅，接點保持')+'。');
   else text('[data-vector-status]','COM–'+(on?'NO':'NC')+' 導通；COM–'+(on?'NC':'NO')+' 斷開。');
  }
 }
 root.addEventListener('click',function(e){var b=e.target.closest('[data-vector-action]');if(!b||!root.contains(b))return;var a=b.dataset.vectorAction;
 if(a==='power')power=!power;
 else if(a==='trip')trip=true;
 else if(a==='reset'){if(kind==='memory'){if(power)on=false;}else{on=false;trip=false;power=true;}}
 else if(a==='set'){if(power)on=true;}
 else if(a==='on')on=true;else if(a==='off')on=false;
 render();
 });render();
});
})();
