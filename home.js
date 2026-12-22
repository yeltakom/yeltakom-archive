/* Addresses of the earlier site (index.html#...) still lead to the right place. */
(function () {
  'use strict';
  var h = location.hash, m;
  var MAP = { '#works': 'works.html', '#image': 'works.html', '#texts': 'texts.html', '#talks': 'talks.html', '#workshops': 'talks.html#workshop',
    '#networks': 'about.html#networks', '#sheet': 'sheet.html', '#list': 'archive.html?view=title', '#more': 'about.html' };
  if (MAP[h]) location.replace(MAP[h]);
  else if ((m = h.match(/^#e-(\d{4})$/))) location.replace('archive.html#e-' + m[1]);
  else if ((m = h.match(/^#p-(\d{4}-\d+)$/))) location.replace('sheet.html' + h);
})();
