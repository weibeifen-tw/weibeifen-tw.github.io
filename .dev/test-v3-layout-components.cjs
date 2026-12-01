'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process');
const baseline='2d213a3675e27e9f0df42eb2d463b9102af8b3dd';
const original=cp.execFileSync('git',['show',baseline+':_layouts/default.html'],{encoding:'utf8'});
const names=['site-seo','site-assets','site-header','site-drawer','site-data','site-scripts','site-pwa'];
let reconstructed=fs.readFileSync('_layouts/default.html','utf8');
for(const name of names){
 const marker='{% include '+name+'.html %}';
 assert.equal(reconstructed.split(marker).length,2,name+' must be included once');
 let part=fs.readFileSync('_includes/'+name+'.html','utf8');
 if(name==='site-assets'){
  // V3.1 explicitly reviewed homepage font scheduling change; keep all other
  // template bytes protected by the original reconstruction assertion.
  const before=cp.execFileSync('git',['show','10755d236f16a5595ac29e7dbd15f30b9f833883:_includes/site-assets.html'],{encoding:'utf8'});
  const approved=cp.execFileSync('git',['show','bf1f91e00875c22366c488dc10e642981078eb98:_includes/site-assets.html'],{encoding:'utf8'});
  assert.notEqual(approved,before,'approved font change must exist');
  assert.equal(part,approved,'site-assets must match the reviewed V3.1 font change exactly');
  part=before;
 }
 reconstructed=reconstructed.replace(marker+'\n',()=>part);
}
assert.equal(reconstructed,original,'reassembled template must match original exactly');
console.log('PASS seven components reassemble byte-for-byte after reversing the reviewed V3.1 font delta');
for(const file of ['index.html','novel/shanhai/index.html','t/shanhai01/index.html','member/index.html','shelf/index.html','admin/index.html','taiwan/index.html','era/index.html','literature/index.html']){
 const html=fs.readFileSync('_site/'+file,'utf8');
 for(const marker of ['<header class="top">','id="drawer"','id="chars"','id="novels"','window.BASE =','SKIP_WAITING','<footer class="foot">'])assert.equal(html.split(marker).length,2,file+' '+marker);
 assert.ok(html.indexOf('id="chars"')<html.indexOf('assets/app.js'),file+' character data before app');
 assert.ok(html.indexOf('assets/js/reading-store.js')<html.indexOf('assets/app.js'),file+' reading store before app');
 assert.ok(html.indexOf('assets/js/reading-sync.js')<html.indexOf('assets/cloud.js'),file+' sync before cloud');
 console.log('PASS rendered layout '+file);
}
