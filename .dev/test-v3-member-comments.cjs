'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../_site'),asset='assets/js/member-comments.js';
for(const f of ['index.html','shelf/index.html','novel/shanhai/index.html','t/shanhai01/index.html','member/index.html','favorites/index.html','my-comments/index.html']){
const h=fs.readFileSync(path.join(root,f),'utf8');assert.equal(h.includes(asset),(f==='member/index.html'||f==='my-comments/index.html'),f);if((f==='member/index.html'||f==='my-comments/index.html'))assert.ok(h.indexOf(asset)<h.indexOf('assets/cloud.js'));
}
const window={};vm.runInNewContext(fs.readFileSync(path.join(root,asset),'utf8'),{window});
let version=1,uid='fake-A',resolve,painted=0;const list={set textContent(v){painted++},appendChild(){painted++}},box={hidden:true};
const Store={identity:()=>({state:'member',uid,version})};
const A={getClient:()=>({from:()=>({select:()=>({eq:()=>({order:()=>({limit:()=>new Promise(r=>resolve=r)})})})})})};
(async()=>{const m=window.WBCreateMemberComments({myCmList:list,myCmBox:box,Store});const pending=m.render(A);version++;uid='fake-B';m.invalidate();resolve({data:[]});await pending;assert.equal(painted,0);assert.equal(box.hidden,true);console.log('PASS member comments route order and stale response isolation');})().catch(e=>{console.error(e);process.exitCode=1});
