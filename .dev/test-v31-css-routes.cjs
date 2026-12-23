'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../_site'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const baseline='945dde444764edccbf53331a5e3cae5bc7c0e6ad';
const old=cp.execFileSync('git',['show',baseline+':assets/style.css'],{encoding:'utf8'});
const oldMedia=cp.execFileSync('git',['show',baseline+':assets/css/novel-media.css'],{encoding:'utf8'});
function split(old){const groups={about:[],privacy:[],story:[],retired:[]},rest=[];for(const l of old.split('\n')){if(/^\.(?:about\b|ab-)/.test(l))groups.about.push(l);else if(/^\.privacy\b/.test(l))groups.privacy.push(l);else if(/^\.sv(?:[-\[{])|^@keyframes sv-fill|^@media \(prefers-reduced-motion:reduce\)\{\.sv-bars/.test(l))groups.story.push(l);else if(/^\.wk-/.test(l))groups.retired.push(l);else rest.push(l);}return {groups,rest};}
const {groups,rest}=split(old);
// V4 reviewed shared-reader changes are pinned to the exact immutable commit.
const v4=cp.execFileSync('git',['show','f81a18262b28cde4114e93d40e4a55ddedc95324:assets/style.css'],{encoding:'utf8'});
assert.equal(read('assets/style.css'),v4,'shared CSS must match reviewed V4 baseline');
for(const name of ['about','privacy'])assert.equal(read('assets/css/'+name+'.css'),groups[name].join('\n')+'\n');
assert.equal(read('assets/css/novel-media.css'),oldMedia+'\n'+groups.story.join('\n')+'\n');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
for(const f of walk(root).filter(p=>/\.(html|js)$/.test(p))){
 const html=fs.readFileSync(f,'utf8');
 assert.ok(!/\bwk-(?:sub|q|list|none)\b/.test(html),f+' retired work overview selector');
 if(!f.endsWith('.html'))continue;
 for(const name of ['about','privacy'])assert.equal(html.includes('assets/css/'+name+'.css'),f===path.join(root,name,'index.html'),f+' stylesheet route '+name);
 if(/\bclass="[^"]*\bsv(?:-open|-ring)?(?:\s|")/.test(html))assert.ok(html.includes('assets/css/novel-media.css'),f+' story CSS route');
}
console.log('Shared CSS bytes '+Buffer.byteLength(old)+' -> '+Buffer.byteLength(read('assets/style.css')));
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{for(const width of [390,1280])for(const theme of ['day','night']){
 const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
 await page.route('**/*',r=>r.abort());
 for(const name of ['about','privacy','story']){
  const route=name==='story'?'novel/shanhai':name;
  const html=read(route+'/index.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*>/gi,'');
  const suffix=name==='story'?'assets/css/novel-media.css':'assets/css/'+name+'.css';
  async function snapshot(before){
   await page.setContent(html);
   await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;if(innerWidth>=768)document.body.classList.add('docked');},theme);
   await page.addStyleTag({content:before?old:read('assets/style.css')});
   if(name==='story')await page.addStyleTag({content:before?oldMedia:read(suffix)});
   else if(!before)await page.addStyleTag({content:read(suffix)});
   await page.addStyleTag({content:read('assets/css/page-nav.css')});
   if(name==='story')await page.evaluate(()=>{document.querySelector('.sv').hidden=false;document.body.classList.add('lock');});
   return page.evaluate(name=>{
    const sel=name==='story'?'.sv,.sv *,.sv-av,.sv-ring,.sv-av *':name==='about'?'.about,.about *':'.privacy,.privacy *';
    return Array.from(document.querySelectorAll(sel)).filter(e=>!e.closest('script,style,noscript')).map(e=>{
     const c=getComputedStyle(e),r=e.getBoundingClientRect();
     return [e.tagName,...Array.from(c,p=>c.getPropertyValue(p)),r.x,r.y,r.width,r.height];
    });
   },name);
  }
  const a=await snapshot(true),b=await snapshot(false);assert.ok(a.length>0,name);assert.deepEqual(b,a,name+' '+width+' '+theme);
  console.log('PASS full computed style and geometry '+name+' '+width+' '+theme);
 }
 await page.close();
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
