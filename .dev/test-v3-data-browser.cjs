'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root='_site/';
const app=fs.readFileSync(root+'assets/app.js','utf8');
const loader=app.slice(0,app.indexOf('})();',app.indexOf('  return { load: load };'))+5);
const searchStart=app.indexOf('// 頂端搜尋');
const searchEnd=app.indexOf('// 年代誌',searchStart);
assert.ok(searchStart>0&&searchEnd>searchStart);
const search=app.slice(searchStart,searchEnd);
const reader=fs.readFileSync(root+'assets/js/reader.js','utf8');
const full=fs.readFileSync(root+'assets/posts.json','utf8');
const toc=fs.readFileSync(root+'assets/toc/shanhai.json','utf8');
const expected=Object.values(JSON.parse(full)).filter(p=>p.n==='shanhai').sort((a,b)=>a.ch-b.ch||a.d-b.d);
const searchData=JSON.stringify({novels:[{k:'測試小說',t:'測試小說',u:'/novel/test/'}],chars:[],events:[],arts:[]});
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
for(const width of [390,1280]){
 for(const scenario of ['normal','fallback','retry']){
  const page=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block'});
  const calls=[], errors=[];let recover=false,searchRecover=false;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='https://fixture.invalid')return route.abort();
   if(u.pathname==='/t/shanhai01/')return route.fulfill({contentType:'text/html',body:'<button class="search-btn">搜尋</button><div class="sbox" hidden><input class="sbox-q"><ul class="sbox-r"></ul></div><details class="r-toc" data-novel="shanhai" data-split=""><summary>目錄</summary><ol class="r-toc-list"></ol></details>'});
   calls.push(u.pathname);
   if(u.pathname==='/assets/toc/shanhai.json')return route.fulfill({status:scenario==='normal'||recover?200:503,contentType:'application/json',body:toc});
   if(u.pathname==='/assets/posts.json')return route.fulfill({status:scenario==='retry'&&!recover?503:200,contentType:'application/json',body:full});
   if(u.pathname==='/assets/search.json')return route.fulfill({status:searchRecover?200:503,contentType:'application/json',body:searchData});
   return route.abort();
  });
  await page.goto('https://fixture.invalid/t/shanhai01/');
  await page.evaluate(()=>{window.BASE='';window.VER='fixture-v1';});
  await page.addScriptTag({content:loader});
  await page.addScriptTag({content:reader});
  await page.addScriptTag({content:search});
  assert.equal(calls.length,0,'no eager metadata requests');
  await page.locator('summary').click();
  if(scenario==='retry'){
   await page.locator('.r-toc-wait').filter({hasText:'目錄載入失敗'}).waitFor();
   recover=true;await page.locator('summary').click();await page.waitForFunction(()=>!document.querySelector('.r-toc').open);await page.locator('summary').click();
  }
  await page.waitForFunction(n=>document.querySelectorAll('.r-toc-list a').length===n,expected.length);
  assert.deepEqual(await page.locator('.r-toc-list a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),expected.map(p=>p.u));
  assert.equal(await page.locator('.r-toc-list a[aria-current="page"]').count(),1);
  const before=calls.length;await page.locator('summary').click();await page.locator('summary').click();await page.waitForTimeout(100);assert.equal(calls.length,before,'no repeated fetch after success');
  if(scenario==='normal')assert.ok(!calls.includes('/assets/posts.json'));
  else assert.ok(calls.includes('/assets/posts.json'));
  await page.locator('.search-btn').click();await page.locator('.sbox-q').fill('測試');
  await page.getByRole('button',{name:'重新載入'}).waitFor();searchRecover=true;await page.getByRole('button',{name:'重新載入'}).click();
  await page.locator('.sbox-r a').filter({hasText:'測試小說'}).waitFor();
  assert.deepEqual(errors,[]);console.log('PASS data regression '+width+' '+scenario);await page.close();
 }
}

 // Notification on an ordinary page: no novel payload until an actual notice needs it.
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 const calls=[],errors=[];let recover=false,researchRecover=false;
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.origin!=='https://fixture.invalid')return route.abort();
  if(u.pathname==='/')return route.fulfill({contentType:'text/html',body:'<button class="chat-btn">通知</button><div class="inbox" hidden></div>'});
  calls.push(u.pathname);
  if(u.pathname==='/assets/posts.json')return route.fulfill({contentType:'application/json',body:'{}'});
  if(u.pathname==='/assets/research-metadata.json')return route.fulfill({status:researchRecover?200:503,contentType:'application/json',body:JSON.stringify({'/literature/demo/':{id:'engineering-v01',title:'研究測試',kind:'article'}})});
  if(u.pathname==='/assets/novel-metadata.json')return route.fulfill({status:recover?200:503,contentType:'application/json',body:JSON.stringify({demo:{title:'測試小說'}})});
  return route.abort();
 });
 await page.goto('https://fixture.invalid/');
 await page.evaluate(()=>{window.BASE='';window.VER='fixture';window.WBDM={on:()=>true,notices:[],refresh:async()=>{}};});
 await page.addScriptTag({content:loader});
 const noticeStart=app.indexOf('// V1.0 S09（DM-A');
 assert.ok(noticeStart>0&&searchStart>noticeStart);
 await page.addScriptTag({content:app.slice(noticeStart,searchStart)});
 assert.equal(calls.length,0);
 await page.locator('.chat-btn').click();
 await page.locator('.ib-empty').filter({hasText:'目前沒有新通知'}).waitFor();
 assert.ok(!calls.includes('/assets/novel-metadata.json'));
 await page.locator('.ib-x').click();
 await page.evaluate(()=>{window.WBDM.notices=[{path:'/novel/demo/',novel:'demo',n:1},{path:'/novel/unknown/',novel:'unknown',n:1}];});
 await page.locator('.chat-btn').click();
 await page.getByRole('button',{name:'重新確認'}).waitFor();
 assert.equal(await page.locator('.ib-notices a[href]').count(),0);
 recover=true;await page.getByRole('button',{name:'重新確認'}).click();
 await page.locator('.ib-notices a[href="/novel/demo/#comments"]').filter({hasText:'測試小說'}).waitFor();
 assert.equal(await page.locator('.ib-notices a[aria-disabled="true"]').count(),1);
 const n=calls.filter(p=>p==='/assets/novel-metadata.json').length;
 await page.locator('.ib-x').click();await page.locator('.chat-btn').click();
 await page.locator('.ib-notices a[href="/novel/demo/#comments"]').waitFor();
 assert.equal(calls.filter(p=>p==='/assets/novel-metadata.json').length,n);
 assert.ok(!calls.includes('/assets/research-metadata.json'));
 await page.locator('.ib-x').click();
 await page.evaluate(()=>{window.WBDM.notices=[{path:'/literature/demo/',novel:'engineering-v01',n:1},{path:'/literature/demo/',novel:'wrong',n:1},{path:'/literature/missing/',novel:'engineering-v01',n:1}];});
 await page.locator('.chat-btn').click();
 await page.getByRole('button',{name:'重新確認'}).waitFor();
 assert.equal(await page.locator('.ib-notices a[href]').count(),0);
 researchRecover=true;await page.getByRole('button',{name:'重新確認'}).click();
 await page.locator('.ib-notices a[href="/literature/demo/#comments"]').filter({hasText:'研究測試'}).waitFor();
 assert.equal(await page.locator('.ib-notices a[aria-disabled="true"]').count(),2);
 const rn=calls.filter(p=>p==='/assets/research-metadata.json').length;
 await page.locator('.ib-x').click();await page.locator('.chat-btn').click();
 await page.locator('.ib-notices a[href="/literature/demo/#comments"]').waitFor();
 assert.equal(calls.filter(p=>p==='/assets/research-metadata.json').length,rn);
 assert.equal(calls.filter(p=>p==='/assets/novel-metadata.json').length,n);
 assert.deepEqual(errors,[]);await page.close();
 console.log('PASS research notification lazy fetch, retry, registry ID match and reuse');
 console.log('PASS notification metadata lazy fetch, failure, retry, unknown link and reuse');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
