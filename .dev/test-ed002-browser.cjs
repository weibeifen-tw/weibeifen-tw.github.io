'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright-core');

const quizExpected = Object.fromEntries([
 ...[3,5,3,3,5,3,4,4,4].map((n,i)=>['ed00'+(i+1),n]),
 ...[3,3,4,3,4,3,4,3].map((n,i)=>['cad00'+(i+1),n]),
 ...[4,3,4,4,4,3].map((n,i)=>['cam00'+(i+1),n]),
 ...[['me',3],['el',31],['wp',43],['plc',5],['si',9]].flatMap(([prefix,n])=>Array.from({length:n},(_,i)=>[prefix+String(i+1).padStart(3,'0'),3]))
]);
quizExpected.el008=4;
quizExpected.el012=4;
quizExpected.el014=4;
quizExpected.el013=11;
quizExpected.el009=9;
quizExpected.el006=16;
for(const id of ['si001','si002','si003','si004','si005','si007','me001'])quizExpected[id]=4;
Object.assign(quizExpected,{el027:2,el028:1,el029:1,el030:1,el031:2,el032:5,pn001:5,pn002:6,pn003:6,pn004:6});
Object.assign(quizExpected,{wp044:8,wp045:3,wp046:6,wp047:3,wp048:3,wp049:3,wp050:3,wp051:3,wp052:3,wp053:3,pn005:3,plc006:4});
assert.equal(Object.keys(quizExpected).length,131);
assert.equal(Object.values(quizExpected).reduce((a,b)=>a+b,0),458);
async function verifyQuiz(page,id,width,theme){
 if(['wp051','wp052','wp053','wp050','wp049','pn005','plc006','pn004','pn003','pn002','pn001','el032','si009','el026','el025','el024','el023','el022','el021','el020','el019','el018','el017','el016','el015','wp014','wp015','wp016','wp017','wp018','wp019','wp020','wp021','wp022','wp023','wp024','wp025','wp026','wp027','wp028','wp029','wp030','wp031','wp032','wp033','wp034','wp035','wp036','wp037','wp038','wp039','wp040','wp041','wp042','wp043','wp044','wp045','wp046','wp047','wp048','wp049','wp050','wp051','wp052','wp053'].includes(id)){
  const questions=page.locator('.lit-body h2').filter({hasText:'紙上練習'}).locator('xpath=following-sibling::*[1][self::ol]/li');
  assert.equal(await questions.count(),quizExpected[id]);
  assert.equal(new Set(await questions.allTextContents()).size,quizExpected[id]);
  return questions.count();
 }
 const result=await page.locator('.lit-body').evaluate(body=>{
  const hs=[...body.querySelectorAll('h2')];
  const start=hs.find(h=>h.textContent.trim()==='觀念自我檢查');
  const end=hs.find(h=>h.textContent.trim()==='結語');
  if(!start||!end)return {error:'missing quiz boundaries',count:0};
  const ds=[...body.querySelectorAll('details')].filter(d=>(start.compareDocumentPosition(d)&Node.DOCUMENT_POSITION_FOLLOWING)&&(d.compareDocumentPosition(end)&Node.DOCUMENT_POSITION_FOLLOWING));
  const issues=[],questions=new Set();
  for(const [i,d] of ds.entries()){
   const q=d.querySelector(':scope > summary'),a=d.querySelector(':scope > p');
   const prefix='Q'+(i+1)+': ';
   if(!q||!q.textContent.trim()||!a||!a.textContent.trim()){issues.push(prefix+'missing question/answer');continue;}
   const name=q.textContent.trim();
   if(questions.has(name))issues.push(prefix+'duplicate question');
   questions.add(name);
   if(d.open)issues.push(prefix+'not initially collapsed');
   if(d.open)d.open=false;
   q.click();
   if(!d.open)issues.push(prefix+'did not open');
   const rect=a.getBoundingClientRect(),style=getComputedStyle(a);
   if(rect.width<=0||rect.height<=0||style.display==='none'||style.visibility==='hidden')issues.push(prefix+'answer not rendered');
   if(document.documentElement.scrollWidth>innerWidth+1)issues.push(prefix+'page overflow after opening');
   q.click();
   if(d.open)issues.push(prefix+'did not close');
  }
  return {count:ds.length,issues};
 });
 const context=id+' '+width+' '+theme;
 assert.equal(result.error,undefined,context+' '+result.error);
 assert.equal(result.count,quizExpected[id],context+' quiz count');
 assert.deepEqual(result.issues,[],context+' '+JSON.stringify(result.issues));
 return result.count;
}

