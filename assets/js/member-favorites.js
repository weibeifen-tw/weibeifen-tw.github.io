/* Member-only favorites list. Shared authentication and URL guards stay in cloud.js. */
(function(){
  'use strict';
  window.WBCreateFavoriteList=function(deps){
    var favList=deps.favList,favBox=deps.favBox,Store=deps.Store,el=deps.el,errText=deps.errText,novels=deps.novels,BASE=deps.BASE,validNovelPath=deps.validNovelPath,guardedChapter=deps.guardedChapter,researchRow=deps.researchRow,setFav=deps.setFav;
  var favRenderSequence = 0;
  async function renderFavs(A) {
    if (!favList) return;
    var seq = ++favRenderSequence;
    var identity = Store.identity();
    if (identity.state !== 'member') return;
    var res = await A.getClient().from('favorites').select('novel,path,title,no,created_at').eq('user_id', identity.uid).order('created_at', { ascending: false });
    if (seq !== favRenderSequence || Store.identity().version !== identity.version) return;
    favList.textContent = '';
    favBox.hidden = false;
    if (res.error) { favList.appendChild(el('p', 'mb-form-msg err', errText('讀取收藏失敗，請重新整理。', res.error))); return; }
    var rows = res.data || [];
    

    var attempt = 0;
    function paint(index, failed) {
      if (seq !== favRenderSequence || Store.identity().version !== identity.version || Store.identity().uid !== identity.uid) return;
      favList.textContent = '';
      var mode=window.WBFavMode==='research'?'research':'novel';
      favList.appendChild(window.WBCollectionTabs('收藏分類',mode,function(next){window.WBFavMode=next;paint(index,failed);var b=favList.querySelector('.shelf-tabs button[aria-pressed="true"]');if(b)b.focus();}));
      var pane=el('div','fav-collection-pane');favList.appendChild(pane);
      function item(r, label, result, isWhole) {
        var it = el('div', 'fav-item'), a, note = '';
        var path = isWhole && Object.prototype.hasOwnProperty.call(novels, r.novel) ? validNovelPath(BASE + '/novel/' + r.novel + '/') : null;
        if (!isWhole && result && result.status === 'published') path = result.url;
        var rr = researchRow(r.path); if(rr && rr.id===r.novel) path=rr.path;
        if (path) {
          a = el('a', null, label);
          a.href = path;
        } else {
          a = el('span', null, label);
          note = isWhole ? '（作品目前無法確認）' :
            failed ? '（暫時無法確認章節狀態，收藏仍保留）' :
            result && result.status === 'withdrawn' ? '（章節已撤回，收藏仍保留）' :
            '（原章節無法使用，收藏仍保留）';
        }
        it.appendChild(a);
        if (note) it.appendChild(el('small', null, note));
        var del = el('button', 'fav-del', '移除'); del.type = 'button';
        del.onclick = async function () {
          del.disabled = true;
          var err = await setFav(A, false, { novel: r.novel, path: r.path });
          if (err) { del.disabled = false; window.alert(err); return; }
          renderFavs(A);
        };
        it.appendChild(del);
        return it;
      }
      var researchMarks=rows.filter(function(r){return /^(?:indigenous-v0[1-7]|engineering-v0[1-8]|r-[a-f0-9]{38})$/.test(r.novel);});
      if(mode==='research'){
        var volumes=researchMarks.filter(function(r){var rr=researchRow(r.path);return rr&&rr.id===r.novel&&rr.kind==='volume';});
        var articles=researchMarks.filter(function(r){return volumes.indexOf(r)<0;});
        pane.appendChild(el('h3','fav-h','卷冊收藏'));
        if(!volumes.length)pane.appendChild(el('p',null,'尚無卷冊收藏。'));
        volumes.forEach(function(r){var rr=researchRow(r.path);pane.appendChild(item(r,rr.title,null,false));});
        pane.appendChild(el('h3','fav-h','文章收藏'));
        if(!articles.length)pane.appendChild(el('p',null,'尚無文章收藏。'));
        var rg=Object.create(null);articles.forEach(function(r){(rg[r.novel]||(rg[r.novel]=[])).push(r);});
        Object.keys(rg).forEach(function(id){var v=/^engineering-v0[1-8]$/.test(id)?researchRow('/literature/engineering/v0'+id.slice(-1)+'/'):/^indigenous-v0[1-7]$/.test(id)?researchRow('/literature/indigenous/v0'+id.slice(-1)+'/'):null,d=el('details','fav-group'),sm=el('summary',null,v?v.title:((researchRow(rg[id][0].path)||{}).title||rg[id][0].title||id));sm.appendChild(el('small',null,rg[id].length+' 篇'));d.appendChild(sm);rg[id].sort(function(a,b){var x=researchRow(a.path),y=researchRow(b.path);return (x&&x.rank||0)-(y&&y.rank||0);});rg[id].forEach(function(r){var rr=researchRow(r.path);d.appendChild(item(r,rr&&rr.id===id?(rr.no?'第 '+rr.no+' 篇・':'')+rr.title:(r.title||'原文章'),null,false));});pane.appendChild(d);});
        return;
      }
      var whole = rows.filter(function (r) { return r.path === '' && !/^(?:indigenous-v0[1-7]|engineering-v0[1-8]|r-[a-f0-9]{38})$/.test(r.novel); });
      if (whole.length) {
        pane.appendChild(el('h3', 'fav-h', '作品收藏'));
        whole.forEach(function (r) {
          var title = novels[r.novel] ? novels[r.novel].title : r.novel;
          pane.appendChild(item(r, '《' + title + '》', null, true));
        });
      }
      if(!whole.length){pane.appendChild(el('h3','fav-h','作品收藏'));pane.appendChild(el('p',null,'尚無作品收藏。'));}
      var marks = rows.filter(function (r) { return r.path !== '' && !/^(?:indigenous-v0[1-7]|engineering-v0[1-8]|r-[a-f0-9]{38})$/.test(r.novel); }), groups = Object.create(null), order = [];
      marks.forEach(function (r) {
        var result = guardedChapter(index, r.path);
        // 舊作品 ID 保留在資料庫；公開章節可依索引顯示目前正確的歸屬。
        var nid = result.status === 'published' && novels[result.chapter.novel] ? result.chapter.novel : r.novel;
        if (!Object.prototype.hasOwnProperty.call(groups, nid)) { groups[nid] = []; order.push(nid); }
        groups[nid].push({ row: r, result: result });
      });
      if (order.length) {
        pane.appendChild(el('h3', 'fav-h', '篇章收藏'));
        order.forEach(function (nid) {
          var d = el('details', 'fav-group');
          var title = novels[nid] ? novels[nid].title : nid;
          var sm = el('summary', null, '《' + title + '》');
          sm.appendChild(el('small', null, groups[nid].length + ' 篇'));
          d.appendChild(sm);
          groups[nid].sort(function (x, y) { return (parseFloat(x.row.no) || 0) - (parseFloat(y.row.no) || 0); });
          groups[nid].forEach(function (entry) {
            var r = entry.row, st = entry.result;
            var no = st.status === 'published' ? st.chapter.chapter : r.no;
            d.appendChild(item(r, (no ? '第 ' + no + ' 篇・' : '') + (r.title || ''), st, false));
          });
          pane.appendChild(d);
        });
      }
      if(!order.length){pane.appendChild(el('h3','fav-h','篇章收藏'));pane.appendChild(el('p',null,'尚無篇章收藏。'));}
      if (failed && marks.length) {
        var info = el('p', 'mb-form-msg', '暫時無法確認章節書籤，請重新確認。');
        var retry = el('button', 'mb-btn', '重新確認'); retry.type = 'button';
        retry.onclick = function () { check(true); };
        pane.appendChild(info); pane.appendChild(retry);
      }
    }
    function check(force) {
      var turn = ++attempt;
      // 全部只有整本小說收藏時，不需要讀取章節索引。
      if (!rows.some(function (r) { return r.path !== ''; })) { paint(null, false); return; }
      favList.textContent = '';
      favList.appendChild(el('p', 'mb-form-msg', '正在確認收藏連結…'));
      var guard = window.WBChapterGuard;
      if (!guard) { paint(null, true); return; }
      guard.load(!!force).then(function (index) {
        if (seq !== favRenderSequence || turn !== attempt) return;
        paint(index, false);
      }).catch(function () {
        if (seq !== favRenderSequence || turn !== attempt) return;
        paint(null, true);
      });
    }
    check(false);
  }


    return {render:renderFavs,invalidate:function(){++favRenderSequence;}};
  };
})();
