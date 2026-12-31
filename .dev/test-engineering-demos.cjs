'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const {verifyProtectionV2}=require('./test-protection-v2.cjs');
const root=path.resolve(__dirname,'../_site');
const scripts=['el-v2','ed002','ed005','ed006','ed008','cad004','me002-torque','me002-gear','el001-ohm','el002-ac','wp005-contact','wp005-coil','plc001-logic','si002-station'];
for(const id of scripts)execFileSync(process.execPath,['--check',path.join(root,'assets/js',id+'.js')]);
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){res.writeHead(404).end();return;}const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));});
async function verify(page,id,origin,motion){
 if(id==='ed002')await verifyProtectionV2(page,origin);
 const response=await page.goto(origin+'/literature/'+id+'/',{waitUntil:'load'});assert.equal(response.status(),200,id);
 let count=0;
 async function demo(prefix,fn){
  const r=page.locator('[data-'+prefix+'-demo]');assert.equal(await r.count(),1,id+' '+prefix);
  const q=k=>r.locator('[data-'+prefix+'-'+k+']');
  const tap=async loc=>{if(await page.evaluate(()=>navigator.maxTouchPoints>0))await loc.tap();else await loc.click();};
  const click=async k=>tap(q(k));
  const preset=async(k,v,last=false)=>{const loc=r.locator('[data-'+prefix+'-'+k+'="'+v+'"]');await tap(last?loc.last():loc.first());};
  const range=async(k,v)=>{await q(k).evaluate((e,n)=>{e.value=String(n);e.dispatchEvent(new Event('input',{bubbles:true}));},v);assert.equal(await q(k).inputValue(),String(v),prefix+' '+k);};
  const read=async(k,re)=>assert.match(await q(k).textContent(),re,prefix+' '+k);
  const attr=async(k,key,value)=>assert.equal(await q(k).getAttribute(key),value,prefix+' '+k+' '+key);
  const hidden=async k=>assert.equal(await q(k).evaluate(e=>getComputedStyle(e).display),'none',prefix+' '+k);
  const waitText=async(k,part)=>page.waitForFunction(([p,k,t])=>document.querySelector('[data-'+p+'-'+k+']')?.textContent.includes(t),[prefix,k,part]);
  const waitChange=async(k,key,before)=>page.waitForFunction(([p,k,a,b])=>{const v=document.querySelector('[data-'+p+'-'+k+']')?.getAttribute(a);return !!v&&v!==b;},[prefix,k,key,before]);
  const playPause=async(k,key)=>{const before=await q(k).getAttribute(key);await click('play');await waitChange(k,key,before);if(motion==='no-preference'){await attr('play','aria-pressed','true');await click('play');await attr('play','aria-pressed','false');}};
  await fn({q,click,preset,range,read,attr,hidden,waitText,waitChange,playPause});
  const dimensions=await r.locator('button,input[type=range],select').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,label:e.textContent||e.getAttribute('aria-label'),height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,viewport:innerWidth})));
  for(const d of dimensions)assert.ok(d.height>=43.5&&d.width>0&&d.left>=-1&&d.right<=d.viewport+1,prefix+' touch target '+JSON.stringify(d));
  assert.ok(await r.locator('svg').first().isVisible(),prefix+' SVG not visible');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),prefix+' overflow');
  count++;console.log('PASS '+id+' '+prefix+' '+motion);
 }
 if(id==='ed002'){
  await demo('step',async({q,click,preset,read,attr})=>{await q('model').locator('polygon').first().waitFor();for(const [v,t] of [['front','正面觀察'],['top','上方觀察'],['right','右側觀察']]){await preset('view',v);await read('label',new RegExp(t));assert.equal(await page.locator('[data-step-view][aria-pressed="true"]').getAttribute('data-step-view'),v);assert.equal(await page.locator('[data-step-panel="'+v+'"]').getAttribute('stroke'),'#b45309');await page.waitForFunction(k=>{const ps=[...document.querySelectorAll('[data-step-model] polygon')];return k==='top'?ps.length===2:k==='front'?ps.length===1&&ps[0].getAttribute('points').startsWith('100.00,128.00'):ps.length===1&&ps[0].getAttribute('points').startsWith('130.00,128.00');},v); }await click('reset');await read('label',/立體零件/);assert.equal(await page.locator('[data-step-view][aria-pressed="true"]').count(),0);});
  await demo('miter',async({q,click,read})=>{assert.ok(await q('prev').isDisabled());for(let i=2;i<=5;i++){await click('next');await read('status',new RegExp('步驟'+i+'／5'));assert.ok(await page.locator('[data-miter-stage="'+i+'"]').first().isVisible());}assert.ok(await q('next').isDisabled());await click('prev');await read('status',/步驟4／5/);await click('reset');await read('status',/步驟1／5/);});
 }
 if(id==='ed005')await demo('plane',async({preset,range,read,attr})=>{await preset('set',60);await read('result',/縮形：50 × 70 mm/);await range('range',45);await read('width',/70.71 mm/);await preset('set',90);await attr('edge','visibility','visible');await attr('projection','visibility','hidden');await preset('set',0,true);await read('result',/真形：100 × 70 mm/);});
 if(id==='ed006')await demo('length',async({preset,range,read,attr})=>{await preset('set',30);await read('result',/俯視86.6 mm；右側50 mm/);await range('range',60);await read('result',/俯視50 mm；右側86.6 mm/);await preset('set',90);await attr('top-point','visibility','visible');await read('result',/俯視0 mm（點）；右側100 mm/);await preset('set',0);await attr('right-point','visibility','visible');await read('result',/俯視100 mm；右側0 mm/);});
 if(id==='ed008')await demo('fit',async({q,preset,range,read})=>{await preset('set',19995);await read('result',/\+0\.005 mm/);await preset('set',20000);await read('result',/理想直徑相同/);await range('hole',20010);await read('result',/\+0\.010 mm/);for(const [v,re] of [['0',/間隙配合/],['1',/過渡配合/],['2',/過盈配合/]]){await q('range').selectOption(v);await read('range-result',re);}await preset('set',20001);await read('result',/-0\.001 mm/);await read('range-result',/間隙配合/);});
 if(id==='cad004')await demo('build',async({q,click,read})=>{assert.ok(await q('prev').isDisabled());for(let i=2;i<=7;i++){await click('next');await read('status',new RegExp('步驟'+i+'／7'));}assert.ok(await q('next').isDisabled());await click('prev');await read('status',/步驟6／7/);await click('reset');await read('status',/步驟1／7/);});
 if(id==='me002'){
  await demo('torque',async({q,click,range,read,waitChange})=>{await read('result',/5\.00 N·m/);await range('force',20);await range('radius',100);await range('angle',30);await read('result',/10\.00 N·m/);for(const a of [0,180]){await range('angle',a);await read('result',/＝0\.00 N·m/);}await range('angle',90);const before=await q('door').getAttribute('transform');await click('play');await waitChange('door','transform',before);await click('reset');await read('result',/5\.00 N·m/);assert.equal(await q('door').getAttribute('transform'),null);});
  await demo('gear',async({range,read,playPause,click})=>{await range('teeth',50);await range('speed',100);await read('result',/減速比2.5:1；輸出40\.00 rpm；理想輸出扭矩5\.00 N·m/);await playPause('one','transform');await click('reset');await read('result',/減速比2:1；輸出50\.00 rpm/);});
 }
 if(id==='el001')await demo('ohm',async({q,range,read,click,attr})=>{await range('v',24);await range('r',4);await read('result',/＝6 A；.*＝144 W/);await range('v',0);await read('result',/＝0 A；.*＝0 W/);assert.equal(await q('flow').evaluate(e=>getComputedStyle(e).visibility),'hidden');await click('toggle');await attr('toggle','aria-pressed','false');await click('reset');await read('result',/＝2 A；.*＝24 W/);});
 if(id==='el002')await demo('ac',async({q,range,read,hidden,playPause,click})=>{await range('f',50);await read('result',/週期20\.00 ms；相鄰相位差120°，時間差6\.67 ms/);await q('mode').selectOption('1');await hidden('b');await hidden('c');await hidden('legend-b');await hidden('legend-c');await read('result',/單相波形/);await playPause('a','d');await click('reset');await read('result',/週期16\.67 ms/);assert.equal(await q('mode').inputValue(),'3');});
 if(id==='wp005'){
  await demo('contact',async({q,click,read})=>{await click('toggle');await read('status',/^按下：NO 閉合，NC 開路/);await click('reset');await read('status',/^未按下/);const hold=q('hold');await hold.scrollIntoViewIfNeeded();const b=await hold.boundingBox();assert.ok(b);await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await read('status',/^按下/);await page.mouse.up();await read('status',/^未按下/);await hold.focus();await page.keyboard.down('Space');await read('status',/^按下/);await page.keyboard.up('Space');await read('status',/^未按下/);});
  await demo('coil',async({click,waitText,attr,read})=>{await click('toggle');await waitText('status','鐵心吸合');await attr('field','visibility','visible');await attr('arm','transform','translate(0 25)');await click('toggle');await waitText('status','線圈斷電');await attr('arm','transform','translate(0 0)');await click('reset');await read('status',/主 NO 開路，輔助 NC 閉合/);});
 }
 if(id==='plc001')await demo('plc',async({q,click,read})=>{for(const m of ['and','or','not']){await click('reset');await q('mode').selectOption(m);let a=0,b=0;for(const [x,y] of (m==='not'?[[0,0],[1,0]]:[[0,0],[0,1],[1,1],[1,0]])){if(x!==a)await click('x0');if(y!==b)await click('x1');a=x;b=y;const out=m==='and'?a&&b:m==='or'?a||b:1-a;await read('result',new RegExp('Y0＝'+out));}if(m==='not')assert.ok(await q('x1').isDisabled());}await click('reset');await read('result',/X0＝0，X1＝0，Y0＝0/);});
 if(id==='si002')await demo('station',async({q,click,read,waitText,attr})=>{for(let i=2;i<=7;i++){await click('next');await read('status',new RegExp('^'+i+'／7'));if(i===4)await read('io',/馬達 OFF；.*伸出命令 ON/);if(i===7)await read('io',/縮回確認 ON/);}await read('count',/完成 1 件/);await click('next');await read('status',/^1／7/);await click('reset');await read('count',/完成 0 件/);await click('play');await waitText('status','2／7');if(motion==='no-preference'){await attr('play','aria-pressed','true');await click('play');await attr('play','aria-pressed','false');}await click('reset');await read('status',/^1／7/);});
 return count;
}