async function verifyEngineeringNav(page,id){
 const info=await page.locator('.eng-article-nav').evaluate(nav=>{
  function lum(c){const m=c.match(/[\d.]+/g);if(!m||m.length<3)return NaN;return m.slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);}
  return [...nav.querySelectorAll('a')].map(a=>{const span=a.querySelector('span'),small=a.querySelector('small'),bg=getComputedStyle(a).backgroundColor==='rgba(0, 0, 0, 0)'?getComputedStyle(document.body).backgroundColor:getComputedStyle(a).backgroundColor,style=getComputedStyle(span),contrast=c=>{const l=[lum(c),lum(bg)].sort((a,b)=>b-a);return(l[0]+.05)/(l[1]+.05);};return {title:span.textContent,contrast:contrast(style.color),labelContrast:contrast(getComputedStyle(small).color),wrap:style.whiteSpace,overflow:span.scrollWidth>span.clientWidth+1};});
 });
 assert.ok(info.length,id+' missing navigation');const layout=await page.locator('.lit-article').evaluate(e=>{const n=e.querySelector('.r-nav'),a=[...n.querySelectorAll('a')],r=e.querySelector('.research-refs'),rel=e.querySelector('.lit-rel');return {cols:getComputedStyle(n).gridTemplateColumns.split(' ').length,count:a.length,gap:parseFloat(getComputedStyle(n).rowGap),top:parseFloat(getComputedStyle(n).marginTop),width:innerWidth,refs:r?parseFloat(getComputedStyle(r.querySelector('summary')).minHeight):44,related:rel?getComputedStyle(rel).gridTemplateColumns.split(' ').length:1};});assert.equal(layout.cols,2,id+' footer columns');assert.ok(layout.gap===10&&layout.refs>=44,id+' footer spacing');if(layout.width<768)assert.equal(layout.related,1,id+' mobile related links');for(const x of info){assert.ok(x.contrast>=4.5&&x.labelContrast>=4.5,id+' low contrast '+JSON.stringify(x));assert.equal(x.wrap,'normal',id+' title wrap');assert.equal(x.overflow,false,id+' clipped title');}
}
async function verifyEngineeringRecent(page,origin,vol,id,rank){
 await page.goto(origin+'/literature/engineering/v'+vol+'/');
 assert.equal(await page.locator('.ind-start').getAttribute('href'),'/literature/'+id+'/');
 assert.equal(await page.locator('.ind-start').textContent(),'繼續閱讀・第 '+rank+' 篇');
 assert.match(await page.locator('[data-eng-recent-note]').textContent(),new RegExp('上次讀到第 '+rank+' 篇'));
 assert.equal(await page.locator('.eng-recent-current').getAttribute('href'),'/literature/'+id+'/');
 assert.equal(await page.locator('.eng-recent-mark').count(),1);
 assert.equal(await page.evaluate(()=>window.WBReadingStore.listLast()['engineering-v'+location.pathname.match(/v(\d+)\/$/)[1]]),undefined);
}


