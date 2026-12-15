---
title: "虎刺梅：從苞片到植物分枝的數學規律"
date: 2026-12-13
updated: 2026-12-13
category: 自然科學
tags: [植物學, 花序, 日常自然觀察]
article_type: knowledge
description: "為什麼虎刺梅的紅色構造經常成對出現？從杯狀花序、二歧聚繖花序與數學模型理解植物發育。"
version: v1.0
references:
  - title: 鐵海棠 Euphorbia milii
    url: https://www.herbarium.gov.hk/tc/hk-plant-database/plant-detail/index.html?oID=4204&pType=species
    publisher: 香港植物標本室
  - title: Euphorbia milii var. milii
    url: https://www.worldfloraonline.org/taxon/wfo-0000963368
    publisher: World Flora Online（引 Flora of Pakistan）
  - title: Euphorbia milii
    url: https://www.nparks.gov.sg/florafaunaweb/flora/2/0/2005
    publisher: 新加坡國家公園局
  - title: Crown of Thorns
    url: https://hort.extension.wisc.edu/articles/crown-of-thorns-euphorbia-milii/
    publisher: 威斯康辛大學推廣部門
  - title: Euphorbia milii
    url: https://plants.ces.ncsu.edu/plants/euphorbia-milii/
    publisher: 北卡羅來納州立大學
  - title: Crown-of-thorns
    url: https://www.poisonsinfo.health.qld.gov.au/plants-and-mushrooms/crown-of-thorns-euphorbia-milii
    publisher: Queensland Poisons Information Centre
research_limits: "單次外觀觀察不能確認完整發育順序、品種、色素組成或控制苞片數量的特定基因。倍增公式僅為理想化模型。"
---
## 01｜從日常觀察開始

虎刺梅的紅色構造為何常以兩片或四片呈現？先區分一個花序外圍的苞片數量，以及一組花序內的杯狀花序數量。兩者不是同一件事。

## 02｜認識虎刺梅

虎刺梅（學名 *Euphorbia milii*，又稱麒麟花、鐵海棠）屬大戟科大戟屬，原生於馬達加斯加，是具有多肉狀莖及尖刺的灌木，並非仙人掌。<sup class="cite"><a href="#ref-4">[4]</a></sup>

| 構造 | 功能 |
|---|---|
| 根 | 固定植株、吸收水分及礦物質 |
| 莖 | 支撐、運輸及部分儲水 |
| 綠葉 | 光合作用 |
| 尖刺 | 物理防禦 |
| 苞片 | 增加花序可見度 |
| 蜜腺 | 分泌花蜜 |
| 雄花、雌花 | 有性繁殖 |

## 03｜紅色構造不是花瓣

苞片是與花或花序相關的特化葉狀器官。花瓣則屬於花本身。虎刺梅每個杯狀花序通常由兩片醒目的外部苞片襯托，園藝品種可呈紅、粉紅、黃、白等色。<sup class="cite"><a href="#ref-1">[1]</a></sup><sup class="cite"><a href="#ref-3">[3]</a></sup>

<figure>
<svg viewBox="0 0 320 155" role="img" aria-label="兩片紅色苞片包圍一個杯狀花序" style="width:100%;max-width:360px;height:auto">
<ellipse cx="110" cy="72" rx="56" ry="42" fill="#b85e68"/><ellipse cx="210" cy="72" rx="56" ry="42" fill="#b85e68"/><circle cx="160" cy="72" r="15" fill="#c5a151"/><g fill="currentColor" font-size="13" text-anchor="middle"><text x="98" y="20">苞片一</text><text x="222" y="20">苞片二</text><text x="160" y="140">中央：杯狀花序</text></g><path d="M160 90V124" stroke="currentColor"/>
</svg>
<figcaption>圖一：外部苞片與中央花序，概念示意。</figcaption>
</figure>

## 04｜杯狀花序是什麼？

杯狀花序（cyathium）是大戟屬的特殊繁殖構造：杯狀總苞內包含中央一朵高度簡化的雌花及周圍多朵簡化雄花，邊緣具有蜜腺。真正的小花沒有明顯花瓣與花萼。整組外觀像一朵花，卻不是單獨一朵花。<sup class="cite"><a href="#ref-1">[1]</a></sup><sup class="cite"><a href="#ref-3">[3]</a></sup>

## 05｜為何常有兩個、四個？

