'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../_site');
const light=['about','privacy','support','offline'];
const url='https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@';
function read(p){return fs.readFileSync(path.join(root,p),'utf8');}
function urls(p){return [...new Set(read(p).match(/https:\/\/fonts\.googleapis\.com\/css2\?[^"'\s<>]+/g)||[])];}
for(const p of ['index.html',...light.map(p=>p+'/index.html')])assert.deepEqual(urls(p),[url+'600;700&display=swap'],p+' uses identical lightweight stylesheet');
for(const p of ['novel/shanhai/index.html','t/shanhai01/index.html','literature/el001/index.html','literature/engineering/v04/index.html','era/index.html','taiwan/index.html','shelf/index.html','member/index.html','admin/index.html'])assert.deepEqual(urls(p),[url+'400;600;700&display=swap'],p+' retains full font weights');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844}});
   await page.route('**/*',r=>r.abort());
   for(const route of light){
    const html=read(route+'/index.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*>/gi,'');
    await page.setContent(html);
    for(const p of ['assets/style.css','assets/css/page-nav.css'])await page.addStyleTag({content:read(p)});
    // Include drawer contents even when off-screen. Regular serif must remain available on any route needing it.
    const weights=await page.evaluate(()=>Array.from(document.body.querySelectorAll('*')).filter(e=>!e.closest('script,style,noscript,svg')&&Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>({tag:e.tagName,cls:e.className,style:getComputedStyle(e)})).filter(x=>x.style.fontFamily.includes('Noto Serif TC')).map(x=>({tag:x.tag,cls:x.cls,weight:Number(x.style.fontWeight)})));
    assert.ok(weights.length,route+' serif headings present');
    assert.ok(weights.every(w=>w.weight>=600),route+' unexpected regular serif: '+JSON.stringify(weights));
    console.log('PASS font weight dependency '+route+' '+width);
   }
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