const formulaSamples={
 el006:['V/I 均為 1 Ω','P＝I²R','103.12 Ω','85.19 Ω','αₜ₁＝α₀÷(1＋α₀t₁)'],
 ed006:['√(4²＋3²)＝5','√(ΔW²＋ΔH²＋ΔD²)'],
 ed007:['0.001 mm＝1 μm','20.000＋（−0.010）＝19.990 mm'],
 ed008:['C＝D−d','Cmin＝孔下限−軸上限','Cmax＝孔上限−軸下限'],
 cam004:['Vc＝π×D×n÷1000','n＝1000×Vc÷(π×D)','Vf＝fz×z×n'],
 me002:['扭矩＝力×力臂','5×3＝15 mm'],
 el001:['I＝V÷R'],
 el007:['I＝24÷24＝1 A','V＝0.004×250＝1 V','V＝0.020×250＝5 V'],
 el009:['Rₜ＝R₁＋R₂＋R₃＋⋯','1/Rₜ＝1/R₁＋1/R₂＋1/R₃＋⋯','Rₜ＝(R₁×R₂)÷(R₁＋R₂)','−V＋0＋Vab＝0','Iab＝(Va−Vb)÷R＝0'],
 el013:['V₁＝V總×R₁÷(R₁＋R₂)','I₁＝I總×R₂÷(R₁＋R₂)','60−12−3I−7I−2I＝0'],
 el008:['R₁ ∥ R₄','最後加 R₃ 得 5 Ω'],
 el012:['Rₜ＝2＋1＋4.5＋3＋1.5＝12 kΩ','I＝6÷12＝0.5 mA'],
 el014:['P＝12 V×2 A＝24 W','0.024 kWh','P＝V×(V/R)＝V²/R','P₁＋P₂＝48＋24＝72 W'],
 el002:['110×√2＝155.6 V','360°÷3＝120°','線電壓＝√3×相電壓'],
 el003:['PF＝P/S','I＝Pout÷(√3×V線×PF×η)','1036÷(√3×220)≈2.72 A'],
 el005:['75÷24＝3.125 A','24×1.5＝36 W'],
 wp003:['17.620×1.5＝26.430 A'],
 wp004:['R＝ρL/A','P＝I²R＝2²×1＝4 W','d＝0.127 × 92^((36−n)/39) mm']
};
async function verifyMedia(page,selector,id,altRequired=false){
 const images=page.locator(selector);
 const n=await images.count();
 assert.ok(n>0,id+' missing images');
 for(const img of await images.all()){
  await img.scrollIntoViewIfNeeded();
  const data=await img.evaluate(async e=>{
   await e.decode();
   const r=e.getBoundingClientRect();
   const shelf=e.closest('.ind-shelf'),sr=shelf&&shelf.getBoundingClientRect();
   return {src:e.currentSrc,alt:e.getAttribute('alt'),naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight,width:r.width,height:r.height,left:r.left,right:r.right,viewport:innerWidth,shelf:shelf?{left:sr.left,right:sr.right,width:shelf.clientWidth,scrollWidth:shelf.scrollWidth,overflow:getComputedStyle(shelf).overflowX}:null};
  });
  assert.ok(data.naturalWidth>0&&data.naturalHeight>0&&data.width>0&&data.height>0,id+' invalid image '+JSON.stringify(data));
  assert.ok(data.src.startsWith(new URL('/assets/',page.url()).href),id+' non-local image '+data.src);
  if(data.shelf){const sh=data.shelf;assert.ok(sh.left>=-2&&sh.right<=data.viewport+2&&data.width<=sh.width+2,id+' shelf bounds '+JSON.stringify(data));if(data.left<sh.left-2||data.right>sh.right+2)assert.ok(sh.scrollWidth>sh.width&&['auto','scroll'].includes(sh.overflow)&&data.right>sh.left&&data.left<sh.right,id+' shelf image not reachable '+JSON.stringify(data));}else assert.ok(data.left>=-2&&data.right<=data.viewport+2,id+' image outside page '+JSON.stringify(data));
  if(altRequired)assert.ok(data.alt&&data.alt.trim(),id+' missing alt '+data.src);
 }
 return n;
}
async function verifyArticleMedia(page,id){
 assert.ok(await page.locator('.eng-figure img').count()>0,id+' missing teaching figure');
 const figures=await verifyMedia(page,'.lit-article img',id,true);
 const diagrams=await page.locator('.lit-body svg').evaluateAll(es=>es.map(e=>{
  const r=e.getBoundingClientRect(),v=e.viewBox.baseVal;
  return {label:e.getAttribute('aria-label'),role:e.getAttribute('role'),viewWidth:v.width,viewHeight:v.height,width:r.width,height:r.height,left:r.left,right:r.right,viewport:innerWidth};
 }));
 for(const d of diagrams)assert.ok(d.label&&d.role==='img'&&d.viewWidth>0&&d.viewHeight>0&&d.width>0&&d.height>0&&d.left>=-2&&d.right<=d.viewport+2,id+' invalid inline SVG '+JSON.stringify(d));
 const expected=formulaSamples[id]||[];
 const formula=await page.locator('.lit-body').evaluate((body,expected)=>{
  const paragraphs=[...body.querySelectorAll('p,li,td')].filter(e=>!e.closest('details')&&!e.closest('.eng-demo')&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
  return expected.map(s=>({formula:s,present:paragraphs.some(e=>e.innerText.includes(s))}));
 },expected);
 assert.ok(formula.every(x=>x.present),id+' formula text missing '+JSON.stringify(formula.filter(x=>!x.present)));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' media page overflow');
 return {images:figures,svg:diagrams.length,formulas:expected.length};
}


