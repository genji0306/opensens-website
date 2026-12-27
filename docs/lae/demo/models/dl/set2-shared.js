(function () {
  'use strict';
  var T = THREE, DM = window.DarklabModels, M = DM.M, S = DM.Set2 = {};

  S.ax = function (parent, mat, r, len, x, y, z, axis, seg, r2) {
    var m = DM.mesh(DM.cyl(r2 === undefined ? r : r2, r, len, seg || 28), mat, x, y, z, parent);
    if (axis === 'x') { m.rotation.z = -Math.PI / 2; } else if (axis === 'z') { m.rotation.x = Math.PI / 2; }
    return m;
  };

  S.screen = function (parent, w, h, x, y, zf) {
    var b = DM.mesh(DM.rbox(w + 5, h + 5, 1.6, 0.7), M.dark, x, y, zf - 0.8, parent); b.castShadow = false;
    var tex = DM.displayTexture([' '], 256, Math.max(8, Math.round(256 * h / w)));
    var p = DM.mesh(DM.cached('pl' + w + '_' + h, function () { return new T.PlaneGeometry(w, h); }),
      DM.displayMaterial([' '], tex), x, y, zf + 0.05, parent);
    p.castShadow = false;
    return p;
  };
  S.btn = function (parent, r, x, y, zf, mat, len) {
    len = len || r * 0.6;
    return S.ax(parent, mat || M.white, r, len, x, y, zf - len / 2, 'z', 20);
  };
  S.led = function (parent, r, x, y, zf) {
    S.ax(parent, M.dark, r * 1.5, 1, x, y, zf - r * 0.55 - 0.4, 'z', 20);
    var l = DM.mesh(DM.sphere(r, 16), M.lamp, x, y, zf - r * 0.55, parent);
    l.scale.z = 0.55; l.userData.isLamp = true;
    return l;
  };
  S.knob = function (parent, r, len, x, y, zf) {
    S.ax(parent, M.dark, r, len, x, y, zf - 0.6 - len / 2, 'z', 28, r * 0.92);
    S.ax(parent, M.grey, r * 0.8, 0.6, x, y, zf - 0.3, 'z', 28);
    DM.mesh(DM.box(r * 0.14, r * 0.7, 0.4), M.white, x, y + r * 0.4, zf - 0.15, parent).castShadow = false;
  };

  S.handle = function (parent, len, x, y, zf, vertical, r, so) {
    r = r || 7; so = so || r * 3;
    var bar = DM.mesh(DM.cyl(r, r, len, 20), M.grey, x, y, zf - r, parent);
    if (!vertical) { bar.rotation.z = Math.PI / 2; }
    [-1, 1].forEach(function (s) {
      var o = s * (len / 2 - r * 2.2);
      S.ax(parent, M.grey, r * 0.8, so, vertical ? x : x + o, vertical ? y + o : y, zf - r - so / 2, 'z', 16);
    });
  };

  S.socket = function (parent, r, x, y, z, axis) { return S.ax(parent, M.darker, r, 1.2, x, y, z, axis, 20); };

  S.port = function (root, id, pos, dir, r) { return DM.addPort(root, root, id, pos, dir, r, 0); };
  S.illustrative = function (what) {
    return '';
  };
  S.finish = function (g, opts) { if (opts && opts.showPorts === false) { DM.setPortsVisible(g, false); } return g; };

  S.bbox = function (obj) {
    obj.updateMatrixWorld(true);
    var b = new T.Box3(), t = new T.Box3();
    (function walk(o) {
      if (o.userData && o.userData.isPortMarker) { return; }
      if (o.geometry) {
        if (!o.geometry.boundingBox) { o.geometry.computeBoundingBox(); }
        t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); b.union(t);
      }
      o.children.forEach(walk);
    })(obj);
    return b;
  };
})();
