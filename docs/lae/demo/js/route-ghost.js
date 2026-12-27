window.RouteGhost = (function () {
  'use strict';
  var T = THREE, base = null, ghosts = {}, lits = {}, time = { value: 0 };
  function radiusOf(o) {
    var g = o.geometry; if (!g) return 0;
    if (g.userData.tubeR != null) return g.userData.tubeR;
    var p = g.parameters, r = p ? (p.radius || p.radiusTop || 0) : 0;
    var pos = g.attributes.position, nor = g.attributes.normal;
    if (!r && pos && nor && pos.count > 4) {
      var best = 1, bi = -1, n = Math.min(pos.count, 40);
      for (var i = 1; i < n; i++) { var d = nor.getX(0) * nor.getX(i) + nor.getY(0) * nor.getY(i) + nor.getZ(0) * nor.getZ(i); if (d < best) { best = d; bi = i; } }
      if (bi > 0 && best < -0.8) { var dx = pos.getX(0) - pos.getX(bi), dy = pos.getY(0) - pos.getY(bi), dz = pos.getZ(0) - pos.getZ(bi); r = Math.sqrt(dx * dx + dy * dy + dz * dz) / 2; }
    }
    g.userData.tubeR = r; return r;
  }
  function offset(sh, k) {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + k.toFixed(5) + ';');
  }
  function ghost(r) {
    var key = r.toFixed(4);
    if (ghosts[key]) return ghosts[key];
    var m = new T.MeshBasicMaterial({ color: 0x9AA2A6, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false });
    m.onBeforeCompile = function (sh) {
      offset(sh, -0.5 * r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGhostW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvGhostW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGhostW;')
        .replace('void main() {', 'void main() {\n  if (fract((vGhostW.x + vGhostW.y + vGhostW.z) * 12.0) > 0.45) discard;');
    };
    m.customProgramCacheKey = function () { return 'ghost' + key; };
    m.userData.routeGhost = true; ghosts[key] = m; return m;
  }
  function lit(src, r) {
    var key = src.uuid + r.toFixed(4);
    if (lits[key]) return lits[key];
    var c = (src.color || new T.Color(0x01A592)).clone(), hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, Math.min(1, hsl.s * 1.35 + 0.1), Math.min(0.6, hsl.l));
    var m = new T.MeshStandardMaterial({ color: c, emissive: c.clone(), emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.05 });
    m.onBeforeCompile = function (sh) {
      offset(sh, 0.6 * r);
      sh.uniforms.uSheen = time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLitW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLitW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLitW;\nuniform float uSheen;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat sh0 = fract((vLitW.x + vLitW.z) * 0.9 - uSheen);\ntotalEmissiveRadiance *= 0.8 + 1.4 * smoothstep(0.82, 1.0, sh0);');
    };
    m.customProgramCacheKey = function () { return 'lit' + key; };
    m.userData.routeLit = true; lits[key] = m; return m;
  }
  function mat() { if (!base) base = ghost(0); return base; }
  function inStream(o) { for (var q = o; q; q = q.parent) { if (/^stream-[AB]$/.test(q.name || '')) return true; } return false; }
  function isLabel(o) { for (var q = o; q; q = q.parent) { if (q.userData && (q.userData.plate || q.userData.overlay)) return true; } return false; }
  function apply(groups, solid) {
    groups.forEach(function (grp) {
      if (!grp) return;
      grp.traverse(function (o) {
        if (!o.isMesh || isLabel(o)) return;
        if (!o.userData.solidMat) { o.userData.solidMat = o.material; o.userData.solidCast = o.castShadow; }
        var r = radiusOf(o);
        o.material = solid ? (inStream(o) ? o.userData.solidMat : lit(o.userData.solidMat, r)) : ghost(r);
        o.castShadow = solid ? o.userData.solidCast : false;
      });
      grp.userData.ghost = !solid;
    });
  }
  function tick(now, still) { if (!still) time.value = (now / 1000 * 0.6) % 1000; }
  return { apply: apply, material: mat, tick: tick };
})();
