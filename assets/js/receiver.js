/* P08 acceptance revision: home tuning, native content browsing, dedicated search mode. */
(function(){
'use strict';
const device=document.querySelector('.wb-receiver');if(!device)return;
const body=document.body,screen=document.getElementById('receiver-screen'),art=document.getElementById('receiver-current'),home=!!art,path=location.pathname;
const prev=device.querySelector('[data-receiver-prev]'),next=device.querySelector('[data-receiver-next]'),enter=device.querySelector('#receiver-enter'),action=enter.querySelector('[data-receiver-action]'),back=device.querySelector('[data-receiver-back]'),speaker=device.querySelector('.receiver-speaker'),find=device.querySelector('[data-receiver-search]'),search=document.querySelector('.sbox'),searchBtn=document.querySelector('.search-btn');
const rows=home?JSON.parse(document.getElementById('receiver-channels').textContent):[],links=home?Array.from(document.querySelectorAll('[data-receiver-channel]')):[];
const privatePage=/^\/(member|shelf|favorites|my-comments)\//.test(path);
const channels=['fiction','philosophy','society','engineering','science','literary','indigenous'];
let channel=0,active=false,start=null,restoring=true,searchState=null;
const searching=()=>!!(search&&!search.hidden);
const shelves=()=>Array.from(screen.querySelectorAll('.shelf,.ip-slides'));
body.classList.add(home?'receiver-mode-reception':privatePage?'receiver-mode-function':'receiver-mode-explore');
const read=()=>{try{return history.state&&history.state.wbReceiver||{}}catch(e){return{}}};
const old=read();
function feedback(){speaker.classList.add('is-feedback');setTimeout(()=>speaker.classList.remove('is-feedback'),130);try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function setChannel(i,animate){channel=(i+rows.length)%rows.length;const row=rows[channel];['base','light','accent','dark'].forEach((k,n)=>art.style.setProperty('--receiver-'+k,row[n+3]));art.dataset.channel=channels[channel];document.getElementById('receiver-title').textContent=row[0];document.getElementById('receiver-english').textContent=row[1];document.getElementById('receiver-description').textContent=row[2];art.dataset.receiverDestination=links[channel].href;art.removeAttribute('href');art.setAttribute('aria-label','目前頻道：'+row[0]);if(animate){art.classList.remove('receiver-transition');void art.offsetWidth;art.classList.add('receiver-transition');feedback();}if(active)art.classList.add('receiver-selected');update();}
function update(){const enabled=home&&!searching();prev.disabled=next.disabled=enter.disabled=!enabled;const t=active?'進入':'選擇';action.textContent=t;enter.setAttribute('aria-label',t);prev.setAttribute('aria-label','上一個頻道');next.setAttribute('aria-label','下一個頻道');}
function move(delta){if(!home||searching())return;active=true;setChannel(channel+delta,true);save();}
function confirm(){if(!home||searching())return;if(!active){active=true;setChannel(channel,false);feedback();save();return;}save();location.assign(links[channel].href);}
function save(){if(restoring||searchState||searching())return;try{history.replaceState(Object.assign({},history.state||{},{wbReceiver:{channel,active,scroll:screen.scrollTop,shelves:shelves().map(x=>x.scrollLeft),sort:screen.querySelector('.ex-tabs [aria-selected=true]')?.dataset.sort,topic:screen.querySelector('.receiver-topics [aria-pressed=true]')?.dataset.topic}}),'');}catch(e){}}
function restore(){restoring=true;if(home){active=!!old.active;setChannel(Number.isInteger(old.channel)?old.channel:0,false);}
 if(old.sort==='hot')screen.querySelector('[data-sort=hot]')?.click();if(old.topic)Array.from(screen.querySelectorAll('[data-topic]')).find(x=>x.dataset.topic===old.topic)?.click();if(!location.hash){screen.scrollTop=old.scroll||0;shelves().forEach((x,i)=>x.scrollLeft=old.shelves?.[i]||0);}restoring=false;update();}
function parent(){if(path.startsWith('/novel/')||path.startsWith('/fiction/')||path==='/taiwan/'||path==='/era/')return '/fiction/';if(/^\/literature\/(engineering|indigenous)\/v\d+\/$/.test(path))return path.replace(/v\d+\/$/,'');if(path.startsWith('/literature/')&&path!='/literature/')return '/';if(['/shelf/','/favorites/','/my-comments/'].includes(path))return '/member/';return '/';}
back.onclick=()=>{if(search&&!search.hidden){searchBtn.click();return;}save();try{const from=new URL(document.referrer);if(from.origin===location.origin&&from.pathname!==path&&!from.pathname.startsWith('/auth/')&&history.length>1){history.back();return;}}catch(e){}location.assign(parent());};
prev.onclick=()=>move(-1);next.onclick=()=>move(1);enter.onclick=confirm;
document.addEventListener('keydown',e=>{if(!home||searching()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||e.target.closest('dialog,[role=dialog]'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}});
function resizeSearch(){if(!searchState)return;const viewport=window.visualViewport;body.style.setProperty('--receiver-search-vh',Math.round(viewport?viewport.height:innerHeight)+'px');}
function prepareSearch(){if(searchState)return;save();const r=device.getBoundingClientRect();searchState={scroll:screen.scrollTop,shelves:shelves().map(x=>x.scrollLeft),backDisabled:back.disabled};body.style.setProperty('--receiver-search-width',Math.round(r.width)+'px');body.style.setProperty('--receiver-search-height',Math.round(r.height)+'px');resizeSearch();body.classList.add('receiver-search-open');back.disabled=false;screen.scrollTop=0;update();}
function finishSearch(){if(!searchState)return;const state=searchState;body.classList.remove('receiver-search-open');['width','height','vh'].forEach(k=>body.style.removeProperty('--receiver-search-'+k));back.disabled=state.backDisabled;screen.scrollTop=state.scroll;shelves().forEach((x,i)=>x.scrollLeft=state.shelves[i]||0);searchState=null;update();find.focus({preventScroll:true});save();}
if(search&&searchBtn){const close=document.createElement('button');close.type='button';close.className='receiver-search-close';close.textContent='關閉搜尋';close.onclick=()=>{if(searching())searchBtn.click();};search.insertBefore(close,search.firstChild);
 find.onclick=()=>{if(!searching())prepareSearch();searchBtn.click();};
 new MutationObserver(()=>{if(searching()){prepareSearch();resizeSearch();update();}else finishSearch();}).observe(search,{attributes:true,attributeFilter:['hidden']});
 if(home){device.querySelector('.receiver-labels span').textContent='頻道';document.getElementById('receiver-title').setAttribute('aria-live','polite');}
}
window.addEventListener('resize',resizeSearch);window.visualViewport?.addEventListener('resize',resizeSearch);
const topicbar=screen.querySelector('.receiver-topics');if(topicbar){topicbar.addEventListener('click',ev=>{const b=ev.target.closest('[data-topic]');if(!b)return;const topic=b.dataset.topic;let n=0;topicbar.querySelectorAll('[data-topic]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));screen.querySelectorAll('[data-topic-text]').forEach(x=>{x.hidden=!!topic&&!x.dataset.topicText.includes(topic);if(!x.hidden)n++;});const empty=screen.querySelector('[data-topic-empty]');if(empty)empty.hidden=n>0;update();});}
if(path==='/member/'){body.classList.add('receiver-member');const chat=document.querySelector('.chat-btn');if(chat){chat.textContent='通知';chat.setAttribute('aria-label','通知');screen.querySelector('.receiver-member-links')?.appendChild(chat);}}
const expand=device.querySelector('[data-receiver-expand]');if(expand)expand.onclick=()=>{const opened=body.classList.toggle('receiver-expanded');expand.setAttribute('aria-pressed',String(opened));expand.setAttribute('aria-label',opened?'收回接收器':'展開全螢幕');};
if(home){art.addEventListener('touchstart',e=>{start=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});art.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){move(dx<0?1:-1);}},{passive:true});art.addEventListener('click',e=>{e.preventDefault();});
 const q=new URLSearchParams(location.search),c=q.get('c'),n=q.get('n');if((c||n)&&window.WBPublicJSON)window.WBPublicJSON.load('/assets/search.json').then(idx=>{const hit=(c&&idx.chars.find(x=>x.id===c))||(n&&idx.novels.find(x=>x.id===n));if(!hit)return;const u=new URL(hit.u,location.origin);if(u.origin===location.origin&&/^\/novel\/[a-z0-9_-]+\/$/.test(u.pathname))location.replace(u.href);}).catch(()=>{});
}
screen.addEventListener('click',e=>{const x=e.target.closest('a[href],button,summary');if(x&&!searching())save();
 if(!x||!x.matches('a[href]')||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||x.target||x.hasAttribute('download')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const to=new URL(x.href,location.href);
 const reader=to.origin===location.origin&&(/^\/t\/[a-z0-9_-]+\/$/i.test(to.pathname)||(/^\/literature\/[a-z0-9_-]+(?:\/v[0-9.]+)?\/$/i.test(to.pathname)&&!/^\/literature\/(philosophy|society|engineering|science|literary|indigenous)\/$/.test(to.pathname)));
 if(reader&&to.pathname!==path){e.preventDefault();save();body.classList.add('receiver-opening-reader');setTimeout(()=>location.assign(to.href),240);}
},true);
screen.addEventListener('scroll',save,{passive:true});screen.addEventListener('scroll',save,true);window.addEventListener('pagehide',save);window.addEventListener('pageshow',e=>{if(e.persisted){body.classList.remove('receiver-opening-reader');restoring=false;update();}});

body.classList.add('receiver-ready');restore();requestAnimationFrame(()=>{if(old.scroll||old.shelves?.length)restore();});
try{if(!sessionStorage.getItem('wb:receiver-boot')){sessionStorage.setItem('wb:receiver-boot','1');const boot=device.querySelector('.receiver-boot');boot.hidden=false;setTimeout(()=>boot.hidden=true,1100);}}catch(e){}
})();
