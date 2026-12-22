/* Works: the picture of the work under the pointer or the focus stands beside the index.
   Texts: show all, or only those to read here. */
(function () {
  'use strict';
  var pic = document.getElementById('wpic'), t = 0, list = document.querySelector('.wlist');
  if (pic && list) {
    var show = function (ev) {
      var a = ev.target.closest('a[data-pic]');
      if (!a || pic.getAttribute('src') === a.dataset.pic) return;
      clearTimeout(t);
      t = setTimeout(function () {
        var im = new Image();
        im.onload = function () {
          pic.classList.add('off');
          setTimeout(function () { pic.width = a.dataset.w; pic.height = a.dataset.h; pic.src = im.src; pic.setAttribute('src', a.dataset.pic); pic.classList.remove('off'); }, 110);
        };
        im.src = a.dataset.pic;
      }, 60);
    };
    list.addEventListener('mouseover', show);
    list.addEventListener('focusin', show);
  }
  var tl = document.getElementById('tlist'), bs = document.querySelectorAll('.views button[data-all]');
  bs.forEach(function (b) {
    b.addEventListener('click', function () {
      tl.classList.toggle('only', b.dataset.all === '0');
      bs.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
    });
  });
})();
