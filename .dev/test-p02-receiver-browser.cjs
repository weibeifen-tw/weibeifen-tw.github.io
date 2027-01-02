'use strict';
// P02: actual Jekyll output, local HTTP only; never contact production auth or analytics.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),cp=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../_site');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 try{
  const uri=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let f=path.resolve(root,'.'+uri);if(f!==root&&!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);
 }catch(e){res.writeHead(400).end();}
});
const shots='/tmp/wb-receiver-shots';fs.mkdirSync(shots,{recursive:true});
const channels=[['小說','/fiction/'],['哲學','/literature/philosophy/'],['社會文化','/literature/society/'],['工程技術','/literature/engineering/'],['自然科學','/literature/science/'],['文學研究','/literature/literary/'],['原住民族','/literature/indigenous/']];
const browserPath=process.env.CHROME_PATH||cp.execFileSync('sh',['-c','command -v google-chrome || command -v chromium'],{encoding:'utf8'}).trim();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[320,568],[390,844],[430,932],[844,390],[1280,900]]){
   const mobile=width<780||height<450;
   const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
   await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   const page=await context.newPage();page.setDefaultTimeout(6000);
   const next=page.locator('[data-receiver-next]'),prev=page.locator('[data-receiver-prev]'),enter=page.locator('#receiver-enter'),art=page.locator('#receiver-current');
   async function go(route='/'){const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200,route);}
   async function selected(i){
    assert.equal(await page.locator('#receiver-title').textContent(),channels[i][0]);
    assert.ok(await enter.isEnabled());
    assert.equal(await art.getAttribute('data-receiver-destination'),origin+channels[i][1]);
   }
   await go();await selected(0);
   await page.evaluate(async()=>{const im=new Image();im.src='/assets/receiver/fiction-art-v3.webp';await im.decode()});await page.screenshot({path:shots+'/home-'+width+'x'+height+'.png'});
   const geometry=await page.evaluate(()=>{
    const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
    return {viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth+1,device:rect('.wb-receiver'),screen:rect('.receiver-art'),prev:rect('[data-receiver-prev]'),next:rect('[data-receiver-next]'),enter:rect('#receiver-enter'),fallback:getComputedStyle(document.querySelector('.receiver-fallback')).display,drawer:getComputedStyle(document.querySelector('.drawer')).display};
   });
   assert.equal(geometry.overflow,false,'horizontal overflow '+width);
   assert.equal(geometry.fallback,'none');assert.equal(geometry.drawer,'none');
   for(const k of ['device','screen','prev','next','enter']){
    const r=geometry[k];assert.ok(r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1,k+' outside viewport '+JSON.stringify(geometry));
   }
   for(const k of ['prev','next','enter'])assert.ok(geometry[k].w>=44&&geometry[k].h>=44,k+' touch target');
   assert.ok(width<height?geometry.screen.h>geometry.screen.w:geometry.device.w>geometry.device.h,'receiver orientation');
   console.log('P02 geometry '+width+'x'+height+' '+JSON.stringify(geometry));
   const palettes=new Set(),artImages=new Set();const keys=['fiction','philosophy','society','engineering','science','literary','indigenous'];
   assert.equal(await page.locator('#receiver-english').isVisible(),false);assert.equal(await page.locator('#receiver-description').isVisible(),false);
   assert.equal((await page.request.get(origin+'/assets/receiver/ivory-polymer-v3.webp')).status(),200,'matte texture served');
   for(let i=0;i<channels.length;i++){
    await selected(i);
    const drawn=await art.evaluate(e=>{const crop=e.querySelector('.receiver-ink i'),viewport=e.querySelector('.receiver-ink'),c=crop.getBoundingClientRect(),r=viewport.getBoundingClientRect(),style=getComputedStyle(crop);return {image:style.backgroundImage,position:style.backgroundPosition,covered:c.width+1>=r.width&&c.height+1>=r.height};});
    const url=origin+'/assets/receiver/'+keys[i]+'-art-v3.webp';assert.ok(drawn.image.includes(keys[i]+'-art-v3.webp')&&drawn.covered,'independent art covers viewport '+JSON.stringify(drawn));artImages.add(drawn.image);
    const dims=await page.evaluate(async url=>{const im=new Image();im.src=url;await im.decode();return [im.naturalWidth,im.naturalHeight]},url);assert.ok(dims[0]>=1024&&dims[1]>=1536,'native artwork resolution');
    if(width===390)await page.screenshot({path:shots+'/channel-'+i+'.png'});
    palettes.add(await art.evaluate(e=>['base','light','accent','dark'].map(k=>e.style.getPropertyValue('--receiver-'+k)).join(',')));
    await next.click();
   }
   assert.equal(palettes.size,7,'unique channel palettes');assert.equal(artImages.size,7,'seven distinct full-resolution artworks');await selected(0);await prev.click();await selected(6);
   await next.focus();await page.keyboard.press('ArrowRight');await selected(0);
   if(mobile&&width===390){
    const box=await art.boundingBox(), x=box.x+box.width*.8,y=box.y+box.height*.4;
    const cdp=await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-100,y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await selected(1);assert.equal(new URL(page.url()).pathname,'/','swipe must not navigate');
    await go('/?fresh=1');
    for(let i=0;i<channels.length;i++){
     for(let j=0;j<i;j++)await next.click();
     if(i===0)await enter.click(); await Promise.all([page.waitForURL(origin+channels[i][1]),enter.click()]);
     assert.equal(await page.locator('.wb-receiver').count(),1,'shared frame on inner page');
     await page.screenshot({path:shots+'/section-'+i+'.png'});
     await go();await selected(0);
    }
    await art.click();assert.equal(new URL(page.url()).pathname,'/','home artwork is not a navigation shortcut');await enter.click();await Promise.all([page.waitForURL(origin+'/fiction/'),enter.click()]);
    assert.equal(await page.locator('.receiver-banner').count(),1);
    assert.equal(await page.locator('.receiver-selected').count(),0);
    assert.equal(await enter.isVisible(),false);assert.equal(await next.isVisible(),false);assert.equal(await page.locator('footer a[href="/literature/"]').count(),0);
    const links=await page.locator('.fiction-links a').evaluateAll(a=>a.map(e=>new URL(e.href).pathname));
    assert.deepEqual(links,['/fiction/characters/','/taiwan/','/era/']);
    assert.equal((await page.request.get(origin+'/assets/receiver/fiction-illustrations-v2.webp')).status(),200,'fiction icon sprite served');
    const iconPositions=await page.locator('.fiction-links a').evaluateAll(a=>a.map(e=>{const st=getComputedStyle(e,'::before');return st.backgroundImage+'|'+st.backgroundPosition}));assert.equal(new Set(iconPositions).size,3,'distinct illustrated entries');assert.ok(iconPositions[0].includes('character-compendium-v2.webp'),'approved character compendium');assert.equal((await page.request.get(origin+'/assets/receiver/character-compendium-v2.webp')).status(),200,'character compendium served');
    const banner=await page.locator('.receiver-banner').boundingBox(),scr=await page.locator('#receiver-screen').evaluate(e=>e.clientWidth);assert.ok(Math.abs(banner.width-scr)<=4,'full-width art banner');
    const shelves=page.locator('#ex-shelf .bk'),count=await shelves.count();assert.ok(count>0);
    assert.equal(await page.locator('#ex-shelf').evaluate(e=>getComputedStyle(e).display),'flex');
    assert.ok(await page.locator('#ex-shelf').evaluate(e=>e.scrollWidth>e.clientWidth),'horizontal bookshelf');
    await page.locator('#ex-t-hot').click();assert.equal(await page.locator('#ex-t-hot').getAttribute('aria-selected'),'true');
    await page.locator('#ex-t-all').click();assert.equal(await shelves.count(),count);
    const beforeSearch=await page.evaluate(()=>{const shelf=document.querySelector('#ex-shelf'),screen=document.querySelector('#receiver-screen');shelf.scrollLeft=160;screen.scrollTop=80;return [shelf.scrollLeft,screen.scrollTop]});
    await page.locator('[data-receiver-search]').click();assert.equal(await enter.isVisible(),false);await page.locator('.receiver-search-close').click();
    assert.deepEqual(await page.evaluate(()=>[document.querySelector('#ex-shelf').scrollLeft,document.querySelector('#receiver-screen').scrollTop]),beforeSearch,'closing search restores shelf and vertical position');
    const novel=shelves.first();const novelHref=await novel.getAttribute('href');await novel.click();await page.waitForURL(new URL(novelHref,origin).href);assert.equal(await next.isVisible(),false,'direct novel navigation');
    for(const route of links){await go('/fiction/');await page.locator('.fiction-links a[href="'+route+'"]').click();await page.waitForURL(origin+route);}
    await go();
    await page.locator('[aria-label="個人書櫃"]').click();await page.waitForURL(origin+'/member/');
    for(const [kind,total] of [['engineering',8],['indigenous',7]]){
     await go('/literature/'+kind+'/');const shelf=page.locator('.receiver-archive .ind-shelf');
     assert.equal(await shelf.locator('.bk').count(),total,'complete archive shelf');assert.ok(await page.locator('.receiver-archive-title').textContent(),'archive title');
     assert.ok(await shelf.evaluate(e=>e.scrollWidth>e.clientWidth),'scrollable shelf');
     assert.equal(await page.locator('.receiver-archive').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)','open archive surface');
     await page.screenshot({path:shots+'/archive-'+kind+'.png'});
     for(let n=1;n<=total;n++){await go('/literature/'+kind+'/v0'+n+'/');assert.ok((await page.locator('.receiver-volume-title').textContent()).trim(),'volume title');assert.equal(await page.locator('.ind-volume-toc').count(),1,'volume contents');if(n===1)await page.screenshot({path:shots+'/volume-'+kind+'.png'});}
    }
    await go('/literature/el001/');await page.screenshot({path:shots+'/technical-reader.png'});
    await go('/member/');assert.equal(await page.locator('.receiver-member-links a[href="/shelf/"]').count(),1);
    for(const route of ['/novel/shanhai/','/literature/engineering/v01/','/literature/indigenous/v01/','/member/','/shelf/','/taiwan/','/era/']){await go(route);assert.equal(await page.locator('.wb-receiver').count(),1,route);assert.equal(await next.isVisible(),false,route+' native browsing');}
    for(const route of ['/t/shanhai01/','/literature/el001/','/admin/']){await go(route);assert.equal(await page.locator('.wb-receiver').count(),0,route);}
    await go();
   }
   await page.locator('[data-receiver-search]').click();
   assert.ok(await page.locator('.sbox').isVisible(),'search overlay visible');
   assert.equal(await next.isVisible(),false,'search hides direction');assert.equal(await enter.isVisible(),false,'search hides confirm');assert.equal(await page.locator('.wb-receiver').evaluate(e=>getComputedStyle(e).display),'flex');
   if(width===390){
    const idx=JSON.parse(fs.readFileSync(path.join(root,'assets/search.json'),'utf8'));
    const hit=idx.novels.find(x=>x.t&&String(x.k||'').toLowerCase().replace(/臺/g,'台').includes(x.t.toLowerCase().replace(/臺/g,'台')));
    assert.ok(hit,'public title in search index');
    await page.setViewportSize({width:390,height:320});assert.equal(await page.locator('.wb-receiver').evaluate(e=>getComputedStyle(e).display),'flex','keyboard-sized viewport must not force landscape layout');assert.equal(await enter.isVisible(),false);await page.setViewportSize({width:390,height:844});
    await page.locator('.sbox-q').fill(hit.t);await page.locator('.sbox-r .sr-novels a').first().waitFor();
   }
   await page.locator('.receiver-search-close').click();assert.equal(await page.locator('.sbox').isVisible(),false);assert.ok(await next.isVisible(),'tuning controls restored on home');
   await context.close();console.log('PASS P02 browser '+width+'x'+height);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
