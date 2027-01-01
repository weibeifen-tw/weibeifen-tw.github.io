/* P03–P05: shared browsing controls, native navigations, history-entry state. */
(function(){
'use strict';
const device=document.querySelector('.wb-receiver');if(!device)return;
const body=document.body,screen=document.getElementById('receiver-screen'),art=document.getElementById('receiver-current'),home=!!art,path=location.pathname;
const prev=device.querySelector('[data-receiver-prev]'),next=device.querySelector('[data-receiver-next]'),enter=device.querySelector('#receiver-enter'),action=enter.querySelector('[data-receiver-action]'),back=device.querySelector('[data-receiver-back]'),speaker=device.querySelector('.receiver-speaker'),find=device.querySelector('[data-receiver-search]'),search=document.querySelector('.sbox'),searchBtn=document.querySelector('.search-btn');
const rows=home?JSON.parse(document.getElementById('receiver-channels').textContent):[],links=home?Array.from(document.querySelectorAll('[data-receiver-channel]')):[];
const channels=['fiction','philosophy','society','engineering','science','literary','indigenous'];
let channel=0,chosen=null,active=false,swipe=false,start=null,restoring=true;
const read=()=>{try{return history.state&&history.state.wbReceiver||{}}catch(e){return{}}};
const old=read();
function feedback(){speaker.classList.add('is-feedback');setTimeout(()=>speaker.classList.remove('is-feedback'),130);try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function setChannel(i,animate){channel=(i+rows.length)%rows.length;const row=rows[channel];['base','light','accent','dark'].forEach((k,n)=>art.style.setProperty('--receiver-'+k,row[n+3]));art.dataset.channel=channels[channel];document.getElementById('receiver-title').textContent=row[0];document.getElementById('receiver-english').textContent=row[1];document.getElementById('receiver-description').textContent=row[2];art.href=links[channel].href;art.setAttribute('aria-label','進入'+row[0]);if(animate){art.classList.remove('receiver-transition');void art.offsetWidth;art.classList.add('receiver-transition');feedback();}if(active)art.classList.add('receiver-selected');update();}
function candidates(){
 const scope=search&&!search.hidden?search:screen.querySelector('main.wrap');
 if(!scope)return [];
 return Array.from(scope.querySelectorAll('a[href],button:not([disabled]),summary,[role=button]')).filter(x=>{
 if(x.closest('[hidden],.receiver-fallback,.wb-page-nav,.nv-back,.ind-volume-crumb,.sv,.cm-sheet,.cm-card,dialog:not([open])'))return false;
 if(x.matches('a[href^="#"],a[href^="javascript:"],a[href="/"]'))return false;
 if(x.closest('details:not([open])')&&!x.matches('summary'))return false;
 return !!x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'&&x.getAttribute('aria-disabled')!=='true';
 });
}
function key(x){return x?(x.getAttribute('href')||x.id||x.getAttribute('data-sort')||'')+'|'+(x.getAttribute('aria-label')||x.textContent||'').trim().slice(0,150):''}
function setItem(x,move){if(chosen)chosen.classList.remove('receiver-selected');chosen=x||null;active=!!chosen;if(chosen){chosen.classList.add('receiver-selected');if(move)chosen.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});}update();}
function update(){const list=home?links:candidates();prev.disabled=next.disabled=list.length===0;enter.disabled=list.length===0;let t='確認';if(home)t=active?'進入':'選擇';else if(!chosen)t='選擇';else if(chosen.matches('a[href]'))t=/^\/(t|literature)\//.test(new URL(chosen.href,location.href).pathname)&&chosen.closest('.nv-list,.lit-cards,.ind-volume-toc')?'閱讀':'開啟';else if(chosen.matches('summary'))t=chosen.parentElement.open?'收合':'展開';else t='確認';action.textContent=t;enter.setAttribute('aria-label',t);}
function move(delta){if(home){active=true;setChannel(channel+delta,true);return;}const list=candidates();if(!list.length){setItem(null,false);return;}const pos=list.indexOf(chosen);setItem(list[pos<0?(delta>0?0:list.length-1):(pos+delta+list.length)%list.length],true);feedback();save();}
function confirm(){if(home){if(!active){active=true;setChannel(channel,false);feedback();save();return;}save();location.assign(links[channel].href);return;}const list=candidates();if(!list.length)return;if(!chosen||!list.includes(chosen)){setItem(list[0],true);feedback();save();return;}feedback();save();chosen.click();requestAnimationFrame(update);}
function save(){if(restoring)return;try{const shelves=Array.from(screen.querySelectorAll('.shelf,.ip-slides')).map(x=>x.scrollLeft);history.replaceState(Object.assign({},history.state||{},{wbReceiver:{channel,active,selected:key(chosen),scroll:screen.scrollTop,shelves}}),'');}catch(e){}}
function restore(){restoring=true;if(home){active=!!old.active;setChannel(Number.isInteger(old.channel)?old.channel:0,false);}else{const x=candidates().find(x=>key(x)===old.selected);if(x)setItem(x,false);}
 if(!location.hash){screen.scrollTop=old.scroll||0;Array.from(screen.querySelectorAll('.shelf,.ip-slides')).forEach((x,i)=>x.scrollLeft=old.shelves?.[i]||0);}restoring=false;update();}
function parent(){if(path.startsWith('/novel/')||path.startsWith('/fiction/')||path==='/taiwan/'||path==='/era/')return '/fiction/';if(/^\/literature\/(engineering|indigenous)\/v\d+\/$/.test(path))return path.replace(/v\d+\/$/,'');if(path.startsWith('/literature/')&&path!='/literature/')return '/';if(['/shelf/','/favorites/','/my-comments/'].includes(path))return '/member/';return '/';}
back.onclick=()=>{if(search&&!search.hidden){searchBtn.click();return;}save();try{const from=new URL(document.referrer);if(from.origin===location.origin&&from.pathname!==path&&!from.pathname.startsWith('/auth/')&&history.length>1){history.back();return;}}catch(e){}location.assign(parent());};
prev.onclick=()=>move(-1);next.onclick=()=>move(1);enter.onclick=confirm;
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||e.target.closest('dialog,[role=dialog]'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}});
if(search&&searchBtn){let close=document.createElement('button');close.type='button';close.className='receiver-search-close';close.textContent='關閉搜尋';close.onclick=()=>{if(!search.hidden)searchBtn.click();find.focus();};search.insertBefore(close,search.firstChild);find.onclick=()=>searchBtn.click();new MutationObserver(()=>{body.classList.toggle('receiver-search-open',!search.hidden);if(chosen&&!candidates().includes(chosen))setItem(null,false);update();}).observe(search,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});}
const input=search?.querySelector('input');input?.addEventListener('focus',()=>{if(matchMedia('(pointer:coarse)').matches)body.classList.add('receiver-keyboard');});input?.addEventListener('blur',()=>body.classList.remove('receiver-keyboard'));
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{body.classList.toggle('receiver-keyboard',document.activeElement===input&&visualViewport.height<innerHeight*.8);});
const topicbar=screen.querySelector('.receiver-topics');if(topicbar){topicbar.addEventListener('click',ev=>{const b=ev.target.closest('[data-topic]');if(!b)return;const topic=b.dataset.topic;let n=0;topicbar.querySelectorAll('[data-topic]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));screen.querySelectorAll('[data-topic-text]').forEach(x=>{x.hidden=!!topic&&!x.dataset.topicText.includes(topic);if(!x.hidden)n++;});const empty=screen.querySelector('[data-topic-empty]');if(empty)empty.hidden=n>0;update();});}
if(path==='/member/'){body.classList.add('receiver-member');const chat=document.querySelector('.chat-btn');if(chat){chat.textContent='通知';chat.setAttribute('aria-label','通知');}}
const expand=device.querySelector('[data-receiver-expand]');if(expand)expand.onclick=()=>{const opened=body.classList.toggle('receiver-expanded');expand.setAttribute('aria-pressed',String(opened));expand.setAttribute('aria-label',opened?'收回接收器':'展開全螢幕');};
if(home){art.addEventListener('touchstart',e=>{start=[e.touches[0].clientX,e.touches[0].clientY];swipe=false;},{passive:true});art.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){swipe=true;move(dx<0?1:-1);setTimeout(()=>swipe=false,350);}},{passive:true});art.addEventListener('click',e=>{if(swipe)e.preventDefault();else save();});
 const q=new URLSearchParams(location.search),c=q.get('c'),n=q.get('n');if((c||n)&&window.WBPublicJSON)window.WBPublicJSON.load('/assets/search.json').then(idx=>{const hit=(c&&idx.chars.find(x=>x.id===c))||(n&&idx.novels.find(x=>x.id===n));if(!hit)return;const u=new URL(hit.u,location.origin);if(u.origin===location.origin&&/^\/novel\/[a-z0-9_-]+\/$/.test(u.pathname))location.replace(u.href);}).catch(()=>{});
}
screen.addEventListener('click',e=>{const x=e.target.closest('a[href],button,summary');if(x&&candidates().includes(x)){setItem(x,false);save();}},true);
screen.addEventListener('scroll',save,{passive:true});screen.addEventListener('scroll',save,true);window.addEventListener('pagehide',save);window.addEventListener('pageshow',e=>{if(e.persisted){restoring=false;update();}});
let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>{if(chosen&&!candidates().includes(chosen))setItem(null,false);update();},30);}).observe(screen.querySelector('main.wrap'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled','open','aria-hidden']});
body.classList.add('receiver-ready');restore();requestAnimationFrame(()=>{if(old.selected||old.scroll)restore();});
try{if(!sessionStorage.getItem('wb:receiver-boot')){sessionStorage.setItem('wb:receiver-boot','1');const boot=device.querySelector('.receiver-boot');boot.hidden=false;setTimeout(()=>boot.hidden=true,1100);}}catch(e){}
})();
