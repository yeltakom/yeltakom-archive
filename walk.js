/* Walk: one work at a time on the whole screen, newest first. Buttons, arrow keys or a swipe move;
   Escape leaves. Every work has its address (walk.html#w-2601). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function year(e) { var m = String(e.dates || '').match(/\d{4}/); return m ? +m[0] : 0; }
  function first(s) { s = String(s || ''); var m = s.match(/^(.+?[.!?])(\s|$)/); return m ? m[1] : s; }
  function pad(n) { return ('00' + n).slice(-3); }
  var W = ARCHIVE.entries.filter(function (e) { return e.section === 'work'; })
    .sort(function (a, b) { return year(b) - year(a) || (a.no < b.no ? 1 : -1); });
  var stage = $('stage'), at = 0, timer = 0;
  function show(i, moved) {
    at = Math.max(0, Math.min(W.length - 1, i));
    var e = W[at], p = e.pic;
    stage.classList.add('off');
    clearTimeout(timer);
    timer = setTimeout(function () {
      stage.innerHTML = '<a href="' + e.href + '" tabindex="-1">' + (p
        ? '<img src="' + esc(p[0]) + '" width="' + p[2][0] + '" height="' + p[2][1] + '" alt="' + esc(p[3]) + '">'
        : '<p class="none">' + esc(first(e.description) || e.name) + '</p>') + '</a>';
      stage.classList.remove('off');
    }, moved ? 150 : 0);
    $('n').innerHTML = pad(at + 1) + ' <span>/ ' + pad(W.length) + '</span>';
    $('t').innerHTML = '<a href="' + e.href + '">' + esc(e.name) + '</a>';
    $('m').textContent = [String(e.dates || '').replace(/-/g, '–'), (e.types || [])[0], e['for'] || e.place].filter(Boolean).join(', ');
    $('prev').disabled = at === 0;
    $('next').disabled = at === W.length - 1;
    if (moved) history.replaceState(null, '', '#w-' + e.no);
    var n = W[at + 1];
    if (n && n.pic) { new Image().src = n.pic[0]; }
  }
  function fromHash() {
    /* without an address the walk opens on the newest work that has a picture */
    var m = location.hash.match(/^#w-(\d{4})$/), i = Math.max(0, W.findIndex(function (e) { return e.pic; }));
    if (m) W.forEach(function (e, k) { if (e.no === m[1]) i = k; });
    show(i, false);
  }
  $('prev').addEventListener('click', function () { show(at - 1, true); });
  $('next').addEventListener('click', function () { show(at + 1, true); });
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[ev.key];
    if (d) { ev.preventDefault(); show(at + d, true); }
    else if (ev.key === 'Home') show(0, true);
    else if (ev.key === 'End') show(W.length - 1, true);
    else if (ev.key === 'Escape') location.href = 'works.html';
  });
  var x0 = null, y0 = 0;
  stage.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (ev) {
    if (x0 === null) return;
    var c = ev.changedTouches[0], dx = c.clientX - x0, dy = c.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(at + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
