/* Offline PLC teaching models; no device connection. */
(function(){
'use strict';
document.querySelectorAll('[data-plcv-lab]').forEach(function(root){
 if(root.dataset.plcvReady)return;root.dataset.plcvReady='1';
 var kind=root.dataset.plcvLab,external=false,image=false,result=false,output=false,phase=0,target=false,request=false,allow=false,feedback=false,link=true,last='',power=true,load=true,steps=0,count=0;
 function q(s){return root.querySelector(s);}
 function val(k){var e=q('[data-plcv-setting="'+k+'"]');return e?e.value:'';}
 function attr(s,k,v){var e=q(s);if(e)e.setAttribute(k,v);}
 function box(k,v){attr('[data-plc-box="'+k+'"]','fill',v?'#86d5a7':'none');}
 function path(k,v){attr('[data-plc-path="'+k+'"]','stroke',v?'#16834c':'currentColor');}
 function status(s){q('[data-plcv-status]').textContent=s;}
 function bit(v){return v?'ON':'OFF';}
 function preset(){var k=Number(val('k'));return Number.isInteger(k)&&k>=1&&k<=32767?k:null;}
 function render(){
  var mode=val('mode');
  if(kind==='scan'){
   box('input',external);box('image',image);box('cpu',result);box('result',result);box('output',output);
   path('sample',phase===1);path('exec',phase===2);path('write',phase===2);path('update',phase===0&&output);
   status('外部 X0 '+bit(external)+'；輸入映像 '+bit(image)+'；程式結果 '+bit(result)+'；實體 Y0 '+bit(output)+'；下一階段：'+['輸入取樣','程式執行','輸出更新'][phase]+'。');
  }else if(kind==='sensor'){
   var x=mode==='dark'?target:!target;
   attr('[data-plc-target]','transform',target?'translate(0 0)':'translate(0 42)');
   attr('[data-plc-beam]','d',target?'M78 42H145':'M78 42H262');
   box('input',x);path('signal',x);status((target?'工件遮光':'光束到達受光端')+'；PLC X0 '+bit(x)+'。');
  }else if(kind==='hmi'){
   var command=request&&allow;
   var actual='請求 '+bit(request)+'；許可 '+bit(allow)+'；命令 '+bit(command)+'；回授 '+bit(feedback);
   if(link)last=actual;
   if(link){box('request',request);box('command',command);box('feedback',feedback);path('request',request);path('command',command);path('feedback',feedback);}
   status(link?'通訊正常；'+last+'。':'通訊中斷；畫面資料過期：'+last+'。');
  }else if(kind==='motion'){
   var x=mode==='sync'?Math.min(100,steps*20):Math.min(100,steps*20);
   var y=mode==='sync'?Math.min(50,steps*10):Math.max(0,Math.min(50,(steps-5)*10));
   var px=42+x*2.68,py=174-y*3.08;
   attr('[data-plc-position]','cx',px);attr('[data-plc-position]','cy',py);
   attr('[data-plc-motion]','d',mode==='serial'&&steps>5?'M42 174H310V'+py:'M42 174L'+px+' '+py);
   status('X＝'+x+' mm；Y＝'+y+' mm；'+(x===100&&y===50?'已到共同終點':mode==='sync'?'同步位移':'分段移動')+'。');
   q('[data-plcv-action="step"]').disabled=x===100&&y===50;
  }else if(kind==='io'){
   var x1=val('ls')==='nc'?!target:target,y0=x1,ry=y0&&power,sol=ry&&load;
   box('ls',target);box('x',x1);box('y',y0);box('ry',ry);box('load',sol);path('input',x1);path('logic',y0);path('coil',ry);path('load',sol);
   var route=mode==='pnp'?'+24V → 共用端 → Y0 → RY → 0V':'+24V → RY → Y0 → COM → 0V';
   status('X1 '+bit(x1)+'；Y0 '+bit(y0)+'；RY '+bit(ry)+'；電磁閥 '+bit(sol)+'；'+route+'（'+(ry?'通路成立':'未形成完整供電')+'）。');
  }else{
   var k=preset(),a=+mode,unit=a===0||a===250?100:a===200?10:1,ret=a===246||a===250,done=k!==null&&count>=k;
   path('timer',external&&k!==null);path('done',done);
   attr('[data-plc-progress]','width',k===null?0:Math.min(298,298*count/k));
   status(k===null?'請輸入 1～32767 的整數 K。':'T'+a+' K'+k+'；X0 '+bit(external)+'；目前值 '+count+'／'+k+'；累計 '+(count*unit)+' ms；T 接點 '+bit(done)+'；Y0 '+bit(done)+'；'+(ret?'累計型':'一般型')+'。');
   q('[data-plcv-action="step"]').disabled=!external||done||k===null;
  }
 }
 function reset(){external=image=result=output=target=request=allow=feedback=false;phase=steps=count=0;link=power=load=true;last='';render();}
 root.addEventListener('click',function(e){var b=e.target.closest('[data-plcv-action]');if(!b)return;var a=b.dataset.plcvAction;
 if(a==='reset'){reset();return;}
 if(kind==='scan'){if(a==='input')external=!external;else if(a==='step'){if(phase===0)image=external;else if(phase===1)result=image;else output=result;phase=(phase+1)%3;}}
 else if(kind==='sensor'){if(a==='target')target=!target;}
 else if(kind==='hmi'){if(a==='link')link=!link;else if(a==='request'&&link)request=!request;else if(a==='allow')allow=!allow;else if(a==='feedback')feedback=!feedback;}
 else if(kind==='motion'){if(a==='step')steps++;}
 else if(kind==='io'){if(a==='target')target=!target;else if(a==='power')power=!power;else if(a==='load')load=!load;}
 else{if(a==='input'){external=!external;if(!external&&!['246','250'].includes(val('mode')))count=0;}else if(a==='step'&&external&&preset()!==null)count=Math.min(preset(),count+1);else if(a==='rst')count=0;}
 render();
 });
 root.addEventListener('change',function(e){if(!e.target.matches('[data-plcv-setting]'))return;if(kind==='motion'||kind==='timer')reset();else render();});
 root.addEventListener('input',function(e){if(kind==='timer'&&e.target.matches('[data-plcv-setting="k"]')){count=0;render();}});
 render();
});
})();