虎刺梅具有二歧聚繖花序：頂端形成花序，兩側可繼續發育。World Flora Online 收錄的原變種描述記載，一組通常有二至四個杯狀花序，偶可達八個。<sup class="cite"><a href="#ref-1">[1]</a></sup><sup class="cite"><a href="#ref-2">[2]</a></sup>

辨認時先數中央花序，再數外圍苞片；四片完整苞片可能對應兩個杯狀花序。不要單憑紅色輪廓判斷，苞片可能重疊。

## 06｜分枝與數學

假設每一輪所有末端都分成兩個新末端，理想末端數為 N = 2ⁿ（n 為分枝次數），每個末端有兩片苞片時，B = 2N。

| 分枝次數 | 理想末端數 | 苞片數 |
|---|---:|---:|
| 0 | 1 | 2 |
| 1 | 2 | 4 |
| 2 | 4 | 8 |
| 3 | 8 | 16 |

<figure>
<svg viewBox="0 0 320 150" role="img" aria-label="理想二叉分枝，一分二再分四" style="width:100%;max-width:360px;height:auto">
<g fill="none" stroke="#758b66" stroke-width="3"><path d="M160 140V108L80 76L40 35M80 76L120 35M160 108L240 76L200 35M240 76L280 35"/></g>
<g fill="#b85e68"><ellipse cx="31" cy="25" rx="13" ry="12"/><ellipse cx="49" cy="25" rx="13" ry="12"/><ellipse cx="111" cy="25" rx="13" ry="12"/><ellipse cx="129" cy="25" rx="13" ry="12"/><ellipse cx="191" cy="25" rx="13" ry="12"/><ellipse cx="209" cy="25" rx="13" ry="12"/><ellipse cx="271" cy="25" rx="13" ry="12"/><ellipse cx="289" cy="25" rx="13" ry="12"/></g>
<g fill="#c5a151"><circle cx="40" cy="25" r="4"/><circle cx="120" cy="25" r="4"/><circle cx="200" cy="25" r="4"/><circle cx="280" cy="25" r="4"/></g>
</svg>
<figcaption>圖二：理想二元樹的末端倍增，不包含聚繖花序所有發育階段。</figcaption>
</figure>

<div id="crown-model"><label for="crown-depth">理想分枝次數</label> <select id="crown-depth"><option>0</option><option>1</option><option selected>2</option><option>3</option></select><p aria-live="polite" id="crown-result">4 個末端花序，8 片苞片</p><svg id="crown-tree" viewBox="0 0 320 160" role="img" aria-label="理想分枝模型" style="width:100%;max-width:360px;height:auto"></svg></div>

## 07｜為何不是絕對的偶數？

真實聚繖花序存在頂端與側枝發育順序差異，也可能因花序尚未開放、脫落或損傷而呈現奇數。不能由數學模型推論植株必然開出固定數量，也不能由外觀找出控制苞片數量的特定基因。

## 08｜顏色與繁殖策略

鮮豔苞片增加小型花序的可見度，蜜腺則提供吸引授粉者的資源。植物紅色常與花青素相關，黃色可能涉及其他色素；本次沒有對特定植株進行色素分析。

## 09｜防禦、毒性及栽培

尖刺可阻礙取食，乳白色汁液具有刺激性。避免接觸眼睛及皮膚，修剪時戴手套，並讓寵物遠離。若眼睛接觸乳汁，立即用大量清水沖洗並就醫；寵物誤食應聯絡獸醫。<sup class="cite"><a href="#ref-5">[5]</a></sup><sup class="cite"><a href="#ref-6">[6]</a></sup>

栽培宜有充足光照及良好排水，避免長期積水；高溫環境可視需要提供適度遮蔭。可採扦插或種子繁殖。<sup class="cite"><a href="#ref-4">[4]</a></sup><sup class="cite"><a href="#ref-5">[5]</a></sup>

## 10｜實地觀察

定期記錄苞片數、中央花序數、花序梗分枝、開放順序、昆蟲造訪與光照環境。只記錄可見證據，不以單張照片推斷完整發育歷程。

## 11｜自我測驗