async function verifyReadingPreferences(page,id,theme){
 const expected=theme==='dark'?'night':'day';
 const state=await page.evaluate(()=>{
  const d=document.documentElement,body=document.querySelector('.lit-body'),article=document.querySelector('.lit-article'),buttons=[...document.querySelectorAll('.fs button')],themeBtn=document.querySelector('.theme-btn');
  const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});return v[0]*.2126+v[1]*.7152+v[2]*.0722;};
  const contrast=(a,b)=>{const l=[lum(a),lum(b)].sort((x,y)=>y-x);return(l[0]+.05)/(l[1]+.05);};
  const previous=d.dataset.fs,initial={theme:d.dataset.theme,savedTheme:localStorage.getItem('wb:theme'),font:previous,savedFont:localStorage.getItem('wb:fs'),pressed:buttons.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.fs),themeLabel:themeBtn.getAttribute('aria-label')};
  const sizes=[];
  for(const k of ['s','m','l']){
   buttons.find(b=>b.dataset.fs===k).click();
   const st=getComputedStyle(body),bg=getComputedStyle(document.body).backgroundColor;
   const quiz=body.querySelector('details > summary'),cap=body.querySelector('.eng-figure figcaption');
   const active=buttons.find(b=>b.dataset.fs===k),activeStyle=getComputedStyle(active);
   sizes.push({k,actual:d.dataset.fs,saved:localStorage.getItem('wb:fs'),pressed:buttons.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.fs),px:parseFloat(st.fontSize),contrast:contrast(st.color,bg),caption:cap?contrast(getComputedStyle(cap).color,bg):null,quiz:quiz?contrast(getComputedStyle(quiz).color,bg):null,active:contrast(activeStyle.color,activeStyle.backgroundColor),overflow:d.scrollWidth>innerWidth+1});
  }
  buttons.find(b=>b.dataset.fs===previous).click();
  return {initial,sizes,restored:d.dataset.fs};
 });
 assert.equal(state.initial.theme,expected,id+' theme after navigation');assert.equal(state.initial.savedTheme,expected,id+' persisted theme');
 assert.equal(state.initial.font,state.initial.savedFont,id+' font after navigation');assert.deepEqual(state.initial.pressed,[state.initial.font],id+' selected font');
 assert.equal(state.initial.themeLabel,expected==='night'?'切換白天模式':'切換夜間模式',id+' theme label');
 for(const [i,x] of state.sizes.entries()){
  assert.equal(x.actual,x.k,id+' font setting');assert.equal(x.saved,x.k,id+' font save');assert.deepEqual(x.pressed,[x.k],id+' font pressed');assert.ok(x.contrast>=4.5&&x.active>=4.5&&(x.caption===null||x.caption>=4.5)&&(x.quiz===null||x.quiz>=4.5),id+' low contrast '+JSON.stringify(x));assert.equal(x.overflow,false,id+' font overflow '+JSON.stringify(x));if(i)assert.ok(x.px>state.sizes[i-1].px,id+' font progression');
 }
 assert.equal(state.restored,state.initial.font,id+' restore font');
 return state.sizes.length;
}


