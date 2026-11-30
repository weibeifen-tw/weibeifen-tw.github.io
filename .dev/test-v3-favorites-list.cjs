'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../_site');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{
const page=await browser.newPage({viewport:{width:390,height:844}});await page.route('**/*',r=>r.abort());
await page.setContent('<section class="mb-favs" hidden><div class="fav-list"></div></section>');
await page.addScriptTag({content:fs.readFileSync(path.join(root,'assets/js/favorites-list.js'),'utf8')});
await page.evaluate(()=>{
let identity={state:'member',uid:'fake-A',version:1};
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
window.WBCollectionTabs=(label,mode,change)=>el('div','tabs',label);
const box=document.querySelector('.mb-favs');
const module=window.WBFavoritesListFactory({favBox:box,favList:box.querySelector('.fav-list'),Store:{identity:()=>identity},el,errText:m=>m,novels:{demo:{title:'測試作品'}},BASE:'',validNovelPath:p=>p,guardedChapter:()=>({status:'withdrawn'}),researchRow:()=>null,setFav:async()=>null});
window.fixture={module,setOwner:()=>{identity={state:'member',uid:'fake-B',version:2};module.invalidate();},api:rows=>({getClient:()=>({from:()=>({select:()=>({eq:()=>({order:()=>Promise.resolve({data:rows})})})})})}),pending:()=>({getClient:()=>({from:()=>({select:()=>({eq:()=>({order:()=>new Promise(resolve=>{window.finish=resolve;})})})})})})};
});
await page.evaluate(()=>window.fixture.module.render(window.fixture.api([{novel:'demo',path:'',title:'測試作品'}])));
assert.equal(await page.locator('.fav-item a').getAttribute('href'),'/novel/demo/');
assert.ok((await page.locator('.fav-list').textContent()).includes('測試作品'));
await page.evaluate(()=>{window.pendingRender=window.fixture.module.render(window.fixture.pending());});
await page.evaluate(()=>{window.fixture.setOwner();document.querySelector('.fav-list').textContent='';window.finish({data:[{novel:'demo',path:'',title:'舊帳號'}]});});
await page.evaluate(()=>window.pendingRender);
assert.equal(await page.locator('.fav-list').textContent(),'');
console.log('PASS favorites list rendering and stale identity invalidation (synthetic offline)');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
