/* P01: native links, scoped receiver controls; use the existing public search. */
(function () {
  'use strict';
  var art = document.getElementById('receiver-current');
  if (!art) return;
  var rows = JSON.parse(document.getElementById('receiver-channels').textContent);
  var links = Array.from(document.querySelectorAll('[data-receiver-channel]'));
  if (rows.length !== links.length || !rows.length) return;
  var enter = document.getElementById('receiver-enter'), current = 0, start = null, swipe = false;
  function select(i, animate) {
    current = (i + rows.length) % rows.length;
    var d = rows[current];
    ['base','light','accent','dark'].forEach(function(k,n){art.style.setProperty('--receiver-'+k,d[n+3]);});
    art.classList.toggle('receiver-science', d[0] === '自然科學');
    document.getElementById('receiver-title').textContent=d[0];
    document.getElementById('receiver-english').textContent=d[1];
    document.getElementById('receiver-description').textContent=d[2];
    art.href=links[current].href; enter.href=links[current].href;
    art.setAttribute('aria-label','進入'+d[0]);enter.setAttribute('aria-label','確認進入'+d[0]);
    if(animate){art.classList.remove('receiver-transition');void art.offsetWidth;art.classList.add('receiver-transition');try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}}
  }
  document.querySelector('[data-receiver-prev]').onclick=function(){select(current-1,true);};
  document.querySelector('[data-receiver-next]').onclick=function(){select(current+1,true);};
  var searchButton=document.querySelector('.search-btn'), searchBox=document.querySelector('.sbox');
  if(searchButton&&searchBox){var close=document.createElement('button');close.type='button';close.className='receiver-search-close';close.textContent='關閉搜尋';close.onclick=function(){if(!searchBox.hidden)searchButton.click();document.querySelector('[data-receiver-search]').focus();};searchBox.insertBefore(close,searchBox.firstChild);}
  document.querySelector('[data-receiver-search]').onclick=function(){if(searchButton)searchButton.click();};
  art.addEventListener('touchstart',function(e){start=[e.touches[0].clientX,e.touches[0].clientY];swipe=false;},{passive:true});
  art.addEventListener('touchend',function(e){if(!start)return;var dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){swipe=true;select(current+(dx<0?1:-1),true);setTimeout(function(){swipe=false;},350);}},{passive:true});
  art.addEventListener('click',function(e){if(swipe)e.preventDefault();});
  document.querySelector('.wb-receiver').addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1),true);}});
  select(0,false);document.body.classList.add('receiver-ready');
  window.addEventListener('pageshow',function(e){if(e.persisted)select(0,false);});
  // Old root query links: use the already public, validated search index, never private data.
  var q=new URLSearchParams(location.search),c=q.get('c'),n=q.get('n');
  if((c||n)&&window.WBPublicJSON)window.WBPublicJSON.load('/assets/search.json').then(function(idx){
    var hit=(c&&idx.chars.find(function(x){return x.id===c;}))||(n&&idx.novels.find(function(x){return x.id===n;}));
    if(!hit)return;var u=new URL(hit.u,location.origin);if(u.origin===location.origin&&/^\/(?:novel)\/[a-z0-9_-]+\/$/.test(u.pathname))location.replace(u.href);
  }).catch(function(){});
})();
