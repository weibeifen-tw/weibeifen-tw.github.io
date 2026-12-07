/* V3.1 01a: shelf-only renderer; shared tabs and guards remain in app.js. */
window.WBRenderShelf = function () {
  var sub = document.querySelector('.shelf-list'); if (!sub) return;
  sub.textContent = '';
  var root=sub, mode=window.WBShelfMode==='research'?'research':'novel';
  root.appendChild(window.WBCollectionTabs('書櫃分類',mode,function(next){window.WBShelfMode=next;window.WBRenderShelf();var b=root.querySelector('.shelf-tabs button[aria-pressed="true"]');if(b)b.focus();}));
  sub=document.createElement('div');sub.className='shelf-novel-pane';sub.hidden=mode!=='novel';root.appendChild(sub);
  // 每次雲端同步重畫會使上一次索引回應失效，避免舊請求覆蓋新內容。
  var renderToken = (window.WBShelfRenderToken || 0) + 1;
  window.WBShelfRenderToken = renderToken;
  var novels = JSON.parse(document.getElementById('novels').textContent || '{}'), list = [];
  var chars = JSON.parse(document.getElementById('chars').textContent || '{}');
  var split = window.SPLIT || [], links = [], currentIndex = null;
  function rd(k) { try { var r = JSON.parse(window.WBReadingStore.read('last', k.slice(8)) || 'null'); return r && r.url ? r : null; } catch (e) { return null; } }
  function row(href, label, no, cls, novelId) {
    var a = document.createElement('a');
    a.textContent = label;
    if (cls) a.className = cls;
    a.setAttribute('aria-disabled', 'true');
    var sm = document.createElement('small');
    sm.textContent = '正在確認第 ' + no + ' 篇…';
    a.appendChild(sm);
    links.push({ a: a, small: sm, url: href, no: no, novel: novelId });
    return a;
  }
  Object.keys(novels).forEach(function (id) {
    if (split.indexOf(id) >= 0 || novels[id].split) {
      var rows = [];
      Object.keys(chars).forEach(function (cid) {
        if (chars[cid].novel !== id && (chars[cid].also || []).indexOf(id) < 0) return;
        var r = rd('wb:last:' + id + ':' + cid); if (r) rows.push([cid, r]);
      });
      if (!rows.length) {
        var old = rd('wb:last:' + id);
        if (old) {
          if (old.char) rows.push([old.char, old]);
          else { list.push({ id: id, r: old, t: old.t || 0 }); return; }
        }
      }
      if (rows.length) list.push({ id: id, rows: rows, t: Math.max.apply(null, rows.map(function (x) { return x[1].t || 0; })) });
    } else {
      var rec = rd('wb:last:' + id);
      if (rec) list.push({ id: id, r: rec, t: rec.t || 0 });
    }
  });
  list.sort(function (a, b) { return b.t - a.t; });
  var store = window.WBReadingStore, identity = store.identity();
  if (!list.length) {
    var p = document.createElement('p');
    p.textContent = identity.state === 'unknown' ? '正在確認會員身分，請稍後或重新整理。' :
      identity.state === 'member' && window.WBReadingSyncStatus !== 'ok' ? '正在確認雲端閱讀紀錄…' :
      '還沒有看過的小說。從首頁挑一部開始吧。';
    if (window.WBReadingSyncStatus === 'error' && identity.state === 'member') p.textContent = '雲端閱讀紀錄載入失敗，請重新整理。';
    sub.appendChild(p);
  }
  if (list.length && identity.state === 'member' && window.WBReadingSyncStatus === 'error') {
    var warning = document.createElement('p'); warning.textContent = '目前顯示裝置紀錄，雲端同步失敗。'; sub.appendChild(warning);
  }
  function add(x) {
    if (x.r) { sub.appendChild(row(x.r.url, novels[x.id].title, x.r.no, '', x.id)); return; }
    var h = document.createElement('a'); h.href = BASE + '/novel/' + x.id + '/';
    h.className = 'd-nv'; h.textContent = novels[x.id].title; sub.appendChild(h);
    x.rows.forEach(function (y) {
      sub.appendChild(row(y[1].url, (chars[y[0]] || {}).name || '', y[1].no, 'd-ch', x.id));
    });
  }
  if (!sub.closest('.member-page')) list.forEach(add);
  else {
    var n = 0, more = document.createElement('button'); more.type = 'button'; more.className = 'mb-btn mycm-more';
    function showMore(k) {
      list.slice(n, n + k).forEach(add); n = Math.min(list.length, n + k);
      var left = list.length - n; more.hidden = left <= 0;
      more.textContent = '再看 ' + Math.min(10, left) + ' 本（還有 ' + left + ' 本）';
      sub.appendChild(more);
      // 展開後新增的書櫃項目，同樣要套用已取得的索引。
      if (currentIndex && window.WBShelfRenderToken === renderToken) apply(currentIndex);
    }
    more.onclick = function () { showMore(10); };
    showMore(5);
  }
  var status = document.createElement('p');
  status.className = 'nv-link-note';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  var retry = document.createElement('button');
  retry.type = 'button'; retry.className = 'nv-link-retry';
  retry.textContent = '重新確認'; retry.hidden = true;
  sub.appendChild(status); sub.appendChild(retry);
  var researchPane=document.createElement('div');researchPane.className='shelf-research-pane';researchPane.hidden=mode!=='research';root.appendChild(researchPane);
  var researchRecords=window.WBResearch?window.WBResearch.listVolumeRecords(store):{}, researchCount=0;
  Object.keys(researchRecords).filter(function(k){return /^(indigenous-v0[1-7]|engineering-v0[1-8])$/.test(k);}).sort(function(a,b){return (+researchRecords[b].t||0)-(+researchRecords[a].t||0);}).forEach(function(k){
    var rec=researchRecords[k], rr=window.WBResearch&&window.WBResearch.resolveRecord(k,rec);
    var engineering=/^engineering-/.test(k), valid=rr&&rr.id===k&&rr.kind==='article', v=window.WBResearch&&window.WBResearch.resolve('/literature/'+(engineering?'engineering':'indigenous')+'/v0'+k.slice(-1)+'/');
    var item=document.createElement('div');item.className='research-shelf-item';
    var a=document.createElement('a');if(valid)a.href=rr.path;else a.setAttribute('aria-disabled','true');
    var label=document.createElement('span');label.textContent=v?v.title:'研究卷冊';
    var vol=document.createElement('small');vol.className='research-shelf-volume';vol.textContent='第'+'一二三四五六七八'.charAt(Number(k.slice(-1))-1)+(engineering?'冊・最近閱讀（本機）':'卷');label.appendChild(vol);a.appendChild(label);
    var small=document.createElement('small');small.textContent=valid?(engineering?'第 '+rr.rank+' 篇・'+rr.title:'讀到第 '+rr.no+' 篇'):'（原文章無法確認，紀錄保留）';a.appendChild(small);item.appendChild(a);researchPane.appendChild(item);researchCount++;
  });
  if(!researchCount){var empty=document.createElement('p');empty.textContent=identity.state==='unknown'?'正在確認會員身分…':'尚無研究文章閱讀紀錄。';researchPane.appendChild(empty);}

  function apply(data) {
    if (window.WBShelfRenderToken !== renderToken) return;
    links.forEach(function (x) {
      var result = window.WBChapterGuard.resolve(data, x.url);
      x.a.removeAttribute('href');
      x.a.setAttribute('aria-disabled', 'true');
      if (result.status === 'published' && result.chapter.novel === x.novel) {
        x.a.href = result.url;
        x.a.removeAttribute('aria-disabled');
        x.small.textContent = '讀到第 ' + result.chapter.chapter + ' 篇';
      } else if (result.status === 'withdrawn') {
        x.small.textContent = '（此章節已撤回，紀錄保留）';
      } else {
        x.small.textContent = '（原章節無法使用，紀錄保留）';
      }
    });
    status.textContent = ''; retry.hidden = true;
  }
  var shelfRequestNo = 0;
  function check(force) {
    var seq = ++shelfRequestNo;
    links.forEach(function (x) {
      x.a.removeAttribute('href');
      x.a.setAttribute('aria-disabled', 'true');
      x.small.textContent = '正在確認第 ' + x.no + ' 篇…';
    });
    status.textContent = '正在確認閱讀位置…';
    retry.hidden = true;
    window.WBChapterGuard.load(!!force).then(function (data) {
      if (window.WBShelfRenderToken !== renderToken || seq !== shelfRequestNo) return;
      currentIndex = data;
      apply(data);
    }).catch(function () {
      if (window.WBShelfRenderToken !== renderToken || seq !== shelfRequestNo) return;
      links.forEach(function (x) { x.small.textContent = '（暫時無法確認，紀錄保留）'; });
      status.textContent = '暫時無法確認書櫃閱讀位置。';
      retry.hidden = false;
    });
  }
  retry.onclick = function () { check(true); };
  if (links.length) check(false);
};
window.WBRenderShelf();
window.WBReadingStore.onChange(function () { window.WBRenderShelf(); });

