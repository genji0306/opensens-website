window.DLKit = (function () {
  'use strict';
  var T = THREE, geos = {}, mats = {}, registry = {};

  function geo(key, make) { return geos[key] || (geos[key] = make()); }

  function std(name, o) {
    if (mats[name]) return mats[name];
    if (o.envMapIntensity == null) o.envMapIntensity = o.metalness > 0.9 ? 1.0 : 0.6;
    ['color', 'emissive'].forEach(function (k) { if (typeof o[k] === 'number') o[k] = new T.Color(o[k]).convertSRGBToLinear(); });
    return (mats[name] = new T.MeshStandardMaterial(o));
  }
  var M = {
    shell: function () { return std('shell', { color: 0xE9EBE7, roughness: 0.62, metalness: 0.0 }); },
    shellDark: function () { return std('shellDark', { color: 0xC9CDC8, roughness: 0.6 }); },
    graphite: function () { return std('graphite', { color: 0x25292A, roughness: 0.5, metalness: 0.1 }); },
    rubber: function () { return std('rubber', { color: 0x1D1F20, roughness: 0.95 }); },
    steel: function () { return std('steel', { color: 0xD3D7D6, roughness: 0.26, metalness: 1.0 }); },
    ceramic: function () { return std('ceramic', { color: 0xF2EEE4, roughness: 0.85 }); },
    glass: function () {
      return mats.glass || (mats.glass = new T.MeshPhysicalMaterial({ color: new T.Color(0x8FB3BA).convertSRGBToLinear(), roughness: 0.05, metalness: 0,
        transparent: true, opacity: 0.42, envMapIntensity: 1.6, depthWrite: false, side: T.DoubleSide }));
    },
    smoked: function () {
      return mats.smoked || (mats.smoked = new T.MeshPhysicalMaterial({ color: new T.Color(0x2A3438).convertSRGBToLinear(), roughness: 0.06, metalness: 0.2,
        transparent: true, opacity: 0.62, envMapIntensity: 1.4, depthWrite: false }));
    },
    liquid: function () { return std('liquid', { color: 0xA9CFE6, roughness: 0.15, transparent: true, opacity: 0.78 }); },
    powder: function () { return std('powder', { color: 0xE8E2D2, roughness: 0.95 }); },
    led: function () { return std('led', { color: 0x01A592, emissive: 0x01A592, emissiveIntensity: 1.4, roughness: 0.4 }); },
    hot: function () { return std('hot', { color: 0x40160A, emissive: 0xFF6A1F, emissiveIntensity: 0.0, roughness: 0.7 }); },
    screen: function () {
      if (mats.screen) return mats.screen;
      var c = document.createElement('canvas'); c.width = 256; c.height = 160;
      var g = c.getContext('2d');
      g.fillStyle = '#0E1719'; g.fillRect(0, 0, 256, 160);
      var gr = g.createLinearGradient(0, 0, 256, 160); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 160);
      var tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
      return (mats.screen = new T.MeshStandardMaterial({ map: tex, emissive: 0xFFFFFF, emissiveMap: tex, emissiveIntensity: 0.5, roughness: 0.15, envMapIntensity: 1.2 }));
    }
  };

  function rboxGeo(w, h, d, r, bev) {
    r = Math.min(r, w / 2 - 1e-4, d / 2 - 1e-4);
    bev = bev == null ? Math.min(r * 0.45, h * 0.2) : bev;
    return geo(['rb', w, h, d, r, bev].join('|'), function () {
      var x = w / 2 - bev, z = d / 2 - bev, q = Math.max(r - bev, 0.0004), s = new T.Shape();
      s.moveTo(-x + q, -z); s.lineTo(x - q, -z); s.quadraticCurveTo(x, -z, x, -z + q);
      s.lineTo(x, z - q); s.quadraticCurveTo(x, z, x - q, z); s.lineTo(-x + q, z);
      s.quadraticCurveTo(-x, z, -x, z - q); s.lineTo(-x, -z + q); s.quadraticCurveTo(-x, -z, -x + q, -z);
      var g = new T.ExtrudeGeometry(s, { depth: h - 2 * bev, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 6 });
      g.rotateX(-Math.PI / 2); g.translate(0, bev, 0);
      return g;
    });
  }
  function mesh(g, m, x, y, z, noShadow) {
    var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0);
    if (!noShadow && !m.transparent) { o.castShadow = true; o.receiveShadow = true; }
    return o;
  }
  function rbox(w, h, d, r, m, x, y, z) { return mesh(rboxGeo(w, h, d, r), m, x, y, z); }
  function box(w, h, d, m, x, y, z) {
    return mesh(geo(['bx', w, h, d].join('|'), function () { var g = new T.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; }), m, x, y, z);
  }

  function cyl(r, h, m, x, y, z, axis, r2) {
    var key = ['cy', r, r2 == null ? r : r2, h, axis || 'y'].join('|');
    var g = geo(key, function () {
      var c = new T.CylinderGeometry(r2 == null ? r : r2, r, h, 40);
      if (axis === 'x') c.rotateZ(Math.PI / 2); else if (axis === 'z') c.rotateX(Math.PI / 2); else c.translate(0, h / 2, 0);
      return c;
    });
    return mesh(g, m, x, y, z);
  }
  function lathe(key, pts, m) {
    return mesh(geo('la|' + key, function () { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), 48); }), m);
  }

  function panel(w, h, t, r, m, x, y, z) {
    var g = geo(['pn', w, h, t, r].join('|'), function () { var c = rboxGeo(w, t, h, r, Math.min(t * 0.35, 0.0012)).clone(); c.rotateX(Math.PI / 2); return c; });
    return mesh(g, m, x, y, z);
  }

  function feet(w, d, r, h) {
    r = r || 0.008; h = h || 0.006;
    var g = geo(['ft', r, h].join('|'), function () { var c = new T.CylinderGeometry(r, r * 0.9, h, 16); c.translate(0, h / 2, 0); return c; });
    var im = new T.InstancedMesh(g, M.rubber(), 4), mtx = new T.Matrix4(), i = 0;
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { mtx.makeTranslation(sx * (w / 2 - r * 1.8), 0, sz * (d / 2 - r * 1.8)); im.setMatrixAt(i++, mtx); }); });
    im.castShadow = true; return im;
  }

  function slots(n, sw, sh, pitch, m, vertical) {
    var g = geo(['sl', sw, sh].join('|'), function () { return new T.BoxGeometry(sw, sh, 0.0012); });
    var im = new T.InstancedMesh(g, m, n), mtx = new T.Matrix4();
    for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) * pitch; mtx.makeTranslation(vertical ? 0 : o, vertical ? o : 0, 0); im.setMatrixAt(i, mtx); }
    return im;
  }

  function grid(g, m, nx, nz, px, pz, y) {
    var im = new T.InstancedMesh(g, m, nx * nz), mtx = new T.Matrix4(), k = 0;
    for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) { mtx.makeTranslation((i - (nx - 1) / 2) * px, y, (j - (nz - 1) / 2) * pz); im.setMatrixAt(k++, mtx); }
    if (!m.transparent) im.castShadow = true;
    return im;
  }
  function vialGeo() { return geo('vial', function () { var c = new T.CylinderGeometry(0.0075, 0.0075, 0.04, 20, 1, true); c.translate(0, 0.02, 0); return c; }); }
  function vialFillGeo() { return geo('vialfill', function () { var c = new T.CylinderGeometry(0.0066, 0.0066, 0.016, 16); c.translate(0, 0.009, 0); return c; }); }
  function vialCapGeo() { return geo('vialcap', function () { var c = new T.CylinderGeometry(0.0082, 0.0082, 0.007, 20); c.translate(0, 0.0435, 0); return c; }); }

  function register(id, def) { registry[id] = def; }
  function build(id, size) {
    var def = registry[id], g = def ? def.build(api, size) : placeholder(size);
    g.name = id; g.userData.deviceId = id;
    return g;
  }

  function placeholder(size) {
    var g = new T.Group();
    g.add(rbox(size.w, size.h, size.d, Math.min(size.w, size.d, size.h) * 0.12, M.shell()));
    return g;
  }
  var api = { M: M, geo: geo, rbox: rbox, rboxGeo: rboxGeo, panel: panel, box: box, cyl: cyl, lathe: lathe, mesh: mesh, feet: feet, slots: slots, grid: grid,
    vialGeo: vialGeo, vialFillGeo: vialFillGeo, vialCapGeo: vialCapGeo, register: register, build: build, placeholder: placeholder, mats: mats };
  return api;
})();
