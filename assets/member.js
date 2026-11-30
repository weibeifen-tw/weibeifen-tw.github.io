/*
 * 未備份｜會員入口與會員頁
 *
 * 1. 全站（首頁限動列、左側選單）：只讀瀏覽器裡的登入資料，把「我的帳號」換成頭像。
 *    這部分不載入 Supabase SDK、不連網，只做顯示；真正的驗證在 /member/ 進行。
 * 2. /member/：顯示訪客或會員畫面、Google 登入、登出（含所有裝置）、
 *    個人資料編輯（profiles，RLS）、管理員兩步驟驗證。
 *    需要頁面先載入 _includes/auth-config.html（Supabase SDK + auth.js）。
 *
 * 不讀寫任何 wb: / wb- 開頭的資料（書櫃、閱讀紀錄），書櫃列表由 app.js 原本的程式負責。
 * 所有使用者資料一律用 textContent 寫入，不使用 innerHTML。
 */
(function () {
  'use strict';

  var SESSION_KEY = 'sb-tqicconarhpddejxdvmf-auth-token';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function profileFromUser(user) {
    if (!user) return null;
    var m = user.user_metadata || {};
    return {
      id: user.id || '',
      email: user.email || '',
      name: m.full_name || m.name || (user.email ? user.email.split('@')[0] : '讀者'),
      avatar: '', // 不顯示 Google 大頭貼（隱私）；會員頁改用 profiles.avatar_url
      provider: (user.app_metadata && user.app_metadata.provider) || ''
    };
  }

  // 只讀本機登入資料（不驗證、不連網），用來立刻顯示頭像
  function localProfile() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      var user = s && (s.user || (s.currentSession && s.currentSession.user));
      if (!user || !s.refresh_token && !(s.currentSession && s.currentSession.refresh_token)) return null;
      return profileFromUser(user);
    } catch (e) { return null; }
  }

  // 只允許 https 的頭像網址
  function safeImg(url) { return /^https:\/\//.test(url || '') ? url : ''; }

  // 把一個 .avatar 容器畫成會員頭像或預設頭像
  function paintAvatar(box, p) {
    if (!box) return;
    var tpl = document.getElementById('member-default-avatar');
    box.textContent = '';
    var src = p && safeImg(p.avatar);
    if (src) {
      var img = el('img');
      img.alt = ''; img.referrerPolicy = 'no-referrer'; img.decoding = 'async';
      img.onerror = function () { paintAvatar(box, null); };
      img.src = src;
      box.appendChild(img);
    } else if (tpl) {
      box.appendChild(tpl.content.cloneNode(true));
    }
    box.classList.toggle('is-member', !!src || !!p);
  }

  // 這台裝置記住自己的頭貼（名字、顏色、是不是管理員），讓全站「我的帳號」入口顯示
  var ME_KEY = 'wb:me';
  function myAvatar() { try { return JSON.parse(localStorage.getItem(ME_KEY) || 'null'); } catch (e) { return null; } }
  function saveMyAvatar(o) { try { if (o) localStorage.setItem(ME_KEY, JSON.stringify(o)); else localStorage.removeItem(ME_KEY); } catch (e) {} }
  function paintEntries(p) {
    var me = p && myAvatar();
    if (me && p && me.id !== p.id) me = null; // never paint another account's cached avatar
    document.querySelectorAll('[data-member-avatar]').forEach(function (b) {
      if (me && window.WBAvatar) { window.WBAvatar.paint(b, me); b.classList.add('is-member'); }
      else { b.classList.remove('lt-av', 'lt-mu'); paintAvatar(b, p); }
    });
    document.querySelectorAll('[data-member-entry]').forEach(function (a) {
      a.classList.toggle('signed-in', !!p);
      // 首頁頭貼下面：沒登入「登入」；有帳號名稱顯示帳號名稱；還沒設定顯示「我的資料」
      var t = a.querySelector('.s-t');
      if (t) t.textContent = !p ? '登入' : (me && me.username) ? me.username : '我的資料';
    });
    document.querySelectorAll('[data-member-only]').forEach(function (a) { a.hidden = !p; });
  }

  // 全站入口：一載入就依本機資料顯示
  paintEntries(localProfile());
  // 從別的分頁登入／登出時同步
  window.addEventListener('storage', function (e) { if (e.key === SESSION_KEY || e.key === null) paintEntries(localProfile()); });
  // 用「上一頁」回到頁面時，瀏覽器可能從快取（BFCache）還原、不重跑程式：重新讀取本機登入資料更新頭像
  window.addEventListener('pageshow', function (e) { if (e.persisted) paintEntries(localProfile()); });

  if (document.querySelector('.member-page')) {
    window.WBMemberEntry = Object.freeze({SESSION_KEY:SESSION_KEY,ME_KEY:ME_KEY,el:el,localProfile:localProfile,paintAvatar:paintAvatar,saveMyAvatar:saveMyAvatar,paintEntries:paintEntries});
  }
})();
