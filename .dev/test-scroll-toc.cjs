'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../_site');
const server=http.createServer((req,res)=>{
 let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(f!==root&&!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){res.writeHead(404).end();return;}
 const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json'};
 res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});
  const origin='http://127.0.0.1:'+server.address().port;
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
   await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
   for(const route of ['/t/shanhai01/','/literature/ed008/']){
    await page.goto(origin+route,{waitUntil:'load'});
    const toc=page.locator('article > details.r-toc');
    assert.equal(await toc.count(),1,route);
    const state=()=>toc.evaluate(e=>({p:e.classList.contains('wb-toc-pinned'),v:e.classList.contains('wb-toc-visible'),open:e.open}));
    const scroll=async y=>{await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(100);};
    await scroll(0);
    assert.equal((await state()).p,false);
    const original=await toc.evaluate(e=>e.getBoundingClientRect().bottom+scrollY);
    await scroll(original+300);
    assert.deepEqual(await state(),{p:true,v:false,open:false},route+' downward');
    const before=await page.evaluate(()=>scrollY);
    await scroll(before-4);
    assert.equal((await state()).v,false,route+' jitter');
    await scroll(before-80);
    assert.equal((await state()).v,true,route+' upward');
    const coords=await toc.evaluate(e=>({top:e.getBoundingClientRect().top,header:document.querySelector('header.top').getBoundingClientRect().bottom,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,w:innerWidth}));
    assert.ok(Math.abs(coords.top-coords.header)<2&&coords.left>=0&&coords.right<=coords.w+1,JSON.stringify(coords));
    const pos=await page.evaluate(()=>scrollY);
    await toc.locator(':scope > summary').click();
    await page.waitForTimeout(150);
    assert.equal((await state()).open,true);
    assert.ok(Math.abs(await page.evaluate(()=>scrollY)-pos)<3,route+' no jump on open');
    await scroll(pos+60);
    assert.equal((await state()).v,true,route+' open retained');
    await toc.locator(':scope > summary').click();
    await page.evaluate(()=>document.activeElement.blur());
    await scroll(pos+120);
    assert.equal((await state()).v,false,route+' closed hides');
    await scroll(0);
    assert.equal((await state()).p,false,route+' original restored');
    assert.equal(await toc.count(),1);
    await page.evaluate(()=>document.documentElement.dataset.theme='night');
    await scroll(original+300);await scroll(original+220);
    assert.equal((await state()).v,true);
    assert.notEqual(await toc.evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
    console.log('PASS',width,route);
   }
   await page.goto(origin+'/',{waitUntil:'load'});
   assert.equal(await page.locator('.wb-toc-slot').count(),0);
   await page.close();
  }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
