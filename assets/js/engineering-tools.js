/* R08: offline learning only. No storage, network, equipment control or design recommendations. */
(function(){
'use strict';
function el(tag,text){var e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function add(parent,tag,text){var e=el(tag,text);parent.appendChild(e);return e;}
function field(p,label,value,min,max,step){var l=add(p,'label',label),i=add(l,'input');i.type='number';i.inputMode='decimal';i.value=value;i.min=min;i.max=max;i.step=step||'any';i.required=true;return i;}
function choose(p,label,options){var l=add(p,'label',label),s=add(l,'select');options.forEach(function(x){var o=add(s,'option',x[1]);o.value=x[0];});return s;}
function num(i){var v=i.valueAsNumber;if(i.value.trim()===''||!i.checkValidity()||!Number.isFinite(v))throw Error('請輸入欄位允許的數值。');return v;}
function fmt(v){return Number(v.toFixed(4)).toString();}
function output(p){var o=add(p,'div');o.className='et-output';o.setAttribute('role','status');o.setAttribute('aria-live','polite');return o;}
function run(p,fn){var b=add(p,'button','計算並解釋');b.type='button';var o=output(p);function update(){try{o.textContent=fn();}catch(e){o.textContent=e.message;}}b.addEventListener('click',update);update();return o;}
function button(p,t,fn){var b=add(p,'button',t);b.type='button';b.addEventListener('click',fn);return b;}
function et001(p){var phase=choose(p,'供電方式',[['3','平衡三相'],['1','單相']]),unit=choose(p,'輸出功率單位',[['hp','HP（機械馬力）'],['kw','kW'],['w','W']]),power=field(p,'機械輸出功率',1,.001,1000000),voltage=field(p,'電壓有效值 V（三相填線電壓）',220,1,100000),pf=field(p,'功率因數 PF（0～1，不含 0）',.8,.01,1),eff=field(p,'效率 η（0～1，不含 0）',.9,.01,1);
run(p,function(){var n=num(power),w=n*(unit.value==='hp'?746:unit.value==='kw'?1000:1),v=num(voltage),f=num(pf),e=num(eff),k=phase.value==='3'?Math.sqrt(3):1;return '① 輸出功率＝'+fmt(w)+' W。\n② 輸入有效功率＝'+fmt(w)+' ÷ '+fmt(e)+' ≈ '+fmt(w/e)+' W。\n③ 估算電流＝'+fmt(w)+' ÷ ('+(k===1?'':'√3 × ')+fmt(v)+' × '+fmt(f)+' × '+fmt(e)+') ≈ '+fmt(w/(k*v*f*e))+' A。\n假定正弦、平衡（若三相）及穩態。不是實測、啟動電流、斷路器或線徑選型值。';});}
function et002(p){var v=field(p,'相同直流電壓 V',24,.1,1000),a=field(p,'負載 A 電流（A）',.8,0,10000),b=field(p,'負載 B 電流（A）',.5,0,10000),c=field(p,'負載 C 電流（A）',.2,0,10000),w=field(p,'假設電源額定輸出 W',60,.1,1000000);
run(p,function(){var volts=num(v),sum=num(a)+num(b)+num(c),need=volts*sum,cap=num(w),equal=Math.abs(need-cap)<=Number.EPSILON*8*Math.max(Math.abs(need),Math.abs(cap),1);return '① 同電壓、同時穩態負載電流相加＝'+fmt(sum)+' A。\n② P＝V × I＝'+fmt(volts)+' × '+fmt(sum)+'＝'+fmt(need)+' W。\n③ 假設額定功率與電壓同時適用，W ÷ V＝'+fmt(cap/volts)+' A。\n數學比較：需求功率'+(equal?'等於':need>cap?'大於':'小於')+'假設額定功率。這不是可用或安全的判定；仍須核對型錄、峰值、降額及保護。';});}
function dia(n){return .127*Math.pow(92,(36-n)/39);}
function et003(p){var opts=[];for(var j=-3;j<=40;j++)opts.push([String(j),j<=0?'AWG '+('0'.repeat(1-j)):'AWG '+j]);var s=choose(p,'選擇 AWG 線規',opts);s.value='14';var a=field(p,'比較：公制導體截面積 mm²',2,.005,107.3);
run(p,function(){var n=Number(s.value),d=dia(n),area=Math.PI*d*d/4,target=num(a),closest=-3,diff=Infinity;for(var k=-3;k<=40;k++){var ar=Math.PI*dia(k)*dia(k)/4,dist=Math.abs(ar-target);if(dist<diff){diff=dist;closest=k;}}return 'AWG '+(n<=0?'0'.repeat(1-n):n)+' 的名目裸實心導體直徑約 '+fmt(d)+' mm；截面積 πd²/4 ≈ '+fmt(area)+' mm²。\n'+fmt(target)+' mm² 在本工具範圍內截面積最接近 AWG '+(closest<=0?'0'.repeat(1-closest):closest)+'（約 '+fmt(Math.PI*dia(closest)**2/4)+' mm²）。\n這是幾何尺寸近似，不是外含絕緣直徑、容許電流、替代線材或端子相容性。';});}
var questions=[
['breaker','有操作手柄，具保護跳脫功能','斷路器','保護迴路是主要功能之一；實際額定及保護能力看型錄。'],
['contactor','控制訊號使內部接點切換動力','電磁接觸器','接觸器主要切換負載，不可單獨當作所有過電流保護。'],
['plc','具有輸入、CPU 與輸出區','PLC','PLC 接收訊號、執行程式、更新輸出。'],
['terminal','多組分隔的導線連接位置','端子台','端子台主要提供導線連接及介面，不是控制器。'],
['supply','標示交流輸入與直流輸出','電源供應器','提供適用控制電源，須查額定及環境條件。']
];
function et004(p){var idx=0,q=add(p,'p'),im=add(p,'img');im.className='et-quiz-img';im.width=260;im.height=140;var answers=add(p,'div');answers.className='et-answers';var o=output(p);function paint(){var row=questions[idx];q.textContent='第 '+(idx+1)+' / '+questions.length+' 題：'+row[1]+'。這可能是哪類元件？';im.src='/assets/research/et004/'+row[0]+'.svg';im.alt='自製外觀及功能特徵示意：'+row[1];answers.textContent='';o.textContent='選擇名稱，再查看解釋。';questions.forEach(function(r){button(answers,r[2],function(){o.textContent=(r===row?'答對了。':'再想想。正確名稱：'+row[2]+'。')+row[3];});});}button(p,'下一題',function(){idx=(idx+1)%questions.length;paint();});paint();}
function et005(p){var a=choose(p,'S1：有沒有啟動請求？',[['0','否'],['1','是']]),b=choose(p,'P：一般教學允許條件成立嗎？',[['0','否'],['1','是']]),o=output(p);function update(){var on=a.value==='1'&&b.value==='1';o.textContent='S1 '+(a.value==='1'?'成立':'不成立')+' → P '+(b.value==='1'?'成立':'不成立')+' → AND（且）判斷 → K1 命令'+(on?'成立':'不成立')+'。\n'+(on?'兩個條件同時成立，才發出命令。':'至少一個條件未成立，所以不發出命令。')+' 命令不是實際動作回饋；這不是安全控制、接線或自保持電路。';}a.addEventListener('change',update);b.addEventListener('change',update);update();}
function et006(p){var sets=field(p,'教學模型套數',3,1,10000,1),per=field(p,'每套端子標記（個）',4,0,10000,1),spare=field(p,'已核准備品（個）',2,0,10000,1),pack=field(p,'一包有幾個',10,1,10000,1);
run(p,function(){var n=num(sets),u=num(per),s=num(spare),b=num(pack),base=n*u,total=base+s,count=Math.ceil(total/b);return '① 基本需求＝'+n+' × '+u+'＝'+base+' 個。\n② 加上已核准備品＝'+base+'＋'+s+'＝'+total+' 個。\n③ 包數＝'+total+' ÷ '+b+'，不足一包進位＝'+count+' 包。\n④ 購入 '+count*b+' 個，扣除總需求餘 '+(count*b-total)+' 個。\n這是計數練習，不代替核准圖面、型號及採購審查。';});}
function et007(p){add(p,'p','假想情境：A 線輸送站 02，10:15 收到搬運請求，但未運轉。原因尚未查明。');var a=choose(p,'怎麼寫實際現象？',[['bad','馬達已燒壞'],['ok','畫面有搬運請求，但輸送帶未運轉']]),b=choose(p,'怎麼寫原因？',[['bad','PLC 一定故障'],['ok','原因待確認']]),c=choose(p,'怎麼處理？',[['bad','自行拆開通電檢查'],['ok','依現場規定回報負責人，不自行通電測試']]);var o=output(p);button(p,'檢查回報',function(){var ok=[a,b,c].filter(function(i){return i.value==='ok';}).length;o.textContent='正確 '+ok+' / 3 項。\n參考回報：A 線輸送站 02，10:15，畫面有搬運請求，但輸送帶未運轉。原因待確認；依現場規定回報負責人，不自行通電測試。\n先寫已知現象、把推測與事實分開、依安全程序處置。';});o.textContent='選擇三個欄位後檢查。';}
var handlers={et001:et001,et002:et002,et003:et003,et004:et004,et005:et005,et006:et006,et007:et007};document.querySelectorAll('[data-et]').forEach(function(p){var f=handlers[p.getAttribute('data-et')];if(!f)return;var controls=add(p,'div');controls.className='et-fields';f(controls);var fallback=p.querySelector('.et-fallback');if(fallback)fallback.hidden=true;});
})();
