/* V3.1 01b: novel introduction controls only. */
(function () {
  var feed = document.querySelector('.feed');
  if (!feed) return;
  var q = new URLSearchParams(location.search);
  var n = q.get('n') || window.NOVEL || '', c = q.get('c') || '';
  var chars = JSON.parse(document.getElementById('chars').textContent || '{}');
  var who = chars[c];
  var novels = JSON.parse(document.getElementById('novels').textContent || '{}');
  // 角色頁已併入作品頁：舊的 ?c= 和 ?n= 網址轉到作品頁
  if (!window.NOVEL) {
    if (who) { location.replace(BASE + '/novel/' + who.novel + '/?c=' + c); return; }
    if (n && novels[n] && !q.get('liked') && !q.get('reposted')) { location.replace(BASE + '/novel/' + n + '/'); return; }
  }
  var nv = window.NOVEL ? novels[window.NOVEL] : null;
  if (nv) who = null;
  var shown = 0;
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  if (nv) {
    // 作品頁：角色分頁（全部／各角色）＋篇章目錄，繼續閱讀按鈕
    var list = Array.prototype.slice.call(document.querySelectorAll('.nv-list .chapter'));
    shown = list.length;
    var tabs = Array.prototype.slice.call(document.querySelectorAll('#roles .tabs [data-tab]'));
    var roles = Array.prototype.slice.call(document.querySelectorAll('#roles .role'));
    function pick(t) {
      if (!tabs.length) return;
      if (t !== 'all' && !roles.some(function (r) { return r.dataset.char === t; })) t = 'all';
      tabs.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === t); });
      roles.forEach(function (r) { r.classList.toggle('full', r.dataset.char === t); r.hidden = t !== 'all' && r.dataset.char !== t; });
      list.forEach(function (ch) { ch.hidden = t !== 'all' && ch.dataset.char !== t; });
      try { history.replaceState(null, '', t === 'all' ? location.pathname : location.pathname + '?c=' + t); } catch (e) {}
    }
    tabs.forEach(function (b) { b.onclick = function () { pick(b.dataset.tab); }; });
    // 從限動點進來：只介紹角色
    // V1.0 R03：作品頁下方不再顯示角色區；?roles=1（圖片左下角小人）和 ?c=角色（舊連結、正文角色名）都進「認識角色」
    if (q.get('roles') || c) {
      document.body.classList.add('roles-only'); roles.forEach(function (r) { r.classList.add('full'); });
      var tr = c && roles.filter(function (r) { return r.dataset.char === c; })[0];
      if (tr) setTimeout(function () { tr.scrollIntoView(); }, 50); else window.scrollTo(0, 0);
      return;
    }
    pick('all');
    function rd(k) { try { var r = JSON.parse(window.WBReadingStore.read('last', k.slice(8)) || 'null'); return r && r.url ? r : null; } catch (e) { return null; } }
    var btns = document.querySelector('.nv-btns'), lr = rd('wb:last:' + window.NOVEL);
    var b0 = mk('a', 'nv-btn'), target = lr ? lr.url : (list[0] && list[0].href);
    if (btns && target) {
      var note = mk('span', 'nv-link-note');
      note.setAttribute('role', 'status');
      note.setAttribute('aria-live', 'polite');
      var retry = mk('button', 'nv-link-retry', '重新確認');
      retry.type = 'button';
      retry.hidden = true;
      btns.appendChild(b0);
      btns.appendChild(note);
      btns.appendChild(retry);
      var requestNo = 0;
      function checkContinue(force) {
        lr = rd('wb:last:' + window.NOVEL);
        target = lr ? lr.url : (list[0] && list[0].href);
        if (!target) return;
        var seq = ++requestNo;
        b0.removeAttribute('href');
        b0.setAttribute('aria-disabled', 'true');
        b0.textContent = '正在確認閱讀位置…';
        note.textContent = '';
        retry.hidden = true;
        window.WBChapterGuard.load(!!force).then(function (data) {
          if (seq !== requestNo) return;
          var result = window.WBChapterGuard.resolve(data, target);
          if (result.status === 'published' && result.chapter.novel === window.NOVEL) {
            b0.textContent = lr ? '繼續讀第 ' + result.chapter.chapter + ' 篇' : '從第一篇開始讀';
            b0.href = result.url;
            b0.removeAttribute('aria-disabled');
            return;
          }
          b0.textContent = result.status === 'withdrawn' ? '上次閱讀章節已撤回' : '上次閱讀位置已失效';
          if (result.status === 'withdrawn') {
            note.textContent = '上次閱讀的章節目前無法閱讀，閱讀紀錄會保留。請從下方目錄選擇其他章節。';
          } else {
            note.textContent = '找不到上次閱讀的章節，請從下方目錄選擇其他章節。';
          }
        }).catch(function () {
          if (seq !== requestNo) return;
          b0.textContent = '暫時無法確認閱讀位置';
          note.textContent = '章節狀態暫時無法確認，閱讀紀錄已保留。';
          retry.hidden = false;
        });
      }
      retry.onclick = function () { checkContinue(true); };
      checkContinue(false);
      window.WBReadingStore.onChange(function () { checkContinue(false); });
    }
  }
  document.querySelector('.empty').hidden = shown > 0;
})();

