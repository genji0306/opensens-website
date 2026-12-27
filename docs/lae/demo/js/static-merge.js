window.StaticMerge = (function () {
  'use strict';
  var T = THREE, proxies = [], originals = [], active = false, busy = false, timer = 0, stats = { roots: 0, parts: 0, proxies: 0 };
  function noRay() {}
  function eligible(o) {
    var m = o.material, u = o.userData;
    return o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(m) && m && (!m.transparent || (m.depthWrite === false && m.userData.labGlass)) && !m.map &&
      !u.overlay && !u.circuit && !u.route && !u.routes && !u.isLamp && !u.merged && !u.mergeProxy && o.visible &&
      o.children.length === 0 && (o.renderOrder === 0 || m.transparent) && o.onBeforeRender === T.Object3D.prototype.onBeforeRender && o.geometry && o.geometry.attributes.position && o.geometry.attributes.normal;
  }
  function stops(o, dyn) { var u = o.userData; return dyn.skip.has(o) || u.dynamic || u.pivot || u.plate || u.isPortMarker || u.port || u.sign || u.nearHide; }
  function collect(root, dyn, roots) {
    var list = [];
    (function walk(o) {
      o.children.forEach(function (c) {
        if (stops(c, dyn)) return;
        if (dyn.own.has(c) || c.userData.unitId || c.userData.mergeRoot) { roots.push(c); return; }
        if (!c.visible && !c.isMesh) return;
        if (eligible(c)) list.push(c);
        walk(c);
      });
    })(root);
    return list;
  }
  function bake(o, inv) {
    var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), mtx = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    g.applyMatrix4(mtx);
    if (mtx.determinant() < 0) {
      ['position', 'normal', 'uv', 'color'].forEach(function (k) { var a = g.attributes[k]; if (!a) return; var s = a.itemSize, arr = a.array, tmp;
        for (var t = 0; t < a.count; t += 3) for (var j = 0; j < s; j++) { tmp = arr[(t + 1) * s + j]; arr[(t + 1) * s + j] = arr[(t + 2) * s + j]; arr[(t + 2) * s + j] = tmp; } });
    }
    return g;
  }
  function mergeRoot(root, list) {
    root.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(root.matrixWorld).invert(), buckets = {}, order = [];
    list.forEach(function (o) {
      var a = o.geometry.attributes, k = o.material.uuid + (a.uv ? '|uv' : '') + (a.color ? '|c' : '') + (o.material.side === T.DoubleSide ? '|ds' : '') + '|r' + o.renderOrder + (o.castShadow ? '|cs' : '') + (o.receiveShadow ? '|rs' : '');
      if (!buckets[k]) { buckets[k] = { mat: o.material, uv: !!a.uv, color: !!a.color, ro: o.renderOrder, cast: false, recv: false, parts: [] }; order.push(k); }
      buckets[k].parts.push(o);
    });
    order.forEach(function (k) {
      var b = buckets[k]; if (b.parts.length < 2) return;
      var geos = b.parts.map(function (o) { return bake(o, inv); }), n = 0;
      geos.forEach(function (g) { n += g.attributes.position.count; });
      var out = new T.BufferGeometry(), names = ['position', 'normal'].concat(b.uv ? ['uv'] : [], b.color ? ['color'] : []);
      names.forEach(function (nm) {
        var size = geos[0].attributes[nm].itemSize, arr = new Float32Array(n * size), at = 0;
        geos.forEach(function (g) { arr.set(g.attributes[nm].array, at * size); at += g.attributes.position.count; });
        out.setAttribute(nm, new T.BufferAttribute(arr, size));
      });
      geos.forEach(function (g) { g.dispose(); });
      out.computeBoundingBox(); out.computeBoundingSphere();
      var p = new T.Mesh(out, b.mat);
      p.castShadow = b.parts[0].castShadow; p.receiveShadow = b.parts[0].receiveShadow; b.parts.forEach(function (o) { originals.push(o); });
      p.renderOrder = b.ro; p.userData.mergeProxy = true; p.userData.edge = { visible: false };
      p.name = 'merged-static'; root.add(p); proxies.push(p); stats.parts += b.parts.length; stats.proxies++;
    });
    stats.roots++;
  }
  function set(on) {
    if (on === active) return; active = on;
    originals.forEach(function (o) { o.visible = !on; if (on) { o.raycast = noRay; } else { delete o.raycast; } });
    proxies.forEach(function (p) { p.visible = on; if (on) { delete p.raycast; } else { p.raycast = noRay; } });
    if (window.Stage && Stage.shadows) Stage.shadows();
  }
  function apply(units, dyn, sceneRoot, worldRoot) {
    var roots = units.slice().concat(sceneRoot ? [sceneRoot] : []), seen = new Set();
    while (roots.length) { var r = roots.shift(); if (seen.has(r)) continue; seen.add(r); var l = collect(r, dyn, roots); if (l.length > 1) mergeRoot(r, l); }
    proxies.forEach(function (p) { p.visible = false; p.raycast = noRay; }); active = false; set(true);
    var ex = Stage.explode, dk = Stage.dark;
    function settle() {
      if (Stage.isExploded()) { timer = setTimeout(settle, 250); return; }
      busy = false; if (!Stage.isDark()) set(true); Stage.invalidate();
    }
    Stage.explode = function (on, ms) {
      clearTimeout(timer); if (on) { busy = true; set(false); }
      var r = ex.apply(this, arguments);
      if (!on) timer = setTimeout(settle, (ms || 0) + 250);
      return r;
    };
    if (window.AO && AO.collect && worldRoot) AO.collect(worldRoot);
    Stage.dark = function (on) { set(!on && !busy); return dk.apply(this, arguments); };
    return stats;
  }
  return { apply: apply, active: function () { return active; }, stats: function () { return { roots: stats.roots, parts: stats.parts, proxies: stats.proxies, active: active }; } };
})();