const catalog=[
 ['ed001','ed002','ed003','ed004','ed005','ed006','ed007','ed008','ed009'],
 ['cad001','cad002','cad003','cad004','cad005','cad006','cad007','cad008','cam001','cam002','cam003','cam004','cam005','cam006'],
 ['me001','me002','me003'],['el001','el006','el007','el008','el009','el010','el011','el012','el013','el014','el002','el003','el004','el005','el015','el016','el017','el018','el019','el020','el021','el022','el023','el024','el025','el026','el027','el028','el029','el030','el031','el032'],
 ['wp001','wp002','wp003','wp004','wp005','wp006','wp007','wp008','wp009','wp010','wp011','wp012','wp013','wp014','wp015','wp016','wp017','wp018','wp019','wp020','wp021','wp022','wp023','wp024','wp025','wp026','wp027','wp028','wp029','wp030','wp031','wp032','wp033','wp034','wp035','wp036','wp037','wp038','wp039','wp040','wp041','wp042','wp043','wp044','wp045','wp046','wp047','wp048','wp049','wp050','wp051','wp052','wp053'],['pn001','pn002','pn003','pn004','pn005'],
 ['plc001','plc002','plc003','plc004','plc005','plc006'],['si001','si002','si003','si004','si005','si006','si007','si008','si009']
];
const articleUrl=id=>'/literature/'+id+'/';
const volumeUrl=n=>'/literature/engineering/v0'+n+'/';
assert.equal(new Set(catalog.flat()).size,131);
const searchRows=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../_site/assets/search.json'),'utf8')).arts;
for(const url of [...catalog.flat().map(articleUrl),...catalog.map((_,i)=>volumeUrl(i+1))]){
 const hits=searchRows.filter(x=>x.u===url);
 assert.equal(hits.length,1,url+' search index count');assert.ok(hits[0].t&&hits[0].k.includes(hits[0].t),url+' search text');
 assert.ok(fs.existsSync(path.resolve(__dirname,'../_site','.'+url,'index.html')),url+' built target');
}
async function verifyCatalogArticle(page,id){
 const v=catalog.findIndex(a=>a.includes(id))+1,seq=catalog[v-1],rank=seq.indexOf(id)+1;
 const result=await page.evaluate(()=>{
  const nav=document.querySelector('.r-toc nav[aria-label="卷冊篇章"]'),body=document.querySelector('.lit-body'),local=document.querySelector('.r-toc nav[aria-label="本篇段落"]');
  const sectionLinks=[...local.querySelectorAll('a')].map(a=>({hash:a.hash,valid:!!document.getElementById(decodeURIComponent(a.hash.slice(1)))}));
  const citations=[...body.querySelectorAll('a[href^="#ref-"]')].map(a=>({href:a.getAttribute('href'),valid:!!document.querySelector('.research-refs '+a.getAttribute('href'))}));
  const registry=JSON.parse(document.getElementById('wb-research-index').textContent),row=registry[location.pathname];
  const crosslinks=[...body.querySelectorAll('a.eng-crossref')].map(a=>({path:a.pathname,text:a.textContent.trim(),target:registry[a.pathname]||null,sameOrigin:a.origin===location.origin,underline:getComputedStyle(a).textDecorationLine.includes('underline')}));
  const sourceNotes=[...document.querySelectorAll('.research-refs .reader-source-note')];
  return {crosslinks,title:document.querySelector('.lit-title').textContent.trim(),pos:document.querySelector('.ind-pos').textContent,links:[...nav.querySelectorAll('a')].map(a=>({href:a.pathname,title:a.textContent.trim(),current:a.getAttribute('aria-current')})),sectionLinks,citations,row,engRows:Object.entries(registry).filter(([,r])=>/^engineering-v0[1-8]$/.test(r.id)).length,sourceNotes:sourceNotes.length,sourceClosed:sourceNotes.every(d=>!d.closest('details').open),sourceAtEnd:sourceNotes.length===1&&!!sourceNotes[0].closest('.lit-refs')};
 });
 assert.deepEqual(result.links.map(x=>x.href),seq.map(articleUrl),id+' exact volume TOC');
 assert.deepEqual(result.links.filter(x=>x.current==='page').map(x=>x.href),[articleUrl(id)],id+' current article');
 assert.match(result.pos,new RegExp('第 '+rank+' 篇'),id+' displayed rank');
 assert.equal(result.row.id,'engineering-v0'+v);assert.equal(Number(result.row.rank),rank);assert.equal(result.row.title,result.title);assert.equal(result.engRows,catalog.length + catalog.flat().length);
 assert.equal(result.links[rank-1].title,result.title,id+' TOC title');
 assert.equal(searchRows.find(x=>x.u===articleUrl(id)).t,result.title,id+' search title');
 assert.ok(result.sectionLinks.length&&result.sectionLinks.every(x=>x.valid),id+' invalid section links '+JSON.stringify(result.sectionLinks.filter(x=>!x.valid)));
 assert.ok(result.citations.length&&result.citations.every(x=>x.valid),id+' invalid citation anchors');
 for(const x of result.crosslinks){assert.ok(x.sameOrigin&&x.underline&&x.target&&x.target.kind==='article',id+' crossref '+JSON.stringify(x));assert.equal(x.text,'第'+'一二三四五六七八'[Number(x.target.id.slice(-2))-1]+'冊第 '+x.target.rank+' 篇〈'+x.target.title+'〉',id+' crossref title/rank');}
 assert.equal(result.sourceNotes,1,id+' source note count');assert.ok(result.sourceClosed&&result.sourceAtEnd,id+' source note placement');
 return 1;
}

