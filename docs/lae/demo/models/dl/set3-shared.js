(function () {
  'use strict';
  var T = THREE, DM = window.DarklabModels, S = DM.Set2, Set3 = DM.Set3 = {};

  Set3.merge = function (g) {
    g.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(g.matrixWorld).invert(), buckets = {}, order = [], gone = [];
    (function walk(o) {
      if (o !== g && o.userData && (o.userData.isPortMarker || o.userData.pivot)) { return; }
      if (o.isMesh && !o.userData.isLamp && !o.userData.merged && !o.material.map) {
        var k = o.material.uuid;
        if (!buckets[k]) { buckets[k] = { mat: o.material, cast: false, parts: [] }; order.push(k); }
        if (o.castShadow && !o.material.transparent) { buckets[k].cast = true; }
        var geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        buckets[k].parts.push(geo); gone.push(o);
      }
      o.children.slice().forEach(walk);
    })(g);
    gone.forEach(function (o) { o.parent.remove(o); });
    order.forEach(function (k) {
      var b = buckets[k], n = 0;
      b.parts.forEach(function (p) { n += p.attributes.position.count; });
      var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), at = 0;
      b.parts.forEach(function (p) {
        var c = p.attributes.position.count;
        pos.set(p.attributes.position.array, at * 3);
        if (p.attributes.normal) { nor.set(p.attributes.normal.array, at * 3); }
        if (p.attributes.uv) { uv.set(p.attributes.uv.array, at * 2); }
        at += c; p.dispose();
      });
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      var m = new T.Mesh(geo, b.mat);
      m.castShadow = b.cast; m.receiveShadow = true; m.userData.merged = true;
      g.add(m);
    });
    return g;
  };

  Set3.pivot = function (p) { Set3.merge(p); p.userData.pivot = true; return p; };
  Set3.done = function (g, opts) { Set3.merge(g); return S.finish(g, opts); };

  Set3.stats = function (obj) {
    var r = { calls: 0, triangles: 0, casters: 0, markerCalls: 0 };
    (function walk(o, inMarker) {
      inMarker = inMarker || !!(o.userData && o.userData.isPortMarker);
      if ((o.isMesh || o.isLine || o.isLineSegments) && o.geometry) {
        if (inMarker) { r.markerCalls++; } else {
          r.calls++;
          if (o.isMesh) {
            var gm = o.geometry;
            r.triangles += Math.round((gm.index ? gm.index.count : gm.attributes.position.count) / 3);
            if (o.castShadow) { r.casters++; }
          }
        }
      }
      o.children.forEach(function (c) { walk(c, inMarker); });
    })(obj, false);
    return r;
  };
})();
