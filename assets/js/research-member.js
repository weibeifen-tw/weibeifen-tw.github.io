/* Published research registry: no planned or historical article URLs. */
(function(){
'use strict';
document.querySelectorAll('[data-research-dialog]').forEach(function(b){b.addEventListener('click',function(){var d=document.getElementById(b.dataset.researchDialog);if(d&&typeof d.showModal==='function')d.showModal();});});
var versionToggle=document.querySelector('.research-version-toggle'),versionLog=document.getElementById('research-version-log');if(versionToggle&&versionLog)versionToggle.addEventListener('click',function(){versionLog.hidden=!versionLog.hidden;versionToggle.setAttribute('aria-expanded',String(!versionLog.hidden));});
var rows={};try{rows=JSON.parse(document.getElementById('wb-research-index').textContent);}catch(e){}
function resolve(path){if(typeof path!=='string')return null;try{var u=new URL(path,location.origin);if(u.origin!==location.origin||!Object.prototype.hasOwnProperty.call(rows,u.pathname)||!rows[u.pathname])return null;return Object.assign({path:u.pathname},rows[u.pathname]);}catch(e){return null;}}
// Shared research reading policy. Engineering remains device-local; existing keys and sync rules stay intact.
function recordType(id){
  if(/^engineering-v0[1-8]$/.test(id))return 'recent';
  if(/^indigenous-v0[1-7]$/.test(id))return 'last';
  return null;
}
function listVolumeRecords(store){
  var result={}, last=store.listLast(), recent=typeof store.listRecent==='function'?store.listRecent():{};
  Object.keys(last).forEach(function(id){if(recordType(id)==='last')result[id]=last[id];});
  Object.keys(recent).forEach(function(id){if(recordType(id)==='recent')result[id]=recent[id];});
  return result;
}
function resolveRecord(id,rec){
  var row=rec&&resolve(rec.url);
  return row&&row.kind==='article'&&row.id===id?row:null;
}
function latest(id,store){
  if(store.identity().state==='unknown')return null;
  var type=recordType(id), records=type==='recent'?store.listRecent():type==='last'?store.listLast():{};
  return resolveRecord(id,records[id]);
}
function recordArticle(row,store){
  var type=row&&row.kind==='article'&&recordType(row.id);
  if(!type||resolveRecord(row.id,{url:row.path})===null)return false;
  return store.write(type,row.id,JSON.stringify({url:row.path,no:String(row.rank),title:row.title,t:Date.now()}));
}
function volumePaths(id){
  return Object.keys(rows).filter(function(p){return rows[p]&&rows[p].kind==='article'&&rows[p].id===id;}).sort(function(a,b){return rows[a].rank-rows[b].rank;});
}
function completion(id,store){var all=volumePaths(id);var done=all.filter(function(p){return store.read('read',p)==='1';}).length;return {total:all.length,done:done};}
window.WBResearch={resolve:resolve,rows:rows,completion:completion,listVolumeRecords:listVolumeRecords,resolveRecord:resolveRecord};
var r=resolve(location.pathname), store=window.WBReadingStore, body=document.querySelector('.lit-body');
if(store){
  function paintCatalog(){
    var records=store.listLast(), current={};
    Object.keys(records).forEach(function(k){var rec=records[k], row=resolve(rec.url);if(!row||row.kind!=='article'||row.id!==k)return;current[row.path]=true;});
    document.querySelectorAll('[data-wb-read]').forEach(function(a){var m=a.querySelector('.wb-read-mark'), row=resolve(a.pathname);if(!row||row.kind!=='article')return;if(m)m.textContent=a.pathname===location.pathname||current[a.pathname]?'目前閱讀':store.read('read',a.pathname)==='1'?'已讀':'已公開';var chapter=a.closest('.wb-toc-chapter');if(chapter&&(a.pathname===location.pathname||current[a.pathname])&&!chapter.dataset.initialized){chapter.open=true;chapter.dataset.initialized='1';}});
  }
  paintCatalog();store.onChange(paintCatalog);addEventListener('pageshow',paintCatalog);
}
if(r&&r.kind==='volume'&&r.track!==false&&store){
var progress=document.querySelector('.ind-reading-progress');
function paint(){var n=store.identity(),c=completion(r.id,store);if(progress)progress.textContent=n.state==='unknown'?'正在確認閱讀紀錄…':c.total?'已讀 '+c.done+' / '+c.total+' 篇（'+Math.round(c.done/c.total*100)+'%）':'尚無公開文章';
var bar=document.querySelector('.wb-volume-progress');if(bar){bar.value=n.state==='unknown'||!c.total?0:Math.round(c.done/c.total*100);}
var start=document.querySelector('a.ind-start');if(!start)return;
var all=volumePaths(r.id);
var last=latest(r.id,store);if(n.state==='unknown'){start.removeAttribute('href');start.setAttribute('aria-disabled','true');start.textContent='正在確認閱讀紀錄…';return;}
if(last&&last.kind==='article'&&last.id===r.id){start.href=last.path;start.textContent='繼續閱讀';}else if(all.length){start.href=all[0];start.textContent='開始閱讀';}else{start.removeAttribute('href');start.textContent='籌備中';return;}start.removeAttribute('aria-disabled');}
paint();store.onChange(paint);
}
if(r&&r.kind==='volume'&&/^engineering-v0[1-8]$/.test(r.id)&&store){
  var engStart=document.querySelector('a.ind-start[data-eng-first]'), engNote=document.querySelector('[data-eng-recent-note]');
  function paintEngineering(){
    if(!engStart||!engNote)return;
    var identity=store.identity(), last=latest(r.id,store);
    var valid=identity.state!=='unknown'&&last&&last.kind==='article'&&last.id===r.id;
    engStart.href=engStart.dataset.engFirst;engStart.textContent='開始閱讀';engStart.removeAttribute('aria-disabled');
    engNote.hidden=true;engNote.textContent='';
    document.querySelectorAll('.ind-volume-toc .lit-card').forEach(function(a){
      a.classList.remove('eng-recent-current');a.removeAttribute('aria-current');
      var old=a.querySelector('.eng-recent-mark');if(old)old.remove();
      if(valid&&a.pathname===last.path){a.classList.add('eng-recent-current');a.setAttribute('aria-current','true');var mark=document.createElement('span');mark.className='eng-recent-mark';mark.textContent='最近閱讀';a.querySelector('.lit-card-body').appendChild(mark);}
    });
    if(identity.state==='unknown'){engStart.removeAttribute('href');engStart.setAttribute('aria-disabled','true');engStart.textContent='正在確認閱讀紀錄…';return;}
    if(valid){engStart.href=last.path;engStart.textContent='繼續閱讀・第 '+last.rank+' 篇';engNote.textContent='上次讀到第 '+last.rank+' 篇｜'+last.title;engNote.hidden=false;}
  }
  paintEngineering();store.onChange(paintEngineering);addEventListener('pageshow',paintEngineering);
}
if(r&&r.kind==='article'&&r.track===false&&store&&body&&/^engineering-v0[1-8]$/.test(r.id)){recordArticle(r,store);}
if(!r||r.kind!=='article'||r.track===false||!store||!body)return;
var path=location.pathname, owner=store.identity(), timer, active=true;
function current(){var n=store.identity();return active&&n.version===owner.version&&n.state===owner.state&&n.uid===owner.uid;}
function record(){if(!current())return;recordArticle(r,store);}
function ratio(){var rect=body.getBoundingClientRect();return Math.max(0,Math.min(1,(innerHeight-rect.top)/Math.max(1,rect.height)));}
function keep(){if(!current())return;var p=ratio();store.write('pos',path,String(p));if(p>=.95)store.write('read',path,'1');}
record();
store.onChange(function(){var n=store.identity();if(n.version!==owner.version){active=false;clearTimeout(timer);}});
addEventListener('scroll',function(){clearTimeout(timer);timer=setTimeout(keep,250);},{passive:true});addEventListener('pagehide',keep);
var old=Number(store.read('pos',path));if(old>.05&&old<.95&&!location.hash){var b=document.createElement('button');b.type='button';b.className='mb-btn';b.textContent='回到上次閱讀位置';body.before(b);b.onclick=function(){if(!current())return;scrollTo(0,scrollY+body.getBoundingClientRect().top+old*body.offsetHeight-innerHeight);b.remove();};store.onChange(function(){if(!current())b.remove();});}
})();
