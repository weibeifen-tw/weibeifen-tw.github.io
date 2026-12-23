'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../_site');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
for(const p of ['_layouts/thread.html','_layouts/literature-article.html']){
 const s=read(p);assert.equal((s.match(/include reader-ending\.html/g)||[]).length,1,p);
 assert.ok(s.includes('reader-surface')&&s.includes('wb-reader-text'),p);
 assert.ok(!s.includes('class="r-end"')&&!s.includes('class="r-nav'),p+' duplicate reader ending');
}
for(const p of ['assets/css/literature.css','assets/css/engineering-article.css','assets/css/novel-reading.css']){
 const s=read(p);assert.ok(!/\.(?:r-nav|eng-article-nav|r-end|reader-surface)(?![\w-])/.test(s),p+' duplicate reader chrome');
}
const server=http.createServer((req,res)=>{
 const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 let f=p;if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');
 if(!fs.existsSync(f)){res.writeHead(404).end();return;}
 const type={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'}[path.extname(f)];
 if(type)res.setHeader('Content-Type',type);res.end(fs.readFileSync(f));
});
async function snapshot(page){
 return page.evaluate(()=>{
  const a=document.querySelector('article.reader-surface'),b=a.querySelector('.wb-reader-text'),n=a.querySelector('.r-nav'),e=a.querySelector('.r-end'),next=n.querySelector('.r-next'),act=a.querySelector('.r-acts');
  const pick=(el,keys)=>Object.fromEntries(keys.map(k=>[k,getComputedStyle(el)[k]]));
  const pos=el=>({left:Math.round(el.getBoundingClientRect().left*10)/10,width:Math.round(el.getBoundingClientRect().width*10)/10});
  return {surface:pick(a,['backgroundColor','borderTopWidth','borderLeftWidth','borderRadius','paddingTop','paddingLeft','paddingRight']),body:pick(b,['fontFamily','fontSize','lineHeight','letterSpacing','textAlign']),bodyPosition:pos(b),nav:pick(n,['display','gridTemplateColumns','gap']),navPosition:pos(n),next:pick(next,['paddingTop','paddingRight','borderRadius','textAlign','display','gap']),end:pick(e,['display','justifyContent','gap','marginTop','marginBottom']),dot:pick(e.firstElementChild,['width','height','borderRadius']),dots:e.children.length,acts:pick(act,['display','gap','marginTop']),overflow:document.documentElement.scrollWidth>innerWidth+1};
 });
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [320,390,768,1280])for(const theme of ['day','night'])for(const size of ['s','m','l']){
  const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'});
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await page.addInitScript(({theme,size})=>{localStorage.setItem('wb:theme',theme);localStorage.setItem('wb:fs',size);},{theme,size});
  const snapshots=[];
  for(const route of ['/t/shanhai01/','/literature/ed008/','/literature/el001/']){
   assert.equal((await page.goto(origin+route)).status(),200,route);
   await page.evaluate(({theme,size})=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.fs=size;},{theme,size});
   const snap=await snapshot(page);assert.equal(snap.overflow,false,route+' overflow');
   assert.equal(snap.surface.borderLeftWidth,'0px',route+' outer frame');
   assert.equal(snap.dots,3,route+' end markers');snapshots.push(snap);
  }
  for(const s of snapshots.slice(1))assert.deepEqual(s,snapshots[0],width+' '+theme+' '+size+' reader chrome differs');
  await page.close();console.log('PASS shared reader',width,theme,size);
 }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
