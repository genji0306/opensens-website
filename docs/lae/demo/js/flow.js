window.Flow = (function () {
  'use strict';
  var T = THREE, tex = null, mat = null, meshes = [], on = true, last = 0, SPEED = 1.1;

  function texture() {
    var c = document.createElement('canvas'); c.width = 64; c.height = 4;
    var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.22)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.8, 'rgba(255,255,255,1)');
    gr.addColorStop(0.82, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0.22)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 4);
    var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.wrapT = T.ClampToEdgeWrapping; return t;
  }
  function material() {
    if (mat) return mat;
    tex = texture();
    mat = new T.MeshBasicMaterial({ color: 0x01A592, map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false });
    return mat;
  }
  function v(p) { return p.isVector3 ? p : new T.Vector3(p[0], p[1], p[2]); }

  function path(period) {
    var parts = [], s = 0;
    function piece(curve, segs, r) {
      var len = curve.getLength(); if (len < 1e-4) return;
      var geo = new T.TubeGeometry(curve, segs, r, 6, false).toNonIndexed(), uv = geo.attributes.uv;
      for (var i = 0; i < uv.count; i++) uv.setX(i, (s + uv.getX(i) * len) / period);
      parts.push(geo); s += len;
    }
    return {

      add: function (points, r, curved) {
        var pts = points.map(v);
        if (curved) piece(new T.CatmullRomCurve3(pts), pts.length * 8, r);
        else for (var i = 0; i < pts.length - 1; i++) piece(new T.LineCurve3(pts[i], pts[i + 1]), 1, r);
        return this;
      },
      gap: function (d) { s += d || period * 0.5; return this; },
      build: function () {
        var n = 0; parts.forEach(function (p) { n += p.attributes.position.count; });
        var pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), at = 0;
        parts.forEach(function (p) { pos.set(p.attributes.position.array, at * 3); uv.set(p.attributes.uv.array, at * 2); at += p.attributes.position.count; p.dispose(); });
        var geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
        var m = new T.Mesh(geo, material());
        m.name = 'process-flow'; m.userData.overlay = true; m.renderOrder = 4; m.raycast = function () {}; m.visible = on;
        meshes.push(m); return m;
      }
    };
  }
  function setOn(v2) { on = v2; meshes.forEach(function (m) { m.visible = v2; }); }
  function setDark(d) { if (mat) mat.color.setHex(d ? 0x2FD6C1 : 0x01A592); }

  function tick(now, still) {
    if (!on || still || !tex) { last = 0; return false; }
    if (!last) last = now;
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    tex.offset.x = (tex.offset.x - dt * SPEED) % 1;
    return true;
  }
  return { path: path, setOn: setOn, setDark: setDark, tick: tick, isOn: function () { return on; } };
})();
