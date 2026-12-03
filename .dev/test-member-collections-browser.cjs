'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve('_site'), types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{try{let f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)&&f!==root)throw Error('path');if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f));}catch(e){res.writeHead(404);res.end('not found');}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [390,1280]){
 const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await ctx.addInitScript(()=>{
 const uid='fixture-member-collections', key='sb-tqicconarhpddejxdvmf-auth-token';
 localStorage.setItem(key,JSON.stringify({user:{id:uid},refresh_token:'fake-only'}));
 const records={favorites:[{user_id:uid,novel:'engineering-v01',path:'/literature/ed005/',title:'測試工程文章',no:'5',created_at:'2026-12-03T00:00:00Z'},{user_id:'other-fixture-user',novel:'engineering-v01',path:'/literature/ed001/',title:'其他帳號收藏'}],comments:[{id:'one',user_id:uid,novel:'engineering-v01',path:'/literature/ed005/',body:'工程留言隔離測試',created_at:'2026-12-03T00:00:00Z'},{id:'two',user_id:'other-fixture-user',novel:'engineering-v01',path:'/literature/ed005/',body:'其他帳號留言'}],reading_progress:[]};
 const client={auth:{getSession:async()=>({data:{session:{user:{id:uid}}}})},rpc:async n=>({data:n==='is_banned'?false:[],error:null}),from(table){let filters=[],mode='select',payload;const q={select(){return q},eq(k,v){filters.push([k,v]);return q},limit(){return q},order(){return q},maybeSingle(){return q},upsert(v){mode='upsert';payload=v;return q},then(ok,fail){let data=(records[table]||[]).filter(r=>filters.every(([k,v])=>r[k]===v));if(mode==='upsert'){if(payload.some(r=>/^engineering-/.test(r.k)))throw Error('recent must not sync');data=[];}const error=sessionStorage.getItem('fixture:fail')===table?{code:'FIXTURE',message:'測試讀取失敗'}:null;return Promise.resolve({data:error?null:data,error}).then(ok,fail);}};return q;}};
 window.WBAuth={configProblem:()=>null,getVerifiedUser:async()=>({user:{id:uid}}),getClient:()=>client,isAdmin:async()=>false,getRole:async()=> 'reader',onChange:()=>()=>{}};
 });
 const page=await ctx.newPage();
 await page.goto(origin+'/favorites/');
 await page.waitForSelector('.fav-list .shelf-tabs button');
 await page.locator('.fav-list .shelf-tabs button').nth(1).click();
 await page.locator('.fav-list .fav-group summary').click();
 assert.ok(await page.locator('.fav-list a[href="/literature/ed005/"]').isVisible());
 assert.equal(await page.locator('.fav-list a[href="/literature/ed001/"]').count(),0);
 await page.goto(origin+'/my-comments/');
 await page.waitForFunction(()=>document.querySelector('.mycm-list')?.textContent.includes('工程留言隔離測試'));
 assert.equal(await page.locator('.mycm-list a[href="/literature/ed005/#comments"]').count(),1);
 assert.ok(!(await page.locator('.mycm-list').textContent()).includes('其他帳號留言'));
 await page.evaluate(()=>sessionStorage.setItem('fixture:fail','comments'));
 await page.reload();await page.waitForFunction(()=>document.querySelector('.mycm-list')?.textContent.includes('讀取留言失敗'));
 await page.evaluate(()=>sessionStorage.removeItem('fixture:fail'));
 await page.goto(origin+'/literature/ed005/');
 await page.waitForFunction(()=>window.WBReadingStore.identity().state==='member'&&window.WBReadingStore.listRecent()['engineering-v01']?.url==='/literature/ed005/');
 assert.equal(await page.evaluate(()=>window.WBReadingStore.listLast()['engineering-v01']),undefined);
 assert.equal(await page.evaluate(()=>window.WBReadingStore.read('pos','/literature/ed005/')),null);
 await page.goto(origin+'/shelf/');await page.waitForFunction(()=>window.WBReadingStore.identity().state==='member');
 await page.locator('.shelf-tabs button').nth(1).click();
 assert.ok(await page.locator('.research-shelf-item a[href="/literature/ed005/"]').isVisible());
 assert.ok((await page.locator('.research-shelf-item a[href="/literature/ed005/"]').textContent()).includes('最近閱讀（本機）'));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await ctx.close(); console.log('PASS member collections '+width);
 }
 const guest=await browser.newContext({serviceWorkers:'block'});await guest.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const p=await guest.newPage();await p.goto(origin+'/my-comments/');await p.waitForFunction(()=>document.querySelector('.mycm-list')?.textContent.includes('請登入會員'));await p.goto(origin+'/favorites/');await p.waitForFunction(()=>document.querySelector('.fav-list')?.textContent.includes('請登入會員'));await guest.close();
 }finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
