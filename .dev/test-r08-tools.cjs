'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright-core');
const root=path.resolve('_site'),types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{try{let p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p!==root&&!p.startsWith(root+path.sep))throw Error('path');if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});res.end(fs.readFileSync(p));}catch(e){res.writeHead(404);res.end('not found');}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;try{
browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
for(const width of [320,390,1280])for(const theme of ['day','night']){
const ctx=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(t=>localStorage.setItem('wb:theme',t),theme);
for(const [slug,id] of [['el003','et001'],['el005','et002'],['wp004','et003'],['wp001','et004'],['wp011','et005'],['wp013','et006'],['si008','et007']]){
await page.goto(origin+'/literature/'+slug+'/');
const p=page.locator('[data-et="'+id+'"]'),o=p.locator('.et-output'),inputs=p.locator('input'),selects=p.locator('select');
assert.equal(await p.count(),1);await o.waitFor();assert.equal(await p.locator('.et-fallback').isVisible(),false);assert.equal(await page.locator('script[src*="engineering-tools.js"]').count(),1);
const calculate=()=>p.getByRole('button',{name:'計算並解釋'}).click();
const expect=async re=>assert.match(await o.textContent(),re,id);
if(id==='et001'){await expect(/2\.7191 A/);await inputs.nth(2).fill('0');await calculate();await expect(/允許的數值/);await inputs.nth(2).fill('0.8');await selects.nth(0).selectOption('1');await calculate();await expect(/4\.7096 A/);}
if(id==='et002'){await expect(/36 W/);await inputs.nth(0).fill('0');await calculate();await expect(/允許的數值/);await inputs.nth(0).fill('24');await inputs.nth(4).fill('20');await calculate();await expect(/大於/);}
if(id==='et003'){await expect(/2\.0809 mm²/);await selects.nth(0).selectOption('40');await calculate();await expect(/0\.005 mm²/);await inputs.nth(0).fill('');await calculate();await expect(/允許的數值/);}
if(id==='et004'){for(let n=0;n<5;n++){await p.locator('img').evaluate(e=>e.decode());await p.locator('.et-answers button').nth(n).click();await expect(/答對了/);await p.getByRole('button',{name:'下一題'}).click();}await p.locator('.et-answers button').nth(1).click();await expect(/正確名稱/);}
if(id==='et005'){for(const a of ['0','1'])for(const b of ['0','1']){await selects.nth(0).selectOption(a);await selects.nth(1).selectOption(b);await expect(a==='1'&&b==='1'?/K1 命令成立/:/K1 命令不成立/);}}
if(id==='et006'){await expect(/2 包/);await expect(/餘 6 個/);await inputs.nth(3).fill('0');await calculate();await expect(/允許的數值/);}
if(id==='et007'){await p.getByRole('button',{name:'檢查回報'}).click();await expect(/0 \/ 3/);for(let k=0;k<3;k++)await selects.nth(k).selectOption('ok');await p.getByRole('button',{name:'檢查回報'}).click();await expect(/3 \/ 3/);}
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+slug+' '+width);
assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme);
}
await page.goto(origin+'/');assert.equal(await page.locator('script[src*="engineering-tools.js"]').count(),0);
assert.deepEqual(errors,[]);await ctx.close();console.log('PASS R08 seven tools '+width+' '+theme);
}
const nojs=await browser.newContext({javaScriptEnabled:false,serviceWorkers:'block'});await nojs.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const p=await nojs.newPage();await p.goto(origin+'/literature/el003/');assert.equal(await p.locator('.et-fallback').isVisible(),true);await nojs.close();
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
