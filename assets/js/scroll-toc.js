// C: one existing chapter TOC, revealed under the header on upward scrolling.
(function () {
  'use strict';
  var toc = document.querySelector('article.chapter.read > details.r-toc, article.lit-article > details.r-toc');
  var header = document.querySelector('header.top');
  if (!toc || !header || !toc.querySelector('summary')) return;
  var slot = document.createElement('div');
  slot.className = 'wb-toc-slot';
  slot.hidden = true;
  slot.setAttribute('aria-hidden', 'true');
  toc.after(slot);
  var pinned = false, shown = false, pending = false, drift = 0;
  function scrollPosition() {
    return Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
  }
  var last = scrollPosition();
  function show(value) {
    shown = value;
    toc.classList.toggle('wb-toc-visible', value);
    if (pinned) toc.inert = !value;
  }
  function position() {
    var r = slot.getBoundingClientRect(), h = Math.max(0, header.getBoundingClientRect().bottom);
    toc.style.setProperty('--wb-toc-top', h + 'px');
    toc.style.setProperty('--wb-toc-left', r.left + 'px');
    toc.style.setProperty('--wb-toc-width', r.width + 'px');
  }
  function pin() {
    var r = toc.getBoundingClientRect(), s = getComputedStyle(toc);
    slot.style.height = r.height + 'px';
    slot.style.marginTop = s.marginTop;
    slot.style.marginBottom = s.marginBottom;
    slot.hidden = false;
    pinned = true;
    toc.classList.add('wb-toc-pinned');
    show(toc.open || toc.contains(document.activeElement));
    position();
  }
  function unpin() {
    pinned = false;
    toc.classList.remove('wb-toc-pinned', 'wb-toc-visible');
    toc.inert = false;
    slot.hidden = true;
    shown = false;
    drift = 0;
  }
  function update() {
    pending = false;
    var y = scrollPosition(), delta = y - last;
    last = y;
    var bottom = header.getBoundingClientRect().bottom;
    if (pinned) {
      if (slot.getBoundingClientRect().top >= bottom) { unpin(); return; }
      position();
    } else {
      // The original TOC must scroll completely out of view first.
      if (toc.getBoundingClientRect().bottom > bottom) { drift = 0; return; }
      pin();
    }
    if (toc.open || toc.querySelector(':focus-visible')) { show(true); drift = 0; return; }
    if (delta && drift && Math.sign(delta) !== Math.sign(drift)) drift = 0;
    drift += delta;
    if (drift >= 12) { if (shown) show(false); drift = 0; }
    else if (drift <= -12) { if (!shown) show(true); drift = 0; }
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pageshow', schedule);
  toc.addEventListener('toggle', function () {
    if (pinned && toc.open) show(true);
    drift = 0;
    last = scrollPosition();
    schedule();
  });
  toc.addEventListener('focusin', function () { if (pinned) show(true); });
  // Same-page section links retain normal navigation without an open panel covering the target.
  toc.addEventListener('click', function (e) {
    if (!e.target.closest('a[href^="#"]')) return;
    toc.open = false;
    if (pinned) { if (toc.contains(document.activeElement)) document.activeElement.blur(); show(false); }
    drift = 0;
  });
  if (window.ResizeObserver) {
    var observer = new ResizeObserver(schedule);
    observer.observe(header);
    observer.observe(slot);
  }
  schedule();
})();