<form id="crown-quiz"><fieldset><legend>1. 紅色構造是什麼？</legend><label style="display:block"><input required type="radio" name="crown-q0" value="0"> 花瓣</label><label style="display:block"><input required type="radio" name="crown-q0" value="1"> 苞片</label><label style="display:block"><input required type="radio" name="crown-q0" value="2"> 雄花</label><p id="crown-feedback-0" aria-live="polite"></p></fieldset><fieldset><legend>2. 虎刺梅屬於哪一科？</legend><label style="display:block"><input required type="radio" name="crown-q1" value="0"> 仙人掌科</label><label style="display:block"><input required type="radio" name="crown-q1" value="1"> 大戟科</label><label style="display:block"><input required type="radio" name="crown-q1" value="2"> 薔薇科</label><p id="crown-feedback-1" aria-live="polite"></p></fieldset><fieldset><legend>3. 每個杯狀花序通常有幾片醒目苞片？</legend><label style="display:block"><input required type="radio" name="crown-q2" value="0"> 1</label><label style="display:block"><input required type="radio" name="crown-q2" value="1"> 2</label><label style="display:block"><input required type="radio" name="crown-q2" value="2"> 4</label><p id="crown-feedback-2" aria-live="polite"></p></fieldset><fieldset><legend>4. 四個完整杯狀花序通常有幾片苞片？</legend><label style="display:block"><input required type="radio" name="crown-q3" value="0"> 4</label><label style="display:block"><input required type="radio" name="crown-q3" value="1"> 6</label><label style="display:block"><input required type="radio" name="crown-q3" value="2"> 8</label><p id="crown-feedback-3" aria-live="polite"></p></fieldset><fieldset><legend>5. 花序數量必然是偶數嗎？</legend><label style="display:block"><input required type="radio" name="crown-q4" value="0"> 是</label><label style="display:block"><input required type="radio" name="crown-q4" value="1"> 否</label><p id="crown-feedback-4" aria-live="polite"></p></fieldset><fieldset><legend>6. 鮮豔苞片的繁殖作用？</legend><label style="display:block"><input required type="radio" name="crown-q5" value="0"> 吸收水分</label><label style="display:block"><input required type="radio" name="crown-q5" value="1"> 吸引授粉者</label><label style="display:block"><input required type="radio" name="crown-q5" value="2"> 產生尖刺</label><p id="crown-feedback-5" aria-live="polite"></p></fieldset><fieldset><legend>7. 防禦構造有哪些？</legend><label style="display:block"><input required type="radio" name="crown-q6" value="0"> 尖刺與刺激性乳汁</label><label style="display:block"><input required type="radio" name="crown-q6" value="1"> 花蜜與花粉</label><label style="display:block"><input required type="radio" name="crown-q6" value="2"> 花瓣與果實</label><p id="crown-feedback-6" aria-live="polite"></p></fieldset><button type="submit">計分</button> <button type="reset">重新測驗</button><p id="crown-score" role="status"></p></form>

<script>
(function(){
var s=document.getElementById('crown-depth'), out=document.getElementById('crown-result'), tree=document.getElementById('crown-tree');
function draw(){var n=Number(s.value), m=2**n;out.textContent=m+' 個末端花序，'+(2*m)+' 片苞片';var svg='';for(var l=1;l<=n;l++){for(var i=0;i<2**l;i++){var x=(i+.5)*320/2**l,px=(Math.floor(i/2)+.5)*320/2**(l-1);svg+='<line x1="'+px+'" y1="'+(145-(l-1)*110/n)+'" x2="'+x+'" y2="'+(145-l*110/n)+'" stroke="#758b66" stroke-width="2"/>';}}for(var j=0;j<m;j++){var x=(j+.5)*320/m;svg+='<ellipse cx="'+(x-7)+'" cy="35" rx="10" ry="11" fill="#b85e68"/><ellipse cx="'+(x+7)+'" cy="35" rx="10" ry="11" fill="#b85e68"/><circle cx="'+x+'" cy="35" r="4" fill="#c5a151"/>';}if(n===0)svg+='<path d="M160 145V48" stroke="#758b66" stroke-width="2"/>';tree.innerHTML=svg;}s.addEventListener('change',draw);draw();
var f=document.getElementById('crown-quiz'), a=[1,1,1,2,1,1,0], labels=["苞片","大戟科","2","8","否","吸引授粉者","尖刺與刺激性乳汁"];f.addEventListener('submit',function(e){e.preventDefault();var data=new FormData(f), score=0;a.forEach(function(v,i){var ok=Number(data.get('crown-q'+i))===v;score+=ok?1:0;document.getElementById('crown-feedback-'+i).textContent=ok?'答對了':'正確答案：'+labels[i];});document.getElementById('crown-score').textContent='得分：'+Math.round(score/a.length*100)+' 分（'+score+'/'+a.length+'）';});f.addEventListener('reset',function(){a.forEach(function(v,i){document.getElementById('crown-feedback-'+i).textContent='';});document.getElementById('crown-score').textContent='';});
})();
</script>
