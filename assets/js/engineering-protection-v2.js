/* Offline evidence and protection concepts. Not equipment control. */
(function(){'use strict';document.querySelectorAll('[data-protection-lab]').forEach(function(root){
if(root.dataset.protectionReady)return;root.dataset.protectionReady='1';
var g=root.querySelector('[data-protection-drawing]'),status=root.querySelector('[data-protection-status]'),blue='#5487b5',orange='#b87538',green='#16834c',gray='#8e9ba8';
function t(x,y,s,z){return '<text x="'+x+'" y="'+y+'" font-size="'+(z||12)+'" text-anchor="middle" fill="currentColor">'+s+'</text>';}
function p(d,c,w,dash){return '<path d="'+d+'" stroke="'+(c||'currentColor')+'" stroke-width="'+(w||2)+'" fill="none"'+(dash?' stroke-dasharray="5 4"':'')+'/>';}
function r(x,y,w,h,f){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+(f||'none')+'" stroke="currentColor"/>';}
function c(x,y,a,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+a+'" fill="'+(f||'none')+'" stroke="currentColor"/>';}
function b(x,y,w,h,label,f){return r(x,y,w,h,f)+t(x+w/2,y+h/2+4,label);}
function rows(a){return a.map(function(v,i){return b(20,12+i*51,300,38,v[0],v[1]);}).join('');}
function arrow(x,y,X,Y,col){var a=Math.atan2(Y-y,X-x);return p('M'+x+' '+y+'L'+X+' '+Y+'M'+(X-9*Math.cos(a-.5))+' '+(Y-9*Math.sin(a-.5))+'L'+X+' '+Y+'L'+(X-9*Math.cos(a+.5))+' '+(Y-9*Math.sin(a+.5)),col,2.5);}
function render(){var k=root.dataset.protectionLab,m=root.querySelector('[data-protection-mode]').value,s='',o='';
switch(k){
case 'fuse':var intact=m==='intact';s=b(12,82,70,44,'電源')+r(105,60,130,88)+p('M82 104H115M225 104H258',intact?green:gray,3)+c(115,104,4)+c(225,104,4)+p(intact?'M115 104H225':'M115 104H157M183 104H225',intact?green:orange,4)+b(258,82,70,44,'負載')+t(170,48,'熔體')+t(170,177,intact?'熔體連續':'熔體缺口')+t(170,201,'電源側仍可能帶電');o=intact?'熔體連續：支路可形成通路。':'完成啟斷：熔體斷開；電源側仍可能帶電。';break;
case 'trip':var on=m==='on';s=r(45,15,250,180)+b(105,30,130,45,m==='tripped'?'TRIPPED':on?'ON':'OFF',m==='tripped'?'#e5bd90':'none')+p('M65 130H125M215 130H275')+c(125,130,4)+c(215,130,4)+p(on?'M125 130H215':'M125 130L205 94',on?green:orange,3)+t(170,170,on?'主接點閉合':'主接點分開');o=m==='tripped'?'TRIPPED：保護機構已動作，原因待查。':on?'ON：主接點閉合，不代表負載一定運轉。':'OFF：主接點分開，不代表已確認無電。';break;
case 'zct':var ret=Number(m)/100,diff=200-Number(m);s='<ellipse cx="170" cy="90" rx="30" ry="65" fill="none" stroke="'+gray+'" stroke-width="10"/>'+arrow(25,55,310,55,blue)+arrow(310,115,25,115,blue)+t(100,43,'去程 2.00 A')+t(240,140,'回程 '+ret.toFixed(2)+' A');if(diff)s+=p('M310 115V178H25V115',orange,2,true)+arrow(240,178,100,178,orange);s+=t(170,202,'圈外回程 '+(diff*10)+' mA');o='圈內代數和 '+(diff*10)+' mA；不能只憑此值判定保護動作。';break;
case 'elv':var stage=['voltage','isolated','grounded','pelv'].indexOf(m);s=rows([['負載額定 DC 24 V','#b5cde1'],['電源保護隔離',stage>=1?'#b5cde1':'none'],['控制側依設計接地',stage>=2?'#b5cde1':'none'],['其餘 PELV 條件',stage===3?'#b5cde1':'none']]);o=['僅知24 V：保護類型待查。','已記載隔離：仍需查整個回路。','已知接地：排除 SELV，其餘條件待查。','案例文件確認全部 PELV 條件：可記為 PELV，不代表可觸碰。'][stage];break;
case 'fire':s=rows([['燃燒物：'+(m==='paper'?'紙箱':m==='electrical'?'設備材料待辨認':'待辨認'),'#b5cde1'],['供電：'+(m==='electrical'?'仍帶電':'未知'),'#e5bd90'],['通報：燃燒物與供電狀態','none'],['優先安全撤離與通報119','none']]);o=m==='paper'?'紙屬普通可燃物；仍須確認附近電氣危害。':m==='electrical'?'通電設備涉及 C 類電氣危害，不可潑水。':'馬達停止不能證明已無電；供電狀態未知。';break;
case 'detector':s=rows([['非接觸筆未響',m!=='off'?'#b5cde1':'none'],['開關 OFF',m!=='pen'?'#b5cde1':'none'],['正式停電確認紀錄：缺少','#e5bd90']]);o='目前資料不足，不能判定已無電。';break;
case 'rescue':s=rows([['現場電氣危害：'+(m==='hazard'?'未確認解除':'已確認安全'),m==='hazard'?'#e5bd90':'#b5cde1'],['安全處通報119','none'],[m==='hazard'?'不接近、不碰觸傷者':m==='safe'?'評估反應與正常呼吸':'無反應、無正常呼吸','none'],[m==='breath'?'依119指示 CPR，請人取 AED':'依119指示處理','none']]);o=m==='hazard'?'疑似仍帶電：保持距離，在安全處通報119。':m==='safe'?'確認安全後才接近評估反應與正常呼吸。':'依119指示立即 CPR，請旁人取得 AED。';break;
case 'ppe':s=rows([['飛散碎屑／眼面防護',m==='chips'?'#b5cde1':'none'],['捲入與工件旋轉／適當夾持',m==='rotation'?'#b5cde1':'none'],['電氣危害／隔離及正式確認',m==='electric'?'#b5cde1':'none']]);o={chips:'眼面防護處理飛屑，仍須核對護罩等措施。',rotation:'護目鏡不能阻止工件旋轉或捲入。',electric:'OFF 指示不能代替電氣隔離及正式停電確認。'}[m];break;
}g.innerHTML=s;status.textContent=o;}
root.addEventListener('change',render);render();});})();