async function verifyElectricalV2(page,origin){
 const ids=["el001","el006","el007","el008","el009","el010","el011","el012","el013","el014","el002","el003","el004","el005","el015","el016","el017","el018","el019","el020","el021","el022","el023","el024","el025","el026","el027","el028","el029","el030","el031","el032"];
 await page.goto(origin+'/literature/engineering/v04/');
 const links=await page.locator('.ind-volume-toc a.lit-card').evaluateAll(es=>es.map(e=>new URL(e.href).pathname.split('/').filter(Boolean).pop()));
 assert.deepEqual(links,ids,'fourth volume sequence');
 for(const [id,type,key,value,expected] of [["el006","resist","l","4","0.0688 Ω"],["el007","source","mode","current","V＝12 V；I＝2 A"],["el008","nodes","node","3","節點 3"],["el008","loops","loop","outer","a → b → c → d → e → f → a"],["el009","resistors","mode","parallel","總電流＝9 A"],["el010","battery","mode","series","等效電壓＝3 V；負載電流＝1 A"],["el011","kcl","a","10","向內 2 A"],["el012","kvl","direction","ccw","−12＋8＋4"],["el013","mixed","a","4","I總＝1.5 A"],["el014","power","h","2","48 Wh"]]){
  const response=await page.goto(origin+'/literature/'+id+'/');assert.equal(response.status(),200);
  const root=page.locator('[data-el-demo="'+type+'"]');assert.equal(await root.count(),1);
  const input=root.locator('[data-el-input="'+key+'"]');const before=await root.locator('[data-el-result]').textContent();
  if(await input.evaluate(e=>e.tagName)==='SELECT')await input.selectOption(value);else await input.evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},value);
  assert.ok((await root.locator('[data-el-result]').textContent()).includes(expected),type);
  await root.locator('[data-el-reset]').click();assert.equal(await root.locator('[data-el-result]').textContent(),before,type+' reset');
  assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
  const index=ids.indexOf(id);assert.ok((await page.locator('.ind-pos').textContent()).includes('第 '+(index+1)+' 篇'),id+' rank');
  if(index<ids.length-1)assert.equal(await page.locator('.eng-article-nav .r-next').getAttribute('href'),'/literature/'+ids[index+1]+'/');
 }
 await page.goto(origin+'/literature/el007/');
 const guide=page.locator('[data-el-symbol-guide]'),cards=guide.locator('[data-el-symbol-card]');
 assert.equal(await guide.count(),1,'single symbol guide');
 assert.equal(await cards.count(),8,'eight symbol/example pairs');
 assert.equal(await page.locator('.lit-body img[src="/assets/research/el007/concept.svg"]').count(),0,'no duplicate concept image');
 assert.equal(await page.locator('.lit-body svg[aria-label="電路常用符號"]').count(),0,'no duplicate inline diagram');
 for(const card of await cards.all()){
  await card.scrollIntoViewIfNeeded();
  const image=card.locator('img');
  await image.evaluate(e=>e.decode());
  assert.ok(await image.evaluate(e=>e.naturalWidth>0&&e.naturalHeight>0),'symbol asset loaded');
  assert.ok((await card.locator('strong').innerText()).length>0&&(await card.locator('span').innerText()).length>0);
 }
 const layout=await cards.evaluateAll(es=>es.map(e=>({x:e.offsetLeft,y:e.offsetTop,bottom:e.offsetTop+e.offsetHeight,width:e.querySelector('img').getBoundingClientRect().width})));
 assert.ok(layout[0].y===layout[1].y&&layout[1].y===layout[2].y&&layout[3].y>layout[2].y,'three symbol cards per row');
 assert.ok(layout[3].y===layout[4].y&&layout[4].y===layout[5].y&&layout[6].y>layout[5].y&&layout[6].y===layout[7].y,'three rows, final pair');
 assert.ok(layout[3].y-Math.max(...layout.slice(0,3).map(e=>e.bottom))>=30,'symbol row breathing room');
 assert.ok(layout.every(e=>e.width<=97),'compact symbol images');
 assert.ok(await guide.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'symbol grid overflow');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'symbol page overflow');
 await page.goto(origin+'/literature/el006/');const wire=page.locator('[data-el-wire]'),res=page.locator('[data-el-demo="resist"]');const width0=Number(await wire.getAttribute('width')),height0=Number(await wire.getAttribute('height'));await res.locator('[data-el-input="l"]').evaluate(e=>{e.value=4;e.dispatchEvent(new Event('input'));});assert.ok(Number(await wire.getAttribute('width'))>width0);await res.locator('[data-el-input="a"]').evaluate(e=>{e.value=4;e.dispatchEvent(new Event('input'));});assert.ok(Number(await wire.getAttribute('height'))>height0);await res.locator('[data-el-input="rho"]').selectOption('0.0282');assert.ok((await res.locator('[data-el-result]').textContent()).includes('0.0282 Ω'));await res.locator('[data-el-reset]').click();assert.equal(Number(await wire.getAttribute('width')),width0);assert.equal(Number(await wire.getAttribute('height')),height0);
 const pot=page.locator('[data-el-demo="potentiometer"]'),slider=pot.locator('[data-el-input="p"]'),wiper=pot.locator('[data-el-pot-wiper]'),result=pot.locator('[data-el-result]');
 assert.equal(await pot.count(),1);
 for(const p of [0,20,80,100,50]){
  await slider.evaluate((e,p)=>{e.value=String(p);e.dispatchEvent(new Event('input',{bubbles:true}));},p);
  assert.equal(await result.textContent(),'A–C＝'+p+' Ω；C–B＝'+(100-p)+' Ω；A–B＝100 Ω。');
  assert.equal(await wiper.getAttribute('transform'),'translate('+(50+240*p/100)+' 0)');
  assert.equal(Number(await pot.locator('[data-el-pot-left]').getAttribute('width')),240*p/100);
  assert.equal(Number(await pot.locator('[data-el-pot-right]').getAttribute('width')),240-240*p/100);
 }
 await slider.evaluate(e=>{e.value='20';e.dispatchEvent(new Event('input',{bubbles:true}));});
 await pot.locator('[data-el-reset]').click();assert.equal(await slider.inputValue(),'50');
 assert.match(await result.textContent(),/A–C＝50 Ω；C–B＝50 Ω；A–B＝100 Ω/);
 assert.ok(await pot.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'potentiometer overflow');
 await page.goto(origin+'/literature/el009/');const sc=page.locator('[data-el-demo="short-circuit"]');assert.ok((await sc.locator('[data-el-result]').textContent()).includes('總電流 2 A'));await sc.locator('[data-el-input="mode"]').selectOption('short');assert.ok((await sc.locator('[data-el-result]').textContent()).includes('R₂ 壓降 0 V；R₂ 電流 0 A；總電阻 4 Ω；總電流 3 A'));assert.equal(await sc.locator('[data-el-text="va"]').textContent(),'a：6 V');await sc.locator('[data-el-reset]').click();assert.equal(await sc.locator('[data-el-text="vb"]').textContent(),'b：4 V');
 await page.goto(origin+'/literature/el012/');const multi=page.locator('[data-el-demo="kvl-sources"]');assert.ok((await multi.locator('[data-el-result]').textContent()).includes('8＋2−4＝6 V'));await multi.locator('[data-el-input="s1"]').selectOption('-1');assert.ok((await multi.locator('[data-el-result]').textContent()).includes('−10 V；電流逆時針'));assert.equal(await multi.locator('[data-el-text="s1p"]').textContent(),'−');assert.equal(await multi.locator('[data-el-text="current"]').textContent(),'I＝−0.833333 mA');await multi.locator('[data-el-input="s3"]').selectOption('1');assert.equal(await multi.locator('[data-el-text="s3p"]').textContent(),'+');await multi.locator('[data-el-reset]').click();assert.equal(await multi.locator('[data-el-text="current"]').textContent(),'I＝0.5 mA');assert.ok((await multi.locator('[data-el-result]').textContent()).includes('8＋2−4＝6 V'));
 await page.goto(origin+'/literature/el013/');
 const lesson=page.locator('[data-el-demo="classroom-current"]'),step=lesson.locator('[data-el-input="step"]'),answer=lesson.locator('[data-el-result]');
 assert.equal(await lesson.count(),1);
 const expected=['12 mA 向上','12−3＝9 mA','0.75 kΩ','2.95 kΩ','0.747 kΩ','6.72 V','兩條支路','6.72 mA'];
 for(let i=0;i<8;i++){
  await step.selectOption(String(i));
  assert.ok((await answer.textContent()).includes(expected[i]),'classroom current step '+i);
  const visible=lesson.locator('[data-el-group]:visible');
  assert.equal(await visible.count(),1);
  assert.equal(await visible.getAttribute('data-el-group'),'step:'+i);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'classroom current overflow '+i);
 }
 await lesson.locator('[data-el-reset]').click();
 assert.equal(await step.inputValue(),'0');assert.match(await answer.textContent(),/12 mA 向上/);
 for(const [id,suffix,expected] of [
 ['el008','redraw',['同一節點','R₅＋R₆','是並聯','R₁ ∥ R₄','最後與 R₃ 串聯']],
 ['el009','fig51',['同一對節點','R₄＝R₂ ∥ R₃','Rₜ＝R₁＋R₄']],
 ['el014','power',['總電流 6 A','V＝2×6＝12 V','48＋24＝72 W']],
 ['el009','open',['I＝0 A','I＝2 A']],
 ['el009','series-short',['0.5 A','10 Ω 電阻電流 0 A']],
 ['el009','parallel-short',['1.642 A','三顆電阻均 0 A、0 V']],
 ['el009','symmetry',['a＝b＝6 V','總電阻仍為 2 Ω','0.316 A']],
 ['el013','q1',['28 V','12 Ω','2 Ω','14 Ω','2 A']],
 ['el013','q2',['110 V','60 Ω','30 Ω','50 Ω','25 Ω','2 A','50 V','1 A']],
 ['el013','q4',['求 I','2 Ω','3 A','V₂＝30−24＝6 V','I₂＝6÷6＝1 A']],
 ['el013','q5',['求 R總','6 Ω','R並＝2 Ω','12 Ω']],
 ['el013','q6',['60 V','14 Ω','7 Ω','I＝4 A']]
 ]){
  await page.goto(origin+'/literature/'+id+'/');
  const demo=page.locator('[data-el-demo="r10-'+suffix+'"]'),mode=demo.locator('[data-el-input="mode"]'),out=demo.locator('[data-el-result]');
  assert.equal(await demo.count(),1,suffix);
  assert.equal(await mode.locator('option').count(),expected.length,suffix+' options');
  for(let j=0;j<expected.length;j++){
   await mode.selectOption(String(j));
   assert.ok((await out.textContent()).includes(expected[j]),suffix+' state '+j);
   const shown=demo.locator('[data-el-group]:visible');
   assert.equal(await shown.count(),1,suffix+' visible');
   assert.equal(await shown.getAttribute('data-el-group'),'mode:'+j);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),suffix+' overflow');
  }
  await demo.locator('[data-el-reset]').click();assert.equal(await mode.inputValue(),'0');assert.ok((await out.textContent()).includes(expected[0]));
 }
 await page.goto(origin+'/literature/el006/');
 const curve=page.locator('[data-el-demo="r10-linear"]'),curveMode=curve.locator('[data-el-input="mode"]'),curveI=curve.locator('[data-el-input="i"]'),curveOut=curve.locator('[data-el-result]');
 assert.equal(await curve.count(),1);
 assert.match(await curveOut.textContent(),/V\/I＝1 Ω/);
 await curveI.fill('4'); assert.match(await curveOut.textContent(),/I＝4 A；V＝4 V；V\/I＝1 Ω/);
 await curveMode.selectOption('nonlinear'); assert.ok(!(await curveOut.textContent()).includes('V/I＝1 Ω'));
 const pt=curve.locator('[data-el-curve-point]'); assert.equal(await pt.getAttribute('cx'),'234');
 await curveI.fill('5');assert.match(await curveOut.textContent(),/V＝5 V；V\/I＝1 Ω/);
 await curve.locator('[data-el-reset]').click(); assert.equal(await curveI.inputValue(),'2');assert.equal(await curveMode.inputValue(),'linear');assert.equal(await pt.getAttribute('cy'),'114');
 const resGuide=page.locator('[data-r10-resistor-guide]'),resCards=resGuide.locator('[data-r10-resistor-card]');
 assert.equal(await resCards.count(),6);
 const rc=await resCards.evaluateAll(es=>es.map(e=>({y:e.offsetTop,b:e.offsetTop+e.offsetHeight,w:e.querySelector('svg').getBoundingClientRect().width})));
 assert.ok(rc[0].y===rc[1].y&&rc[1].y===rc[2].y&&rc[3].y===rc[4].y&&rc[4].y===rc[5].y);
 assert.ok(rc[3].y-Math.max(...rc.slice(0,3).map(e=>e.b))>=30);
 assert.ok(rc.every(e=>e.w<=97));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const temp=page.locator('[data-el-demo="r10-copper-temp"]'),tempInput=temp.locator('[data-el-input="temp"]'),tempOut=temp.locator('[data-el-result]');
 assert.equal(await temp.count(),1);assert.match(await tempOut.textContent(),/100 Ω/);
 await tempInput.fill('30');assert.match(await tempOut.textContent(),/103.12 Ω/);
 await tempInput.fill('-16');assert.match(await tempOut.textContent(),/85.19 Ω/);
 await temp.locator('[data-el-reset]').click();assert.equal(await tempInput.inputValue(),'22');assert.match(await tempOut.textContent(),/100 Ω/);
 assert.equal(await page.locator('[data-r10-special-card]').count(),3);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.goto(origin+'/literature/el002/');assert.ok((await page.locator('.ind-pos').textContent()).includes('第 11 篇'));
 await page.goto(origin+'/literature/el014/#power-energy');assert.equal(await page.locator('#power-energy').count(),1);assert.equal(await page.locator('#horsepower').count(),1);
 console.log('PASS electrical V2 order, 26 demos, reset, navigation and overflow');
}

