'use strict';
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright-core');
const source=fs.readFileSync('_site/sw.js','utf8');
const html=fs.readFileSync('_site/index.html','utf8');
const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.includes('SKIP_WAITING')&&x.includes('controllerchange'));
assert.ok(script,'built PWA update UI');
const match=source.match(/const VER = '([^']+)'/);assert.ok(match);
let version='1111111111', withdrawn=false;
const probe='window.cacheProbe=1;', fingerprint='h-'+crypto.createHash('sha256').update(probe).digest('hex').slice(0,24);
const probePath='/assets/cache-probe.js?v='+fingerprint, wrongPath='/assets/cache-probe.js?v=h-'+'0'.repeat(24);
let probeRequests=0;
const staticPaths=[...source.matchAll(/'(\/assets\/[^']+\?v=h-[0-9a-f]{24})'/g)].map(m=>m[1]);
assert.equal(staticPaths.length,3,'fingerprinted precache');
for(const path of staticPaths)assert.ok(html.includes(path),'HTML and precache use same fingerprint');
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 res.setHeader('Cache-Control','no-store');
 if(u.pathname==='/sw.js'){res.setHeader('Content-Type','application/javascript');return res.end(source.replaceAll(match[1],version));}
 if(u.pathname==='/withdrawn.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({urls:withdrawn?['/t/old/']:[]}));}
 if(u.pathname.startsWith('/assets/')&&u.pathname.endsWith('.json')){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({version:u.searchParams.get('v')||version}));}
 if(u.pathname==='/t/old/'&&withdrawn){res.statusCode=410;return res.end('withdrawn');}
 if(u.pathname==='/assets/cache-probe.js'){probeRequests++;res.setHeader('Content-Type','application/javascript');return res.end(probe);}
 if(staticPaths.includes(u.pathname+u.search)){res.setHeader('Content-Type',u.pathname.endsWith('.css')?'text/css':'application/javascript');return res.end(fs.readFileSync('_site'+u.pathname));}
 if(u.pathname.endsWith('.js')){res.setHeader('Content-Type','application/javascript');return res.end('window.fixtureVersion='+JSON.stringify(version)+';');}
 if(u.pathname.endsWith('.css')){res.setHeader('Content-Type','text/css');return res.end('');}
 if(u.pathname.endsWith('.png')){res.setHeader('Content-Type','image/png');return res.end('fixture');}
 res.setHeader('Content-Type','text/html');res.end('<!doctype html><style>.sw-up{position:fixed;bottom:16px;left:16px;z-index:1000}</style><body style="min-height:3000px"><p id="version">'+version+'</p><script>'+script+'</script></body>');
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext();const page=await context.newPage();
 await page.goto(origin+'/');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal(await page.locator('.sw-up').count(),0);
 const get=path=>page.evaluate(async p=>{try{const r=await fetch(p,{cache:'no-store'});return {ok:r.ok,status:r.status,text:await r.text()};}catch(e){return {ok:false,status:0};}},path);
 assert.ok((await get(probePath)).ok);
 assert.equal((await get(wrongPath)).status,503,'wrong fingerprint rejected');
 assert.equal(await page.evaluate(async p=>!!(await caches.match(p)),wrongPath),false);
 const beforeUpdate=probeRequests;
 assert.ok((await get('/assets/toc/test.json?v=1111111111')).ok);
 await page.waitForFunction(async()=>!!(await caches.match('/assets/toc/test.json?v=1111111111')));
 await page.goto(origin+'/t/old/');await page.waitForFunction(async()=>!!(await caches.match('/t/old/')));
 await page.goto(origin+'/member/');assert.equal(await page.evaluate(async()=>!!(await caches.match('/member/'))),false);
 await page.goto(origin+'/');await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.ok((await get('/assets/chapter-status.json?v=1111111111')).ok);
 assert.equal(await page.evaluate(async()=>!!(await caches.match('/assets/chapter-status.json?v=1111111111'))),false);
 await context.setOffline(true);
 assert.ok((await get('/assets/toc/test.json?v=1111111111')).ok);
 assert.equal((await get('/assets/toc/test.json?v=2222222222')).ok,false);
 assert.equal((await get('/assets/chapter-status.json?v=1111111111')).ok,false);
 await context.setOffline(false);
 console.log('PASS JSON exact version, offline recovery, member and safety-index cache exclusion');
 version='2222222222';withdrawn=true;
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update();});
 await page.locator('.sw-go').waitFor();
 assert.equal(await page.locator('#version').textContent(),'1111111111');
 await page.evaluate(()=>scrollTo(0,400));
 await page.waitForFunction(()=>scrollY===400);
 assert.equal(await page.locator('.sw-go').evaluate(e=>getComputedStyle(e.parentElement).position),'fixed');
 await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.locator('.sw-go').click()]);
 await page.waitForFunction(()=>document.querySelector('#version').textContent==='2222222222');
 await page.waitForFunction(()=>scrollY>=390);
 await page.waitForFunction(async()=>!(await caches.keys()).includes('wb-static-1111111111'));
 await page.waitForFunction(async()=>!(await caches.match('/t/old/')));
 assert.ok((await get(probePath)).ok);
 assert.equal(probeRequests,beforeUpdate,'unchanged asset reused after deployment');
 await context.setOffline(true);
 assert.ok((await get(probePath)).ok);
 assert.equal((await get(wrongPath)).ok,false);
 await context.setOffline(false);
 assert.ok((await get('/assets/toc/test.json?v=2222222222')).ok);
 await context.close();
 console.log('PASS update prompt, consent, controller activation, reload, scroll restoration, static cache cleanup and withdrawal purge');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
