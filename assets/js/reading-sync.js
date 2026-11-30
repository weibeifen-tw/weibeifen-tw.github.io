/* Reading synchronization: existing scoped identity, conflict and failure rules. */
(function(){
  'use strict';
  var READING_SYNC_ENABLED = true;
  var KEY_RE = /^[a-z0-9_-]{1,40}(:[a-z0-9_-]{1,40})?$/;
  window.WBCreateReadingSync=function(Store){
  function cut(v, n) { return v == null || v === '' ? null : String(v).slice(0, n); }
  function localRecords() {
    var out = {}, scoped = Store.listLast();
    Object.keys(scoped).forEach(function (id) {
      var r = scoped[id];
      if (KEY_RE.test(id) && r && typeof r.url === 'string' &&
          r.url.charAt(0) === '/' && r.url.charAt(1) !== '/') {
        var projected = window.wbRemap ? window.wbRemap(id, r) : [id, r];
        out[id] = projected[0] === id ? projected[1] : r;
      }
    });
    return out;
  }

  function num(v) { var n = parseFloat(v); return isNaN(n) ? -1 : n; }
  // a 是否比 b 讀得更後面（b 不存在就算是）
  function further(a, b) {
    if (!b) return true;
    var x = num(a.no), y = num(b.no);
    if (x !== y) return x > y;
    return (+a.t || 0) > (+b.t || 0);
  }

  async function sync(A) {
    if (!READING_SYNC_ENABLED) return { ok: false, reason: 'paused' };
    var identity = Store.identity();
    if (identity.state !== 'member' || !identity.uid) return { ok: false, reason: 'unverified' };
    var uid = identity.uid, version = identity.version, c = A.getClient();
    function current() {
      var n = Store.identity();
      return READING_SYNC_ENABLED && n.state === 'member' && n.uid === uid && n.version === version;
    }
    if (!current()) return { ok: false, reason: 'changed' };
    var res = await c.from('reading_progress').select('k,url,no,title,chr,t').eq('user_id', uid);
    if (!current()) return { ok: false, reason: 'changed' };
    if (res.error) return { ok: false, reason: 'read-failed', error: res.error };
    var cloud = {};
    (res.data || []).forEach(function (r) {
      if (KEY_RE.test(r.k)) cloud[r.k] = { url: r.url, no: r.no, title: r.title, char: r.chr, t: +r.t || 0 };
    });
    // Project legacy cloud records without changing stored rows; never overwrite a colliding destination.
    if (window.wbRemap) Object.keys(cloud).forEach(function (k) {
      var n = window.wbRemap(k, cloud[k]);
      if (n[1] === cloud[k]) return;
      if (n[0] === k) cloud[k] = n[1];
      else if (!cloud[n[0]]) { cloud[n[0]] = n[1]; delete cloud[k]; }
      // When destination already exists, both originals stay intact for later review.
    });
    var local = localRecords(), up = [], changed = false, localWriteFailed = false;
    Object.keys(cloud).forEach(function (k) {
      if (!current()) return;
      if (further(cloud[k], local[k])) {
        if (Store.write('last', k, JSON.stringify(cloud[k]))) changed = true;
        else localWriteFailed = true;
      }
    });
    if (!current()) return { ok: false, reason: 'changed' };
    if (localWriteFailed) return { ok: false, reason: 'local-write-failed' };
    // A failed browser write must not mark the overall sync as successful.
    var refreshed = localRecords();
    Object.keys(refreshed).forEach(function (k) {
      var r = refreshed[k];
      if (!further(r, cloud[k])) return;
      up.push({
        user_id: uid, k: k, url: r.url.slice(0, 300),
        no: cut(r.no, 10), title: cut(r.title, 100), chr: cut(r.char, 40),
        t: Math.round(+r.t || 0)
      });
    });
    if (up.length) {
      // Validate the live user again before sending the write.
      var verified = await A.getVerifiedUser();
      if (!current() || !verified.user || verified.user.id !== uid)
        return { ok: false, reason: 'changed-or-unverified' };
      var upResult = await c.from('reading_progress').upsert(up, { onConflict: 'user_id,k' });
      if (!current()) return { ok: false, reason: 'changed' };
      if (upResult.error) return { ok: false, reason: 'write-failed', error: upResult.error };
    }
    if (!current()) return { ok: false, reason: 'changed' };
    var successKey = Store.syncKey();
    if (successKey) try { sessionStorage.setItem(successKey, String(Date.now())); } catch (e) {}
    if (changed && window.WBRenderShelf) window.WBRenderShelf();
    return { ok: true };
  }


    return sync;
  };
})();
