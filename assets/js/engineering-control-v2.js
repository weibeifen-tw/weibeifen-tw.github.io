/* Idealized classroom control states, not a transient or safety simulation. */
(function(){
'use strict';
document.querySelectorAll('[data-control-model]').forEach(function(root){
 if(root.dataset.controlReady)return;root.dataset.controlReady='1';
 var kind=root.dataset.controlModel,mode=root.querySelector('[data-control-mode]'),f=false,r=false,pb='',unknown=false,stage=0,step=-1;
 function mark(key,closed,live){var e=root.querySelector('[data-contact="'+key+'"]');if(!e)return;var x=+e.dataset.x,y=+e.dataset.y;e.setAttribute('d','M'+x+' '+y+'l16 '+(closed?0:-9));e.setAttribute('stroke',live&&closed?'#16834c':'currentColor');}
 function flow(key,on){root.querySelectorAll('[data-flow="'+key+'"]').forEach(function(e){e.setAttribute('stroke',on?'#16834c':'currentColor');});}
 function coil(key,on){var e=root.querySelector('[data-coil="'+key+'"]');if(e){e.setAttribute('fill',on?'#86d5a7':'none');e.setAttribute('stroke',on?'#16834c':'currentColor');}}
 function status(s){root.querySelector('[data-control-status]').textContent=s;}
 function render(){
 if(kind==='interlock'){
  var cross=mode.value==='button';
  ['F','R'].forEach(function(k){var mine=k==='F'?f:r,other=k==='F'?r:f,cmd=pb===k||pb==='both',stop=!cross||!(pb===(k==='F'?'R':'F')||pb==='both'),lock=!other,live=mine&&!unknown&&stop&&lock;
  mark(k+'stop',stop,live);mark(k+'start',cmd,live&&cmd);mark(k+'hold',mine,live&&mine);mark(k+'lock',lock,live);
  flow(k+'in',live);flow(k+'start',live&&cmd);flow(k+'hold',live&&mine);flow(k+'out',live);coil(k,mine&&!unknown);
  });
  status(unknown?'同時發令：先後未定，不能由靜態圖判斷。請重設。':'F '+(f?'吸合':'釋放')+'；R '+(r?'吸合':'釋放')+'。'+(pb==='R'&&f?'逆轉被 F b 接點阻斷。':''));
 }else if(kind==='sequence'){
  var replace=mode.value==='replace',removed=mode.value==='remove';
  var rr=[2,3,7,8].includes(stage),m2=[3,4,8].includes(stage),m1=[1,2,3,4,7,8].includes(stage)||(replace&&stage===5),on=stage===1||stage===2,hold=replace?m1:rr,back=m2&&!removed;
  if(removed&&stage===4)m1=false;
  if(stage===7)hold=true;
  var backLabel=root.querySelector('[data-contact="back"]').previousElementSibling;
  var holdLabel=root.querySelector('[data-contact="hold"]').previousElementSibling;
  if(holdLabel&&holdLabel.previousElementSibling)holdLabel.previousElementSibling.textContent=replace?'MC1 a':'R a';
  if(backLabel&&backLabel.previousElementSibling)backLabel.previousElementSibling.textContent=removed?'MC2 支路移除':'MC2 a';
  mark('start',on,on);mark('hold',hold,hold);mark('back',back,back);root.querySelector('[data-contact="back"]').style.visibility=removed?'hidden':'visible';flow('start',on);flow('hold',hold);flow('back',back);flow('mc1',m1);coil('mc1',m1);
  var note={0:'待機',1:'ON 閉合，MC1 先吸合',2:'R 吸合，保持支路建立',3:'MC2 吸合，ON 已放開',4:removed?'R 釋放，兩顆線圈供電同一步被切斷':replace?'R 釋放，MC2 線圈失電，MC1 仍自保持':'R 釋放，MC2 線圈已失電，但其接點尚未釋放',5:replace?'MC2 已釋放，MC1 仍自保持':'MC2 已釋放，MC1 失電',6:'OFF 放開，保持停止',7:'OFF 放開，MC1 保持使 R 重新得電',8:'R、MC2 再吸合，未重新按 ON'}[stage];
  status(note+'；R '+(rr||stage===7?'吸合':'釋放')+'；MC1 '+(m1?'得電':'失電')+'；MC2 '+(stage===4?'線圈失電':m2?'得電':'失電')+'。');
 }else{
  var states=[[1,0,1],[1,0,0],[0,1,0],[0,0,0]],s=step<0?[0,0,0]:states[step],p=step>=0,pressed=step===1||step===3;
  var rules=[[[!s[1]],[!!s[2],!!s[0]]],[[!pressed,!s[2]],[!!s[0],!!s[1]]],[[!pressed,!s[1]],[!s[0],!!s[2]]]];
  rules.forEach(function(rule,i){var k='R'+(i+1),ok=p&&rule[0].every(Boolean),out=ok&&rule[1].some(Boolean);rule[0].forEach(function(v,j){mark(k+'s'+j,v,out);});rule[1].forEach(function(v,j){mark(k+'p'+j,v,ok&&v);flow(k+'p'+j,ok&&v);});flow(k+'in',out);flow(k+'out',out);coil(k,!!s[i]);});
  status((step<0?'未送控制電':step===0?'PB1 放開：正轉命令':step===1?'第一次按住：R1 自保持':step===2?'第一次放開：逆轉命令':'第二次按住：全部失磁')+'；R1 '+(s[0]?'吸合':'釋放')+'；R2 '+(s[1]?'吸合':'釋放')+'；R3 '+(s[2]?'吸合':'釋放')+'；MCF '+(s[2]?'ON':'OFF')+'；MCR '+(s[1]?'ON':'OFF')+'。');
 }
 }
 function reset(){f=r=unknown=false;pb='';stage=0;step=-1;render();}
 if(mode)mode.addEventListener('change',reset);
 root.addEventListener('click',function(e){var b=e.target.closest('[data-control-action]');if(!b)return;var a=b.dataset.controlAction;if(a==='reset'){reset();return;}
 if(kind==='interlock'){
 if(unknown)return;
 if(a==='release'){pb='';}
 else{pb=a==='f'?'F':a==='r'?'R':'both';var cross=mode.value==='button';
 if(pb==='both'){if(cross){f=r=false;}else if(!f&&!r){unknown=true;}}
 else if(pb==='F'){if(cross)r=false;if(!r)f=true;}
 else if(pb==='R'){if(cross)f=false;if(!f)r=true;}
 }
 }else if(kind==='sequence'){
 if(a==='start'&&(stage===0||stage===6))stage=1;
 else if(a==='next'){if(stage===1||stage===2||stage===4||stage===7)stage++;}
 else if(a==='stop'&&stage===3)stage=4;
 else if(a==='release'&&stage===5)stage=mode.value==='replace'?7:6;
 }else{
 if(a==='power'&&step<0)step=0;
 else if(a==='press'&&(step===0||step===2))step++;
 else if(a==='release'&&(step===1||step===3))step=(step+1)%4;
 }
 render();
 });render();
});
})();