const root=path.resolve(__dirname,'../_site');
const html=fs.readFileSync(path.join(root,'literature/ed002/index.html'),'utf8');
assert.ok(html.includes('data-eng-demo'));assert.ok(html.includes('engineering-article.css'));
for(const p of ['index.html','literature/index.html','member/index.html','literature/indigenous/index.html']) assert.ok(!fs.readFileSync(path.join(root,p),'utf8').includes('/assets/js/ed002.js'),p);
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){res.writeHead(404).end();return;}const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.json':'application/json'};res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;try{browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});for(const width of [320,390,768,1280])for(const theme of ['light','dark']){const page=await browser.newPage({viewport:{width,height:900},colorScheme:theme,serviceWorkers:'block'});let quizCount=0,fontCount=0,catalogCount=0;const mediaCount={articles:0,images:0,svg:0,formulas:0,covers:0,thumbnails:0};await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());await page.goto(origin+'/literature/ed002/',{waitUntil:'load'});const expectedTheme=theme==='dark'?'night':'day';await page.locator('.theme-btn').click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'night');await page.locator('.theme-btn').click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'day');if(expectedTheme==='night')await page.locator('.theme-btn').click();assert.equal(await page.evaluate(()=>localStorage.getItem('wb:theme')),expectedTheme);assert.deepEqual(await page.locator('.fs button').evaluateAll(es=>es.map(e=>e.dataset.fs)),['s','m','l']);assert.equal(await page.locator('.lfs,.lit-share').count(),0);assert.deepEqual(await page.locator('.research-actions .actions > button').evaluateAll(es=>es.map(e=>e.classList[1])),['like','cmt','share']);const registry=await page.evaluate(()=>({row:window.WBResearch.resolve(location.pathname),raw:document.getElementById('wb-research-index').textContent}));assert.equal(registry.row&&registry.row.id,'engineering-v01',JSON.stringify(registry));assert.equal(registry.row.track,false);await page.locator('.fs [data-fs="l"]').click();const big=await page.locator('.lit-body').evaluate(e=>parseFloat(getComputedStyle(e).fontSize));await page.locator('.fs [data-fs="s"]').click();assert.ok(await page.locator('.lit-body').evaluate(e=>parseFloat(getComputedStyle(e).fontSize))<big);assert.equal(await page.evaluate(()=>localStorage.getItem('wb:fs')),'s');await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async x=>{window.__shared=x.url;}}));await page.locator('.research-actions .act.share').click();assert.equal(await page.evaluate(()=>window.__shared),origin+'/literature/ed002/');assert.equal(await page.locator('.r-toc[data-static-toc]').count(),1);assert.equal(await page.locator('.r-toc').evaluate(e=>e.open),false);await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>!document.querySelector('.r-toc').classList.contains('wb-toc-pinned'));await page.locator('.r-toc > summary').click();assert.equal(await page.locator('.r-toc nav[aria-label="卷冊篇章"] a[aria-current="page"]').count(),1);assert.ok(await page.locator('.r-toc nav[aria-label="本篇段落"] a').count()>0);await page.locator('.r-toc > summary').click();assert.equal(await page.locator('.wb-reader-back').getAttribute('href'),'/literature/engineering/v01/');assert.equal(await page.locator('.r-prev').getAttribute('href'),'/literature/ed001/');assert.equal(await page.locator('.r-next').getAttribute('href'),'/literature/ed003/');assert.equal(await page.locator('.lit-tags').count(),0);await page.locator('.research-version-toggle').click();assert.ok(await page.locator('#research-version-log').isVisible());await page.locator('.research-version-toggle').click();assert.equal(await page.locator('.research-refs').evaluate(e=>e.open),false);await page.locator('.lit-body a[href="#ref-1"]').first().click();assert.equal(await page.locator('.research-refs').evaluate(e=>e.open),true);const demo=page.locator('[data-eng-demo]');await demo.waitFor();for(const [key,w,h,label] of [['front','100','67','前視圖'],['top','100','50','俯視圖'],['right','50','67','右側視圖']]){await demo.locator('[data-eng-view="'+key+'"]').click();assert.equal(await demo.locator('[data-eng-projection]').getAttribute('width'),w);assert.equal(await demo.locator('[data-eng-projection]').getAttribute('height'),h);assert.equal(await demo.locator('[data-eng-label]').textContent(),label);assert.equal(await demo.locator('[aria-pressed=true]').count(),1);}for(const img of await page.locator('.eng-figure img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode());}assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+width+' '+theme);await page.goto(origin+'/literature/');assert.equal(await page.locator('.rz-grid a.rz-in').count(),6);assert.equal(await page.locator('.lit-tools,.lit-tagbar,.lit-filter-results').count(),0);assert.ok(await page.locator('.search-btn').isVisible());for(const cat of ['philosophy','society','science','literary']){assert.equal((await page.goto(origin+'/literature/'+cat+'/')).status(),200);}await page.goto(origin+'/literature/engineering/');assert.equal(await page.locator('.ind-shelf .bk').count(),8);assert.deepEqual(await page.locator('.ind-shelf .bk a').evaluateAll(es=>es.map(e=>e.pathname)),catalog.map((_,i)=>volumeUrl(i+1)));mediaCount.covers+=await verifyMedia(page,'.ind-shelf .bk img','engineering archive');assert.equal(await page.locator('.ind-tools').count(),0);for(let i=1;i<=8;i++){assert.equal((await page.goto(origin+'/literature/engineering/v0'+i+'/')).status(),200);assert.equal(await page.locator('.research-actions .actions > button').count(),3);assert.equal(await page.locator('.ind-start').isDisabled(),false);assert.equal(await page.locator('.ind-volume-toc a[href="/literature/ed002/"]').count(),i===1?1:0);mediaCount.covers+=await verifyMedia(page,'.ind-volume-head .ind-cover img','volume '+i,true);assert.deepEqual(await page.locator('.ind-volume-toc a.lit-card').evaluateAll(es=>es.map(e=>e.pathname)),catalog[i-1].map(articleUrl),'volume exact order '+i);const thumbs=await page.locator('.ind-volume-toc .lit-card-img').count();{assert.equal(thumbs,catalog[i-1].length);mediaCount.thumbnails+=await verifyMedia(page,'.ind-volume-toc .lit-card-img','volume '+i+' thumbnails');}assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'volume overflow '+i+' '+width);}const ids=Array.from({length:9},(_,i)=>'ed00'+(i+1));await page.goto(origin+'/literature/engineering/v01/');await verifyEngineeringRecent(page,origin,'01','ed002',2);for(const id of ids)assert.equal(await page.locator('.ind-volume-toc a[href="/literature/'+id+'/"]').count(),1);for(let k=0;k<ids.length;k++){const id=ids[k];assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);quizCount+=await verifyQuiz(page,id,width,theme);catalogCount+=await verifyCatalogArticle(page,id);fontCount+=await verifyReadingPreferences(page,id,theme);await verifyEngineeringNav(page,id);const row=await page.evaluate(()=>window.WBResearch.resolve(location.pathname));assert.equal(row.id,'engineering-v01');assert.equal(row.track,false);assert.equal(Number(row.rank),k+1);assert.equal(await page.locator('.r-next').getAttribute('href'),k===8?'/literature/engineering/v01/':'/literature/'+ids[k+1]+'/');if(k>0)assert.equal(await page.locator('.r-prev').getAttribute('href'),'/literature/'+ids[k-1]+'/');else assert.equal(await page.locator('.r-prev.off').count(),0);assert.equal(await page.locator('.research-version-toggle').count(),1);assert.equal(await page.locator('.research-actions .actions > button').count(),3);assert.equal(await page.locator('.research-refs').evaluate(e=>e.open),false);const media=await verifyArticleMedia(page,id);mediaCount.articles++;mediaCount.images+=media.images;mediaCount.svg+=media.svg;mediaCount.formulas+=media.formulas;assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'article overflow '+id+' '+width);} await verifyEngineeringRecent(page,origin,'01','ed009',9); const cadcam=["cad001","cad002","cad003","cad004","cad005","cad006","cad007","cad008","cam001","cam002","cam003","cam004","cam005","cam006"];await page.goto(origin+'/literature/engineering/v02/');assert.equal(await page.locator('.ind-start').getAttribute('href'),'/literature/cad001/');for(const id of cadcam)assert.equal(await page.locator('.ind-volume-toc a[href="/literature/'+id+'/"]').count(),1);for(let k=0;k<cadcam.length;k++){const id=cadcam[k];assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);quizCount+=await verifyQuiz(page,id,width,theme);catalogCount+=await verifyCatalogArticle(page,id);fontCount+=await verifyReadingPreferences(page,id,theme);await verifyEngineeringNav(page,id);const row=await page.evaluate(()=>window.WBResearch.resolve(location.pathname));assert.equal(row.id,'engineering-v02');assert.equal(row.track,false);assert.equal(Number(row.rank),k+1);assert.equal(await page.locator('.wb-reader-back').getAttribute('href'),'/literature/engineering/v02/');assert.equal(await page.locator('.r-next').getAttribute('href'),k===cadcam.length-1?'/literature/engineering/v02/':'/literature/'+cadcam[k+1]+'/');if(k>0)assert.equal(await page.locator('.r-prev').getAttribute('href'),'/literature/'+cadcam[k-1]+'/');else assert.equal(await page.locator('.r-prev.off').count(),0);assert.equal(await page.locator('.research-version-toggle').count(),1);assert.equal(await page.locator('.research-actions .actions > button').count(),3);assert.equal(await page.locator('.research-refs').evaluate(e=>e.open),false);assert.equal(await page.locator('.lit-body details summary, .lit-refs .research-refs > summary').count()>0,true);const media=await verifyArticleMedia(page,id);mediaCount.articles++;mediaCount.images+=media.images;mediaCount.svg+=media.svg;mediaCount.formulas+=media.formulas;assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'article overflow '+id+' '+width);} await verifyEngineeringRecent(page,origin,'02','cam006',14); for(const [vol,articles] of [['03',['me001','me002','me003']],['04',['el001','el006','el007','el008','el009','el010','el011','el012','el013','el014','el002','el003','el004','el005','el015','el016','el017','el018','el019','el020','el021','el022','el023','el024','el025','el026','el027','el028','el029','el030','el031','el032']],['05',['wp001','wp002','wp003','wp004','wp005','wp006','wp007','wp008','wp009','wp010','wp011','wp012','wp013','wp014','wp015','wp016','wp017','wp018','wp019','wp020','wp021','wp022','wp023','wp024','wp025','wp026','wp027','wp028','wp029','wp030','wp031','wp032','wp033','wp034','wp035','wp036','wp037','wp038','wp039','wp040','wp041','wp042','wp043','wp044','wp045','wp046','wp047','wp048','wp049','wp050','wp051','wp052','wp053']],['06',['pn001','pn002','pn003','pn004','pn005']],['07',['plc001','plc002','plc003','plc004','plc005','plc006']],['08',["si001","si002","si003","si004","si005","si006","si007","si008","si009"]]]){const vurl='/literature/engineering/v'+vol+'/';await page.goto(origin+vurl);assert.equal(await page.locator('.ind-start').getAttribute('href'),'/literature/'+articles[0]+'/');for(const id of articles)assert.equal(await page.locator('.ind-volume-toc a[href="/literature/'+id+'/"]').count(),1);for(let k=0;k<articles.length;k++){const id=articles[k];assert.equal((await page.goto(origin+'/literature/'+id+'/')).status(),200);quizCount+=await verifyQuiz(page,id,width,theme);catalogCount+=await verifyCatalogArticle(page,id);fontCount+=await verifyReadingPreferences(page,id,theme);await verifyEngineeringNav(page,id);const row=await page.evaluate(()=>window.WBResearch.resolve(location.pathname));assert.equal(row.id,'engineering-v'+vol);assert.equal(row.track,false);assert.equal(Number(row.rank),k+1);assert.equal(await page.locator('.wb-reader-back').getAttribute('href'),vurl);assert.equal(await page.locator('.r-next').getAttribute('href'),k===articles.length-1?vurl:'/literature/'+articles[k+1]+'/');if(k>0)assert.equal(await page.locator('.r-prev').getAttribute('href'),'/literature/'+articles[k-1]+'/');else assert.equal(await page.locator('.r-prev.off').count(),0);assert.equal(await page.locator('.research-actions .actions > button').count(),3);assert.equal(await page.locator('.research-refs').evaluate(e=>e.open),false);assert.ok(await page.locator('.lit-body details summary, .lit-refs .research-refs > summary').count()>0);const media=await verifyArticleMedia(page,id);mediaCount.articles++;mediaCount.images+=media.images;mediaCount.svg+=media.svg;mediaCount.formulas+=media.formulas;assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'article overflow '+id+' '+width);}await verifyEngineeringRecent(page,origin,vol,articles[articles.length-1],articles.length);} await verifyEngineeringRecent(page,origin,'01','ed009',9); await page.goto(origin+'/literature/ed001/');for(const fs of ['s','m','l']){await page.locator('.fs [data-fs="'+fs+'"]').click();assert.equal(await page.locator('.lit-body table').count(),2);assert.equal(await page.locator('.lit-body .eng-table-scroll > table').count(),2);for(const t of await page.locator('.eng-table-scroll').all()){const m=await t.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,overflow:getComputedStyle(e).overflowX,padding:parseFloat(getComputedStyle(e.querySelector('td')).paddingLeft),border:parseFloat(getComputedStyle(e.querySelector('th')).borderBottomWidth),font:parseFloat(getComputedStyle(e.querySelector('td')).fontSize)}));assert.ok(m.padding>=5&&m.border>0&&m.overflow==='auto','table styling '+JSON.stringify(m));if(width===320&&fs==='l')assert.ok(m.scroll>m.w,'large table should scroll locally');}assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'ED001 table page overflow '+width+' '+fs);}const scaleQ=page.locator('.lit-body details').filter({hasText:'比例 1:2、標註 60 mm'});await scaleQ.locator('summary').click();assert.ok(await scaleQ.locator('p').isVisible());assert.match(await scaleQ.locator('p').textContent(),/120 mm/);assert.equal(quizCount,458,'total quiz count '+width+' '+theme);await scaleQ.locator('summary').click();assert.equal(await scaleQ.evaluate(e=>e.open),false);assert.equal(await scaleQ.locator('p').isVisible(),false);assert.equal(mediaCount.articles,131);assert.equal(mediaCount.thumbnails,131);assert.equal(mediaCount.covers,16);assert.ok(mediaCount.images>=119);assert.ok(mediaCount.svg>=14);assert.equal(mediaCount.formulas,Object.values(formulaSamples).flat().length);assert.equal(catalogCount,131);console.log('PASS F10 8 volumes / 131 article TOCs / 139 search targets '+width+' '+theme);assert.equal(fontCount,131*3);await page.reload();assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),expectedTheme);assert.equal(await page.evaluate(()=>document.documentElement.dataset.fs),'l');assert.equal(await page.locator('.fs [data-fs="l"]').getAttribute('aria-pressed'),'true');console.log('PASS F07 '+fontCount+' article-font checks '+width+' '+theme);console.log('PASS F05 media '+width+' '+theme+' '+JSON.stringify(mediaCount));console.log('PASS 131 articles / 458 exercises '+width+' '+theme);console.log('PASS ED002 and archive '+width+' '+theme);await page.close();}}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