async function verifyVectorV2(page,origin){
 for(const [id,actions] of [
 ['wp038',[['on','激磁'],['off','失磁']]],
 ['wp039',[['on','COM–NO 導通'],['off','COM–NC 導通']]],
 ['wp041',[['on','MC 吸合'],['trip','MC 釋放'],['reset','控制許可正常']]],
 ['wp020',[['set','置位狀態'],['power','接點保持'],['reset','置位狀態'],['power','NO 路指示燈亮'],['reset','復歸狀態']]]
 ]){
  assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
  const demo=page.locator('[data-vector-demo]');assert.equal(await demo.count(),1);
  await page.waitForFunction(()=>document.querySelector('[data-vector-demo]').dataset.vectorReady==='1');
  for(const [action,expected] of actions){
   await demo.locator('[data-vector-action="'+action+'"]').click();
   assert.ok((await demo.locator('[data-vector-status]').textContent()).includes(expected),id+' '+action);
  }
  assert.ok(await demo.locator('svg').isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS vector V2 relay/contact/chain/memory');
}

async function verifyControlV2(page,origin){
 const cases=[
 ['wp032',[['f','F 吸合'],['release','F 吸合'],['r','逆轉被 F b'],['reset','F 釋放'],['both','先後未定']],null],
 ['wp032',[['f','F 吸合'],['r','R 吸合'],['both','F 釋放；R 釋放']],'button'],
 ['wp042',[['start','MC1 先吸合'],['next','保持支路建立'],['next','MC2 吸合'],['stop','接點尚未釋放'],['next','MC1 失電'],['release','保持停止']],null],
 ['wp042',[['start','MC1 先吸合'],['next','保持支路建立'],['next','MC2 吸合'],['stop','同一步被切斷']],'remove'],
 ['wp042',[['start','MC1 先吸合'],['next','保持支路建立'],['next','MC2 吸合'],['stop','仍自保持'],['next','仍自保持'],['release','重新得電'],['next','未重新按 ON']],'replace'],
 ['wp043',[['power','MCF ON'],['press','R1 自保持'],['release','MCR ON'],['press','全部失磁'],['release','MCF ON'],['reset','未送控制電']],null]
 ];
 for(const [id,actions,mode] of cases){
  assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
  const root=page.locator('[data-control-model]');assert.equal(await root.count(),1);
  await page.waitForFunction(()=>document.querySelector('[data-control-model]').dataset.controlReady==='1');
  if(mode)await root.locator('[data-control-mode]').selectOption(mode);
  for(const [action,expected] of actions){
   await root.locator('[data-control-action="'+action+'"]').click();
   assert.ok((await root.locator('[data-control-status]').textContent()).includes(expected),id+' '+action+' '+expected);
  }
  assert.ok(await root.locator('svg').isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS control V2 interlock/sequence/three relay');
}

async function verifyDeviceV2(page,origin){
 for(const [id,mode,actions] of [
 ['wp044','D',[['on','輸出 ON'],['off','輸出 ON'],['tick','輸出 ON'],['tick','輸出 OFF']]],
 ['wp045','B',[['on','1–3 導通；8–5'],['tick','8–5 導通'],['tick','8–6 導通'],['off','1–4 導通；8–5']]],
 ['wp047','C',[['on','輸出 OFF'],['tick','輸出 OFF'],['tick','輸出 ON'],['off','輸出 ON'],['tick','輸出 ON'],['tick','輸出 OFF']]],
 ['wp048',null,[['on','計數 1／5'],['on','計數 1／5'],['off','計數 1／5'],['on','計數 2／5'],['off','計數 2／5'],['on','計數 3／5'],['off','計數 3／5'],['on','計數 4／5'],['off','計數 4／5'],['on','3–4 導通'],['reset','計數 0／5']]],
 ['wp049',null,[['on','計時中'],['tick','1–2 導通'],['tick','1–4 導通'],['off','1–2 導通']]],
 ['wp050',null,[['on','COM–NO 導通'],['off','COM–NC 導通']]]
 ]){
  assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
  const root=page.locator('[data-device-lab]');assert.equal(await root.count(),1);
  await page.waitForFunction(()=>document.querySelector('[data-device-lab]').dataset.labReady==='1');
  if(mode)await root.locator('[data-lab-mode]').selectOption(mode);
  for(const [action,expected] of actions){await root.locator('[data-lab-action="'+action+'"]').click();assert.ok((await root.locator('[data-lab-status]').textContent()).includes(expected),id+' '+action+' '+expected);}
  assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 await page.goto(origin+'/literature/wp046/');const dial=page.locator('[data-device-lab]');
 await dial.locator('[data-lab-factor]').selectOption('10');await dial.locator('[data-lab-unit]').selectOption('分鐘');await dial.locator('[data-lab-mode]').selectOption('B');
 assert.match(await dial.locator('[data-lab-status]').textContent(),/30 分鐘；一瞬時一限時/);
 console.log('PASS device V2 seven articles');
}

async function verifyLiquidV2(page,origin){
 await page.goto(origin+'/literature/wp051/');
 for(const [kind,actions] of [
 ['g1',[['source','2','MC ON'],['source','1','MC ON'],['dest','2','MC OFF'],['dest','1','MC OFF'],['dest','0','MC ON'],['source','0','MC OFF'],['alarm',null,'BZ 鳴響'],['source','2','BZ 停止']]],
 ['g2',[['dest','2','無高水警報'],['dest','3','異常高水警報'],['dest','1','Tb1 斷開'],['dest','0','Tb1 導通']]],
 ['pump',[['dest','2','MR 記憶泵2'],['dest','1','MC2 OFF'],['dest','0','MC2 ON'],['trip2',null,'MC2 OFF'],['cos','off','MC1 OFF'],['dest','2','MR 記憶泵1'],['dest','0','MC1 OFF'],['cos','auto','MC1 ON'],['cos','manual','MC1 ON'],['manual','2','MC2 OFF']]]
 ]){
 const root=page.locator('[data-liquid-lab="'+kind+'"]');
 await page.waitForFunction(k=>document.querySelector('[data-liquid-lab="'+k+'"]').dataset.levelReady==='1',kind);
 for(const [action,value,expected] of actions){
 if(value===null)await root.locator('[data-level-action="'+action+'"]').click();
 else await root.locator('[data-level="'+action+'"]').selectOption(value);
 assert.ok((await root.locator('[data-level-status]').textContent()).includes(expected),kind+' '+action+' '+expected);
 }
 assert.ok(await root.locator('svg').isVisible());
 }
 const mr=page.locator('#wp051-ratchet');
 await mr.locator('[data-press]').click();assert.match(await mr.locator('[data-state]').textContent(),/1–3、8–6/);
 await mr.locator('[data-press]').click();assert.match(await mr.locator('[data-state]').textContent(),/1–3、8–6/);
 await mr.locator('[data-release]').click();assert.match(await mr.locator('[data-state]').textContent(),/失磁；1–3、8–6/);
 await mr.locator('[data-press]').click();assert.match(await mr.locator('[data-state]').textContent(),/1–4、8–5/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'wp051 overflow');
 console.log('PASS liquid V2 and ratchet');
}

async function verifyPneumaticV2(page,origin){
 for(const [id,actions] of [
 ['pn001',[['extend','1→2 供氣'],['step','行程 25%'],['release','2→3 排氣'],['step','縮回到位']]],
 ['pn002',[['extend','14 有控制壓力'],['step','行程 25%'],['release','14 卸壓'],['step','縮回到位']]],
 ['pn003',[['extend','1V2 節流排氣'],['step','行程 15%'],['retract','1V1 節流排氣'],['step','縮回到位']]],
 ['pn004',[['extend','1V3 2→3 就近快排'],['release','氣導 已解除；閥位保持'],['step','行程 50%'],['step','伸出到位'],['retract','1V2 節流排氣'],['release','氣導 已解除；閥位保持'],['step','行程 91%']]],
 ['pn005',[['extend','PLC Y ON'],['step','行程 25%'],['release','PLC Y OFF'],['step','縮回到位']]]
 ]){
 assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
 const root=page.locator('[data-pneumatic-lab]');assert.equal(await root.count(),1);
 await page.waitForFunction(()=>document.querySelector('[data-pneumatic-lab]').dataset.airReady==='1');
 if(id==='pn005')await root.locator('[data-air-mode]').selectOption('plc');
 for(const [action,expected] of actions){await root.locator('[data-air-action="'+action+'"]').click();assert.ok((await root.locator('[data-air-status]').textContent()).includes(expected),id+' '+action+' '+expected);}
 assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS pneumatic V2 five articles');
}

async function verifyPlcV2(page,origin){
 for(const [id,settings,actions] of [
 ['plc001',[],[['input','外部 X0 ON；輸入映像 OFF'],['step','輸入映像 ON；程式結果 OFF'],['step','程式結果 ON；實體 Y0 OFF'],['step','實體 Y0 ON']]],
 ['plc002',[],[['target','PLC X0 ON'],['target','PLC X0 OFF']]],
 ['plc003',[],[['request','命令 OFF'],['allow','命令 ON；回授 OFF'],['feedback','回授 ON'],['link','畫面資料過期'],['allow','命令 ON；回授 ON']]],
 ['plc004',[['mode','serial']],[['step','X＝20 mm；Y＝0 mm'],['step','X＝40 mm；Y＝0 mm']]],
 ['plc005',[['mode','pnp']],[['target','RY ON；電磁閥 ON'],['power','Y0 ON；RY OFF'],['power','RY ON；電磁閥 ON'],['load','RY ON；電磁閥 OFF']]],
 ['plc006',[['mode','250']],[['input','X0 ON'],['step','目前值 1／10'],['input','目前值 1／10'],['rst','目前值 0／10']]]
 ]){
 assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
 const root=page.locator('[data-plcv-lab]');assert.equal(await root.count(),1);
 await page.waitForFunction(()=>document.querySelector('[data-plcv-lab]').dataset.plcvReady==='1');
 for(const [key,value] of settings)await root.locator('[data-plcv-setting="'+key+'"]').selectOption(value);
 for(const [action,expected] of actions){await root.locator('[data-plcv-action="'+action+'"]').click();assert.ok((await root.locator('[data-plcv-status]').textContent()).includes(expected),id+' '+action+' '+expected);}
 assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS PLC V2 six articles');
}

async function verifyElectricalNewV2(page,origin){
 const cases=[
 ['el003','3','估算電流 2.719 A'],['el004','dcac','逆變'],['el005',null,'輸出功率 36 W'],['el015','both','代數和 0 A'],['el016',null,'＝-5 A'],['el017',null,'一次電流 60 A'],['el018',null,'-40%'],['el019','b','閉合：A、C'],['el020',null,'接表後 4 V'],['el021',null,'380 V'],['el022',null,'7.5 VA'],['el023','2.5','1.5 V'],['el024',null,'60 A'],['el025',null,'7.5%'],['el026','square','有效值 100 V'],['el027',null,'負載電壓 3 V'],['el028',null,'Ra＝6 Ω；Rb＝2 Ω；Rc＝3 Ω'],['el029',null,'375 W'],['el030','critical','80.085%'],['el031',null,'Rs＝198000 Ω'],['el032','cathode','有效高電位']
 ];
 for(const [id,mode,expected] of cases){
  assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
  const root=page.locator('[data-electrical-lab]');assert.equal(await root.count(),1);
  await page.waitForFunction(()=>document.querySelector('[data-electrical-lab]').dataset.elReady==='1');
  if(mode)await root.locator('[data-el-mode]').selectOption(mode);
  assert.ok((await root.locator('[data-el-status]').textContent()).includes(expected),id+' '+expected+' actual '+await root.locator('[data-el-status]').textContent());
  assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS electrical V2 21 articles');
}

async function verifyGeometryV2(page,origin){
 const cases=[
 ['ed001','2','圖面長度 80 mm'],['ed004','different','圓心不同'],['ed007','20.04','超出公差'],['cad001','hole','移除材料'],['cad002','fixed','位置與尺寸皆定義'],['cad003','sweep','沿指定路徑'],['cad005','mirror','對稱幾何'],['cad006','face','仍可繞軸轉動'],['cad007','first','右視在左'],['cad008','broken','後續依賴特徵'],['cam001','post','後處理'],['cam002','mirror','相對基準反射'],['cam003','center','物件未移動'],['cam004','depth','軸向切入量'],['cam005','finish','改善尺寸與表面'],['cam006','machine','機台間的干涉'],['me001','control','依程式協調運動'],['me003','thread','有效牙深與底孔深度不同']
 ];
 for(const [id,mode,expected] of cases){
  assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
  const root=page.locator('[data-geometry-lab]');assert.equal(await root.count(),1);
  await page.waitForFunction(()=>document.querySelector('[data-geometry-lab]').dataset.geoReady==='1');
  await root.locator('[data-geo-mode]').selectOption(mode);
  assert.ok((await root.locator('[data-geo-status]').textContent()).includes(expected),id+' '+expected);
  assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS geometry V2 18 articles');
}

async function verifySystemV2(page,origin){
 for(const [id,mode,expected] of [
 ['si001','plc','依條件判斷'],['si003','60','關節角度 60°'],['si004','etch','選擇性移除薄膜'],['si005','wiring','依核准圖面'],['si006','9','完成比例 90%'],['si007','guide','線性滑軌'],['si008','command','仍需回授證據'],['si009','internal','提高支撐位置']
 ]){
 assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
 const root=page.locator('[data-system-lab]');assert.equal(await root.count(),1);
 await page.waitForFunction(()=>document.querySelector('[data-system-lab]').dataset.systemReady==='1');
 await root.locator('[data-system-mode]').selectOption(mode);
 assert.ok((await root.locator('[data-system-status]').textContent()).includes(expected),id+' '+expected);
 assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS system V2 eight articles');
}

async function verifyWiringV2(page,origin){
 for(const [id,mode,expected] of [
 ['wp001','mc','切換動力'],['wp002','thermal','主接點斷開'],['wp003','9','理想估算 17.62'],['wp004','2','截面積 3.142'],['wp006','2','TB3'],['wp007','80','容量 48 W'],['wp008','closed','共同節點'],['wp009','a','A 分路 切離；B 分路 供電'],['wp010','dc','直流電路參考電位'],['wp012','feedback','故障原因仍待查'],['wp013','3','需 2 包；餘量 6 個']
 ]){
 assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
 const root=page.locator('[data-wiring-lab]');assert.equal(await root.count(),1);
 await page.waitForFunction(()=>document.querySelector('[data-wiring-lab]').dataset.wiringReady==='1');
 await root.locator('[data-wiring-mode]').selectOption(mode);
 assert.ok((await root.locator('[data-wiring-status]').textContent()).includes(expected),id+' '+expected+' actual '+await root.locator('[data-wiring-status]').textContent());
 assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS wiring V2 eleven articles');
}

async function verifyMotorV2(page,origin){
 for(const [id,mode,expected] of [
 ['wp014','3','軸速 1746 rpm'],['wp015','9.1','36.4 A'],['wp016','y','約 127 V'],['wp017','W','W1 與 W2'],['wp018','4','45 機械度'],['wp019','wound','引至外部'],['wp021','down','離開紙面']
 ]){
 assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
 const root=page.locator('[data-motor-lab]');assert.equal(await root.count(),1);
 await page.waitForFunction(()=>document.querySelector('[data-motor-lab]').dataset.motorReady==='1');
 await root.locator('[data-motor-mode]').selectOption(mode);
 assert.ok((await root.locator('[data-motor-status]').textContent()).includes(expected),id+' '+expected);
 assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS motor V2 seven articles');
}

async function verifyFinalWiringV2(page,origin){
 for(const [id,mode,expected] of [
 ['wp030','cut','慣性滑行'],['wp031','rvs','三相電壓'],['wp033','csir-run','整條起動支路切離'],['wp033','cscr-run','副繞組仍參與'],['wp034','80','32 N·m'],['wp035','2.95','89.5%'],['wp036','30','3 N·m'],['wp037','im','相數待查'],['wp040','ss-off','漏電流']
 ]){
 assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);
 const root=page.locator('[data-final-wiring]');assert.equal(await root.count(),1);
 await page.waitForFunction(()=>document.querySelector('[data-final-wiring]').dataset.finalReady==='1');
 await root.locator('[data-final-mode]').selectOption(mode);
 assert.ok((await root.locator('[data-final-status]').textContent()).includes(expected),id+' '+expected);
 assert.ok(await root.locator('svg').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow');
 }
 console.log('PASS final wiring V2 eight articles');
}

async function verifyTouchGestures(page,origin){
 const cdp=await page.context().newCDPSession(page);
 async function gesture(type,points=[]){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});}
 async function point(locator,fraction=.5){await locator.scrollIntoViewIfNeeded();const b=await locator.boundingBox();assert.ok(b);return {x:b.x+b.width*fraction,y:b.y+b.height/2};}
 try{
  await page.goto(origin+'/literature/ed005/');
  const slider=page.locator('[data-plane-range]');
  const a=await point(slider,.2),b=await point(slider,.8);
  await gesture('touchStart',[a]);const start=Number(await slider.inputValue());
  for(let i=1;i<=8;i++)await gesture('touchMove',[{x:a.x+(b.x-a.x)*i/8,y:a.y}]);
  await gesture('touchEnd');const end=Number(await slider.inputValue());assert.ok(end>start+20,'touch slider did not move '+start+' to '+end);
  assert.equal(await page.locator('[data-plane-angle]').textContent(),end+'°');
  await page.locator('[data-plane-set="0"]').last().tap();assert.equal(await slider.inputValue(),'0');
  await page.goto(origin+'/literature/wp005/');
  const hold=page.locator('[data-contact-hold]'),status=page.locator('[data-contact-status]');
  const h=await point(hold);
  await gesture('touchStart',[h]);assert.match(await status.textContent(),/^按下/);
  await gesture('touchEnd');assert.match(await status.textContent(),/^未按下/);
  await gesture('touchStart',[await point(hold)]);assert.match(await status.textContent(),/^按下/);
  await gesture('touchCancel');assert.match(await status.textContent(),/^未按下/);
  await page.goto(origin+'/literature/ed001/');
  await page.locator('.fs [data-fs="l"]').tap();
  const table=page.locator('.eng-table-scroll').first();
  const size=await table.evaluate(e=>({w:e.clientWidth,s:e.scrollWidth}));
  if(size.s>size.w+2){
   const from=await point(table,.85),to=await point(table,.2);
   await gesture('touchStart',[from]);
   for(let i=1;i<=10;i++){await gesture('touchMove',[{x:from.x+(to.x-from.x)*i/10,y:from.y}]);await page.waitForTimeout(20);}
   await gesture('touchEnd');await page.waitForFunction(()=>document.querySelector('.eng-table-scroll').scrollLeft>0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'table swipe page overflow');
  }
  await page.locator('.fs [data-fs="m"]').tap();
  await page.goto(origin+'/literature/si002/');
  await page.locator('.eng-article-nav .r-next').tap();await page.waitForURL('**/literature/si003/');
  await page.locator('.eng-article-nav .r-prev').tap();await page.waitForURL('**/literature/si002/');
  await page.locator('.wb-reader-back').tap();await page.waitForURL('**/literature/engineering/v08/');
  assert.match(await page.locator('.ind-start').textContent(),/繼續閱讀・第 2 篇/);
  await page.locator('.ind-start').tap();await page.waitForURL('**/literature/si002/');
 }finally{await cdp.detach();}
 console.log('PASS F06 touch gestures '+(await page.evaluate(()=>innerWidth)));
}

(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;try{browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});for(const width of [320,390,1280])for(const motion of ['no-preference','reduce']){const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<768,isMobile:width<768,colorScheme:width<768?'dark':'light',reducedMotion:motion,serviceWorkers:'block'});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());let count=0;for(const id of ['ed002','ed005','ed006','ed008','cad004','me002','el001','el002','wp005','plc001','si002'])count+=await verify(page,id,origin,motion);assert.equal(count,14);await verifyElectricalV2(page,origin);await verifyVectorV2(page,origin);await verifyControlV2(page,origin);await verifyDeviceV2(page,origin);await verifyLiquidV2(page,origin);await verifyPneumaticV2(page,origin);await verifyPlcV2(page,origin);await verifyElectricalNewV2(page,origin);await verifyGeometryV2(page,origin);await verifySystemV2(page,origin);await verifyWiringV2(page,origin);await verifyMotorV2(page,origin);await verifyFinalWiringV2(page,origin);if(width<768&&motion==='no-preference')await verifyTouchGestures(page,origin);assert.deepEqual(errors,[],'page errors '+width+' '+motion);console.log('PASS 14 dynamic demos '+width+' '+motion);await page.close();}}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
