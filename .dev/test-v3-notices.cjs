'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../_site'),asset='assets/js/comment-notices.js';
for(const f of ['index.html','shelf/index.html','member/index.html']){
const h=fs.readFileSync(path.join(root,f),'utf8');assert.ok(h.includes(asset)&&h.indexOf(asset)<h.indexOf('assets/cloud.js'),f);}
let red=false,identity={state:'member',uid:'A',version:1},resolve;
const window={},document={querySelector:()=>({classList:{remove:()=>{red=false},toggle:(k,v)=>{red=v}}})};
vm.runInNewContext(fs.readFileSync(path.join(root,asset),'utf8'),{window,document});
const m=window.WBCreateNotices({Store:{identity:()=>identity},signedIn:()=>true,uidOf:async()=>identity.uid});
const A={getClient:()=>({rpc:()=>new Promise(r=>resolve=r)})};
(async()=>{const p=m.refresh(A);await new Promise(r=>setImmediate(r));assert.ok(resolve);identity={state:'member',uid:'B',version:2};m.clear();resolve({data:[{path:'/fake-A/'}]});await p;assert.equal(m.api.notices.length,0);assert.equal(red,false);const q=m.refresh(A);await new Promise(r=>setImmediate(r));resolve({data:[{path:'/fake-B/'}]});await q;assert.equal(m.api.notices.length,1);assert.equal(red,true);m.clear();assert.equal(red,false);console.log('PASS notices route and cross-account isolation');})().catch(e=>{console.error(e);process.exitCode=1});
