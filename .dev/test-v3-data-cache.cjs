const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const source=fs.readFileSync('_site/assets/app.js','utf8');
const end=source.indexOf('  return { load: load };');
assert.ok(end>0);
const stop=source.indexOf('})();',end)+5;
const calls=[]; let mode='ok', release;
const window={BASE:'',VER:'v1'};
const fetch=url=>{calls.push(url); if(mode==='hold')return new Promise(r=>{release=r;}); return Promise.resolve({ok:mode!=='http',status:503,json:async()=>{if(mode==='parse')throw Error('parse');return mode==='invalid'?[]:{novels:[],chars:[],events:[],arts:[]};}});};
vm.runInNewContext(source.slice(0,stop),{window,fetch,Promise,Object,Array,Error,encodeURIComponent});
(async()=>{
 const load=window.WBPublicJSON.load;
 mode='hold';const a=load('/assets/search.json'),b=load('/assets/search.json');assert.equal(a,b);await Promise.resolve();assert.equal(calls.length,1);release({ok:true,json:async()=>({novels:[],chars:[],events:[],arts:[]})});await a;
 for(const m of ['http','parse','invalid']){mode=m;await assert.rejects(load('/assets/search.json'));mode='ok';await load('/assets/search.json');}
 const before=calls.length;await assert.rejects(load('/assets/chapter-status.json'));assert.equal(calls.length,before);
 window.VER='v2';await load('/assets/search.json');assert.match(calls.at(-1),/v=v2$/);
 const sw=fs.readFileSync('_site/sw.js','utf8');assert.ok(sw.includes("url.pathname === '/assets/chapter-status.json') return"));assert.ok(sw.includes("url.pathname.endsWith('.json') ? await caches.match(req)"));
 console.log('Public JSON deduplication, rejection, retry and version isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
