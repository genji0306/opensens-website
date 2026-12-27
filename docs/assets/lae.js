(function () {
  'use strict';
  var v = document.getElementById('film'), b = document.querySelector('.pp'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync() { var off = v.paused; b.classList.toggle('off', off); b.setAttribute('aria-label', b.getAttribute(off ? 'data-play' : 'data-pause')); }
  function play() { var p = v.play(); if (p) p.catch(sync); }
  v.addEventListener('timeupdate', function () { v.classList.add('live'); });
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  v.addEventListener('error', function () { v.classList.remove('live'); b.hidden = true; });
  b.addEventListener('click', function () { if (v.paused) play(); else v.pause(); });
  b.hidden = false; sync(); if (!calm) play();
})();
