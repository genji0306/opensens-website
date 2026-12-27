window.LabLight = (function () {
  'use strict';
  var T = THREE, texCache = {};
  var C = { ice: 0x9FF3EA, teal: 0x2DD4BF, deep: 0x14B8A6, violet: 0x9D8CFF, lilac: 0xB4A5FF };

  function canvasTex(key, w, h, fn) {
    if (texCache[key]) return texCache[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'), img = g.createImageData(w, h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var a = fn(x / (w - 1), y / (h - 1)), i = (y * w + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.round(255 * Math.max(0, Math.min(1, a))); }
    g.putImageData(img, 0, 0); var t = new T.CanvasTexture(c); texCache[key] = t; return t;
  }
  function smooth(e0, e1, v) { var t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  function washTex() { return canvasTex('wash', 64, 64, function (u, v) { var side = smooth(0, 0.18, u) * smooth(0, 0.18, 1 - u); return Math.pow(1 - v, 2.2) * side; }); }
  function poolTex() { return canvasTex('pool', 96, 96, function (u, v) { var d = Math.hypot(u - 0.5, v - 0.5) * 2; return Math.pow(1 - smooth(0, 1, d), 1.6); }); }
  function wallTex() { return canvasTex('wall', 32, 128, function (u, v) { var x = Math.abs(u - 0.5) * 2, y = Math.abs(v - 0.5) * 2; return Math.pow(1 - smooth(0, 1, x), 2) * (1 - smooth(0.55, 1, y)); }); }
  function shadowTex() { return canvasTex('rshadow', 128, 64, function (u, v) { var dx = Math.max(0, Math.abs(u - 0.5) * 2 - 0.82) / 0.18, dy = Math.max(0, Math.abs(v - 0.5) * 2 - 0.6) / 0.4; return 0.9 * Math.pow(1 - smooth(0, 1, Math.hypot(dx, dy)), 1.5); }); }

  function emissive(hex, k) { var m = new T.MeshBasicMaterial({ color: new T.Color(hex).convertSRGBToLinear().multiplyScalar(k == null ? 1 : k), toneMapped: false }); return m; }
  function soft(tex, hex, op) { return new T.MeshBasicMaterial({ map: tex, color: new T.Color(hex).convertSRGBToLinear(), transparent: true, opacity: op, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
  function overlay(o) { o.userData.overlay = true; o.castShadow = false; o.receiveShadow = false; o.raycast = function () {}; return o; }
  function bar(w, h, d, m, x, y, z, p) { var o = overlay(new T.Mesh(new T.BoxGeometry(w, h, d), m)); o.position.set(x, y, z); p.add(o); return o; }
  function plane(w, h, m, p) { var o = overlay(new T.Mesh(new T.PlaneGeometry(w, h), m)); p.add(o); return o; }

  function benchGlow(len, D, H, hex) {
    var g = new T.Group(); g.name = 'bench-glow';
    var sh = plane(len + 0.34, D + 0.34, soft(shadowTex(), 0x18222a, 0.9), g); sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.003, 0.02); sh.renderOrder = 0;
    bar(len - 0.06, 0.008, 0.01, emissive(hex, 1.05), 0, 0.016, D / 2 - 0.075, g);
    var w = plane(len + 0.1, 0.62, soft(washTex(), hex, 0.5), g); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.005, D / 2 - 0.07 + 0.31); w.renderOrder = 1;
    bar(len - 0.08, 0.005, 0.006, emissive(new T.Color(hex).lerp(new T.Color(0xffffff), 0.45).getHex(), 0.95), 0, H - 0.048, D / 2 + 0.004, g);
    return g;
  }
  function wallAccent(p, x, z, ry, h, hex) {
    var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0;
    var violet = hex === C.violet, k = violet ? 0.34 : 0.42; // half the earlier strength (violet a little lower); bench and wall-base glow stay the main accent
    bar(0.016, h, 0.008, emissive(hex, k), 0, 0.25 + h / 2, 0.006, g);
    var w = plane(0.95, h + 0.9, soft(wallTex(), hex, violet ? 0.1 : 0.12), g); w.position.set(0, 0.25 + h / 2, 0.004); w.renderOrder = 1;
    p.add(g); return g;
  }
  function cove(p, len, x, z, ry, hex) {
    var g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0;
    bar(len, 0.006, 0.008, emissive(hex, 0.8), 0, 0.022, 0.01, g);
    var w = plane(len, 0.5, soft(washTex(), hex, 0.26), g); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.004, 0.25 + 0.01); w.renderOrder = 1;
    p.add(g); return g;
  }
  function pool(p, x, z, w, d, hex, op) { var o = plane(w, d, soft(poolTex(), hex, op || 0.16), p); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.0045, z); o.renderOrder = 1; return o; }

  return { C: C, benchGlow: benchGlow, wallAccent: wallAccent, cove: cove, pool: pool };
})();
