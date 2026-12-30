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
fillText();
var small=window.matchMedia('(max-width: 760px)').matches;
if(small) root.classList.add('loading3d');
function fallback(){root.classList.remove('loading3d');root.classList.add('static-mode','no-webgl');}
function load(src,next){var s=doc.createElement('script');s.async=false;s.src=src;s.onerror=fallback;if(next)s.onload=next;doc.head.appendChild(s);}
function mobileLOD(){
 if(!small||!window.THREE)return;
 var caps={CylinderGeometry:[[3,16]],ConeGeometry:[[2,16]],SphereGeometry:[[1,16],[2,12]],TorusGeometry:[[2,6],[3,20]],TubeGeometry:[[3,6]],LatheGeometry:[[1,16]],CircleGeometry:[[1,16]],RingGeometry:[[2,20]]};
 Object.keys(caps).forEach(function(name){var C=THREE[name];if(!C)return;THREE[name]=new Proxy(C,{construct:function(target,args,newTarget){var a=args.slice();caps[name].forEach(function(c){if(typeof a[c[0]]==='number'&&a[c[0]]>c[1])a[c[0]]=c[1];});return Reflect.construct(target,a,newTarget);}});});
}
load('vendor/three.min.js',function(){try{mobileLOD();load('js/scene-62b0d676ef9f.js');}catch(e){fallback();}});
})();
