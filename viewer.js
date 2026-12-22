/* The picture viewer, one for the whole site. Every a.vw on a page is one picture of its sequence:
   href the full picture, data-key its address (#p-2601-3), data-cap the caption and credit, and on the
   sheet data-name and data-href the work it belongs to. Without JavaScript the link opens the picture.
   Escape or Close closes, the arrows, the arrow keys or a swipe move; Back closes too. */
(function () {
  'use strict';
  var links = Array.prototype.slice.call(document.querySelectorAll('a.vw'));
  if (!links.length || !window.HTMLDialogElement) return;
  var dlg = document.createElement('dialog'), at = -1, pushed = false;
  dlg.className = 'vwr';
  dlg.setAttribute('aria-label', 'Picture');
  dlg.innerHTML = '<div class="vwr-top"><span><button type="button" aria-label="Previous picture">←</button> <span></span> ' +
    '<button type="button" aria-label="Next picture">→</button></span><button type="button">Close</button></div>' +
    '<div class="vwr-stage"><img alt=""></div><p class="vwr-cap" aria-live="polite"></p>';
  document.body.appendChild(dlg);
  var b = dlg.querySelectorAll('button'), img = dlg.querySelector('img'), cap = dlg.querySelector('.vwr-cap'), num = dlg.querySelector('.vwr-top span span');
  function find(h) { var m = /^#p-(\d{4}-\d+)$/.exec(h); return m ? links.findIndex(function (a) { return a.dataset.key === m[1]; }) : -1; }
  function show(i) {
    at = i;
    var a = links[i], t = a.querySelector('img');
    img.alt = t.alt; img.src = a.href;
    cap.textContent = '';
    if (a.dataset.href) { var l = document.createElement('a'); l.href = a.dataset.href; l.textContent = a.dataset.name; cap.append(l, ' '); }
    cap.append(a.dataset.cap || '');
    num.textContent = (i + 1) + ' / ' + links.length;
    b[0].disabled = i === 0; b[1].disabled = i === links.length - 1;
    [i - 1, i + 1].forEach(function (j) { if (links[j]) new Image().src = links[j].href; });
  }
  function open(i) { show(i); if (!dlg.open) { dlg.showModal(); document.documentElement.classList.add('vwr-open'); b[2].focus(); } }
  function shut() { if (!dlg.open) return; dlg.close(); document.documentElement.classList.remove('vwr-open'); links[at].focus(); }
  function close() {
    if (pushed) { pushed = false; history.back(); }
    else { history.replaceState(null, '', location.pathname + location.search); shut(); }
  }
  function go(d) {
    var j = at + d;
    if (j < 0 || j >= links.length) return;
    history.replaceState(null, '', '#p-' + links[j].dataset.key);
    show(j);
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault();
      history.pushState(null, '', '#p-' + a.dataset.key); pushed = true;
      open(i);
    });
  });
  b[0].addEventListener('click', function () { go(-1); });
  b[1].addEventListener('click', function () { go(1); });
  b[2].addEventListener('click', close);
  dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
  dlg.addEventListener('click', function (ev) { if (ev.target === dlg || ev.target.className === 'vwr-stage') close(); });
  dlg.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowLeft') go(-1); else if (ev.key === 'ArrowRight') go(1);
  });
  var x0 = null, y0 = 0;
  dlg.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', function (ev) {
    if (x0 === null) return;
    var c = ev.changedTouches[0], dx = c.clientX - x0, dy = c.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  function sync() { var i = find(location.hash); if (i > -1) open(i); else { pushed = false; shut(); } }
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);
  if (find(location.hash) > -1) open(find(location.hash));
})();
