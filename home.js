/* Addresses of the earlier site (index.html#...) still lead to the right place. */
(function () {
  'use strict';
  var h = location.hash, m;
  var MAP = { '#works': 'works.html', '#image': 'works.html', '#sheet': 'works.html', '#texts': 'texts.html', '#talks': 'archive.html?q=talk',
    '#workshops': 'archive.html?q=workshop', '#networks': 'archive.html?q=network', '#list': 'archive.html', '#more': 'about.html' };
  if (MAP[h]) location.replace(MAP[h]);
  else if ((m = h.match(/^#e-(\d{4})$/))) location.replace('archive.html#e-' + m[1]);
  else if ((m = h.match(/^#p-(\d{4}-\d+)$/))) location.replace('works.html');
})();
