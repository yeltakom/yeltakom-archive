/* The archive: the page already holds every entry by year; this script filters, sorts and regroups.
   The state is in the address (?view= &kind= &sort= &q=), so any view can be shared. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var A = ARCHIVE.entries, res = $('results'), kindS = $('kind'), sortS = $('sort'), jump = $('jump'), qi = $('q'), status = $('status');
  var PL = {}, ORDER = [];
  Array.prototype.forEach.call(kindS.options, function (o) { if (o.value) { PL[o.value] = o.text.replace(/ \(\d+\)$/, ''); ORDER.push(o.value); } });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fold(s) { return String(s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i'); }
  function nm(s) { return esc(s).replace(/ \/ /g, '\u00a0/ ').replace(/\/(?! |[a-z]+>)/g, '/<wbr>'); }
  function dates(e) { return String(e.dates || '').replace(/-/g, '–'); }
  function year(e) { var m = String(e.dates || '').match(/\d{4}/); return m ? +m[0] : 0; }
  function key(e) { return fold(e.name).replace(/^[^a-z0-9]+/, ''); }
  function hay(e) {
    return e._h || (e._h = fold([e.no, e.name, e.dates, e.date_detail, (e.types || []).join(' '), e['for'], (e['with'] || []).join(' '), e.place, e.role,
      e.description, PL[e.section], (e.shown || []).map(function (s) { return [s.venue, s.city, s.exhibition_title, s.curator].join(' '); }).join(' ')].join(' ')));
  }
  function cell(e) {
    var p = e.pic, top = '<span class="cell__top"><span>' + e.no + '</span><span>' + esc((e.types || [PL[e.section]])[0]) + '</span></span>';
    return '<li class="cell' + (p ? '' : ' cell--text') + '" id="e-' + e.no + '"><a href="' + e.href + '">' + top + (p
      ? '<span class="cell__pic"><img src="' + esc(p[1]) + '" width="' + p[2][0] + '" height="' + p[2][1] + '" alt="" loading="lazy" decoding="async"></span><span class="cell__foot">' + nm(e.name) + '</span>'
      : '<span class="cell__name">' + nm(e.name) + '</span>') + '</a></li>';
  }
  function read() {
    var u = new URLSearchParams(location.search), v = u.get('view'), k = u.get('kind');
    return { view: v === 'kind' || v === 'title' ? v : 'year', kind: PL[k] ? k : '', sort: u.get('sort') === 'old' ? 'old' : 'new', q: u.get('q') || '' };
  }
  var S = read(), drawn = 'archive.html';
  function addr(s) {
    var u = new URLSearchParams();
    if (s.view !== 'year') u.set('view', s.view);
    if (s.kind) u.set('kind', s.kind);
    if (s.sort !== 'new') u.set('sort', s.sort);
    if (s.q) u.set('q', s.q);
    var t = u.toString(); return 'archive.html' + (t ? '?' + t : '');
  }
  function set(p, push) { S = Object.assign({}, S, p); history[push ? 'pushState' : 'replaceState'](null, '', addr(S)); render(); }
  function group(l, f) { var m = new Map(); l.forEach(function (e) { var k = f(e); if (!m.has(k)) m.set(k, []); m.get(k).push(e); }); return m; }
  /* close the ruled sheet: empty cells complete the last row */
  function fill() {
    var ol = res.querySelector('.cells'); if (!ol) return;
    ol.querySelectorAll('.cell--fill').forEach(function (f) { f.remove(); });
    var n = getComputedStyle(ol).gridTemplateColumns.split(' ').length, r = ol.children.length % n;
    if (r) ol.insertAdjacentHTML('beforeend', '<li class="cell cell--fill" aria-hidden="true"></li>'.repeat(n - r));
  }
  function render() {
    document.querySelectorAll('[data-view]').forEach(function (a) {
      a.setAttribute('href', addr(Object.assign({}, S, { view: a.dataset.view })));
      if (a.dataset.view === S.view) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    kindS.value = S.kind; sortS.value = S.sort; sortS.disabled = S.view === 'title';
    if (document.activeElement !== qi) qi.value = S.q;
    if (addr(S) === drawn) { fill(); return; }
    drawn = addr(S);
    var terms = fold(S.q).split(/\s+/).filter(Boolean), up = S.sort === 'old' ? 1 : -1;
    var l = A.filter(function (e) { return (!S.kind || e.section === S.kind) && terms.every(function (t) { return hay(e).indexOf(t) > -1; }); });
    l.sort(function (a, b) { return up * (year(a) - year(b) || (a.no < b.no ? -1 : 1)); });
    var gs, label = 'Year';
    if (S.view === 'title') {
      l.sort(function (a, b) { return key(a).localeCompare(key(b), 'en', { numeric: true }); });
      gs = Array.from(group(l, function (e) { var c = key(e).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '0–9'; })); label = 'Letter';
    } else if (S.view === 'kind') {
      var g = group(l, function (e) { return e.section; }); label = 'Kind';
      gs = ORDER.filter(function (k) { return g.has(k); }).map(function (k) { return [PL[k], g.get(k)]; });
    } else gs = Array.from(group(l, year));
    var id = function (i) { return S.view === 'year' ? 'y' + gs[i][0] : 'g' + i; };
    if (!l.length) res.innerHTML = '<p class="empty">Nothing here matches “' + esc(S.q) + '”. The <a href="search.html?q=' + encodeURIComponent(S.q) + '">search</a> also looks inside the texts and the press.</p>';
    else if (S.view === 'title') res.innerHTML = '<div class="alpha">' + gs.map(function (x, i) {
      return '<h2 id="' + id(i) + '">' + x[0] + '</h2><ul class="rows">' + x[1].map(function (e) {
        return '<li id="e-' + e.no + '"><a href="' + e.href + '"><span class="n">' + nm(e.name) + '</span><span class="k">' + esc((e.types || [PL[e.section]])[0]) + '</span><span class="y">' + esc(dates(e)) + '</span></a></li>';
      }).join('') + '</ul>';
    }).join('') + '</div>';
    else res.innerHTML = '<ol class="cells">' + gs.map(function (x, i) {
      return '<li class="cell cell--mark" id="' + id(i) + '"><h2>' + esc(x[0]) + '<span>' + x[1].length + '</span></h2></li>' + x[1].map(cell).join('');
    }).join('') + '</ol>';
    fill();
    jump.innerHTML = '<option value="">' + label + '</option>' + gs.map(function (x, i) { return '<option value="' + id(i) + '">' + esc(x[0]) + '</option>'; }).join('');
    status.textContent = l.length + ' ' + (S.kind ? PL[S.kind].toLowerCase() : l.length === 1 ? 'entry' : 'entries') + (S.q ? ' matching “' + S.q + '”' : '') +
      (S.view === 'title' ? ', A to Z.' : ', by ' + S.view + ', ' + (S.sort === 'old' ? 'oldest' : 'newest') + ' first.');
    if (S.q || S.kind) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Show all ' + A.length;
      b.addEventListener('click', function () { qi.value = ''; set({ q: '', kind: '' }, true); }); status.append(b);
    }
  }
  document.querySelectorAll('[data-view]').forEach(function (a) {
    a.addEventListener('click', function (ev) { if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return; ev.preventDefault(); set({ view: a.dataset.view }, true); });
  });
  kindS.addEventListener('change', function () { set({ kind: kindS.value }, true); });
  sortS.addEventListener('change', function () { set({ sort: sortS.value }, true); });
  jump.addEventListener('change', function () { var el = document.getElementById(jump.value); if (el) el.scrollIntoView(); jump.value = ''; });
  var t; qi.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { set({ q: qi.value.trim() }, false); }, 150); });
  $('tools').addEventListener('submit', function (ev) { ev.preventDefault(); });
  window.addEventListener('popstate', function () { S = read(); qi.value = S.q; render(); });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fill, 120); });
  render();
})();
