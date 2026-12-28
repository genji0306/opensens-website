(function(){'use strict';var D=window.LAE_DATA,doc=document,root=doc.documentElement;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function unitButtons(test) {
    return Object.keys(D.units).filter(function (k) { return test(D.units[k]); })
      .map(function (k) { return '<li><button type="button" data-unit="' + k + '">' + esc(D.units[k].name) + '</button></li>'; }).join('');
  }
  function fillText() {
    doc.getElementById('hero-title').textContent = D.hero.title;
    doc.getElementById('hero-claim').textContent = D.hero.claim;
    doc.querySelectorAll('a.cta').forEach(function (a) { a.href = D.cta.href; });
    D.phases.forEach(function (p) {
      var el = doc.querySelector('[data-phase="' + p.id + '"] .panel'); if (!el) return;
      el.querySelector('h2').textContent = p.name;
      el.querySelector('.body').textContent = p.text;
      var ul = el.querySelector('.units'); if (ul) ul.innerHTML = unitButtons(function (u) { return u.scene === 'lab' && u.phase === p.id && u.stage !== 'bay'; });
    });
    var bu = doc.querySelector('#lab-bay .units'); if (bu) bu.innerHTML = unitButtons(function (u) { return u.scene === 'lab' && u.stage === 'bay'; });
    ['pilot', 'production'].forEach(function (k) {
      doc.querySelectorAll('[data-units="' + k + '"]').forEach(function (el) { el.innerHTML = unitButtons(function (u) { return u.scene === k; }); });
    });
    doc.getElementById('fallback-list').innerHTML = D.phases.map(function (p) { return '<li><b>' + esc(p.name) + '</b> ' + esc(p.text) + '</li>'; }).join('');
  }
fillText();if(window.matchMedia('(max-width: 760px)').matches){root.classList.add('static-mode');return;}
function fallback(){root.classList.add('no-webgl');}
['vendor/three.min.js','js/scene-3015b0d3a9d6.js'].forEach(function(src){var s=doc.createElement('script');s.async=false;s.src=src;s.onerror=fallback;doc.head.appendChild(s);});
})();
