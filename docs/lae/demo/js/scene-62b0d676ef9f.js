
;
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


;
(function () {
  'use strict';
  var T = THREE, K = window.DLKit, KM = K.M;
  var DM = window.DarklabModels = window.DarklabModels || {};
  DM.COLORS = { canvas: 0xF4F5F2, ink: 0x424242, teal: 0x01A592, tealStrong: 0x018475, amber: 0xD99A00, red: 0xC0392B };
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  DM.lin = lin;
  function std(hex, rough, metal, extra) {
    var p = { color: lin(hex), roughness: rough, metalness: metal || 0, envMapIntensity: metal > 0.5 ? 1.0 : 0.6 }, k;
    for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) p[k] = extra[k];
    return new T.MeshStandardMaterial(p);
  }
  var M = {};

  M.shell = KM.shell(); M.shellWarm = KM.shellDark(); M.white = KM.shell();
  M.panel = KM.shellDark(); M.label = std(0xD8DBD6, 0.6, 0, { side: T.DoubleSide });
  M.grey = std(0x9DA2A1, 0.55); M.dark = KM.graphite(); M.darker = KM.rubber(); M.rubber = KM.rubber(); M.cap = KM.graphite();
  M.metal = KM.steel(); M.steel = KM.steel(); M.alu = std(0xC4C8CA, 0.42, 0.7);
  M.heat = KM.ceramic();

  M.glass = KM.glass(); M.quartz = KM.glass(); M.leadGlass = KM.smoked();
  M.glassEdge = std(0x6E9198, 0.12, 0, { transparent: true, opacity: 0.75, depthWrite: false });
  M.ptfe = std(0xF4F4EF, 0.55, 0, { transparent: true, opacity: 0.92 });
  M.tube = std(0xDDE3DF, 0.4, 0, { transparent: true, opacity: 0.85 });
  M.liquid = KM.liquid(); M.sample = KM.powder();

  M.lamp = std(0xC9CDC8, 0.35); M.lampOff = M.lamp;
  M.placeholder = std(0xDCDEDB, 0.85); M.placeholderEdge = new T.LineBasicMaterial({ color: lin(0x8A8F8D) });
  M.floor = std(0xBCBFB9, 0.92); M.bench = std(0xCED1CD, 0.75);

  M.tealPort = new T.MeshBasicMaterial({ color: lin(DM.COLORS.teal), transparent: true, opacity: 0.95 });
  M.tealFill = new T.MeshBasicMaterial({ color: lin(DM.COLORS.teal), transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide });
  M.highlight = new T.MeshBasicMaterial({ color: lin(DM.COLORS.teal), transparent: true, opacity: 0.85, side: T.DoubleSide });
  M.shadowCatcher = new T.ShadowMaterial({ opacity: 0.3 });
  M.envSky = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide });
  M.envPanel = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
  DM.M = M;

  DM.displayMaterial = function () { return KM.screen(); };
})();


;
(function () {
  'use strict';
  var T = THREE;
  var DM = window.DarklabModels = window.DarklabModels || {};

  DM.UNITS = 'mm';
  DM.ILLUSTRATIVE = { sizeSource: '', evidenceLevel: ''};
  DM.AXIS_NOTE = '';

  var M = DM.M;

  var G = {};
  function cached(key, make) { if (!G[key]) { G[key] = make(); } return G[key]; }
  DM.cached = cached;

  DM.rbox = function (w, h, d, r) {
    r = Math.max(0.05, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01));
    return cached('rb' + [w, h, d, r].join('_'), function () {
      var iw = w - 2 * r, id = d - 2 * r, rc = Math.min(r * 0.6, iw / 2 - 0.01, id / 2 - 0.01);
      rc = Math.max(rc, 0.01);
      var s = new T.Shape(), x = -iw / 2, y = -id / 2;
      s.moveTo(x + rc, y);
      s.lineTo(x + iw - rc, y); s.quadraticCurveTo(x + iw, y, x + iw, y + rc);
      s.lineTo(x + iw, y + id - rc); s.quadraticCurveTo(x + iw, y + id, x + iw - rc, y + id);
      s.lineTo(x + rc, y + id); s.quadraticCurveTo(x, y + id, x, y + id - rc);
      s.lineTo(x, y + rc); s.quadraticCurveTo(x, y, x + rc, y);
      var g = new T.ExtrudeGeometry(s, {
        depth: Math.max(0.01, h - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r,
        bevelSegments: 3, curveSegments: 4
      });
      g.rotateX(-Math.PI / 2);
      g.computeBoundingBox();
      var bb = g.boundingBox;
      g.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
      g.computeVertexNormals();
      return g;
    });
  };
  DM.box = function (w, h, d) { return cached('bx' + [w, h, d].join('_'), function () { return new T.BoxGeometry(w, h, d); }); };
  DM.cyl = function (rt, rb, h, seg, open) {
    seg = seg || 32;
    return cached('cy' + [rt, rb, h, seg, !!open].join('_'), function () { return new T.CylinderGeometry(rt, rb, h, seg, 1, !!open); });
  };
  DM.sphere = function (r, seg) { return cached('sp' + r + '_' + (seg || 16), function () { return new T.SphereGeometry(r, seg || 16, (seg || 16) * 0.75); }); };
  DM.torus = function (r, t, seg, arc) {
    return cached('to' + [r, t, seg, arc].join('_'), function () { return new T.TorusGeometry(r, t, 8, seg || 32, arc || Math.PI * 2); });
  };

  DM.mesh = function (geo, mat, x, y, z, parent) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    if (parent) { parent.add(m); }
    return m;
  };

  DM.block = function (parent, mat, w, h, d, x, y0, z, r) {
    var g = r ? DM.rbox(w, h, d, r) : DM.box(w, h, d);
    return DM.mesh(g, mat, x, y0 + h / 2, z, parent);
  };

  DM.post = function (parent, mat, r, h, x, y0, z, seg) {
    return DM.mesh(DM.cyl(r, r, h, seg || 24), mat, x, y0 + h / 2, z, parent);
  };

  DM.feet = function (parent, w, d, h, inset) {
    h = h || 4; inset = inset || Math.min(w, d) * 0.14;
    var r = Math.max(2, Math.min(w, d) * 0.06);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.post(parent, M.rubber, r, h, s[0] * (w / 2 - inset), 0, s[1] * (d / 2 - inset), 16);
    });
    return h;
  };

  DM.vents = function (parent, n, slotW, slotH, gap, cx, cy, z, depth) {
    var g = DM.rbox(slotW, slotH, depth || 1.2, Math.min(slotW, slotH) * 0.45);
    var x0 = cx - ((n - 1) * gap) / 2;
    for (var i = 0; i < n; i++) { DM.mesh(g, M.darker, x0 + i * gap, cy, z, parent).castShadow = false; }
  };

  var texCache = {};
  DM.displayTexture = function (lines, pxW, pxH) {
    var key = lines.join('|') + pxW + 'x' + pxH;
    if (texCache[key]) { return texCache[key]; }
    var c = document.createElement('canvas'); c.width = pxW; c.height = pxH;
    var g = c.getContext('2d');
    g.fillStyle = '#1B2224'; g.fillRect(0, 0, pxW, pxH);
    var grad = g.createLinearGradient(0, 0, 0, pxH);
    grad.addColorStop(0, 'rgba(255,255,255,0.07)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, pxW, pxH);
    var fs = Math.floor(pxH / (lines.length + 0.9));
    g.textBaseline = 'middle';
    lines.forEach(function (ln, i) {
      var px = Math.floor(i === 0 ? fs : fs * 0.72), wt = i === 0 ? '600 ' : '400 ';
      do {
        g.font = wt + px + 'px -apple-system, Helvetica, Arial, sans-serif';
        px -= 1;
      } while (px > 6 && g.measureText(ln).width > pxW * 0.86);
      g.fillStyle = i === 0 ? '#E6EEEA' : '#9FB0AC';
      g.fillText(ln, pxW * 0.07, fs * (i + 0.85));
    });
    var t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    texCache[key] = t;
    return t;
  };
  DM.display = function (parent, w, h, lines, x, y, z) {
    var bez = DM.mesh(DM.rbox(w + 4, h + 4, 1.6, 0.8), M.dark, x, y, z + 0.4, parent);
    bez.castShadow = false;
    var mat = DM.displayMaterial(lines, DM.displayTexture(lines, 256, Math.round(256 * h / w)));
    var plane = DM.mesh(DM.cached('pl' + w + '_' + h, function () { return new T.PlaneGeometry(w, h); }), mat, x, y, z + 1.25, parent);
    plane.castShadow = false;
    return plane;
  };

  DM.button = function (parent, r, x, y, z, mat) {
    var b = DM.mesh(DM.cyl(r, r * 1.08, r * 0.7, 20), mat || M.panel, x, y, z + r * 0.35, parent);
    b.rotation.x = Math.PI / 2;
    return b;
  };
  DM.knob = function (parent, r, len, x, y, z) {
    var k = DM.mesh(DM.cyl(r * 0.92, r, len, 28), M.dark, x, y, z + len / 2, parent);
    k.rotation.x = Math.PI / 2;
    var cap = DM.mesh(DM.cyl(r * 0.8, r * 0.8, 0.6, 28), M.grey, x, y, z + len + 0.2, parent);
    cap.rotation.x = Math.PI / 2;
    var tick = DM.mesh(DM.box(r * 0.14, r * 0.7, 0.6), M.white, x, y + r * 0.4, z + len + 0.55, parent);
    tick.castShadow = false;
    return k;
  };

  DM.lamp = function (parent, r, x, y, z) {
    var ring = DM.mesh(DM.cyl(r * 1.45, r * 1.45, 1, 20), M.dark, x, y, z + 0.5, parent);
    ring.rotation.x = Math.PI / 2;
    var lens = DM.mesh(DM.sphere(r, 16), M.lamp, x, y, z + 0.9, parent);
    lens.scale.z = 0.55;
    lens.userData.isLamp = true;
    return lens;
  };

  DM.portMarker = function (r) {
    var grp = new T.Group();
    var dashes = 10, arc = (Math.PI * 2 / dashes) * 0.55;
    var tg = DM.torus(r, Math.max(0.25, r * 0.09), 8, arc);
    for (var i = 0; i < dashes; i++) {
      var d = new T.Mesh(tg, M.tealPort);
      d.rotation.z = i * Math.PI * 2 / dashes;
      grp.add(d);
    }
    var disc = new T.Mesh(cached('pd' + r, function () { return new T.CircleGeometry(r * 0.82, 24); }), M.tealFill);
    grp.add(disc);
    var dot = new T.Mesh(DM.sphere(Math.max(0.3, r * 0.16), 10), M.tealPort);
    grp.add(dot);
    grp.userData.isPortMarker = true;
    return grp;
  };
  var DIRS = {
    'x+': [0, Math.PI / 2, 0], 'x-': [0, -Math.PI / 2, 0], 'y+': [-Math.PI / 2, 0, 0],
    'y-': [Math.PI / 2, 0, 0], 'z+': [0, 0, 0], 'z-': [0, Math.PI, 0]
  };

  DM.addPort = function (root, parent, id, pos, dir, r, stubLen) {
    var e = DIRS[dir];
    var holder = new T.Group();
    holder.position.set(pos[0], pos[1], pos[2]);
    holder.rotation.set(e[0], e[1], e[2]);
    parent.add(holder);
    stubLen = stubLen === undefined ? r * 1.1 : stubLen;
    if (stubLen > 0) {
      var nut = DM.mesh(DM.cyl(r * 0.62, r * 0.62, stubLen, 6), M.steel, 0, 0, stubLen / 2, holder);
      nut.rotation.x = Math.PI / 2;
    }
    var mk = DM.portMarker(r);
    mk.position.z = stubLen + 0.6;
    holder.add(mk);
    root.userData.portMarkers = root.userData.portMarkers || [];
    root.userData.portMarkers.push(mk);
    var rec = { id: id, position: 'UNKNOWN', drawn: 'marker' };
    root.userData.ports.push(rec);
    return rec;
  };

  DM.tubeAlong = function (parent, pts, radius, mat, seg) {
    var v = pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); });
    var curve = new T.CatmullRomCurve3(v, false, 'catmullrom', 0.2);
    var g = new T.TubeGeometry(curve, seg || Math.max(24, pts.length * 12), radius, 10, false);
    return DM.mesh(g, mat || M.tube, 0, 0, 0, parent);
  };

  DM.vial = function (parent, x, y0, z, r, h, fill, capped) {
    var capH = capped === false ? 0 : h * 0.16, gh = h - capH;
    var gl = DM.mesh(DM.cyl(r, r, gh, 20, true), M.glass, x, y0 + gh / 2, z, parent);
    gl.castShadow = false;
    DM.mesh(DM.cyl(r * 0.92, r * 0.92, 1, 20), M.glassEdge, x, y0 + 0.5, z, parent).castShadow = false;
    if (fill > 0) {
      var fh = (gh - 2) * fill;
      DM.mesh(DM.cyl(r * 0.86, r * 0.86, fh, 20), M.liquid, x, y0 + 1 + fh / 2, z, parent).castShadow = false;
    }
    if (capH > 0) { DM.mesh(DM.cyl(r * 1.04, r * 1.04, capH, 20), M.cap, x, y0 + gh + capH / 2, z, parent); }
  };

  DM.lathe = function (key, pts, seg) {
    return cached('la' + key, function () {
      return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 48);
    });
  };

  DM.base = function (meta) {
    var g = new T.Group();
    g.name = meta.slug;
    g.userData = {
      uid: 'darklab:asset:' + meta.slug,
      deviceClass: meta.deviceClass,
      size_mm: meta.size_mm.slice(),
      sizeSource: '',
      evidenceLevel: '',
      note: '',
      ports: [],
      portMarkers: []
    };
    if (meta.secondEvidence) { g.userData.secondEvidence = meta.secondEvidence; }
    if (meta.superseded) { g.userData.superseded = meta.superseded; }
    if (meta.candidate) { g.userData.candidate = meta.candidate; }
    return g;
  };

  DM.setPortsVisible = function (obj, on) {
    (obj.userData.portMarkers || []).forEach(function (m) { m.visible = on; });
  };
  DM.setActive = function (obj, on) {
    obj.traverse(function (o) { if (o.userData && o.userData.isLamp) { o.material = on ? M.tealPort : M.lamp; } });
  };

  DM.registry = [];
  DM.register = function (entry) { DM.registry.push(entry); DM.registry.sort(function (a, b) { return a.order - b.order; }); };
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, T = THREE;

  DM.feedBottle = function (opts) {
    opts = opts || {};
    var R = 35, H = 138;
    var g = DM.base({
      slug: 'feed-bottle',
      deviceClass: 'feed bottle (liquid reservoir)',
      size_mm: [70, 70, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});

    var prof = [[0, 0.5], [30, 0.5], [33.6, 1.4], [R, 4], [R, 86], [33.8, 93], [29.5, 101], [22, 107],
      [16.5, 111], [15.5, 113], [15.5, 121], [16.6, 122], [16.6, 125], [15.5, 126]];
    var glass = DM.mesh(DM.lathe('bottleOuter70', prof, 56), M.glass, 0, 0, 0, g);
    glass.renderOrder = 2;
    DM.mesh(DM.cyl(R - 0.8, R - 2.5, 4, 48), M.glassEdge, 0, 2.5, 0, g).castShadow = false;

    DM.mesh(DM.torus(R - 0.4, 0.5, 56), M.glassEdge, 0, 86, 0, g).rotation.x = Math.PI / 2;

    var lh = 62;
    var liq = DM.mesh(DM.cyl(R - 1.6, R - 1.6, lh, 48), M.liquid, 0, 4 + lh / 2, 0, g);
    liq.renderOrder = 1; liq.castShadow = false;
    DM.mesh(DM.torus(R - 2.2, 0.6, 48), M.glassEdge, 0, 4 + lh, 0, g).rotation.x = Math.PI / 2;

    for (var i = 1; i <= 6; i++) {
      var y = 12 + i * 11, long = i % 2 === 0;
      DM.mesh(DM.box(long ? 11 : 6, 0.7, 0.3), M.white, long ? 0 : 2.5, y, R + 0.2, g).castShadow = false;
    }

    var frost = new T.Mesh(DM.cached('bottleLabel70', function () {
      return new T.CylinderGeometry(R + 0.25, R + 0.25, 30, 32, 1, true, -0.55, 1.1);
    }), M.label);
    frost.position.set(0, 44, 0);
    frost.rotation.y = 0.95;
    g.add(frost);

    var capY = 116, capH = 18;
    DM.mesh(DM.cyl(19, 19, capH, 40), M.cap, 0, capY + capH / 2, 0, g);
    for (var k = 0; k < 20; k++) {
      var a = k / 20 * Math.PI * 2;
      var rib = DM.mesh(DM.box(1.2, capH - 3, 1), M.cap, Math.cos(a) * 19.2, capY + capH / 2, Math.sin(a) * 19.2, g);
      rib.rotation.y = -a; rib.castShadow = false;
    }
    DM.mesh(DM.cyl(14, 14, 1.5, 32), M.panel, 0, capY + capH + 0.75, 0, g);
    var top = capY + capH + 1.5;
    DM.post(g, M.panel, 3.6, H - top, -6.5, top, 0, 6);
    DM.post(g, M.panel, 3.6, H - top, 6.5, top, 0, 6);

    DM.addPort(g, g, 'liquid-out', [-6.5, H, 0], 'y+', 4.5, 0);
    DM.addPort(g, g, 'gas-in', [6.5, H, 0], 'y+', 4.5, 0);
    DM.tubeAlong(g, [[-6.5, top, 0], [-6.5, 90, 0], [-7.5, 30, 1.5], [-9, 6, 3]], 1.1, M.ptfe, 20);
    DM.tubeAlong(g, [[-6.5, H, 0], [-6.5, H + 10, 0], [-12, H + 18, -5], [-22, H + 21, -10]], 1.1, M.tube);
    DM.tubeAlong(g, [[6.5, H, 0], [6.5, H + 8, 0], [12, H + 15, -5], [22, H + 18, -10]], 1.1, M.tube);

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 1, fn: 'feedBottle', label: 'Feed bottle' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M;

  DM.mixer = function (opts) {
    opts = opts || {};
    var W = 140, D = 90, H = 70;
    var g = DM.base({
      slug: 'mixer-chip-holder',
      deviceClass: 'mixer (two-inlet mixing chip in holder)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});

    DM.feet(g, W, D, 3, 12);
    DM.mesh(DM.rbox(W, 8, D, 3), M.dark, 0, 3 + 4, 0, g);

    var sy = 11, sh = 32;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.post(g, M.metal, 4, sh, s[0] * (W / 2 - 14), sy, s[1] * (D / 2 - 14), 20);
    });

    var ly = sy + sh;
    DM.mesh(DM.rbox(W - 8, 6, D - 8, 2), M.alu, 0, ly + 3, 0, g);

    var cy = ly + 6;
    DM.mesh(DM.rbox(100, 4, 60, 0.6), M.glassEdge, 0, cy + 2, 0, g).castShadow = false;
    var pts = [], rows = 6;
    for (var i = 0; i < rows; i++) {
      var z = -18 + i * 7.2, xa = i % 2 === 0 ? -34 : 34, xb = -xa;
      pts.push([xa, cy + 2.2, z], [xb, cy + 2.2, z]);
    }
    DM.tubeAlong(g, pts, 0.9, M.liquid, 220).castShadow = false;

    DM.tubeAlong(g, [[-44, cy + 2.2, -26], [-38, cy + 2.2, -20], [-34, cy + 2.2, -18]], 0.9, M.liquid).castShadow = false;
    DM.tubeAlong(g, [[-44, cy + 2.2, -10], [-38, cy + 2.2, -16], [-34, cy + 2.2, -18]], 0.9, M.liquid).castShadow = false;

    var uy = cy + 4;
    DM.mesh(DM.rbox(W - 8, 6, 14, 2), M.alu, 0, uy + 3, D / 2 - 11, g);
    DM.mesh(DM.rbox(W - 8, 6, 14, 2), M.alu, 0, uy + 3, -(D / 2 - 11), g);
    DM.mesh(DM.rbox(24, 6, D - 36, 2), M.alu, -(W / 2 - 16), uy + 3, 0, g);
    DM.mesh(DM.rbox(24, 6, D - 36, 2), M.alu, W / 2 - 16, uy + 3, 0, g);

    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.post(g, M.dark, 6, 7, s[0] * (W / 2 - 14), uy + 6, s[1] * (D / 2 - 14), 16);
    });

    var fy = uy + 6;
    DM.addPort(g, g, 'inlet-A', [-(W / 2 - 16), fy, -12], 'y+', 5, 4);
    DM.addPort(g, g, 'inlet-B', [-(W / 2 - 16), fy, 12], 'y+', 5, 4);
    DM.addPort(g, g, 'outlet', [W / 2 - 16, fy, 0], 'y+', 5, 4);
    DM.tubeAlong(g, [[-(W / 2 - 16), fy + 4, -12], [-(W / 2 - 16), fy + 14, -12], [-W / 2 - 4, fy + 18, -22]], 1.6, M.tube);
    DM.tubeAlong(g, [[-(W / 2 - 16), fy + 4, 12], [-(W / 2 - 16), fy + 14, 12], [-W / 2 - 4, fy + 18, 22]], 1.6, M.tube);
    DM.tubeAlong(g, [[W / 2 - 16, fy + 4, 0], [W / 2 - 16, fy + 14, 0], [W / 2 + 4, fy + 18, 0]], 1.6, M.tube);

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 6, fn: 'mixer', label: 'Mixer' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M;

  DM.vialRack = function (opts) {
    opts = opts || {};
    var W = 210, D = 110, H = 95;
    var g = DM.base({
      slug: 'vial-rack-4x8',
      deviceClass: 'vial rack (32 positions)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});

    var cols = 8, rows = 4, px = 24, pz = 24, vr = 8.5, vh = 82;

    DM.mesh(DM.rbox(W, 4, D, 1.5), M.white, 0, 2, 0, g);
    DM.mesh(DM.rbox(W, 4, D, 1.5), M.white, 0, 30, 0, g);
    DM.mesh(DM.rbox(W, 5, D, 1.5), M.white, 0, 58, 0, g);
    [-1, 1].forEach(function (s) {
      DM.mesh(DM.rbox(5, 60, D, 1.5), M.white, s * (W / 2 - 2.5), 30, 0, g);
    });

    for (var i = 0; i < cols; i++) {
      for (var j = 0; j < rows; j++) {
        var x = -(cols - 1) * px / 2 + i * px, z = -(rows - 1) * pz / 2 + j * pz;
        DM.mesh(DM.torus(vr + 0.8, 0.7, 24), M.panel, x, 60.6, z, g).rotation.x = Math.PI / 2;
        var empty = (i === 6 && j === 1) || (i === 7) || (i === 5 && j === 3);
        if (empty) {
          DM.mesh(DM.cyl(vr + 0.2, vr + 0.2, 0.4, 20), M.darker, x, 60.7, z, g).castShadow = false;
        } else {
          DM.vial(g, x, 4, z, vr, vh + 9, i < 4 ? 0.55 - j * 0.07 : 0.3, true);
        }
      }
    }

    DM.mesh(DM.box(120, 8, 0.6), M.panel, 0, 58, D / 2 + 0.3, g).castShadow = false;

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 11, fn: 'vialRack', label: 'Vial rack' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, T = THREE;

  function syringe(g, x0, len, r, y, z) {

    var barrel = DM.mesh(DM.cyl(r, r, len, 40, true), M.glass, x0 + len / 2, y, z, g);
    barrel.rotation.z = Math.PI / 2; barrel.castShadow = false;
    var wall = DM.mesh(DM.cyl(r - 0.9, r - 0.9, len - 2, 40, true), M.glassEdge, x0 + len / 2, y, z, g);
    wall.rotation.z = Math.PI / 2; wall.castShadow = false;

    var lq = len * 0.6;
    var liq = DM.mesh(DM.cyl(r - 1.2, r - 1.2, lq, 32), M.liquid, x0 + 3 + lq / 2, y, z, g);
    liq.rotation.z = Math.PI / 2; liq.castShadow = false;

    var seal = DM.mesh(DM.cyl(r - 1, r - 1, 5, 32), M.rubber, x0 + 3 + lq + 2.5, y, z, g);
    seal.rotation.z = Math.PI / 2;

    for (var i = 0; i <= 10; i++) {
      var tk = DM.mesh(DM.box(0.5, 0.4, i % 5 === 0 ? 7 : 4), M.dark, x0 + 6 + i * (len - 12) / 10, y + r + 0.15, z + 2, g);
      tk.castShadow = false;
    }

    var cone = DM.mesh(DM.cyl(r * 0.35, r, 8, 32), M.glassEdge, x0 - 4, y, z, g);
    cone.rotation.z = Math.PI / 2;
    var hub = DM.mesh(DM.cyl(3, 3, 7, 6), M.steel, x0 - 11, y, z, g);
    hub.rotation.z = Math.PI / 2;

    DM.mesh(DM.rbox(3, r * 2 + 16, r * 2 + 4, 1), M.glassEdge, x0 + len + 1.5, y, z, g).castShadow = false;

    var rodLen = len * 0.4 + 26;
    var rod = DM.mesh(DM.box(rodLen, 6, 6), M.white, x0 + 3 + lq + 5 + rodLen / 2, y, z, g);
    rod.rotation.x = Math.PI / 4;
    var thumb = DM.mesh(DM.cyl(r, r, 3, 32), M.white, x0 + 3 + lq + 5 + rodLen + 1.5, y, z, g);
    thumb.rotation.z = Math.PI / 2;
    return x0 + 3 + lq + 5 + rodLen + 3;
  }

  DM.dosingPump = function (opts) {
    opts = opts || {};
    var W = 240, D = 208, H = 124, FOOT = 4;
    var g = DM.base({
      slug: 'dosing-pump-syringe',
      deviceClass: 'dosing pump (syringe drive)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D, FOOT, 22);

    var baseH = 66, top = FOOT + baseH;
    DM.mesh(DM.rbox(W, baseH, D, 8), M.shell, 0, FOOT + baseH / 2, 0, g);
    DM.mesh(DM.rbox(W + 0.6, 8, D + 0.6, 3), M.panel, 0, FOOT + 4, 0, g);

    var fz = D / 2 + 0.4, py = FOOT + 36;
    DM.mesh(DM.rbox(112, 46, 1.6, 0.8), M.shellWarm, 56, py, fz, g);
    DM.display(g, 58, 26, ['DOSING', 'READY'], 36, py + 4, fz + 0.6);
    [[78, py + 12], [92, py + 12], [78, py], [92, py], [78, py - 12], [92, py - 12]].forEach(function (p) {
      DM.button(g, 3.8, p[0], p[1], fz + 0.8, M.white);
    });
    DM.lamp(g, 2.1, 12, py - 15, fz + 0.6);

    DM.vents(g, 9, 3, 20, 7, -66, FOOT + 32, D / 2 + 0.2, 1.4);

    var deckY = top, deckH = 6, dTop = deckY + deckH, sy = dTop + 20, sz = -14;
    DM.mesh(DM.rbox(W - 20, deckH, 132, 3), M.dark, 0, deckY + deckH / 2, sz, g);

    [-68, -28].forEach(function (x) {
      DM.mesh(DM.rbox(14, 14, 34, 2), M.dark, x, dTop + 7, sz, g);
    });

    DM.mesh(DM.rbox(34, 5, 36, 2), M.alu, -48, sy + 13.5, sz, g);
    DM.post(g, M.steel, 1.6, 31, -62, dTop, sz + 13, 12);
    DM.post(g, M.steel, 1.6, 31, -34, dTop, sz + 13, 12);
    DM.post(g, M.dark, 6.5, 6, -48, sy + 16, sz, 20);
    var rodEnd = syringe(g, -92, 88, 11, sy, sz);

    [sz - 20, sz + 20].forEach(function (z) {
      var rodG = DM.mesh(DM.cyl(2.8, 2.8, 110, 16), M.metal, 52, sy - 5, z, g);
      rodG.rotation.z = Math.PI / 2;
    });
    var screw = DM.mesh(DM.cyl(3.6, 3.6, 110, 12), M.steel, 52, sy - 9, sz, g);
    screw.rotation.z = Math.PI / 2;

    var px = rodEnd + 8;
    DM.mesh(DM.rbox(16, 46, 58, 3), M.shellWarm, px, dTop + 23, sz, g);
    DM.mesh(DM.rbox(6, 26, 26, 1.5), M.dark, px - 9, sy, sz, g);

    DM.mesh(DM.rbox(24, 44, 64, 4), M.shellWarm, 106, dTop + 22, sz, g);
    DM.mesh(DM.rbox(26, 26, 36, 4), M.grey, 106, dTop + 13, sz + 48, g);

    DM.addPort(g, g, 'liquid-out', [-106.5, sy, sz], 'x-', 6.5, 3);
    DM.tubeAlong(g, [[-110, sy, sz], [-117, sy - 2, sz], [-122, sy - 12, sz + 8], [-124, sy - 22, sz + 20]], 1.5, M.tube);

    var sock = DM.mesh(DM.rbox(22, 12, 4, 1.2), M.dark, 66, FOOT + 36, -D / 2 - 1, g);
    sock.castShadow = false;
    DM.addPort(g, g, 'power-data', [66, FOOT + 36, -D / 2 - 3], 'z-', 6, 0);

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 3, fn: 'dosingPump', label: 'Dosing pump' });
})();


;
(function () {
  'use strict';
  var T = THREE, DM = window.DarklabModels, M = DM.M;
  function add(name, hex, rough, metal, extra) {
    if (M[name]) { return; }
    var p = { color: DM.lin(hex), roughness: rough, metalness: metal || 0 };
    for (var k in extra) { if (extra.hasOwnProperty(k)) { p[k] = extra[k]; } }
    M[name] = new T.MeshStandardMaterial(p);
  }
  add('cylBody', 0x9AA0A1, 0.5, 0.25);
  add('cylShoulder', 0x5E6466, 0.55, 0.2);
  add('strap', 0x2C2F31, 0.92);
  add('glove', 0x232526, 0.8);
  add('powder', 0xE8E3D4, 1);
  add('ceramic', 0xF3F0E7, 0.85);
  add('liner', 0xB9BEC0, 0.35, 0.8);
  add('dial', 0xF7F7F4, 0.5);
  add('window', 0x2A3438, 0.08, 0.1, { transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide });
})();


;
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


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2;
  DM.gasDetector = function (opts) {
    opts = opts || {};
    var compact = opts.variant === 'compact';
    var W = compact ? 80 : 130, D = compact ? 35.5 : 81, H = compact ? 120 : 209, zf = D / 2;
    var g = DM.base({
      slug: compact ? 'gas-detector-compact' : 'gas-detector-sensor-below',
      deviceClass: compact ? 'fixed gas detector (compact wall monitor)' : 'fixed gas detector (sensor below housing)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    g.userData.wallMounted = true;
    if (compact) {
      DM.block(g, M.shell, W, H, D - 1.6, 0, 0, -0.8, 5);
      DM.mesh(DM.rbox(W - 12, H - 14, 0.8, 0.4), M.shellWarm, 0, H / 2, zf - 1.2, g).castShadow = false;
      S.screen(g, 44, 22, 0, 86, zf);
      [-14, 0, 14].forEach(function (x) { S.led(g, 2.2, x, 60, zf); });
      DM.vents(g, 7, 2.4, 20, 6, 0, 30, zf - 1.1, 1.2);
      S.btn(g, 3.4, 26, 106, zf, M.panel, 1.4);
      S.socket(g, 5, 22, 0.6, -4, 'y');
      S.port(g, 'power-signal', [22, 0, -4], 'y-', 6);
    } else {
      var hy = 59, hh = H - hy;
      DM.block(g, M.shell, W, hh, D - 2, 0, hy, -1, 7);
      DM.mesh(DM.rbox(W - 18, hh - 18, 1, 0.5), M.shellWarm, 0, hy + hh / 2, zf - 1.5, g).castShadow = false;
      S.screen(g, 66, 34, 0, hy + 106, zf);
      [-24, 0, 24].forEach(function (x) { S.led(g, 3, x, hy + 68, zf); });
      DM.vents(g, 9, 3, 24, 7, 0, hy + 34, zf - 1.4, 1.2);

      S.ax(g, M.dark, 24, 14, 0, 52, 6, 'y', 32);
      S.ax(g, M.alu, 21, 40, 0, 25, 6, 'y', 32);
      S.ax(g, M.darker, 17, 5, 0, 2.5, 6, 'y', 32);
      S.ax(g, M.dark, 7, 14, 42, 52, -12, 'y', 6);
      S.port(g, 'gas-sensing-face', [0, 0, 6], 'y-', 12);
      S.port(g, 'power-signal', [42, 45, -12], 'y-', 6);
    }
    return S.finish(g, opts);
  };
  DM.gasDetectorCompact = function (opts) { opts = opts || {}; opts.variant = 'compact'; return DM.gasDetector(opts); };
  DM.register({ order: 26, fn: 'gasDetector', label: 'Gas detector, sensor below' });
  DM.register({ order: 27, fn: 'gasDetectorCompact', label: 'Gas detector, compact' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2;
  DM.crucible = function (opts) {
    opts = opts || {};
    var R = 25, H = 62, fill = opts.fill === undefined ? 0.4 : opts.fill;
    var g = DM.base({
      slug: 'crucible-quartz', deviceClass: 'crucible (quartz glass)', size_mm: [2 * R, 2 * R, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    var wall = DM.mesh(DM.lathe('crucible', [[0, 0], [21, 0], [25, 4], [25, 62], [22.8, 62], [22.8, 6], [19, 3.2], [0, 3.2]], 48), M.quartz, 0, 0, 0, g);
    wall.castShadow = false;
    var rim = DM.mesh(DM.torus(23.9, 1.1, 48), M.glassEdge, 0, 60.9, 0, g); rim.rotation.x = Math.PI / 2; rim.castShadow = false;
    S.ax(g, M.glassEdge, 20, 1.2, 0, 1.2, 0, 'y', 48);
    if (fill > 0) {
      var fh = (H - 8) * fill;
      S.ax(g, M.powder, 22.2, fh, 0, 3.4 + fh / 2, 0, 'y', 40);
      var heap = DM.mesh(DM.sphere(20, 24), M.powder, 0, 3.4 + fh, 0, g); heap.scale.y = 0.16;
    }
    return S.finish(g, opts);
  };
  DM.register({ order: 28, fn: 'crucible', label: 'Crucible' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2;
  DM.balance = function (opts) {
    opts = opts || {};
    var W = 220, D = 340, H = 330, FOOT = 8, zf = D / 2, top = FOOT + 62;
    var g = DM.base({
      slug: 'balance-precision', deviceClass: 'precision balance with draught shield', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D, FOOT, 24);
    DM.block(g, M.shell, W, 62, D - 3, 0, FOOT, -1.5, 10);
    DM.block(g, M.panel, W - 1, 7, D - 4, 0, FOOT + 1, -1.5, 3);

    DM.mesh(DM.rbox(W - 26, 44, 1.2, 0.6), M.dark, 0, FOOT + 31, zf - 2.4, g).castShadow = false;
    S.screen(g, 92, 26, -36, FOOT + 31, zf);
    [36, 58, 80].forEach(function (x) { S.btn(g, 7, x, FOOT + 31, zf, M.panel, 1.6); });
    S.ax(g, M.glassEdge, 7, 2, 88, top + 1, zf - 42, 'y', 20);

    var cw = 196, cd = 210, cz = -D / 2 + 8 + cd / 2, ch = 240, cy = top;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.block(g, M.panel, 8, ch, 8, s[0] * (cw / 2 - 4), cy, cz + s[1] * (cd / 2 - 4), 1.5);
    });
    DM.block(g, M.shell, cw, 10, cd, 0, cy + ch, cz, 3);
    [-1, 1].forEach(function (s) {
      DM.mesh(DM.box(cw - 16, ch, 2), M.glass, 0, cy + ch / 2, cz + s * (cd / 2 - 4), g).castShadow = false;
      DM.mesh(DM.box(2, ch, cd - 16), M.glass, s * (cw / 2 - 4), cy + ch / 2, cz, g).castShadow = false;
      DM.mesh(DM.rbox(4, 34, 12, 1.5), M.grey, s * (cw / 2 + 2), cy + 120, cz + 40, g);
    });
    DM.block(g, M.alu, cw - 20, 2, cd - 20, 0, cy, cz, 0);
    S.ax(g, M.steel, 6, 12, 0, cy + 8, cz, 'y', 16);
    S.ax(g, M.metal, 45, 3, 0, cy + 15.5, cz, 'y', 48);
    S.ax(g, M.dark, 10, 10, 0, H - 5, cz + 60, 'y', 24);
    S.socket(g, 8, 50, FOOT + 34, -D / 2 + 0.6, 'z');
    S.port(g, 'power-data', [50, FOOT + 34, -D / 2], 'z-', 9);
    return S.finish(g, opts);
  };
  DM.register({ order: 29, fn: 'balance', label: 'Balance' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, T = THREE;
  DM.dryingOven = function (opts) {
    opts = opts || {};
    var W = 700, D = 820, H = 720, FOOT = 30, P = 30, t = 55, bh = 660, bd = D - P, bz = -P / 2, zb = D / 2 - P, y0 = FOOT;
    var g = DM.base({
      slug: 'drying-oven', deviceClass: 'drying oven (sample charges)', size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.post(g, M.rubber, 24, FOOT, s[0] * (W / 2 - 70), 0, bz + s[1] * (bd / 2 - 70), 24);
    });

    [-1, 1].forEach(function (s) { DM.mesh(DM.rbox(t, bh, bd, 10), M.shell, s * (W / 2 - t / 2), y0 + bh / 2, bz, g); });
    DM.mesh(DM.rbox(W, t, bd, 10), M.shell, 0, y0 + bh - t / 2, bz, g);
    DM.mesh(DM.rbox(W, t, bd, 10), M.shell, 0, y0 + t / 2, bz, g);
    DM.mesh(DM.rbox(W, bh, t, 10), M.shell, 0, y0 + bh / 2, -D / 2 + t / 2, g);
    var iw = W - 2 * t;
    DM.mesh(DM.box(iw, bh - 2 * t, 2), M.liner, 0, y0 + bh / 2, -D / 2 + t + 1, g).castShadow = false;
    [-1, 1].forEach(function (s) {
      DM.mesh(DM.box(2, bh - 2 * t, bd - t), M.liner, s * (iw / 2 - 1), y0 + bh / 2, bz + t / 2, g).castShadow = false;
    });
    DM.mesh(DM.box(iw, 2, bd - t), M.liner, 0, y0 + t + 1, bz + t / 2, g).castShadow = false;
    [150, 300].forEach(function (y) {
      DM.mesh(DM.box(iw - 6, 5, bd - t - 60), M.metal, 0, y0 + t + y, bz + t / 2 - 10, g);
    });

    var cy = y0 + bh - 50, pf = zb + 14;
    DM.mesh(DM.rbox(W, 100, 14, 5), M.shellWarm, 0, cy, zb + 7, g);
    S.screen(g, 150, 56, -190, cy, pf + 1.6);
    S.knob(g, 22, 12, -40, cy, pf + 12.6);
    [40, 78].forEach(function (x) { S.btn(g, 11, x, cy, pf + 3, M.panel, 3); });
    S.led(g, 4, 130, cy, pf + 2.2);
    DM.mesh(DM.rbox(28, 44, 6, 2), M.darker, 270, cy, pf + 2.5, g);

    var dw = W - 8, dh = 545, dy = y0 + 8 + dh / 2, ww = 280, wh = 220, ds = 22;
    var piv = new T.Group(); piv.position.set(-W / 2 + 4, 0, zb); g.add(piv);
    var sw = (dw - ww) / 2, sh = (dh - wh) / 2;
    DM.mesh(DM.rbox(sw, dh, ds, 4), M.shell, sw / 2, dy, ds / 2, piv);
    DM.mesh(DM.rbox(sw, dh, ds, 4), M.shell, dw - sw / 2, dy, ds / 2, piv);
    DM.mesh(DM.rbox(ww, sh, ds, 4), M.shell, dw / 2, dy + wh / 2 + sh / 2, ds / 2, piv);
    DM.mesh(DM.rbox(ww, sh, ds, 4), M.shell, dw / 2, dy - wh / 2 - sh / 2, ds / 2, piv);
    DM.mesh(DM.box(ww, wh, 6), M.window, dw / 2, dy, ds / 2, piv).castShadow = false;
    DM.mesh(DM.rbox(iw - 10, dh - 70, 3, 1), M.rubber, dw / 2, dy, -1.6, piv).castShadow = false;
    DM.mesh(DM.box(ww + 2, wh + 2, 2.6), M.window, dw / 2, dy, -1.6, piv).castShadow = false;
    S.handle(piv, 280, dw - 46, dy, P, true, 9, 12);
    [150, 430].forEach(function (y) { S.ax(g, M.steel, 8, 60, -W / 2 + 10, y0 + y, zb + 9, 'y', 16); });
    if (opts.open) { piv.rotation.y = -1.9; }

    S.ax(g, M.steel, 45, 30, 180, y0 + bh + 15, -D / 2 + 150, 'y', 32);
    S.ax(g, M.darker, 39, 1, 180, H - 0.4, -D / 2 + 150, 'y', 32).castShadow = false;
    S.port(g, 'exhaust', [180, H, -D / 2 + 150], 'y+', 42);
    S.socket(g, 22, -250, y0 + 150, -D / 2 + 0.6, 'z');
    S.port(g, 'power', [-250, y0 + 150, -D / 2], 'z-', 26);
    return S.finish(g, opts);
  };
  DM.register({ order: 30, fn: 'dryingOven', label: 'Drying oven', openable: true });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, T = THREE;
  if (!M.amberGlass) {
    M.amberGlass = new T.MeshPhysicalMaterial({ color: DM.lin(0x8A5A2B), roughness: 0.12, metalness: 0, transparent: true, opacity: 0.72, side: T.DoubleSide });
  }
})();


;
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


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;

  DM.syringePumpModule = function (opts) {
    opts = opts || {};
    var W = 56, D = 310, H = 130, B = 96, zf = D / 2;
    var g = DM.base({
      slug: 'syringe-pump-module', deviceClass: 'syringe pump module (slim, one syringe)', size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    DM.block(g, M.shell, W, B, D, 0, 0, 0, 4);
    DM.mesh(DM.rbox(W - 8, B - 14, 1, 0.5), M.panel, 0, B / 2, zf - 0.6, g).castShadow = false;
    S.led(g, 2.2, 0, B - 22, zf);
    DM.block(g, M.alu, 44, 4, 250, 0, B, -10, 0);
    DM.block(g, M.dark, 42, 34, 18, 0, B, -112, 2);
    DM.block(g, M.dark, 42, 26, 14, 0, B, 20, 2);
    DM.block(g, M.dark, 42, 26, 14, 0, B, 118, 2);
    S.ax(g, M.steel, 2.5, 96, 0, B + 16, -55, 'z', 12);
    S.ax(g, M.glass, 9, 104, 0, B + 16, 62, 'z', 24).castShadow = false;
    S.ax(g, M.liquid, 7.4, 60, 0, B + 16, 82, 'z', 20).castShadow = false;
    S.ax(g, M.steel, 3, 14, 0, B + 16, 132, 'z', 12);
    S.port(g, 'liquid-out', [0, B + 16, 139], 'z+', 5);
    S.port(g, 'power-data', [0, 40, -zf], 'z-', 8);
    return Set3.done(g, opts);
  };

  DM.peristalticPump = function (opts) {
    opts = opts || {};
    var W = 180, D = 220, H = 160, F = 8, zb = 70;
    var g = DM.base({
      slug: 'peristaltic-pump', deviceClass: 'peristaltic pump (four channels)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D - 40, F, 22);
    DM.block(g, M.shell, W, H - F, 180, 0, F, -20, 8);
    DM.block(g, M.dark, 116, 92, 40, 28, 34, 90, 6);
    [-1.5, -0.5, 0.5, 1.5].forEach(function (i) {
      DM.block(g, M.panel, 22, 9, 36, 28 + i * 27, 126, 90, 2);
      S.ax(g, M.steel, 9, 1.2, 28 + i * 27, 80, 109.4, 'z', 16);
    });
    S.screen(g, 40, 28, -62, 112, zb);
    [-74, -62, -50].forEach(function (x) { S.btn(g, 4.5, x, 78, zb, M.panel, 1.5); });
    S.led(g, 2, -62, 56, zb);
    S.port(g, 'tubes-in', [0, 135, 90], 'y+', 12);
    S.port(g, 'tubes-out', [56, 135, 90], 'y+', 12);
    S.port(g, 'power-data', [0, 60, -D / 2], 'z-', 10);
    return Set3.done(g, opts);
  };

  DM.register({ order: 41, fn: 'syringePumpModule', label: 'Syringe pump module' });
  DM.register({ order: 42, fn: 'peristalticPump', label: 'Peristaltic pump' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;

  DM.receiverBottle = function (opts) {
    opts = opts || {};
    var g = DM.base({
      slug: 'receiver-bottle-amber', deviceClass: 'receiver bottle (amber glass, two-port cap)', size_mm: [50, 50, 105],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.mesh(DM.lathe('s3bottle', [[0, 0], [23, 0], [25, 2], [25, 60], [22, 70], [14, 80], [14, 84]], 48), M.amberGlass, 0, 0, 0, g).castShadow = false;
    S.ax(g, M.liquid, 23, 30, 0, 17, 0, 'y', 32).castShadow = false;
    S.ax(g, M.cap, 17, 16, 0, 92, 0, 'y', 32);
    [-7, 7].forEach(function (x) { S.ax(g, M.steel, 2.5, 5, x, 102.5, 0, 'y', 12); });
    S.port(g, 'liquid-in', [-7, 105, 0], 'y+', 4);
    S.port(g, 'vent', [7, 105, 0], 'y+', 4);
    return Set3.done(g, opts);
  };

  DM.wasteCanister = function (opts) {
    opts = opts || {};
    var W = 190, D = 150, H = 300;
    var g = DM.base({
      slug: 'waste-canister-5l', deviceClass: 'waste canister (5 litre, ported cap)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.block(g, M.ptfe, W, 250, D, 0, 0, 0, 18);
    DM.block(g, M.ptfe, 84, 22, 30, -42, 246, 0, 8);
    DM.block(g, M.darker, 60, 6, 31, -42, 250, 0, 2);
    S.ax(g, M.ptfe, 30, 22, 50, 259, 0, 'y', 32);
    S.ax(g, M.dark, 36, 24, 50, 282, 0, 'y', 32);
    [-12, 12].forEach(function (x) { S.ax(g, M.steel, 4, 6, 50 + x, 297, 0, 'y', 12); });
    DM.mesh(DM.box(10, 170, 0.6), M.glassEdge, 60, 125, D / 2 - 0.3, g).castShadow = false;
    S.port(g, 'waste-in', [38, H, 0], 'y+', 6);
    S.port(g, 'vent-filter', [62, H, 0], 'y+', 6);
    return Set3.done(g, opts);
  };

  DM.quartzBoat = function (opts) {
    opts = opts || {};
    var L = 80, W = 32, H = 14, t = 1.6;
    var g = DM.base({
      slug: 'quartz-boat', deviceClass: 'boat (quartz glass)', size_mm: [L, W, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    var q = function (w, h, d, x, y, z) { DM.mesh(DM.box(w, h, d), M.quartz, x, y, z, g).castShadow = false; };
    q(L - 2 * t, t, W - 2 * t, 0, t / 2, 0);
    q(L, H, t, 0, H / 2, W / 2 - t / 2); q(L, H, t, 0, H / 2, -W / 2 + t / 2);
    q(t, H, W - 2 * t, L / 2 - t / 2, H / 2, 0); q(t, H, W - 2 * t, -L / 2 + t / 2, H / 2, 0);
    DM.mesh(DM.box(L - 8, 5, W - 6), M.powder, 0, t + 2.5, 0, g);
    return Set3.done(g, opts);
  };

  DM.register({ order: 44, fn: 'receiverBottle', label: 'Receiver bottle' });
  DM.register({ order: 45, fn: 'wasteCanister', label: 'Waste canister' });
  DM.register({ order: 52, fn: 'quartzBoat', label: 'Quartz boat' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3, T = THREE;
  DM.centrifuge = function (opts) {
    opts = opts || {};
    var W = 320, D = 400, H = 240, F = 10, y1 = 160, zf = D / 2, cz = -10;
    var g = DM.base({
      slug: 'centrifuge-bench', deviceClass: 'bench centrifuge (six tubes)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D - 30, F, 34);
    DM.block(g, M.shell, W, y1 - F, 380, 0, F, cz, 24);
    DM.block(g, M.shellWarm, 290, 70, 20, 0, 24, zf - 10, 6);
    S.screen(g, 70, 30, -70, 60, zf);
    [0, 30, 60].forEach(function (x) { S.btn(g, 8, 20 + x, 60, zf, M.panel, 2); });
    S.led(g, 2.5, 115, 60, zf);
    S.ax(g, M.darker, 132, 2, 0, y1, cz, 'y', 48);
    S.ax(g, M.alu, 100, 30, 0, y1 + 16, cz, 'y', 48, 62);
    S.ax(g, M.steel, 16, 10, 0, y1 + 36, cz, 'y', 6);
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3;
      S.ax(g, M.cap, 13, 12, Math.cos(a) * 70, y1 + 30, cz + Math.sin(a) * 70, 'y', 16);
    }
    var piv = new T.Group(); piv.position.set(0, y1, -zf); g.add(piv);
    DM.block(piv, M.shellWarm, W, H - y1, 380, 0, 0, 190, 30);
    S.ax(piv, M.window, 46, 1, 0, H - y1 - 0.4, 190, 'y', 32).castShadow = false;
    DM.mesh(DM.rbox(70, 14, 8, 3), M.grey, 0, 22, 382, piv);
    Set3.pivot(piv);
    if (opts.open) { piv.rotation.x = -1.15; }
    S.port(g, 'power', [100, 70, -zf], 'z-', 12);
    return Set3.done(g, opts);
  };
  DM.register({ order: 46, fn: 'centrifuge', label: 'Centrifuge', openable: true });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;
  DM.filterStation = function (opts) {
    opts = opts || {};
    var W = 460, D = 140, H = 343, fx = -165, px = 110;
    var g = DM.base({
      slug: 'filter-station', deviceClass: 'vacuum filter set with vacuum pump', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});

    DM.mesh(DM.lathe('s3flask', [[0, 0], [62, 0], [65, 4], [65, 22], [22, 150], [22, 176]], 48), M.glass, fx, 0, 0, g).castShadow = false;
    DM.mesh(DM.lathe('s3filtrate', [[0, 2], [62, 2], [62, 22], [50, 58], [0, 58]], 40), M.liquid, fx, 0, 0, g).castShadow = false;
    S.ax(g, M.glass, 5, 30, fx + 40, 140, 0, 'x', 12).castShadow = false;
    S.ax(g, M.rubber, 23, 14, fx, 181, 0, 'y', 24);
    S.ax(g, M.glassEdge, 30, 26, fx, 201, 0, 'y', 32);
    S.ax(g, M.alu, 36, 10, fx, 218, 0, 'y', 32);
    DM.block(g, M.alu, 14, 8, 30, fx + 40, 214, 0, 2);
    DM.mesh(DM.cyl(38, 38, 120, 32, true), M.glass, fx, 283, 0, g).castShadow = false;
    S.ax(g, M.sample, 36, 30, fx, 240, 0, 'y', 32).castShadow = false;

    DM.block(g, M.dark, 240, 14, D, px, 0, 0, 3);
    S.ax(g, M.grey, 52, 130, px - 45, 68, 0, 'x', 32);
    S.ax(g, M.dark, 54, 14, px - 103, 68, 0, 'x', 32);
    DM.block(g, M.shell, 80, 116, 124, px + 72, 14, 0, 8);
    DM.block(g, M.darker, 82, 4, 100, px + 72, 96, 0, 0);
    [-32, 32].forEach(function (z) { S.ax(g, M.steel, 6, 14, px + 72, 137, z, 'y', 12); });
    [-70, 20].forEach(function (x) { DM.block(g, M.dark, 10, 34, 10, px + x, 122, 0, 2); });
    DM.block(g, M.dark, 110, 10, 22, px - 25, 150, 0, 4);
    DM.tubeAlong(g, [[fx + 55, 140, 0], [fx + 100, 150, 10], [px + 20, 190, 40], [px + 72, 170, 32], [px + 72, 144, 32]], 4, M.tube);
    S.port(g, 'slurry-in', [fx, H, 0], 'y+', 30);
    S.port(g, 'pump-exhaust', [px + 72, 144, -32], 'y+', 7);
    S.port(g, 'power', [px - 110, 68, 0], 'x-', 10);
    return Set3.done(g, opts);
  };
  DM.register({ order: 47, fn: 'filterStation', label: 'Filter station' });
})();


;
(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;

  DM.extractionArm = function (opts) {
    opts = opts || {};
    var W = 800, D = 240, H = 610, R = 37.5, cx = -340, hx = 280, yj = 560;
    var g = DM.base({
      slug: 'extraction-arm-bench', deviceClass: 'bench extraction arm', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.block(g, M.dark, 120, 20, 120, cx, 0, 0, 4);
    S.ax(g, M.dark, 46, 30, cx, 35, 0, 'y', 32);
    S.ax(g, M.ptfe, R, 470, cx, 285, 0, 'y', 32);
    S.ax(g, M.ptfe, R, 520, (cx + hx) / 2, yj, 0, 'x', 32);
    S.ax(g, M.ptfe, R, 130, hx, 455, 0, 'y', 32);
    [cx, hx].forEach(function (x) {
      S.ax(g, M.dark, 50, 92, x, yj, 0, 'z', 32);
      S.ax(g, M.steel, 14, 96, x, yj, 0, 'z', 6);
    });
    S.ax(g, M.dark, 42, 12, hx, 396, 0, 'y', 32);
    S.ax(g, M.glass, 120, 100, hx, 340, 0, 'y', 32, R).castShadow = false;
    DM.mesh(DM.torus(118.5, 1.5, 48), M.glassEdge, hx, 291.5, 0, g).rotation.x = Math.PI / 2;
    S.port(g, 'duct-out', [cx, 300, -R], 'z-', 34);
    S.port(g, 'capture', [hx, 290, 0], 'y-', 60);
    return Set3.done(g, opts);
  };

  DM.exhaustFan = function (opts) {
    opts = opts || {};
    var W = 300, D = 260, H = 330, ax = -20, ay = 160;
    var g = DM.base({
      slug: 'exhaust-fan-small', deviceClass: 'small exhaust fan (centrifugal, plastic housing)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.block(g, M.dark, W, 10, 240, 0, 0, 0, 2);
    DM.block(g, M.dark, 200, 24, 86, ax, 10, 5, 2);
    DM.block(g, M.dark, 96, 96, 70, ax, 10, -85, 2);
    S.ax(g, M.ptfe, 130, 90, ax, ay, 5, 'z', 48);
    S.ax(g, M.ptfe, 50, 80, ax, ay, 90, 'z', 32);
    S.ax(g, M.darker, 44, 1, ax, ay, 129.6, 'z', 32).castShadow = false;
    S.ax(g, M.grey, 60, 90, ax, ay, -85, 'z', 32);
    S.ax(g, M.dark, 62, 10, ax, ay, -122, 'z', 32);
    DM.block(g, M.ptfe, 80, 150, 80, 110, 180, 5, 3);
    DM.mesh(DM.box(68, 1, 68), M.darker, 110, H - 0.4, 5, g).castShadow = false;
    S.port(g, 'air-in', [ax, ay, D / 2], 'z+', 46);
    S.port(g, 'air-out', [110, H, 5], 'y+', 34);
    S.port(g, 'power', [ax, ay, -D / 2], 'z-', 12);
    return Set3.done(g, opts);
  };

  DM.register({ order: 50, fn: 'extractionArm', label: 'Extraction arm' });
  DM.register({ order: 51, fn: 'exhaustFan', label: 'Exhaust fan' });
})();


;
(function () {
  'use strict';
  DLKit.register('furnace', { standard: 'reference', build: function (K, size) {
    var T = THREE, M = K.M, g = new T.Group();
    var W = size.w, D = size.d, H = size.h;
    var FOOT = 0.008, GAP = 0.004, BASE = 0.150;
    var R = 0.150, CH_W = 0.40, CH_D = 2 * R;
    var lowH = H - FOOT - BASE - GAP - GAP - R;
    var seamY = FOOT + BASE + GAP + lowH + GAP / 2, front = D / 2;

    g.add(K.feet(W - 0.04, D - 0.04, 0.014, FOOT));
    g.add(K.rbox(W, BASE, D, 0.016, M.shell(), 0, FOOT, 0));
    g.add(K.rbox(CH_W - 0.01, GAP, CH_D - 0.01, 0.02, M.graphite(), 0, FOOT + BASE, 0));

    var py = FOOT + BASE / 2, zf = front + 0.002;
    g.add(K.panel(0.250, 0.098, 0.0025, 0.008, M.graphite(), -0.150, py, front - 0.0005));
    g.add(K.panel(0.096, 0.062, 0.0014, 0.004, M.rubber(), -0.205, py, zf));
    var scr = new T.Mesh(K.geo('tf-screen', function () { return new T.PlaneGeometry(0.088, 0.054); }), M.screen());
    scr.position.set(-0.205, py, zf + 0.0016); g.add(scr);
    g.add(K.cyl(0.0200, 0.0050, M.rubber(), -0.110, py - 0.008, zf + 0.0025, 'z'));
    g.add(K.cyl(0.0170, 0.0150, M.steel(), -0.110, py - 0.008, zf + 0.0100, 'z'));
    g.add(K.box(0.002, 0.010, 0.0008, M.graphite(), -0.110, py - 0.002, zf + 0.0175));
    g.add(K.panel(0.022, 0.012, 0.002, 0.004, M.shellDark(), -0.062, py + 0.022, zf));
    g.add(K.panel(0.022, 0.012, 0.002, 0.004, M.shellDark(), -0.062, py + 0.002, zf));
    g.add(K.cyl(0.0028, 0.0016, M.led(), -0.062, py - 0.024, zf + 0.0008, 'z'));
    g.add(K.panel(0.030, 0.044, 0.004, 0.005, M.rubber(), 0.055, py, front - 0.001));
    g.add(K.panel(0.020, 0.032, 0.003, 0.003, M.graphite(), 0.055, py, front + 0.003));
    var vent = K.slots(12, 0.0035, 0.070, 0.0105, M.graphite(), false); vent.position.set(0.195, py, front + 0.0004); g.add(vent);

    var y0 = FOOT + BASE + GAP;
    g.add(K.rbox(CH_W, lowH, CH_D, 0.022, M.shell(), 0, y0, 0));
    g.add(K.rbox(CH_W - 0.008, GAP, CH_D - 0.008, 0.02, M.graphite(), 0, y0 + lowH, 0));
    var lidG = K.geo('tf-lid', function () { var c = new T.CylinderGeometry(R, R, CH_W, 56, 1, false, 0, Math.PI); c.rotateZ(Math.PI / 2); return c; });
    g.add(K.mesh(lidG, M.shellDark(), 0, y0 + lowH + GAP, 0));

    [-1, 1].forEach(function (s) { g.add(K.cyl(0.062, 0.014, M.ceramic(), s * (CH_W / 2 + 0.004), seamY, 0, 'x')); });

    var a = 0.62, hy = seamY + R * Math.sin(a), hz = R * Math.cos(a);
    g.add(K.cyl(0.0065, 0.210, M.steel(), 0, hy + 0.014, hz + 0.022, 'x'));
    [-1, 1].forEach(function (s) {
      var st = K.cyl(0.0045, 0.030, M.steel(), s * 0.085, hy + 0.006, hz + 0.010, 'z'); st.rotation.x = -a * 0.6; g.add(st);
      g.add(K.box(0.022, 0.046, 0.007, M.steel(), s * 0.150, seamY - 0.023, R + 0.0005));
      g.add(K.box(0.026, 0.012, 0.010, M.graphite(), s * 0.150, seamY + 0.012, R));
      g.add(K.cyl(0.008, 0.050, M.steel(), s * 0.120, seamY, -R - 0.004, 'x'));
    });

    var CAPL = 0.030;
    g.add(K.cyl(0.0250, W - 2 * CAPL, M.glass(), 0, seamY, 0, 'x'));
    g.add(K.cyl(0.0210, CH_W + 0.02, M.hot(), 0, seamY, 0, 'x'));
    [-1, 1].forEach(function (s) {
      g.add(K.cyl(0.0330, CAPL, M.steel(), s * (W / 2 - CAPL / 2), seamY, 0, 'x'));
      g.add(K.cyl(0.0290, 0.010, M.graphite(), s * (W / 2 - CAPL - 0.005), seamY, 0, 'x'));
      var postH = seamY - 0.030 - (FOOT + BASE);
      g.add(K.box(0.010, postH, 0.040, M.steel(), s * (W / 2 - 0.060), FOOT + BASE, 0));
      g.add(K.cyl(0.0300, 0.012, M.steel(), s * (W / 2 - 0.060), seamY, 0, 'x'));
    });
    return g;
  } });
})();


;
'use strict';

DLKit.register('vessel',{standard:'simple',build(K,size){
  const body=new THREE.Group(),r=size.w/2,h=size.h;
  const band=(radius,base,height,material,top=radius)=>
    body.add(K.cyl(radius*r,height*h,material,0,base*h,0,null,top*r));
  band(.94,0,.06,K.M.graphite());
  band(1,.06,.035,K.M.steel());
  band(.94,.095,.68,K.M.glass());
  band(1,.775,.04,K.M.steel());
  band(.94,.815,.09,K.M.shell(),.48);
  band(.42,.905,.025,K.M.rubber());
  band(.49,.93,.07,K.M.graphite());
  return body;
}});


;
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


;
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


;
window.FloorMarks = (function () {
  'use strict';
  var T = THREE, TEAL = 'rgba(1,141,125,', arrowTex = null;

  function decal(canvas, w, d) {
    var tex = new T.CanvasTexture(canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.userData.overlay = true; m.renderOrder = 1; m.raycast = function () {};
    return m;
  }

  function zone(w, d, n, s) {
    var ppm = Math.min(110, 1024 / Math.max(w, d)), c = document.createElement('canvas');
    c.width = Math.round(w * ppm); c.height = Math.round(d * ppm);
    var g = c.getContext('2d'), lw = Math.max(2, s * 0.09 * ppm), W = c.width, H = c.height, r = s * 0.5 * ppm, pad = lw * 0.5 + 1;
    g.fillStyle = TEAL + '0.07)'; g.fillRect(0, 0, W, H);
    g.strokeStyle = TEAL + '0.85)'; g.lineWidth = lw; g.strokeRect(pad, pad, W - 2 * pad, H - 2 * pad);
    if (n == null || n === '') return decal(c, w, d);
    var cx = pad + lw + r, cy = H - pad - lw - r;
    g.fillStyle = TEAL + '1)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.font = '700 ' + Math.round(r * (String(n).length > 1 ? 0.9 : 1.25)) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), cx, cy + r * 0.06);
    return decal(c, w, d);
  }

  function arrow(len, wid) {
    if (!arrowTex) {
      var c = document.createElement('canvas'); c.width = 128; c.height = 64; var g = c.getContext('2d');
      g.fillStyle = TEAL + '0.85)'; g.beginPath();
      g.moveTo(4, 24); g.lineTo(84, 24); g.lineTo(84, 6); g.lineTo(124, 32); g.lineTo(84, 58); g.lineTo(84, 40); g.lineTo(4, 40); g.closePath(); g.fill();
      arrowTex = c;
    }
    return decal(arrowTex, len, wid);
  }

  function area(w, d, rgb, a) {
    var c = document.createElement('canvas'); c.width = 64; c.height = Math.max(8, Math.round(64 * d / w)); var g = c.getContext('2d');
    g.fillStyle = 'rgba(' + rgb + ',' + (a || 0.16) + ')'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = 'rgba(' + rgb + ',0.7)'; g.lineWidth = 2; g.strokeRect(1, 1, c.width - 2, c.height - 2);
    var m = decal(c, w, d); m.position.y = 0.008; m.renderOrder = 0; return m;
  }

  function signCanvas(code, name, dark) {
    var c = document.createElement('canvas'), H = 128, W = Math.round(H * 8.5);
    c.width = W; c.height = H; var g = c.getContext('2d');
    g.fillStyle = dark ? '#18211f' : '#f7f8f6'; g.fillRect(0, 0, W, H);
    var cw = code ? H * 1.25 : H * 0.16; g.fillStyle = '#018D7D'; g.fillRect(0, 0, cw, H);
    g.fillStyle = '#fff'; g.font = '700 ' + Math.round(H * 0.5) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (code) g.fillText(code, H * 0.625, H * 0.53);
    g.fillStyle = dark ? '#e8eeec' : '#1b2422'; g.textAlign = 'left'; g.font = '600 ' + Math.round(H * 0.36) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
    var t = name; var tx = code ? H * 1.5 : H * 0.42; while (g.measureText(t).width > W - tx - H * 0.05 && t.length > 4) t = t.slice(0, -2);
    g.fillText(t, tx, H * 0.53);
    return c;
  }

  function label(code, name, w) {
    var full = signCanvas(code, name), H = 128, g = full.getContext('2d'), d = g.getImageData(0, 0, full.width, H).data, end = H * 1.5;
    for (var x = full.width - 1; x > H * 1.5; x--) { var ink = false; for (var y = 30; y < 100; y += 2) { var i = (y * full.width + x) * 4; if (d[i] < 140) { ink = true; break; } } if (ink) { end = x; break; } }
    var W = Math.min(full.width, Math.round(end + H * 0.4)), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(full, 0, 0);
    var h = w / 8.5, m = decal(c, h * W / H, h); m.position.y = 0.016; m.renderOrder = 2; m.userData.w = h * W / H; return m; }
  function sign(code, name, w, dark) {
    var c = signCanvas(code, name, dark);
    var tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    var grp = new T.Group(), h = w / 8.5;
    var face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    face.position.z = 0.04; face.renderOrder = 3; face.material.polygonOffset = true; face.material.polygonOffsetFactor = -4; face.userData.overlay = true; face.raycast = function () {}; grp.add(face);
    var back = new T.Mesh(new T.BoxGeometry(w + 0.04, h + 0.04, 0.03), new T.MeshStandardMaterial({ color: 0x3a4442, roughness: 0.5, metalness: 0.5 }));
    back.raycast = function () {}; grp.add(back);
    grp.userData.sign = true; grp.userData.h = h; return grp;
  }
  return { zone: zone, arrow: arrow, area: area, sign: sign, label: label };
})();


;
window.LabModules = (function () {
  'use strict';
  var T = THREE, KM = window.DLKit.M;
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  function std(hex, r, m) { return new T.MeshStandardMaterial({ color: lin(hex), roughness: r, metalness: m || 0 }); }
  var M = {
    frame: std(0x8E979B, 0.36, 0.85), plateA: std(0x3C6E8F, 0.4, 0.15), plateB: std(0xC8CDCF, 0.42, 0.1), endPlate: std(0x2C3133, 0.45, 0.4),
    cab: std(0xBFC6C8, 0.4, 0.3), cabDark: std(0x363C3E, 0.5, 0.2), copper: std(0xB0794F, 0.32, 0.9),
    amber: new T.MeshStandardMaterial({ color: lin(0xC99A3E), roughness: 0.12, transparent: true, opacity: 0.55, depthWrite: false }),
    blue: new T.MeshStandardMaterial({ color: lin(0x6E9FBF), roughness: 0.12, transparent: true, opacity: 0.55, depthWrite: false })
  };
  function box(w, h, d, m, x, y, z, p) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = !m.transparent; o.receiveShadow = true; p.add(o); return o; }
  function cyl(r, h, m, x, y, z, p, axis, seg) {
    var o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 24), m);
    if (axis === 'x') { o.rotation.z = Math.PI / 2; o.position.set(x, y, z); } else if (axis === 'z') { o.rotation.x = Math.PI / 2; o.position.set(x, y, z); } else o.position.set(x, y + h / 2, z);
    o.castShadow = !m.transparent; o.receiveShadow = true; p.add(o); return o;
  }
  function plinth(w, d, g) { box(w, 0.05, d, M.frame, 0, 0, 0, g); [-1, 1].forEach(function (s) { box(0.04, 0.02, d - 0.04, KM.graphite(), s * (w / 2 - 0.05), -0.005, 0, g); }); }

  function ed() {
    var g = new T.Group(), n = 18, t = 0.016, L = n * t, H = 0.34, D = 0.32, y0 = 0.08;
    plinth(L + 0.3, D + 0.12, g);
    [-1, 1].forEach(function (s) { box(0.05, H + 0.06, D + 0.04, M.endPlate, s * (L / 2 + 0.025), y0 - 0.03, 0, g); box(0.04, y0, 0.06, M.frame, s * (L / 2 + 0.025), 0.05, 0, g); });
    for (var i = 0; i < n; i++) box(t * 0.86, H, D, i % 2 ? M.plateA : M.plateB, -L / 2 + t * (i + 0.5), y0, 0, g);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) { cyl(0.009, L + 0.16, KM.steel(), 0, y0 + H / 2 + q[0] * (H / 2 + 0.012), q[1] * (D / 2 + 0.012), g, 'x', 10); });
    [-1, 1].forEach(function (s) { cyl(0.018, 0.07, KM.steel(), s * (L / 2 + 0.085), y0 + H * 0.3, 0.06, g, 'x', 14); cyl(0.018, 0.07, KM.steel(), s * (L / 2 + 0.085), y0 + H * 0.75, -0.06, g, 'x', 14); });
    box(0.08, 0.03, 0.03, M.copper, -L / 2 - 0.02, y0 + H + 0.03, 0, g); box(0.08, 0.03, 0.03, M.copper, L / 2 + 0.02, y0 + H + 0.03, 0, g);
    return g;
  }

  function rdx() {
    var g = new T.Group(), W = 0.52, H = 0.62, D = 0.4;
    plinth(W + 0.06, D + 0.06, g);
    box(W, 0.06, D, M.cabDark, 0, 0.05, 0, g); box(W, 0.07, D, M.cabDark, 0, 0.05 + H - 0.07, 0, g);
    [-1, 1].forEach(function (s) { box(0.03, H - 0.13, D, M.cab, s * (W / 2 - 0.015), 0.11, 0, g); });
    box(W - 0.06, H - 0.13, 0.02, M.cab, 0, 0.11, -D / 2 + 0.01, g);
    [-0.1, 0.1].forEach(function (x, i) {
      cyl(0.055, H - 0.22, i ? M.blue : M.amber, x, 0.13, -0.02, g, null, 28);
      cyl(0.062, 0.025, KM.steel(), x, 0.12, -0.02, g, null, 28); cyl(0.062, 0.025, KM.steel(), x, H - 0.11, -0.02, g, null, 28);
    });
    var gl = box(W - 0.06, H - 0.13, 0.012, KM.glass(), 0, 0.11, D / 2 - 0.01, g); gl.renderOrder = 2;
    box(0.16, 0.08, 0.012, KM.screen ? KM.screen() : M.cabDark, W / 2 - 0.12, H - 0.03, D / 2 + 0.0, g);
    box(0.02, 0.2, 0.02, KM.steel(), -W / 2 + 0.06, 0.3, D / 2 + 0.012, g);
    return g;
  }

  function clmx() {
    var g = new T.Group(), W = 0.5, D = 0.34;
    plinth(W, D, g);
    [-1, 1].forEach(function (s) { box(0.025, 0.95, 0.025, M.frame, -0.1 + s * 0.09, 0.05, -0.1, g); });
    box(0.22, 0.025, 0.025, M.frame, -0.1, 0.98, -0.1, g);
    var col = cyl(0.05, 0.82, KM.glass(), -0.1, 0.12, 0.0, g, null, 28); col.renderOrder = 2;
    cyl(0.04, 0.6, M.amber, -0.1, 0.2, 0.0, g, null, 24);
    [0.22, 0.42, 0.62, 0.82].forEach(function (y) { cyl(0.056, 0.022, KM.steel(), -0.1, y, 0.0, g, null, 28); });
    cyl(0.06, 0.04, KM.graphite(), -0.1, 0.94, 0.0, g, null, 28); cyl(0.06, 0.07, KM.graphite(), -0.1, 0.05, 0.0, g, null, 28);
    var rv = cyl(0.08, 0.26, KM.glass(), 0.14, 0.05, 0.02, g, null, 28); rv.renderOrder = 2;
    cyl(0.07, 0.12, M.blue, 0.14, 0.06, 0.02, g, null, 24); cyl(0.084, 0.03, KM.graphite(), 0.14, 0.31, 0.02, g, null, 28);
    var hose = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-0.1, 0.1, 0.05), new T.Vector3(0.02, 0.06, 0.08), new T.Vector3(0.14, 0.36, 0.02)]), 16, 0.006, 6), KM.steel());
    hose.castShadow = true; g.add(hose);
    return g;
  }

  var GL = new T.MeshPhysicalMaterial ? new T.MeshPhysicalMaterial({ color: 0xF2F8F8, roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.28, depthWrite: false, envMapIntensity: 1.6 }) : KM.glass();
  var TUBE = std(0xE9EFEC, 0.35), PUMP = std(0xE6E9E7, 0.45, 0.05), PUMPD = std(0x2C3335, 0.5, 0.2), ROLL = std(0xA9B1B4, 0.3, 0.8);
  function liquid(hex) { return new T.MeshStandardMaterial({ color: lin(hex), roughness: 0.1, transparent: true, opacity: 0.7, depthWrite: false }); }
  function flask(x, z, h, hex, p, kind) {
    var r = h * 0.42, pts = kind === 'bottle'
      ? [[0, 0], [r, 0], [r, h * 0.72], [r * 0.45, h * 0.86], [r * 0.45, h], [0, h]]
      : [[0, 0], [r, 0], [r * 0.42, h * 0.72], [r * 0.24, h * 0.78], [r * 0.24, h], [0, h]];
    var v = pts.map(function (q) { return new T.Vector2(q[0], q[1]); });
    var shell = new T.Mesh(new T.LatheGeometry(v, 28), GL); shell.position.set(x, 0, z); shell.renderOrder = 2; p.add(shell);
    var lq = pts.slice(0, 3).map(function (q, i) { return new T.Vector2(q[0] * 0.92, i === 2 ? h * 0.42 : q[1] + 0.003); }); lq.push(new T.Vector2(0, h * 0.42));
    var core = new T.Mesh(new T.LatheGeometry(lq, 24), liquid(hex)); core.position.set(x, 0, z); p.add(core);
    cyl(r * 0.27, 0.02, KM.graphite(), x, h, z, p, null, 16);
    return new T.Vector3(x, h + 0.02, z);
  }
  function pump(x, z, p) {
    box(0.16, 0.12, 0.17, PUMP, x, 0, z, p); box(0.16, 0.012, 0.17, PUMPD, x, 0.12, z, p);
    cyl(0.048, 0.03, PUMPD, x - 0.02, 0.065, z + 0.1, p, 'z', 24);
    for (var i = 0; i < 3; i++) { var a = i * 2.094; cyl(0.01, 0.034, ROLL, x - 0.02 + Math.cos(a) * 0.03, 0.065 + Math.sin(a) * 0.03, z + 0.105, p, 'z', 10); }
    box(0.03, 0.02, 0.004, std(0x018D7D, 0.4), x + 0.05, 0.08, z + 0.087, p);
    return { inP: new T.Vector3(x - 0.075, 0.07, z + 0.11), outP: new T.Vector3(x + 0.035, 0.07, z + 0.11) };
  }
  var readTex = null;
  function readout(x, z, p) {
    if (!readTex) {
      var c = document.createElement('canvas'); c.width = 256; c.height = 160; var g2 = c.getContext('2d');
      g2.fillStyle = '#0f1a1b'; g2.fillRect(0, 0, 256, 160); g2.strokeStyle = 'rgba(120,200,190,.25)'; g2.lineWidth = 1;
      for (var k = 1; k < 4; k++) { g2.beginPath(); g2.moveTo(10, k * 36); g2.lineTo(246, k * 36); g2.stroke(); }
      g2.strokeStyle = '#3fd1bd'; g2.lineWidth = 4; g2.beginPath();
      for (var t = 0; t <= 236; t += 4) { var yy = 92 - 34 * Math.exp(-Math.pow((t - 120) / 38, 2)) + 6 * Math.sin(t / 13); if (t === 0) g2.moveTo(10, yy); else g2.lineTo(10 + t, yy); }
      g2.stroke(); g2.fillStyle = '#3fd1bd'; [0, 1, 2].forEach(function (k) { g2.fillRect(14 + k * 22, 132, 16, 12); });
      readTex = new T.CanvasTexture(c); readTex.encoding = T.sRGBEncoding;
    }
    box(0.2, 0.15, 0.13, PUMP, x, 0, z, p);
    var face = new T.Mesh(new T.PlaneGeometry(0.17, 0.106), new T.MeshBasicMaterial({ map: readTex, toneMapped: false }));
    face.position.set(x, 0.1, z + 0.068); face.rotation.x = -0.32; p.add(face);
    box(0.2, 0.02, 0.13, PUMPD, x, 0.15, z, p);
  }
  function tube(pts, p) {
    var m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.0055, 6), TUBE); m.castShadow = true; p.add(m);
  }

  function cell(body, hex, kind, side) {
    var g = new T.Group(); body.updateMatrixWorld(true); var b = new T.Box3().setFromObject(body), w = b.max.x - b.min.x;
    body.position.x = -(b.min.x + b.max.x) / 2 + (side ? 0.12 : -0.12); g.add(body);
    var bx0 = body.position.x + b.min.x, bx1 = body.position.x + b.max.x, W = w + 0.62;
    box(W, 0.012, 0.6, std(0xC9CFD1, 0.35, 0.6), 0, -0.012, 0.02, g);
    var fx = side ? bx0 - 0.2 : bx1 + 0.2, top = flask(fx, 0.14, 0.2, hex, g, kind);
    var pm = pump(fx, -0.16, g); readout(side ? bx1 + 0.02 : bx0 - 0.02, 0.2, g);
    tube([top, new T.Vector3(fx, 0.3, 0.02), pm.inP.clone().add(new T.Vector3(0, 0.05, 0.02)), pm.inP], g);
    tube([pm.outP, new T.Vector3(pm.outP.x + (side ? 0.05 : -0.05), 0.24, -0.02), new T.Vector3(side ? bx0 + 0.04 : bx1 - 0.04, 0.3, -0.04)], g);
    return g;
  }
  function edCell() { return cell(ed(), 0x7FB6D6, 'bottle', 1); }
  function rdxCell() { return cell(rdx(), 0xD8A54F, 'flask', 0); }
  function clmxCell() { return cell(clmx(), 0x9C7FC9, 'flask', 1); }

  function plate(code, name) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 128; var x = c.getContext('2d');
    x.fillStyle = '#1b2422'; x.fillRect(0, 0, 512, 128); var cw = code ? 150 : 22; x.fillStyle = '#018D7D'; x.fillRect(0, 0, cw, 128);
    x.fillStyle = '#fff'; x.font = '700 64px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; if (code) x.fillText(code, 75, 68);
    x.textAlign = 'left'; var fs = 56; x.font = '600 ' + fs + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; while (x.measureText(name).width > 512 - cw - 40 && fs > 30) { fs -= 2; x.font = '600 ' + fs + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; } x.fillText(name, cw + 24, 68);
    var tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    var g = new T.Group(), m = new T.Mesh(new T.PlaneGeometry(0.52, 0.13), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.userData.overlay = true; m.raycast = function () {}; g.add(m); g.userData.plate = true;
    return g;
  }
  return { ed: edCell, rdx: rdxCell, clmx: clmxCell, plate: plate, bareEd: ed, bareRdx: rdx, bareClmx: clmx };
})();


;
window.LabApparatus = (function () {
  'use strict';
  var T = THREE, KM = window.DLKit.M;
  function lin(h) { return new T.Color(h).convertSRGBToLinear(); }
  function std(h, r, m, x) { var o = { color: lin(h), roughness: r, metalness: m || 0 }; for (var k in (x || {})) o[k] = x[k]; return new T.MeshStandardMaterial(o); }
  function labGlass() {
    var g = new T.MeshPhysicalMaterial({ color: new T.Color(0x9FC2C8).convertSRGBToLinear(), roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03,
      transparent: true, opacity: 0.2, envMapIntensity: 1.8, depthWrite: false, side: T.DoubleSide });
    g.onBeforeCompile = function (sh) {
      sh.fragmentShader = sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
        'float labFres = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.2);\n' +
        'outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.58, 0.76, 0.8), labFres * 0.6) + vec3(0.06, 0.08, 0.08) * labFres + vec3(0.85, 0.92, 0.95) * pow(labFres, 5.0) * 0.7;\n' +
        'gl_FragColor = vec4(outgoingLight, clamp(diffuseColor.a + labFres * 0.62, 0.0, 0.9));');
    };
    g.customProgramCacheKey = function () { return 'labGlassFresnel2'; };
    g.userData.labGlass = true; return g;
  }
  var C = { process: 0x01A592, light: 0xE3B93C, heavy: 0x6FA8D6, feedH: 0x4F86D0, retH: 0xE0863A, carA: 0xD8A54F, carB: 0x7DBB62, yin: 0x7C9BB8, yout: 0x9C7FC9, pu: 0xE6C27A, pd: 0x2C5878 };
  var M = {
    glass: labGlass(), steel: KM.steel(), dark: KM.graphite(),
    alu: std(0xC3C8CB, 0.32, 0.85), white: std(0xF2F3F0, 0.5), drive: std(0xE4E7E8, 0.45, 0.05), drivePlate: std(0x9AA3A8, 0.4, 0.6),
    cap: std(0xD8332B, 0.45), lcd: new T.MeshBasicMaterial({ color: lin(0x1C2B24) }), lcdOn: new T.MeshBasicMaterial({ color: lin(0x48E08A) }),
    panel: std(0x2B3338, 0.5, 0.2), acrylic: new T.MeshPhysicalMaterial({ color: lin(0xDDE8EA), roughness: 0.08, transparent: true, opacity: 0.28, depthWrite: false }),
    fitting: std(0xE8E6DE, 0.45, 0.05), pumpBody: std(0x5B6469, 0.45, 0.3), pumpHead: std(0xC9CDCF, 0.3, 0.7), plateA: std(0x8E989E, 0.5, 0.3), plateB: std(0xE9ECEA, 0.6), yellow: std(0xF0C419, 0.5), warn: std(0x1F2427, 0.6)
  };
  var tubeMat = {}, liqMat = {};
  function tubeM(h) { return tubeMat[h] || (tubeMat[h] = new T.MeshPhysicalMaterial({ color: lin(h), roughness: 0.18, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.08, transparent: true, opacity: 0.86 })); }
  function liquid(h, op) { var k = h + '_' + (op || 0.82); if (!liqMat[k]) { liqMat[k] = new T.MeshPhysicalMaterial({ color: lin(h), roughness: 0.06, clearcoat: 0.6, transparent: true, opacity: op || 0.82, depthWrite: false }); liqMat[k].userData.liq = true; } return liqMat[k]; }
  var menMat = {};
  function meniscusM(m) { var k = m.uuid; if (!menMat[k]) { menMat[k] = new T.MeshPhysicalMaterial({ color: m.color.clone().lerp(new T.Color(1, 1, 1), 0.35), roughness: 0.04, clearcoat: 1, transparent: true, opacity: Math.min(0.95, m.opacity + 0.1), depthWrite: false }); } return menMat[k]; }

  function mesh(geo, m, parent, x, y, z) { var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !m.transparent; o.receiveShadow = true; if (parent) parent.add(o); return o; }
  function box(w, h, d, m, p, x, y, z) { return mesh(new T.BoxGeometry(w, h, d), m, p, x, (y || 0) + h / 2, z); }
  function cyl(r, h, m, p, x, y, z, r2, seg) {
    var o = mesh(new T.CylinderGeometry(r2 == null ? r : r2, r, h, seg || 20), m, p, x, (y || 0) + h / 2, z);
    if (m.userData && m.userData.liq && p && r > 0.012) {
      var men = mesh(new T.TorusGeometry(r * 0.97, Math.min(0.006, r * 0.08), 6, 32), meniscusM(m), p, x, (y || 0) + h - 0.001, z); men.rotation.x = Math.PI / 2; men.castShadow = false;
    }
    return o;
  }
  function rod(a, b, r, m, p) {
    var A = new T.Vector3().fromArray(a), B = new T.Vector3().fromArray(b), d = B.clone().sub(A), o = mesh(new T.CylinderGeometry(r, r, d.length(), 10), m, p);
    o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o;
  }
  function port(p, x, y, z, axis) {
    var g = new T.Group(); cyl(0.007, 0.03, M.glass, g, 0, 0, 0); cyl(0.0105, 0.016, M.cap, g, 0, 0.022, 0);
    if (axis === 'x') g.rotation.z = -Math.PI / 2; else if (axis === '-x') g.rotation.z = Math.PI / 2; else if (axis === 'z') g.rotation.x = Math.PI / 2;
    g.position.set(x, y, z); g.userData.port = true; p.add(g); return g;
  }

  var spinners = [], lamps = [], sleeves = [], routing = [], swaps = [], walls = [];
  var sleeveTex = null;
  function sleeveTexture() {
    if (sleeveTex) return sleeveTex;
    var c = document.createElement('canvas'); c.width = 64; c.height = 4; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.86, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 4); sleeveTex = new T.CanvasTexture(c); sleeveTex.wrapS = T.RepeatWrapping; return sleeveTex;
  }

  function tube(p, pts, hex, circuit, r) {
    var curve = new T.CatmullRomCurve3(pts.map(function (a) { return new T.Vector3().fromArray(a); }), false, 'centripetal');
    var len = curve.getLength(), segs = Math.max(8, Math.round(len * 60)), rr = r || 0.0062;
    var t = mesh(new T.TubeGeometry(curve, segs, rr, 12, false), tubeM(hex), p); t.castShadow = true;
    [0, 1].forEach(function (u) {
      var f = mesh(new T.CylinderGeometry(rr * 1.9, rr * 1.9, 0.016, 12), M.fitting, p), tg = curve.getTangentAt(u);
      f.position.copy(curve.getPointAt(u)).addScaledVector(tg, u ? -0.008 : 0.008); f.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tg);
      var nut = mesh(new T.CylinderGeometry(rr * 2.5, rr * 2.5, 0.007, 6), M.fitting, p); nut.position.copy(f.position).addScaledVector(tg, u ? 0.009 : -0.009); nut.quaternion.copy(f.quaternion);
    });
    if (circuit) {
      var geo = new T.TubeGeometry(curve, segs, rr * 1.45, 6, false), uv = geo.attributes.uv;
      for (var i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 0.08);
      var m = new T.MeshBasicMaterial({ color: lin(hex), map: sleeveTexture(), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9 });
      var s = new T.Mesh(geo, m); s.userData.overlay = true; s.renderOrder = 4; s.raycast = function () {}; s.userData.circuit = circuit; p.add(s); sleeves.push(s);
    }
    return t;
  }
  function lamp(p, x, y, z, circuit) { var l = mesh(new T.SphereGeometry(0.008, 10, 8), new T.MeshBasicMaterial({ color: 0x3A4246 }), p, x, y, z); l.userData.circuit = circuit; lamps.push(l); return l; }
  function drive(p, x, y, z, circuit) {
    var g = new T.Group(); g.position.set(x, y, z); p.add(g);
    box(0.07, 0.1, 0.085, M.drive, g, 0, 0.03, 0); box(0.072, 0.012, 0.087, M.drivePlate, g, 0, 0.03, 0);
    box(0.036, 0.016, 0.002, M.lcd, g, 0, 0.1, 0.0435).castShadow = false; lamp(g, 0.025, 0.08, 0.044, circuit);
    cyl(0.009, 0.03, M.steel, g, 0, 0, 0);
    return g;
  }
  function shaft(p, x, yTop, yBot, z, rImp) {
    var s = new T.Group(); s.position.set(x, yBot, z); p.add(s);
    cyl(0.0035, yTop - yBot, M.steel, s, 0, 0, 0);
    for (var i = 0; i < 2; i++) { var b = box(rImp * 2, 0.012, 0.004, M.steel, s, 0, 0.012, 0); b.rotation.y = i * Math.PI / 2; b.rotation.x = 0.5; }
    cyl(rImp * 0.45, 0.004, M.steel, s, 0, 0.03, 0);
    spinners.push(s); return s;
  }

  function mill() {
    var g = new T.Group();
    box(0.52, 0.5, 0.48, M.white, g, 0, 0, 0); box(0.5, 0.06, 0.46, M.dark, g, 0, 0.5, 0);
    box(0.34, 0.26, 0.01, M.acrylic, g, -0.04, 0.16, 0.245); box(0.36, 0.28, 0.006, M.drivePlate, g, -0.04, 0.15, 0.238);
    cyl(0.07, 0.1, M.steel, g, -0.1, 0.18, 0.06); cyl(0.07, 0.1, M.steel, g, 0.03, 0.18, 0.06);
    box(0.1, 0.2, 0.01, M.panel, g, 0.2, 0.2, 0.245); lamp(g, 0.2, 0.36, 0.252, 2); box(0.06, 0.03, 0.004, M.lcd, g, 0.2, 0.28, 0.25);
    return g;
  }
  function doser() {
    var g = new T.Group();
    box(0.44, 0.03, 0.4, M.dark, g, 0, 0, 0); box(0.44, 0.5, 0.4, M.acrylic, g, 0, 0.03, 0);
    [-1, 1].forEach(function (s) { box(0.015, 0.5, 0.015, M.alu, g, s * 0.21, 0.03, 0.19); box(0.015, 0.5, 0.015, M.alu, g, s * 0.21, 0.03, -0.19); });
    box(0.44, 0.015, 0.4, M.alu, g, 0, 0.53, 0);
    mesh(new T.CylinderGeometry(0.06, 0.018, 0.12, 18), M.steel, g, 0, 0.38, -0.04); cyl(0.015, 0.1, M.steel, g, 0.04, 0.27, -0.04).rotation.z = Math.PI / 2;
    box(0.14, 0.04, 0.14, M.white, g, 0.09, 0.03, 0.04); cyl(0.05, 0.004, M.steel, g, 0.09, 0.07, 0.04); cyl(0.014, 0.05, M.glass, g, 0.09, 0.074, 0.04);
    lamp(g, -0.17, 0.48, 0.2, 3); return g;
  }
  function carousel(n, cap) {
    var g = new T.Group(); cyl(0.13, 0.05, M.dark, g, 0, 0, 0); var plate = new T.Group(); plate.position.y = 0.05; g.add(plate);
    cyl(0.12, 0.012, M.white, plate, 0, 0, 0);
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, x = Math.cos(a) * 0.09, z = Math.sin(a) * 0.09; cyl(0.011, 0.045, M.glass, plate, x, 0.012, z); cyl(0.012, 0.012, cap || M.cap, plate, x, 0.057, z); }
    g.userData.rotor = plate; return g;
  }
  function conditioner() {
    var g = new T.Group();
    box(0.42, 0.06, 0.32, M.steel, g, 0, 0, 0); box(0.06, 0.62, 0.06, M.dark, g, -0.16, 0.06, -0.1);
    var ves = cyl(0.085, 0.26, M.glass, g, 0, 0.06, 0); ves.castShadow = false;
    cyl(0.08, 0.15, liquid(0xD9C9A0), g, 0, 0.065, 0);
    cyl(0.095, 0.02, M.steel, g, 0, 0.32, 0); drive(g, 0, 0.36, 0, 4); shaft(g, 0, 0.36, 0.09, 0, 0.04);
    [-0.05, 0.05].forEach(function (x) { port(g, x, 0.34, 0.04); });
    [[0.02, -0.12], [0.11, 0.0]].forEach(function (b) { cyl(0.025, 0.07, M.glass, g, b[0] + 0.15, 0.06, b[1]); cyl(0.026, 0.02, M.cap, g, b[0] + 0.15, 0.13, b[1]); });
    var pn = box(0.16, 0.12, 0.012, M.panel, g, 0.12, 0.42, -0.1); pn.rotation.x = -0.2; box(0.13, 0.08, 0.002, M.lcdOn, g, 0.12, 0.44, -0.093).rotation.x = -0.2;
    return g;
  }

  var ifaceM = std(0x1E2629, 0.4, 0.1), cellReg = {}, hlSel = new T.MeshBasicMaterial({ color: lin(0x01A592), depthTest: false, transparent: true, opacity: 0.95 }),
    hlRcv = new T.MeshBasicMaterial({ color: lin(0xF0C419), depthTest: false, transparent: true, opacity: 0.95 });
  function lay(m) { m.renderOrder = 3; return m; }
  function iface(p, r, y) { var d = mesh(new T.CylinderGeometry(r * 1.02, r * 1.02, 0.003, 24), ifaceM, p, 0, y, 0); d.castShadow = false; return d; }
  function flowArrow(p, pts, hex) {
    var cv = new T.CatmullRomCurve3(pts.map(function (a) { return new T.Vector3().fromArray(a); }), false, 'catmullrom', 0.2), q = cv.getPointAt(0.5), tg = cv.getTangentAt(0.5);
    var c = mesh(new T.ConeGeometry(0.011, 0.026, 10), std(hex, 0.4), p); c.position.copy(q); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tg); c.castShadow = false; return c;
  }
  function ftube(p, pts, hex, circuit) { tube(p, pts, hex, circuit); flowArrow(p, pts, hex); (p.userData.tubeEnds = p.userData.tubeEnds || []).push([pts[0], pts[pts.length - 1]]); }
  function regCell(id, g, r, y) {
    var a = mesh(new T.TorusGeometry(r, 0.0045, 6, 32), hlSel, g, 0, y, 0); a.rotation.x = Math.PI / 2; a.visible = false; a.renderOrder = 12; a.castShadow = false; a.raycast = function () {};
    var b = mesh(new T.TorusGeometry(r * 1.12, 0.0035, 6, 32), hlRcv, g, 0, y, 0); b.rotation.x = Math.PI / 2; b.visible = false; b.renderOrder = 12; b.castShadow = false; b.raycast = function () {};
    cellReg[id] = { g: g, sel: a, rcv: b };
  }
  function markCells(m) { Object.keys(cellReg).forEach(function (k) { var c = cellReg[k]; c.sel.visible = (m || {})[k] === 'sel'; c.rcv.visible = (m || {})[k] === 'rcv'; }); }
  function cellAt(id, off) { var c = cellReg[id]; if (!c) return null; c.g.updateMatrixWorld(true); return c.g.localToWorld(new T.Vector3().fromArray(off || [0, 0, 0])).toArray(); }

  var SX_W = 1.18, SX_D = 0.42;
  function flaskCell(p, x, y, z, ph1, ph2, circuit) {
    var g = new T.Group(); g.position.set(x, y, z); p.add(g);
    var F = FILL.rA, sh = mesh(new T.LatheGeometry([[0, -0.2], [0.02, -0.2], [0.03, -0.17], [0.03, -0.06], [0.055, -0.03], [0.055, 0.14], [0.058, 0.15], [0, 0.15]].map(function (a) { return new T.Vector2(a[0], a[1]); }), 24), M.glass, g);
    sh.castShadow = false; sh.renderOrder = 2;
    mesh(new T.TorusGeometry(0.056, 0.003, 6, 32), M.glass, g, 0, F.top, 0).rotation.x = Math.PI / 2;

    fluid(g, 0.052, -0.03, F.fs, MIXHEX, 'cloudy'); fluid(g, 0.044, F.mix0, -0.03, MIXHEX, 'cloudy', 0.051);
    surface(g, 0.052, F.fs, MIXHEX);
    fluid(g, 0.0275, F.ifc, -0.06, ph1, 'clear'); fluid(g, 0.0275, -0.06, F.mix0, ph1, 'clear', 0.044);
    fluid(g, 0.0275, -0.17, F.ifc, ph2, 'clear'); fluid(g, 0.021, F.leg0, -0.17, ph2, 'clear', 0.0275);
    lay(iface(g, 0.0275, F.ifc));
    mesh(new T.TorusGeometry(0.06, 0.006, 6, 24), M.drivePlate, g, 0, 0.136, 0).rotation.x = Math.PI / 2;
    rod([0, 0.136, -0.06], [0, 0.16, -0.09], 0.004, M.steel, g); box(0.02, 0.03, 0.02, M.drivePlate, g, 0, 0.145, -0.09);
    cyl(0.006, 0.03, M.glass, g, 0, -0.23, 0); box(0.022, 0.008, 0.008, M.cap, g, 0, -0.215, 0);

    drive(g, 0, 0.2, 0, circuit); shaft(g, 0, 0.21, 0.005, 0, 0.034);
    return g;
  }

  var gradMat = {};
  function shadeGeo(geo, hex, lo, hi) {
    var c0 = lin(hex).clone().multiplyScalar(lo), c1 = lin(hex).clone().multiplyScalar(hi), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    geo.computeBoundingBox(); var y0 = geo.boundingBox.min.y, y1 = geo.boundingBox.max.y;
    for (var i = 0; i < pos.count; i++) { var t = (pos.getY(i) - y0) / Math.max(1e-6, y1 - y0), c = c0.clone().lerp(c1, t); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); return geo;
  }
  function fluidM(kind) {
    if (!gradMat[kind]) gradMat[kind] = new T.MeshPhysicalMaterial(kind === 'cloudy'
      ? { vertexColors: true, roughness: 0.8, clearcoat: 0.1, transparent: true, opacity: 0.9, depthWrite: false }
      : { vertexColors: true, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.74, depthWrite: false });
    return gradMat[kind];
  }
  function fluid(p, r, y0, y1, hex, kind, rTop) {
    var geo = shadeGeo(new T.CylinderGeometry(rTop == null ? r : rTop, r, y1 - y0, 28), hex, kind === 'cloudy' ? 0.9 : 0.8, kind === 'cloudy' ? 1.02 : 1.06);
    var m = mesh(geo, fluidM(kind), p, 0, (y0 + y1) / 2, 0); m.renderOrder = 3; m.castShadow = false; return m;
  }
  function surface(p, r, y, hex) {
    var men = mesh(new T.TorusGeometry(r * 0.96, Math.min(0.005, r * 0.09), 6, 32), meniscusM(liquid(hex, 0.8)), p, 0, y - 0.001, 0); men.rotation.x = Math.PI / 2; men.castShadow = false; men.renderOrder = 4;
    var top = mesh(new T.CircleGeometry(r * 0.97, 28), new T.MeshBasicMaterial({ color: lin(hex).clone().lerp(new T.Color(1, 1, 1), 0.5), transparent: true, opacity: 0.35, depthWrite: false }), p, 0, y, 0);
    top.rotation.x = -Math.PI / 2; top.renderOrder = 4; return men;
  }
  function sideArm(p, x0, xa, yFrom, yLip, hex) {
    var pts = [[x0, yFrom, 0], [xa, yFrom, 0], [xa, yLip, 0], [xa + Math.sign(xa) * 0.012, yLip, 0]];
    for (var i = 0; i < pts.length - 1; i++) { rod(pts[i], pts[i + 1], 0.0062, M.glass, p).renderOrder = 2; var f = rod(pts[i], pts[i + 1], 0.0042, fluidM('clear'), p); f.renderOrder = 3;
      shadeGeo(f.geometry, hex, 0.9, 1.05); }
  }
  var SXP = { lipX: 0.086, inX: 0.07, inY: 0.04, feedY: 0.075, hvX: 0.045, hvY: -0.165 };
  function sxOut(c, s) { sideArm(c, s * 0.026, s * 0.062, -0.07, FILL.rA.out, C.pu); port(c, s * 0.074, FILL.rA.out, 0, s > 0 ? 'x' : '-x'); }
  function sxIn(c, s, y) { port(c, s * 0.055, y == null ? SXP.inY : y, 0, s > 0 ? 'x' : '-x'); }
  function sxHeavy(c, s) { port(c, s * 0.03, SXP.hvY, 0, s > 0 ? 'x' : '-x'); }
  function sxWire(g, order, z) {
    var L = FILL.rA.out;
    for (var k = 0; k < order.length - 1; k++) {
      var ca = order[k], cb = order[k + 1], a = ca.position, b = cb.position, same = Math.abs(b.y - a.y) < 0.01;
      var sa = same ? Math.sign(b.x - a.x) : (Math.sign(a.x) || 1), sb = same ? -sa : sa, xo = a.x + sa * 0.075;
      sxOut(ca, sa); sxIn(cb, sb); sxHeavy(cb, sb); port(ca, -sa * 0.03, SXP.inY, 0.047, 'z');
      var pu0 = [a.x + sa * SXP.lipX, a.y + L, z], pu1 = [b.x + sb * SXP.inX, b.y + SXP.inY, z], pd0 = [b.x + sb * SXP.hvX, b.y + SXP.hvY, z], pd1 = [a.x - sa * 0.03, a.y + SXP.inY, z + 0.07];
      if (same) {
        ftube(g, [pu0, [(a.x + b.x) / 2, a.y + L + 0.02, z + 0.05], pu1], C.pu, 5);
        ftube(g, [pd0, [(a.x + b.x) / 2, b.y - 0.2, z + 0.07], [a.x - sa * 0.03, a.y - 0.03, z + 0.1], pd1], C.pd, 5);
      } else {
        var zr = SX_D / 2 + 0.025, zr2 = zr + 0.022;
        ftube(g, [pu0, [xo, a.y + L + 0.01, z + 0.08], [xo, a.y + 0.115, zr], [xo, b.y - 0.12, zr], [xo, b.y - 0.02, z + 0.05], pu1], C.pu, 5);
        ftube(g, [pd0, [xo + sa * 0.02, b.y - 0.24, z + 0.07], [xo + sa * 0.02, b.y - 0.2, zr2], [xo + sa * 0.02, a.y - 0.12, zr2], [xo + sa * 0.02, a.y - 0.02, z + 0.1], pd1], C.pd, 5);
      }
    }
  }
  var MIXHEX = 0xD6C493;
  var FILL = { rA: { top: 0.15, fs: 0.104, mix0: -0.04, ifc: -0.115, leg0: -0.19, out: 0.099 }, rB: { top: 0.43, fs: 0.398, mix0: 0.3, ifc: 0.17, leg0: 0, out: 0.385 } };
  function sxRack() {
    var g = new T.Group(), n = 5, pitch = (SX_W - 0.16) / n, lv = [0.26, 0.78, 1.3], order = [];
    box(SX_W, 0.03, SX_D, M.steel, g, 0, 0, 0);
    [-1, 1].forEach(function (s) { [-1, 1].forEach(function (t) { box(0.03, 1.62, 0.03, M.alu, g, s * (SX_W / 2 - 0.02), 0.03, t * (SX_D / 2 - 0.03)); }); });
    lv.forEach(function (y, L) {
      box(SX_W, 0.025, 0.03, M.alu, g, 0, y + 0.16, -0.05); box(SX_W, 0.025, 0.03, M.alu, g, 0, y + 0.16, SX_D / 2 - 0.03);
      box(SX_W - 0.04, 0.008, SX_D - 0.06, M.acrylic, g, 0, y - 0.27, 0);
      for (var i = 0; i < n; i++) { var j = L % 2 ? n - 1 - i : i; order.push(flaskCell(g, -SX_W / 2 + 0.08 + pitch * (j + 0.5), y, 0.04, C.pu, C.pd, 5)); }
    });
    order.forEach(function (c, k) { regCell('ra-c' + (k < 9 ? '0' : '') + (k + 1), c, 0.072, 0.02); });
    sxWire(g, order, 0.04); sxOut(order[order.length - 1], 1); sxIn(order[2], -1, SXP.feedY);
    g.userData.cells = order.length; return g;
  }
  function sxLinear() {
    var g = new T.Group(), n = 6, pitch = (SX_W - 0.1) / n; box(SX_W, 0.03, SX_D, M.steel, g, 0, 0, 0);
    [-1, 1].forEach(function (s) { box(0.03, 0.62, 0.03, M.alu, g, s * (SX_W / 2 - 0.02), 0.03, -0.1); }); box(SX_W, 0.03, 0.03, M.alu, g, 0, 0.62, -0.1);
    var cells = [];
    for (var i = 0; i < n; i++) cells.push(flaskCell(g, -SX_W / 2 + 0.05 + pitch * (i + 0.5), 0.26, 0.04, C.pu, C.pd, 5));
    sxWire(g, cells, 0.04); sxOut(cells[n - 1], 1);
    return g;
  }
  function boxFluid(p, w, h, d, hex, kind, x, y0, z) {
    var geo = shadeGeo(new T.BoxGeometry(w, h, d), hex, kind === 'cloudy' ? 0.9 : 0.8, kind === 'cloudy' ? 1.02 : 1.06);
    var m = mesh(geo, fluidM(kind), p, x, y0 + h / 2, z); m.renderOrder = 3; m.castShadow = false; return m;
  }
  function boxSurface(p, w, d, x, y, z, hex) {
    var top = mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: lin(hex).clone().lerp(new T.Color(1, 1, 1), 0.5), transparent: true, opacity: 0.4, depthWrite: false }), p, x, y, z);
    top.rotation.x = -Math.PI / 2; top.renderOrder = 4;
    var edge = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(w, d)), new T.LineBasicMaterial({ color: lin(hex).clone().lerp(new T.Color(1, 1, 1), 0.7), transparent: true, opacity: 0.9 }));
    edge.position.set(x, y + 0.001, z); edge.rotation.x = -Math.PI / 2; edge.renderOrder = 4; p.add(edge); return top;
  }
  var FILL_C = { floor: 0.034, fs: 0.2, ifc: 0.12, top: 0.24 };
  function mixerSettler() {
    var g = new T.Group(), n = 5, F = FILL_C, BW = SX_W - 0.08, BD = 0.3, t = 0.004, x0 = -BW / 2 + t, w = (BW - 2 * t) / n, zd = BD - 2 * t, MW = 0.076;
    box(SX_W, 0.03, SX_D, M.steel, g, 0, 0, 0);
    box(BW, F.top - 0.03, BD, M.glass, g, 0, 0.03, 0);
    for (var i = 0; i < n; i++) { var s0 = x0 + w * i, sEnd = s0 + w, mx = s0 + MW / 2, px = s0 + MW + t / 2, sw = sEnd - px - t / 2 - (i < n - 1 ? t / 2 : 0), sx = px + t / 2 + sw / 2;
      boxFluid(g, MW, F.fs - F.floor, zd, MIXHEX, 'cloudy', mx, F.floor, 0);
      boxSurface(g, MW, zd, mx, F.fs, 0, MIXHEX);
      box(t, F.top - F.floor - 0.014, BD, M.glass, g, px, F.floor + 0.014, 0);
      boxFluid(g, sw, F.ifc - F.floor, zd, C.pd, 'clear', sx, F.floor, 0);
      boxFluid(g, sw, F.fs - F.ifc, zd, C.pu, 'clear', sx, F.ifc, 0);
      box(sw, 0.003, zd + 0.002, ifaceM, g, sx, F.ifc - 0.0015, 0);
      boxSurface(g, sw, zd, sx, F.fs, 0, C.pu);
      drive(g, mx, 0.27, 0, 5); shaft(g, mx, 0.28, 0.08, 0, 0.025);
      if (i < n - 1) box(t, F.top - 0.03, BD, M.glass, g, sEnd, 0.03, 0); }
    var sL = x0 + MW + t + (w - MW - t) / 2;
    port(g, BW / 2, (F.ifc + F.fs) / 2 + 0.02, 0.06, 'x');
    port(g, sL, F.floor + 0.022, BD / 2, 'z');
    g.userData.fillC = F; g.userData.portsC = { light: [BW / 2, (F.ifc + F.fs) / 2 + 0.02, 0.06], dense: [sL, F.floor + 0.022, BD / 2] };
    return g;
  }
  function sxOptions() {
    var g = new T.Group(), opts = { A: sxRack(), B: sxLinear(), C: mixerSettler() };
    Object.keys(opts).forEach(function (k) { opts[k].visible = k === 'A'; g.add(opts[k]); });
    swaps.push(opts); g.userData.sxOptions = opts; return g;
  }

  function hxCell(p, x, circuit, last) {
    var g = new T.Group(); g.position.set(x, 0.12, 0); p.add(g);
    var F = FILL.rB, up = cyl(0.048, 0.13, M.glass, g, 0, 0.3, 0); up.castShadow = false; up.renderOrder = 2;
    var col = cyl(0.03, 0.3, M.glass, g, 0, 0, 0); col.castShadow = false; col.renderOrder = 2;

    fluid(g, 0.0445, F.mix0, F.fs, MIXHEX, 'cloudy'); surface(g, 0.0445, F.fs, MIXHEX);
    fluid(g, 0.0275, F.ifc, F.mix0, C.pu, 'clear'); fluid(g, 0.0275, F.leg0, F.ifc, C.pd, 'clear'); fluid(g, 0.006, -0.028, 0, C.pd, 'clear', 0.0275); lay(iface(g, 0.0275, F.ifc));
    mesh(new T.CylinderGeometry(0.03, 0.006, 0.03, 16), M.glass, g, 0, -0.015, 0);
    cyl(0.005, 0.03, M.glass, g, 0, -0.06, 0).userData.port = true; box(0.02, 0.008, 0.008, M.cap, g, 0, -0.05, 0);
    mesh(new T.TorusGeometry(0.051, 0.005, 6, 24), M.drivePlate, g, 0, 0.415, 0).rotation.x = Math.PI / 2; rod([0, 0.415, -0.05], [0, 0.5, -0.12], 0.004, M.steel, g); box(0.02, 0.03, 0.03, M.drivePlate, g, 0, 0.485, -0.12);
    mesh(new T.TorusGeometry(0.033, 0.004, 6, 20), M.drivePlate, g, 0, 0.12, 0).rotation.x = Math.PI / 2; rod([0, 0.12, 0.03], [0, 0.28, 0.14], 0.0035, M.steel, g);
    sideArm(g, 0.028, 0.062, 0.25, F.out, C.pu);
    port(g, 0.074, F.out, 0.0, 'x'); port(g, -0.05, 0.318, 0.0, '-x'); if (!last) port(g, -0.05, 0.362, 0.0, '-x');
    drive(g, 0, 0.5, 0, circuit); shaft(g, 0, 0.5, 0.325, 0, 0.032);
    return g;
  }
  function heavyRack() {
    var g = new T.Group(), n = 7, pitch = 0.17, len = n * pitch + 0.16;
    box(len, 0.03, 0.36, M.white, g, 0, 0, 0);
    [-1, 1].forEach(function (s) { box(0.035, 0.72, 0.035, M.alu, g, s * (len / 2 - 0.02), 0.03, -0.12); box(0.035, 0.4, 0.035, M.alu, g, s * (len / 2 - 0.02), 0.03, 0.14); });
    box(len, 0.03, 0.035, M.alu, g, 0, 0.62, -0.06); box(len, 0.03, 0.035, M.alu, g, 0, 0.4, 0.14);
    var cells = [];
    for (var i = 0; i < n; i++) cells.push(hxCell(g, -len / 2 + 0.08 + pitch * (i + 0.5), 6, i === n - 1));
    cells.forEach(function (c, k) { regCell('rb-c0' + (k + 1), c, 0.064, 0.3); });
    for (i = 0; i < n - 1; i++) { var a = cells[i].position.x, b = cells[i + 1].position.x;
      ftube(g, [[a + 0.086, 0.12 + FILL.rB.out, 0], [a + pitch / 2, 0.12 + FILL.rB.out - 0.01, 0.04], [b - 0.1, 0.12 + 0.318, 0.04], [b - 0.065, 0.12 + 0.318, 0]], C.pu, 6);
      ftube(g, [[b, 0.065, 0], [b - pitch / 2, 0.045, 0.09], [a - 0.1, 0.3, 0.09], [a - 0.1, 0.12 + 0.362, 0.09], [a - 0.065, 0.12 + 0.362, 0.03], [a - 0.065, 0.12 + 0.362, 0]], C.pd, 6);
    }
    return { g: g, len: len };
  }
  function pump(circuit) {
    var g = new T.Group();
    box(0.11, 0.075, 0.09, M.pumpBody, g, 0, 0, 0); var h = cyl(0.032, 0.018, M.pumpHead, g, 0, 0.075, 0, null, 24); h.rotation.x = 0;
    var r = new T.Group(); r.position.set(0, 0.094, 0); g.add(r); for (var i = 0; i < 3; i++) { var a = i * 2.094; cyl(0.007, 0.012, M.steel, r, Math.cos(a) * 0.02, -0.004, Math.sin(a) * 0.02); } spinners.push(r);
    cyl(0.036, 0.02, M.acrylic, g, 0, 0.092, 0); box(0.05, 0.02, 0.002, M.lcd, g, -0.02, 0.03, 0.046).castShadow = false; lamp(g, 0.035, 0.05, 0.047, circuit);
    g.userData.inlet = new T.Vector3(-0.034, 0.1, 0); g.userData.outlet = new T.Vector3(0.034, 0.1, 0); return g;
  }
  function receiver(p, x, z, hex, label) {
    var b = new T.Group(); b.position.set(x, 0, z); if (p) p.add(b);
    var sh = mesh(new T.LatheGeometry([[0, 0], [0.05, 0], [0.055, 0.02], [0.055, 0.13], [0.03, 0.17], [0.018, 0.19], [0.018, 0.21], [0, 0.21]].map(function (a) { return new T.Vector2(a[0], a[1]); }), 20), M.glass, b);
    sh.castShadow = false; cyl(0.05, 0.08, liquid(hex), b, 0, 0.004, 0); cyl(0.02, 0.02, M.cap, b, 0, 0.21, 0);
    return b;
  }

  function stack(p, x, y, z, w, h, nPlates) {
    var g = new T.Group(); g.position.set(x, y, z); p.add(g); var d = 0.16;
    for (var i = 0; i < nPlates; i++) box(w / nPlates - 0.002, h - 0.02, d, i % 2 ? M.plateA : M.plateB, g, -w / 2 + (i + 0.5) * w / nPlates, 0.01, 0);
    [-1, 1].forEach(function (s) { box(0.022, h, d + 0.02, M.dark, g, s * (w / 2 + 0.011), 0, 0);
      [-1, 1].forEach(function (t) { rod([s * (w / 2 + 0.03), 0.02 + (t > 0 ? h - 0.04 : 0), d / 2 + 0.006], [-s * (w / 2 + 0.03), 0.02 + (t > 0 ? h - 0.04 : 0), d / 2 + 0.006], 0.004, M.steel, g); }); });
    return g;
  }
  function edBank() {
    var g = new T.Group(), n = 4, pitch = 0.27, len = n * pitch + 0.2, yH = 0.46, zF = -0.12, zR = -0.04, units = [];
    box(len, 0.03, 0.4, M.steel, g, 0, 0, 0);
    [-1, 1].forEach(function (s) { box(0.03, 0.6, 0.03, M.alu, g, s * (len / 2 - 0.02), 0.03, -0.17); });
    rod([-len / 2, yH, zF], [len / 2, yH, zF], 0.012, tubeM(C.feedH), g); rod([-len / 2, yH + 0.06, zR], [len / 2, yH + 0.06, zR], 0.012, tubeM(C.retH), g);
    for (var i = 0; i < n; i++) { var x = -len / 2 + 0.1 + pitch * (i + 0.5); units.push(x); stack(g, x, 0.05, 0.03, 0.16, 0.26, 12);
      port(g, x - 0.05, 0.31, 0.03); port(g, x + 0.05, 0.31, 0.03); lamp(g, x, 0.06, 0.13, 7); }
    function grp(name) { var r = new T.Group(); r.name = 'route-' + name; g.add(r); routing.push(r); r.visible = name === 'parallel'; return r; }
    var par = grp('parallel'), ser = grp('serial'), mix = grp('mixed');
    units.forEach(function (x) { tube(par, [[x - 0.05, 0.34, 0.03], [x - 0.05, 0.4, -0.02], [x - 0.05, yH - 0.01, zF]], C.feedH, 7); tube(par, [[x + 0.05, 0.34, 0.03], [x + 0.05, 0.42, 0.0], [x + 0.05, yH + 0.05, zR]], C.retH, 7); });
    tube(ser, [[units[0] - 0.05, 0.34, 0.03], [units[0] - 0.05, 0.4, -0.02], [units[0] - 0.05, yH - 0.01, zF]], C.feedH, 7);
    for (i = 0; i < n - 1; i++) tube(ser, [[units[i] + 0.05, 0.34, 0.03], [(units[i] + units[i + 1]) / 2, 0.42, 0.06], [units[i + 1] - 0.05, 0.34, 0.03]], C.process, 7);
    tube(ser, [[units[n - 1] + 0.05, 0.34, 0.03], [units[n - 1] + 0.05, 0.42, 0.0], [units[n - 1] + 0.05, yH + 0.05, zR]], C.retH, 7);
    [0, 2].forEach(function (k) {
      [k, k + 1].forEach(function (j) { tube(mix, [[units[j] - 0.05, 0.34, 0.03], [units[j] - 0.05, 0.38, 0.06], [(units[k] + units[k + 1]) / 2 - 0.05, 0.4, 0.08]], k ? C.process : C.feedH, 7); });
      [k, k + 1].forEach(function (j) { tube(mix, [[units[j] + 0.05, 0.34, 0.03], [units[j] + 0.05, 0.43, 0.02], [(units[k] + units[k + 1]) / 2 + 0.05, 0.45, 0.0]], k ? C.retH : C.process, 7); });
    });
    tube(mix, [[(units[0] + units[1]) / 2 + 0.05, 0.45, 0.0], [(units[1] + units[2]) / 2, 0.5, 0.06], [(units[2] + units[3]) / 2 - 0.05, 0.4, 0.08]], C.process, 7);
    tube(mix, [[(units[0] + units[1]) / 2 - 0.05, 0.4, 0.08], [(units[0] + units[1]) / 2 - 0.05, 0.43, -0.04], [(units[0] + units[1]) / 2 - 0.05, yH - 0.01, zF]], C.feedH, 7);
    tube(mix, [[(units[2] + units[3]) / 2 + 0.05, 0.45, 0.0], [(units[2] + units[3]) / 2 + 0.05, 0.5, -0.02], [(units[2] + units[3]) / 2 + 0.05, yH + 0.05, zR]], C.retH, 7);
    var sel = box(0.1, 0.12, 0.03, M.panel, g, len / 2 - 0.08, 0.05, 0.17);
    ['serial', 'parallel', 'mixed'].forEach(function (nm, k) { var l = lamp(g, len / 2 - 0.11 + k * 0.03, 0.13, 0.187, null); l.userData.route = nm; });

    receiver(g, -len / 2 - 0.1, 0.06, 0xE9B98A, 'return'); tube(g, [[-len / 2, yH + 0.06, zR], [-len / 2 - 0.08, yH, 0.0], [-len / 2 - 0.1, 0.22, 0.06]], C.retH, 7);
    return g;
  }
  function rdx() {
    var g = new T.Group(), vx = [-0.22, -0.06, 0.1], yv = 0.14;
    box(0.9, 0.03, 0.42, M.steel, g, 0.05, 0, 0); box(0.46, 0.03, 0.2, M.alu, g, -0.06, 0.11, -0.04);
    vx.forEach(function (x, i) { var v = new T.Group(); v.position.set(x, yv, -0.04); g.add(v);
      var sh = cyl(0.055, 0.28, M.glass, v, 0, 0, 0); sh.castShadow = false; sh.renderOrder = 2;
      cyl(0.051, 0.1, liquid([0xC9E4DE, 0xD9E8C9, 0xD5E1EC][i]), v, 0, 0.01, 0); cyl(0.051, 0.06, liquid(0xE7DDBE, 0.7), v, 0, 0.11, 0);
      cyl(0.06, 0.02, M.steel, v, 0, 0.28, 0); drive(v, 0, 0.3, 0, 8); shaft(v, 0, 0.3, 0.06, 0, 0.03);
      port(v, -0.04, 0.29, 0.03); port(v, 0.04, 0.29, 0.03); port(v, 0.055, 0.04, 0.0, 'x'); });
    for (var i = 0; i < 2; i++) tube(g, [[vx[i] + 0.04, yv + 0.32, -0.01], [(vx[i] + vx[i + 1]) / 2, yv + 0.4, 0.02], [vx[i + 1] - 0.04, yv + 0.32, -0.01]], C.process, 8);
    tube(g, [[vx[2] + 0.04, yv + 0.32, -0.01], [vx[2] + 0.1, yv + 0.45, 0.0], [vx[0] - 0.12, yv + 0.45, 0.02], [vx[0] - 0.04, yv + 0.32, -0.01]], C.process, 8);
    var cs = stack(g, 0.36, 0.05, 0.05, 0.12, 0.2, 9); cs.rotation.y = Math.PI / 2;
    box(0.01, 0.06, 0.02, M.cap, g, 0.33, 0.25, 0.05); box(0.01, 0.06, 0.02, M.dark, g, 0.39, 0.25, 0.05);
    var rA = receiver(g, 0.3, -0.15, C.carA, 'carrier A'), rB = receiver(g, 0.44, -0.15, C.carB, 'carrier B');
    tube(g, [[vx[0] + 0.055, yv + 0.04, -0.04], [0.0, 0.08, 0.14], [0.3, 0.12, 0.14], [0.32, 0.14, 0.1]], C.carA, 9);
    tube(g, [[0.32, 0.22, 0.0], [0.3, 0.3, -0.12], [0.3, 0.21, -0.15]], C.carA, 9);
    tube(g, [[0.29, 0.21, -0.16], [0.1, 0.36, -0.2], [vx[0] - 0.03, yv + 0.29, -0.07]], C.carA, 9);
    tube(g, [[vx[2] + 0.055, yv + 0.04, -0.04], [0.25, 0.04, 0.18], [0.42, 0.1, 0.16], [0.4, 0.14, 0.1]], C.carB, 10);
    tube(g, [[0.4, 0.22, 0.0], [0.44, 0.3, -0.12], [0.44, 0.21, -0.15]], C.carB, 10);
    tube(g, [[0.45, 0.21, -0.16], [0.3, 0.42, -0.22], [vx[2] + 0.03, yv + 0.29, -0.07]], C.carB, 10);
    return g;
  }
  function clm() {
    var g = new T.Group();
    box(0.62, 0.03, 0.36, M.steel, g, 0, 0, 0); box(0.025, 0.7, 0.025, M.alu, g, -0.2, 0.03, -0.12); box(0.025, 0.7, 0.025, M.alu, g, 0.02, 0.03, -0.12); box(0.25, 0.025, 0.025, M.alu, g, -0.09, 0.7, -0.12);
    var col = cyl(0.03, 0.48, M.glass, g, -0.12, 0.14, 0); col.castShadow = false; col.renderOrder = 2;
    cyl(0.027, 0.22, liquid(0xC7B8E3), g, -0.12, 0.18, 0); cyl(0.027, 0.04, liquid(0x6E5A9A), g, -0.12, 0.4, 0);
    mesh(new T.TorusGeometry(0.034, 0.006, 6, 18), M.drivePlate, g, -0.12, 0.5, 0).rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(0.034, 0.006, 6, 18), M.drivePlate, g, -0.12, 0.25, 0).rotation.x = Math.PI / 2;
    receiver(g, -0.03, 0.05, 0xD7CDEA, 'side'); var man = box(0.12, 0.05, 0.05, M.steel, g, -0.12, 0.05, 0.11);
    for (var i = 0; i < 4; i++) { port(g, -0.165 + i * 0.03, 0.1, 0.11); lamp(g, -0.165 + i * 0.03, 0.08, 0.14, 11); }
    tube(g, [[-0.31, 0.2, 0.12], [-0.25, 0.14, 0.14], [-0.165, 0.13, 0.11]], C.yin, 11);
    tube(g, [[-0.135, 0.13, 0.11], [-0.12, 0.13, 0.06], [-0.12, 0.12, 0.0]], C.yin, 11);
    tube(g, [[-0.12, 0.64, 0.0], [-0.06, 0.68, 0.04], [-0.03, 0.24, 0.05]], C.yout, 11);
    tube(g, [[-0.075, 0.13, 0.11], [0.05, 0.18, 0.12], [0.17, 0.2, 0.06], [0.19, 0.13, 0.04]], C.yout, 11);
    var car = carousel(10, std(0x7E64B2, 0.5)); car.position.set(0.19, 0.03, 0.04); g.add(car);
    return g;
  }

  // Four public phases. Each tube or lamp circuit belongs to one phase; the wall and the flow sleeves cycle the phases only.
  var PHASES = ['Feed preparation', 'Extraction and separation', 'Recovery and finishing', 'Quality control'];
  function phaseOf(c) { return c >= 2 && c <= 4 ? 0 : c === 12 ? 2 : c === 18 ? 3 : (c >= 5 && c <= 8) || c === 11 || (c >= 13 && c <= 19) ? 1 : -1; }
  function dataWall(w, h) {
    var c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); var tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
    var g = new T.Group(); box(w + 0.06, h + 0.06, 0.04, M.dark, g, 0, -0.03, 0);
    var scr = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, h / 2, 0.022); g.add(scr);
    walls.push({ c: c, tex: tex, last: -1, trace: [] }); drawWall(walls[walls.length - 1], 0, 0); return g;
  }
  function drawWall(wl, ev, ph) {
    var c = wl.c, x = c.getContext('2d'), W = c.width, H = c.height;
    x.fillStyle = '#0E1517'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#2FD6C1'; x.font = '600 24px Helvetica, Arial, sans-serif'; x.fillText('DARKLAB CONTROL · LAB LINE', 28, 48);
    x.fillStyle = '#F0C419'; x.font = '600 20px Helvetica, Arial, sans-serif'; x.fillText('ILLUSTRATIVE TIMELINE · SIMULATED · NO EQUIPMENT CONTROL', 28, 80);
    x.font = '22px Helvetica, Arial, sans-serif';
    PHASES.forEach(function (p, i) { var y = 150 + i * 70, on = i === ev;
      x.fillStyle = on ? '#01A592' : '#162123'; x.fillRect(24, y - 34, 470, 50);
      x.fillStyle = on ? '#FFFFFF' : '#6E8285'; x.fillText(p, 44, y); });
    var gx = 530, gy = 110, gw = W - gx - 30, gh = H - gy - 40;
    x.strokeStyle = '#27373A'; x.lineWidth = 1; for (var k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(gx, gy + gh * k / 4); x.lineTo(gx + gw, gy + gh * k / 4); x.stroke(); }
    x.fillStyle = '#6E8285'; x.font = '18px Helvetica, Arial, sans-serif'; x.fillText('closed-loop trace · shape only · axes withheld', gx, gy - 14);
    x.strokeStyle = '#3B5257'; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(gx, gy + gh * 0.42); x.lineTo(gx + gw, gy + gh * 0.42); x.stroke(); x.setLineDash([]);
    x.strokeStyle = '#2FD6C1'; x.lineWidth = 3; x.beginPath();
    for (var i = 0; i <= 120; i++) { var t = i / 120, u = t * 10 - ph * 0.0; var y = 0.42 + 0.3 * Math.exp(-2.6 * ((u + 10 - ev) % 10) / 3) * Math.cos(u * 2.4) ;
      var px = gx + gw * t, py = gy + gh * Math.max(0.05, Math.min(0.95, y)); if (i) x.lineTo(px, py); else x.moveTo(px, py); }
    x.stroke(); wl.tex.needsUpdate = true;
  }

  var DWELL = 6, ev = 0, t0 = 0, routeName = 'parallel', sxName = 'A';

  function apply(e, still) {
    ev = e;
    if (still) Object.keys(C).forEach(function () {});
    sleeves.forEach(function (s) { var on = still || phaseOf(s.userData.circuit) === e; s.material.opacity = on ? 0.95 : 0; s.visible = flowOn && !!on; });
    lamps.forEach(function (l) { if (l.userData.routes) l.material.color.setHex(l.userData.routes.indexOf(routeName) >= 0 ? 0x48E08A : 0x3A4246); else if (l.userData.route) l.material.color.setHex(l.userData.route === routeName ? 0x48E08A : 0x3A4246); else l.material.color.setHex((still || phaseOf(l.userData.circuit) === e) ? 0x48E08A : 0x3A4246); });
    walls.forEach(function (w) { drawWall(w, e, 0); });
  }
  function tick(now, still) {
    if (still) { if (t0 !== -1) { t0 = -1; apply(1, true); } return false; }
    if (t0 <= 0) { t0 = now; apply(0, false); }
    var t = (now - t0) / 1000, e = Math.floor(t / DWELL) % PHASES.length;
    if (e !== ev) apply(e, false);
    var dt = 0.03;
    spinners.forEach(function (s) { s.rotation.y += 0.55; });
    if (sleeveTex) sleeveTex.offset.x = (sleeveTex.offset.x - dt * 1.4) % 1;
    return true;
  }
  function setRoute(n) { routeName = n; routing.forEach(function (r) { r.visible = r.name === 'route-' + n; }); apply(ev, t0 === -1); }
  function setSX(k) { sxName = k; swaps.forEach(function (o) { Object.keys(o).forEach(function (q) { o[q].visible = q === k; }); }); }
  function reset() { spinners = []; lamps = []; sleeves = []; routing = []; swaps = []; walls = []; cellReg = {}; t0 = 0; }
  var flowOn = true;
  function setFlow(on) { flowOn = on; apply(ev, t0 === -1); if (window.RouteGhost) RouteGhost.apply(routing, on); }
  var kit = { T: T, M: M, C: C, mesh: mesh, box: box, cyl: cyl, rod: rod, port: port, tube: tube, ftube: ftube, iface: iface, regCell: regCell, lamp: lamp, liquidM: liquid, spinners: function () { return spinners; }, stack: stack, receiver: receiver, drive: drive, shaft: shaft,
    liquid: liquid, tubeM: tubeM, carousel: carousel, addRoute: function (g) { routing.push(g); g.visible = g.name === 'route-' + routeName; } };
  return { kit: kit, setFlow: setFlow, pump: pump, C: C, mill: mill, doser: doser, carousel: carousel, conditioner: conditioner, sxOptions: sxOptions, heavyRack: heavyRack,
    receiver: receiver, edBank: edBank, rdx: rdx, clm: clm, dataWall: dataWall, tube: tube, tick: tick, setRoute: setRoute, setSX: setSX, reset: reset,
    dynamic: function () { var own = []; swaps.forEach(function (o) { Object.keys(o).forEach(function (k) { own.push(o[k]); }); }); return { skip: spinners.slice(), own: own.concat(routing) }; },
    markCells: markCells, cellAt: cellAt, cells: function () { return Object.keys(cellReg); },
    fill: function () { return JSON.parse(JSON.stringify({ rA: FILL.rA, rB: FILL.rB, sxp: SXP, c: FILL_C })); },
    marked: function () { var o = {}; Object.keys(cellReg).forEach(function (k) { if (cellReg[k].sel.visible) o[k] = 'sel'; else if (cellReg[k].rcv.visible) o[k] = 'rcv'; }); return o; },
    state: function () { return { ev: ev, route: routeName, sx: sxName, sleeves: sleeves.length, spinners: spinners.length }; }, setDwell: function (s) { DWELL = s; } };
})();


;
window.LabAnalytics = (function () {
  'use strict';
  var K = window.LabApparatus.kit, T = K.T, M = K.M, box = K.box, cyl = K.cyl, rod = K.rod, tube = K.tube;
  var std = function (h, r, m) { return new T.MeshStandardMaterial({ color: new T.Color(h).convertSRGBToLinear(), roughness: r, metalness: m || 0 }); };
  var shell = std(0xE9ECEA, 0.5), grey = std(0x5B6469, 0.45, 0.3), black = std(0x1F2427, 0.5);
  function screen(g, w, h, x, y, z) { var s = box(w, h, 0.004, M.lcd, g, x, y, z); s.castShadow = false; return s; }

  function handoff() {
    var g = new T.Group();
    box(0.34, 0.02, 0.3, M.steel, g, 0, 0, 0);
    [-1, 1].forEach(function (s) { box(0.02, 0.5, 0.02, M.alu, g, s * 0.14, 0.02, -0.11); box(0.02, 0.5, 0.02, M.alu, g, s * 0.14, 0.02, 0.11); });
    box(0.3, 0.02, 0.26, M.alu, g, 0, 0.5, 0);
    var hop = K.mesh(new T.CylinderGeometry(0.1, 0.03, 0.16, 20, 1, true), (function () { var m = M.steel.clone(); m.side = T.DoubleSide; return m; })(), g, 0, 0.44, 0);
    box(0.09, 0.025, 0.09, grey, g, 0, 0.33, 0); box(0.05, 0.02, 0.02, std(0xF0C419, 0.5), g, 0.07, 0.335, 0);
    cyl(0.026, 0.05, M.steel, g, 0, 0.28, 0);
    K.lamp(g, -0.1, 0.52, 0.12, 2);
    return g;
  }

  function sampleLoop() {
    var g = new T.Group();
    box(0.3, 0.02, 0.26, M.steel, g, 0, 0, 0);
    box(0.12, 0.12, 0.1, grey, g, -0.07, 0.02, 0);
    cyl(0.04, 0.03, M.white, g, -0.07, 0.14, 0, null, 24);
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; cyl(0.006, 0.02, M.fitting, g, -0.07 + Math.cos(a) * 0.03, 0.17, Math.sin(a) * 0.03); }
    var loop = new T.CatmullRomCurve3([[-0.05, 0.18, 0.02], [0.02, 0.24, 0.07], [0.1, 0.2, 0.03], [0.06, 0.16, -0.05], [-0.04, 0.18, -0.03]].map(function (q) { return new T.Vector3().fromArray(q); }), true);
    K.mesh(new T.TubeGeometry(loop, 40, 0.004, 8, true), K.tubeM(0x01A592), g);
    var p = window.LabApparatus.pump(18); p.position.set(0.09, 0.02, 0.06); p.scale.setScalar(0.8); g.add(p);
    K.lamp(g, -0.12, 0.1, 0.051, 18);
    return g;
  }
  function flowCell(g, x, y, z) {
    box(0.03, 0.05, 0.02, M.glass, g, x, y, z); box(0.022, 0.04, 0.012, K.liquidM(0x01A592, 0.55), g, x, y + 0.005, z);
    cyl(0.005, 0.015, M.fitting, g, x, y + 0.05, z); cyl(0.005, 0.015, M.fitting, g, x, y - 0.015, z);
  }

  function uvvis() {
    var g = new T.Group(); box(0.42, 0.16, 0.3, shell, g, 0, 0, 0); box(0.14, 0.12, 0.22, M.acrylic, g, 0.06, 0.16, 0);
    flowCell(g, 0.06, 0.18, 0); box(0.08, 0.06, 0.08, grey, g, -0.15, 0.16, 0);
    screen(g, 0.12, 0.05, -0.12, 0.06, 0.151); return g;
  }

  function raman() {
    var g = new T.Group(); box(0.3, 0.14, 0.26, shell, g, 0, 0, 0); screen(g, 0.1, 0.045, -0.06, 0.05, 0.131);
    box(0.08, 0.1, 0.08, black, g, 0.2, 0, 0.02); flowCell(g, 0.2, 0.1, 0.02);
    tube(g, [[0.1, 0.1, 0.05], [0.16, 0.2, 0.09], [0.2, 0.17, 0.04]], 0xF0C419, 0, 0.004);
    return g;
  }

  function edxrf() {
    var g = new T.Group(); box(0.4, 0.2, 0.34, shell, g, 0, 0, 0); var lid = box(0.22, 0.03, 0.2, grey, g, 0.05, 0.2, 0);
    for (var i = 0; i < 4; i++) cyl(0.016, 0.012, M.white, g, -0.13, 0.2, -0.09 + i * 0.06); screen(g, 0.14, 0.06, -0.08, 0.08, 0.171);
    box(0.4, 0.008, 0.02, std(0xF0C419, 0.5), g, 0, 0.17, 0.165); return g;
  }

  function semEds() {
    var g = new T.Group(); box(0.62, 0.7, 0.5, std(0x3A4448, 0.5, 0.2), g, 0, 0, 0);
    box(0.5, 0.24, 0.44, shell, g, -0.02, 0.7, 0);
    cyl(0.07, 0.34, M.white, g, -0.04, 0.94, -0.02); cyl(0.05, 0.06, grey, g, -0.04, 1.28, -0.02);
    rod([0.05, 1.0, 0.06], [0.16, 0.92, 0.14], 0.022, grey, g); cyl(0.03, 0.05, black, g, 0.17, 0.86, 0.15);
    box(0.18, 0.05, 0.02, std(0x01A592, 0.4), g, -0.02, 0.78, 0.225); screen(g, 0.2, 0.12, 0.12, 0.5, 0.252);
    return g;
  }

  function assayBox() {
    var g = new T.Group(); box(0.24, 0.14, 0.18, std(0xF2F3F0, 0.6), g, 0, 0, 0); box(0.24, 0.02, 0.18, std(0xD8332B, 0.5), g, 0, 0.14, 0);
    for (var i = 0; i < 3; i++) cyl(0.012, 0.06, M.glass, g, -0.06 + i * 0.06, 0.16, 0); return g;
  }
  function waste() { var g = new T.Group(); cyl(0.07, 0.24, std(0xD9DDD8, 0.6), g, 0, 0, 0); cyl(0.025, 0.03, std(0xF0C419, 0.5), g, 0, 0.24, 0); box(0.1, 0.05, 0.002, std(0xF0C419, 0.5), g, 0, 0.1, 0.071); return g; }
  return { handoff: handoff, sampleLoop: sampleLoop, uvvis: uvvis, raman: raman, edxrf: edxrf, semEds: semEds, assayBox: assayBox, waste: waste };
})();


;
window.LabBay = (function () {
  'use strict';
  var LA = window.LabApparatus, K = LA.kit, T = K.T, M = K.M, C = K.C;
  var box = K.box, cyl = K.cyl, rod = K.rod, port = K.port, tube = K.tube, lamp = K.lamp;
  var BYP = 0x8E97B8, IN = [-0.05, 0.345, 0.07], OUT = [0.05, 0.345, 0.07];
  var collarIn = K.tubeM(C.feedH), collarOut = K.tubeM(C.retH), blank = new T.MeshStandardMaterial({ color: 0xF0C419, roughness: 0.5 });

  function dock(p, x) {
    var g = new T.Group(); g.position.set(x, 0.03, 0); p.add(g);
    box(0.38, 0.014, 0.34, M.drivePlate, g, 0, 0, 0);
    [[-0.16, -0.14], [0.16, -0.14], [-0.16, 0.14], [0.16, 0.14]].forEach(function (q) { cyl(0.006, 0.016, M.steel, g, q[0], 0.014, q[1]); });
    box(0.06, 0.012, 0.012, M.dark, g, 0, 0.014, 0.165);
    return g;
  }
  function iface(g) {
    box(0.16, 0.024, 0.024, M.dark, g, 0, 0.3, 0.07);
    rod([0, 0.04, 0.07], [0, 0.3, 0.07], 0.006, M.steel, g);
    port(g, IN[0], 0.32, IN[2]); port(g, OUT[0], 0.32, OUT[2]);
    cyl(0.012, 0.006, collarIn, g, IN[0], 0.322, IN[2]); cyl(0.012, 0.006, collarOut, g, OUT[0], 0.322, OUT[2]);
  }
  function edModule() {
    var g = new T.Group();
    K.stack(g, -0.02, 0.045, -0.04, 0.16, 0.24, 12);
    box(0.07, 0.13, 0.09, M.panel, g, 0.13, 0.045, -0.04); box(0.04, 0.016, 0.002, M.lcd, g, 0.13, 0.15, 0.006).castShadow = false; lamp(g, 0.145, 0.12, 0.007, 7);
    box(0.01, 0.05, 0.02, M.cap, g, -0.11, 0.2, 0.02); box(0.01, 0.05, 0.02, M.dark, g, 0.07, 0.2, 0.02);
    tube(g, [[IN[0], 0.31, IN[2]], [-0.07, 0.27, 0.06], [-0.07, 0.22, 0.04]], C.feedH, 7, 0.004);
    tube(g, [[0.03, 0.22, 0.04], [0.04, 0.27, 0.06], [OUT[0], 0.31, OUT[2]]], C.retH, 7, 0.004);
    iface(g); return g;
  }
  function rdxModule() {
    var g = new T.Group(), v = new T.Group(); v.position.set(-0.08, 0.045, -0.04); g.add(v);
    var sh = cyl(0.055, 0.25, M.glass, v, 0, 0, 0); sh.castShadow = false; sh.renderOrder = 2;
    cyl(0.051, 0.16, K.liquid(0xC9E4DE), v, 0, 0.005, 0);
    K.mesh(new T.TorusGeometry(0.06, 0.005, 6, 24), M.drivePlate, v, 0, 0.2, 0).rotation.x = Math.PI / 2;
    rod([0, 0.2, -0.06], [0, 0.27, -0.12], 0.004, M.steel, v); box(0.016, 0.3, 0.016, M.alu, v, 0, 0, -0.13);
    cyl(0.06, 0.016, M.steel, v, 0, 0.25, 0); K.drive(v, 0, 0.266, 0, 8); K.shaft(v, 0, 0.27, 0.03, 0, 0.034);
    var cs = new T.Group(); cs.position.set(0.1, 0.045, -0.05); g.add(cs); K.stack(cs, 0, 0, 0, 0.1, 0.17, 8).rotation.y = Math.PI / 2;
    tube(g, [[-0.03, 0.12, -0.04], [0.02, 0.08, 0.04], [0.09, 0.1, 0.04]], C.carA, 8, 0.004);
    tube(g, [[0.11, 0.2, -0.02], [0.03, 0.27, -0.06], [-0.07, 0.28, -0.04]], C.carA, 8, 0.004);
    tube(g, [[IN[0], 0.31, IN[2]], [-0.06, 0.29, 0.0], [-0.09, 0.3, -0.04]], C.feedH, 8, 0.004);
    tube(g, [[0.12, 0.14, 0.02], [0.08, 0.24, 0.07], [OUT[0], 0.31, OUT[2]]], C.retH, 8, 0.004);
    iface(g); return g;
  }
  function openSlot(p, x) {
    var g = new T.Group(); g.position.set(x, 0.045, 0); p.add(g);
    [[-0.17, 0, 0.36, 0.012], [0.17, 0, 0.36, 0.012]].forEach(function (q) { box(q[3], 0.004, q[2], blank, g, q[0], 0, 0); });
    [-0.17, 0.17].forEach(function (z) { box(0.34, 0.004, 0.012, blank, g, 0, 0, z * 0.95); });
    rod([0, 0, 0.07], [0, 0.29, 0.07], 0.006, M.steel, g); box(0.16, 0.024, 0.024, M.dark, g, 0, 0.29, 0.07);
    cyl(0.014, 0.02, blank, g, IN[0], 0.31, IN[2]); cyl(0.014, 0.02, blank, g, OUT[0], 0.31, OUT[2]);
    return g;
  }
  function plate(p, code, name, x, y, z, s) { var pl = window.LabModules.plate(code, name); pl.scale.setScalar(s || 0.42); pl.position.set(x, y, z); p.add(pl); return pl; }

  function bay() {
    var g = new T.Group(), P = 0.46, N = 5, len = (N - 1) * P + 0.86, sx = [], kinds = ['ed', 'rdx', 'ed', 'rdx', 'open'];
    var yF = 0.5, zF = -0.15, yR = 0.58, zR = -0.21, yB = 0.66, zB = -0.18;
    for (var i = 0; i < N; i++) sx.push(-len / 2 + 0.43 + i * P);
    box(len, 0.03, 0.5, M.steel, g, 0, 0, -0.02);
    for (var x = -len / 2 + 0.03; x <= len / 2; x += (len - 0.06) / 3) box(0.035, 0.74, 0.035, M.alu, g, x, 0.03, -0.24);
    box(len, 0.03, 0.035, M.alu, g, 0, 0.74, -0.24);
    rod([-len / 2 + 0.12, yF, zF], [len / 2 - 0.04, yF, zF], 0.012, K.tubeM(C.feedH), g);
    rod([-len / 2 + 0.04, yR, zR], [len / 2 - 0.12, yR, zR], 0.012, K.tubeM(C.retH), g);
    rod([-len / 2 + 0.06, yB, zB], [len / 2 - 0.06, yB, zB], 0.01, K.tubeM(BYP), g);
    for (x = -len / 2 + 0.2; x < len / 2; x += 0.5) [[yF, zF], [yR, zR], [yB, zB]].forEach(function (q) { rod([x, q[0], q[1]], [x, 0.74, -0.24], 0.003, M.steel, g); box(0.028, 0.02, 0.028, M.steel, g, x, q[0] - 0.01, q[1]); });

    var use = { feed: [['parallel', 'mixed', 'serial'], ['parallel', 'mixed'], ['parallel'], ['parallel']], ret: [['parallel'], ['parallel'], ['parallel', 'mixed'], ['parallel', 'mixed', 'serial']],
      byIn: [['mixed'], ['mixed'], [], []], byOut: [[], [], ['mixed'], ['mixed']] };
    var fTap = [], rTap = [], bTap = [];
    sx.forEach(function (x0, i) {
      dock(g, x0);
      var f = [x0 - 0.07, yF - 0.035, zF + 0.02], r = [x0 + 0.07, yR - 0.035, zR + 0.03], b = [x0, yB - 0.035, zB + 0.03];
      box(0.034, 0.05, 0.04, M.steel, g, f[0], yF - 0.025, zF); box(0.03, 0.008, 0.008, M.cap, g, f[0], yF + 0.03, zF + 0.025);
      box(0.034, 0.05, 0.04, M.steel, g, r[0], yR - 0.025, zR); box(0.03, 0.008, 0.008, M.cap, g, r[0], yR + 0.03, zR + 0.025);
      box(0.03, 0.04, 0.034, M.steel, g, b[0], yB - 0.02, zB);
      if (i < 4) { lamp(g, f[0], yF + 0.005, zF + 0.022, null).userData.routes = use.feed[i]; lamp(g, r[0], yR + 0.005, zR + 0.022, null).userData.routes = use.ret[i];
        lamp(g, b[0], yB + 0.01, zB + 0.02, null).userData.routes = use.byIn[i].concat(use.byOut[i]); }
      fTap.push(f); rTap.push(r); bTap.push(b);
      if (kinds[i] === 'open') { openSlot(g, x0); plate(g, '+', 'Open slot', x0, 0.06, 0.215, 0.36).rotation.x = -0.6; return; }
      var m = kinds[i] === 'ed' ? edModule() : rdxModule(); m.position.set(x0, 0.045, 0); g.add(m);
      plate(m, kinds[i] === 'ed' ? 'ED' : 'RDX', kinds[i] === 'ed' ? 'ED module' : 'RDX module', 0, 0.012, 0.215, 0.36).rotation.x = -0.6;
      if (i === 0) m.userData.unitSlot = 'mod-ed'; if (i === 1) m.userData.unitSlot = 'mod-rdx';
      g.userData['slot' + i] = m;
    });
    function at(i, q) { return [sx[i] + q[0], 0.045 + q[1], q[2]]; }
    function seg(grp, a, b, hex, lift) { tube(grp, [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (lift || 0.06), (a[2] + b[2]) / 2 + 0.03], b], hex, 7, 0.0065); }
    function grp(name) { var r = new T.Group(); r.name = 'route-' + name; g.add(r); K.addRoute(r); return r; }
    var par = grp('parallel'), ser = grp('serial'), mix = grp('mixed');
    [[par, 'P', 'Parallel route'], [ser, 'S', 'Serial route'], [mix, 'M', 'Mixed route']].forEach(function (q) { plate(q[0], q[1], q[2], sx[4] + 0.12, 0.2, 0.21, 0.4); });
    for (i = 0; i < 4; i++) { seg(par, fTap[i], at(i, IN), C.feedH, 0.02); seg(par, at(i, OUT), rTap[i], C.retH, 0.02); }
    seg(ser, fTap[0], at(0, IN), C.feedH, 0.02);
    for (i = 0; i < 3; i++) tube(ser, [at(i, OUT), [(sx[i] + sx[i + 1]) / 2, 0.47, 0.16], at(i + 1, IN)], C.process, 7, 0.0065);
    seg(ser, at(3, OUT), rTap[3], C.retH, 0.02);
    [0, 1].forEach(function (j) { seg(mix, fTap[j], at(j, IN), C.feedH, 0.02); seg(mix, at(j, OUT), bTap[j], BYP, 0.04); });
    [2, 3].forEach(function (j) { seg(mix, bTap[j], at(j, IN), BYP, 0.02); seg(mix, at(j, OUT), rTap[j], C.retH, 0.02); });

    var xi = -len / 2 + 0.07; box(0.07, 0.11, 0.07, M.panel, g, xi, yF - 0.06, zF);
    port(g, xi - 0.035, yF - 0.02, zF + 0.02, '-x'); port(g, xi - 0.035, yF + 0.025, zF + 0.02, '-x');
    lamp(g, xi + 0.02, yF + 0.02, zF + 0.037, 15); lamp(g, xi + 0.02, yF - 0.02, zF + 0.037, 19);
    rod([xi + 0.035, yF, zF], [-len / 2 + 0.12, yF, zF], 0.012, K.tubeM(C.feedH), g);

    var xo = len / 2 - 0.07; box(0.07, 0.11, 0.07, M.panel, g, xo, yR - 0.06, zR);
    port(g, xo + 0.035, yR - 0.02, zR + 0.02, 'x'); port(g, xo + 0.035, yR + 0.025, zR + 0.02, 'x');
    lamp(g, xo - 0.02, yR + 0.02, zR + 0.037, 16); lamp(g, xo - 0.02, yR - 0.02, zR + 0.037, 17);

    box(0.13, 0.12, 0.03, M.panel, g, sx[4] + 0.12, 0.05, 0.2);
    ['serial', 'parallel', 'mixed'].forEach(function (nm, k) { lamp(g, sx[4] + 0.08 + k * 0.04, 0.13, 0.217, null).userData.route = nm; });
    g.userData.ports = { inA: [xi - 0.065, yF + 0.025, zF + 0.02], inB: [xi - 0.065, yF - 0.02, zF + 0.02], outA: [xo + 0.065, yR + 0.025, zR + 0.02], outB: [xo + 0.065, yR - 0.02, zR + 0.02] };
    g.userData.len = len;
    return g;
  }

  function clm() {
    var g = new T.Group(), V = C.yout, white = M.white, stripe = K.tubeM(V);
    box(0.64, 0.14, 0.4, white, g, 0, 0, 0); box(0.64, 0.012, 0.402, stripe, g, 0, 0.12, 0);
    box(0.2, 0.07, 0.004, M.panel, g, 0.17, 0.035, 0.2); box(0.11, 0.045, 0.002, M.lcd, g, 0.15, 0.048, 0.203).castShadow = false;
    lamp(g, 0.24, 0.07, 0.204, 11); lamp(g, 0.26, 0.07, 0.204, 11);
    var tw = new T.Group(); tw.position.set(-0.17, 0.14, -0.04); g.add(tw);
    box(0.012, 0.56, 0.26, white, tw, -0.12, 0, 0); box(0.012, 0.56, 0.26, white, tw, 0.12, 0, 0); box(0.25, 0.56, 0.012, white, tw, 0, 0, -0.125);
    box(0.26, 0.05, 0.27, white, tw, 0, 0.56, 0); box(0.26, 0.008, 0.27, stripe, tw, 0, 0.58, 0);
    var win = box(0.23, 0.52, 0.006, M.acrylic, tw, 0, 0.02, 0.13); win.renderOrder = 3;
    box(0.008, 0.52, 0.012, M.dark, tw, 0.115, 0.02, 0.13); box(0.006, 0.12, 0.01, M.steel, tw, 0.1, 0.22, 0.138);
    [-0.045, 0.045].forEach(function (cx, k) {
      var col = cyl(0.022, 0.42, M.glass, tw, cx, 0.06, 0.02); col.castShadow = false; col.renderOrder = 2;
      cyl(0.019, 0.3, K.liquid(0xD7CDEA), tw, cx, 0.08, 0.02); cyl(0.019, 0.05 + k * 0.03, K.liquid(0x6E5A9A), tw, cx, 0.24 - k * 0.06, 0.02);
      cyl(0.026, 0.02, M.drivePlate, tw, cx, 0.05, 0.02); cyl(0.026, 0.02, M.drivePlate, tw, cx, 0.47, 0.02);
    });
    [0.12, 0.36].forEach(function (y) { box(0.2, 0.014, 0.014, M.alu, tw, 0, y, -0.02); });

    var vp = new T.Group(); vp.position.set(0.1, 0.14, 0.05); g.add(vp);
    box(0.16, 0.3, 0.05, M.panel, vp, 0, 0, -0.08);
    var head = cyl(0.058, 0.035, M.alu, vp, 0, 0.17, -0.04); head.rotation.x = Math.PI / 2; head.position.set(0, 0.17, -0.035);
    var knob = cyl(0.022, 0.03, M.dark, vp, 0, 0.17, -0.01); knob.rotation.x = Math.PI / 2; knob.position.set(0, 0.17, -0.01);
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, px = Math.cos(a) * 0.044, py = 0.17 + Math.sin(a) * 0.044;
      var pt = cyl(0.006, 0.02, M.steel, vp, px, py, -0.005); pt.rotation.x = Math.PI / 2; pt.position.set(px, py, -0.005); }
    lamp(vp, 0, 0.245, -0.03, 11);
    var car = K.carousel(10, new T.MeshStandardMaterial({ color: 0x7E64B2, roughness: 0.5 })); car.position.set(0.23, 0.14, 0.08); g.add(car);
    var VY = 0.31 + 0.14, VZ = 0.045;
    tube(g, [[-0.3, 0.2, 0.12], [-0.26, 0.18, 0.2], [0.0, 0.2, 0.21], [0.056, VY - 0.03, VZ]], C.yin, 11, 0.004);
    tube(g, [[0.07, VY + 0.04, VZ], [0.04, 0.78, 0.06], [-0.215, 0.78, -0.02], [-0.215, 0.71, -0.02]], C.yin, 11, 0.004);
    tube(g, [[-0.215, 0.2, -0.02], [-0.21, 0.165, 0.05], [0.0, 0.17, 0.12], [0.06, VY - 0.045, VZ]], C.yout, 11, 0.004);
    tube(g, [[0.144, VY, VZ], [0.2, 0.36, 0.1], [0.23, 0.26, 0.1], [0.23, 0.215, 0.08]], C.yout, 11, 0.004);
    tube(g, [[0.3, 0.2, 0.06], [0.33, 0.2, 0.06]], C.yout, 11, 0.004);
    return g;
  }
  return { bay: bay, clm: clm };
})();


;
// Hide / show walls: each scene registers its wall objects (wall panels, their glow and wall-hung light washes).
// Equipment, benches, floors and floor lighting are never registered, so they always stay visible.
window.LAEWalls = (function () {
  'use strict';
  var list = [], shown = true;
  function add(o) { if (o && list.indexOf(o) < 0) { o.userData.wallToggle = true; o.userData.mergeRoot = true; list.push(o); o.visible = shown; } return o; }
  function set(on) {
    shown = !!on;
    list.forEach(function (o) { o.visible = shown; });
    if (window.Stage) { if (Stage.shadows) Stage.shadows(); Stage.invalidate(); }
    return shown;
  }
  return { add: add, set: set, shown: function () { return shown; }, count: function () { return list.length; } };
})();


;
// Lab room shell for 0.9i: cool-white raised hexagonal wall panels with recessed, backlit seams.
// Walls run along the back, the two chamfered back corners (angled facets, like the sides of a hexagon) and the two
// side walls; the front is open (cutaway). Tiles, seam glow and the soft seam halo are three InstancedMeshes (three draw calls per room).
window.HexWall = (function () {
  'use strict';
  var T = THREE;
  function lin(h) { return new T.Color(h).convertSRGBToLinear(); }
  var tileMat = null;
  function mat() {
    if (tileMat) return tileMat;
    tileMat = new T.MeshPhysicalMaterial({ color: lin(0xF5F7F9), roughness: 0.34, metalness: 0, clearcoat: 0.45, clearcoatRoughness: 0.28, envMapIntensity: 0.8 });
    tileMat.userData.keepWhite = true; return tileMat;
  }
  function hexShape(r) { var s = new T.Shape(); for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3, x = r * Math.cos(a), y = r * Math.sin(a); if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; }
  function tileGeo(r) {
    var bev = 0.022, th = 0.016, g = new T.ExtrudeGeometry(hexShape(r - bev), { depth: 0.012, bevelEnabled: true, bevelThickness: th, bevelSize: bev, bevelSegments: 2, curveSegments: 1 });
    g.translate(0, 0, th); g.computeVertexNormals(); return g;          // back face at z = 0, raised front at about 0.044
  }
  function plateGeo(r) { return new T.ShapeGeometry(hexShape(r)); }
  // soft reflected seam light: a hex ring just in front of each tile, opaque-ish at the seam edge and fading inwards
  // (alpha from a 1-D gradient on uv.y), so the bevel next to every seam picks up a faint tint of the seam colour
  function haloGeo(r0, r1) {
    var pos = [], uv = [], idx = [];
    for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3, c = Math.cos(a), sn = Math.sin(a);
      pos.push(r1 * c, r1 * sn, 0, r0 * c, r0 * sn, 0); uv.push(0, 1, 0, 0); }
    for (var k = 0; k < 6; k++) { var o0 = 2 * k, o1 = 2 * ((k + 1) % 6); idx.push(o0, o1, o0 + 1, o1, o1 + 1, o0 + 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function haloMap() {
    var c = document.createElement('canvas'); c.width = 4; c.height = 64; var x = c.getContext('2d'), gr = x.createLinearGradient(0, 64, 0, 0);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.55, '#141414'); gr.addColorStop(0.85, '#6a6a6a'); gr.addColorStop(1, '#ffffff');
    x.fillStyle = gr; x.fillRect(0, 0, 4, 64); var t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; return t;
  }

  // segs: [{ a: [x, z], b: [x, z], zone: fn(u01, x, z) -> hex }], inward normals point to (cx, cz).
  function build(segs, H, o) {
    var R = o.r || 0.42, TW = o.tw || 0.07, BEAD = 0.045, g = new T.Group(), V = T.Vector3, cx = o.cx || 0, cz = o.cz || 0;
    g.name = 'lab-walls';
    var placed = [];
    segs.forEach(function (sg, si) {
      var p0 = new V(sg.a[0], 0, sg.a[1]), p1 = new V(sg.b[0], 0, sg.b[1]), L = p0.distanceTo(p1), e = p1.clone().sub(p0).normalize(), n = new V(-e.z, 0, e.x);
      if (n.dot(new V(cx - p0.x, 0, cz - p0.z)) < 0) n.negate();
      sg.L = L; sg.e = e; sg.n = n; sg.p0 = p0;
      var mid = p0.clone().add(p1).multiplyScalar(0.5), ext = sg.extA || 0, extB = sg.extB || 0;
      var slab = new T.Mesh(new T.BoxGeometry(L + ext + extB, H, TW), o.wall); slab.position.copy(mid).addScaledVector(n, -TW / 2).addScaledVector(e, (extB - ext) / 2); slab.position.y = H / 2;
      slab.rotation.y = Math.atan2(-e.z, e.x); slab.receiveShadow = true; g.add(slab);
      var bead = new T.Mesh(new T.CylinderGeometry(BEAD, BEAD, L + ext + extB, 16), o.wall); bead.rotation.z = Math.PI / 2; var bg = new T.Group(); bg.add(bead);
      bg.position.copy(slab.position); bg.position.y = H; bg.rotation.y = slab.rotation.y; g.add(bg);
      var trim = new T.Mesh(new T.BoxGeometry(L, 0.06, 0.012), o.trim); trim.position.copy(mid).addScaledVector(n, 0.006); trim.position.y = 0.03; trim.rotation.y = slab.rotation.y; g.add(trim);
      // hex grid, pointy-top, kept fully inside the panel field (an inset leaves a clean white frame)
      var m = 0.14, vb = 0.2, vt = H - 0.16, w = Math.sqrt(3) * R, rows = Math.floor((vt - vb - 2 * R) / (1.5 * R)) + 1, used = (rows - 1) * 1.5 * R + 2 * R, v0 = vb + (vt - vb - used) / 2 + R;
      var cols0 = Math.floor((L - 2 * m) / w), base = m + (L - 2 * m - cols0 * w) / 2 + w / 2;
      for (var j = 0; j < rows; j++) {
        var v = v0 + j * 1.5 * R;
        for (var u = base + (j % 2) * w / 2; u + w / 2 <= L - m + 1e-6; u += w) placed.push({ sg: sg, u: u, v: v, hex: sg.zone(u / L, p0.x + e.x * u, p0.z + e.z * u) });
      }
    });
    var n = placed.length, tiles = new T.InstancedMesh(tileGeo(R * 0.955), mat(), n), plates = new T.InstancedMesh(plateGeo(R * 1.0), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n);
    var halo = new T.InstancedMesh(haloGeo(R * 0.62, R * 0.95), new T.MeshBasicMaterial({ color: 0xffffff, alphaMap: haloMap(), transparent: true, opacity: o.halo || 0.3, depthWrite: false, toneMapped: false }), n), hc = new T.Color(), M6 = new T.Matrix4();
    var M4 = new T.Matrix4(), M5 = new T.Matrix4(), up = new V(0, 1, 0), col = new T.Color(), white = new T.Color(1, 1, 1);
    placed.forEach(function (q, k) {
      var sg = q.sg, ex = sg.e.clone(); if (new V().crossVectors(ex, up).dot(sg.n) < 0) ex.negate();
      var pos = sg.p0.clone().addScaledVector(sg.e, q.u); pos.y = q.v;
      M4.makeBasis(ex, up, sg.n).setPosition(pos.clone().addScaledVector(sg.n, 0.006)); tiles.setMatrixAt(k, M4);
      M5.makeBasis(ex, up, sg.n).setPosition(pos.clone().addScaledVector(sg.n, 0.003)); plates.setMatrixAt(k, M5);
      var fade = 1 - 0.45 * Math.min(1, q.v / H);
      col.copy(lin(q.hex)).lerp(white, 0.12).multiplyScalar((o.glow || 0.9) * fade); plates.setColorAt(k, col);
      M6.makeBasis(ex, up, sg.n).setPosition(pos.clone().addScaledVector(sg.n, 0.051)); halo.setMatrixAt(k, M6);
      hc.copy(lin(q.hex)).lerp(white, 0.2); halo.setColorAt(k, hc);
    });
    tiles.instanceMatrix.needsUpdate = true; plates.instanceMatrix.needsUpdate = true; if (plates.instanceColor) plates.instanceColor.needsUpdate = true;
    tiles.receiveShadow = true; tiles.castShadow = false; tiles.userData.merged = true; tiles.name = 'hex-tiles';
    plates.userData.merged = true; plates.userData.overlay = true; plates.raycast = function () {}; plates.name = 'hex-seam-glow';
    tiles.frustumCulled = false; plates.frustumCulled = false;
    halo.instanceMatrix.needsUpdate = true; if (halo.instanceColor) halo.instanceColor.needsUpdate = true;
    halo.userData.merged = true; halo.userData.overlay = true; halo.raycast = function () {}; halo.name = 'hex-seam-halo'; halo.frustumCulled = false; halo.renderOrder = 2;
    g.add(plates); g.add(tiles); g.add(halo);
    // rounded joints and the open front ends
    (o.joints || []).forEach(function (p) { var s = new T.Mesh(new T.SphereGeometry(BEAD, 16, 12), o.wall); s.position.set(p[0], H, p[1]); g.add(s); });
    (o.ends || []).forEach(function (p) { var c = new T.Mesh(new T.CylinderGeometry(BEAD, BEAD, H, 16), o.wall); c.position.set(p[0], H / 2, p[1]); g.add(c);
      var s = new T.Mesh(new T.SphereGeometry(BEAD, 16, 12), o.wall); s.position.set(p[0], H, p[1]); g.add(s); });
    g.userData.segs = segs; g.userData.tiles = n;
    return { group: g, tiles: tiles, plates: plates, halo: halo, segs: segs };
  }
  return { build: build };
})();


;
// Illustrative sample carrier: a compact differential-drive base with two drive wheels, four swivel casters, a sealed
// sample tote, a sensor mast and status lights. It carries samples only (no arm, no liquid handling, no equipment
// operation) and no autonomy is implemented: in the Lab it simply replays a fixed illustrative path.
window.AMR = (function () {
  'use strict';
  var T = THREE, shadowTex = null;
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  var M = null;
  function mats() {
    if (M) return M;
    M = {
      body: new T.MeshPhysicalMaterial({ color: lin(0xF4F6F8), roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.9 }),
      band: new T.MeshStandardMaterial({ color: lin(0x2B3238), roughness: 0.55, metalness: 0.1 }),
      tyre: new T.MeshStandardMaterial({ color: lin(0x1C2125), roughness: 0.85 }),
      hub: new T.MeshStandardMaterial({ color: lin(0xB9C1C7), roughness: 0.35, metalness: 0.6 }),
      deck: new T.MeshStandardMaterial({ color: lin(0xDDE3E7), roughness: 0.5 }),
      tote: new T.MeshPhysicalMaterial({ color: lin(0xE9EEF1), roughness: 0.4, clearcoat: 0.3 }),
      cap: new T.MeshStandardMaterial({ color: lin(0x0FA697), roughness: 0.4 }),
      vial: new T.MeshStandardMaterial({ color: lin(0xF7FAFB), roughness: 0.15, transparent: true, opacity: 0.7 }),
      mast: new T.MeshStandardMaterial({ color: lin(0xC9D0D5), roughness: 0.3, metalness: 0.7 }),
      sensor: new T.MeshStandardMaterial({ color: lin(0x15191C), roughness: 0.25, metalness: 0.2 }),
      glow: new T.MeshBasicMaterial({ color: lin(0x2DD4BF), toneMapped: false })
    };
    M.glow.userData.amrGlow = true;
    return M;
  }
  function rounded(w, d, h, r, m) {
    var s = new T.Shape(), x = -w / 2, z = -d / 2;
    s.moveTo(x + r, z); s.lineTo(x + w - r, z); s.quadraticCurveTo(x + w, z, x + w, z + r); s.lineTo(x + w, z + d - r);
    s.quadraticCurveTo(x + w, z + d, x + w - r, z + d); s.lineTo(x + r, z + d); s.quadraticCurveTo(x, z + d, x, z + d - r); s.lineTo(x, z + r); s.quadraticCurveTo(x, z, x + r, z);
    var bev = Math.min(0.02, h * 0.25), g = new T.ExtrudeGeometry(s, { depth: h - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); g.translate(0, bev, 0);
    var o = new T.Mesh(g, m); o.castShadow = false; o.receiveShadow = true; return o;
  }
  function blob() {
    if (shadowTex) return shadowTex;
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(20,28,34,0.85)'); gr.addColorStop(0.45, 'rgba(20,28,34,0.42)'); gr.addColorStop(1, 'rgba(20,28,34,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shadowTex = new T.CanvasTexture(c); return shadowTex;
  }
  function cyl(r, h, m, x, y, z, p, seg) { var o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 16), m); o.position.set(x, y + h / 2, z); p.add(o); return o; }
  function shadowPlane(w, d, op) {
    var sh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: blob(), transparent: true, opacity: op, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.003; sh.userData.overlay = true; sh.raycast = function () {}; return sh;
  }
  // Drive wheel: tyre + hub, spinning about the local z axle; the wheel centre sits at its radius so the tyre touches the floor.
  function wheel(k, r, w) {
    var spin = new T.Group(), t = new T.Mesh(new T.CylinderGeometry(r, r, w, 24), k.tyre), h = new T.Mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, w + 0.004, 16), k.hub);
    t.rotation.x = Math.PI / 2; h.rotation.x = Math.PI / 2; spin.add(t); spin.add(h);
    var spoke = new T.Mesh(new T.BoxGeometry(r * 1.0, r * 0.18, w + 0.006), k.tyre); spin.add(spoke);
    return spin;
  }
  function caster(k, r) {
    var yaw = new T.Group(), fork = new T.Mesh(new T.BoxGeometry(0.03, 0.035, 0.026), k.hub), roll = new T.Group();
    fork.position.set(-0.008, 2 * r + 0.012, 0); yaw.add(fork);
    var t = new T.Mesh(new T.CylinderGeometry(r, r, 0.016, 14), k.tyre); t.rotation.x = Math.PI / 2; roll.add(t);
    roll.position.set(-0.014, r, 0); yaw.add(roll); yaw.userData.roll = roll; return yaw;
  }
  var R_DRIVE = 0.055, R_CASTER = 0.02, TRACK = 0.42;
  function build(opts) {
    var k = mats(), g = new T.Group(), W = 0.48, L = 0.62, CLR = 0.028, H = 0.2;
    g.name = 'amr-sample-carrier'; g.userData.dynamic = true;
    g.add(shadowPlane(L * 1.45, W * 1.5, 1.0));
    var wheels = [], casters = [];
    // Body: clearance under the base so wheels and casters read as the only floor contacts.
    var base = rounded(L, W - 0.07, H, 0.09, k.body); base.position.y = CLR + 0.012; g.add(base);
    var band = rounded(L + 0.01, W - 0.06, 0.045, 0.095, k.band); band.position.y = CLR; g.add(band);
    var strip = rounded(L + 0.012, W - 0.058, 0.012, 0.096, k.glow); strip.position.y = CLR + 0.13; strip.userData.overlay = true; g.add(strip);
    var bar = new T.Mesh(new T.BoxGeometry(0.01, 0.026, W * 0.42), k.glow); bar.position.set(L / 2 + 0.003, CLR + 0.09, 0); bar.userData.overlay = true; g.add(bar);
    [-1, 1].forEach(function (s) {
      var wl = wheel(k, R_DRIVE, 0.034); wl.position.set(0, R_DRIVE, s * TRACK / 2); wl.userData.side = s; g.add(wl); wheels.push(wl);
      var arch = new T.Mesh(new T.BoxGeometry(0.15, 0.012, 0.04), k.band); arch.position.set(0, 2 * R_DRIVE + 0.012, s * TRACK / 2); g.add(arch);
    });
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) { var c = caster(k, R_CASTER); c.position.set(q[0] * (L / 2 - 0.07), 0, q[1] * (W / 2 - 0.09)); g.add(c); casters.push(c); });
    var top = CLR + 0.012 + H;
    cyl(0.045, 0.035, k.sensor, L / 2 - 0.08, top, 0, g, 20);
    var deck = rounded(L - 0.1, W - 0.14, 0.015, 0.06, k.deck); deck.position.y = top; g.add(deck);
    var tote = rounded(0.34, 0.28, 0.1, 0.025, k.tote); tote.position.set(-0.03, top + 0.015, 0); g.add(tote);
    for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) {
      var x = -0.16 + i * 0.075, z = -0.075 + j * 0.075;
      cyl(0.014, 0.07, k.vial, x, top + 0.085, z, g, 10); cyl(0.016, 0.018, k.cap, x, top + 0.155, z, g, 10);
    }
    var mx = -L / 2 + 0.07; cyl(0.015, 0.55, k.mast, mx, top, 0, g, 12);
    var head = new T.Mesh(new T.BoxGeometry(0.06, 0.05, 0.11), k.sensor); head.position.set(mx + 0.01, top + 0.575, 0); g.add(head);
    var lamp = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, 0.032, 14), k.glow); lamp.position.set(mx, top + 0.62, 0); lamp.userData.overlay = true; g.add(lamp);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = false; if (!o.userData.overlay) o.receiveShadow = true; } });
    g.userData.rig = { wheels: wheels, casters: casters };
    if (opts && opts.scale) g.scale.setScalar(opts.scale);
    return g;
  }

  // Motion: a fixed illustrative replay. Smooth (jerk-limited) acceleration and braking, heading on the path tangent,
  // an on-the-spot turn during each pause, wheels rolling with distance travelled.
  var V = 0.3, TR = 1.8, DWELL = 4.5, TURN = 2.4, GLOW = lin(0x2DD4BF);
  var lab = null;
  function path(group, pts, staticAt) {
    var q = [pts[0]];
    for (var i = 1; i < pts.length - 1; i++) {
      var a = pts[i].clone().sub(pts[i - 1]).normalize(), b = pts[i + 1].clone().sub(pts[i]).normalize(), r = 0.45;
      q.push(pts[i].clone().addScaledVector(a, -r), pts[i].clone().addScaledVector(a, -r * 0.3).addScaledVector(b, r * 0.3), pts[i].clone().addScaledVector(b, r));
    }
    q.push(pts[pts.length - 1]);
    var curve = new T.CatmullRomCurve3(q, false, 'centripetal');
    lab = { g: group, curve: curve, len: curve.getLength(), staticAt: staticAt, last: null };
    lab.run = 2 * TR + Math.max(0, lab.len - V * TR) / V;
    lab.cycle = 2 * (lab.run + DWELL);
    place(staticAt * lab.len, 0, 0, 0, false); return lab;
  }
  function sm(x) { return x * x * x - x * x * x * x / 2; }
  function travelled(t) {
    var Lp = lab.len, T1 = lab.run, cr = V * TR / 2;
    if (t <= 0) return 0; if (t >= T1) return Lp;
    if (t < TR) return V * TR * sm(t / TR);
    if (t > T1 - TR) return Lp - V * TR * sm((T1 - t) / TR);
    return cr + V * (t - TR);
  }
  function speed(t) { var T1 = lab.run, x = t < TR ? t / TR : t > T1 - TR ? (T1 - t) / TR : 1; x = Math.max(0, Math.min(1, x)); return V * x * x * (3 - 2 * x); }
  function heading(s) { var t = lab.curve.getTangentAt(Math.min(0.9999, Math.max(0.0001, s / lab.len))); return Math.atan2(-t.z, t.x); }
  function place(s, extraYaw, roll, spin, turning) {
    var p = lab.curve.getPointAt(Math.min(1, Math.max(0, s / lab.len))), g = lab.g, rig = g.userData.rig;
    g.position.set(p.x, 0, p.z); g.rotation.y = heading(s) + extraYaw;
    if (!rig) return;
    rig.wheels.forEach(function (w) { w.rotation.z = -(roll + w.userData.side * spin * TRACK / 2) / R_DRIVE; });
    rig.casters.forEach(function (c) { c.rotation.y += ((turning ? 1.1 : 0) - c.rotation.y) * 0.25; c.userData.roll.rotation.z = -roll / R_CASTER; });
  }
  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function tick(now, anim) {
    if (!lab) return false;
    if (!anim) { if (lab.last !== 'still') { lab.last = 'still'; place(lab.staticAt * lab.len, 0, 0, 0, false); mats().glow.color.copy(GLOW); return true; } return false; }
    var c = lab.cycle, R = lab.run, Lp = lab.len, n = Math.floor(now / 1000 / c), s = (now / 1000) % c, glow = 0.85, turnStart = 0.9, r0 = 2 * Lp * n, w0 = -2 * Math.PI * n;
    // Phase A: pause at the feed bench (loading), turning on the spot towards the path.
    if (s < DWELL) { var a = ease((s - turnStart) / TURN); place(0, Math.PI * (1 - a), r0, w0 - Math.PI * a, a > 0 && a < 1); glow = 1.0; }
    else if (s < DWELL + R) { var d = travelled(s - DWELL); place(d, 0, r0 + d, w0 - Math.PI, false); glow = 0.8 + 0.25 * speed(s - DWELL) / V; }
    else if (s < 2 * DWELL + R) { var b = ease((s - DWELL - R - turnStart) / TURN); place(Lp, Math.PI * b, r0 + Lp, w0 - Math.PI * (1 + b), b > 0 && b < 1); glow = 1.0; }
    else { var e = travelled(s - 2 * DWELL - R); place(Lp - e, Math.PI, r0 + Lp + e, w0 - 2 * Math.PI, false); glow = 0.8 + 0.25 * speed(s - 2 * DWELL - R) / V; }
    mats().glow.color.copy(GLOW).multiplyScalar(glow);
    lab.last = s; return true;
  }
  function state() { if (!lab) return null; var g = lab.g; return { x: g.position.x, z: g.position.z, yaw: g.rotation.y, wheel: g.userData.rig ? g.userData.rig.wheels[0].rotation.z : 0, len: lab.len, cycle: lab.cycle }; }
  return { build: build, path: path, tick: tick, state: state };
})();


;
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


;
window.LabScene = (function () {
  'use strict';
  var T = THREE, K = window.DLKit, DM = window.DarklabModels, KM = K.M;
  var BENCH_H = 0.9, BENCH_D = 0.8, GAP = 0.16, GA = 0xE2B34A, GB = 0x6FB7A2;

  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  function mat(hex, rough, metal, extra) {
    var o = { color: lin(hex), roughness: rough, metalness: metal || 0, envMapIntensity: metal > 0.5 ? 1 : 0.5 };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return new T.MeshStandardMaterial(o);
  }
  function white(hex, rough, cc) { var m = new T.MeshPhysicalMaterial({ color: lin(hex), roughness: rough, metalness: 0, clearcoat: cc || 0, clearcoatRoughness: 0.25, envMapIntensity: 0.75 }); m.userData.keepWhite = true; return m; }
  var RM = {
    floor: mat(0x7A838B, 0.42, 0, { envMapIntensity: 0.25 }),
    wall: white(0xF6F8F9, 0.55, 0.12), wallTrim: white(0xE4E8EB, 0.5), joint: mat(0xDCE1E5, 0.6), slot: mat(0xD3D9DE, 0.5), slab: white(0xE9EDF0, 0.5),
    top: white(0xF9FAFB, 0.24, 0.55), carcass: white(0xEFF2F4, 0.36, 0.2), kick: mat(0xC4CCD2, 0.6), handle: KM.steel(),
    lightPanel: new T.MeshBasicMaterial({ color: 0xFFFFFF }),
    carrier: mat(0xB9BDB8, 0.85), frame: white(0xDCE1E5, 0.32), hose: mat(0xF4F6F4, 0.4)
  };
  RM.topDark = RM.top; RM.carcassB = RM.carcass; RM.spine = white(0xF2F5F7, 0.45); RM.spineB = RM.spine;
  RM.floor.userData.keepWhite = true;
  function box(w, h, d, m, x, y, z, parent, shadow) {
    var g = new T.BoxGeometry(w, h, d), o = new T.Mesh(g, m);
    o.position.set(x, y + h / 2, z); o.castShadow = shadow !== false; o.receiveShadow = true;
    if (parent) parent.add(o); return o;
  }
  function cyl(r, h, m, x, y, z, parent, axis, r2) {
    var g = new T.CylinderGeometry(r2 == null ? r : r2, r, h, 24), o = new T.Mesh(g, m);
    if (axis === 'x') { o.rotation.z = Math.PI / 2; o.position.set(x, y, z); } else if (axis === 'z') { o.rotation.x = Math.PI / 2; o.position.set(x, y, z); } else o.position.set(x, y + h / 2, z);
    o.castShadow = true; o.receiveShadow = true; if (parent) parent.add(o); return o;
  }

  function dl(fn, opts) {
    var inner = DM[fn](opts || {}), g = new T.Group();
    DM.setPortsVisible(inner, false); inner.scale.setScalar(0.001); g.add(inner);
    return g;
  }
  function group() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
  function row(items, gap) {
    var g = new T.Group(), boxes = items.map(function (it) { it.updateMatrixWorld(true); return new T.Box3().setFromObject(it); });
    var total = boxes.reduce(function (s, b) { return s + b.max.x - b.min.x; }, 0) + gap * (items.length - 1), x = -total / 2;
    items.forEach(function (it, i) { var b = boxes[i]; it.position.x += x - b.min.x; it.position.y -= b.min.y; it.position.z -= (b.min.z + b.max.z) / 2; x += b.max.x - b.min.x + gap; g.add(it); });
    return g;
  }

  function bench(len, dark) {
    var g = new T.Group(), top = dark ? RM.topDark : RM.top, car = dark ? RM.carcassB : RM.carcass, n = Math.max(1, Math.round(len / 0.6)), w = len / n;
    box(len, 0.1, BENCH_D - 0.08, RM.kick, 0, 0, -0.02, g);
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + w * (i + 0.5);
      box(w - 0.006, BENCH_H - 0.14, BENCH_D - 0.04, car, x, 0.1, 0, g);
      box(w * 0.5, 0.012, 0.016, RM.handle, x, BENCH_H - 0.2, BENCH_D / 2 - 0.01, g, false);
      box(w - 0.02, 0.004, 0.004, RM.wallTrim, x, 0.52, BENCH_D / 2 - 0.018, g, false);
    }
    box(len + 0.02, 0.035, BENCH_D + 0.03, top, 0, BENCH_H - 0.035, 0, g);
    if (dark) { box(len, 0.025, 0.3, top, 0, BENCH_H + 0.42, -BENCH_D / 2 + 0.17, g); [-1, 1].forEach(function (s) { box(0.03, 0.45, 0.03, RM.frame, s * (len / 2 - 0.05), BENCH_H, -BENCH_D / 2 + 0.06, g); }); }
    box(len, 0.46, 0.05, dark ? RM.spineB : RM.spine, 0, BENCH_H, -BENCH_D / 2 + 0.04, g);
    for (var j = 0; j < n; j++) box(0.08, 0.05, 0.01, RM.kick, -len / 2 + w * (j + 0.5), BENCH_H + 0.14, -BENCH_D / 2 + 0.07, g, false);
    return g;
  }
  function hood(contents) {
    var g = new T.Group(), W = 1.7, D = 0.74, H = 1.35, t = 0.04;
    box(t, H, D, RM.carcass, -W / 2 + t / 2, 0, 0, g); box(t, H, D, RM.carcass, W / 2 - t / 2, 0, 0, g);
    box(W, t, D, RM.carcass, 0, 0, -D / 2 + t / 2, g); box(W, 0.32, D, RM.carcass, 0, H, 0, g);
    box(W - 2 * t, H, 0.02, RM.wallTrim, 0, 0, -D / 2 + 0.03, g);
    cyl(0.12, 0.5, RM.frame, 0, H + 0.32, -0.12, g);
    var sash = box(W - 2 * t, 0.62, 0.012, KM.glass(), 0, H - 0.66, D / 2 - 0.03, g, false); sash.renderOrder = 2;
    box(W - 2 * t, 0.04, 0.03, KM.graphite(), 0, H - 0.68, D / 2 - 0.03, g);
    box(0.5, 0.02, 0.02, RM.handle, 0, H - 0.71, D / 2 + 0.0, g, false);
    contents.position.z = 0.02; g.add(contents);
    return g;
  }
  function cascade(n) {
    var g = new T.Group(), cw = 0.15, ch = 0.26, cd = 0.3, pitch = 0.19, len = pitch * n + 0.12;
    box(len, 0.04, cd + 0.12, KM.steel(), 0, 0, 0, g);
    [-1, 1].forEach(function (s) { box(0.03, 0.62, 0.03, RM.frame, s * (len / 2 - 0.02), 0.04, -cd / 2 - 0.03, g); });
    box(len, 0.03, 0.03, RM.frame, 0, 0.63, -cd / 2 - 0.03, g);
    cyl(0.012, len - 0.06, KM.steel(), 0, 0.55, -cd / 2 + 0.02, g, 'x');
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + 0.06 + pitch * (i + 0.5), tint = new T.Color().setHSL(0.12 - i * 0.014, 0.5, 0.7).convertSRGBToLinear();
      var liquid = new T.MeshStandardMaterial({ color: tint, roughness: 0.15, transparent: true, opacity: 0.8 });
      box(cw, 0.03, cd, KM.graphite(), x, 0.04, 0, g);
      box(cw - 0.02, ch * 0.62, cd - 0.03, liquid, x, 0.075, 0, g, false);
      var shell = box(cw, ch, cd, KM.glass(), x, 0.07, 0, g, false); shell.renderOrder = 2;
      box(cw + 0.006, 0.03, cd + 0.006, KM.shell(), x, 0.07 + ch, 0, g);
      cyl(0.006, 0.2, KM.steel(), x, 0.36, -cd / 2 + 0.02, g);
      cyl(0.022, 0.03, KM.graphite(), x, 0.36, 0.06, g);
      if (i < n - 1) cyl(0.007, pitch - cw + 0.02, KM.steel(), x + pitch / 2, 0.2, cd / 2 - 0.05, g, 'x');
    }
    return g;
  }
  // Room shell: floor group plus a separate wall group (raised hex panels, chamfered back corners) so walls can be hidden.
  function room(W, D, H, cut, zone) {
    var g = new T.Group(), fg = new T.Group(), fl = new T.Mesh(new T.PlaneGeometry(W, D), RM.floor), TW = 0.07, s3 = Math.sqrt(3);
    fg.name = 'lab-floor'; fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fg.add(fl);
    box(W + 0.16, 0.14, D + 0.08, RM.slab, 0, -0.142, 0.04, fg, false);
    var xl = -W / 2, xr = W / 2, zb = -D / 2, zf = D / 2, a = cut, b = cut * s3;
    var segs = [
      { a: [xl, zf], b: [xl, zb + b], zone: function () { return zone('L'); }, extA: TW },
      { a: [xl, zb + b], b: [xl + a, zb], zone: function () { return zone('FL'); } },
      { a: [xl + a, zb], b: [xr - a, zb], zone: function (u, x) { return zone('B', x); } },
      { a: [xr - a, zb], b: [xr, zb + b], zone: function () { return zone('FR'); } },
      { a: [xr, zb + b], b: [xr, zf], zone: function () { return zone('R'); }, extB: TW }
    ];
    var hw = window.HexWall.build(segs, H, { wall: RM.wall, trim: RM.wallTrim, r: 0.42, tw: TW, cx: 0, cz: 0, glow: 1.0,
      joints: [[xl - TW / 2, zb + b], [xl + a - TW * 0.3, zb - TW / 2], [xr - a + TW * 0.3, zb - TW / 2], [xr + TW / 2, zb + b]], ends: [[xl - TW / 2, zf], [xr + TW / 2, zf]] });
    DM.Set3.merge(fg); DM.Set3.merge(hw.group);
    g.add(fg); g.add(hw.group); g.userData.walls = hw.group; g.userData.segs = segs; g.userData.accents = [];
    return g;
  }
  function pipeRack(len, y, z) {
    var g = new T.Group();
    [0, 0.12, 0.24].forEach(function (dz, i) { cyl(i === 1 ? 0.025 : 0.018, len, KM.steel(), 0, y + i * 0.02, z + dz, g, 'x'); });
    for (var x = -len / 2 + 0.5; x <= len / 2; x += 2) { box(0.03, 0.9, 0.03, RM.frame, x, y - 0.02, z + 0.12, g); box(0.03, 0.03, 0.34, RM.frame, x, y - 0.05, z + 0.12, g); }
    return g;
  }

  function unit(id, obj) { obj.userData.unitId = id; obj.name = id; return obj; }
  function build() {
    var root = new T.Group(), units = [], stages = {}, D = 9, H = 3.6, z0 = -1.6, RB = -D / 2, FR = D / 2, Dr, zc, LM = window.LabModules;
    function mod(id, fn, code, name) {
      var g = unit(id, fn()); g.updateMatrixWorld(true); var b = new T.Box3().setFromObject(g), pl = LM.plate(code, name);
      pl.scale.setScalar(Math.min(0.62, (b.max.x - b.min.x) / 1.4)); pl.position.set((b.min.x + b.max.x) / 2, b.max.y + 0.16, b.max.z + 0.02); g.add(pl);
      box(0.012, 0.12, 0.012, RM.frame, (b.min.x + b.max.x) / 2, b.max.y, b.max.z - 0.01, g, false);
      return g;
    }
    var LA = window.LabApparatus; LA.reset();
    function rcv(hexes) { return row(hexes.map(function (h) { return LA.receiver(null, 0, 0, h); }), 0.05); }

    var plan = [
      { id: 'feed', zone: 'A', side: 'L', items: [
        unit('feed-intake', row([dl('feedBottle'), dl('feedBottle')], 0.04)), unit('sample-carousel', LA.carousel(12)),
        unit('feed-handoff', window.LabAnalytics.handoff()), unit('mill', LA.mill()), unit('doser', LA.doser()), unit('conditioner', LA.conditioner()) ] },
      { id: 'rackA', zone: 'A', side: 'L', items: [ unit('sx-rack', LA.sxOptions()), unit('sx-receivers', rcv([LA.C.light, LA.C.heavy])) ] },
      { id: 'column', zone: 'A', items: [ unit('mod-clmx', window.LabBay.clm()) ] },
      { id: 'rackB', zone: 'A', items: [ unit('hx-rack', LA.heavyRack().g), unit('hx-receivers', rcv([GA, GB])) ] },
      { id: 'bay', island: true, items: [] },
      { id: 'finish', zone: 'A', items: [ unit('filter', dl('filterStation')), unit('centrifuge', dl('centrifuge')), unit('oven', dl('dryingOven')), unit('furnace', K.build('furnace', { w: 0.62, h: 0.43, d: 0.36 })) ] },
      { id: 'qc', zone: 'B', dark: true, items: [ unit('sample-loop', window.LabAnalytics.sampleLoop()), unit('uvvis', window.LabAnalytics.uvvis()), unit('raman', window.LabAnalytics.raman()),
        unit('edxrf', window.LabAnalytics.edxrf()), unit('qc-rack', dl('vialRack')), unit('assay-out', window.LabAnalytics.assayBox()) ],
        floor: [unit('sem-eds', window.LabAnalytics.semEds())] }
    ];
    var LL = window.LabLight, GLOW = { feed: LL.C.ice, rackA: LL.C.teal, column: LL.C.teal, rackB: LL.C.teal, bay: LL.C.violet, finish: LL.C.ice, qc: LL.C.lilac };
    function benchOf(r, dark, hex) { var b = new T.Box3().setFromObject(r), len = b.max.x - b.min.x + 0.5, g = new T.Group(); g.add(DM.Set3.merge(bench(len, dark))); g.add(LL.benchGlow(len, BENCH_D, BENCH_H, hex || LL.C.teal)); r.position.set(0, BENCH_H, -0.04); g.add(r); g.userData.len = len; return g; }
    var zoneSpan = { A: [null, null], B: [null, null], L: null }, PART = 0.9, AISLE = 1.5, zB = z0 + 0.55, px = 0;
    var built = plan.map(function (st) {
      if (st.island) return null;
      var sg = benchOf(row(st.items, GAP), st.dark, GLOW[st.id]); sg.name = st.id; sg.userData.zone = st.zone; return sg;
    });
    var zL = z0 - BENCH_D / 2;
    [1, 0].forEach(function (i) {
      var sg = built[i], len = sg.userData.len;
      sg.rotation.y = Math.PI / 2; sg.position.set(0, 0, zL + len / 2);
      sg.userData.viewDir = new T.Vector3(0.95, 0.62, 0.55); sg.userData.side = 'L';
      sg.userData.span = [-BENCH_D / 2, BENCH_D / 2]; sg.userData.zspan = [zL, zL + len]; zL += len + 0.25;
    });
    zoneSpan.L = [z0 - BENCH_D / 2, zL];
    var x = BENCH_D / 2 + 0.2;
    plan.forEach(function (st, i) {
      var sg = built[i]; if (!sg) return; var len = sg.userData.len;
      if (st.side === 'L') { root.add(sg); stages[st.id] = sg; }
      else {
        if (st.zone === 'B' && zoneSpan.B[0] == null) { px = x - 0.2 + PART / 2; x += PART; }
        var fx = len / 2 + 0.25;
        (st.floor || []).forEach(function (f) { var fb = new T.Box3().setFromObject(f); f.position.set(fx - fb.min.x, -fb.min.y, -0.05 - (fb.min.z + fb.max.z) / 2); sg.add(f); fx += fb.max.x - fb.min.x + 0.2; st.items.push(f); });
        if (st.zone === 'B') {
          var zStart = RB + 0.75, xb = x + AISLE + BENCH_D / 2;
          sg.rotation.y = -Math.PI / 2; sg.position.set(xb, 0, zStart + len / 2);
          sg.userData.viewDir = new T.Vector3(-0.62, 0.62, 1);
          sg.userData.span = [x, xb + BENCH_D / 2]; sg.userData.zspan = [zStart - 0.2, zStart + len / 2 + fx + 0.2];
          zoneSpan.B = [x, xb + BENCH_D / 2]; zoneSpan.Bz = sg.userData.zspan; x = xb + BENCH_D / 2 + 0.4;
        } else {
          sg.position.set(x + len / 2, 0, z0);
          sg.userData.span = [x, x + len]; var zs = zoneSpan.A; if (zs[0] == null) zs[0] = x; zs[1] = x + len;
          x += len + 0.2;
        }
        root.add(sg); stages[st.id] = sg;
      }
      st.items.forEach(function (u) { u.traverse(function (o) { if (o.userData.unitId) { units.push(o); if (st.side === 'L') o.userData.azOff = -0.12; } }); });
    });

    var xmin = -BENCH_D / 2 - 0.5, shift = -(xmin + x) / 2, W = Math.ceil(x - xmin + 0.9); px += shift;
    Object.keys(stages).forEach(function (k) { var sg = stages[k]; sg.position.x += shift; sg.userData.span = [sg.userData.span[0] + shift, sg.userData.span[1] + shift]; });
    ['A', 'B'].forEach(function (k) { zoneSpan[k] = [zoneSpan[k][0] + shift, zoneSpan[k][1] + shift]; }); zoneSpan.Lx = shift;
    FR = Math.min(D / 2, Math.max(z0 + 4.4, zoneSpan.L[1] + 1.1)); Dr = FR - RB; zc = (RB + FR) / 2;
    var qcGap = W / 2 - zoneSpan.B[1] - 0.12 + (zoneSpan.Bz[0] - RB) / Math.sqrt(3), CUT = Math.max(0.5, Math.min(1.1, qcGap));
    var ZC = window.LabLight.C;
    var rm = room(W, Dr, H, CUT, function (side, x) { return side === 'L' || side === 'FL' ? ZC.teal : side === 'R' ? ZC.lilac : side === 'FR' ? ZC.violet : (x > px ? ZC.violet : ZC.teal); });
    rm.position.z = zc; root.add(rm); window.LAEWalls.add(rm.userData.walls); root.children.splice(root.children.indexOf(rm), 1); root.children.unshift(rm);

    var bayU = mod('mod-bay', window.LabBay.bay, '', 'Modular ED / RDX bay');
    unit('mod-ed', bayU.userData.slot0 || bayU.children[0].userData.slot0); unit('mod-rdx', bayU.userData.slot1 || bayU.children[0].userData.slot1);
    var rcvA = unit('branch-a-receivers', rcv([0xE9C76E, 0xC98E2E])), rcvB = unit('branch-b-receivers', rcv([0xA8D8C8, 0x3F8A76]));
    var bA = benchOf(row([bayU, rcvA, rcvB], 0.2), true, GLOW.bay);
    var bayG = new T.Group(); bayG.name = 'bay'; var ix0 = zoneSpan.Lx + 2.0, WALK = 0.9, lA = bA.userData.len, lB = 0;
    bA.position.x = ix0 + lA / 2; bayG.add(bA); bayG.position.z = z0 + 2.45; root.add(bayG); stages.bay = bayG;
    bayG.userData.span = [ix0, ix0 + lA]; bayG.userData.viewDir = new T.Vector3(0.18, 0.36, 1);
    ['column', 'rackB', 'finish'].forEach(function (k) { stages[k].userData.aisleZ = z0 + 2.45 - BENCH_D / 2 - 0.12; });
    bayG.traverse(function (o) { if (o.userData.unitId) units.push(o); });
    zoneSpan.loop = bayG.userData.span;

    var wall = unit('control-wall', LA.dataWall(1.5, 0.8)); wall.position.set(stages.finish.userData.span[0] + 1.05, 1.78, z0 - 0.44); root.add(wall); units.push(wall);
    zones(root, zoneSpan, z0, px, D, H, stages.qc, RB);
    ['finish', 'qc'].forEach(function (id) { var a = dl('extractionArm'); a.rotation.y = Math.PI; a.position.set(id === 'finish' ? 0.6 : -0.4, BENCH_H + 0.32, -0.32); stages[id].add(a); });
    var det = dl('gasDetector'); det.position.set(stages.rackB.position.x, 1.7, RB + 0.12); root.add(det);
    var ra0 = zoneSpan.A[0], ra1 = zoneSpan.B[1];
    var rack = DM.Set3.merge(pipeRack(ra1 - ra0, 2.7, z0 - 0.5)); rack.position.x = (ra0 + ra1) / 2; root.add(rack);
    lighting(root, stages, zoneSpan, z0, px, W, FR * 2, H, RB, rm);
    root.traverse(function (o) { if (o.isMesh && o.material && !o.material.transparent) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });

    (function () {
      var ids = { 'qc-rack': 1, 'feed-intake': 1 };
      function compact(o) {
        if (!o.children.length || o.children.some(function (c) { return c.isMesh; })) { DM.Set3.merge(o); return; }
        o.children.slice().forEach(compact);
      }
      units.forEach(function (u) { if (ids[u.userData.unitId]) compact(u); });
    })();
    processOrder(root, plan, stages, units, z0, H, zB);
    return { root: root, units: units, stages: stages, loop: bayG, zones: zoneSpan, size: { w: W, d: D, h: H } };
  }

  function zones(root, zs, z0, px, D, H, qcBox, RB) {
    var FMk = window.FloorMarks, g = new T.Group(); g.name = 'lab-zones'; var signs = [];
    function hang(s, half) { signs.push([s, half]); g.add(s); }
    var bw = zs.B[1] - px - 0.1, bd = zs.Bz[1] - zs.Bz[0] + 0.4;
    var zBack = RB + 0.06, zFront = z0 + 2.6, door = 1.1;
    var len = zFront - zBack - door, pg = new T.Mesh(new T.BoxGeometry(0.02, 2.3, len), new T.MeshPhysicalMaterial({ color: 0xF4F8F8, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false, envMapIntensity: 1.0, clearcoat: 1 })); pg.userData.partition = true; pg.position.set(px, 1.15 + 0.1, zBack + len / 2); pg.renderOrder = 2; g.add(pg);
    box(0.06, 0.1, len, RM.frame, px, 0, zBack + len / 2, g); box(0.06, 0.06, len, RM.frame, px, 2.4, zBack + len / 2, g);
    [zBack + 0.03, zBack + len / 2, zBack + len].forEach(function (z) { box(0.05, 2.46, 0.05, RM.frame, px, 0, z, g); });
    box(0.06, 0.06, door, RM.frame, px, 2.4, zBack + len + door / 2, g); box(0.05, 2.46, 0.05, RM.frame, px, 0, zBack + len + door, g);
    root.add(g);
  }

  function lighting(root, stages, zs, z0, px, W, D, H, RB, rm) {
    var LL = window.LabLight, C = LL.C, g = new T.Group(); g.name = 'lab-light'; var hv = 2.35, xL = -W / 2, zBk = RB, Dr = D / 2 - RB, zc = (RB + D / 2) / 2;
    // Wall-base cove glow per wall segment (part of the wall group: hidden with the walls) with its soft floor reflection.
    var wl = new T.Group(); wl.name = 'lab-wall-light'; wl.position.z = rm.position.z;
    rm.userData.segs.forEach(function (sg) {
      var e = sg.e, n = sg.n, ry = Math.atan2(-e.z, e.x), lz = new T.Vector3(Math.sin(ry), 0, Math.cos(ry)), mid = sg.p0.clone().addScaledVector(e, sg.L / 2);
      if (lz.dot(n) < 0) ry += Math.PI;
      var hex = sg.zone(0.5, mid.x, mid.z);
      LL.cove(wl, sg.L - 0.2, mid.x + n.x * 0.004, mid.z + n.z * 0.004, ry, hex);
    });
    root.add(wl); window.LAEWalls.add(wl);
    function sp(id) { var b = new T.Box3().setFromObject(stages[id]); return b; }
    [['feed', C.ice, 0.13], ['rackA', C.teal, 0.12], ['column', C.teal, 0.1], ['rackB', C.teal, 0.12], ['bay', C.violet, 0.14], ['finish', C.ice, 0.12], ['qc', C.lilac, 0.15]].forEach(function (q) {
      var b = sp(q[0]), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); LL.pool(g, c.x, c.z, s.x + 1.6, s.z + 1.6, q[1], q[2]); });
    root.add(g);
    var amr = window.AMR.build(); root.add(amr);
    var fz = stages.feed.userData.zspan, xF = zs.Lx + BENCH_D / 2 + 0.6, zA = z0 + 3.55, zD = z0 + 2.05;
    var V = T.Vector3, pts = [new V(xF, 0, (fz[0] + fz[1]) / 2 + 0.3), new V(xF, 0, zA), new V(px - 0.8, 0, zA), new V(px - 0.8, 0, zD), new V(px + 0.9, 0, zD)];
    window.AMR.path(amr, pts, 0.5);
  }
  function processOrder(root, plan, stages, units, z0, H, zB) {
    root.updateMatrixWorld(true);
    var V = T.Vector3, FMk = window.FloorMarks, marks = new T.Group(), extras = new T.Group(), prev = null, x0 = null, x1 = null;
    marks.name = 'floor-marks'; extras.name = 'process-links';
    plan.forEach(function (st, i) {
      var b = stages[st.id].userData.span, zn;
      if (st.island) {
        var sp = stages.bay.userData.span; zn = FMk.zone(sp[1] - sp[0] + 0.2, 1.5, null, 0.4); zn.position.set((sp[0] + sp[1]) / 2, 0.012, z0 + 2.8); marks.add(zn);
        prev = null; return;
      }
      if (st.zone === 'B') {
        var zsp = stages[st.id].userData.zspan, zw = 2.1;
        zn = FMk.zone(zw, zsp[1] - zsp[0], null, 0.36); zn.position.set(b[1] - zw / 2 + 0.05, 0.012, (zsp[0] + zsp[1]) / 2); marks.add(zn);
        var ab = FMk.arrow(0.55, 0.25); ab.position.set(b[0] - 0.2, 0.014, z0 + 3.2); marks.add(ab);
        return;
      }
      if (st.side === 'L') {

        var zl = stages[st.id].userData.zspan, split = stages.feed.userData.zspan[0], zA = z0 + 1.12, zF = 4.5 - 0.3;
        var za = st.id === 'feed' ? split + 0.06 : zA, zb = st.id === 'feed' ? zF : split - 0.06;
        zn = FMk.zone(1.5, zb - za, null, 0.36); zn.position.set(b[1] + 0.75, 0.013, (za + zb) / 2); marks.add(zn);
        if (i === 0) { var al = FMk.arrow(0.55, 0.25); al.rotation.z = Math.PI / 2; al.position.set(b[0] + 1.3, 0.014, zl[0] - 0.12); marks.add(al); }
        return;
      }
      zn = FMk.zone(b[1] - b[0] + 0.1, 1.7, null, 0.36); zn.position.set((b[0] + b[1]) / 2, 0.012, z0 + 0.12); marks.add(zn);
      if (prev != null) { var ar = FMk.arrow(0.4, 0.22); ar.position.set((prev + b[0]) / 2, 0.014, z0 + 1.15); marks.add(ar); }
      prev = b[1]; if (x0 == null) x0 = b[0]; x1 = b[1];
    });

    function ub(id) { return new T.Box3().setFromObject(units.filter(function (u) { return u.userData.unitId === id; })[0]); }
    var LA = window.LabApparatus, links = new T.Group(); links.name = 'material-links';
    function c(b) { return b.getCenter(new V()); }
    function link(pts, hex, circuit, r) {
      LA.tube(links, pts, hex, circuit, r || 0.006);
      pts.forEach(function (q) { if (q[1] > 2.2) { box(0.01, H - q[1], 0.01, RM.frame, q[0], q[1], q[2], links, false); box(0.03, 0.025, 0.03, KM.steel(), q[0], q[1] - 0.01, q[2], links, false); } });
    }
    function pIn(p) { return [p.position.x - 0.034, BENCH_H + 0.1, p.position.z]; }
    function pOut(p) { return [p.position.x + 0.034, BENCH_H + 0.1, p.position.z]; }
    var cB = ub('conditioner'), sB = ub('sx-rack'), sR = ub('sx-receivers'), yB = ub('mod-clmx'), hB = ub('hx-rack'), hR = ub('hx-receivers'),
      eB = ub('mod-bay'), aR = ub('branch-a-receivers'), bR = ub('branch-b-receivers'), fB = ub('filter');
    var bayU = units.filter(function (u) { return u.userData.unitId === 'mod-bay'; })[0], bp = bayU.userData.ports;
    function bw(q) { return bayU.localToWorld(new V().fromArray(q)).toArray(); }
    var Y = 2.5, sx = c(sB).x, hz = c(hB).z, rear = z0 - 0.31;

    var cIn = LA.cellAt('ra-c03', [-0.07, 0.075, 0]), cL = LA.cellAt('ra-c15', [0.086, 0.099, 0]), cH = LA.cellAt('ra-c01', [0, -0.23, 0]);
    link([[c(cB).x, cB.max.y - 0.05, cB.min.z + 0.12], [c(cB).x + 0.05, cB.max.y + 0.2, cB.min.z - 0.05], [cIn[0] + 0.2, cIn[1] + 0.25, cIn[2] + 0.12], cIn], 0x01A592, 4);

    var rL = [sR.min.x + (sR.max.x - sR.min.x) * 0.5, sR.max.y, sR.max.z - 0.055], rH = [rL[0], sR.max.y, sR.min.z + 0.055];
    link([cL, [cL[0] + 0.04, cL[1] + 0.12, sB.min.z - 0.05], [rL[0] + 0.05, BENCH_H + 0.5, rL[2]], rL], LA.C.light, 5, 0.005);
    link([cH, [cH[0], BENCH_H + 0.06, cH[2] - 0.1], [cH[0] + 0.05, BENCH_H + 0.08, sB.min.z - 0.03], [rH[0] + 0.06, BENCH_H + 0.36, rH[2]], rH], LA.C.heavy, 13, 0.005);

    var p3 = LA.pump(13); p3.position.set(yB.min.x + 0.08, BENCH_H, rear); links.add(p3);
    link([[rH[0], rH[1] + 0.02, rH[2]], [rH[0] + 0.05, BENCH_H + 0.5, rH[2] - 0.05], [pIn(p3)[0] - 0.08, BENCH_H + 0.3, rear], pIn(p3)], LA.C.heavy, 13, 0.005);
    link([pOut(p3), [pOut(p3)[0] + 0.03, BENCH_H + 0.18, rear + 0.1], [yB.min.x + 0.02, BENCH_H + 0.2, c(yB).z + 0.12]], LA.C.heavy, 13, 0.005);

    var p4 = LA.pump(14); p4.position.set(hB.min.x + 0.12, BENCH_H, rear); links.add(p4);
    link([[yB.max.x - 0.08, BENCH_H + 0.2, c(yB).z + 0.06], [yB.max.x + 0.02, BENCH_H + 0.32, c(yB).z - 0.05], [pIn(p4)[0] - 0.06, BENCH_H + 0.2, rear], pIn(p4)], 0x01A592, 14);
    var h1 = LA.cellAt('rb-c01', [-0.065, 0.318, 0]), h7 = LA.cellAt('rb-c07', [0.086, 0.385, 0]), h1b = LA.cellAt('rb-c01', [0, -0.058, 0]);
    link([pOut(p4), [pOut(p4)[0] + 0.02, BENCH_H + 0.45, rear + 0.08], [h1[0] - 0.02, h1[1] + 0.12, h1[2] + 0.02], h1], 0x01A592, 14);

    var gA = [hR.min.x + 0.055, hR.max.y, c(hR).z], gB = [hR.max.x - 0.055, hR.max.y, c(hR).z];
    var SA = [], SB = [];
    link([h7, [h7[0] + 0.06, h7[1] + 0.06, hz + 0.05], [gA[0], gA[1] + 0.12, gA[2]], gA], GA, 6, 0.005);
    link([h1b, [h1b[0], BENCH_H + 0.05, hz + 0.16], [hB.max.x + 0.02, BENCH_H + 0.05, hz + 0.16], [gB[0] - 0.02, gB[1] + 0.1, gB[2]], gB], GB, 6, 0.005);

    var eR = eB.min.z - 0.12, iA = bw(bp.inA), iB = bw(bp.inB), oA = bw(bp.outA), oB = bw(bp.outB);
    var p5a = LA.pump(15); p5a.position.set(eB.min.x + 0.05, BENCH_H, eR); links.add(p5a);
    var p5b = LA.pump(19); p5b.position.set(eB.min.x + 0.22, BENCH_H, eR - 0.02); links.add(p5b);
    SA.push([[gA[0], gA[1] + 0.02, gA[2]], [gA[0] - 0.02, Y, gA[2] + 0.05], [gA[0] - 0.02, Y, z0 + 1.3], [pIn(p5a)[0] - 0.1, Y, eR - 0.05], [pIn(p5a)[0] - 0.06, BENCH_H + 0.25, eR], pIn(p5a)], [pOut(p5a), [pOut(p5a)[0] - 0.02, BENCH_H + 0.3, eR + 0.06], [iA[0] - 0.08, iA[1] + 0.03, iA[2]], iA]);
    SB.push([[gB[0], gB[1] + 0.02, gB[2]], [gB[0] + 0.02, Y - 0.08, gB[2] + 0.08], [gB[0] + 0.02, Y - 0.08, z0 + 1.2], [pIn(p5b)[0] - 0.1, Y - 0.08, eR - 0.07], [pIn(p5b)[0] - 0.06, BENCH_H + 0.25, eR - 0.02], pIn(p5b)], [pOut(p5b), [pOut(p5b)[0] - 0.1, BENCH_H + 0.36, eR + 0.04], [iB[0] - 0.08, iB[1] - 0.03, iB[2]], iB]);
    SA.slice(0, 2).forEach(function (q) { link(q, GA, 15); }); SB.slice(0, 2).forEach(function (q) { link(q, GB, 19); });

    for (var k = 0; k < 2; k++) { var ra = [aR.min.x + 0.055 + k * 0.16, aR.max.y, c(aR).z];
      SA.push([oA, [oA[0] + 0.08, oA[1] + 0.06, oA[2] + 0.04], [ra[0] - 0.03, BENCH_H + 0.48, ra[2] - 0.08], [ra[0], ra[1] + 0.06, ra[2]], ra]); link(SA[SA.length - 1], [0xE9C76E, 0xC98E2E][k], 16, 0.005); }
    for (k = 0; k < 2; k++) { var rb = [bR.min.x + 0.055 + k * 0.16, bR.max.y, c(bR).z];
      SB.push([oB, [oB[0] + 0.1, oB[1] + 0.12 + k * 0.03, oB[2] - 0.02], [rb[0] - 0.04, BENCH_H + 0.56 + k * 0.02, rb[2] - 0.1], [rb[0], rb[1] + 0.06, rb[2]], rb]); link(SB[SB.length - 1], [0xA8D8C8, 0x3F8A76][k], 17, 0.005); }

    var HL = new T.MeshBasicMaterial({ color: 0x01A592, toneMapped: false, transparent: true, opacity: 0.85, depthWrite: false });
    [['A', SA], ['B', SB]].forEach(function (q) { var sg = new T.Group(); sg.name = 'stream-' + q[0];
      q[1].forEach(function (pts) { var cv = new T.CatmullRomCurve3(pts.map(function (a) { return new V().fromArray(a); }), false, 'catmullrom', 0.2);
        var m = new T.Mesh(new T.TubeGeometry(cv, Math.max(8, Math.round(cv.getLength() * 40)), 0.0082, 8, false), HL); m.userData.overlay = true; m.renderOrder = 5; m.raycast = function () {}; sg.add(m); });
      sg.userData.labOverlay = true; links.add(sg); if (window.PlantLAE) PlantLAE.addStream(sg); else sg.visible = q[0] === 'A'; });

    var p6 = LA.pump(12); p6.position.set(fB.min.x + 0.1, BENCH_H, rear); links.add(p6);
    [[aR, 0], [bR, 0.04]].forEach(function (q) { var b = q[0], o = q[1], t0 = [b.max.x - 0.055, b.max.y + 0.02, c(b).z];
      link([t0, [t0[0] + 0.05, Y + 0.1 + o, t0[2] - 0.1], [t0[0] + 0.05, Y + 0.1 + o, z0 + 0.9], [pIn(p6)[0] - 0.1, Y + 0.1 + o, rear + 0.05], [pIn(p6)[0] - 0.04, BENCH_H + 0.25, rear + o], pIn(p6)], 0x01A592, 12); });
    link([pOut(p6), [pOut(p6)[0] + 0.03, BENCH_H + 0.35, rear + 0.08], [c(fB).x, fB.max.y + 0.02, c(fB).z]], 0x01A592, 12);

    var hO = ub('feed-handoff'), mI = ub('mill'), go = [c(hO).x, hO.min.y + 0.28, c(hO).z], mi = [mI.min.x, Math.max(mI.min.y + 0.08, go[1] - 0.12), c(mI).z];
    var chute = [go, [go[0], go[1] - 0.03, go[2]], [mi[0] - 0.04, mi[1] + 0.01, mi[2]], mi];
    for (var ci = 0; ci < chute.length - 1; ci++) LA.kit.rod(chute[ci], chute[ci + 1], 0.024, KM.steel(), links);
    LA.kit.rod([mi[0] - 0.03, mi[1], mi[2]], [mi[0] + 0.01, mi[1], mi[2]], 0.04, KM.steel(), links);

    [['sx-receivers', ['ra-out-L', 'ra-out-H']], ['hx-receivers', ['rb-out-A', 'rb-out-B']]].forEach(function (q) {
      var u = units.filter(function (x) { return x.userData.unitId === q[0]; })[0], bottles = u.children;
      q[1].forEach(function (id, i) { if (bottles[i]) LA.kit.regCell(id, bottles[i], 0.07, 0.1); }); });

    var sL = ub('sample-loop'), uV = ub('uvvis'), rM = ub('raman'), lp = [c(sL).x - 0.07, sL.max.y - 0.01, c(sL).z];
    function valve(q) { box(0.03, 0.03, 0.03, KM.graphite(), q[0], q[1] - 0.015, q[2], links, false); LA.kit.lamp(links, q[0], q[1] + 0.025, q[2], 18); }
    [[c(hR).x, hR.max.y + 0.03, hR.max.z + 0.02], [c(aR).x, aR.max.y + 0.03, aR.max.z + 0.02], [c(bR).x, bR.max.y + 0.03, bR.max.z + 0.02]].forEach(function (t, i) {
      valve(t); var yy = Y + 0.22 + i * 0.05;
      link([t, [t[0], yy, t[2] + 0.05], [lp[0] + 0.02 * i, yy, t[2] + 0.05], [lp[0] + 0.02 * i, yy, lp[2] - 0.06], [lp[0] + 0.02 * i, lp[1] + 0.08, lp[2] - 0.02], [lp[0] + 0.02 * i, lp[1], lp[2]]], 0x01A592, 18, 0.004);
    });
    var fU = [c(uV).x + 0.06, uV.max.y - 0.02, c(uV).z], fR = [rM.max.x - 0.04, rM.max.y - 0.005, c(rM).z + 0.02];
    link([[c(sL).x + 0.1, sL.max.y - 0.04, c(sL).z + 0.05], [c(sL).x + 0.16, sL.max.y + 0.06, c(sL).z + 0.1], [fU[0], fU[1] + 0.08, fU[2] + 0.05], fU], 0x01A592, 18, 0.004);
    link([[fU[0], fU[1] - 0.06, fU[2]], [fU[0] + 0.08, fU[1] + 0.06, fU[2] + 0.12], [fR[0], fR[1] + 0.1, fR[2] + 0.06], fR], 0x01A592, 18, 0.004);
    var rt = [c(hR).x + 0.04, hR.max.y + 0.03, hR.max.z + 0.04];
    link([[fR[0], fR[1] - 0.05, fR[2]], [fR[0] + 0.06, Y + 0.32, fR[2]], [rt[0], Y + 0.32, fR[2]], [rt[0], Y + 0.32, rt[2]], rt], 0x7C9BB8, 0, 0.0035);
    var wc = window.LabAnalytics.waste(); wc.position.set(rM.max.x + 0.12, 0, rM.max.z + 0.12); links.add(wc);
    link([[fR[0] + 0.02, fR[1] - 0.05, fR[2]], [fR[0] + 0.1, BENCH_H - 0.05, fR[2] + 0.12], [wc.position.x, 0.3, wc.position.z]], 0x9AA3A8, 0, 0.0035);

    function tag(id, code, name, ry) {
      var u = units.filter(function (q) { return q.userData.unitId === id; })[0], b = ub(id), pl = window.LabModules.plate(code, name);
      pl.scale.setScalar(0.62); var wp = new V(c(b).x, b.max.y + 0.13, c(b).z); u.add(pl); pl.position.copy(u.worldToLocal(wp));
      if (ry) pl.rotation.y = ry;
      return pl;
    }
    tag('branch-a-receivers', 'A', 'Group A'); tag('branch-b-receivers', 'B', 'Group B');
    units.filter(function (u) { return u.userData.unitId === 'sx-receivers'; })[0].userData.azOff = 0.75;
    root.add(links);
    DM.Set3.merge(extras); root.add(extras);
  }
  return { build: build, BENCH_H: BENCH_H };
})();


;
window.PlantKit = (function () {
  'use strict';
  var T = THREE, V = T.Vector3, KM = window.DLKit.M, UP = new V(0, 1, 0), ZA = new V(0, 0, 1);
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  function mat(hex, rough, metal, extra) {
    var o = { color: lin(hex), roughness: rough, metalness: metal || 0, envMapIntensity: metal > 0.5 ? 1 : 0.5 };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return new T.MeshStandardMaterial(o);
  }
  var M = {
    concrete: mat(0xC3C7C1, 0.72), panel: mat(0xE9EBE7, 0.85), panelDark: mat(0xC4C8C3, 0.8),
    paint: mat(0xD9DDD8, 0.45, 0.1), frame: mat(0xA9AFB2, 0.45, 0.7), tank: mat(0xC3C9CB, 0.3, 0.85),
    steel: KM.steel(), dark: KM.graphite(), glass: KM.glass(), bag: mat(0xF3F2EC, 0.95), pallet: mat(0xB9A88A, 0.9),
    sky: new T.MeshBasicMaterial({ color: 0xFFFFFF }), window: new T.MeshBasicMaterial({ color: lin(0xE4F0F2) }),
    line: mat(0x9DB0B8, 0.34, 0.6), carrier: mat(0xB9BDB8, 0.85), kiln: mat(0xD3D6D2, 0.45, 0.5), motor: mat(0x7F8A8E, 0.5, 0.35),
    yellow: mat(0xE3B53E, 0.55, 0.1), teal: mat(0x01A592, 0.45, 0.1), grate: mat(0x8F969A, 0.6, 0.6), belt: mat(0x3B4144, 0.9),
    screen: KM.screen()
  };
  var G = {};
  function cached(k, f) { return G[k] || (G[k] = f()); }
  function sh(o, m, p) { o.castShadow = !m.transparent; o.receiveShadow = true; if (p) p.add(o); return o; }
  function v(p) { return p.isVector3 ? p : new V(p[0], p[1], p[2]); }

  function box(w, h, d, m, x, y, z, p) {
    var o = new T.Mesh(cached('b' + [w, h, d], function () { return new T.BoxGeometry(w, h, d); }), m);
    o.position.set(x || 0, (y || 0) + h / 2, z || 0); return sh(o, m, p);
  }
  function cyl(r, h, m, x, y, z, p, axis, rTop, seg) {
    var o = new T.Mesh(cached('c' + [r, h, rTop, seg], function () { return new T.CylinderGeometry(rTop == null ? r : rTop, r, h, seg || 24); }), m);
    if (axis === 'x') { o.rotation.z = -Math.PI / 2; o.position.set(x || 0, y || 0, z || 0); }
    else if (axis === 'z') { o.rotation.x = Math.PI / 2; o.position.set(x || 0, y || 0, z || 0); }
    else o.position.set(x || 0, (y || 0) + h / 2, z || 0);
    return sh(o, m, p);
  }
  function dome(r, m, y, flip, p, x, z, k) {
    var o = new T.Mesh(cached('d' + r, function () { return new T.SphereGeometry(r, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2); }), m);
    o.scale.y = k || 0.35; o.position.set(x || 0, y, z || 0); if (flip) o.rotation.x = Math.PI; return sh(o, m, p);
  }
  function ball(r, m, x, y, z, p) {
    var o = new T.Mesh(cached('s' + r, function () { return new T.SphereGeometry(r, 10, 8); }), m); o.position.set(x, y, z); return sh(o, m, p);
  }
  function torus(R, r, m, x, y, z, p, axis, arc) {
    var o = new T.Mesh(cached('t' + [R, r, arc], function () { return new T.TorusGeometry(R, r, 8, 28, arc || Math.PI * 2); }), m);
    o.position.set(x, y, z); if (axis === 'x') o.rotation.y = Math.PI / 2; else if (axis === 'y') o.rotation.x = Math.PI / 2; return sh(o, m, p);
  }
  function pyramid(w, h, m, x, y, z, p, wBot) {
    var o = new T.Mesh(new T.CylinderGeometry(w * 0.7071, (wBot || 0.16) * 0.7071, h, 4), m);
    o.rotation.y = Math.PI / 4; o.position.set(x || 0, (y || 0) + h / 2, z || 0); return sh(o, m, p);
  }
  function tube(a, b, r, m, p, seg, rTop) {
    a = v(a); b = v(b); var d = new V().subVectors(b, a), len = d.length();
    var o = new T.Mesh(new T.CylinderGeometry(rTop == null ? r : rTop, r, len, seg || 8), m);
    o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); return sh(o, m, p);
  }
  function bar(a, b, t, m, p, t2) {
    a = v(a); b = v(b); var d = new V().subVectors(b, a), len = d.length();
    var o = new T.Mesh(new T.BoxGeometry(t, len, t2 || t), m);
    o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); return sh(o, m, p);
  }

  function flange(at, dir, r, p, m) { var a = v(at), d = v(dir).clone().normalize(); tube(a.clone().addScaledVector(d, -r * 0.3), a.clone().addScaledVector(d, r * 0.3), r * 1.75, m || M.steel, p, 12); }
  function valve(at, dir, r, p) {
    var a = v(at), d = v(dir).clone().normalize(), stem = Math.abs(d.y) > 0.8 ? new V(0, 0, 1) : new V(0, 1, 0);
    ball(r * 1.7, M.paint, a.x, a.y, a.z, p);
    [-1, 1].forEach(function (s) { flange(a.clone().addScaledVector(d, s * r * 1.9), d, r, p); });
    var tip = a.clone().addScaledVector(stem, r * 4.2); tube(a, tip, r * 0.4, M.steel, p, 6);
    var w = new T.Mesh(cached('hw' + r, function () { return new T.TorusGeometry(r * 2.3, r * 0.32, 6, 14); }), M.teal);
    w.position.copy(tip); w.quaternion.setFromUnitVectors(ZA, stem); sh(w, M.teal, p);
  }
  function pipe(pts, r, p, o) {
    o = o || {}; pts = pts.map(v); var m = o.mat || M.steel, n = pts.length;
    for (var i = 0; i < n - 1; i++) { tube(pts[i], pts[i + 1], r, m, p, o.seg || 8); if (i > 0) ball(r * 1.15, m, pts[i].x, pts[i].y, pts[i].z, p); }
    if (o.flange !== false) { flange(pts[0], new V().subVectors(pts[1], pts[0]), r, p, m); flange(pts[n - 1], new V().subVectors(pts[n - 1], pts[n - 2]), r, p, m); }
    (o.valves || []).forEach(function (k) { k = Math.min(k, n - 2); valve(pts[k].clone().lerp(pts[k + 1], 0.5), new V().subVectors(pts[k + 1], pts[k]), r, p); });
    return p;
  }

  function handrail(len, p, x, y, z, along) {
    var g = new T.Group(), n = Math.max(1, Math.ceil(len / 1.6));
    for (var i = 0; i <= n; i++) box(0.04, 1.08, 0.04, M.frame, -len / 2 + len * i / n, 0, 0, g);
    box(len, 0.045, 0.045, M.frame, 0, 1.06, 0, g); box(len, 0.03, 0.03, M.frame, 0, 0.55, 0, g); box(len, 0.1, 0.012, M.yellow, 0, 0, 0, g);
    g.position.set(x || 0, y || 0, z || 0); if (along === 'z') g.rotation.y = Math.PI / 2; if (p) p.add(g); return g;
  }

  function platform(w, d, h, o) {
    o = o || {}; var g = new T.Group(), rails = o.rails || '';
    box(w, 0.05, d, M.grate, 0, h - 0.05, 0, g);
    [-1, 1].forEach(function (s) { box(w, 0.16, 0.08, M.frame, 0, h - 0.21, s * (d / 2 - 0.04), g); box(0.08, 0.16, d, M.frame, s * (w / 2 - 0.04), h - 0.21, 0, g); });
    if (o.legs !== false) {
      var nx = Math.max(1, Math.ceil(w / 4)), nz = Math.max(1, Math.ceil(d / 4));
      for (var i = 0; i <= nx; i++) for (var j = 0; j <= nz; j++) {
        if (i > 0 && i < nx && j > 0 && j < nz) continue;
        box(0.12, h - 0.2, 0.12, M.frame, -w / 2 + 0.06 + (w - 0.12) * i / nx, 0, -d / 2 + 0.06 + (d - 0.12) * j / nz, g);
      }
    }
    if (rails.indexOf('n') >= 0) handrail(w, g, 0, h, -d / 2 + 0.03); if (rails.indexOf('s') >= 0) handrail(w, g, 0, h, d / 2 - 0.03);
    if (rails.indexOf('w') >= 0) handrail(d, g, -w / 2 + 0.03, h, 0, 'z'); if (rails.indexOf('e') >= 0) handrail(d, g, w / 2 - 0.03, h, 0, 'z');
    return g;
  }

  function stairs(h, w) {
    w = w || 0.9; var g = new T.Group(), n = Math.round(h / 0.19), rise = h / n, going = 0.27, run = n * going;
    for (var i = 0; i < n; i++) box(going + 0.02, 0.035, w, M.grate, (i + 0.5) * going, (i + 1) * rise - 0.035, 0, g);
    [-1, 1].forEach(function (s) {
      var z = s * (w / 2 + 0.03);
      bar([0, 0.02, z], [run, h - 0.02, z], 0.06, M.frame, g, 0.2);
      bar([0, 1.02, z], [run, h + 1.02, z], 0.045, M.frame, g); bar([0, 0.55, z], [run, h + 0.55, z], 0.03, M.frame, g);
      for (var k = 0; k <= n; k += 4) box(0.04, 1.04, 0.04, M.frame, Math.min(k, n) * going, Math.min(k, n) * rise, z, g);
      box(0.04, 1.04, 0.04, M.frame, run, h, z, g);
    });
    g.userData.run = run; return g;
  }
  function ladder(h, cage) {
    var g = new T.Group();
    [-0.22, 0.22].forEach(function (x) { box(0.04, h + 1.0, 0.04, M.frame, x, 0, 0, g); });
    for (var y = 0.3; y < h; y += 0.3) box(0.44, 0.025, 0.025, M.frame, 0, y, 0, g);
    if (cage && h > 3) { for (var c = 2.3; c <= h + 0.9; c += 0.9) torus(0.36, 0.018, M.frame, 0, c, 0, g, 'y', Math.PI); [-0.36, 0, 0.36].forEach(function (x) { box(0.03, h - 1.4, 0.012, M.frame, x, 2.3, x ? 0 : 0.36, g); }); }
    return g;
  }
  function cableTray(len, y) {
    var g = new T.Group();
    box(len, 0.02, 0.4, M.frame, 0, y, 0, g); [-0.2, 0.2].forEach(function (z) { box(len, 0.09, 0.02, M.frame, 0, y, z, g); });
    for (var x = -len / 2 + 1; x < len / 2; x += 3) [-0.22, 0.22].forEach(function (z) { box(0.02, 0.9, 0.02, M.frame, x, y, z, g); });
    return g;
  }

  function pipeRack(len, h, w, o) {
    o = o || {}; var g = new T.Group(), n = Math.max(2, Math.round(len / 6) + 1);
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + len * i / (n - 1);
      [-1, 1].forEach(function (s) { box(0.2, h + 0.5, 0.2, M.frame, x, 0, s * w / 2, g); box(0.34, 0.03, 0.34, M.frame, x, 0, s * w / 2, g); });
      box(0.16, 0.2, w, M.frame, x, h - 0.2, 0, g); if (o.tiers > 1) box(0.16, 0.2, w, M.frame, x, h - 1.3, 0, g);
    }
    [-1, 1].forEach(function (s) { box(len, 0.12, 0.12, M.frame, 0, h + 0.38, s * w / 2, g); });
    (o.pipes || []).forEach(function (r, k, all) { var z = -w / 2 + 0.25 + (w - 0.5) * (all.length > 1 ? k / (all.length - 1) : 0.5); cyl(r, len, M.steel, 0, h + r, z, g, 'x', null, 10); });
    if (o.tray) { var tr = cableTray(len, h - 1.1); g.add(tr); }
    return g;
  }
  function bollard(p, x, z) { var g = new T.Group(); cyl(0.07, 0.95, M.yellow, 0, 0, 0, g, null, null, 10); cyl(0.11, 0.03, M.dark, 0, 0, 0, g, null, null, 10); ball(0.07, M.yellow, 0, 0.95, 0, g); g.position.set(x || 0, 0, z || 0); if (p) p.add(g); return g; }
  function carrier() { return window.AMR.build(); }
  function forklift() {
    var g = new T.Group();
    box(1.5, 0.55, 1.05, M.yellow, -0.1, 0.25, 0, g); box(0.5, 0.75, 1.05, M.motor, -0.75, 0.3, 0, g);
    [[-0.6, 0.28], [0.45, 0.33]].forEach(function (w) { [-1, 1].forEach(function (s) { cyl(w[1], 0.22, M.dark, w[0], w[1], s * 0.5, g, 'z', null, 16); }); });
    [-1, 1].forEach(function (s) { box(0.07, 2.2, 0.1, M.frame, 0.72, 0.1, s * 0.36, g); box(1.1, 0.045, 0.11, M.frame, 1.3, 0.08, s * 0.26, g); box(0.05, 1.5, 0.05, M.dark, -0.55, 0.8, s * 0.46, g); box(0.05, 1.45, 0.05, M.dark, 0.35, 0.8, s * 0.46, g); });
    box(0.07, 0.07, 0.8, M.frame, 0.72, 2.25, 0, g); box(0.06, 0.5, 0.85, M.frame, 0.78, 0.15, 0, g);
    box(1.05, 0.05, 1.0, M.dark, -0.1, 2.28, 0, g); box(0.45, 0.1, 0.45, M.dark, -0.25, 0.8, 0, g); box(0.1, 0.5, 0.45, M.dark, -0.47, 0.85, 0, g);
    cyl(0.16, 0.03, M.dark, 0.2, 1.1, 0, g, 'x', null, 12);
    return g;
  }

  function bags(nx, nz, levels) {
    var g = new T.Group();
    for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) for (var l = 0; l < (levels || 1); l++) {
      var x = (i - (nx - 1) / 2) * 1.3, z = (j - (nz - 1) / 2) * 1.3, y = l * 1.22;
      box(1.15, 0.14, 1.15, M.pallet, x, y, z, g); box(0.95, 1.0, 0.95, M.bag, x, y + 0.14, z, g);
      [-1, 1].forEach(function (s) { box(0.06, 0.08, 0.03, M.bag, x + s * 0.4, y + 1.14, z, g); });
    }
    return g;
  }
  function palletRack(bays, levels) {
    var g = new T.Group(), bw = 2.8, lh = 1.75, len = bays * bw;
    for (var i = 0; i <= bays; i++) [-0.5, 0.5].forEach(function (z) { box(0.1, levels * lh + 0.4, 0.1, M.frame, -len / 2 + i * bw, 0, z, g); });
    for (var l = 1; l < levels; l++) [-0.5, 0.5].forEach(function (z) { box(len, 0.12, 0.06, M.yellow, 0, l * lh - 0.12, z, g); });
    for (var b = 0; b < bays; b++) for (var k = 0; k < levels; k++) [-0.65, 0.65].forEach(function (dx, q) {
      if ((b * 3 + k * 2 + q) % 7 === 5) return;
      var x = -len / 2 + (b + 0.5) * bw + dx, y = k * lh; box(1.1, 0.12, 1.1, M.pallet, x, y, 0, g); box(0.95, 1.0, 0.95, M.bag, x, y + 0.12, 0, g);
    });
    return g;
  }

  function room(w, d, h, o) {
    o = o || {}; var g = new T.Group(), t = 0.12;
    box(w, 0.06, d, M.panelDark, 0, 0, 0, g);
    [[w, 0, d / 2 - t / 2, 0], [w, 0, -d / 2 + t / 2, 0], [d, -w / 2 + t / 2, 0, 1], [d, w / 2 - t / 2, 0, 1]].forEach(function (s, k) {
      var wall = new T.Group(), L = s[0], solid = k === 1;
      box(L, solid ? h : 1.0, t, M.panel, 0, 0, 0, wall);
      if (!solid) {
        box(L, h - 2.15, t, M.panel, 0, 2.15, 0, wall); box(L - 0.3, 1.15, 0.03, M.glass, 0, 1.0, 0, wall);
        for (var x = -L / 2; x <= L / 2 + 0.01; x += L / Math.max(1, Math.round(L / 1.6))) box(0.07, 1.15, t, M.panelDark, Math.max(-L / 2 + 0.035, Math.min(L / 2 - 0.035, x)), 1.0, 0, wall);
      }
      wall.position.set(s[1], 0, s[2]); if (s[3]) wall.rotation.y = Math.PI / 2; g.add(wall);
    });
    box(0.95, 2.1, 0.05, M.panelDark, w / 2 - 0.9, 0, d / 2 + 0.01, g); box(0.04, 0.3, 0.04, M.steel, w / 2 - 1.25, 0.95, d / 2 + 0.05, g);
    box(w + 0.3, 0.14, d + 0.3, M.panelDark, 0, h, 0, g);
    box(1.4, 0.6, 0.9, M.paint, -w / 4, h + 0.14, 0, g); cyl(0.32, 0.04, M.dark, -w / 4, h + 0.74, 0, g, null, null, 16);
    if (o.desks) for (var i = 0; i < o.desks; i++) {
      var x = -w / 2 + 1.2 + i * 1.9; if (x > w / 2 - 2) break;
      box(1.6, 0.05, 0.7, M.paint, x, 0.72, -d / 2 + 0.6, g); box(0.05, 0.72, 0.6, M.frame, x - 0.7, 0, -d / 2 + 0.6, g); box(0.05, 0.72, 0.6, M.frame, x + 0.7, 0, -d / 2 + 0.6, g);
      if (o.screens) { var scr2 = box(0.9, 0.5, 0.02, M.screen, x, 0.95, -d / 2 + 0.4, g); scr2.castShadow = false; }
      else { box(0.5, 0.45, 0.45, M.paint, x - 0.3, 0.77, -d / 2 + 0.55, g); box(0.3, 0.2, 0.3, M.panelDark, x + 0.4, 0.77, -d / 2 + 0.55, g); }
    }
    return g;
  }
  function mcc(n) {
    var g = new T.Group(), w = 0.8;
    box(n * w + 0.1, 0.1, 0.65, M.dark, 0, 0, 0, g);
    for (var i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * w; box(w - 0.02, 2.1, 0.6, M.panelDark, x, 0.1, 0, g); box(w - 0.1, 1.9, 0.02, M.paint, x, 0.2, 0.305, g); box(0.03, 0.3, 0.03, M.steel, x + w / 2 - 0.1, 1.0, 0.33, g); box(0.2, 0.12, 0.02, M.dark, x - 0.15, 1.75, 0.32, g); }
    return g;
  }

  function bund(w, d, h) {
    var g = new T.Group(); h = h || 0.6;
    box(w, 0.04, d, M.panelDark, 0, 0, 0, g);
    [-1, 1].forEach(function (s) { box(w, h, 0.2, M.concrete, 0, 0, s * (d / 2 - 0.1), g); box(0.2, h, d, M.concrete, s * (w / 2 - 0.1), 0, 0, g); });
    [-1, 1].forEach(function (s) { box(0.8, 0.04, 0.3, M.grate, w / 2 - 1.2, h * 0.5, d / 2 - 0.1 + s * 0.42, g); }); box(0.8, 0.04, 0.34, M.grate, w / 2 - 1.2, h, d / 2 - 0.1, g);
    return g;
  }

  function hall(W, D, H, bay, o) {
    o = o || {}; var g = new T.Group(), fl = new T.Mesh(new T.PlaneGeometry(W, D), M.concrete), ns = function (m) { m.castShadow = false; return m; };
    fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    ns(box(W, H, 0.2, M.panel, 0, 0, -D / 2, g)); ns(box(W, 1.2, 0.24, M.panelDark, 0, 0, -D / 2 + 0.02, g));
    ns(box(W - 1, 1.3, 0.04, M.window, 0, H - 3.4, -D / 2 + 0.13, g));
    [-1, 1].forEach(function (s) { ns(box(0.24, 1.2, D, M.panelDark, s * (W / 2 - 0.02), 0, 0, g)); ns(box(0.3, 0.06, D, M.frame, s * (W / 2 - 0.02), 1.2, 0, g)); });
    for (var x = -W / 2 + bay; x < W / 2 - 0.1; x += bay) {
      box(0.3, H, 0.3, M.frame, x, 0, -D / 2 + 0.3, g); ns(box(0.04, 1.3, 0.06, M.frame, x, H - 3.4, -D / 2 + 0.16, g));
      ns(box(0.25, 0.5, 2.2, M.frame, x, H - 0.6, -D / 2 + 1.3, g));
      var sk = new T.Mesh(cached('sk' + D, function () { return new T.PlaneGeometry(1.6, D * 0.8); }), M.sky); sk.rotation.x = Math.PI / 2; sk.position.set(x - bay / 2, H - 0.02, 0); g.add(sk);
    }
    ns(box(W, 0.4, 0.3, M.frame, 0, H - 0.4, -D / 2 + 0.3, g));
    for (var z = -D / 2 + bay; z < D / 2 - 0.1; z += bay) [-1, 1].forEach(function (s) { box(0.3, 1.5, 0.3, M.frame, s * (W / 2 - 0.3), 0, z, g); });
    (o.doors || []).forEach(function (dx) {
      ns(box(4.6, 5, 0.1, M.panelDark, dx, 0, -D / 2 + 0.14, g)); for (var y = 0.5; y < 5; y += 0.5) ns(box(4.6, 0.03, 0.02, M.frame, dx, y, -D / 2 + 0.2, g));
      ns(box(5, 0.25, 0.3, M.frame, dx, 5, -D / 2 + 0.2, g));
    });
    if (o.crane != null) {
      var cy = H - 2.7;
      [-1, 1].forEach(function (s) { ns(box(W - 1, 0.3, 0.3, M.frame, 0, cy, s * (D / 2 - 0.55), g)); });
      [-1, 1].forEach(function (s) { box(0.35, 0.7, D - 0.9, M.yellow, o.crane + s * 0.7, cy + 0.3, 0, g); box(2.2, 0.4, 0.5, M.motor, o.crane, cy + 0.3, s * (D / 2 - 0.55), g); });
      var cz = o.craneZ || 0; box(1.5, 0.45, 1.2, M.motor, o.crane, cy + 1.0, cz, g);
      cyl(0.015, 2.2, M.dark, o.crane, cy - 1.9, cz, g, null, null, 6); box(0.3, 0.35, 0.16, M.yellow, o.crane, cy - 2.25, cz, g);
    }
    return g;
  }

  return { M: M, V: V, box: box, cyl: cyl, dome: dome, ball: ball, torus: torus, pyramid: pyramid, tube: tube, bar: bar, pipe: pipe, valve: valve, flange: flange,
    handrail: handrail, platform: platform, stairs: stairs, ladder: ladder, cableTray: cableTray, pipeRack: pipeRack, bollard: bollard, carrier: carrier,
    forklift: forklift, bags: bags, palletRack: palletRack, room: room, mcc: mcc, bund: bund, hall: hall };
})();


;
(function () {
  'use strict';
  var P = window.PlantKit, T = THREE, V = P.V, M = P.M, box = P.box, cyl = P.cyl, dome = P.dome, tube = P.tube, bar = P.bar, pyramid = P.pyramid, torus = P.torus;
  function v3(x, y, z) { return new V(x, y, z); }
  function ringPosts(g, r, y, n, hgt) { for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; box(0.035, hgt, 0.035, M.frame, Math.cos(a) * r, y, Math.sin(a) * r, g); } }

  function skid(w, d, o) {
    o = o || {}; var g = new T.Group(), h = 0.2;
    [-1, 1].forEach(function (s) { box(w, h, 0.14, M.frame, 0, 0, s * (d / 2 - 0.07), g); box(0.14, h, d, M.frame, s * (w / 2 - 0.07), 0, 0, g); });
    for (var x = -w / 2 + 0.8; x < w / 2 - 0.4; x += 0.9) box(0.08, h - 0.02, d - 0.2, M.frame, x, 0, 0, g);
    box(w - 0.04, 0.015, d - 0.04, M.grate, 0, h, 0, g);
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.16, 0.12, 0.03, M.yellow, sx * (w / 2 - 0.25), h * 0.3, sz * (d / 2 + 0.015), g); }); });
    if (o.frame) {
      var H = o.frame, x1 = w / 2 - 0.06, z1 = d / 2 - 0.06;
      [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.1, H, 0.1, M.frame, sx * x1, h, sz * z1, g); }); box(0.1, 0.1, d, M.frame, sx * x1, h + H - 0.1, 0, g); });
      [-1, 1].forEach(function (sz) { box(w, 0.1, 0.1, M.frame, 0, h + H - 0.1, sz * z1, g); });
      box(w, 0.08, 0.08, M.frame, 0, h + H * 0.5, -z1, g);
      bar([-x1, h, -z1], [-x1 + Math.min(H, w / 2), h + H * 0.5, -z1], 0.06, M.frame, g); bar([x1, h, -z1], [x1 - Math.min(H, w / 2), h + H * 0.5, -z1], 0.06, M.frame, g);
    }
    g.userData.deck = h + 0.015; return g;
  }

  function tank(r, h, o) {
    o = o || {}; var g = new T.Group(), leg = o.leg == null ? 0.6 : o.leg, top = leg + h, k = 0.35, f = Math.max(0.75, Math.min(1.6, r));
    function ty(q) { return top + k * Math.sqrt(Math.max(0, r * r - q * q)); }
    cyl(r, h, M.tank, 0, leg, 0, g); dome(r, M.tank, top, false, g); dome(r, M.tank, leg, true, g);
    [0.22, 0.78].forEach(function (q) { cyl(r * 1.008, 0.05, M.steel, 0, leg + h * q, 0, g); });
    if (o.skirt) cyl(r * 0.97, leg, M.paint, 0, 0, 0, g);
    else for (var i = 0; i < 4; i++) { var a = i * Math.PI / 2 + Math.PI / 4, lx = Math.cos(a) * r * 0.93, lz = Math.sin(a) * r * 0.93; box(0.12 * f, leg + 0.3, 0.12 * f, M.frame, lx, 0, lz, g); box(0.28 * f, 0.03, 0.28 * f, M.frame, lx, 0, lz, g); }
    var by = Math.max(0.12, leg - k * r - 0.22);
    cyl(0.07 * f, leg - k * r - by + 0.05, M.steel, 0, by, 0, g, null, null, 10); cyl(0.12 * f, 0.03, M.steel, 0, by, 0, g, null, null, 12);
    var mq = r * 0.55; cyl(0.28 * f, 0.16, M.tank, -mq, ty(mq) - 0.06, 0, g, null, null, 16); cyl(0.31 * f, 0.04, M.dark, -mq, ty(mq) + 0.1, 0, g, null, null, 16);
    [[0.5, -0.45], [0.15, 0.62]].forEach(function (n) { var q = Math.hypot(n[0], n[1]) * r; cyl(0.06 * f, 0.24, M.steel, n[0] * r, ty(q) - 0.04, n[1] * r, g, null, null, 10); cyl(0.1 * f, 0.03, M.steel, n[0] * r, ty(q) + 0.2, n[1] * r, g, null, null, 12); });
    cyl(0.07 * f, 0.3, M.steel, 0, leg + 0.3, r + 0.08, g, 'z', null, 10); cyl(0.12 * f, 0.03, M.steel, 0, leg + 0.3, r + 0.23, g, 'z', null, 12);
    if (o.drive) {
      var y0 = ty(0) - 0.03; cyl(0.2 * f, 0.26, M.frame, 0, y0, 0, g, null, null, 12); box(0.42 * f, 0.3 * f, 0.36 * f, M.paint, 0, y0 + 0.26, 0, g);
      cyl(0.16 * f, 0.5 * f, M.motor, 0, y0 + 0.26 + 0.3 * f, 0, g, null, null, 16); cyl(0.17 * f, 0.08, M.dark, 0, y0 + 0.26 + 0.8 * f, 0, g, null, null, 16);
    }
    var gx = r * 0.76; box(0.035, h * 0.7, 0.035, M.glass, gx, leg + h * 0.15, gx, g);
    [0.15, 0.85].forEach(function (q) { box(0.12, 0.03, 0.03, M.steel, gx - 0.05, leg + h * q, gx - 0.05, g); });
    if (o.ladder) { var l = P.ladder(ty(r * 0.9) + 0.1, true); l.rotation.y = -Math.PI / 2; l.position.set(-(r + 0.07), 0, 0); g.add(l); }
    if (o.rail) { var ry = ty(r * 0.88); torus(r * 0.88, 0.022, M.frame, 0, ry + 1.0, 0, g, 'y'); torus(r * 0.88, 0.015, M.frame, 0, ry + 0.5, 0, g, 'y'); ringPosts(g, r * 0.88, ry - 0.05, 8, 1.05); }
    g.userData.top = ty(0); g.userData.inlet = v3(0.5 * r, ty(0.67 * r) + 0.22, -0.45 * r); g.userData.outlet = v3(0, by, 0); g.userData.side = v3(0, leg + 0.3, r + 0.24);
    return g;
  }

  function flatTank(r, h) {
    var g = new T.Group();
    cyl(r + 0.15, 0.15, M.concrete, 0, 0, 0, g); cyl(r, h, M.tank, 0, 0.15, 0, g); cyl(r, 0.3, M.tank, 0, 0.15 + h, 0, g, null, 0.25);
    [0.3, 0.6, 0.98].forEach(function (q) { cyl(r * 1.008, 0.05, M.steel, 0, 0.15 + h * q, 0, g); });
    cyl(0.08, 0.35, M.steel, 0, h + 0.42, 0, g, null, null, 10); cyl(0.14, 0.05, M.steel, 0, h + 0.77, 0, g, null, null, 10);
    cyl(0.3, 0.14, M.tank, 0, 0.95, r + 0.02, g, 'z', null, 16); cyl(0.33, 0.04, M.dark, 0, 0.95, r + 0.1, g, 'z', null, 16);
    cyl(0.08, 0.3, M.steel, r * 0.6, 0.45, r * 0.8 + 0.1, g, 'z', null, 10); cyl(0.13, 0.03, M.steel, r * 0.6, 0.45, r * 0.8 + 0.25, g, 'z', null, 12);
    box(0.05, h * 0.8, 0.03, M.glass, -r * 0.72, 0.3, r * 0.72, g);
    var l = P.ladder(h + 0.3, true); l.rotation.y = -Math.PI / 2; l.position.set(-(r + 0.07), 0, 0); g.add(l);
    torus(r * 0.94, 0.02, M.frame, 0, h + 1.2, 0, g, 'y'); ringPosts(g, r * 0.94, h + 0.15, 8, 1.05);
    g.userData.outlet = v3(r * 0.6, 0.45, r * 0.8 + 0.27); g.userData.top = v3(0, h + 0.8, 0);
    return g;
  }

  function pump(s) {
    s = s || 1; var g = new T.Group();
    box(1.25, 0.12, 0.55, M.concrete, 0.05, 0, 0, g); box(1.12, 0.05, 0.44, M.frame, 0.05, 0.12, 0, g);
    cyl(0.21, 0.15, M.paint, -0.3, 0.42, 0, g, 'x', null, 20); cyl(0.07, 0.2, M.steel, -0.47, 0.42, 0, g, 'x', null, 10); cyl(0.12, 0.03, M.steel, -0.58, 0.42, 0, g, 'x', null, 12);
    cyl(0.06, 0.26, M.steel, -0.3, 0.58, 0, g, null, null, 10); cyl(0.105, 0.03, M.steel, -0.3, 0.83, 0, g, null, null, 12);
    cyl(0.09, 0.22, M.paint, -0.12, 0.42, 0, g, 'x', null, 12); box(0.17, 0.2, 0.2, M.yellow, 0.07, 0.3, 0, g); box(0.12, 0.25, 0.3, M.frame, -0.14, 0.17, 0, g);
    cyl(0.16, 0.46, M.motor, 0.39, 0.42, 0, g, 'x', null, 16); cyl(0.168, 0.09, M.dark, 0.66, 0.42, 0, g, 'x', null, 16); box(0.3, 0.26, 0.34, M.motor, 0.39, 0.17, 0, g); box(0.13, 0.09, 0.13, M.dark, 0.36, 0.57, 0, g);
    g.scale.setScalar(s); g.userData.suction = v3(-0.6 * s, 0.42 * s, 0); g.userData.discharge = v3(-0.3 * s, 0.86 * s, 0);
    return g;
  }

  function stageBank(n, cw, ch, cd, o) {
    o = o || {}; var g = new T.Group(), raise = o.raise == null ? 0.5 : o.raise, pitch = cw * 1.14, len = pitch * n, hy = raise + ch * 1.5, hz = cd * 0.3, hr = cw * 0.075;
    [-1, 1].forEach(function (s) { box(len + 0.3, 0.14, 0.12, M.frame, 0, raise - 0.14, s * cd * 0.36, g); });
    for (var q = 0; q <= n; q += 3) [-1, 1].forEach(function (s) { box(0.1, raise - 0.14, 0.1, M.frame, -len / 2 + pitch * Math.min(q, n), 0, s * cd * 0.36, g); });
    box(len + 0.5, 0.04, cd + 0.5, M.steel, 0, 0.02, 0, g);
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + pitch * (i + 0.5);
      box(cw, ch, cd, M.paint, x, raise, 0, g); box(cw + 0.03, 0.05, cd + 0.03, M.panelDark, x, raise + ch, 0, g);
      box(cw * 0.5, ch * 0.24, 0.012, M.glass, x, raise + ch * 0.48, cd / 2 + 0.007, g);
      cyl(cw * 0.11, 0.12, M.frame, x, raise + ch + 0.05, -cd * 0.18, g, null, null, 10); cyl(cw * 0.15, ch * 0.3, M.motor, x, raise + ch + 0.17, -cd * 0.18, g, null, null, 12);
      cyl(cw * 0.16, 0.04, M.dark, x, raise + ch * 1.3 + 0.17, -cd * 0.18, g, null, null, 12);
      tube([x, hy, hz], [x, raise + ch + 0.05, hz], hr * 0.6, M.steel, g, 6);
      cyl(hr * 0.7, 0.2, M.steel, x, raise + ch * 0.2, -cd / 2 - 0.08, g, 'z', null, 6);
      if (i < n - 1) { cyl(cw * 0.06, pitch - cw + 0.04, M.steel, x + pitch / 2, raise + ch * 0.25, cd * 0.3, g, 'x', null, 8); cyl(cw * 0.06, pitch - cw + 0.04, M.steel, x + pitch / 2, raise + ch * 0.75, -cd * 0.36, g, 'x', null, 8); }
    }
    cyl(hr, len, M.steel, 0, hy, hz, g, 'x', null, 10); cyl(hr, len, M.steel, 0, raise + ch * 0.2, -cd / 2 - 0.18, g, 'x', null, 10);
    g.userData.len = len; g.userData.top = raise + ch * 1.3 + 0.21; g.userData.header = v3(len / 2, hy, hz); g.userData.hr = hr;
    return g;
  }

  function filterPress(len, o) {
    o = o || {}; var g = new T.Group(), raise = o.raise || 0, s = o.s || 1, pz = s, x1 = len * 0.2, yb = raise + pz * 0.25;
    if (raise) {
      [-1, 1].forEach(function (sz) { box(len + 0.2, 0.16, 0.14, M.frame, 0, raise - 0.16, sz * pz * 0.5, g); [-1, 1].forEach(function (sx) { box(0.14, raise - 0.16, 0.14, M.frame, sx * (len / 2 - 0.1), 0, sz * pz * 0.5, g); }); });
      [-1, 1].forEach(function (sx) { box(0.1, 0.1, pz, M.frame, sx * (len / 2 - 0.1), raise * 0.5, 0, g); });
      pyramid(pz * 1.15, Math.min(0.9, raise * 0.5), M.paint, -len * 0.14, raise - 0.16 - Math.min(0.9, raise * 0.5), 0, g, 0.3);
    }
    box(0.3, pz * 1.5, pz * 1.25, M.paint, -len / 2 + 0.15, raise, 0, g); box(0.3, pz * 1.5, pz * 1.25, M.paint, len / 2 - 0.15, raise, 0, g);
    [-1, 1].forEach(function (sz) { box(len - 0.3, 0.14, 0.1, M.frame, 0, raise + pz * 0.95, sz * pz * 0.6, g); });
    for (var x = -len / 2 + 0.36; x < x1; x += 0.075) box(0.05, pz, pz, M.panelDark, x, yb, 0, g);
    box(0.12, pz * 1.06, pz * 1.06, M.paint, x1 + 0.08, yb - 0.03, 0, g);
    var rl = len / 2 - 0.3 - (x1 + 0.14); cyl(0.07 * s, rl, M.steel, x1 + 0.14 + rl / 2, yb + pz * 0.5, 0, g, 'x', null, 12); cyl(0.15 * s, Math.min(0.7, rl * 0.5), M.motor, len / 2 - 0.3 - Math.min(0.7, rl * 0.5) / 2, yb + pz * 0.5, 0, g, 'x', null, 14);
    cyl(0.08 * s, 0.26, M.steel, -len / 2 - 0.12, yb + pz * 0.5, 0, g, 'x', null, 10); cyl(0.14 * s, 0.03, M.steel, -len / 2 - 0.25, yb + pz * 0.5, 0, g, 'x', null, 12);
    box(len * 0.62, 0.1, 0.18, M.steel, -len * 0.14, raise + pz * 0.1, pz * 0.64, g); box(0.5, 0.6, 0.4, M.paint, len / 2 - 0.3, raise + pz * 1.5, 0, g);
    g.userData.feed = v3(-len / 2 - 0.27, yb + pz * 0.5, 0); g.userData.cake = v3(-len * 0.14, raise ? raise - 0.16 - Math.min(0.9, raise * 0.5) : 0.2, 0); g.userData.top = raise + pz * 1.5;
    return g;
  }

  function dryer(w, h, d) {
    var g = new T.Group(), n = Math.max(2, Math.round(w / 1.3)), dw = w / n;
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, 0.5, 0.12, M.frame, sx * (w / 2 - 0.15), 0, sz * (d / 2 - 0.15), g); }); });
    box(w, h, d, M.paint, 0, 0.5, 0, g); box(w + 0.06, 0.08, d + 0.06, M.panelDark, 0, 0.5 + h, 0, g);
    for (var i = 0; i < n; i++) { var x = -w / 2 + dw * (i + 0.5); box(dw - 0.12, h * 0.72, 0.04, M.panel, x, 0.5 + h * 0.14, d / 2 + 0.02, g); box(0.03, h * 0.3, 0.04, M.steel, x + dw * 0.32, 0.5 + h * 0.35, d / 2 + 0.06, g); }
    pyramid(Math.min(1.0, d * 0.6), 0.6, M.paint, -w * 0.32, 0.58 + h, 0, g, 0.3);
    cyl(0.2, 0.6, M.steel, w * 0.3, 0.58 + h, 0, g, null, null, 12); cyl(0.26, 0.03, M.steel, w * 0.3, 1.18 + h, 0, g, null, null, 12);
    cyl(0.4, 0.3, M.paint, w / 2 + 0.36, 1.0, 0, g, 'z', null, 20); box(0.3, 0.45, 0.28, M.paint, w / 2 + 0.12, 0.78, 0, g); cyl(0.14, 0.42, M.motor, w / 2 + 0.36, 1.0, 0.38, g, 'z', null, 12); box(0.7, 0.5, 0.5, M.frame, w / 2 + 0.36, 0, 0.1, g);
    g.userData.inlet = v3(-w * 0.32, 1.18 + h, 0); g.userData.outlet = v3(w / 2, 0.75, -d * 0.2); g.userData.exhaust = v3(w * 0.3, 1.21 + h, 0);
    return g;
  }

  function kiln(len, r, o) {
    o = o || {}; var g = new T.Group(), drum = new T.Group(), y0 = r + (o.lift || 1.5), sl = 0.035;
    function yc(x) { return y0 - sl * x; }
    cyl(r, len, M.kiln, 0, 0, 0, drum, 'x', null, 32);
    for (var hx = -len / 2 + 0.6; hx < len / 2 - 0.3; hx += Math.max(1.2, r * 2)) cyl(r * 1.012, 0.05, M.steel, hx, 0, 0, drum, 'x', null, 32);
    [-0.3, 0.3].forEach(function (f) { cyl(r + 0.13, 0.28, M.steel, f * len, 0, 0, drum, 'x', null, 32); });
    cyl(r + 0.24, 0.16, M.dark, 0.06 * len, 0, 0, drum, 'x', null, 32);
    [-0.5, 0.5].forEach(function (f) { cyl(r + 0.05, 0.12, M.steel, f * len, 0, 0, drum, 'x', null, 32); });
    drum.position.y = y0; drum.rotation.z = -sl; g.add(drum);
    var rr = Math.min(0.24, r * 0.3), ca = Math.cos(0.55), sa = Math.sin(0.55);
    [-0.3, 0.3].forEach(function (f) {
      var x = f * len, yk = yc(x), ry = yk - (r + 0.13 + rr) * ca, rz = (r + 0.13 + rr) * sa, pt = ry - rr - 0.18;
      box(1.3, Math.max(0.2, pt - 0.14), r * 2.7, M.concrete, x, 0, 0, g); box(1.1, 0.14, r * 2.5, M.frame, x, Math.max(0.2, pt - 0.14), 0, g);
      [-1, 1].forEach(function (s) { cyl(rr, 0.36, M.steel, x, ry, s * rz, g, 'x', null, 16); [-1, 1].forEach(function (e) { box(0.14, rr + 0.2, rr * 1.6, M.motor, x + e * 0.28, pt, s * rz, g); }); });
    });
    var gx = 0.06 * len, gy = yc(gx) - (r + 0.24 + 0.2) * Math.cos(1.0), gz = (r + 0.24 + 0.2) * Math.sin(1.0);
    cyl(0.2, 0.2, M.dark, gx, gy, gz, g, 'x', null, 14); box(0.7, 0.55, 0.6, M.paint, gx + 0.75, gy - 0.3, gz + 0.1, g); cyl(0.2, 0.6, M.motor, gx + 1.45, gy, gz + 0.1, g, 'x', null, 16);
    box(2.6, Math.max(0.15, gy - 0.3), 1.1, M.concrete, gx + 0.7, 0, gz + 0.1, g);
    var hs = r * 2.8, fx = -len / 2 - 0.5, fy = yc(-len / 2) - hs / 2, dx = len / 2 + 0.55, dy = yc(len / 2) - hs / 2;
    box(1.3, hs, hs, M.panel, fx, fy, 0, g); box(1.5, hs, hs, M.panel, dx, dy, 0, g);
    [[fx, fy, 1.3], [dx, dy, 1.5]].forEach(function (h2) { [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, h2[1], 0.12, M.frame, h2[0] + sx * (h2[2] / 2 - 0.1), 0, sz * (hs / 2 - 0.1), g); }); }); });
    cyl(r * 0.38, 0.5, M.steel, fx - 0.1, fy + hs, 0, g, null, null, 14);
    pyramid(hs * 0.7, 0.5, M.paint, fx + 0.1, fy + hs, -hs * 0.2 + 0.0, g, 0.3).position.z = hs * 0.28;
    cyl(0.13, 1.1, M.steel, dx + 1.2, dy + hs / 2, 0, g, 'x', null, 12); cyl(0.3, 0.22, M.paint, dx + 1.8, dy + hs / 2 - 0.45, 0.35, g, 'z', null, 16); cyl(0.12, 0.35, M.motor, dx + 1.8, dy + hs / 2 - 0.45, 0.65, g, 'z', null, 12);
    box(0.5, Math.max(0.1, dy + hs / 2 - 0.75), 0.5, M.frame, dx + 1.8, 0, 0.35, g);
    pyramid(hs * 0.6, Math.min(0.8, dy - 0.3), M.paint, dx, dy - Math.min(0.8, dy - 0.3), 0, g, 0.3);
    g.userData.feed = v3(fx + 0.1, fy + hs + 0.5, hs * 0.28); g.userData.exhaust = v3(fx - 0.1, fy + hs + 0.5, 0); g.userData.discharge = v3(dx, dy - Math.min(0.8, dy - 0.3), 0); g.userData.top = y0 + r + 0.3;
    return g;
  }

  function bagUnloader() {
    var g = new T.Group(), H = 4.0, a = 0.85;
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, H, 0.12, M.frame, sx * a, 0, sz * a, g); }); box(0.1, 0.12, a * 2, M.frame, sx * a, H - 0.12, 0, g); box(0.1, 0.1, a * 2, M.frame, sx * a, 2.05, 0, g); });
    [-1, 1].forEach(function (sz) { box(a * 2, 0.12, 0.1, M.frame, 0, H - 0.12, sz * a, g); box(a * 2, 0.1, 0.1, M.frame, 0, 2.05, sz * a, g); });
    box(0.16, 0.22, a * 2 + 0.9, M.yellow, 0, H, 0.3, g); box(0.4, 0.3, 0.4, M.motor, 0, H - 0.32, 0, g);
    box(1.0, 1.15, 1.0, M.bag, 0, 2.3, 0, g); [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { tube([sx * 0.45, 3.45, sz * 0.45], [sx * 0.12, H - 0.3, sz * 0.12], 0.015, M.bag, g, 5); }); });
    cyl(0.2, 0.25, M.bag, 0, 2.08, 0, g, null, null, 10); pyramid(1.5, 1.0, M.paint, 0, 1.08, 0, g, 0.3); box(1.52, 0.1, 1.52, M.paint, 0, 2.04, 0, g);
    cyl(0.13, 0.25, M.steel, 0, 0.85, 0, g, null, null, 10);
    g.userData.outlet = v3(0, 0.85, 0); return g;
  }

  function bagFiller() {
    var g = new T.Group(), H = 4.3, a = 0.85;
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, H, 0.12, M.frame, sx * a, 0, sz * a, g); }); box(0.1, 0.12, a * 2, M.frame, sx * a, 2.55, 0, g); });
    [-1, 1].forEach(function (sz) { box(a * 2, 0.12, 0.1, M.frame, 0, 2.55, sz * a, g); });
    box(1.4, 0.85, 1.4, M.paint, 0, 3.45, 0, g); pyramid(1.4, 0.8, M.paint, 0, 2.65, 0, g, 0.4); cyl(0.2, 0.4, M.steel, 0, 2.28, 0, g, null, null, 12); cyl(0.3, 0.06, M.dark, 0, 2.22, 0, g, null, null, 12);
    rollerTable(1.9, g, 0, 0); box(1.15, 0.14, 1.15, M.pallet, 0, 0.45, 0, g); box(0.95, 1.05, 0.95, M.bag, 0, 0.59, 0, g);
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { tube([sx * 0.42, 1.64, sz * 0.42], [sx * 0.25, 2.24, sz * 0.25], 0.015, M.bag, g, 5); }); });
    box(0.35, 0.5, 0.08, M.panelDark, a + 0.1, 1.2, a, g);
    g.userData.inlet = v3(0, 4.3, 0); return g;
  }
  function rollerTable(len, p, x, z) {
    var g = new T.Group();
    [-0.6, 0.6].forEach(function (s) { box(len, 0.1, 0.05, M.frame, 0, 0.33, s, g); for (var lx = -len / 2 + 0.15; lx <= len / 2; lx += Math.max(1.2, (len - 0.3) / Math.max(1, Math.round(len / 1.5)))) box(0.06, 0.33, 0.06, M.frame, lx, 0, s, g); });
    for (var rx = -len / 2 + 0.1; rx < len / 2; rx += 0.2) cyl(0.04, 1.15, M.steel, rx, 0.41, 0, g, 'z', null, 8);
    g.position.set(x || 0, 0, z || 0); if (p) p.add(g); return g;
  }

  function silo(r, h, leg) {
    var g = new T.Group(), ch = r * 1.25;
    cyl(r, h, M.tank, 0, leg, 0, g); cyl(0.22, ch, M.tank, 0, leg - ch, 0, g, null, r); cyl(r, 0.3, M.tank, 0, leg + h, 0, g, null, 0.3);
    cyl(r + 0.08, 0.22, M.frame, 0, leg - 0.12, 0, g); [0.35, 0.7].forEach(function (q) { cyl(r * 1.008, 0.05, M.steel, 0, leg + h * q, 0, g); });
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI / 2 + Math.PI / 4, b = a + Math.PI / 2, lx = Math.cos(a) * (r + 0.02), lz = Math.sin(a) * (r + 0.02), nx = Math.cos(b) * (r + 0.02), nz = Math.sin(b) * (r + 0.02);
      box(0.2, leg, 0.2, M.frame, lx, 0, lz, g); box(0.4, 0.03, 0.4, M.frame, lx, 0, lz, g);
      bar([lx, leg * 0.5, lz], [nx, leg * 0.5, nz], 0.1, M.frame, g); bar([lx, 0.2, lz], [nx, leg * 0.5, nz], 0.06, M.frame, g);
    }
    cyl(0.2, 0.3, M.steel, 0, leg - ch - 0.3, 0, g, null, null, 12); box(0.5, 0.12, 0.5, M.dark, 0, leg - ch - 0.12, 0, g);
    box(0.9, 0.9, 0.9, M.paint, r * 0.4, leg + h + 0.2, 0, g); cyl(0.12, 0.3, M.steel, r * 0.4, leg + h + 1.1, 0, g, null, null, 10);
    torus(r * 0.95, 0.022, M.frame, 0, leg + h + 1.05, 0, g, 'y'); ringPosts(g, r * 0.95, leg + h, 10, 1.05);
    var l = P.ladder(leg + h + 0.1, true); l.rotation.y = -Math.PI / 2; l.position.set(-(r + 0.3), 0, 0); g.add(l);
    g.userData.outlet = v3(0, leg - ch - 0.3, 0); g.userData.inlet = v3(-r * 0.35, leg + h + 0.25, 0); g.userData.top = leg + h + 1.4;
    return g;
  }

  function elevator(h) {
    var g = new T.Group();
    box(0.95, 0.8, 0.75, M.paint, 0, 0, 0, g); box(0.7, h - 0.8, 0.5, M.paint, 0, 0.8, 0, g); box(1.05, 0.95, 0.75, M.paint, 0, h, 0, g);
    for (var y = 2.6; y < h; y += 2.2) box(0.76, 0.06, 0.56, M.frame, 0, y, 0, g);
    box(0.32, 0.32, 0.3, M.paint, 0, h + 0.3, 0.52, g); cyl(0.13, 0.42, M.motor, 0.35, h + 0.46, 0.55, g, 'x', null, 12);
    tube([0.5, h + 0.35, 0], [1.25, h - 0.45, 0], 0.2, M.paint, g, 10); tube([-0.95, 1.25, 0], [-0.38, 0.6, 0], 0.18, M.paint, g, 10);
    box(0.4, 0.5, 0.03, M.panelDark, 0, 1.3, 0.265, g);
    g.userData.inlet = v3(-0.95, 1.25, 0); g.userData.outlet = v3(1.25, h - 0.45, 0); return g;
  }

  function screw(a, b, r, p) {
    a = a.isVector3 ? a : v3(a[0], a[1], a[2]); b = b.isVector3 ? b : v3(b[0], b[1], b[2]);
    var g = new T.Group(), d = new V().subVectors(b, a), len = d.length(); d.normalize();
    tube(a.clone().addScaledVector(d, -r * 1.2), b.clone().addScaledVector(d, r * 1.2), r, M.paint, g, 12);
    [a.clone().addScaledVector(d, -r * 1.2), b.clone().addScaledVector(d, r * 1.2)].forEach(function (e) { P.flange(e, d, r * 0.68, g, M.frame); });
    for (var s = 1.2; s < len - 0.4; s += 1.5) P.flange(a.clone().addScaledVector(d, s), d, r * 0.62, g, M.frame);
    var e1 = b.clone().addScaledVector(d, r * 1.2), e2 = e1.clone().addScaledVector(d, 0.3), e3 = e2.clone().addScaledVector(d, 0.5);
    tube(e1, e2, r * 0.85, M.paint, g, 10); tube(e2, e3, r * 0.75, M.motor, g, 12);
    tube(a, a.clone().add(v3(0, r * 2.2, 0)), r * 0.8, M.paint, g, 10); tube(b, b.clone().add(v3(0, -r * 2.4, 0)), r * 0.8, M.paint, g, 10);
    [0.3, 0.72].forEach(function (t) { var q = a.clone().lerp(b, t); if (q.y - r > 0.5) { box(0.08, q.y - r, 0.08, M.frame, q.x, 0, q.z, g); box(0.3, 0.03, 0.3, M.frame, q.x, 0, q.z, g); } });
    if (p) p.add(g); return g;
  }

  function conveyor(a, b, w, p) {
    a = a.isVector3 ? a : v3(a[0], a[1], a[2]); b = b.isVector3 ? b : v3(b[0], b[1], b[2]);
    var g = new T.Group(), L = Math.hypot(b.x - a.x, b.z - a.z), A = [0, a.y, 0], B = [L, b.y, 0];
    function y(x) { return a.y + (b.y - a.y) * x / L; }
    bar([A[0], A[1] - 0.03, 0], [B[0], B[1] - 0.03, 0], 0.04, M.belt, g, w); bar([A[0], A[1] - 0.3, 0], [B[0], B[1] - 0.3, 0], 0.02, M.belt, g, w);
    [-1, 1].forEach(function (s) { var z = s * (w / 2 + 0.05); bar([0, a.y - 0.14, z], [L, b.y - 0.14, z], 0.2, M.frame, g, 0.05); });
    cyl(0.15, w, M.steel, 0, a.y - 0.16, 0, g, 'z', null, 14); cyl(0.15, w, M.steel, L, b.y - 0.16, 0, g, 'z', null, 14);
    for (var ix = 0.8; ix < L - 0.4; ix += 1.0) cyl(0.045, w + 0.06, M.steel, ix, y(ix) - 0.09, 0, g, 'z', null, 8);
    var n = Math.max(1, Math.round(L / 3));
    for (var k = 0; k <= n; k++) { var x = 0.3 + (L - 0.6) * k / n, h = y(x) - 0.24; if (h < 0.15) continue; [-1, 1].forEach(function (s) { box(0.08, h, 0.08, M.frame, x, 0, s * (w / 2 + 0.05), g); }); box(0.06, 0.06, w + 0.1, M.frame, x, h * 0.5, 0, g); }
    box(0.3, 0.3, 0.26, M.paint, L, b.y - 0.3, w / 2 + 0.24, g); cyl(0.13, 0.4, M.motor, L, b.y - 0.16, w / 2 + 0.55, g, 'z', null, 12);
    g.position.set(a.x, 0, a.z); g.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); if (p) p.add(g); return g;
  }

  function scrubber(r, h, o) {
    o = o || {}; var g = new T.Group(), st = o.stack || 4, y1 = 0.5 + h;
    cyl(r * 0.96, 0.5, M.paint, 0, 0, 0, g); cyl(r, h, M.tank, 0, 0.5, 0, g); cyl(r, r * 0.9, M.tank, 0, y1, 0, g, null, r * 0.42);
    [0.3, 0.55, 0.8].forEach(function (q) { cyl(r * 1.01, 0.06, M.steel, 0, 0.5 + h * q, 0, g); });
    [0.42, 0.68].forEach(function (q) { cyl(0.26, 0.14, M.tank, 0, 0.5 + h * q, r + 0.02, g, 'z', null, 14); cyl(0.29, 0.04, M.dark, 0, 0.5 + h * q, r + 0.1, g, 'z', null, 14); });
    cyl(r * 0.42, st, M.tank, 0, y1 + r * 0.9, 0, g, null, null, 16); cyl(r * 0.46, 0.08, M.steel, 0, y1 + r * 0.9 + st - 0.08, 0, g, null, null, 16);
    for (var sy = y1 + r * 0.9 + 2.5; sy < y1 + r * 0.9 + st - 0.5; sy += 2.5) cyl(r * 0.44, 0.05, M.steel, 0, sy, 0, g, null, null, 16);
    var fx = -(r + 1.2); cyl(0.5, 0.36, M.paint, fx, 1.0, 0, g, 'z', null, 20); box(1.0, 0.5, 0.7, M.frame, fx, 0, 0, g); cyl(0.16, 0.46, M.motor, fx, 1.0, 0.45, g, 'z', null, 12);
    cyl(r * 0.4, 0.75, M.steel, -(r + 0.34), 1.05, 0, g, 'x', null, 12); cyl(0.26, 0.5, M.steel, fx, 1.45, 0, g, null, null, 12);
    var pm = pump(0.9); pm.position.set(r + 0.9, 0, 0.5); pm.rotation.y = Math.PI / 2; g.add(pm);
    P.pipe([[r + 0.9, 0.78, 0.77], [r + 0.9, 0.5 + h * 0.86, 0.77], [r + 0.9, 0.5 + h * 0.86, 0], [r - 0.02, 0.5 + h * 0.86, 0]], 0.05, g);
    P.pipe([[r - 0.05, 0.75, 0], [r + 0.9, 0.75, 0], [r + 0.9, 0.38, 0], [r + 0.9, 0.38, -0.04]], 0.05, g, { flange: false });
    var l = P.ladder(0.5 + h, true); l.rotation.y = Math.PI; l.position.set(r * 0.5, 0, -(r + 0.05)); g.add(l);
    g.userData.inlet = v3(fx, 1.97, 0); g.userData.top = y1 + r * 0.9 + st; return g;
  }

  function utilitySkid(n) {
    var w = 2.6 * n + 3.6, g = skid(w, 2.6), x = -w / 2 + 1.5;
    for (var i = 0; i < n; i++, x += 2.6) {
      box(2.2, 1.7, 1.7, M.paint, x, 0.22, 0, g); box(2.0, 0.9, 0.03, M.panelDark, x, 0.75, 0.86, g);
      for (var ly = 0.85; ly < 1.6; ly += 0.14) box(1.9, 0.03, 0.03, M.frame, x, ly, 0.88, g);
      [-0.55, 0.55].forEach(function (dx) { cyl(0.42, 0.12, M.dark, x + dx, 1.92, 0, g, null, null, 18); cyl(0.36, 0.03, M.frame, x + dx, 2.04, 0, g, null, null, 18); });
    }
    box(1.3, 1.4, 1.2, M.paint, x - 0.3, 0.22, -0.1, g); box(0.5, 0.4, 0.03, M.dark, x - 0.5, 1.0, 0.52, g);
    var rcv = tank(0.42, 1.5, { leg: 0.35 }); rcv.position.set(x + 1.15, 0.22, 0); g.add(rcv);
    P.pipe([[x + 0.35, 1.3, -0.1], [x + 0.75, 1.3, -0.1], [x + 0.75, 1.3, 0]], 0.04, g, { flange: false });
    g.userData.w = w; g.userData.header = v3(-w / 2 + 1.5, 1.92, -0.7); return g;
  }

  var E = { skid: skid, tank: tank, flatTank: flatTank, pump: pump, stageBank: stageBank, filterPress: filterPress, dryer: dryer, kiln: kiln,
    bagUnloader: bagUnloader, bagFiller: bagFiller, rollerTable: rollerTable, silo: silo, elevator: elevator, screw: screw, conveyor: conveyor,
    scrubber: scrubber, utilitySkid: utilitySkid };
  Object.keys(E).forEach(function (k) { P[k] = E[k]; });
})();


;
window.PlantScenes = (function () {
  'use strict';
  var T = THREE, P = window.PlantKit, M = P.M, FM = window.FloorMarks;
  function part(obj) { return window.DarklabModels.Set3.merge(obj); }

  function scene(name, origin, period) {
    var root = new T.Group(), units = [], piping = new T.Group(), statics = new T.Group(), marks = new T.Group(), flow = window.Flow.path(period);
    root.position.copy(origin); piping.name = 'piping'; statics.name = 'statics'; marks.name = 'floor-marks';
    function unit(id, x, z) {
      var g = new T.Group(); g.position.set(x, 0, z || 0); g.userData.unitId = id; g.name = id; root.add(g); units.push(g);
      g.put = function (obj, lx, lz, ly, ry) { obj.position.set(lx || 0, ly || 0, lz || 0); if (ry) obj.rotation.y = ry; g.add(obj); part(obj); return obj; };
      g.world = function (obj) { obj.position.x -= x; obj.position.z -= (z || 0); g.add(obj); part(obj); return obj; };
      return g;
    }
    function dedupe(pts) { return pts.filter(function (q, i) { if (!i) return true; var a = pts[i - 1]; return Math.abs(a[0] - q[0]) + Math.abs(a[1] - q[1]) + Math.abs(a[2] - q[2]) > 1e-3; }); }

    function proxy(id, x, z, w, h, d, host) { var g = unit(id, x, z), m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false }));
      m.position.y = h / 2; m.raycast = function () {}; g.add(m); g.userData.proxy = true; g.userData.host = host; return g; }
    function line(pts, r, o) { o = o || {}; pts = dedupe(pts); if (pts.length < 2) return; P.pipe(pts, r, piping, o); if (o.flow !== false) flow.add(pts, r * 1.3 + 0.03); }
    function util(pts, r, o) { o = o || {}; o.flow = false; line(pts, r, o); }
    function screw(u, a, b, r) { var g = new T.Group(); P.screw(a, b, r, g);

      var L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 1.4));
      for (var i = 1; i < n || (n === 1 && i === 1); i++) { var t = n === 1 ? 0.5 : i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - r - 0.02, z = a[2] + (b[2] - a[2]) * t;
        if (y > 0.25) { P.box(0.07, y, 0.07, M.frame, x, 0, z, g); P.box(r * 2.4, 0.05, 0.12, M.frame, x, y - 0.03, z, g); P.box(0.22, 0.02, 0.22, M.frame, x, 0, z, g); } if (n === 1) break; }
      u.world(g); flow.add([a, b], r * 1.25 + 0.03); }
    function belt(u, a, b, w) { var g = new T.Group(); P.conveyor(a, b, w, g); u.world(g); flow.add([[a[0], a[1] + 0.1, a[2]], [b[0], b[1] + 0.1, b[2]]], 0.07); }
    function zone(n, x0, x1, z0, z1, s) { var m = FM.zone(x1 - x0, z1 - z0, n, s); m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); marks.add(m); }
    function arrow(x, z, len, rot) { var m = FM.arrow(len, len * 0.45); m.position.set(x, 0.014, z); if (rot) m.rotation.z = rot; marks.add(m); }
    function area(x0, x1, z0, z1, rgb, a) { var m = FM.area(x1 - x0, z1 - z0, rgb, a); m.position.set((x0 + x1) / 2, 0.008, (z0 + z1) / 2); marks.add(m); }
    function label(code, name, w, x, z) { var m = FM.label(code, name, w); m.position.x = x; m.position.z = z; marks.add(m); }
    function sign(code, name, w, x, y, z, ry) { var g = FM.sign(code, name, w); g.position.set(x, y, z); if (ry) g.rotation.y = ry; marks.add(g); [-1, 1].forEach(function (k) { P.box(0.02, 1.2, 0.02, M.frame, k * w * 0.42, g.userData.h / 2, 0, g); }); return g; }
    function finish(room, size, z0, cx) {
      part(piping); part(statics); root.add(piping); root.add(statics); root.add(marks); root.add(flow.build());
      return { name: name, root: root, room: room, units: units, size: size, z0: z0, cx: cx || 0 };
    }
    return { root: root, unit: unit, proxy: proxy, line: line, util: util, screw: screw, belt: belt, zone: zone, arrow: arrow, area: area, sign: sign, label: label, statics: statics, flow: flow, finish: finish };
  }
  function place(parent, obj, x, z, ry, y) { obj.position.set(x, y || 0, z); if (ry) obj.rotation.y = ry; parent.add(obj); return obj; }

  return { pilot: null, scene: scene, part: part, place: place };
})();


;
(function () {
  'use strict';
  var T = THREE, P = window.PlantKit, PS = window.PlantScenes, box = P.box, cyl = P.cyl;
  function lin(h) { return new T.Color(h).convertSRGBToLinear(); }
  function mat(h, r, m, ex) { var o = { color: lin(h), roughness: r, metalness: m || 0 }; Object.keys(ex || {}).forEach(function (k) { o[k] = ex[k]; }); return new T.MeshStandardMaterial(o); }
  function ns(m) { m.castShadow = false; return m; }
  function floor(w, d, m, x, z, g) { var f = new T.Mesh(new T.PlaneGeometry(w, d), m); f.rotation.x = -Math.PI / 2; f.position.set(x, 0, z); f.receiveShadow = true; g.add(f); return f; }

  var PM = {
    floor: mat(0xE6EAED, 0.55), wall: mat(0xF5F7F9, 0.7), trim: mat(0xDDE3E8, 0.55), white: mat(0xF0F3F5, 0.45, 0.15),
    door: mat(0xD8DFE4, 0.55, 0.3), teal: mat(0x01A592, 0.45, 0.1), acrylic: mat(0xE4F1F4, 0.05, 0.05, { transparent: true, opacity: 0.32, depthWrite: false }),
    sky: new T.MeshBasicMaterial({ color: lin(0xF4FAFB) })
  };
  var QM = {
    floor: mat(0xA9B1B7, 0.62), yard: mat(0xB4BABE, 0.85), wall: mat(0xD3DAE0, 0.7, 0.15), wallLow: mat(0x8E99A1, 0.65, 0.2),
    steel: mat(0x56708A, 0.48, 0.35), tank: mat(0xC2CACF, 0.4, 0.35), smoke: mat(0x4E5A62, 0.2, 0.3, { transparent: true, opacity: 0.6 }), grate: mat(0x5E666B, 0.6, 0.5),
    slab: mat(0x9AA3A9, 0.75), paint: mat(0xC4CBCF, 0.5, 0.15), cab: mat(0x0E7C70, 0.45, 0.2), yellow: mat(0xE1AE24, 0.5, 0.1), dark: mat(0x2D3337, 0.7, 0.2), win: new T.MeshBasicMaterial({ color: lin(0xC9D6DC) })
  };

  PS.pilotShell = function (W, D, H, cx, cz) {
    var g0 = new T.Group(), g = new T.Group(), x0 = cx - W / 2, x1 = cx + W / 2, zb = cz - D / 2, zf = cz + D / 2;
    g0.userData.walls = g; g.name = 'pilot-walls';
    floor(W, D, PM.floor, cx, cz, g0);
    ns(box(W, 0.02, 0.35, PM.teal, cx, 0.005, zf - 0.18, g0)); ns(box(0.35, 0.02, D, PM.teal, x0 + 0.18, 0.005, cz, g0));
    ns(box(W, H, 0.18, PM.wall, cx, 0, zb, g)); ns(box(W, 0.9, 0.22, PM.trim, cx, 0, zb + 0.02, g));
    ns(box(W - 2, 0.9, 0.04, PM.sky, cx, H - 1.6, zb + 0.11, g));
    ns(box(0.18, H, D, PM.wall, x1, 0, cz, g)); ns(box(0.22, 0.9, D, PM.trim, x1 - 0.02, 0, cz, g));
    var dz = cz - D * 0.12, dw = 4.2, dh = 4.0, open = 2.4;
    ns(box(0.06, dh - open, dw, PM.door, x1 - 0.12, open, dz, g)); for (var y = open + 0.25; y < dh; y += 0.25) ns(box(0.02, 0.02, dw, PM.trim, x1 - 0.16, y, dz, g));
    ns(box(0.4, 0.45, dw + 0.5, PM.trim, x1 - 0.32, dh, dz, g)); [-1, 1].forEach(function (s) { ns(box(0.16, dh, 0.16, PM.white, x1 - 0.2, 0, dz + s * (dw / 2 + 0.1), g)); });
    ns(box(0.04, open, dw, PM.sky, x1 - 0.09, 0, dz, g));
    for (var x = x0 + 3; x < x1 - 1; x += W / Math.round(W / 6)) { box(0.16, H, 0.16, PM.white, x, 0, zb + 0.2, g); ns(box(0.12, 0.22, 1.6, PM.white, x, H - 0.22, zb + 0.95, g)); }
    ns(box(W, 0.12, 1.8, PM.trim, cx, H, zb + 0.8, g)); ns(box(0.12, 0.3, 1.8, PM.white, x0, H - 0.18, zb + 0.8, g));
    ns(box(1.8, 0.12, D, PM.trim, x1 - 0.8, H, cz, g));
    return g0;
  };

  PS.prodShell = function (W, D, H, cx, cz, yard) {
    var g0 = new T.Group(), g = g0, ov = new T.Group(), x0 = cx - W / 2, x1 = cx + W / 2, zb = cz - D / 2, zf = cz + D / 2, bay = 10;
    g0.userData.overhead = ov;
    floor(W, D, QM.floor, cx, cz, g);
    var Y = yard, yw = Y.x1 - Y.x0, yd = Y.z1 - Y.z0; [[Y.x0, x0, Y.z0, Y.z1], [x1, Y.x1, Y.z0, Y.z1], [x0, x1, zf, Y.z1], [x0, x1, Y.z0, zb]].forEach(function (r) {
      if (r[1] - r[0] > 0.1 && r[3] - r[2] > 0.1) { var f = floor(r[1] - r[0], r[3] - r[2], QM.yard, (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, g); f.position.y = -0.02; } });
    var gw = new T.Group(); gw.name = 'production-walls'; g0.userData.walls = gw;
    ns(box(W, H, 0.3, QM.wall, cx, 0, zb, gw)); ns(box(W, 2.2, 0.34, QM.wallLow, cx, 0, zb + 0.02, gw));
    [H * 0.45, H * 0.78].forEach(function (y) { ns(box(W - 4, 1.2, 0.04, QM.win, cx, y, zb + 0.18, gw)); });
    for (var rx = x0 + 1.2; rx < x1; rx += 2.4) ns(box(0.08, H - 2.2, 0.06, QM.wallLow, rx, 2.2, zb + 0.17, gw));
    [x0, x1].forEach(function (x) { ns(box(0.3, 1.6, D, QM.wallLow, x, 0, cz, gw)); });
    for (var x = x0; x <= x1 + 0.01; x += bay) {
      [zb + 0.4, zf].forEach(function (z) { box(0.5, H, 0.5, QM.steel, x, 0, z, g); box(0.9, 0.06, 0.9, QM.dark, x, 0, z, g); });
      ns(box(0.4, 0.9, D, QM.steel, x, H - 0.9, cz, ov)); ns(box(0.3, 1.4, 0.3, QM.steel, x, H, cz, ov));
    }
    for (var z = zb + bay; z < zf; z += bay) [x0, x1].forEach(function (xe) { box(0.5, H, 0.5, QM.steel, xe, 0, z, g); });
    [zb + 0.4, zf].forEach(function (z) { ns(box(W, 0.7, 0.4, QM.steel, cx, H - 0.7, z, g)); });
    var cy = H - 3.2; [zb + 1.2, zf - 0.8].forEach(function (z) { ns(box(W - 1, 0.5, 0.4, QM.steel, cx, cy, z, g)); });
    g = ov;
    [cx - W * 0.18, cx + W * 0.3].forEach(function (gx, i) {
      [-0.8, 0.8].forEach(function (s) { box(0.45, 1.0, D - 2, QM.yellow, gx + s, cy + 0.5, cz + 0.2, g); });
      [zb + 1.2, zf - 0.8].forEach(function (z) { box(2.6, 0.6, 0.7, QM.dark, gx, cy + 0.5, z, g); });
      var tz = cz + (i ? -6 : 4); box(2.2, 0.8, 1.8, QM.dark, gx, cy + 1.5, tz, g); cyl(0.03, 4.5, QM.dark, gx, cy - 3.0, tz, g, null, null, 6); box(0.5, 0.5, 0.3, QM.yellow, gx, cy - 3.5, tz, g);
    });
    return g0;
  };

  PS.restyle = function (root, map, skip) {
    root.traverse(function (o) {
      if (!o.isMesh || o.userData.overlay) return;
      for (var q = o; q; q = q.parent) { if (skip && skip(q)) return; }
      if (Array.isArray(o.material)) o.material = o.material.map(function (m) { return map.get(m) || m; });
      else if (map.has(o.material)) o.material = map.get(o.material);
    });
  };
  PS.PM = PM; PS.QM = QM; PS.mat = mat;
})();


;
window.PlantLAE = (function () {
  'use strict';
  var T = THREE, P = window.PlantKit, M = P.M, V = T.Vector3, box = P.box, cyl = P.cyl, tube = P.tube, ball = P.ball;
  function lin(h) { return new T.Color(h).convertSRGBToLinear(); }
  function mat(h, r, m, ex) { var o = { color: lin(h), roughness: r, metalness: m || 0 }; Object.keys(ex || {}).forEach(function (k) { o[k] = ex[k]; }); return new T.MeshStandardMaterial(o); }

  var C = {
    light: mat(0xE3B93C, 0.45, 0.2), heavy: mat(0x6FA8D6, 0.4, 0.3), A: mat(0xD8A54F, 0.42, 0.25), B: mat(0x7DBB62, 0.45, 0.2),
    clm: mat(0x8E6FC4, 0.45, 0.15), feed: mat(0x4F86D0, 0.4, 0.35), ret: mat(0xE0863A, 0.42, 0.3), byp: mat(0x8E97B8, 0.4, 0.45),
    route: mat(0x01A592, 0.35, 0.15, { emissive: lin(0x01A592), emissiveIntensity: 0.35 }), white: mat(0xF1F2EF, 0.5, 0.05),
    glass: mat(0xD7E6EC, 0.06, 0.1, { transparent: true, opacity: 0.28, depthWrite: false }), liqL: mat(0xEBD9A0, 0.2, 0, { transparent: true, opacity: 0.85 }),
    liqH: mat(0xA9C8E2, 0.2, 0, { transparent: true, opacity: 0.85 }), liq: mat(0xC9E4DE, 0.2, 0, { transparent: true, opacity: 0.8 }),
    plateD: mat(0x4C565B, 0.55, 0.3), plateL: mat(0xC9CED0, 0.5, 0.2), dock: mat(0x6B7478, 0.6, 0.5), copper: mat(0xB87A4B, 0.4, 0.7)
  };
  function p3(x, y, z) { return new V(x, y, z); }

  var plateCache = {};
  function plate(code, text, w, col) {
    var key = code + '|' + text + '|' + (col || '');
    if (!plateCache[key]) {
      var c = document.createElement('canvas'), H = 96, W = text ? Math.round(H * 5.2) : H * 1.4; c.width = W; c.height = H; var g = c.getContext('2d');
      g.fillStyle = '#f7f8f6'; g.fillRect(0, 0, W, H); g.fillStyle = col || '#018D7D'; g.fillRect(0, 0, text ? H * 1.4 : W, H);
      g.fillStyle = '#fff'; g.font = '700 ' + Math.round(H * (code.length > 3 ? 0.36 : 0.5)) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(code, (text ? H * 1.4 : W) / 2, H * 0.54);
      if (text) { g.fillStyle = '#1b2422'; g.textAlign = 'left'; g.font = '600 ' + Math.round(H * 0.34) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; g.fillText(text, H * 1.6, H * 0.55); }
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; plateCache[key] = { tex: t, r: W / H };
    }
    var pc = plateCache[key], m = new T.Mesh(new T.PlaneGeometry(w, w / pc.r), new T.MeshBasicMaterial({ map: pc.tex, toneMapped: false }));
    m.userData.overlay = true; m.raycast = function () {}; return m;
  }
  function putPlate(g, code, text, w, x, y, z, col) { var p = plate(code, text, w, col); p.position.set(x, y, z); g.add(p); return p; }

  function mill(s) {
    s = s || 1; var g = new T.Group();
    box(1.3 * s, 1.7 * s, 1.0 * s, C.white, 0, 0, 0, g); box(1.32 * s, 0.12 * s, 1.02 * s, M.panelDark, 0, 0, 0, g);
    box(0.6 * s, 0.5 * s, 0.02, M.glass, -0.2 * s, 0.9 * s, 0.51 * s, g); box(0.25 * s, 0.35 * s, 0.03, M.screen, 0.38 * s, 1.05 * s, 0.51 * s, g);
    P.pyramid(0.6 * s, 0.5 * s, M.steel, 0, 1.7 * s, 0, g, 0.2 * s);
    g.userData.in = p3(0, 2.2 * s, 0); g.userData.out = p3(0.65 * s, 0.4 * s, 0); return g;
  }

  function sxBank(n, s, o) {
    o = o || {}; s = s || 1; var g = new T.Group(), pitch = 0.95 * s, len = n * pitch, raise = 0.55 * s, sh = (o.closed ? 0.8 : 0.45) * s, sd = 1.25 * s;
    var body = o.sight ? C.glass : o.closed ? M.tank : M.paint;
    box(len + 0.5 * s, 0.04, 2.1 * s, M.steel, 0, 0.02, -0.1 * s, g);
    [-1, 1].forEach(function (k) { box(len + 0.2 * s, 0.1, 0.1, M.frame, 0, raise - 0.1, k * 0.7 * s - 0.25 * s, g); });
    for (var q = 0; q <= n; q += 2) [-1, 1].forEach(function (k) { box(0.08, raise - 0.1, 0.08, M.frame, -len / 2 + Math.min(q, n) * pitch, 0, k * 0.7 * s - 0.25 * s, g); });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + pitch * (i + 0.5);
      box(0.82 * s, sh, sd, body, x, raise, -0.3 * s, g);
      if (o.closed) { box(0.86 * s, 0.05 * s, sd + 0.04 * s, M.steel, x, raise + sh, -0.3 * s, g); cyl(0.16 * s, 0.12 * s, M.steel, x, raise + sh + 0.05 * s, -0.55 * s, g, null, null, 16);
        cyl(0.05 * s, 0.25 * s, C.glass, x + 0.3 * s, raise + sh * 0.3, 0.35 * s, g, 'z', null, 10); }
      else {
        if (o.sight) [-1, 1].forEach(function (k) { box(0.04 * s, sh, 0.04 * s, M.frame, x + k * 0.41 * s, raise, 0.33 * s, g); });
        box(0.7 * s, 0.02, sd - 0.12 * s, C.glass, x, raise + sh, -0.3 * s, g);
        box(0.66 * s, sh * 0.45, sd - 0.16 * s, C.liqH, x, raise + 0.03, -0.3 * s, g); box(0.66 * s, sh * 0.32, sd - 0.16 * s, C.liqL, x, raise + 0.03 + sh * 0.45, -0.3 * s, g);
        box(0.66 * s, 0.012, sd - 0.16 * s, M.dark, x, raise + 0.03 + sh * 0.45, -0.3 * s, g);
      }
      box(0.46 * s, 0.62 * s, 0.46 * s, M.paint, x - 0.12 * s, raise, 0.58 * s, g); box(0.24 * s, 0.24 * s, 0.015, M.glass, x - 0.12 * s, raise + 0.22 * s, 0.81 * s, g);
      cyl(0.08 * s, 0.24 * s, M.motor, x - 0.12 * s, raise + 0.62 * s, 0.58 * s, g, null, null, 12); cyl(0.085 * s, 0.03, M.dark, x - 0.12 * s, raise + 0.86 * s, 0.58 * s, g, null, null, 12);
      tube([x + 0.14 * s, raise + sh * 0.8, 0.35 * s], [x + 0.14 * s, raise + sh * 0.8, 0.12 * s], 0.025 * s, M.steel, g, 6);
      if (i < n - 1) { cyl(0.03 * s, pitch - 0.8 * s, M.steel, x + pitch / 2, raise + sh * 0.85, -0.75 * s, g, 'x', null, 6); cyl(0.03 * s, pitch - 0.8 * s, M.steel, x + pitch / 2, raise + 0.1 * s, -0.55 * s, g, 'x', null, 6); }
    }
    cyl(0.05 * s, len, C.light, 0, raise + sh + 0.18 * s, -1.0 * s, g, 'x', null, 10); cyl(0.05 * s, len, C.heavy, 0, raise - 0.18 * s, -1.0 * s, g, 'x', null, 10);
    for (var j = 0; j < n; j++) { var xx = -len / 2 + pitch * (j + 0.5); tube([xx, raise + sh + 0.18 * s, -1.0 * s], [xx, raise + sh, -0.85 * s], 0.02 * s, C.light, g, 5); }
    if (o.closed) {
      var wk = P.platform(len + 0.4 * s, 0.9 * s, raise + sh + 0.35 * s, { rails: 'ns', legs: false }); wk.position.set(0, 0, -1.55 * s); g.add(wk);
      for (var q2 = 0; q2 <= n; q2 += 2) { var sx2 = -len / 2 + Math.min(q2, n) * pitch; box(0.1 * s, raise + sh + 0.3 * s, 0.1 * s, M.frame, sx2, 0, -1.95 * s, g); box(0.1 * s, 0.08 * s, 0.9 * s, M.frame, sx2, raise + sh + 0.22 * s, -1.55 * s, g);
        box(0.06 * s, raise - 0.18 * s, 0.06 * s, M.frame, sx2, 0, -1.0 * s, g); }
    }
    g.userData.len = len;
    g.userData.in = p3(-len / 2 - 0.1 * s, raise + 0.5 * s, 0.58 * s);
    g.userData.light = p3(len / 2, raise + sh + 0.18 * s, -1.0 * s); g.userData.heavy = p3(-len / 2, raise - 0.18 * s, -1.0 * s);
    return g;
  }

  function clm(nCol, s) {
    s = s || 1; var g = new T.Group(), w = (0.55 * nCol + 0.9) * s, H = 2.3 * s;
    box(w, 0.95 * s, 1.1 * s, C.white, 0, 0, 0, g); box(w + 0.01, 0.07 * s, 1.11 * s, C.clm, 0, 0.78 * s, 0, g); box(w + 0.02, 0.08, 1.12 * s, M.dark, 0, 0, 0, g);
    var tw = 0.55 * nCol * s, tx = -w / 2 + 0.15 * s + tw / 2;
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.05 * s, H, 0.05 * s, M.frame, tx + a * tw / 2, 0.95 * s, b * 0.4 * s, g); }); });
    box(tw + 0.05 * s, 0.08 * s, 0.85 * s, C.white, tx, 0.95 * s + H, 0, g); box(tw + 0.06 * s, 0.05 * s, 0.86 * s, C.clm, tx, 0.95 * s + H - 0.06 * s, 0, g);
    box(tw, H - 0.1 * s, 0.015, C.glass, tx, 1.0 * s, 0.42 * s, g); box(0.015, H - 0.1 * s, 0.8 * s, C.glass, tx - tw / 2, 1.0 * s, 0, g);
    for (var i = 0; i < nCol; i++) {
      var cx = tx - tw / 2 + 0.55 * s * (i + 0.5);
      cyl(0.11 * s, H * 0.78, C.glass, cx, 1.18 * s, 0.05 * s, g, null, null, 16); cyl(0.085 * s, H * 0.5, C.liq, cx, 1.25 * s, 0.05 * s, g, null, null, 14);
      cyl(0.088 * s, H * 0.12, C.clm, cx, 1.25 * s + H * (0.12 + 0.1 * (i % 2)), 0.05 * s, g, null, null, 14);
      [1.13 * s, 1.18 * s + H * 0.78].forEach(function (y) { cyl(0.13 * s, 0.07 * s, M.steel, cx, y, 0.05 * s, g, null, null, 14); });
      tube([cx, 0.98 * s + H * 0.78 + 0.25 * s, 0.05 * s], [cx, 0.95 * s + H, 0.05 * s], 0.018 * s, M.steel, g, 5);
    }
    var vx = w / 2 - 0.4 * s;
    cyl(0.2 * s, 0.1 * s, M.dark, vx, 1.45 * s, 0.5 * s, g, 'z', null, 24); cyl(0.07 * s, 0.14 * s, M.steel, vx, 1.45 * s, 0.56 * s, g, 'z', null, 12);
    for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2; cyl(0.02 * s, 0.08 * s, M.steel, vx + Math.cos(a) * 0.15 * s, 1.45 * s + Math.sin(a) * 0.15 * s, 0.58 * s, g, 'z', null, 6); }
    box(0.5 * s, 0.9 * s, 0.5 * s, C.white, vx, 0.95 * s, 0.15 * s, g); box(0.3 * s, 0.22 * s, 0.02, M.screen, vx, 1.65 * s, 0.41 * s, g);
    var cr = new T.Group(); cyl(0.28 * s, 0.05 * s, M.frame, 0, 0, 0, cr, null, null, 24);
    for (var q = 0; q < 10; q++) { var b2 = q / 10 * Math.PI * 2; cyl(0.03 * s, 0.14 * s, C.glass, Math.cos(b2) * 0.22 * s, 0.05 * s, Math.sin(b2) * 0.22 * s, cr, null, null, 8); }
    cr.position.set(w / 2 + 0.38 * s, 0.55 * s, 0.2 * s); box(0.7 * s, 0.55 * s, 0.7 * s, C.white, w / 2 + 0.38 * s, 0, 0.2 * s, g); g.add(cr);
    g.userData.in = p3(-w / 2 + 0.2 * s, 0.95 * s + H + 0.05, 0.05 * s); g.userData.out = p3(w / 2 - 0.2 * s, 0.95 * s, -0.3 * s);
    return g;
  }

  function groupRack(n, s) {
    s = s || 1; var g = new T.Group(), pitch = 0.62 * s, len = n * pitch, ch = 1.5 * s, top = 0.4 * s + ch;
    box(len + 0.4 * s, 0.04, 1.3 * s, M.steel, 0, 0.02, 0, g);
    [-0.35, 0.35].forEach(function (z) { box(len + 0.2 * s, 0.08, 0.08, M.frame, 0, top - 0.05, z * s, g); box(len + 0.2 * s, 0.08, 0.08, M.frame, 0, 0.35 * s, z * s, g);
      [-1, 1].forEach(function (e) { box(0.08, top + 0.4 * s, 0.08, M.frame, e * (len / 2 + 0.06 * s), 0, z * s, g); }); });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + pitch * (i + 0.5);
      cyl(0.17 * s, ch, M.tank, x, 0.4 * s, 0, g, null, null, 18); box(0.05 * s, ch * 0.8, 0.02, C.glass, x, 0.5 * s, 0.17 * s, g);
      box(0.045 * s, ch * 0.42, 0.012, C.liqH, x, 0.52 * s, 0.172 * s, g); box(0.045 * s, ch * 0.3, 0.012, C.liqL, x, 0.52 * s + ch * 0.42, 0.172 * s, g);
      box(0.42 * s, 0.38 * s, 0.42 * s, M.paint, x, top, 0, g); cyl(0.07 * s, 0.22 * s, M.motor, x, top + 0.38 * s, 0, g, null, null, 12);
      if (i < n - 1) { tube([x + 0.21 * s, top + 0.3 * s, 0.12 * s], [x + pitch - 0.21 * s, top + 0.2 * s, 0.12 * s], 0.022 * s, M.steel, g, 5); tube([x + 0.17 * s, 0.6 * s, -0.08 * s], [x + pitch - 0.17 * s, 0.6 * s, -0.08 * s], 0.022 * s, M.steel, g, 5); }
    }
    cyl(0.055 * s, len * 0.5, C.A, len * 0.25, 0.25 * s, 0.45 * s, g, 'x', null, 10); cyl(0.055 * s, len * 0.5, C.B, -len * 0.25, top + 0.55 * s, -0.45 * s, g, 'x', null, 10);
    tube([len / 2 - pitch / 2, 0.4 * s, 0.1 * s], [len / 2 - pitch / 2, 0.25 * s, 0.45 * s], 0.03 * s, C.A, g, 6); tube([-len / 2 + pitch / 2, top + 0.38 * s, -0.1 * s], [-len / 2 + pitch / 2, top + 0.55 * s, -0.45 * s], 0.03 * s, C.B, g, 6);
    g.userData.len = len; g.userData.in = p3(0, top + 0.6 * s, 0); g.userData.outA = p3(len / 2, 0.25 * s, 0.45 * s); g.userData.outB = p3(-len / 2, top + 0.55 * s, -0.45 * s);
    return g;
  }

  function receiver(r, h, band, code, s) {
    s = s || 1; var g = new T.Group(), leg = 0.45 * s;
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.06 * s, leg, 0.06 * s, M.frame, a * r * 0.6, 0, b * r * 0.6, g); }); });
    cyl(r, h, M.tank, 0, leg, 0, g, null, null, 22); P.dome(r, M.tank, leg + h, false, g); P.dome(r, M.tank, leg, true, g);
    cyl(r * 1.01, h * 0.16, band, 0, leg + h * 0.62, 0, g, null, null, 22); cyl(0.04 * s, 0.18 * s, M.steel, 0, leg + h + r * 0.3, 0, g, null, null, 8);
    if (code) putPlate(g, code, null, 0.32 * s, 0, leg + h * 0.36, r + 0.01, band.color.getStyle());
    g.userData.in = p3(0, leg + h + r * 0.3 + 0.18 * s, 0); return g;
  }

  function dock(g, s) {
    box(1.7 * s, 0.1, 1.5 * s, C.dock, 0, 0, 0, g);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.2 * s, 0.012, 0.06 * s, M.yellow, a * 0.7 * s, 0.1, b * 0.68 * s, g); }); });
    box(1.3 * s, 0.12 * s, 0.12 * s, M.frame, 0, 0.95 * s, -0.62 * s, g); [-0.7, -0.62].forEach(function (z) { box(0.08 * s, 0.95 * s, 0.08 * s, M.frame, z === -0.7 ? -0.6 * s : 0.6 * s, 0.1, -0.62 * s, g); });
    [[C.feed, -0.35], [C.ret, 0], [C.byp, 0.35]].forEach(function (c) { cyl(0.05 * s, 0.14 * s, c[0], c[1] * s, 1.01 * s, -0.54 * s, g, 'z', null, 10); });
  }
  function ed(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.07 * s, 1.35 * s, 0.07 * s, M.frame, a * 0.62 * s, 0.1, b * 0.5 * s, g); }); });
    box(1.32 * s, 0.07 * s, 1.07 * s, M.frame, 0, 1.45 * s, 0, g);
    var n = 14, x0 = -0.42 * s, dx = 0.84 * s / n;
    box(0.08 * s, 0.85 * s, 0.75 * s, M.frame, x0 - 0.05 * s, 0.35 * s, 0, g); box(0.08 * s, 0.85 * s, 0.75 * s, M.frame, -x0 + 0.05 * s, 0.35 * s, 0, g);
    for (var i = 0; i < n; i++) box(dx * 0.82, 0.75 * s, 0.68 * s, i % 2 ? C.plateD : C.plateL, x0 + dx * (i + 0.5), 0.4 * s, 0, g);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { cyl(0.022 * s, 1.02 * s, M.steel, 0, 0.42 * s + (b > 0 ? 0.72 : 0.05) * s, a * 0.33 * s, g, 'x', null, 8); }); });
    box(0.36 * s, 1.1 * s, 0.32 * s, M.panelDark, 0.62 * s, 0.1, 0.52 * s, g); box(0.2 * s, 0.14 * s, 0.01, M.screen, 0.62 * s, 0.95 * s, 0.685 * s, g);
    tube([0.45 * s, 0.9 * s, 0.4 * s], [0.3 * s, 0.95 * s, 0.2 * s], 0.025 * s, C.copper, g, 5);
    [[-0.35, -0.47], [0, 0.47]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, 0.9 * s, -0.3 * s], 0.03 * s, M.belt, g, 6); cyl(0.04 * s, 0.06 * s, M.steel, h[1] * s, 0.86 * s, -0.3 * s, g, null, null, 8); });
    return g;
  }
  function rdx(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    box(0.95 * s, 0.4 * s, 0.95 * s, M.frame, -0.25 * s, 0.1, 0.05 * s, g);
    cyl(0.36 * s, 0.85 * s, C.glass, -0.25 * s, 0.5 * s, 0.05 * s, g, null, null, 28); cyl(0.34 * s, 0.55 * s, C.liq, -0.25 * s, 0.52 * s, 0.05 * s, g, null, null, 24);
    cyl(0.38 * s, 0.05 * s, M.steel, -0.25 * s, 1.35 * s, 0.05 * s, g, null, null, 28); cyl(0.38 * s, 0.04 * s, M.steel, -0.25 * s, 0.48 * s, 0.05 * s, g, null, null, 28);
    cyl(0.09 * s, 0.3 * s, M.motor, -0.25 * s, 1.4 * s, 0.05 * s, g, null, null, 14); cyl(0.025 * s, 0.8 * s, M.steel, -0.25 * s, 0.62 * s, 0.05 * s, g, null, null, 8); cyl(0.06 * s, 0.05 * s, M.steel, -0.25 * s, 1.38 * s, 0.05 * s, g, null, null, 10);
    box(0.34 * s, 0.03 * s, 0.07 * s, M.steel, -0.25 * s, 0.66 * s, 0.05 * s, g);
    box(0.45 * s, 0.8 * s, 0.6 * s, M.panelDark, 0.45 * s, 0.1, 0.1 * s, g);
    for (var i = 0; i < 6; i++) box(0.012, 0.62 * s, 0.5 * s, C.copper, 0.3 * s + i * 0.06 * s, 0.2 * s, 0.1 * s, g);
    box(0.47 * s, 0.05, 0.62 * s, M.steel, 0.45 * s, 0.9 * s, 0.1 * s, g);
    tube([0.1 * s, 0.9 * s, 0.05 * s], [0.22 * s, 0.8 * s, 0.1 * s], 0.025 * s, M.belt, g, 5);
    [[-0.35, -0.25, 1.4], [0, 0.45, 0.95]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, h[2] * s, -0.2 * s], 0.03 * s, M.belt, g, 6); cyl(0.04 * s, 0.06 * s, M.steel, h[1] * s, h[2] * s - 0.03 * s, -0.2 * s, g, null, null, 8); });
    return g;
  }

  function edP(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    box(1.5 * s, 1.5 * s, 1.15 * s, M.paint, -0.05 * s, 0.1, 0.05 * s, g);
    for (var i = 0; i < 6; i++) box(1.2 * s, 0.03 * s, 0.01, M.dark, -0.05 * s, 0.4 * s + i * 0.16 * s, 0.63 * s, g);
    box(0.03 * s, 0.3 * s, 0.04 * s, M.steel, 0.6 * s, 0.9 * s, 0.64 * s, g); box(0.3 * s, 0.18 * s, 0.01, M.screen, -0.45 * s, 1.35 * s, 0.63 * s, g);
    box(0.5 * s, 1.75 * s, 0.5 * s, M.panelDark, 0.95 * s, 0.1, -0.2 * s, g);
    [[-0.35, -0.6], [0, 0.4]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, 1.6 * s, -0.4 * s], 0.035 * s, M.belt, g, 6); });
    return g;
  }
  function rdxP(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    cyl(0.5 * s, 1.1 * s, M.tank, -0.25 * s, 0.35 * s, 0.05 * s, g, null, null, 28); P.dome(0.5 * s, M.tank, 1.45 * s, false, g); g.children[g.children.length - 1].position.x = -0.25 * s; g.children[g.children.length - 1].position.z = 0.05 * s;
    cyl(0.52 * s, 0.18 * s, M.steel, -0.25 * s, 0.75 * s, 0.05 * s, g, null, null, 28);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.06 * s, 0.35 * s, 0.06 * s, M.frame, -0.25 * s + a * 0.36 * s, 0.1, 0.05 * s + b * 0.36 * s, g); }); });
    box(0.3 * s, 0.25 * s, 0.3 * s, M.motor, -0.25 * s, 1.85 * s, 0.05 * s, g); cyl(0.1 * s, 0.3 * s, M.motor, -0.25 * s, 2.1 * s, 0.05 * s, g, null, null, 14);
    box(0.55 * s, 1.5 * s, 0.7 * s, M.panelDark, 0.55 * s, 0.1, 0.05 * s, g);
    [[-0.35, -0.25, 1.95], [0, 0.55, 1.6]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, h[2] * s, -0.25 * s], 0.035 * s, M.belt, g, 6); });
    return g;
  }
  function openSlot(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    [-0.35, 0, 0.35].forEach(function (x) { cyl(0.06 * s, 0.05 * s, M.yellow, x * s, 1.01 * s, -0.46 * s, g, 'z', null, 10); });
    return g;
  }

  var routes = [], routeName = 'parallel', streams = [], streamName = 'A';
  var spinners = [];
  var lit = true;
  function shown(r) { return r.name === 'stream-' + streamName && lit; }
  function addStream(r) { r.userData.pivot = true; streams.push(r); r.visible = shown(r); return r; }
  function setStream(n) { streamName = n; streams.forEach(function (r) { r.visible = shown(r); }); }
  function setLit(on) { lit = !!on; streams.forEach(function (r) { r.visible = shown(r); }); if (window.RouteGhost) RouteGhost.apply(routes, lit); }
  function bay(kinds, s, code, o) {
    o = o || {}; s = s || 1; var g = new T.Group(), n = kinds.length, pitch = 2.15 * s, len = n * pitch, x0 = -len / 2 + pitch / 2, zb = -1.0 * s;
    var yF = 2.35 * s, yR = 2.05 * s, yB = 1.75 * s, zF = zb - 0.15 * s, zR = zb - 0.32 * s, zB = zb - 0.49 * s, hr = 0.065 * s;
    box(len + 2.6 * s, 0.05, 3.3 * s, M.panelDark, 0, 0, -0.1 * s, g);
    for (var i = 0; i <= n; i++) { var px = -len / 2 + i * pitch; box(0.14 * s, 2.95 * s, 0.14 * s, M.frame, px, 0.05, zb - 0.6 * s, g); }
    box(len + 0.14 * s, 0.16 * s, 0.14 * s, M.frame, 0, 2.95 * s, zb - 0.6 * s, g); box(len + 0.14 * s, 0.1 * s, 1.0 * s, M.frame, 0, 3.0 * s, zb - 0.15 * s, g);
    cyl(hr, len + 1.8 * s, C.feed, 0.1 * s, yF, zF, g, 'x', null, 12); cyl(hr, len + 1.8 * s, C.ret, 0.1 * s, yR, zR, g, 'x', null, 12); cyl(hr, len + 1.4 * s, C.byp, 0, yB, zB, g, 'x', null, 12);
    var slots = [];
    kinds.forEach(function (k, i) {
      var x = x0 + i * pitch, m = k === 'ed' ? (o.prod ? edP(s) : ed(s)) : k === 'rdx' ? (o.prod ? rdxP(s) : rdx(s)) : openSlot(s);
      m.position.set(x, 0.05, 0.1 * s); m.name = 'slot-' + (i + 1); g.add(m); slots.push(x);
      [[-0.35, yF, zF, C.feed], [0, yR, zR, C.ret], [0.35, yB, zB, C.byp]].forEach(function (h) {
        var tx = x + h[0] * s, tz = 0.1 * s - 0.6 * s;
        P.pipe([[tx, h[1], h[2]], [tx, h[1] - 0.25 * s, h[2]], [tx, 1.06 * s + 0.05, h[2]], [tx, 1.06 * s + 0.05, tz]], 0.03 * s, g, { mat: h[3], flange: false, valves: [1] });
      });
      putPlate(g, k === 'ed' ? 'ED' : k === 'rdx' ? 'RDX' : '+', k === 'ed' ? 'ED module' : k === 'rdx' ? 'RDX module' : 'Open slot', 1.5 * s, x, 2.62 * s, zb - 0.52 * s);
    });

    for (var hp = 0; hp <= n; hp++) { var hx = -len / 2 + hp * pitch; box(0.05 * s, 0.6 * s, 0.05 * s, M.frame, hx, yB, zb - 0.32 * s, g); box(0.05 * s, 0.05 * s, 0.55 * s, M.frame, hx, 2.95 * s, zb - 0.32 * s, g);
      [[yF, zF], [yR, zR], [yB, zB]].forEach(function (c) { box(0.09 * s, 0.03 * s, 0.16 * s, M.steel, hx, c[0] - hr - 0.03 * s, c[1], g); box(0.03 * s, 2.95 * s - c[0] + hr, 0.03 * s, M.frame, hx, c[0] - hr, c[1], g); }); }
    if (o.prod) {
      for (var fp = 0; fp <= n; fp += 2) box(0.14 * s, 3.6 * s, 0.14 * s, M.frame, -len / 2 + Math.min(fp, n) * pitch, 0.05, 1.35 * s, g);
      box(len + 0.3 * s, 0.22 * s, 0.12 * s, M.yellow, 0, 3.5 * s, 0.35 * s, g); [0, 1].forEach(function (k) { box(0.14 * s, 0.1 * s, 1.2 * s, M.frame, -len / 2 + k * len, 3.62 * s, 0.75 * s, g); });
      for (var mp = 2; mp < n; mp += 2) box(0.12 * s, 0.1 * s, 1.2 * s, M.frame, -len / 2 + mp * pitch, 3.62 * s, 0.75 * s, g);
      var tr = x0 + pitch; box(0.4 * s, 0.25 * s, 0.3 * s, M.motor, tr, 3.25 * s, 0.35 * s, g); tube([tr, 3.25 * s, 0.35 * s], [tr, 2.4 * s, 0.35 * s], 0.012 * s, M.dark, g, 4); box(0.18 * s, 0.12 * s, 0.1 * s, M.yellow, tr, 2.3 * s, 0.35 * s, g);
      putPlate(g, 'M', 'Maintenance hoist · module exchange', 1.6 * s, x0 + pitch * 2, 3.86 * s, 0.42 * s);
    }

    var ix = -len / 2 - 0.9 * s; box(0.5 * s, 0.5 * s, 0.4 * s, M.paint, ix, yF - 0.25 * s, zF, g);
    tube([ix - 0.25 * s, yF, zF - 0.1 * s], [ix - 0.9 * s, yF, zF - 0.1 * s], hr, C.A, g, 10); tube([ix - 0.25 * s, yF - 0.15 * s, zF + 0.1 * s], [ix - 0.9 * s, yF - 0.15 * s, zF + 0.1 * s], hr, C.B, g, 10);
    putPlate(g, 'IN', 'Inlet selector · A or B', 1.2 * s, ix - 0.1 * s, yF + 0.5 * s, zF + 0.21 * s);

    var ox = len / 2 + 0.9 * s; box(0.5 * s, 0.5 * s, 0.4 * s, M.paint, ox, yR - 0.25 * s, zR, g);
    tube([ox + 0.25 * s, yR, zR - 0.1 * s], [ox + 0.9 * s, yR, zR - 0.1 * s], hr, C.A, g, 10); tube([ox + 0.25 * s, yR - 0.15 * s, zR + 0.1 * s], [ox + 0.9 * s, yR - 0.15 * s, zR + 0.1 * s], hr, C.B, g, 10);
    putPlate(g, 'OUT', 'Outlet diverter · A or B', 1.2 * s, ox + 0.1 * s, yF + 0.5 * s, zF + 0.21 * s);
    [ix, ox].forEach(function (x) { box(0.1 * s, yF - 0.5 * s, 0.1 * s, M.frame, x, 0, x < 0 ? zF : zR, g); });

    var act = []; kinds.forEach(function (k, i) { if (k !== 'open') act.push(i); });

    var zj = 0.98 * s; box(len - pitch * 0.4, 0.16 * s, 0.32 * s, M.panelDark, 0, 0.02, zj, g); box(len - pitch * 0.4, 0.02, 0.36 * s, M.grate, 0, 0.18 * s, zj, g);
    act.forEach(function (i) { [-0.45, 0.45].forEach(function (d) { cyl(0.04 * s, zj - 0.8 * s, M.steel, slots[i] + d * s, 0.55 * s, (0.8 * s + zj) / 2, g, 'z', null, 8); cyl(0.07 * s, 0.03 * s, M.steel, slots[i] + d * s, 0.55 * s, 0.8 * s, g, 'z', null, 10);
      tube([slots[i] + d * s, 0.55 * s, zj], [slots[i] + d * s, 0.18 * s, zj], 0.03 * s, M.belt, g, 6); }); });
    function grp(name, label) { var r = new T.Group(); r.name = 'route-' + name; r.userData.pivot = true; r.visible = name === routeName; g.add(r); routes.push(r);
      putPlate(r, label[0], label + ' route · illustrative', 2.0 * s, 0, 3.55 * s, zb - 0.1 * s); return r; }
    var rr = hr * 2.3;
    function drop(r, i, which) { var x = slots[i] + (which === 'F' ? -0.35 : 0) * s, y = which === 'F' ? yF : yR, z = which === 'F' ? zF : zR; tube([x, y, z], [x, 1.1 * s, z], rr * 0.55, C.route, r, 8); tube([x, 1.1 * s, z], [x, 1.1 * s, -0.5 * s], rr * 0.55, C.route, r, 8); }
    function hdr(r, a, b, which) { var y = which === 'F' ? yF : yR, z = which === 'F' ? zF : zR; tube([a, y, z], [b, y, z], rr, C.route, r, 10); }
    function jump(r, i, j) {
      var a = slots[i] + 0.45 * s, b = slots[j] - 0.45 * s, y = 0.22 * s, z = zj;
      [[a, 0.55 * s, z], [a, y, z], [b, y, z], [b, 0.55 * s, z]].reduce(function (p, q) { tube(p, q, rr * 0.55, C.route, r, 8); ball(rr * 0.6, C.route, q[0], q[1], q[2], r); return q; });
    }
    var par = grp('parallel', 'Parallel'), ser = grp('serial', 'Serial'), mix = grp('mixed', 'Mixed');
    hdr(par, ix, slots[act[act.length - 1]], 'F'); hdr(par, slots[act[0]], ox, 'R'); act.forEach(function (i) { drop(par, i, 'F'); drop(par, i, 'R'); });
    hdr(ser, ix, slots[act[0]] - 0.35 * s, 'F'); drop(ser, act[0], 'F'); for (var q = 0; q < act.length - 1; q++) jump(ser, act[q], act[q + 1]); drop(ser, act[act.length - 1], 'R'); hdr(ser, slots[act[act.length - 1]], ox, 'R');
    var half = Math.max(1, Math.floor(act.length / 2));
    hdr(mix, ix, slots[act[half - 1]] - 0.35 * s, 'F'); for (var m2 = 0; m2 < half; m2++) { drop(mix, act[m2], 'F'); jump(mix, act[m2], act[half]); }
    for (var m3 = half; m3 < act.length - 1; m3++) jump(mix, act[m3], act[m3 + 1]); drop(mix, act[act.length - 1], 'R'); hdr(mix, slots[act[act.length - 1]], ox, 'R');
    [['A', -0.1, yF, ix - 0.25 * s, ix - 0.9 * s, zF], ['B', 0.1, yF - 0.15 * s, ix - 0.25 * s, ix - 0.9 * s, zF], ['A', -0.1, yR, ox + 0.25 * s, ox + 0.9 * s, zR], ['B', 0.1, yR - 0.15 * s, ox + 0.25 * s, ox + 0.9 * s, zR]].forEach(function (q) {
      var sg = g.getObjectByName('stream-' + q[0]) || addStream(Object.assign(new T.Group(), { name: 'stream-' + q[0] })); if (!sg.parent) g.add(sg);
      tube([q[3], q[2], q[5] + q[1] * s], [q[4], q[2], q[5] + q[1] * s], hr * 1.45, C.route, sg, 10); });
    [par, ser, mix, g.getObjectByName('stream-A'), g.getObjectByName('stream-B')].forEach(function (r) { window.DarklabModels.Set3.merge(r); });
    g.userData.inA = p3(ix - 0.9 * s, yF, zF - 0.1 * s); g.userData.inB = p3(ix - 0.9 * s, yF - 0.15 * s, zF + 0.1 * s);
    g.userData.slots = slots; g.userData.slotZ = 0.1 * s; g.userData.outA = p3(ox + 0.9 * s, yR, zR - 0.1 * s); g.userData.outB = p3(ox + 0.9 * s, yR - 0.15 * s, zR + 0.1 * s); g.userData.len = len;
    return g;
  }
  function setRoute(n) { routeName = n; routes.forEach(function (r) { r.visible = r.name === 'route-' + n; }); }

  function samplePoint(code, s) {
    s = s || 1; var g = new T.Group();
    box(0.09 * s, 0.07 * s, 0.07 * s, M.dark, 0, 0, 0, g); cyl(0.012 * s, 0.22 * s, M.steel, 0, -0.22 * s, 0, g, null, null, 6);
    box(0.12 * s, 0.03 * s, 0.12 * s, M.frame, 0, -0.32 * s, 0, g); cyl(0.04 * s, 0.13 * s, C.glass, 0, -0.29 * s, 0, g, null, null, 10); cyl(0.034 * s, 0.07 * s, C.liq, 0, -0.29 * s, 0, g, null, null, 10); cyl(0.042 * s, 0.025 * s, M.yellow, 0, -0.16 * s, 0, g, null, null, 10);
    if (code) putPlate(g, code, null, 0.16 * s, 0, 0.12 * s, 0.05 * s, '#C9961E');
    return g;
  }

  function dripTray(w, d) { var g = new T.Group(); box(w, 0.03, d, M.steel, 0, 0, 0, g); [-1, 1].forEach(function (k) { box(w, 0.1, 0.05, M.yellow, 0, 0, k * d / 2, g); box(0.05, 0.1, d, M.yellow, k * w / 2, 0, 0, g); }); return g; }
  return { C: C, plate: plate, putPlate: putPlate, mill: mill, sxBank: sxBank, clm: clm, groupRack: groupRack, receiver: receiver, ed: ed, rdx: rdx, openSlot: openSlot,
    bay: bay, edP: edP, rdxP: rdxP, setRoute: setRoute, route: function () { return routeName; }, samplePoint: samplePoint, dripTray: dripTray,
    addStream: addStream, setStream: setStream, setLit: setLit, lit: function () { return lit; }, stream: function () { return streamName; },
    spinners: spinners, spin: function (scene) { spinners.forEach(function (o) { if (o.userData.spin === scene) o.rotation.y += 0.35; }); return spinners.length; } };
})();


;
(function () {
  'use strict';
  var T = THREE, P = window.PlantKit, M = P.M, L7 = window.PlantLAE, C = L7.C, V = T.Vector3, box = P.box, cyl = P.cyl, tube = P.tube, dome = P.dome;
  function p3(x, y, z) { return new V(x, y, z); }
  var MIX = new T.MeshStandardMaterial({ color: new T.Color(0xD6C493).convertSRGBToLinear(), roughness: 0.7, transparent: true, opacity: 0.9 });
  function om(hex) { return new T.MeshStandardMaterial({ color: new T.Color(hex).convertSRGBToLinear(), roughness: 0.25 }); }
  var SL = om(0xD8D2C4), SH = om(0xA7B0B8), SM = om(0xC9B27A), SC = om(0xB5D6D0);
  function tm(hex) { return new T.MeshStandardMaterial({ color: new T.Color(hex).convertSRGBToLinear(), roughness: 0.2, transparent: true, opacity: 0.85 }); }
  var NU = tm(0xD8D2C4), NL = tm(0xA7B0B8);
  var TUB = new T.MeshStandardMaterial({ color: new T.Color(0x8A6F52).convertSRGBToLinear(), roughness: 0.7 });

  function nozzle(g, x, y, z, dir, r, len) {
    len = len || 0.2; var s = dir.charAt(0) === '-' ? -1 : 1, a = dir.replace('-', '');
    if (a === 'y') { cyl(r, len, M.steel, x, y, z, g, null, null, 10); cyl(r * 1.7, 0.03, M.steel, x, y + len, z, g, null, null, 12); return p3(x, y + len + 0.03, z); }
    var cx = x + (a === 'x' ? s * len / 2 : 0), cz = z + (a === 'z' ? s * len / 2 : 0), tx = x + (a === 'x' ? s * len : 0), tz = z + (a === 'z' ? s * len : 0);
    cyl(r, len, M.steel, cx, y, cz, g, a, null, 10); cyl(r * 1.7, 0.03, M.steel, tx, y, tz, g, a, null, 12);
    return p3(tx, y, tz);
  }

  function sight(g, x, y, z, w, h, kind, band) {
    box(w + 0.07, h + 0.07, 0.025, M.frame, x, y - 0.035, z + 0.012, g); box(w, h, 0.012, M.dark, x, y, z + 0.028, g);
    var zl = z + 0.036, t = 0.012;
    if (kind === 'mix') box(w, h * 0.74, t, SM, x, y, zl, g);
    else if (kind === 'band') { box(w, h * 0.9, t, SC, x, y, zl, g); box(w, h * 0.16, t + 0.004, band || C.clm, x, y + h * 0.42, zl, g); }
    else { var fh = kind === 'full' ? 0.5 : 0.42, fl = kind === 'full' ? 0.5 : 0.32;
      box(w, h * fh, t, SH, x, y, zl, g); box(w, h * fl, t, SL, x, y + h * fh, zl, g); box(w, 0.016, t + 0.004, M.dark, x, y + h * fh - 0.008, zl, g); }
  }

  function mixerSettler(n, o) {
    o = o || {}; var g = new T.Group(), p = o.pitch || 1.25, sw = o.sw || p - 0.2, sh = o.sh || 0.75, sd = o.sd || 1.45, ra = o.raise || 0.8, mr = o.mr || 0.33, mh = o.mh || 1.0;
    var glass = o.view === 'glass', len = n * p, zm = -(mr + 0.18), k = sw, fr = 0.05 * Math.max(1, k * 0.7), pr = 0.035 * Math.max(1, k * 0.75);
    [sd * 0.15, sd * 0.85, zm].forEach(function (z) { box(len + 0.1, 0.12, 0.1 * Math.max(1, k * 0.6), M.frame, 0, ra - 0.12, z, g);
      for (var q = 0; q <= n; q += 2) { var lx = -len / 2 + 0.08 + (len - 0.16) * Math.min(q, n) / n; box(0.09 * Math.max(1, k * 0.6), ra - 0.12, 0.09 * Math.max(1, k * 0.6), M.frame, lx, 0, z, g); } });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + p * (i + 0.5), yt = ra + sh;
      if (glass) {
        box(sw, 0.04, sd, M.steel, x, ra, sd / 2, g); box(sw - 0.03, sh, sd - 0.03, C.glass, x, ra + 0.04, sd / 2, g);
        box(sw - 0.09, sh * 0.42, sd - 0.09, NL, x, ra + 0.045, sd / 2, g); box(sw - 0.09, sh * 0.3, sd - 0.09, NU, x, ra + 0.045 + sh * 0.42, sd / 2, g);
        box(sw - 0.085, 0.012, sd - 0.085, M.dark, x, ra + 0.04 + sh * 0.42, sd / 2, g);
        [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(fr, sh + 0.04, fr, M.frame, x + a * (sw / 2 - fr / 2), ra, sd / 2 + b * (sd / 2 - fr / 2), g); }); });
        box(sw + 0.03, 0.05, sd + 0.03, M.steel, x, yt + 0.04, sd / 2, g); yt += 0.09;
      } else {
        box(sw, sh, sd, M.tank, x, ra, sd / 2, g); box(sw + 0.04, 0.07, sd + 0.04, M.steel, x, ra + sh * 0.48, sd / 2, g); box(sw + 0.06, 0.07, sd + 0.06, M.steel, x, yt, sd / 2, g); yt += 0.07;
        cyl(0.3, 0.1, M.steel, x - sw * 0.2, yt, sd * 0.6, g, null, null, 18); cyl(0.33, 0.035, M.dark, x - sw * 0.2, yt + 0.1, sd * 0.6, g, null, null, 18);
        sight(g, x, ra + sh * 0.22, sd, sw * 0.5, sh * 0.6, 'phases');
      }
      nozzle(g, x + sw * 0.3, yt, sd * 0.3, 'y', pr * 0.8, 0.14);

      if (glass) { cyl(mr, mh, C.glass, x, ra + 0.04, zm, g, null, null, 22); cyl(mr - 0.03, mh * 0.72, MIX, x, ra + 0.045, zm, g, null, null, 20);
        cyl(mr + 0.03, 0.04, M.steel, x, ra, zm, g, null, null, 22); cyl(mr + 0.03, 0.05, M.steel, x, ra + 0.04 + mh, zm, g, null, null, 22);
        var imp = new T.Group(); imp.position.set(x, 0, zm); imp.userData.pivot = true; imp.userData.spin = 'pilot'; g.add(imp); L7.spinners.push(imp);
        cyl(0.018, mh * 0.7, M.steel, 0, ra + mh * 0.35, 0, imp, null, null, 6); box(mr * 0.9, 0.03, 0.06, M.steel, 0, ra + mh * 0.35, 0, imp); box(0.06, 0.03, mr * 0.9, M.steel, 0, ra + mh * 0.35, 0, imp); }
      else { cyl(mr, mh, M.tank, x, ra, zm, g, null, null, 22); dome(mr, M.tank, ra + mh, false, g, x, zm); cyl(mr * 1.01, 0.06, M.steel, x, ra + mh * 0.5, zm, g, null, null, 22);
        sight(g, x, ra + mh * 0.3, zm + mr - 0.02, mr * 0.34, mh * 0.42, 'mix'); }
      var dy = ra + mh + (glass ? 0.09 : mr * 0.33); cyl(mr * 0.3, 0.12, M.frame, x, dy, zm, g, null, null, 10); cyl(mr * 0.34, mr * 0.9, M.motor, x, dy + 0.12, zm, g, null, null, 14); cyl(mr * 0.36, 0.04, M.dark, x, dy + 0.12 + mr * 0.9, zm, g, null, null, 14);
      tube([x, ra + sh * 0.55, zm + mr - 0.02], [x, ra + sh * 0.55, 0.02], pr * 1.2, M.steel, g, 8);
      if (i < n - 1) {
        tube([x + sw * 0.36, ra + sh * 0.56, 0.02], [x + p - mr * 0.72, ra + sh * 0.56, zm + mr * 0.68], pr, M.belt, g, 6);
        tube([x + p - sw * 0.36, ra + sh * 0.44, 0.02], [x + mr * 0.72, ra + sh * 0.44, zm + mr * 0.68], pr, M.belt, g, 6);
      }
      if (o.taps) { var tp = L7.samplePoint(null, o.taps); tp.position.set(x + sw * (glass ? 0.3 : 0.38), ra + Math.max(0.42 * o.taps, sh * 0.2), sd + 0.05); g.add(tp); }
    }
    var x0 = -len / 2 + p / 2, xn = len / 2 - p / 2;
    g.userData.in = nozzle(g, x0 - mr + 0.02, ra + mh * 0.7, zm, '-x', pr * 1.3, 0.22);

    var eb = Math.max(0.12, sw * 0.12), yo = ra + sh * 0.5;
    [[x0 - sw / 2 - eb / 2, -1], [xn + sw / 2 + eb / 2, 1]].forEach(function (q) { box(eb, sh * 0.7, sd * 0.34, M.steel, q[0], ra + sh * 0.15, sd * 0.5, g); });
    g.userData.heavy = nozzle(g, x0 - sw / 2 - eb, yo, sd * 0.5, '-x', pr * 1.3, 0.22);
    g.userData.light = nozzle(g, xn + sw / 2 + eb, yo, sd * 0.5, 'x', pr * 1.3, 0.22);
    if (o.walk) {
      var ww = o.ww || 0.6, zw = zm - mr - 0.1 - ww / 2, wk = P.platform(len + 0.4, ww, o.walk, { rails: o.stairs ? 'ne' : 'n' }); wk.position.set(0, 0, zw); g.add(wk);
      if (o.stairs) { var sf = P.stairs(o.walk, ww - 0.1); sf.position.set(-len / 2 - 0.2 - sf.userData.run, 0, zw); g.add(sf); }
      else [1, 2].forEach(function (q) { box(0.3, 0.04, ww, M.grate, -len / 2 - 0.2 - 0.3 * (q - 0.5), o.walk * (3 - q) / 3 - 0.04, zw, g); box(0.04, o.walk * (3 - q) / 3, ww, M.frame, -len / 2 - 0.2 - 0.3 * (q - 0.5), 0, zw, g); });
      g.userData.walkZ = zw;
    }
    g.userData.len = len; g.userData.top = ra + mh + mr * 1.6; return g;
  }

  function columnSkid(n, o) {
    o = o || {}; var g = new T.Group(), r = o.r || 0.42, h = o.h || 4.0, ba = o.base || 0.9, p = 2 * r + 0.5, W = n * p + 0.4, zc = 0.25, top = ba + h, zf = zc + r + 0.28, zp = zc - r - 0.65, yd = ba + h * 0.7, pr = r * 0.13;
    [-1, 1].forEach(function (a) { [zp - 0.58, 1.0].forEach(function (z) { box(0.14, top + 0.75, 0.14, M.frame, a * (W / 2 - 0.07), 0, z, g); }); box(0.12, 0.14, 1.58 - zp, M.frame, a * (W / 2 - 0.07), top + 0.61, (zp - 0.58 + 1.0) / 2, g); });
    [zp - 0.58, 1.0].forEach(function (z) { box(W, 0.14, 0.12, M.frame, 0, top + 0.61, z, g); }); box(W, 0.12, 0.12, M.frame, 0, yd - 0.3, 1.0, g);
    for (var i = 0; i < n; i++) {
      var x = -W / 2 + 0.2 + p * (i + 0.5);
      cyl(r * 0.92, ba, M.paint, x, 0, zc, g, null, null, 20); cyl(r, h, M.tank, x, ba, zc, g, null, null, 24); dome(r, M.tank, top, false, g, x, zc);
      [0.2, 0.7].forEach(function (q) { cyl(r * 1.012, 0.06, M.steel, x, ba + h * q, zc, g, null, null, 24); });
      box(0.1, 0.1, 1.0 - zc - r + 0.05, M.frame, x, yd - 0.3, (zc + r + 1.0) / 2, g);
      sight(g, x, ba + h * 0.28, zc + r - 0.03, r * 0.36, h * 0.4, 'band');
      var tn = nozzle(g, x, top + r * 0.33, zc, 'y', pr, 0.22); tube([tn.x, tn.y, tn.z], [x, top + 0.48, zc], pr, M.steel, g, 8);
      nozzle(g, x, ba + 0.22, zc + r - 0.02, 'z', pr, 0.3);
    }
    cyl(pr * 1.15, W + 0.3, M.steel, 0, top + 0.48, zc, g, 'x', null, 10); cyl(pr * 1.15, W + 0.3, M.steel, 0, ba + 0.22, zf, g, 'x', null, 10);
    [-0.25, 0.25].forEach(function (q) { P.valve([q * W, ba + 0.22, zf], [1, 0, 0], pr * 1.15, g); });
    [-W / 2, 0, W / 2].forEach(function (x) { box(0.07, ba + 0.14, 0.07, M.frame, x * 0.9, 0, zf, g); });
    box(0.9, 1.7, 0.5, M.panelDark, -W / 2 + 0.65, 0, 1.3, g); box(0.5, 0.32, 0.02, M.screen, -W / 2 + 0.65, 1.15, 1.56, g);
    var pf = P.platform(W, 1.0, yd, { rails: 'nw' }); pf.position.set(0, 0, zp); g.add(pf);
    var ld = P.ladder(yd, true); ld.position.set(W / 2 + 0.07, 0, zp); ld.rotation.y = Math.PI / 2; g.add(ld);
    g.userData.in = p3(-W / 2 - 0.15, top + 0.48, zc); cyl(pr * 2, 0.03, M.steel, -W / 2 - 0.15, top + 0.48, zc, g, 'x', null, 12);
    g.userData.out = p3(W / 2 + 0.15, ba + 0.22, zf); cyl(pr * 2, 0.03, M.steel, W / 2 + 0.15, ba + 0.22, zf, g, 'x', null, 12);
    g.userData.W = W; g.userData.top = top + 0.75; return g;
  }

  function groupBattery(n, o) {
    o = o || {}; var g = new T.Group(), r = o.r || 0.24, h = o.h || 1.6, ba = o.base || 0.55, cr = o.cr || 0.33, ch = o.chh || 0.45, p = o.pitch || 0.85, len = n * p, yc = ba + h, pr = Math.max(0.03, r * 0.11), zr = r + 0.14;
    [-1, 1].forEach(function (s) { box(len + 0.2, 0.1, 0.1, M.frame, 0, ba + h * 0.55, s * zr, g); box(len + 0.2, 0.1, 0.1, M.frame, 0, 0.12, s * zr, g);
      for (var q = 0; q <= n; q += 2) box(0.1, ba + h * 0.55, 0.1, M.frame, -len / 2 - 0.05 + (len + 0.1) * Math.min(q, n) / n, 0, s * zr, g); });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + p * (i + 0.5);
      cyl(r * 0.3, ba * 0.55, M.tank, x, ba * 0.45, 0, g, null, r, 18); cyl(r, h, M.tank, x, ba, 0, g, null, null, 22); cyl(pr, ba * 0.3, M.steel, x, ba * 0.15, 0, g, null, null, 8); cyl(pr * 1.6, 0.03, M.steel, x, ba * 0.15, 0, g, null, null, 10);
      box(2 * r + 0.12, 0.06, 2 * zr, M.frame, x, ba + h * 0.55 + 0.1, 0, g);
      cyl(cr, ch, M.tank, x, yc, 0, g, null, null, 24); cyl(cr * 1.02, 0.05, M.steel, x, yc + ch, 0, g, null, null, 24); cyl(r, 0.1, M.tank, x, yc - 0.1, 0, g, null, cr, 22);
      cyl(cr * 0.2, 0.1, M.frame, x, yc + ch + 0.05, 0, g, null, null, 10); cyl(cr * 0.24, cr * 0.7, M.motor, x, yc + ch + 0.15, 0, g, null, null, 14);
      sight(g, x, ba + h * 0.12, r - 0.03, r * 0.42, h * 0.7, 'full'); sight(g, x, yc + ch * 0.2, cr - 0.03, cr * 0.4, ch * 0.5, 'mix');
      if (i < n - 1) { tube([x + cr * 0.95, yc + ch * 0.6, cr * 0.2], [x + p - cr * 0.95, yc + ch * 0.4, cr * 0.2], pr, M.belt, g, 6); tube([x + r * 0.95, ba + h * 0.1, -r * 0.2], [x + p - r * 0.95, ba + h * 0.1, -r * 0.2], pr, M.belt, g, 6); }
    }
    var xf = -len / 2 + p * (Math.floor(n / 2) + 0.5), x0 = -len / 2 + p / 2, xn = len / 2 - p / 2, zb = -(cr + 0.25), yb = yc - 0.3;
    g.userData.in = nozzle(g, xf, yc + ch + 0.05, cr * 0.6, 'y', pr * 1.2, 0.16);
    g.userData.outA = nozzle(g, xn + r - 0.02, ba + 0.25, 0, 'x', pr * 1.2, 0.3);
    tube([x0, yc + 0.1, -cr + 0.02], [x0, yc + 0.1, zb], pr * 1.2, C.B, g, 8); tube([x0, yc + 0.1, zb], [x0, yb, zb], pr * 1.2, C.B, g, 8); P.ball(pr * 1.4, C.B, x0, yc + 0.1, zb, g); P.ball(pr * 1.4, C.B, x0, yb, zb, g);
    cyl(pr * 1.2, xn - x0 + p / 2 + 0.15, C.B, (x0 + len / 2 + 0.15) / 2, yb, zb, g, 'x', null, 10); cyl(pr * 2.1, 0.03, M.steel, len / 2 + 0.15, yb, zb, g, 'x', null, 12);
    for (var k2 = 0; k2 <= n; k2 += 2) { var hx = -len / 2 + p / 2 + (len - p) * Math.min(k2, n) / n; box(0.05, 0.05, Math.abs(zb) - zr + 0.05, M.frame, hx + 0.2, yb - pr * 1.2 - 0.05, (zb - zr) / 2, g); box(0.05, yb - ba - h * 0.55, 0.05, M.frame, hx + 0.2, ba + h * 0.55, -zr, g); }
    g.userData.outB = p3(len / 2 + 0.15, yb, zb);
    if (o.walk) { var ww = o.ww || 0.6, zw = zb - 0.2 - ww / 2, pf = P.platform(len + 0.2, ww, o.walk, { rails: 'ne' }); pf.position.set(0, 0, zw); g.add(pf);
      var ld = P.ladder(o.walk, o.walk > 3); ld.position.set(-len / 2 - 0.17, 0, zw); ld.rotation.y = -Math.PI / 2; g.add(ld); }
    g.userData.len = len; g.userData.top = yc + ch + cr; return g;
  }

  function tubs(g, x, y, z, nx, nz, d) {
    d = d || 0.2; for (var i = 0; i < nx; i++) for (var j = 0; j < (nz || 1); j++) { var tx = x + (i - (nx - 1) / 2) * d, tz = z + (j - ((nz || 1) - 1) / 2) * d;
      cyl(d * 0.36, d * 0.6, C.white, tx, y, tz, g, null, null, 10); cyl(d * 0.39, d * 0.14, TUB, tx, y + d * 0.6, tz, g, null, null, 10); }
  }

  function solidStation(code) {
    var g = new T.Group(); box(1.1, 0.06, 0.6, M.steel, 0, 0.86, 0, g); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.05, 0.86, 0.05, M.frame, a * 0.5, 0, b * 0.25, g); }); });
    box(1.1, 0.04, 0.6, M.steel, 0, 0.3, 0, g); tubs(g, -0.1, 0.92, 0, 4, 2); tubs(g, 0, 0.34, 0, 4, 2); box(1.14, 0.05, 0.64, TUB, 0, 1.5, 0, g); [-1, 1].forEach(function (a) { box(0.04, 0.6, 0.04, M.frame, a * 0.53, 0.92, -0.27, g); });
    if (code) L7.putPlate(g, code, 'Retained solid samples', 1.1, 0, 1.75, 0.3, '#7A5F45');
    return g;
  }

  function qcLab(w, d, o) {
    o = o || {}; var g = P.room(w, d, 3.2, { desks: 0 }), zs = o.solidZ == null ? -0.6 : o.solidZ, xs = o.solX == null ? -w * 0.25 : o.solX, xp = w * 0.08, zb = -d / 2;
    g.children.slice().forEach(function (c) { if (c.position.y >= 3.19) g.remove(c); });
    box(0.1, 1.0, d * 0.62, M.panel, xp, 0, zb + d * 0.31, g); box(0.04, 1.1, d * 0.62, M.glass, xp, 1.0, zb + d * 0.31, g); box(0.12, 0.06, d * 0.62, M.panelDark, xp, 2.1, zb + d * 0.31, g);

    box(0.9, 0.7, 0.5, M.yellow, xs, 0.95, zb + 0.05, g); box(0.6, 0.45, 0.04, M.glass, xs, 1.07, zb - 0.2, g); box(1.0, 0.95, 0.6, C.white, xs, 0, zb + 0.5, g);
    for (var r = 0; r < 2; r++) for (var c2 = 0; c2 < 5; c2++) { cyl(0.035, 0.13, C.glass, xs - 0.3 + c2 * 0.15, 0.97, zb + 0.6 + r * 0.14, g, null, null, 8); cyl(0.028, 0.075, C.liq, xs - 0.3 + c2 * 0.15, 0.975, zb + 0.6 + r * 0.14, g, null, null, 8); }
    var x0 = -w / 2 + 0.25;
    box(1.2, 0.9, 0.65, C.white, x0 + 0.7, 0, zb + 0.55, g); box(1.0, 1.15, 0.6, M.glass, x0 + 0.7, 0.9, zb + 0.55, g); box(1.24, 0.1, 0.69, M.paint, x0 + 0.7, 2.05, zb + 0.55, g); cyl(0.12, 1.0, M.steel, x0 + 0.7, 2.15, zb + 0.5, g, null, null, 10);
    var bl = Math.max(1.6, d - 3.2);
    box(0.7, 0.9, bl, C.white, x0 + 0.4, 0, 0.5, g); box(0.72, 0.04, bl + 0.02, M.dark, x0 + 0.4, 0.9, 0.5, g);
    [-0.3, 0.3].forEach(function (q) { box(0.45, 0.42, 0.5, M.paint, x0 + 0.4, 0.94, 0.5 + q * bl, g); box(0.02, 0.24, 0.32, M.screen, x0 + 0.64, 1.03, 0.5 + q * bl, g); });
    for (var b = 0; b < 4; b++) { cyl(0.035, 0.13, C.glass, x0 + 0.4, 0.94, 0.5 - 0.22 + b * 0.15, g, null, null, 8); cyl(0.028, 0.075, C.liq, x0 + 0.4, 0.945, 0.5 - 0.22 + b * 0.15, g, null, null, 8); }
    L7.putPlate(g, 'SOL', 'Solution QC · liquid samples', Math.min(2.4, w * 0.28), (x0 + xp) / 2 + 0.3, 2.55, zb + 0.2, '#C9961E');

    var x1 = w / 2 - 0.25;
    box(0.5, 0.75, 0.8, TUB, x1 + 0.1, 0.9, zs, g); box(0.04, 0.5, 0.55, M.glass, x1 + 0.3, 1.0, zs, g); box(0.7, 0.9, 1.3, C.white, x1 - 0.4, 0, zs, g); box(0.72, 0.04, 1.32, M.dark, x1 - 0.4, 0.9, zs, g);
    tubs(g, x1 - 0.4, 0.94, zs, 2, 4);
    box(1.3, 0.9, 0.65, C.white, xp + 1.0, 0, zb + 0.55, g); box(1.2, 0.8, 0.6, M.panelDark, xp + 1.0, 0.9, zb + 0.55, g); box(0.7, 0.4, 0.02, M.glass, xp + 1.0, 1.1, zb + 0.86, g);
    if (w > 9) { box(1.1, 1.5, 0.9, M.paint, xp + 2.9, 0, zb + 0.7, g); box(0.5, 0.3, 0.02, M.screen, xp + 2.9, 1.0, zb + 1.16, g); }
    box(1.0, 1.5, 0.9, M.paint, (xp + x1) / 2 + 0.1, 0, d / 2 - 1.3, g); box(0.5, 0.3, 0.02, M.screen, (xp + x1) / 2 + 0.1, 1.0, d / 2 - 0.84, g);
    box(0.45, 1.6, 1.4, M.frame, x1 - 0.15, 0, d / 2 - 1.2, g); [0.35, 0.8, 1.25].forEach(function (y) { tubs(g, x1 - 0.2, y + 0.3, d / 2 - 1.2, 1, 5, 0.22); });
    L7.putPlate(g, 'SLD', 'Solid QC · retained solids', Math.min(2.4, w * 0.28), (xp + x1) / 2, 2.55, zb + 0.2, '#7A5F45');
    g.userData.solIn = p3(xs, 1.3, zb - 0.25); g.userData.solidIn = p3(w / 2 + 0.1, 1.0, zs);
    return g;
  }

  L7.nozzle = nozzle; L7.sight = sight; L7.mixerSettler = mixerSettler; L7.columnSkid = columnSkid; L7.groupBattery = groupBattery;
  L7.tubs = tubs; L7.solidStation = solidStation; L7.qcLab = qcLab; L7.TUB = TUB;
})();


;
(function () {
  'use strict';

  var T = THREE, P = window.PlantKit, M = P.M, PS = window.PlantScenes, L7 = window.PlantLAE, C = L7.C, place = PS.place;

  PS.pilot = function (origin) {
    var S = PS.scene('pilot', origin, 0.8), root = S.root, L = S.line, U = S.util, st = S.statics, z0 = -1, zf = 8.2, dk = 0.215, yT = 3.15, u;
    var HX0 = -30, HX1 = 15.5, HZ0 = -6.2, HZ1 = 12.4, HH = 5.6, CX = (HX0 + HX1) / 2, CZ = (HZ0 + HZ1) / 2;
    var shell = PS.pilotShell(HX1 - HX0, HZ1 - HZ0, HH, CX, CZ), room = PS.part(shell), pw = PS.part(shell.userData.walls); room.add(pw); root.add(room); window.LAEWalls.add(pw);
    room.traverse(function (o) { o.userData.partition = true; });
    function wp(un, ob, q) { return [un.position.x + ob.position.x + q.x, ob.position.y + q.y, un.position.z + ob.position.z + q.z]; }
    function at(ob, q) { root.updateMatrixWorld(true); var v = root.worldToLocal(ob.localToWorld(q.clone())); return [v.x, v.y, v.z]; }
    var PM = PS.PM;

    function sample(xp, yp, zp, dx, dz) {
      var x = xp + dx, z = zp + dz;
      U([[xp, yp, zp], [x, yp, z], [x, 1.5, z]], 0.018, { valves: [0], flange: false });
      P.box(0.07, 1.0, 0.07, M.frame, x, 0, z, st); P.box(0.5, 0.62, 0.06, M.steel, x, 0.95, z + 0.06, st); P.box(0.52, 0.03, 0.2, M.yellow, x, 0.93, z + 0.12, st);
      var sp = L7.samplePoint('SP', 1.6); sp.position.set(x, 1.38, z + 0.14); st.add(sp);
    }
    function tray(x, z, w, d) { place(st, L7.dripTray(w, d), x, z); }
    function post(x, y, z) { P.box(0.12, y - 0.1, 0.12, M.frame, x, 0, z, st); P.box(0.3, 0.08, 0.3, M.frame, x, y - 0.12, z, st); }
    function wheels(g, w, d) { [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { P.cyl(0.09, 0.06, M.dark, a * (w / 2 - 0.2), 0.09, b * (d / 2 - 0.1), g, 'z', null, 12); }); }); }
    function hose(a, b, sag, r) {
      var A = new T.Vector3(a[0], a[1], a[2]), B = new T.Vector3(b[0], b[1], b[2]), m = A.clone().lerp(B, 0.5); m.y = Math.min(A.y, B.y) - sag;
      var g = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([A, A.clone().lerp(m, 0.55), m, B.clone().lerp(m, 0.55), B]), 24, r || 0.035, 8), M.belt); g.castShadow = true; st.add(g);
    }
    function ibc(x, z, liquid) {
      var g = new T.Group(); P.box(1.2, 0.15, 1.0, M.pallet, 0, 0, 0, g); P.box(1.08, 0.95, 0.9, liquid ? C.glass : M.bag, 0, 0.16, 0, g);
      if (liquid) P.box(1.0, 0.6, 0.84, C.liq, 0, 0.18, 0, g);
      for (var k = -2; k <= 2; k++) { P.box(0.025, 1.0, 0.025, M.frame, k * 0.27, 0.15, 0.46, g); P.box(0.025, 1.0, 0.025, M.frame, k * 0.27, 0.15, -0.46, g); }
      [0.6, 1.12].forEach(function (y) { P.box(1.12, 0.025, 0.95, M.frame, 0, y, 0, g); }); P.cyl(0.1, 0.06, M.white || M.paint, 0, 1.14, 0, g, null, null, 12);
      place(st, g, x, z); return g;
    }
    function tote(x, z, band) { var g = new T.Group(); P.box(0.8, 0.1, 0.6, M.dark, 0, 0, 0, g); P.box(0.76, 0.55, 0.56, C.white, 0, 0.1, 0, g); P.box(0.78, 0.06, 0.58, band || M.teal, 0, 0.62, 0, g); wheels(g, 0.8, 0.6); place(st, g, x, z); }
    function ladder(x, z, ry) {
      var g = new T.Group(), h = 1.6, n = 6; P.box(0.9, 0.08, 1.9, M.yellow, 0, 0.12, 0, g); wheels(g, 0.9, 1.9);
      for (var i = 1; i <= n; i++) P.box(0.7, 0.04, 0.24, M.grate, 0, 0.12 + i * h / n, -0.7 + i * 0.16, g);
      P.box(0.8, 0.05, 0.7, M.grate, 0, h + 0.15, 0.55, g);
      [-1, 1].forEach(function (s) { P.bar([s * 0.4, 0.2, -0.8], [s * 0.4, h + 0.15, 0.25], 0.05, M.yellow, g); P.box(0.04, 1.0, 0.04, M.yellow, s * 0.4, h + 0.15, 0.85, g); P.box(0.04, 1.0, 0.04, M.yellow, s * 0.4, h + 0.15, 0.25, g); P.box(0.04, 0.04, 0.6, M.yellow, s * 0.4, h + 1.13, 0.55, g); });
      place(st, g, x, z, ry || 0);
    }
    function bench(len, x, z, ry, kit) {
      var g = new T.Group(); P.box(len, 0.05, 0.75, C.white, 0, 0.88, 0, g); P.box(len - 0.06, 0.82, 0.7, M.panelDark, 0, 0.04, 0, g); P.box(len, 0.04, 0.72, M.dark, 0, 0, 0, g);
      P.box(len, 0.7, 0.03, C.white, 0, 0.93, -0.36, g); P.box(len, 0.03, 0.3, M.steel, 0, 1.45, -0.22, g);
      (kit || []).forEach(function (k) { if (k[0] === 'box') P.box(k[2], k[3], k[4], k[5] || C.white, k[1], 0.93, -0.05, g); else for (var b = 0; b < k[2]; b++) P.cyl(0.05, 0.22, C.glass, k[1] + b * 0.14, 0.93, 0.1, g, null, null, 10); });
      place(st, g, x, z, ry || 0); return g;
    }

    place(st, P.pipeRack(36, 3.0, 1.1, { tray: false, pipes: [0.05, 0.04] }), -10, -4.2);
    [[-21, 8.2], [-11.2, 10.2], [-3.6, 5.4], [3.6, 8.4]].forEach(function (q) { tray(q[0], z0, q[1], 4.0); });

    tray(-25.9, z0 + 0.6, 1.8, 1.8); ibc(-25.9, z0 + 0.6, false);
    var uPrep = u = S.unit('p-prep', -21, z0);
    var TR = 0.78, TH = 1.7, TL = 0.6, prep = new T.Group();
    place(prep, P.skid(7.6, 3.4, { frame: 3.4 }), 0, 0); place(prep, P.bagUnloader(), -2.6, 0, 0, dk); u.put(prep);
    var ml = u.put(L7.mill(0.9), -0.75, 0.2, dk);
    var t1 = u.put(P.tank(TR, TH, { leg: TL, drive: true }), 1.1, -0.1, dk), t2 = u.put(P.tank(TR, TH, { leg: TL, drive: true }), 2.85, -0.1, dk);
    var acc = new T.Group(), as = P.stairs(1.2, 0.66); place(acc, P.platform(3.4, 0.7, 1.2, { rails: 'se' }), 2.0, 1.33); place(acc, as, 0.3 - as.userData.run, 1.33); u.put(acc, 0, 0, dk);
    S.screw(u, [-25.45, 1.25, z0 + 0.6], [-21.75, 2.3, z0 + 0.2], 0.11);
    var mo = wp(u, ml, ml.userData.out), ti = wp(u, t1, t1.userData.inlet), xr1 = mo[0] + 0.28;
    L([mo, [xr1, mo[1], mo[2]], [xr1, ti[1] + 0.3, mo[2]], [xr1, ti[1] + 0.3, ti[2]], [ti[0], ti[1] + 0.3, ti[2]], ti], 0.045, { flange: false });
    var q2 = Math.hypot(0.15, 0.62) * TR, n2y = dk + TL + TH + 0.35 * Math.sqrt(TR * TR - q2 * q2) + 0.23, n2z = z0 - 0.1 + 0.62 * TR, n2a = -21 + 1.1 + 0.15 * TR, n2b = -21 + 2.85 + 0.15 * TR;
    L([[n2a, n2y, n2z], [n2a, n2y + 0.28, n2z], [n2b, n2y + 0.28, n2z], [n2b, n2y, n2z]], 0.045, { valves: [1] });

    u = S.unit('p-sx', -11.2, z0);
    var sx = L7.mixerSettler(6, { pitch: 1.25, sh: 0.75, sd: 1.45, raise: 0.8, mr: 0.33, mh: 1.0, view: 'glass', taps: 1.3, walk: 0.45 });
    var sxg = new T.Group(); place(sxg, P.skid(9.6, 3.4), 0, 0); u.put(sxg); u.put(sx, -0.55, 0.05, dk);
    L7.putPlate(sx, 'SG', 'See-through settlers', 1.3, 0, 2.1, 0.75);
    var li = u.put(L7.receiver(0.36, 0.8, C.light, 'L'), 4.2, -0.9, dk);
    var o1 = wp(uPrep, t2, t2.userData.outlet), zb1 = o1[2] - 1.15, si = wp(u, sx, sx.userData.in), xf = si[0] - 0.4;
    L([o1, [o1[0], o1[1], zb1], [o1[0], yT, zb1], [o1[0], yT, -4.5], [xf, yT, -4.5], [xf, yT, si[2]], [xf, si[1], si[2]], si], 0.06, { valves: [1] });
    sample(o1[0], 1.9, zb1, 0.7, 0.35);
    var sl = wp(u, sx, sx.userData.light), lt = wp(u, li, li.userData.in), xl = sl[0] + 0.3;
    L([sl, [xl, sl[1], sl[2]], [xl, lt[1] + 0.25, sl[2]], [xl, lt[1] + 0.25, lt[2]], [lt[0], lt[1] + 0.25, lt[2]], lt], 0.035, { mat: C.light, flow: false, valves: [1] });
    var sh = wp(u, sx, sx.userData.heavy), xh = sh[0] - 0.25;
    sample(xh, 2.0, sh[2], 0, 1.9);

    u = S.unit('p-clm', -3.6, z0);
    var yx = L7.clm(2, 0.95), yg = new T.Group(); place(yg, P.skid(4.8, 3.4), 0, 0); u.put(yg);
    var yiP = L7.nozzle(yx, yx.userData.in.x, yx.userData.in.y - 0.05, yx.userData.in.z, 'y', 0.04, 0.14), yoP = L7.nozzle(yx, yx.userData.out.x, yx.userData.out.y, yx.userData.out.z, 'y', 0.04, 0.14);
    u.put(yx, -0.4, 0, dk);
    var yi = wp(u, yx, yiP), yo = wp(u, yx, yoP);
    L([sh, [xh, sh[1], sh[2]], [xh, yT + 0.3, sh[2]], [xh, yT + 0.3, -4.2], [yi[0], yT + 0.3, -4.2], [yi[0], yT + 0.3, yi[2]], yi], 0.05, { mat: C.heavy, valves: [3] });

    u = S.unit('p-grp', 3.6, z0);
    var gg = new T.Group(); place(gg, P.skid(7.8, 3.4), 0, 0); u.put(gg);
    var gr = u.put(L7.groupBattery(6, { pitch: 0.85, r: 0.24, h: 1.6, base: 0.55, cr: 0.33, chh: 0.45, walk: 1.0 }), -1.0, 0, dk);
    var rA = u.put(L7.receiver(0.36, 0.85, C.A, 'A'), 2.9, 0.75, dk), rB = u.put(L7.receiver(0.36, 0.85, C.B, 'B'), 2.9, -0.75, dk);
    var gi = wp(u, gr, gr.userData.in);
    L([yo, [yo[0], yT, yo[2]], [yo[0], yT, -3.9], [gi[0], yT, -3.9], [gi[0], yT, gi[2]], gi], 0.05, { mat: C.clm, valves: [2] });
    sample(yo[0], 2.3, yo[2], 0.45, 1.9);
    var ga = wp(u, gr, gr.userData.outA), ia = wp(u, rA, rA.userData.in), gb = wp(u, gr, gr.userData.outB), ib = wp(u, rB, rB.userData.in), xg = ia[0] - 0.62;
    L([ga, [xg, ga[1], ga[2]], [xg, ia[1] + 0.2, ga[2]], [xg, ia[1] + 0.2, ia[2]], [ia[0], ia[1] + 0.2, ia[2]], ia], 0.04, { mat: C.A, flange: false });
    L([gb, [xg, gb[1], gb[2]], [xg, ib[1] + 0.2, gb[2]], [xg, ib[1] + 0.2, ib[2]], [ib[0], ib[1] + 0.2, ib[2]], ib], 0.04, { mat: C.B, flange: false });
    sample(xg, (ga[1] + ia[1]) / 2 + 0.1, ga[2], 0, 1.5);

    var BX = 2.4;
    u = S.unit('p-bay', BX, zf);
    var by = u.put(L7.bay(['ed', 'rdx', 'ed', 'rdx', 'open'], 1), 0, 0, 0, Math.PI);
    S.proxy('p-ed', BX - by.userData.slots[0], zf - 0.1, 1.7, 1.6, 1.5, u); S.proxy('p-rdx', BX - by.userData.slots[1], zf - 0.1, 1.7, 1.6, 1.5, u);
    var bA = at(by, by.userData.inA), bB = at(by, by.userData.inB);

    function hl(name, pts, r) { pts = pts.filter(function (q, i) { return !i || Math.abs(q[0] - pts[i - 1][0]) + Math.abs(q[1] - pts[i - 1][1]) + Math.abs(q[2] - pts[i - 1][2]) > 1e-3; });
      var g = L7.addStream(new T.Group()); g.name = 'stream-' + name; g.visible = L7.stream() === name && (!L7.lit || L7.lit()); P.pipe(pts, r, g, { mat: C.route, flange: false }); PS.part(g); root.add(g); }
    [[rA, bA, C.A, 'A', 11.0], [rB, bB, C.B, 'B', 11.4]].forEach(function (q) {
      var rz = q[0] === rA ? z0 + 0.75 : z0 - 0.75, xs = q[4], pts = [[3.6 + 2.9 + 0.36, 0.7, rz], [xs, 0.7, rz], [xs, 0.7, q[1][2]], [xs, q[1][1], q[1][2]], q[1]];
      L(pts, 0.05, { mat: q[2], valves: [1], flow: false }); hl(q[3], pts, 0.085);
      post(xs, 0.7, rz); post(xs, 0.7, (rz + q[1][2]) / 2); post(xs, 0.7, q[1][2] - 0.5);
    });

    var oA = at(by, by.userData.outA), oB = at(by, by.userData.outB), RX = -6.7, zA = zf - 1.5, zB = zf + 1.7;
    u = S.unit('p-recA', RX, zA);
    [-0.5, 0.5].forEach(function (lx) { u.put(L7.receiver(0.34, 0.9, C.A, 'A'), lx, 0); });
    var pA = [oA, [RX, oA[1], oA[2]], [RX, oA[1], zA]]; L(pA, 0.045, { mat: C.A, flange: false, flow: false }); hl('A', pA, 0.075);
    var hA = [[RX - 0.5, oA[1], zA], [RX + 0.5, oA[1], zA]]; U(hA, 0.035, { mat: C.A, flange: false }); hl('A', hA, 0.06);
    [-0.5, 0.5].forEach(function (lx) { var d = [[RX + lx, oA[1], zA], [RX + lx, 1.76, zA]]; U(d, 0.03, { mat: C.A }); hl('A', d, 0.055); });
    u = S.unit('p-recB', RX, zB);
    [-0.5, 0.5].forEach(function (lx) { u.put(L7.receiver(0.34, 0.9, C.B, 'B'), lx, 0); });
    var yb = oB[1] - 0.25, pB = [oB, [RX - 0.0, oB[1], oB[2]], [RX, yb, oB[2]], [RX, yb, zB]]; L(pB, 0.045, { mat: C.B, flange: false, flow: false }); hl('B', pB, 0.075);
    var hB = [[RX - 0.5, yb, zB], [RX + 0.5, yb, zB]]; U(hB, 0.035, { mat: C.B, flange: false }); hl('B', hB, 0.06);
    [-0.5, 0.5].forEach(function (lx) { var d = [[RX + lx, yb, zB], [RX + lx, 1.76, zB]]; U(d, 0.03, { mat: C.B }); hl('B', d, 0.055); });
    post(RX, oA[1], (oA[2] + zA) / 2); tray(RX, zA, 2.2, 1.3); tray(RX, zB, 2.2, 1.3);
    sample(RX + 1.0, 1.4, zA, 0.4, -1.0);

    var SX0 = -12.8, KX = -21.8, PX = -28.0;
    U([[RX, 0.44, zB], [RX, 0.3, zB], [RX, 0.3, zB + 1.0]], 0.03, { valves: [0], flange: false });
    P.box(0.7, 0.12, 0.45, M.frame, RX, 0, zB + 1.0, st); P.box(0.3, 0.3, 0.3, M.paint, RX, 0.12, zB + 1.0, st); P.cyl(0.11, 0.4, M.motor, RX + 0.2, 0.27, zB + 1.0, st, 'x', null, 12);
    u = S.unit('p-solid', SX0, zf);
    u.put(P.skid(7.4, 3.2, { frame: 3.2 })); var fp = u.put(P.filterPress(2.6, { raise: 1.25, s: 0.8 }), 2.2, -0.3, dk, Math.PI), dr = u.put(P.dryer(2.2, 1.5, 1.4), -2.0, -0.3, dk, Math.PI);
    var ck = at(fp, fp.userData.cake), di = at(dr, dr.userData.inlet);
    L([[RX, 0.42, zB + 1.0], [RX, 3.4, zB + 1.0], [ck[0] + 1.4, 3.4, zB + 1.0], [ck[0] + 1.4, 3.4, zf - 0.3], [ck[0] + 1.4, 2.6, zf - 0.3]], 0.045, { valves: [0], flow: false });
    post(RX - 2.0, 3.4, zB + 1.0);
    S.belt(u, [ck[0], 0.42, ck[2]], [ck[0], 0.42, zf + 1.15], 0.42);
    S.screw(u, [ck[0] - 0.35, 0.45, zf + 1.15], [di[0], di[1] + 0.15, zf + 1.15], 0.12);
    U([[di[0], di[1] + 0.15, zf + 1.15], [di[0], di[1] + 0.15, di[2]], [di[0], di[1], di[2]]], 0.12, { flange: false });
    place(st, L7.solidStation('SS'), SX0 + 0.6, zf - 2.3);
    var dro = at(dr, dr.userData.outlet);
    u = S.unit('p-kiln', KX, zf);
    u.put(P.skid(8.4, 3.2)); var kl = u.put(P.kiln(4, 0.45, { lift: 1.0 }), 0.4, -0.3, dk, Math.PI), kf = at(kl, kl.userData.feed), kd = at(kl, kl.userData.discharge);
    S.screw(u, [dro[0] - 0.1, dro[1], dro[2]], [kf[0], kf[1] + 0.2, kf[2]], 0.13);
    u = S.unit('p-pack', PX, zf - 0.4);
    var bf = u.put(P.bagFiller()), bi = at(bf, bf.userData.inlet); u.put(P.rollerTable(2.4), 0, -2.15, 0, Math.PI / 2);
    S.screw(u, [kd[0], kd[1], kd[2]], [bi[0], bi[1] + 0.25, bi[2]], 0.13);
    [[-1.0, -4.2], [0.4, -4.2]].forEach(function (q) { tote(PX + q[0], zf + q[1], q[0] < 0 ? C.A : C.B); });

    u = S.unit('p-qc', 13.2, 7.6);
    var qcg = new T.Group();
    var b1 = bench(4.2, 0, 0, -Math.PI / 2, [['box', -1.4, 0.45, 0.4, 0.4], ['box', -0.6, 0.35, 0.3, 0.35, M.dark], ['bottles', 0.2, 4], ['box', 1.3, 0.5, 0.45, 0.45]]);
    st.remove(b1); qcg.add(b1); b1.position.set(1.6, 0, 0);
    var b2 = bench(2.6, 0, 0, 0, [['bottles', -0.9, 5], ['box', 0.7, 0.4, 0.35, 0.4, M.dark]]); st.remove(b2); qcg.add(b2); b2.position.set(-0.2, 0, -2.3);
    P.box(1.4, 2.3, 0.85, C.white, -0.4, 0, 2.0, qcg); P.box(1.2, 0.8, 0.04, C.glass, -0.4, 1.0, 2.44, qcg); P.box(1.3, 0.05, 0.75, M.steel, -0.4, 0.92, 2.0, qcg);
    u.put(qcg);
    u = S.unit('p-ctrl', 12.4, -3.0);
    var cd = new T.Group(); P.box(2.8, 0.05, 0.8, C.white, 0, 0.75, 0, cd); [-1.3, 1.3].forEach(function (x) { P.box(0.06, 0.75, 0.7, M.frame, x, 0, 0, cd); });
    [-0.85, 0, 0.85].forEach(function (x) { var s = P.box(0.75, 0.45, 0.03, M.screen, x, 0.98, -0.25, cd); s.castShadow = false; P.box(0.05, 0.2, 0.05, M.dark, x, 0.78, -0.28, cd); });
    P.box(0.8, 1.9, 0.5, M.panelDark, 1.9, 0, -0.15, cd); u.put(cd, 0, 0, 0, -Math.PI / 2);

    var gW = '79,168,103', yW = '214,168,40';
    S.area(-27.0, 10.2, 2.6, 4.6, gW, 0.16); S.area(9.6, 10.4, -2.6, 9.6, gW, 0.16);
    S.area(-27.0, 12.0, 3.45, 3.75, yW, 0.4); S.label('SP', 'Sample walk to the QC bench', 6.0, -9.0, 4.3);
    ibc(-27.6, 5.4, true); ibc(-26.2, 5.4, true); ibc(-27.0, 10.4, false);
    hose([-26.2, 1.0, 5.0], [-21.0, 1.4, z0 + 1.7], 0.6);
    hose([-6.0, 0.9, 4.8], [-9.6, 1.0, z0 + 1.7], 0.5);
    ibc(-5.2, 5.4, true);
    tote(-15.8, 5.6); tote(-14.9, 5.6, C.B); tote(-0.6, 5.2, C.A);
    ladder(-1.2, 1.6, 0.2); ladder(-17.5, 2.0, -0.3);
    var cart = new T.Group(); P.box(2.0, 0.35, 1.5, M.paint, 0, 0.12, 0, cart); P.box(2.05, 0.05, 1.55, M.teal, 0, 0.47, 0, cart); wheels(cart, 2.0, 1.5);
    place(cart, L7.ed(0.9), 0, 0, 0, 0.5); place(st, cart, 4.6, 4.9); L7.putPlate(st, 'SM', 'Spare module cart', 1.3, 4.6, 2.2, 5.7);
    var sc = new T.Group(); P.box(0.9, 0.06, 0.55, M.steel, 0, 0.75, 0, sc); P.box(0.9, 0.06, 0.55, M.steel, 0, 0.25, 0, sc); wheels(sc, 0.9, 0.55);
    for (var cb = 0; cb < 6; cb++) P.cyl(0.04, 0.16, C.glass, -0.3 + (cb % 3) * 0.3, 0.81, cb < 3 ? -0.12 : 0.12, sc, null, null, 8);
    place(st, sc, 7.4, 3.0);
    [[-8.0, 3.0, 0], [6.0, 3.1, Math.PI]].forEach(function (q) { place(st, P.carrier(), q[0], q[1], q[2]); });
    S.arrow(-17, 3.6, 1.2); S.arrow(-3, 3.6, 1.2); S.arrow(10.0, 1.0, 1.2, -Math.PI / 2); S.arrow(-16, 7.0, 1.2, Math.PI);

    [['Feed preparation', -21, 5.6], ['Extraction and separation', -6.0, 8.0], ['Modular ED / RDX bay', BX, 7.0]].forEach(function (q, i) {
      var sg = S.sign('', q[0], q[2], q[1], 4.6, i < 2 ? -3.6 : zf + 2.6); sg.userData.nearHide = false; });
    S.sign('', 'Recovery and finishing', 7.2, -20.0, 4.6, zf + 2.4); S.sign('', 'Quality control', 4.6, 13.2, 4.4, 4.0, -Math.PI / 2);
    S.label('A', 'Group A receivers', 3.6, RX, zA - 1.1); S.label('B', 'Group B receivers', 3.6, RX, zB + 1.1);

    var map = new Map([[M.frame, PM.white], [M.tank, PM.acrylic], [M.panelDark, PM.trim]]);
    PS.restyle(root, map, function (o) { return o === room || /^stream-|^route-/.test(o.name || ''); });
    return S.finish(room, { w: HX1 - HX0, d: HZ1 - HZ0, h: HH }, CZ, CX);
  };
})();


;
(function () {
  'use strict';
  var T = THREE, P = window.PlantKit, M = P.M, PS = window.PlantScenes, L7 = window.PlantLAE, C = L7.C, place = PS.place;

  PS.production = function (origin) {
    var S = PS.scene('production', origin, 1.6), root = S.root, L = S.line, U = S.util, st = S.statics, z0 = -2, dk = 0.215, yT = 5.35, u;
    var YARD = { x0: -96, x1: 78, z0: -36, z1: 52 };
    var shell = PS.prodShell(116, 60, 18, -1, 1.5, YARD), room = PS.part(shell), over = PS.part(shell.userData.overhead), qw = PS.part(shell.userData.walls); room.add(qw); window.LAEWalls.add(qw); root.add(room); over.name = 'prod-overhead'; root.add(over);
    window.__laeOverhead = function (show) { if (over.visible === show) return; over.visible = show; if (window.Stage) Stage.shadows(); };
    room.traverse(function (o) { o.userData.partition = true; });
    function wp(un, ob, q) { return [un.position.x + ob.position.x + q.x, ob.position.y + q.y, un.position.z + ob.position.z + q.z]; }
    function at(ob, q) { root.updateMatrixWorld(true); var v = root.worldToLocal(ob.localToWorld(q.clone())); return [v.x, v.y, v.z]; }
    var yS = 3.2, zS = 4.1, samp = [];

    function sampler(xp, yp, zp, x) {
      U([[xp, yp, zp], [x, yp, zp], [x, 1.9, zp], [x, 1.9, zS - 0.6]], 0.03, { valves: [0], flange: false });
      P.box(0.8, 1.7, 0.6, M.panelDark, x, 0.05, zS - 0.6, st); P.box(0.55, 0.4, 0.02, M.glass, x, 1.1, zS - 0.29, st); P.box(0.82, 0.08, 0.62, M.yellow, x, 1.75, zS - 0.6, st);
      U([[x, 1.83, zS - 0.6], [x, yS, zS - 0.6], [x, yS, zS]], 0.05, { mat: M.yellow, flange: false }); samp.push(x);
    }
    function post(x, y, z) { P.box(0.16, y - 0.1, 0.16, M.frame, x, 0, z, st); P.box(0.4, 0.1, 0.4, M.frame, x, y - 0.15, z, st); }
    place(st, P.pipeRack(92, 5.2, 1.6, { tray: false }), -4, -10.6);

    u = S.unit('q-prep', -44, z0);
    u.put(P.skid(15, 8)); [-2.2, 2.2].forEach(function (lz) { u.put(P.bagUnloader(), -6.2, lz, dk); });
    var ml = u.put(L7.mill(1.4), -3.2, 0, dk);
    var tk = [];
    [-2.2, 2.2].forEach(function (lz) { [0.6, 4.4].forEach(function (lx) { tk.push(u.put(P.tank(1.25, 3.0, { leg: 0.8, drive: true }), lx, lz, dk)); }); });
    var acc = new T.Group(), sp = P.stairs(4.4, 1.0); place(acc, P.platform(6.4, 1.4, 4.4, { rails: 'nse' }), 2.5, 0); place(acc, sp, -0.7 - sp.userData.run + 0.0, 0.0); u.put(acc, 0, 0, 0);
    [-2.2, 2.2].forEach(function (lz) { S.screw(u, [-50.2, 0.95, z0 + lz], [-47.6, 3.4, z0 + lz * 0.1], 0.15); });
    L([wp(u, ml, ml.userData.out), [-46.2, 0.6, z0], [-46.2, 4.6, z0], [-43.4, 4.6, z0 - 2.2]], 0.07, { flange: false });
    var o1 = wp(u, tk[3], tk[3].userData.outlet), zb1 = o1[2] - 1.7;

    u = S.unit('q-sx', -26, z0);
    var SXO = { pitch: 2.3, sw: 2.0, sh: 1.6, sd: 2.6, raise: 0.9, mr: 0.7, mh: 2.0, view: 'window', walk: 2.0, ww: 1.0, stairs: true }, sx = [];
    u.put(P.bund(20.2, 12.0, 0.3), -0.2, -1.75);
    [1.0, -4.6].forEach(function (lz) { sx.push(u.put(L7.mixerSettler(7, SXO), 0.45, lz, 0.04)); });
    L7.putPlate(sx[0], 'SW', 'Sight windows · settled phases', 2.4, -3.6, 2.95, 2.7);
    var lt = u.put(L7.receiver(0.85, 1.8, C.light, 'L', 1.4), 9.6, -1.6, 0.04), li = wp(u, lt, lt.userData.in);
    var si = sx.map(function (b) { return wp(u, b, b.userData.in); }), xd = si[0][0] - 0.4;
    L([o1, [o1[0], o1[1], zb1], [o1[0], yT, zb1], [o1[0], yT, -11.0], [xd, yT, -11.0], [xd, yT, si[0][2]], [xd, si[0][1], si[0][2]], si[0]], 0.09, { valves: [1] });
    L([[xd, yT, si[1][2]], [xd, si[1][1], si[1][2]], si[1]], 0.07, { flange: false, valves: [0] });
    var sl = sx.map(function (b) { return wp(u, b, b.userData.light); }), xl = sl[0][0] + 0.3, yl = li[1] + 0.5;
    L([sl[0], [xl, sl[0][1], sl[0][2]], [xl, yl, sl[0][2]], [xl, yl, li[2]], [li[0], yl, li[2]], li], 0.05, { mat: C.light, flow: false, valves: [0] });
    L([sl[1], [xl, sl[1][1], sl[1][2]], [xl, yl, sl[1][2]], [xl, yl, li[2]]], 0.05, { mat: C.light, flow: false, flange: false, valves: [0] });
    var sh = sx.map(function (b) { return wp(u, b, b.userData.heavy); }), xh = [sh[0][0] - 1.0, sh[1][0] - 0.6], yH = yT + 0.45;

    u = S.unit('q-clm', -11.4, z0);
    u.put(P.bund(8.6, 11.6, 0.3), 0, -1.75); var yx = [];
    [0.6, -4.4].forEach(function (lz) { yx.push(u.put(L7.columnSkid(3, { r: 0.42, h: 4.0, base: 0.9 }), -0.3, lz, 0.04)); });
    var yi = yx.map(function (y) { return wp(u, y, y.userData.in); }), yo = yx.map(function (y) { return wp(u, y, y.userData.out); }), xa = yi[0][0] - 0.35;

    L([sh[1], [xh[1], sh[1][1], sh[1][2]], [xh[1], yH, sh[1][2]], [xh[1], yH, -10.6], [xa, yH, -10.6], [xa, yH, yi[0][2]], [xa, yi[0][1], yi[0][2]], yi[0]], 0.07, { mat: C.heavy, valves: [3] });
    L([sh[0], [xh[0], sh[0][1], sh[0][2]], [xh[0], yH, sh[0][2]], [xh[0], yH, -10.6], [xh[1], yH, -10.6]], 0.07, { mat: C.heavy, flange: false, valves: [1] });
    L([[xa, yH, yi[1][2]], [xa, yi[1][1], yi[1][2]], yi[1]], 0.06, { mat: C.heavy, flange: false });
    sampler(xh[0], 1.6, sh[0][2], xh[0]);

    u = S.unit('q-grp', 2.6, z0);
    u.put(P.bund(14.4, 7.4, 0.3), 0, -0.4);
    var gr = u.put(L7.groupBattery(5, { pitch: 1.9, r: 0.6, h: 3.0, base: 0.9, cr: 0.8, chh: 0.9, walk: 3.9, ww: 1.0 }), -1.8, 0, 0.04);
    var rA = u.put(L7.receiver(0.85, 2.0, C.A, 'A', 1.4), 5.4, 1.4, 0.04), rB = u.put(L7.receiver(0.85, 2.0, C.B, 'B', 1.4), 5.4, -1.6, 0.04);
    var gi = wp(u, gr, gr.userData.in), xy = [yo[0][0] + 0.9, yo[1][0] + 0.5], yX = 6.3;
    L([yo[1], [xy[1], yo[1][1], yo[1][2]], [xy[1], yT, yo[1][2]], [xy[1], yT, -10.2], [gi[0], yT, -10.2], [gi[0], yX, -10.2], [gi[0], yX, gi[2]], gi], 0.07, { mat: C.clm, valves: [3] });
    L([yo[0], [xy[0], yo[0][1], yo[0][2]], [xy[0], yT, yo[0][2]], [xy[0], yT, -10.2]], 0.06, { mat: C.clm, flange: false, valves: [1] });
    sampler(xy[0], 2.0, yo[0][2], xy[0]);
    var ga = wp(u, gr, gr.userData.outA), ia = wp(u, rA, rA.userData.in), gb = wp(u, gr, gr.userData.outB), ib = wp(u, rB, rB.userData.in), xgA = ia[0] - 1.5, xgB = ib[0] - 1.85;
    L([ga, [xgA, ga[1], ga[2]], [xgA, ia[1] + 0.3, ga[2]], [xgA, ia[1] + 0.3, ia[2]], [ia[0], ia[1] + 0.3, ia[2]], ia], 0.06, { mat: C.A, flange: false });
    L([gb, [xgB, gb[1], gb[2]], [xgB, ib[1] + 0.3, gb[2]], [xgB, ib[1] + 0.3, ib[2]], [ib[0], ib[1] + 0.3, ib[2]], ib], 0.06, { mat: C.B, flange: false });
    sampler(xgA, 1.6, ga[2], xgA);

    u = S.unit('q-bay', 27.5, z0 + 0.6);
    var by = u.put(L7.bay(['ed', 'rdx', 'ed', 'rdx', 'ed', 'rdx', 'open'], 1.4, null, { prod: true }), 0, 0, 0);
    var walk = new T.Group(), ws = P.stairs(3.2, 0.9); place(walk, P.platform(by.userData.len + 2, 1.1, 3.2, { rails: 'ns' }), 0, -3.3); place(walk, ws, by.userData.len / 2 + 1, -3.3); u.put(walk, 0, 0, 0);
    S.proxy('q-ed', 27.5 + by.userData.slots[0], z0 + 0.74, 2.4, 2.2, 2.1, u); S.proxy('q-rdx', 27.5 + by.userData.slots[1], z0 + 0.74, 2.4, 2.2, 2.1, u);
    var bA = wp(u, by, by.userData.inA), bB = wp(u, by, by.userData.inB);

    function hl(name, pts, r) { pts = pts.filter(function (q, i) { return !i || Math.abs(q[0] - pts[i - 1][0]) + Math.abs(q[1] - pts[i - 1][1]) + Math.abs(q[2] - pts[i - 1][2]) > 1e-3; });
      var g = L7.addStream(new T.Group()); g.name = 'stream-' + name; g.visible = L7.stream() === name && (!L7.lit || L7.lit()); P.pipe(pts, r, g, { mat: C.route, flange: false }); PS.part(g); root.add(g); }
    [[ia, bA, C.A, 9.9, rA, 'A'], [ib, bB, C.B, 10.3, rB, 'B']].forEach(function (q) {
      var rx = 2.6 + 5.4 + 0.85, rz = q[4].position.z + z0, pts = [[rx, 0.9, rz], [q[3], 0.9, rz], [q[3], q[1][1], rz], [q[3], q[1][1], q[1][2]], q[1]];
      L(pts, 0.07, { mat: q[2], valves: [0], flange: false, flow: false }); hl(q[5], pts, 0.115);
      post(q[3], 0.9, rz); post(q[3] + 0.5, q[1][1], (rz + q[1][2]) / 2);
    });
    var oA = wp(u, by, by.userData.outA), oB = wp(u, by, by.userData.outB);

    place(st, P.bund(7.6, 4.6, 0.7), 47.0, -5.6); place(st, P.bund(8.6, 4.6, 0.7), 47.0, 1.6);
    P.box(9.6, 2.2, 0.25, M.panel, 47.0, 0, -2.0, st); P.box(9.6, 0.1, 0.3, M.yellow, 47.0, 2.2, -2.0, st);
    sampler(44.6, 1.2, 0.0, 41.0);

    function rec(id, zc, xs, r, band, code, o, hx) {
      var un = S.unit(id, 47.0, zc), tops = xs.map(function (lx, i) { var t = un.put(L7.receiver(r, 1.9, band, code, 1.3), lx, 0); return wp(un, t, t.userData.in); });
      var hy = Math.max(o[1], tops[0][1]) + 0.35, main = [o, [hx, o[1], o[2]], [hx, hy, o[2]], [hx, hy, zc]];
      L(main, 0.07, { mat: band, flange: false, flow: false }); hl(code, main, 0.115); post(hx, o[1], o[2] + (zc - o[2]) / 2);
      var hdr = [[47.0 + xs[0], hy, zc], [47.0 + xs[xs.length - 1], hy, zc]]; U(hdr, 0.06, { mat: band, flange: false }); hl(code, hdr, 0.1);
      tops.forEach(function (t) { var d = [[t[0], hy, zc], [t[0], t[1], t[2]]]; U(d, 0.045, { mat: band, valves: [0] }); hl(code, d, 0.08); });
      [xs[0], xs[xs.length - 1]].forEach(function (lx) { P.box(0.12, hy - 0.06, 0.12, M.frame, 47.0 + lx, 0, zc - r - 0.35, st); P.box(0.12, 0.08, r + 0.5, M.frame, 47.0 + lx, hy - 0.08, zc - (r + 0.35) / 2, st); });
    }
    rec('q-recA', -5.4, [-1.2, 1.2], 0.75, C.A, 'A', oA, 44.2);
    rec('q-recB', 1.6, [-1.2, 1.2], 0.75, C.B, 'B', oB, 44.6);

    var zf = 15;
    U([[47.0, 0.6, 1.6], [47.0, 0.35, 1.6], [47.0, 0.35, 2.7]], 0.05, { valves: [0], flange: false }); P.box(1.0, 0.16, 0.7, M.frame, 47.0, 0, 3.0, st); P.box(0.45, 0.45, 0.45, M.paint, 47.0, 0.16, 3.0, st); P.cyl(0.16, 0.6, M.motor, 47.35, 0.38, 3.0, st, 'x', null, 12);
    L([[47.0, 0.61, 3.0], [47.0, 0.6, 3.0], [47.0, 0.6, 5.0], [47.0, 6.5, 5.0], [47.0, 6.5, zf - 1.5], [41.0, 6.5, zf - 1.5], [41.0, 3.6, zf - 1.5]], 0.08, { valves: [0], flow: false });
    post(47.0, 6.5, 9.0);
    u = S.unit('q-solid', 38.0, zf);
    var pr = [-1.5, 1.5].map(function (lz) { return u.put(P.filterPress(4.4, { raise: 2.0, s: 1.1 }), 0, lz); }), ck = at(pr[0], pr[0].userData.cake);
    var fw = new T.Group(), fs = P.stairs(2.0, 1.0); place(fw, P.platform(1.2, 5.4, 2.0, { rails: 'w' }), -3.2, 0); place(fw, fs, -3.2, 2.7 + fs.userData.run, Math.PI / 2); u.put(fw);
    S.belt(u, [ck[0], 0.8, zf + 3.4], [ck[0], 0.8, zf - 3.2], 0.8);
    u = S.unit('q-dryer', 27.6, zf - 3.4); var dr = u.put(P.dryer(5, 2.2, 2.6), 0, 0, 0, Math.PI), di = at(dr, dr.userData.inlet), dro = at(dr, dr.userData.outlet);
    S.belt(u, [ck[0] - 0.3, 0.8, zf - 3.6], [ck[0] - 2.6, 3.9, zf - 3.6], 0.8); S.belt(u, [ck[0] - 2.6, 3.9, zf - 3.6], [di[0], 3.9, zf - 3.6], 0.8);
    U([[di[0], 3.9, zf - 3.6], [di[0], di[1] + 0.1, di[2]]], 0.2, { flange: false });
    u = S.unit('q-kiln', 15.0, zf - 3.4); var kl = u.put(P.kiln(11, 1.0, { lift: 2.2 }), 0, 0, 0, Math.PI), kf = at(kl, kl.userData.feed), kd = at(kl, kl.userData.discharge);
    S.belt(u, [dro[0] - 0.2, dro[1] + 0.1, dro[2]], [kf[0], kf[1] + 0.3, kf[2]], 0.7);
    u = S.unit('q-pack', 1.0, zf);
    var bf = u.put(P.bagFiller()), bi = at(bf, bf.userData.inlet); u.put(P.rollerTable(6), -4.0, 0); u.put(P.bags(4, 2, 2), -4, 5.2); u.put(P.palletRack(4, 3), 5.2, 5.6);
    S.belt(u, [kd[0], kd[1], kd[2]], [bi[0], bi[1] + 0.35, bi[2]], 0.7);

    u = S.unit('q-qc', -16.0, zf + 1.0); var qc = u.put(L7.qcLab(12, 8, { solidZ: -0.8, solX: -3.0 })), qs = wp(u, qc, qc.userData.solIn);

    S.belt(u, [-6.2, 0.85, zf + 0.2], [-9.8, 0.85, zf + 0.2], 0.5);
    var sdl = new T.Group(); [-6.9, -7.9, -8.9].forEach(function (x) { L7.tubs(sdl, x, 0.87, zf + 0.2, 1, 1, 0.26); }); u.world(sdl);
    place(st, L7.solidStation('SS'), -6.8, zf + 0.9); P.box(0.8, 1.7, 0.6, M.panelDark, -5.6, 0.05, zf + 1.1, st); P.box(0.82, 0.08, 0.62, L7.TUB, -5.6, 1.75, zf + 1.1, st);
    S.area(-9.8, -7.4, zf + 0.6, zf + 1.0, '138,111,82', 0.4); S.label('SS', 'Solid samples to QC', 6, -8.2, zf + 1.6);

    var x0s = Math.min(Math.min.apply(null, samp), qs[0]) - 0.3, x1s = Math.max.apply(null, samp) + 0.3;
    U([[x1s, yS, zS], [x0s, yS, zS]], 0.05, { mat: M.yellow, flange: false });
    for (var sx2 = x0s; sx2 <= x1s; sx2 += 6) { P.box(0.12, yS - 0.05, 0.12, M.frame, sx2, 0, zS + 0.2, st); P.box(0.12, 0.06, 0.4, M.frame, sx2, yS - 0.1, zS, st); }
    U([[qs[0], yS, zS], [qs[0], 5.6, zS], [qs[0], 5.6, qs[2]], [qs[0], qs[1] + 0.35, qs[2]]], 0.05, { mat: M.yellow, flange: false });
    [7.2, qs[2] - 0.5].forEach(function (z) { P.box(0.16, 5.55, 0.16, M.frame, qs[0] + 0.3, 0, z, st); P.box(0.5, 0.08, 0.16, M.frame, qs[0] + 0.1, 5.47, z, st); });
    L7.putPlate(st, 'ST', 'Solution sample tube line · automatic, to QC', 3.0, -17.1, yS + 0.45, zS + 0.07, '#C9961E');

    u = S.unit('q-tanks', -76, -8); u.put(P.bund(30, 20, 1.0)); [-9.5, 0, 9.5].forEach(function (lx) { [-5, 5].forEach(function (lz) { u.put(P.flatTank(3.2, 9.5), lx, lz); }); });
    var pb = new T.Group(); place(pb, P.pipeRack(26, 7.2, 2.0, { pipes: [0.18, 0.14, 0.18, 0.12], tray: false }), 0, 0); place(st, pb, -60.5, -8);
    [-14.6, -11.4].forEach(function (z) { U([[-73.0, 9.9, z + 6.6], [-73.0, 7.6, z + 6.6], [-47.5, 7.6, z + 6.6]], 0.16, { seg: 12 }); });
    S.label('T', 'Outdoor tank farm · bunded', 9, -76, 4.4);
    u = S.unit('q-util', -4, -22.5); u.put(P.utilitySkid(3)); u.put(P.tank(0.8, 2.6, { leg: 0.5 }), 7.4, 0);
    u = S.unit('q-scrub', 18, -22); u.put(P.scrubber(1.3, 6, { stack: 9 }));
    U([[13.0, 4.6, zf - 3.4], [13.0, 9.6, zf - 3.4], [13.0, 9.6, -19.5], [18.0, 9.6, -19.5], [18.0, 2.0, -19.5]], 0.35, { seg: 12 });
    U([[28.6, 3.4, zf - 3.4], [28.6, 9.6, zf - 3.4], [13.0, 9.6, zf - 3.4]], 0.25, { seg: 12 });
    u = S.unit('q-ctrl', 40, -22.5); u.put(P.room(10, 5, 3.4, { desks: 4, screens: true })); u.put(P.mcc(8), -9.6, 1.0);

    place(st, P.pipeRack(96, 8.0, 2.2, { pipes: [0.12, 0.1, 0.08, 0.1, 0.14], tray: true, tiers: 2 }), -2, -16.5);
    [0.12, 0.1, 0.14].forEach(function (r, k) { var z = -16.5 - 0.85 + 0.85 * k; S.flow.add([[-48, 8.0 + r, z], [44, 8.0 + r, z]], r + 0.05); });
    var mz = new T.Group(); place(mz, P.platform(94, 1.3, 3.0, { rails: 'ns' }), 0, 0);
    [-40, -12, 16, 40].forEach(function (x) { var stp = P.stairs(3.0, 0.9); place(mz, stp, x - stp.userData.run, 1.15); });
    place(st, mz, -2, -13.4);
    S.area(-49, 45, -14.1, -12.7, '79,168,103', 0.18);
    [-44, -26, -12.6, 2.6, 27.5].forEach(function (x) { U([[x + 2.4, 8.06, -15.6], [x + 2.4, 8.06, -9.55], [x + 2.4, 1.45, -9.55]], 0.06, { valves: [2] });
      P.box(0.8, 1.3, 0.3, M.panelDark, x + 2.4, 0.2, -9.55, st); P.box(0.6, 0.35, 0.02, M.steel, x + 2.4, 0.95, -9.39, st); });

    [[-20, 4.6, 0], [14, 4.2, Math.PI]].forEach(function (q) { place(st, P.carrier(), q[0], q[1], q[2]); });
    place(st, P.forklift(), -48, 9.0, 0.3); place(st, P.forklift(), 10, 21.0, 2.8);
    for (var bx = -48; bx <= 44; bx += 6) P.bollard(st, bx, 4.4);
    [[-52, -36], [-34.6, 9.8], [11.0, 51.0]].forEach(function (z) { S.zone(null, z[0], z[1], -9.0, 3.4, 1.8); });
    S.zone(null, -2.0, 44.0, 9.2, 21.0, 1.8); S.zone(null, -23.0, -9.0, 10.2, 21.5, 1.8);
    [-35.4, -17.0, -6.4, 10.4].forEach(function (x) { S.arrow(x, 5.6, 2.8); });
    S.arrow(50.0, 7.0, 2.8, -Math.PI / 2); S.arrow(22.0, 7.6, 2.8, Math.PI); S.arrow(-5.0, 7.6, 2.8, Math.PI);
    [6.6, 8.6].forEach(function (z) { P.box(98, 0.006, 0.16, M.line, 0, 0, z, st).castShadow = false; });
    S.area(-50, 50, 5.0, 8.6, '214,168,40', 0.1); S.label('S', 'Service aisle · maintenance access the full length', 12, -30, 7.6);

    S.area(-50, -30, 11.0, 17.6, '120,128,132', 0.1); place(st, P.palletRack(3, 3), -44, 14.2); place(st, P.palletRack(3, 3), -35, 14.2); S.label('F', 'Feed store', 5, -40, 16.6);

    [[-3, 'A', C.A, '216,165,79'], [5.5, 'B', C.B, '125,187,98']].forEach(function (q) {
      S.area(q[0] - 3.6, q[0] + 3.6, 22.2, 27.4, q[3], 0.14); place(st, P.palletRack(2, 3), q[0], 24.8); L7.putPlate(st, q[1], 'Group ' + q[1] + ' product store', 2.2, q[0], 5.8, 25.4, q[2].color.getStyle()); });
    heavy();

    S.area(26, 44, 22.0, 27.6, '1,141,125', 0.1);
    [29.0, 33.4].forEach(function (x, i) { var m = i ? L7.rdxP(1.4) : L7.edP(1.4); place(st, m, x, 24.6, 0, 0.05); });
    place(st, P.room(6, 4, 3.2, { desks: 2 }), 40.0, 25.0); L7.putPlate(st, 'W', 'Module workshop · spares and exchange', 2.6, 31.2, 3.6, 26.4);
    [['Feed preparation', -44, 10], ['Extraction and separation', -12.4, 14], ['Modular ED / RDX bay', 27.5, 13]].forEach(function (q) {
      S.sign('', q[0], q[2], q[1], 9.4, -9.4); });
    S.sign('', 'Recovery and finishing', 12, 22, 9.4, 22.0); S.sign('', 'Quality control', 8, -16, 9.4, 22.5);
    S.sign('', 'Services and control', 9, 2, 11.5, -26.0);
    S.label('A', 'Group A receivers', 7, 44.4, -8.0); S.label('B', 'Group B receivers', 7, 44.4, 5.6);
    function heavy() {

      var ms = new T.Group(), xs0 = -37, xs1 = -6, za = -8.9, zb2 = 3.7;
      for (var x = xs0; x <= xs1 + 0.01; x += (xs1 - xs0) / 5) [za, zb2].forEach(function (z) { P.box(0.36, 11.2, 0.36, M.frame, x, 0, z, ms); });
      [5.6, 11.0].forEach(function (y) { [za, zb2].forEach(function (z) { var w = P.platform(xs1 - xs0 + 0.4, 2.0, y, { rails: 'ns', legs: false }); place(ms, w, (xs0 + xs1) / 2, z); }); });
      for (var x2 = xs0; x2 <= xs1 + 0.01; x2 += (xs1 - xs0) / 5) P.box(0.3, 0.45, zb2 - za, M.frame, x2, 10.6, (za + zb2) / 2, ms);
      var tw = P.stairs(5.6, 1.0), tw2 = P.stairs(5.4, 1.0); place(ms, tw, xs0 - 1.2 - tw.userData.run, zb2 + 1.4); place(ms, tw2, xs0 - 1.2, zb2 - 1.4, Math.PI, 5.6);
      place(ms, P.platform(2.6, 4.0, 5.6, { rails: 'w' }), xs0 - 1.0, zb2); place(st, ms, 0, 0);

      var silo = P.silo(2.8, 10, 5.4); place(st, silo, 24, 40);
      var el = P.elevator(17); place(st, el, 19.2, 40);
      P.conveyor([6, 1.1, 26.5], [18.4, 1.1, 39.2], 1.0, st);
      U([[19.2, 17.6, 40], [19.2, 18.2, 40], [22.9, 18.2, 40], [22.9, 16.2, 40]], 0.3, { seg: 10, flange: false });

      P.box(26, 1.2, 4, M.concrete, 42, 0, 33.2, st); P.box(26, 0.12, 0.3, M.yellow, 42, 1.2, 35.1, st);
      [33, 40, 47, 54].forEach(function (x) { P.box(3.0, 0.1, 1.2, M.steel, x, 1.12, 35.4, st); P.box(0.4, 1.0, 0.3, M.dark, x - 1.8, 0.1, 35.3, st); P.box(0.4, 1.0, 0.3, M.dark, x + 1.8, 0.1, 35.3, st); });
      [[33, 36.0], [47, 36.0], [24, 46.0], [62, 44.0, -Math.PI / 2]].forEach(function (q) { place(st, truck(), q[0], q[1], q[2] || 0); });
      [[-74, 15], [-74, 21]].forEach(function (q) { place(st, truck(), q[0], q[1], Math.PI / 2); });
      S.label('D', 'Truck loading bays', 8, 42, 31.0); S.label('P', 'Product silo', 5, 24, 46.0 - 9.5);
      S.area(28, 56, 36, 50, '214,168,40', 0.08); S.area(-92, -50, 10, 20, '214,168,40', 0.06);
    }
    function truck() {
      var g = new T.Group(), cab = PS.QM.cab, box = P.box;
      box(2.5, 0.5, 15.5, M.dark, 0, 0.55, 0, g); box(2.55, 3.3, 12.2, M.panel, 0, 1.1, 1.4, g); box(2.6, 0.1, 12.3, M.line, 0, 4.4, 1.4, g);
      box(2.5, 2.4, 2.6, cab, 0, 1.0, -6.4, g); box(2.3, 0.9, 0.04, M.window, 0, 2.3, -7.71, g); box(2.5, 0.25, 0.3, M.dark, 0, 0.8, -7.8, g);
      [-6.2, -3.6, 4.2, 5.6, 7.0].forEach(function (z) { [-1, 1].forEach(function (s) { P.cyl(0.5, 0.35, M.dark, s * 1.1, 0.5, z, g, 'x', null, 14); }); });
      return g;
    }
    var QM = PS.QM, map = new Map([[M.frame, QM.steel], [M.tank, QM.tank], [C.glass, QM.smoke], [M.grate, QM.grate], [M.panelDark, QM.slab], [M.paint, QM.paint], [M.kiln, QM.paint]]);
    PS.restyle(root, map, function (o) { return o === room || /^stream-|^route-/.test(o.name || ''); });
    return S.finish(room, { w: 116, d: 60, h: 18 }, 1.5, -1);
  };
})();


;
window.Look = (function () {
  'use strict';
  var T = THREE;
  function srgb(hex) { return new T.Color(hex).convertSRGBToLinear(); }

  var LOOKS = {
    lab:        { bg: 0xDCE2E6, exposure: 0.98, hemi: [0xf4f8ff, 0xc3ccd3, 0.55], key: [0xf3f7ff, 1.95], fill: [0xd6e2ff, 0.5], rim: [0xe6f0ff, 0.45], room: 1.0, floor: 1.0, env: 1.0, edges: 0 },
    pilot:      { bg: 0xDCE3E8, exposure: 0.98, hemi: [0xf4f8ff, 0xb3bcc4, 0.46], key: [0xf3f7ff, 1.8], fill: [0xd6e2ff, 0.42], rim: [0xe6f0ff, 0.5], room: 0.98, floor: 0.95, env: 1.0, edges: 0 },
    production: { bg: 0xD4DCE2, exposure: 0.94, hemi: [0xe6eef6, 0x5f6a72, 0.34], key: [0xeef3ff, 2.0], fill: [0xb4c8e4, 0.38], rim: [0xc8dcff, 0.7], room: 0.82, floor: 0.86, env: 0.95, edges: 0 },
    dark:       { bg: 0x0C1113, exposure: 0.85, hemi: [0x9fd8d0, 0x050708, 0.10], key: [0xcfeeff, 1.0], fill: [0x2fd6c1, 0.16], rim: [0x6fe3d2, 1.2], room: 0.16, floor: 0.2, env: 0.35, edges: 0.38 }
  };
  var roomMats = [], allMats = [], floorTex = null, shadowTex = null;

  function concrete() {
    if (floorTex) return floorTex;
    var c = document.createElement('canvas'); c.width = c.height = 512; var g = c.getContext('2d'), i;
    g.fillStyle = '#c9cbc6'; g.fillRect(0, 0, 512, 512);
    for (i = 0; i < 9000; i++) { var v = 170 + Math.random() * 60 | 0, a = Math.random() * 0.18; g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v - 4) + ',' + a + ')'; g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1 + Math.random() * 3); }
    for (i = 0; i < 40; i++) { g.fillStyle = 'rgba(90,95,92,' + Math.random() * 0.05 + ')'; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 20 + Math.random() * 70, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(70,74,72,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, 510, 510);
    floorTex = new T.CanvasTexture(c); floorTex.encoding = T.sRGBEncoding; floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.anisotropy = 8;
    return floorTex;
  }
  function blob() {
    if (shadowTex) return shadowTex;
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(10,14,16,.72)'); gr.addColorStop(0.55, 'rgba(10,14,16,.34)'); gr.addColorStop(1, 'rgba(10,14,16,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shadowTex = new T.CanvasTexture(c); return shadowTex;
  }

  var brushTex = null;
  function brushed() {
    if (brushTex) return brushTex;
    var c = document.createElement('canvas'); c.width = 256; c.height = 256; var g = c.getContext('2d'), i;
    g.fillStyle = 'rgb(150,150,150)'; g.fillRect(0, 0, 256, 256);
    for (i = 0; i < 1400; i++) { var v = 110 + Math.random() * 90 | 0; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.35)'; g.fillRect(Math.random() * 256, Math.random() * 256, 30 + Math.random() * 120, 1); }
    brushTex = new T.CanvasTexture(c); brushTex.wrapS = brushTex.wrapT = T.RepeatWrapping; brushTex.anisotropy = 4;
    return brushTex;
  }
  var tileTex = null;
  function tiles() {
    if (tileTex) return tileTex;
    var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'), i;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
    for (i = 0; i < 2500; i++) { var v = 244 + Math.random() * 11 | 0; g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 1) + ',0.5)'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    g.strokeStyle = 'rgba(196,204,210,0.55)'; g.lineWidth = 1.5; g.strokeRect(0.75, 0.75, 254.5, 254.5);
    tileTex = new T.CanvasTexture(c); tileTex.encoding = T.sRGBEncoding; tileTex.wrapS = tileTex.wrapT = T.RepeatWrapping; tileTex.anisotropy = 8;
    return tileTex;
  }
  function brightSolid(m) {
    if (!m || m.userData.look || m.userData.keepWhite || m.transparent || m.isMeshBasicMaterial || m.isLineBasicMaterial || !m.color || m.metalness >= 0.5) return false;
    if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01) return false;
    var hsl = {}; m.color.clone().convertLinearToSRGB().getHSL(hsl); return hsl.l > 0.8;
  }
  function upgrade(m, scene) {
    if (!m || m.userData.look) return m; m.userData.look = true;
    if (m.isMeshBasicMaterial || m.isLineBasicMaterial) return m;
    var hsl = {}, s = m.color.clone().convertLinearToSRGB(); s.getHSL(hsl);
    if (m.transparent) { if (m.opacity < 0.5) { m.envMapIntensity = 1.6; m.roughness = Math.min(m.roughness, 0.08); } }
    else if (m.metalness >= 0.5) { m.envMapIntensity = 1.3; m.roughness = Math.min(Math.max(m.roughness, 0.26), 0.4); if (!m.roughnessMap && !m.map) { m.roughnessMap = brushed(); m.needsUpdate = true; } }
    else if (m.userData.keepWhite) { }
    else if (hsl.l > 0.8) { s.setHSL(hsl.h, Math.min(hsl.s, 0.08), scene === 'lab' ? 0.8 + (hsl.l - 0.8) * 0.6 : 0.64 + (hsl.l - 0.8) * 0.5); m.color.copy(s.convertSRGBToLinear()); m.roughness = Math.min(m.roughness, 0.55); }
    if (!m.transparent && m.metalness < 0.5 && m.roughness < 0.7 && !m.isMeshPhysicalMaterial && !m.map) {
      var p = new T.MeshPhysicalMaterial({ color: m.color, roughness: m.roughness, metalness: m.metalness, envMapIntensity: m.envMapIntensity || 0.6,
        emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, side: m.side, clearcoat: 0.35, clearcoatRoughness: 0.32,
        polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
      p.userData.look = true; p.userData.from = m; return p;
    }
    return m;
  }
  function eachMat(o, f) { if (!o.isMesh || o.userData.overlay) return; if (Array.isArray(o.material)) o.material = o.material.map(f); else o.material = f(o.material); }

  function prepare(world) {
    var swap = new Map(), labSwap = new Map();
    world.scenes.forEach(function (sc) {
      var mine = new Map(), roomSet = new Set();
      if (sc.room) sc.room.traverse(function (o) { roomSet.add(o); });
      sc.root.traverse(function (o) {
        if (!o.isMesh || o.userData.overlay) return;
        if (roomSet.has(o)) {
          var flat = (function () { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); var b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), sz = b.getSize(new T.Vector3()); return sz.y < 0.06 && sz.x * sz.z > 6 ? sz : null; })();
          eachMat(o, function (m) {
            var k = m.uuid + (flat ? 'f' : ''), c = mine.get(k);
            if (!c) {
              c = m.clone(); c.userData = { base: m.color.clone(), floor: !!flat, scene: sc.name, look: true }; mine.set(k, c); roomMats.push(c);
              if (flat && !c.transparent && !c.isMeshBasicMaterial) { var lab = sc.name === 'lab', t = (lab ? tiles() : concrete()).clone(); t.needsUpdate = true; t.repeat.set(flat.x / (lab ? 1.2 : 3), flat.z / (lab ? 1.2 : 3)); c.map = t; c.roughness = lab ? 0.42 : 0.62; c.needsUpdate = true; }
            }
            return c;
          });
        } else eachMat(o, function (m) {
          if (sc.name === 'lab' && brightSolid(m)) { var b = labSwap.get(m); if (!b) { b = m.clone(); b.userData = {}; b = upgrade(b, 'lab'); labSwap.set(m, b); } return b; }
          var n = swap.get(m) || upgrade(m); swap.set(m, n); return n; });
      });
      contactShadows(sc);
    });
    world.root.traverse(function (o) { if (o.isMesh && !o.userData.overlay) [].concat(o.material).forEach(function (m) { if (m && allMats.indexOf(m) < 0) { m.userData.env0 = m.envMapIntensity == null ? 1 : m.envMapIntensity; allMats.push(m); } }); });
  }

  function contactShadows(sc) {
    var tex = blob(), inv = new T.Matrix4().copy(sc.root.matrixWorld).invert();
    sc.units.forEach(function (u) {
      u.updateMatrixWorld(true);
      var b = new T.Box3().setFromObject(u); if (b.isEmpty()) return;
      var s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
      var lab = sc.name === 'lab', k = lab ? 1.3 : 1.25;
      var m = new T.Mesh(new T.PlaneGeometry(s.x * k + 0.06, s.z * k + 0.06), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: lab ? 0.63 : 0.85, toneMapped: false,
        polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      m.rotation.x = -Math.PI / 2; m.position.set(c.x, b.min.y + 0.003, c.z).applyMatrix4(inv);
      m.userData.overlay = true; m.userData.contact = true; m.renderOrder = 0; m.raycast = function () {}; sc.root.add(m);
    });
  }
  function apply(name, dark, lights) {
    var L = dark ? LOOKS.dark : (LOOKS[name] || LOOKS.lab);
    roomMats.forEach(function (m) { if (m.userData.scene !== name) return; m.color.copy(m.userData.base).multiplyScalar(m.userData.floor ? L.floor : L.room); });
    allMats.forEach(function (m) { if (m.envMapIntensity != null) m.envMapIntensity = m.userData.env0 * L.env; });
    lights.renderer.toneMappingExposure = L.exposure;
    lights.scene.background.copy(srgb(L.bg)); lights.scene.fog.color.copy(srgb(L.bg));
    lights.hemi.color.copy(srgb(L.hemi[0])); lights.hemi.groundColor.copy(srgb(L.hemi[1])); lights.hemi.intensity = L.hemi[2];
    lights.key.color.copy(srgb(L.key[0])); lights.key.intensity = L.key[1];
    lights.fill.color.copy(srgb(L.fill[0])); lights.fill.intensity = L.fill[1];
    lights.rim.color.copy(srgb(L.rim[0])); lights.rim.intensity = L.rim[1];
    return L;
  }
  return { prepare: prepare, apply: apply, LOOKS: LOOKS };
})();


;
window.Contact = (function () {
  'use strict';
  var T = THREE, tex = null;
  function texture() {
    if (tex) return tex;
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
    var gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.62)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); tex = new T.CanvasTexture(c); return tex;
  }
  function isNested(u) { for (var p = u.parent; p; p = p.parent) if (p.userData && p.userData.unitId) return true; return false; }
  function add(world, strength) {
    var g = new T.Group(); g.name = 'contact-shadows';
    var mat = new T.MeshBasicMaterial({ map: texture(), transparent: true, depthWrite: false, opacity: strength || 0.75, color: 0x000000, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    world.root.updateMatrixWorld(true);
    world.units.forEach(function (u) {
      if (isNested(u) || u.userData.proxy) return;
      var b = new T.Box3().setFromObject(u); if (b.isEmpty()) return;
      var w = b.max.x - b.min.x, d = b.max.z - b.min.z; if (w > 14 || d > 14) return;
      var m = new T.Mesh(new T.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2;
      m.scale.set(w * 1.18 + 0.06, d * 1.18 + 0.06, 1); m.position.set((b.min.x + b.max.x) / 2, b.min.y + 0.003, (b.min.z + b.max.z) / 2);
      m.renderOrder = 1; m.userData.overlay = true; m.raycast = function () {}; g.add(m); u.userData.contact = m;
    });
    world.root.add(g); return g;
  }
  return { add: add };
})();


;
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


;
window.AO = (function () {
  'use strict';
  var T = THREE, sceneOff = false, rt = null, quad = null, qscene = null, qcam = null, depthMat = null, hideList = [], on = true, radius = 0.3, strength = 0.9, scale = 1;

  var frag = [
    'precision highp float;',
    'uniform sampler2D tDepth; uniform mat4 projInv; uniform vec2 res; uniform float radius; uniform float strength; uniform float cnear; uniform float cfar;',
    'varying vec2 vUv;',
    'float depthAt(vec2 uv) { return texture2D(tDepth, uv).x; }',
    'vec3 viewPos(vec2 uv, float d) { vec4 c = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec4 v = projInv * c; return v.xyz / v.w; }',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'void main() {',
    '  float d = depthAt(vUv); if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }',
    '  vec3 P = viewPos(vUv, d);',
    '  vec2 px = 1.0 / res;',
    '  vec3 Px = viewPos(vUv + vec2(px.x, 0.0), depthAt(vUv + vec2(px.x, 0.0))) - P;',
    '  vec3 Py = viewPos(vUv + vec2(0.0, px.y), depthAt(vUv + vec2(0.0, px.y))) - P;',
    '  vec3 N = normalize(cross(Px, Py));',
    '  float rScreen = clamp(radius / max(0.1, -P.z) * 1.6, 2.0 * px.x, 0.03);',
    '  float occ = 0.0; float a0 = 0.6;',
    '  for (int i = 0; i < 12; i++) {',
    '    float fi = float(i) + 0.5; float a = a0 + fi * 2.39996; float r = sqrt(fi / 12.0) * rScreen;',
    '    vec2 suv = vUv + vec2(cos(a), sin(a)) * r * vec2(res.y / res.x, 1.0);',
    '    float sd = depthAt(suv); if (sd >= 0.99999) continue;',
    '    vec3 S = viewPos(suv, sd) - P; float l = length(S);',
    '    float w = 1.0 - smoothstep(radius * 0.4, radius * 1.0, l);',
    '    occ += max(0.0, dot(N, S / max(l, 1e-4)) - 0.22) * w;',
    '  }',
    '  occ = clamp(occ / 12.0 * strength * 2.4, 0.0, 0.6);',
    '  gl_FragColor = vec4(vec3(1.0 - occ), 1.0);',
    '}'
  ].join('\n');

  function init(renderer) {
    if (!renderer.capabilities.isWebGL2) { on = false; return false; }
    rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
    rt.depthTexture = new T.DepthTexture(4, 4); rt.depthTexture.type = T.FloatType;
    depthMat = new T.MeshBasicMaterial({ colorWrite: false });
    var mat = new T.ShaderMaterial({
      uniforms: { tDepth: { value: rt.depthTexture }, projInv: { value: new T.Matrix4() }, res: { value: new T.Vector2(4, 4) }, radius: { value: radius }, strength: { value: strength }, cnear: { value: 0.05 }, cfar: { value: 1500 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: frag, depthTest: false, depthWrite: false, transparent: true,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: T.ZeroFactor
    });
    mat.toneMapped = false;
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
    qscene = new T.Scene(); qscene.add(quad); qcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    return true;
  }

  function collect(root) {
    hideList = [];
    root.traverse(function (o) {
      if (o.isLine || o.isLineSegments || o.isSprite || o.isPoints || (o.userData && o.userData.overlay)) { hideList.push(o); return; }
      if (o.isMesh && o.material && (Array.isArray(o.material) ? o.material.some(function (m) { return m.transparent; }) : o.material.transparent)) hideList.push(o);
    });
  }
  function setSize(w, h) { if (!rt) return; scale = w * h > 4200000 ? 0.5 : 1; var W = Math.max(1, Math.round(w * scale)), H = Math.max(1, Math.round(h * scale)); rt.setSize(W, H); quad.material.uniforms.res.value.set(W, H); }
  function setLook(r, s) { radius = r; strength = s; if (quad) { quad.material.uniforms.radius.value = r; quad.material.uniforms.strength.value = s; } }
  function render(renderer, scene, camera, worldRoot) {
    if (!on || !rt || sceneOff) return;
    var vis = [], kids = scene.children, bg = scene.background, fog = scene.fog, ov = scene.overrideMaterial, ac = renderer.autoClear;
    kids.forEach(function (c) { if (c !== worldRoot && c.visible && !c.isLight) { vis.push(c); c.visible = false; } });
    var hidden = hideList.filter(function (o) { if (o.visible) { o.visible = false; return true; } return false; });
    scene.background = null; scene.fog = null; scene.overrideMaterial = depthMat;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
    scene.overrideMaterial = ov; scene.background = bg; scene.fog = fog;
    hidden.forEach(function (o) { o.visible = true; }); vis.forEach(function (c) { c.visible = true; });
    quad.material.uniforms.projInv.value.copy(camera.projectionMatrixInverse);
    renderer.autoClear = false; renderer.render(qscene, qcam); renderer.autoClear = ac;
  }
  return { init: init, collect: collect, setSize: setSize, setLook: setLook, render: render, setOn: function (v) { on = v && !!rt; }, setSceneOff: function (v) { sceneOff = !!v; }, isOn: function () { return on; } };
})();


;
window.Stage = (function () {
  'use strict';
  var T = THREE;
  var renderer, scene, camera, env, key, hemi, fill, rim, world, dirty = true, tweens = [], darkOn = false, explodeK = 0;
  var BG = { plant: new T.Color(0xE4E7E2), dark: new T.Color(0x0C1113) };

  function environment() {
    var s = new T.Scene();
    function grey(v, side) { var m = new T.MeshBasicMaterial({ side: side }); m.color.setScalar(v); return m; }
    s.add(new T.Mesh(new T.BoxGeometry(10, 6, 10), grey(0.2, T.BackSide)));
    var fl = new T.Mesh(new T.PlaneGeometry(10, 10), grey(0.08, T.DoubleSide)); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.9; s.add(fl);
    function panel(w, h, x, y, z, ry, rx, v) { var p = new T.Mesh(new T.PlaneGeometry(w, h), grey(v, T.DoubleSide)); p.position.set(x, y, z); p.rotation.set(rx || 0, ry || 0, 0); s.add(p); }
    [-1.8, 0, 1.8].forEach(function (z) { panel(6, 0.5, 0, 2.95, z, 0, Math.PI / 2, 4.2); });
    panel(3, 2.5, 4.9, 0.6, 1, -Math.PI / 2, 0, 2.2); panel(2, 1.6, -4.9, 0.6, 1.5, Math.PI / 2, 0, 0.9); panel(6, 0.25, 0, 0.2, -4.9, 0, 0, 1.4);
    var pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.035); pm.dispose();
    return rt.texture;
  }

  function init(canvas, opts) {
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    if (!renderer.getContext()) return false;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.25 : 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
    scene = new T.Scene(); scene.background = BG.plant.clone(); scene.fog = new T.Fog(BG.plant.getHex(), 16, 42);
    env = environment(); scene.environment = env;
    hemi = new T.HemisphereLight(0xffffff, 0xd2d6cf, 0.34); scene.add(hemi);
    fill = new T.DirectionalLight(0xdbe6ff, 0.3); scene.add(fill); scene.add(fill.target);
    rim = new T.DirectionalLight(0xffffff, 0.5); scene.add(rim); scene.add(rim.target);
    key = new T.DirectionalLight(0xfffaf2, 1.6); key.position.set(-2.5, 10, 4.5); key.castShadow = true;
    var sz = opts.mobile ? 1024 : 4096; key.shadow.mapSize.set(sz, sz);
    var c = key.shadow.camera; c.left = -10; c.right = 10; c.top = 7; c.bottom = -7; c.near = 1; c.far = 30;
    key.shadow.bias = -0.0003; key.shadow.normalBias = 0.018; key.shadow.radius = 4;
    scene.add(key); scene.add(key.target);
    camera = new T.PerspectiveCamera(34, 1, 0.05, 1500);
    if (window.AO) AO.init(renderer);
    return true;
  }

  var current = null;
  function focusScene(sc) {
    if (!sc || sc === current) return; current = sc;
    world.scenes.forEach(function (s) { s.root.visible = s === sc; });
    var c = sc.root.position.clone().add(new T.Vector3(sc.cx || 0, 0, sc.z0 || 0)), e = sc.size.w * 0.55;
    key.position.set(c.x - e * 0.45, e * 0.8 + 5, c.z + e * 0.5); key.target.position.copy(c);
    fill.position.set(c.x + e * 0.6, e * 0.4 + 2, c.z + e * 0.9); fill.target.position.copy(c);
    rim.position.set(c.x + e * 0.2, e * 0.6 + 3, c.z - e * 0.9); rim.target.position.copy(c);
    applyLook();
    camera.near = { lab: 0.05, pilot: 0.2, production: 0.35 }[sc.name] || 0.05; camera.far = { lab: 300, pilot: 900, production: 1500 }[sc.name] || 1500; camera.updateProjectionMatrix();
    if (window.AO && AO.setSceneOff) AO.setSceneOff(sc.name === 'lab');
    if (window.AO) AO.setLook({ lab: 0.3, pilot: 0.6, production: 1.3 }[sc.name] || 0.3, 0.9);
    key.shadow.radius = sc.name === 'lab' ? 9 : 7;
    var cam = key.shadow.camera; cam.left = -e; cam.right = e; cam.top = e * 0.7; cam.bottom = -e * 0.7; cam.far = e * 4 + 30; cam.updateProjectionMatrix();
    scene.fog.near = sc.size.w * 3; scene.fog.far = sc.size.w * 10;
    renderer.shadowMap.needsUpdate = true; dirty = true;
  }
  var backdrop = null, heroAO = false, heroHide = null;
  function makeBackdrop() {
    var u = world.units.filter(function (q) { return q.userData.unitId === 'hx-rack'; })[0]; if (!u) return null;
    var b = new T.Box3().setFromObject(u), c = document.createElement('canvas'); c.width = 4; c.height = 256; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#F7F9FA'); gr.addColorStop(0.7, '#EEF2F4'); gr.addColorStop(1, '#E6EBEE'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    var m = new T.Mesh(new T.PlaneGeometry(9, 4.2), new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }));
    m.position.set((b.min.x + b.max.x) / 2 + 1.2, b.min.y + 1.0, b.min.z - 0.012); m.userData.overlay = true; m.raycast = function () {}; m.visible = false; scene.add(m); return m;
  }
  function heroFog(on) {
    if (!current || current.name !== 'lab') on = false;
    if (on && !backdrop) backdrop = makeBackdrop();
    if (backdrop && backdrop.visible !== on) { backdrop.visible = on; dirty = true; }
    if (!heroHide) { heroHide = []; world.root.traverse(function (o) { if (o.userData.heroHide) heroHide.push(o); }); }
    heroHide.forEach(function (o) { if (o.visible === on) { o.visible = !on; dirty = true; } });
    if (window.AO) { if (on && AO.isOn()) { AO.setOn(false); dirty = true; } else if (!on && heroAO) { AO.setOn(true); dirty = true; } heroAO = on; }
  }
  function applyLook() { if (window.Look && current) { var L = Look.apply(current.name, darkOn, { renderer: renderer, scene: scene, hemi: hemi, key: key, fill: fill, rim: rim }); if (edgeMat) edgeMat.opacity = L.edges; } }
  function setWorld(w) { world = w; scene.add(w.root); w.root.updateMatrixWorld(true); if (window.Contact) Contact.add(w); if (window.Look) Look.prepare(w); if (window.AO) AO.collect(w.root); renderer.shadowMap.needsUpdate = true; dirty = true; }
  function resize(w, h) { renderer.setSize(w, h, false); if (window.AO) { var db = renderer.getDrawingBufferSize(new T.Vector2()); AO.setSize(db.x, db.y); } camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }
  function viewOffset(w, h, dx, dy) {
    if (dx || dy) camera.setViewOffset(w, h, dx, dy, w, h); else camera.clearViewOffset();
    dirty = true;
  }

  function tween(ms, step, done) {
    var t0 = performance.now();
    if (ms <= 0) { step(1); if (done) done(); dirty = true; return; }
    tweens.push({ t0: t0, ms: ms, step: step, done: done });
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tick(now) {
    if (!tweens.length) return false;
    tweens = tweens.filter(function (tw) {
      var t = Math.min(1, (now - tw.t0) / tw.ms); tw.step(ease(t));
      if (t >= 1) { if (tw.done) tw.done(); return false; }
      return true;
    });
    dirty = true; return true;
  }
  function render(now) {
    var moving = tick(now);
    if (moving && explodeK > 0 && explodeK < 1) renderer.shadowMap.needsUpdate = true;
    if (!dirty) return false;
    renderer.render(scene, camera); if (window.AO) AO.render(renderer, scene, camera, world && world.root); dirty = false; return true;
  }

  var parts = null;
  function collectParts() {
    parts = [];
    world.units.forEach(function (u) {
      if (u.parent && u.parent.userData && hasUnitAncestor(u.parent)) return;
      u.updateMatrixWorld(true);
      var cw = new T.Box3().setFromObject(u).getCenter(new T.Vector3()), meshes = [];
      u.traverse(function (o) { if (o.isMesh) meshes.push(o); });
      var entry = { unit: u, y0: u.position.y, items: [] };
      meshes.forEach(function (m) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        var c = m.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix4(m.matrix), cp = m.parent.worldToLocal(cw.clone());
        var d = c.sub(cp); d.y = Math.max(d.y, 0) * 1.4;
        entry.items.push({ m: m, p0: m.position.clone(), d: d.multiplyScalar(0.9) });
      });
      parts.push(entry);
    });
  }
  function hasUnitAncestor(o) { for (var p = o; p; p = p.parent) if (p.userData && p.userData.unitId) return true; return false; }
  function applyExplode(k) {
    explodeK = k;
    parts.forEach(function (e) {
      e.unit.position.y = e.y0 + 0.3 * k;
      e.items.forEach(function (it) { it.m.position.copy(it.p0).addScaledVector(it.d, k); });
    });
  }
  var explodeTo = 0, explodeTw = null, explodeEnd = null;
  function explode(on, ms) {
    if (!parts) collectParts();
    var from = explodeK, to = on ? 1 : 0; explodeTo = to;
    if (explodeTw) { tweens = tweens.filter(function (q) { return q !== explodeTw; }); explodeTw = null; }
    tween(ms, function (t) { applyExplode(from + (to - from) * t); }, function () { applyExplode(to); explodeTw = null; renderer.shadowMap.needsUpdate = true; if (explodeEnd) explodeEnd(to); });
    if (ms > 0) explodeTw = tweens[tweens.length - 1];
  }

  var edges = false, edgeMat = null;
  function lit() {
    var list = []; world.scenes.forEach(function (sc) { sc.root.children.forEach(function (c) { if (c !== sc.room) list.push(c); }); }); return list;
  }
  function buildEdges() {
    edges = true;
    var lm = edgeMat = new T.LineBasicMaterial({ color: 0x2FD6C1, transparent: true, opacity: 0.38, depthWrite: false }), cache = new Map();
    lit().forEach(function (c) {
      c.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || o.userData.edge || o.userData.overlay) return;
        var eg = cache.get(o.geometry); if (!eg) { eg = new T.EdgesGeometry(o.geometry, 28); cache.set(o.geometry, eg); }
        var l = new T.LineSegments(eg, lm); l.visible = false; l.renderOrder = 3; l.raycast = function () {};
        o.add(l); o.userData.edge = l;
      });
    });
    if (window.AO) AO.collect(world.root);
  }
  function dark(on) {
    if (!edges) buildEdges();
    darkOn = on;
    lit().forEach(function (u) { u.traverse(function (o) { if (o.isMesh && o.userData.edge) o.userData.edge.visible = on; }); });
    applyLook();
    if (window.Flow) window.Flow.setDark(on);
    renderer.shadowMap.needsUpdate = true; dirty = true;
  }

  var ray = new T.Raycaster(), ndc = new T.Vector2(); ray.params.Line.threshold = 0.002;
  function pick(x, y, w, h) {
    ndc.set(x / w * 2 - 1, -(y / h) * 2 + 1); ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(world.units, true);
    for (var i = 0; i < hits.length; i++) {
      var shown = true; for (var q = hits[i].object; q; q = q.parent) if (!q.visible) shown = false; if (!shown) continue;
      for (var o = hits[i].object; o; o = o.parent) if (o.userData.unitId) return o;
    }
    return null;
  }
  function project(v3, w, h) {
    var v = v3.clone().project(camera);
    return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, front: v.z < 1 };
  }

  return {
    init: init, setWorld: setWorld, focusScene: focusScene, heroFog: heroFog, resize: resize, viewOffset: viewOffset, render: render, tween: tween,
    explode: explode, dark: dark, pick: pick, project: project,
    get camera() { return camera; }, get scene() { return scene; }, get renderer() { return renderer; },
    invalidate: function () { dirty = true; }, shadows: function () { renderer.shadowMap.needsUpdate = true; dirty = true; },
    isDark: function () { return darkOn; }, isExploded: function () { return explodeK > 0.5; }, explodeTarget: function () { return explodeTo === 1; }, explodeMoving: function () { return !!explodeTw; }, onExplodeEnd: function (fn) { explodeEnd = fn; }
  };
})();


;
window.CameraRig = (function () {
  'use strict';
  var T = THREE, V = T.Vector3;
  var views = {}, sections = [], layout = { w: 1, h: 1, mobile: false }, focus = null, reduced = false, idle = true, tw = null;

  function ease(t) { return t * t * (3 - 2 * t); }
  function ease2(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function fit(box, dir, pad, fov) {
    var c = box.getCenter(new V()), vf = T.MathUtils.degToRad(fov || 34), asp = layout.w / layout.h;
    var tH = Math.tan(vf / 2) * asp * (layout.mobile ? 0.9 : 0.58), tV = Math.tan(vf / 2) * (layout.mobile ? 0.4 : 0.78);
    var f = dir.clone().normalize(), right = new V().crossVectors(new V(0, 1, 0), f).normalize(), up = new V().crossVectors(f, right), d = 0, p = new V();
    for (var i = 0; i < 8; i++) {
      p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
      d = Math.max(d, p.dot(f) + Math.abs(p.dot(right)) / tH, p.dot(f) + Math.abs(p.dot(up)) / tV);
    }
    return { pos: c.clone().addScaledVector(f, d * (pad || 1)), target: c };
  }
  function boxOf(o) {
    o.updateWorldMatrix(true, true); var b = new T.Box3(), v = new V();
    o.traverse(function (m) { var g = m.geometry, pa = g && g.attributes && g.attributes.position; if (!pa) return;
      for (var q = m; q && q !== o.parent; q = q.parent) if (q.userData.overlay || q.name === 'bench-glow') return;
      for (var i = 0; i < pa.count; i++) b.expandByPoint(v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld)); });
    return b;
  }

  var W = null;
  function compute(world) {
    W = world;
    var all = new T.Box3(); Object.keys(world.stages).forEach(function (k) { all.union(boxOf(world.stages[k])); });
    var cas = world.units.filter(function (u) { return u.userData.unitId === 'hx-rack'; })[0], cb = boxOf(cas), cc = cb.getCenter(new V());
    var near = layout.mobile ? 1.9 : 1;
    views.hero = { pos: new V(cc.x - 0.6, cc.y + 0.32, cc.z + 1.45 * near), target: new V(cc.x + 0.42, cc.y - 0.04, cc.z - 0.25), fov: 36 };
    var ac = all.getCenter(new V()), m = layout.mobile ? 1.6 : 1;
    var ob = all.clone(); ob.min.y = 0; ob.max.y = Math.min(ob.max.y, 2.3);
    views.overview = fit(ob, new V(layout.mobile ? 0.12 : 0.26, layout.mobile ? 0.8 : 0.52, 1), layout.mobile ? 1.1 : 0.94, 38); views.overview.fov = 38;
    Object.keys(world.stages).forEach(function (k) {
      var b = boxOf(world.stages[k]); b.min.y = Math.max(b.min.y, 0.6);
      var v = fit(b, world.stages[k].userData.viewDir || new V(0.3, 0.36, 1), 1.12, 34); v.target.y = Math.max(v.target.y, 1.05); v.fov = 34;
      var az = world.stages[k].userData.aisleZ;
      if (az != null && v.pos.z > az) { var d0 = v.pos.distanceTo(v.target), dir = v.pos.clone().sub(v.target).normalize(), d1 = Math.max(1.2, (az - v.target.z) / dir.z);
        v.pos = v.target.clone().addScaledVector(dir, d1); v.fov = Math.min(64, 2 * T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(17)) * d0 / d1))); }
      views[k] = v;
    });
    var sepB = new T.Box3(); ['rackA', 'column', 'rackB'].forEach(function (k) { if (world.stages[k]) sepB.union(boxOf(world.stages[k])); }); sepB.min.y = Math.max(sepB.min.y, 0.6);
    views.sep = fit(sepB, new V(0.42, 0.5, 1), 1.0, 36); views.sep.fov = 36; views.sep.target.y = Math.max(views.sep.target.y, 1.0);
    var lim = world.size.w / 2 - 0.6;
    views.next = { pos: new V(all.max.x + 1.0 * m, 4.6 + 0.8 * (m - 1), ac.z + 5.8 * m), target: new V(ac.x - 1.5, 0.6, ac.z - 0.5), fov: 38 };
    views.next.pos.x = Math.min(views.next.pos.x, lim);
    Object.keys(views).forEach(function (k) { views[k].scene = 'lab'; });
    plantViews(world);
  }
  function tag(v, scene, fov) { v.scene = scene; v.fov = fov || 34; return v; }
  function plantViews(world) {
    function sceneBox(name, line) {
      var b = new T.Box3(); world.units.forEach(function (u) { if (u.userData.scene === name && (!line || u.userData.staged)) b.union(boxOf(u)); }); return b;
    }
    function unitBox(id) { return boxOf(world.units.filter(function (u) { return u.userData.unitId === id; })[0]); }
    var bp = sceneBox('pilot', true), bq = sceneBox('production'), bl = sceneBox('production', true);
    function unitsBox(ids) { var b = new T.Box3(); ids.forEach(function (id) { b.union(unitBox(id)); }); return b; }
    var mob = layout.mobile;
    var rp = boxOf(world.byName.pilot.room), rq = boxOf(world.byName.production.room); rp.max.y = Math.min(rp.max.y, 3); rq.max.y = Math.min(rq.max.y, 6);
    views.pilot = tag(fit(rp, new V(-0.34, mob ? 0.95 : 0.6, 1), mob ? 1.0 : 0.74), 'pilot', 34);
    views['pilot-line'] = tag(fit(unitsBox(['p-prep', 'p-sx', 'p-clm', 'p-grp']), new V(-0.3, 0.85, 1), 0.95), 'pilot', 36);
    views['pilot-bay'] = tag(fit(unitsBox(['p-bay', 'p-recA', 'p-recB']), new V(0.3, 0.95, -0.85), 0.95), 'pilot', 36);
    views['pilot-fin'] = tag(fit(unitsBox(['p-solid', 'p-kiln', 'p-pack', 'p-qc']), new V(-0.45, 0.95, 1), 0.92), 'pilot', 36);
    views.prod = tag(fit(rq, new V(-0.55, mob ? 1.0 : 0.7, 1), mob ? 1.0 : 0.86), 'production', 30);
    views['prod-line'] = tag(fit(unitsBox(['q-prep', 'q-sx', 'q-clm', 'q-grp']), new V(-0.3, 0.85, 1), 0.95), 'production', 36);
    views['prod-bay'] = tag(fit(unitsBox(['q-bay', 'q-recA', 'q-recB']), new V(0.35, 1.05, 0.9), 0.95), 'production', 36);
    views['prod-fin'] = tag(fit(unitsBox(['q-solid', 'q-dryer', 'q-kiln', 'q-pack', 'q-qc']), new V(-0.45, 0.95, 1), 0.92), 'production', 36);
    views.strategy = tag(fit(bq, new V(0.05, 1.8, 0.7), 0.95), 'production');
    views.contact = tag(fit(bq, new V(-0.75, 0.6, 0.95), 0.9), 'production');
  }
  function offsets() {
    var w = layout.w, h = layout.h;
    if (document.body.classList.contains('roomview')) return [0, layout.mobile ? Math.round(h * 0.04) : 0];
    if (layout.mobile) return [0, Math.round(focus ? Math.max(0, h * 0.23 - 60) : h * 0.2)];
    if (!focus) return [Math.round(-w * 0.19), 0];
    var touring = document.body.classList.contains('touring') || document.body.classList.contains('focused') || document.body.classList.contains('roomview'), left = touring ? 0 : Math.min(w * 0.36, 500);
    var free = (left + (w - 340 - 90)) / 2; return [Math.round(w / 2 - free), 0];
  }
  function setLayout(w, h, mobile) {
    layout = { w: w, h: h, mobile: mobile };
    Stage.resize(w, h); offTo = offsets(); offCur = offTo.slice(); Stage.viewOffset(w, h, offCur[0], offCur[1]);
  }

  var offCur = null, offTo = null;
  function reOffset() { offTo = offsets(); if (reduced || !offCur) { offCur = offTo.slice(); Stage.viewOffset(layout.w, layout.h, offCur[0], offCur[1]); } }
  function stepOffset() {
    if (!offTo || !offCur || (offCur[0] === offTo[0] && offCur[1] === offTo[1])) return false;
    for (var i = 0; i < 2; i++) { var d = offTo[i] - offCur[i]; offCur[i] = Math.abs(d) < 1 ? offTo[i] : offCur[i] + d * 0.12; }
    Stage.viewOffset(layout.w, layout.h, Math.round(offCur[0]), Math.round(offCur[1])); return true;
  }
  function setSections(list) { sections = list; }
  function setReduced(on) { reduced = on; }

  function lerpView(a, b, t) {
    return { pos: a.pos.clone().lerp(b.pos, t), target: a.target.clone().lerp(b.target, t), fov: (a.fov || 34) + ((b.fov || 34) - (a.fov || 34)) * t, scene: b.scene };
  }

  function scrollView(y, vh) {
    var i = 0, mid = y + vh * 0.5;
    for (var k = 0; k < sections.length; k++) if (sections[k].top <= (reduced ? mid : y + 1)) i = k;
    var a = views[sections[i].view], nxt = sections[i + 1];
    if (reduced || !nxt) return { v: a, index: i };
    var span = nxt.top - sections[i].top, t = Math.min(1, Math.max(0, (y - sections[i].top) / span));
    var bt = ease(Math.min(1, Math.max(0, (t - 0.3) / 0.7)));
    var b = views[nxt.view];
    if (a.scene !== b.scene) return { v: bt < 0.5 ? a : b, index: i };
    return { v: bt === 0 ? a : lerpView(a, b, bt), index: i };
  }

  function apply(v, now) {
    var cam = Stage.camera, p = v.pos.clone();
    if (idle && !reduced && v === views.hero) { var s = now / 1000; p.x += Math.sin(s * 0.35) * 0.05; p.y += Math.sin(s * 0.5) * 0.015; }
    cam.position.copy(p); if (cam.fov !== v.fov) { cam.fov = v.fov || 34; cam.updateProjectionMatrix(); }
    cam.lookAt(v.target); Stage.invalidate();
  }
  function update(y, vh, now) {
    var s = scrollView(y, vh), v = s.v;
    if (focus) v = focusView();
    if (tw) {
      var t = Math.min(1, (now - tw.t0) / tw.ms), e = ease2(t), lv = lerpView(tw.from, v, e);
      lv.target = tw.from.target.clone().lerp(v.target, ease2(Math.min(1, t * 1.7)));
      v = lv;
      if (tw.arc) {
        var k = Math.sin(Math.PI * e) * tw.arc, back = v.pos.clone().sub(v.target).normalize();
        v.pos.addScaledVector(back, k); v.pos.y += k * 0.35;
      }
      if (t >= 1) tw = null;
    }
    apply(v, now); var gliding = stepOffset();
    var sv = sections[s.index] && sections[s.index].view;
    if (window.__laeOverhead) window.__laeOverhead(!!focus || sv !== 'prod-bay');
    if (window.__laeSigns) window.__laeSigns(!focus && !/^(feed|sep|bay|finish|qc|rackA|column|rackB|pilot-line|pilot-bay|prod-line|prod-bay)$/.test(sv || ''));
    return { index: s.index, scene: s.v.scene, animating: gliding || !!tw || (!reduced && idle && s.v === views.hero) };
  }

  function focusView() {
    var f = focus, d = new V(Math.sin(f.az) * Math.cos(f.el), Math.sin(f.el), Math.cos(f.az) * Math.cos(f.el));
    return { pos: f.target.clone().addScaledVector(d, f.dist), target: f.target, fov: 34 };
  }

  var ray = new T.Raycaster();
  function blocker(o, unit) {
    if (!o.isMesh || o.isSprite || o.userData.overlay || o.userData.partition) return false;
    var m = o.material; if (m && m.transparent && m.opacity < 0.12) return false;
    for (var q = o; q; q = q.parent) { if (!q.visible) return false; if (q === unit || q === unit.userData.host) return false; }
    return true;
  }
  function clearView(f, unit) {
    var best = null; ray.camera = Stage.camera;
    [f.el, 0.55, 0.8, 1.05].some(function (el) {
      var d = new V(Math.sin(f.az) * Math.cos(el), Math.sin(el), Math.cos(f.az) * Math.cos(el));
      ray.set(f.target, d); ray.far = f.dist + 0.3;
      var hit = ray.intersectObjects(Stage.scene.children, true).filter(function (h) { return h.distance > 0.05 && blocker(h.object, unit); })[0];
      if (!hit) { best = { el: el, dist: f.dist }; return true; }
      if (!best || hit.distance > best.hit) best = { el: el, dist: Math.max(1.1, hit.distance - 0.3), hit: hit.distance };
      return false;
    });
    f.el = best.el; f.dist = best.dist;
  }
  function visBox(o) { o.updateWorldMatrix(true, true); var b = new T.Box3(); o.traverseVisible(function (m) { if (m.isMesh) b.expandByObject(m); }); return b.isEmpty() ? boxOf(o) : b; }

  var CAM_HINT = { 'q-recA': { el: 0.78 }, 'q-recB': { el: 0.62 }, 'q-solid': { el: 0.62, azOff: -0.55 }, 'q-ed': { mel: 0.14 }, 'q-rdx': { mel: 0.14 }, 'p-solid': { el: 0.5 },
    'p-clm': { el: 0.5 }, 'q-grp': { el: 0.5, azOff: 0.15 } };
  function focusOn(unit, now, step) {
    var b = visBox(unit), r = b.getBoundingSphere(new T.Sphere()).radius;
    var cam = Stage.camera, from = { pos: cam.position.clone(), target: cam.getWorldDirection(new V()).multiplyScalar(3).add(cam.position), fov: cam.fov };
    var sz = b.getSize(new V()), rr = Math.min(r, Math.max(sz.x, sz.z) * 0.34 + sz.y * 0.16); if (layout.mobile) rr = Math.max(rr, sz.y * 0.42);
    var vf = T.MathUtils.degToRad(34), dist = Math.max(layout.mobile ? 2.2 : 1.8, rr / Math.sin(vf / 2) * (layout.mobile ? 2.5 : layout.w < 1000 ? 1.8 : 1.45));
    var fr = new V(0, 0, 1).applyQuaternion(unit.getWorldQuaternion(new T.Quaternion())), az = Math.atan2(fr.x, fr.z) + (unit.userData.azOff != null ? unit.userData.azOff : 0.38);
    var hint = CAM_HINT[unit.userData.unitId] || {}; if (hint.azOff != null) az = Math.atan2(fr.x, fr.z) + hint.azOff;
    var el0 = layout.mobile && hint.mel != null ? hint.mel : hint.el != null ? hint.el : 0.32;
    var was = focus; uncut(); focus = { target: b.getCenter(new V()), dist: dist, az: az, el: el0 }; clearView(focus, unit); cutaway(unit, focus); focus.home = [focus.az, focus.el, focus.dist];
    if (was && step) from = { pos: cam.position.clone(), target: was.target.clone(), fov: cam.fov };
    reOffset();
    tw = reduced ? null : { from: from, t0: now, ms: step ? 1500 : 900, arc: step ? Math.min(6, Math.max(0.4, from.pos.distanceTo(focus.target) * 0.18)) : 0 };
  }

  var cut = [];
  function cutaway(unit, f) {
    var sc = unit.userData.scene; if (!W || !sc || sc === 'lab') return;
    var d = new V(Math.sin(f.az) * Math.cos(f.el), Math.sin(f.el), Math.cos(f.az) * Math.cos(f.el)), pos = f.target.clone().addScaledVector(d, f.dist);
    var cam = new T.PerspectiveCamera(40, layout.w / layout.h, 0.2, 2000); cam.position.copy(pos); cam.lookAt(f.target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    var fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), ub = boxOf(unit);
    W.units.forEach(function (u) {
      if (u === unit || u.userData.scene !== sc || !u.visible || u.userData.proxy) return;
      var b = boxOf(u), c = b.getCenter(new V());
      if (!fr.intersectsBox(b) || ub.intersectsBox(b)) return;
      var along = c.clone().sub(pos).dot(d.clone().negate()), tgt = f.dist;
      if (along > 0 && along < tgt - 1.0 && c.clone().sub(f.target).dot(d) > 0.8) { u.visible = false; if (u.userData.contact) u.userData.contact.visible = false; cut.push(u); }
    });
    if (cut.length && Stage.shadows) Stage.shadows();
  }
  function uncut() { if (!cut.length) return; cut.forEach(function (u) { u.visible = true; if (u.userData.contact) u.userData.contact.visible = true; }); cut = []; if (Stage.shadows) Stage.shadows(); }

  function view(target, dist, az, el, now) {
    var cam = Stage.camera, from = { pos: cam.position.clone(), target: cam.getWorldDirection(new V()).multiplyScalar(3).add(cam.position), fov: cam.fov };
    focus = { target: target.clone(), dist: dist, az: az, el: el }; reOffset();
    tw = reduced ? null : { from: from, t0: now, ms: 1200, arc: 0 };
  }
  function unfocus(now) {
    uncut();
    if (!focus) return;
    var cam = Stage.camera; var from = focusView(); focus = null; reOffset();
    tw = reduced ? null : { from: { pos: cam.position.clone(), target: from.target, fov: cam.fov }, t0: now, ms: 900 };
  }
  function orbit(dx, dy) {
    if (!focus) return;
    focus.az -= dx * 0.008; focus.el = Math.min(1.2, Math.max(0.2, focus.el + dy * 0.006)); Stage.invalidate();
  }

  function zoom(k) {
    if (!focus) return false; if (!focus.d0) focus.d0 = focus.dist;
    focus.dist = Math.min(focus.d0 * 2.2, Math.max(focus.d0 * 0.45, focus.dist * k)); Stage.invalidate(); return true;
  }
  function home() { if (!focus || !focus.home) return false; focus.az = focus.home[0]; focus.el = focus.home[1]; focus.dist = focus.home[2]; Stage.invalidate(); return true; }

  return { boxOf: boxOf,
    view: view, compute: compute, setLayout: setLayout, setSections: setSections, setReduced: setReduced, update: update,
    focusOn: focusOn, unfocus: unfocus, orbit: orbit, zoom: zoom, home: home, focused: function () { return !!focus; },
    focusState: function () { return focus && { az: focus.az, el: focus.el, dist: focus.dist }; },
    setIdle: function (on) { idle = on; }, views: views
  };
})();


;
(function () {
  'use strict';
  var T = THREE, D = window.LAE_DATA, doc = document, root = doc.documentElement;
  var canvas = doc.getElementById('gl'), pinLayer = doc.getElementById('pins'), card = doc.getElementById('card');
  var mqMobile = window.matchMedia('(max-width: 760px)'), mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motionPref = null, world = null, sections = [], current = -1, selected = null, ring = null, lastFocus = null, selectedId = null, stats = { frames: 0, ms: 0 };

  function reduced() { return motionPref == null ? mqReduce.matches : !motionPref; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function phaseOf(info) { return info && info.phase ? D.phases.filter(function (p) { return p.id === info.phase; })[0] : null; }
  var SEP = { rackA: 1, column: 1, rackB: 1 };

  function unitButtons(test) {
    return Object.keys(D.units).filter(function (k) { return test(D.units[k]); })
      .map(function (k) { return '<li><button type="button" data-unit="' + k + '">' + esc(D.units[k].name) + '</button></li>'; }).join('');
  }

  function visibleIn(info, view) {
    if (info.views && info.views.indexOf(view) >= 0) return true;
    if (info.scene === 'pilot' || info.scene === 'production') {
      var pre = info.scene === 'pilot' ? 'pilot' : 'prod'; if (view.indexOf(pre) !== 0) return false;
      var sub = view.slice(pre.length), st = info.stage, mod = /-(ed|rdx)$/.test(info.id || '');
      if (sub === '') return /-(prep|sx|bay|solid|qc)$/.test(info.id || '');
      if (sub === '-line') return st === 'feed' || !!SEP[st];
      if (sub === '-bay') return st === 'bay';
      return !mod;
    }
    if (view === 'sep') return !!SEP[info.stage];
    return info.stage === view;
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
    var rv = doc.querySelector('#lab .room-views'); if (rv && !rv.dataset.on) { rv.dataset.on = 1; rv.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { roomView(b.dataset.room); }); }); }
    ['pilot', 'production'].forEach(function (k) {
      doc.querySelectorAll('[data-units="' + k + '"]').forEach(function (el) { el.innerHTML = unitButtons(function (u) { return u.scene === k; }); });
    });
    doc.getElementById('fallback-list').innerHTML = D.phases.map(function (p) { return '<li><b>' + esc(p.name) + '</b> ' + esc(p.text) + '</li>'; }).join('');
  }

  var pins = [];
  function makePins() {
    world.units.forEach(function (u) {
      var id = u.userData.unitId, info = D.units[id], p_nm; if (!info) return;
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'pin'; b.dataset.unit = id;
      b.setAttribute('aria-label', info.name + ', open details'); var nm = info.short || info.name; p_nm = nm;
      b.innerHTML = '<span class="dot"></span><span class="name">' + esc(nm) + '</span>';
      pinLayer.appendChild(b); pins.push({ el: b, obj: u, info: info, label: p_nm });
    });
    var PH = [['feed', 'feed', 'Feed preparation'], ['rackB', 'sep', 'Extraction and separation'], ['bay', 'bay', 'Modular ED / RDX bay'], ['finish', 'finish', 'Recovery and finishing'], ['qc', 'qc', 'Quality control']];
    PH.forEach(function (q) {
      var obj = world.stages[q[0]]; if (!obj) return; var b = doc.createElement('button');
      b.type = 'button'; b.className = 'pin pin-stage'; b.dataset.goto = q[1];
      var first = Object.keys(D.units).filter(function (k) { return D.units[k].scene === 'lab' && D.units[k].stage === q[0]; })[0]; if (first) b.dataset.first = first; b.setAttribute('aria-label', q[2] + ', go to this part of the Lab');
      b.innerHTML = '<span class="num" aria-hidden="true"></span><span class="name">' + esc(q[2]) + '</span>';
      pinLayer.appendChild(b); pins.push({ el: b, obj: obj, info: null, label: q[2] });
    });
  }
  function placePins() {
    var view = sections[current] ? sections[current].view : 'hero', w = canvas.clientWidth, h = canvas.clientHeight;
    var pe = sections[current] && sections[current].el.querySelector('.panel'), panel = pe ? pe.getBoundingClientRect() : null;
    if (panel && (panel.bottom < 0 || panel.top > h)) panel = null;
    var cr = card.hidden ? null : card.getBoundingClientRect();
    var keep = [].map.call(doc.querySelectorAll('.tools, .rail'), function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width && r.height; });
    var hdr = doc.querySelector('header.top'), hdrB = hdr ? hdr.getBoundingClientRect().bottom : 60;
    pins.forEach(function (p) {
      var show = !CameraRig.focused() && !roomOn && (p.info ? view !== 'overview' && visibleIn(p.info, view) : view === 'overview');
      if (selected && p.obj === selected) show = true;
      if (!show) { p.el.hidden = true; return; }
      var b = p.info ? new T.Box3().setFromObject(p.obj) : CameraRig.boxOf(p.obj), c = b.getCenter(new T.Vector3()); c.y = b.max.y + 0.04;
      var s = Stage.project(c, w, h), ymin = p.info ? Math.max(w < 760 ? 112 : 140, /^(pilot|prod)/.test(view) ? hdrB + 72 : 0) : 90;
      if (s.front && s.y < ymin) { c.y = (b.min.y + b.max.y) / 2; s = Stage.project(c, w, h); }
      p.el.hidden = !s.front || s.x < 0 || s.x > w - 40 || s.y < ymin || s.y > h;
      if (!p.el.hidden && panel && s.x > panel.left - 8 && s.x < panel.right + 8 && s.y > panel.top - 60 && s.y < panel.bottom + 8) p.el.hidden = true;
      var kr = keep.filter(function (r) { return s.x > r.left - 64 && s.x < r.right + 24 && s.y > r.top - 40 && s.y < r.bottom + 44; })[0];
      if (!p.el.hidden && kr) { if (p.info) p.el.hidden = true; else s = { x: kr.left - 72, y: s.y, front: true }; }
      if (!p.el.hidden && cr && s.x > cr.left - 8 && s.x < cr.right + 8 && s.y > cr.top - 60 && s.y < cr.bottom + 8) p.el.hidden = true;
      p.el.style.transform = 'translate(' + Math.round(s.x) + 'px,' + Math.round(s.y) + 'px)';
      p.el.classList.toggle('pin-flip', s.x > w - 260);
      p.sx = s.x; p.sy = s.y;
    });

    var shown = pins.filter(function (p) { return !p.el.hidden && p.info; }).sort(function (a, b) { return a.sy - b.sy; }), boxes = [];
    shown.forEach(function (p) {
      var n = p.el.querySelector('.name'), wd = ((p.label || p.info.name).length * 6.6 + 40), flip = p.el.classList.contains('pin-flip');
      var bx = { x0: flip ? p.sx - wd : p.sx - 12, x1: flip ? p.sx + 12 : p.sx + wd, y0: p.sy - 70, y1: p.sy - 34 };
      var hit = boxes.some(function (o) { return bx.x0 < o.x1 && bx.x1 > o.x0 && bx.y0 < o.y1 && bx.y1 > o.y0; });
      p.el.classList.toggle('pin-quiet', hit && !(selected && p.obj === selected)); if (!hit) boxes.push(bx);
    });
    var stg = pins.filter(function (p) { return !p.el.hidden && !p.info; }).sort(function (a, b) { return a.sy - b.sy; }), sb = [];
    var dots = stg.map(function (q) { return { q: q, x0: q.sx - 10, x1: q.sx + 10, y0: q.sy - 9, y1: q.sy + 9 }; }), blocks = keep.concat(panel ? [panel] : [], cr ? [cr] : []);
    function clash(b, me) { return dots.some(function (o) { return o.q !== me && b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0; }) || sb.some(function (o) { return b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0; }) || (blocks.some(function (r) { return b.x1 > r.left - 8 && b.x0 < r.right + 8 && b.y1 > r.top - 8 && b.y0 < r.bottom + 8; })); }
    stg.forEach(function (p) {
      var wd = p.label.length * 7.0 + 26, right = { x0: p.sx + 12, x1: p.sx + wd, y0: p.sy - 9, y1: p.sy + 9 }, left = { x0: p.sx - wd, x1: p.sx - 12, y0: p.sy - 9, y1: p.sy + 9 };
      var useLeft = clash(right, p) && !clash(left, p), quiet = clash(right, p) && clash(left, p);
      p.el.classList.toggle('pin-flip', useLeft); p.el.classList.toggle('pin-quiet', quiet);
      sb.push(quiet ? { x0: p.sx - 11, x1: p.sx + 11, y0: p.sy - 13, y1: p.sy + 13 } : useLeft ? left : right);
    });
  }

  function makeRing(b) {
    var w = b.max.x - b.min.x + 0.06, d = b.max.z - b.min.z + 0.06, sh = new T.Shape(), hole = new T.Path(), t = 0.014;
    sh.moveTo(-w / 2, -d / 2); sh.lineTo(w / 2, -d / 2); sh.lineTo(w / 2, d / 2); sh.lineTo(-w / 2, d / 2);
    hole.moveTo(-w / 2 + t, -d / 2 + t); hole.lineTo(-w / 2 + t, d / 2 - t); hole.lineTo(w / 2 - t, d / 2 - t); hole.lineTo(w / 2 - t, -d / 2 + t); sh.holes.push(hole);
    var m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: 0x01A592, depthTest: false, transparent: true }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 10; m.position.set((b.min.x + b.max.x) / 2, b.min.y + 0.004, (b.min.z + b.max.z) / 2);
    return m;
  }

  var signs = null;
  function showSigns(on) {
    if (!world) return;
    if (!signs) { signs = []; world.root.traverse(function (o) { if (o.userData.sign) signs.push(o); }); }
    var plant = signs.filter(function (o) { return o.getWorldPosition(new THREE.Vector3()).x > 40; });
    if (!plant.length || plant.every(function (o) { return o.visible === on; })) return;
    plant.forEach(function (o) { o.visible = on; }); Stage.shadows();
  }
  window.__laeSigns = showSigns;

  var plates = null;
  function showPlates(keep) {
    if (!plates) { plates = []; world.root.traverse(function (o) { if (o.userData.plate) plates.push(o); }); }
    plates.forEach(function (p) { var mine = false; for (var q = p.parent; q; q = q.parent) if (q === keep) mine = true; p.visible = !keep || mine; });
  }

  var SCALE = {
    lab: 'Lab · proof of concept on the bench: glassware you can see into, one illustrative timeline, no equipment control.',
    pilot: 'Pilot · a process-validation skid line: framed skids, sampling and quality-control points, service access.',
    production: 'Production · a continuous plant: long equipment trains, walkways, stairs, pipe racks and maintenance access.'
  };
  var optState = { route: 'parallel', stream: 'A' };
  var STREAM_NOTE = {
    A: 'Shown now: Group A. Lit from the Group A feed at the inlet selector, through the bay, to the outlet diverter and into the Group A receivers only. The Group B branch stays unlit.',
    B: 'Shown now: Group B. Lit from the Group B feed at the inlet selector, through the bay, to the outlet diverter and into the Group B receivers only. The Group A branch stays unlit.' };
  function ioText(info) {
    var id = info.id || '', g = optState.stream, o = g === 'A' ? 'B' : 'A', base = SCALE[info.scene] || '';
    if (!/(-bay|-ed|-rdx|-recA|-recB|branch-[ab]-receivers)$/.test(id)) return base;
    if (window.PlantLAE && PlantLAE.lit && !PlantLAE.lit()) return base + ' Selected: Group ' + g + ' stream; highlight hidden now (Process flow is off or the view is exploded).';
    if (/-rec[AB]$/.test(id)) { var mine = id.slice(-1); return base + (mine === g ? ' Shown now: lit, receiving the Group ' + g + ' stream.' : ' Shown now: not lit; the Group ' + g + ' stream is selected.'); }
    return base + ' Shown now: Group ' + g + ' stream, lit to the Group ' + g + ' receivers; Group ' + o + ' branch not lit.';
  }
  function setStream(v) { optState.stream = v; if (window.PlantLAE) PlantLAE.setStream(v);
    doc.querySelectorAll('[data-stream]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.stream === v); });
    doc.querySelectorAll('.stream-note').forEach(function (n) { var off = window.PlantLAE && PlantLAE.lit && !PlantLAE.lit();
      n.textContent = off ? 'Selected: Group ' + v + '. Highlight hidden now: Process flow is off (or the view is exploded), so no stream is lit. The bay route stays as a faint dashed diagram.' : STREAM_NOTE[v]; });
    if (!card.hidden && selected) { var si = D.units[selected.userData.unitId]; if (si) card.querySelector('.io').textContent = ioText(si); } }
  function setRoute(v) { optState.route = v; LabApparatus.setRoute(v); if (window.PlantLAE) PlantLAE.setRoute(v);
    doc.querySelectorAll('[data-route]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.route === v); }); }
  function setOptions(info) {
    var box = card.querySelector('.opts'); if (!box) { box = doc.createElement('div'); box.className = 'opts'; card.querySelector('.role').after(box); }
    var o = info.options; box.hidden = !o; if (!o) { box.innerHTML = ''; return; }
    box.innerHTML = '<span>' + esc(o.label) + ':</span>' + o.choices.map(function (c) { return '<button type="button" data-opt="' + c[0] + '" aria-pressed="' + (optState[o.set] === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('');
    box.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () {
      optState[o.set] = b.dataset.opt; setRoute(b.dataset.opt);
      box.querySelectorAll('button').forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); Stage.shadows && Stage.shadows(); kick(); }); });
  }

  function roomView(kind) {
    var lab = world.byName.lab, b = CameraRig.boxOf(lab.root), c = b.getCenter(new T.Vector3()), sz = b.getSize(new T.Vector3());
    if (selected) closeCard(); doc.body.classList.add('roomview');
    var span = Math.max(sz.x, sz.z), mob = window.innerWidth < 760;
    if (kind === 'top') CameraRig.view(new T.Vector3(c.x, 0.9, c.z + 0.3), span * (mob ? 3.7 : 2.05), 0, 1.5, performance.now());
    else CameraRig.view(new T.Vector3(c.x, 1.1, c.z), span * (mob ? 3.0 : 1.35), 0, 0.22, performance.now());
    roomOn = true; doc.body.classList.add('roomview'); exitBtn().hidden = false; exitBtn().textContent = (kind === 'top' ? 'Top' : 'Front') + ' view · back to the Lab'; kick();
  }
  var exitEl = null;
  function exitBtn() {
    if (!exitEl) { exitEl = doc.createElement('button'); exitEl.type = 'button'; exitEl.className = 'room-exit'; exitEl.hidden = true; doc.body.appendChild(exitEl);
      exitEl.addEventListener('click', function () { leaveRoom(performance.now()); }); }
    return exitEl;
  }
  function leaveRoom(now) { roomOn = false; doc.body.classList.remove('roomview'); exitBtn().hidden = true; CameraRig.unfocus(now); kick(); }
  var roomOn = false;
  window.__laeRoom = roomView;
  window.__laeOpt = function (set, v) { var b = card.querySelector('.opts button[data-opt="' + v + '"]'); if (b && !card.hidden) { b.click(); return; } optState[set] = v; if (set === 'stream') setStream(v); else setRoute(v); Stage.shadows && Stage.shadows(); kick(); };
  function select(id, from) {
    var u = world.units.filter(function (x) { return x.userData.unitId === id; })[0], info = D.units[id]; if (!u || !info) return; syncRail(id);
    if (ring) { Stage.scene.remove(ring); ring.geometry.dispose(); }
    var ph = phaseOf(info);
    selected = u; var ub = new T.Box3().setFromObject(u); ring = makeRing(ub); Stage.scene.add(ring);
    var where = { lab: 'Lab', pilot: 'Pilot', production: 'Production' }[info.scene];
    card.querySelector('.kicker').textContent = where + ' · ' + (ph ? ph.name : info.scene === 'lab' ? 'Lab services' : 'Plant services');
    setOptions(info);
    card.querySelector('.io').textContent = ioText(info);
    card.querySelector('.ev .tag').textContent = info.evidence || '';
    card.querySelector('h3').textContent = info.name;
    card.querySelector('.role').textContent = info.role;
    card.querySelector('.size').textContent = 'Generic equipment drawing for illustration. Not an LAE design.';
    card.hidden = false; lastFocus = from || doc.activeElement; selectedId = id; doc.body.classList.add('focused');
    showPlates(u); if (window.AO) AO.setOn(false);
    CameraRig.focusOn(u, performance.now(), !!tour); if (!tour) card.querySelector('.close').focus();
    kick();
  }

  var tour = null, DWELL = 5200;
  function stepLabel(id) { var ph = phaseOf(D.units[id]); return ph ? ph.name : 'Services'; }
  function syncRail(id) {
    var u = id && D.units[id], el = u && doc.querySelector('.rail a[data-scene="' + u.scene + '"]');
    doc.querySelectorAll('.rail a').forEach(function (a) { a.classList.toggle('tour-at', !!el && a === el); });
  }
  function tourShow() {
    clearTimeout(tour.timer); var id = tour.ids[tour.i];
    select(id, doc.getElementById('t-tour'));
    var nav = card.querySelector('.tour-nav'); nav.hidden = false;
    card.querySelector('.tour-n').textContent = 'Walk-through · ' + stepLabel(id);
    card.querySelector('.tour-steps').innerHTML = tour.ids.map(function (k, i) {
      var gap = i > 0 && stepLabel(k) !== stepLabel(tour.ids[i - 1]);
      return '<i class="' + (i < tour.i ? 'done' : i === tour.i ? 'at' : '') + (gap ? ' gap' : '') + '"></i>';
    }).join('');
    var pb = card.querySelector('[data-tour="pause"]'), rd = reduced(); setPressed(pb, tour.paused, ['Pause', 'Play']);
    pb.hidden = false; pb.disabled = rd; pb.setAttribute('aria-disabled', rd ? 'true' : 'false'); if (rd) pb.removeAttribute('aria-pressed'); var why = card.querySelector('.tour-why'); if (why) why.hidden = !rd;
    if (rd) { pb.textContent = 'Auto-play off'; pb.title = 'Not available while Motion is off: steps advance only with Next, Prev or the arrow keys.'; } else pb.removeAttribute('title');
    syncRail(id);
    if (!reduced() && !tour.paused && tour.i < tour.ids.length - 1) tour.timer = setTimeout(function () { tourStep(1); }, DWELL);
  }
  function tourStep(d) { if (!tour) return; tour.i = Math.min(tour.ids.length - 1, Math.max(0, tour.i + d)); tourShow(); }
  function tourGo(i) { if (!tour) return; tour.i = i; tourShow(); }
  function tourPause() { if (!tour || reduced()) return; tour.paused = !tour.paused; tourShow(); }
  function tourStart() {
    var scene = (world.byName[lastScene] || {}).name || 'lab';
    var ids = (D.tour[scene] || []).filter(function (k) { return D.units[k] && world.units.some(function (u) { return u.userData.unitId === k; }); });
    if (!ids.length) return;
    tour = { ids: ids, i: 0, timer: 0, paused: false }; doc.body.classList.add('touring'); setPressed(doc.getElementById('t-tour'), true, ['Walk through', 'Stop walk']); tourShow();
  }
  function tourStop() {
    if (!tour) return; clearTimeout(tour.timer); tour = null; syncRail(null); doc.body.classList.remove('touring');
    card.querySelector('.tour-nav').hidden = true; setPressed(doc.getElementById('t-tour'), false, ['Walk through', 'Stop walk']);
  }

  function closeCard() { doc.body.classList.remove('focused');
    if (card.hidden) return;
    tourStop();
    card.hidden = true; selected = null;
    if (ring) { Stage.scene.remove(ring); ring.geometry.dispose(); ring = null; }
    showPlates(null); syncRail(null); if (window.AO) AO.setOn(true);
    CameraRig.unfocus(performance.now());
    var back = lastFocus, uid = selectedId, t0 = performance.now();
    function shown(el) { return el && doc.contains(el) && !el.hidden && el.getClientRects().length > 0; }
    function target(late) {
      if (shown(back)) return back;
      var pin = uid && pinLayer.querySelector('.pin[data-unit="' + uid + '"]:not([hidden])'); if (shown(pin)) return pin;
      if (!late) return null;
      var sec = sections[current] && sections[current].el, btn = sec && uid && sec.querySelector('[data-unit="' + uid + '"]'); return shown(btn) ? btn : null;
    }
    var set = null;
    (function refocus() {
      var a = doc.activeElement, idle = !a || a === doc.body || card.contains(a) || !shown(a) || a === set, el = target(performance.now() - t0 > 2500);
      if (!idle) return;
      if (el && el !== a && el.focus) { el.focus({ preventScroll: true }); set = el; }
      if (performance.now() - t0 < 4500 && card.hidden) setTimeout(refocus, 60);
    })();
    kick();
  }

  function camCmd(c) { var ok = c === 'in' ? CameraRig.zoom(1 / 1.2) : c === 'out' ? CameraRig.zoom(1.2) : c === 'home' ? CameraRig.home() : (CameraRig.orbit(c === 'left' ? 40 : -40, 0), CameraRig.focused()); kick(); return ok; }

  function setPressed(btn, on, labels) { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); if (labels) btn.textContent = on ? labels[1] : labels[0]; }
  function wireControls() {
    var bFlow = doc.getElementById('t-flow'), bDark = doc.getElementById('t-dark'), bExp = doc.getElementById('t-explode'), bMotion = doc.getElementById('t-motion'), bReset = doc.getElementById('t-reset');
    function syncFlow() { var on = flowOn && !Stage.explodeTarget() && !Stage.explodeMoving() && !exploding;
      Flow.setOn(on); LabApparatus.setFlow(on); if (window.PlantLAE && PlantLAE.setLit) PlantLAE.setLit(on); if (Stage.shadows) Stage.shadows(); doc.querySelectorAll('.stream-note').length && setStream(optState.stream); }
    Stage.onExplodeEnd(function () { syncFlow(); kick(); });
    bFlow.addEventListener('click', function () { flowOn = !flowOn; setPressed(bFlow, flowOn); syncFlow(); kick(); });
    bDark.addEventListener('click', function () { var on = !Stage.isDark(); dissolve(); Stage.dark(on); setPressed(bDark, on); root.classList.toggle('dark', on); kick(); });
    bExp.addEventListener('click', function () { var on = !Stage.explodeTarget(); exploding = on; Stage.explode(on, reduced() ? 0 : 1100); setPressed(bExp, on, ['Explode', 'Reassemble']); syncFlow(); if (ring) closeCard(); kick(); });
    bMotion.addEventListener('click', function () { motionPref = reduced(); applyMotion(); });
    var bWalls = doc.getElementById('t-walls');
    function setWalls(on) { LAEWalls.set(on); bWalls.setAttribute('aria-pressed', on ? 'false' : 'true'); bWalls.textContent = on ? 'Hide walls' : 'Show walls'; kick(); }
    bWalls.addEventListener('click', function () { setWalls(!LAEWalls.shown()); });
    bReset.addEventListener('click', function () {
      tourStop(); closeCard(); setWalls(true); Stage.explode(false, 0); setPressed(bExp, false, ['Explode', 'Reassemble']); exploding = false; syncFlow();
      if (Stage.isDark()) { Stage.dark(false); setPressed(bDark, false); root.classList.remove('dark'); }
      window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); kick();
    });
    doc.getElementById('t-tour').addEventListener('click', function () { if (tour) closeCard(); else tourStart(); });
    doc.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-tour]');
      if (tb) {
        var a = tb.dataset.tour;
        if (a === 'stop') closeCard(); else if (a === 'pause') tourPause(); else if (a === 'reset') tourGo(0); else tourStep(a === 'next' ? 1 : -1);
        return;
      }
      var cb = e.target.closest('[data-cam]'); if (cb) { camCmd(cb.dataset.cam); return; }
      var rp = e.target.closest('[data-route]'); if (rp) { window.__laeOpt('route', rp.dataset.route); return; }
      var sp = e.target.closest('[data-stream]'); if (sp) { window.__laeOpt('stream', sp.dataset.stream); return; }
      var t = e.target.closest('[data-unit],[data-goto],.close'); if (!t) return;
      if (t.classList.contains('close')) return closeCard();
      if (tour && t.dataset.unit) tourStop();
      if (t.dataset.goto) { var s = doc.querySelector('[data-view="' + t.dataset.goto + '"]'); s.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); var first = t.dataset.first; if (first) setTimeout(function () { select(first, t); }, reduced() ? 400 : 1400); return; }
      select(t.dataset.unit, t);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeCard(); if (roomOn) leaveRoom(performance.now()); }
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '');
      var mod = e.ctrlKey || e.metaKey || e.altKey;
      if (!typing && !mod && !roomOn && CameraRig.focused() && (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_')) { e.preventDefault(); camCmd(e.key === '-' || e.key === '_' ? 'out' : 'in'); }
      if (!typing && !mod && !roomOn && !tour && CameraRig.focused() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.target && e.target.closest && e.target.closest('.celltab'))) { e.preventDefault(); camCmd(e.key === 'ArrowRight' ? 'right' : 'left'); }
      if (tour && !(e.ctrlKey || e.metaKey || e.altKey) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); tourStep(e.key === 'ArrowRight' ? 1 : -1); }
      if (tour && e.key === ' ' && e.target === doc.body) { e.preventDefault(); tourPause(); }
    });
    canvas.addEventListener('wheel', function (e) { if (!CameraRig.focused() || roomOn || e.ctrlKey) return; e.preventDefault(); CameraRig.zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); kick(); }, { passive: false });
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; });
    window.addEventListener('pointermove', function (e) {
      if (!drag || !CameraRig.focused()) return;
      CameraRig.orbit(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; kick();
    });
    window.addEventListener('pointerup', function (e) {
      if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5 && e.target === canvas) {
        var r = canvas.getBoundingClientRect(), u = Stage.pick(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
        if (u) select(u.userData.unitId, canvas); else closeCard();
      }
      drag = null;
    });
  }
  function applyMotion() {
    var r = reduced(); root.classList.toggle('reduced', r); CameraRig.setReduced(r);
    var b = doc.getElementById('t-motion'); b.textContent = r ? 'Motion off' : 'Motion on'; b.setAttribute('aria-pressed', r ? 'false' : 'true');
    if (tour) { clearTimeout(tour.timer); if (r) tour.paused = false; tourShow(); }
    kick();
  }

  function measure() {
    var mobile = mqMobile.matches;
    CameraRig.setLayout(canvas.clientWidth, canvas.clientHeight, mobile);
    CameraRig.compute(world);
    sections = Array.prototype.map.call(doc.querySelectorAll('section[data-view]'), function (el) { return { view: el.dataset.view, top: el.offsetTop, el: el }; });
    CameraRig.setSections(sections); kick();
  }
  var lastScene = null, cutTimer = 0, SCENE_NAME = { lab: 'Lab · bench scale', pilot: 'Pilot · skid scale', production: 'Production · plant scale' };
  function sceneCut(name) {
    var f = doc.getElementById('cut'), chip = doc.getElementById('scene-chip');
    chip.textContent = SCENE_NAME[name] || ''; chip.classList.add('on'); clearTimeout(cutTimer);
    cutTimer = setTimeout(function () { chip.classList.remove('on'); }, 1800);
    if (reduced()) return;
    f.classList.remove('fade'); void f.offsetWidth; f.classList.add('fade');
  }
  function dissolve() { if (reduced()) return; var f = doc.getElementById('cut'); f.classList.remove('fade'); void f.offsetWidth; f.classList.add('fade'); }
  var running = false, flowOn = true, exploding = false, flowAt = 0;
  var nearSigns = null, sp = new T.Vector3();
  function hideNearSigns() {
    if (!nearSigns || !nearSigns.length) { nearSigns = []; Stage.scene.traverse(function (o) { if (o.userData.nearHide) nearSigns.push(o); }); }
    var v = sections[current] ? sections[current].view : 'hero', wide = (v === 'overview' || roomOn) && !CameraRig.focused();
    nearSigns.forEach(function (s) { s.visible = wide; });
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }
  function loop(now) {
    var st = CameraRig.update(window.scrollY, window.innerHeight, now);
    if (st.index !== current) {
      current = st.index; doc.body.dataset.view = sections[current].view;
      var jr = sections[current].el.dataset.journey || ''; doc.querySelectorAll('.rail a').forEach(function (a) { a.toggleAttribute('aria-current', a.dataset.scene === jr); if (a.dataset.scene === jr) a.setAttribute('aria-current', 'step'); });
      var su = selected && D.units[selected.userData.unitId], sv = sections[current].view;
      if (su && !((su.scene === 'pilot' && sv.indexOf('pilot') === 0) || (su.scene === 'production' && sv.indexOf('prod') === 0) || visibleIn(su, sv))) closeCard();
      if (roomOn) leaveRoom(now);
    }
    hideNearSigns();
    if (st.scene !== lastScene) { if (lastScene) sceneCut(st.scene); lastScene = st.scene; }
    Stage.focusScene(world.byName[st.scene]); if (Stage.heroFog) Stage.heroFog(sections[st.index] && sections[st.index].view === 'hero' && !CameraRig.focused());
    var anim = !exploding && !reduced(), moving = flowOn && anim;
    if (anim && now - flowAt > 30) { flowAt = now; Flow.tick(now, !moving); if (window.RouteGhost) RouteGhost.tick(now, !moving); LabApparatus.tick(now, false); if (st.scene === 'pilot' && window.PlantLAE && PlantLAE.spin) PlantLAE.spin('pilot'); Stage.invalidate(); }
    else if (!anim) { Flow.tick(now, true); if (LabApparatus.tick(now, true)) Stage.invalidate(); }
    if (window.AMR && AMR.tick(now, anim && st.scene === 'lab')) Stage.invalidate();
    var t0 = performance.now(), drew = Stage.render(now); if (drew) { stats.frames++; stats.ms += performance.now() - t0; placePins(); }
    if (st.animating || drew || anim) requestAnimationFrame(loop); else running = false;
  }

  function assembleWorld(lab, pilot, prod) {
    lab.name = 'lab'; lab.room = lab.root.children[0]; lab.z0 = -1.6;
    var root = new T.Group(), scenes = [lab, pilot, prod], units = [], byName = {};
    scenes.forEach(function (sc) {
      root.add(sc.root); byName[sc.name] = sc;
      sc.units.forEach(function (u) { u.traverse(function (o) { if (o.userData.unitId) { o.userData.scene = sc.name; o.userData.staged = !!(D.units[o.userData.unitId] || {}).stage; } }); units.push(u); });
    });
    return { root: root, scenes: scenes, byName: byName, units: units, stages: lab.stages, size: lab.size };
  }
  function buildWorld() { return assembleWorld(LabScene.build(), PlantScenes.pilot(new T.Vector3(80,0,0)), PlantScenes.production(new T.Vector3(240,0,0))); }
  function progress(message) { var label=doc.getElementById('load-3d'); if(label) label.textContent=message; }
  function yieldUI() { return new Promise(function(resolve) { setTimeout(resolve, 0); }); }
  async function buildWorldMobile() {
    progress('Loading Lab 3D…'); await yieldUI(); var lab=LabScene.build();
    progress('Loading Pilot 3D…'); await yieldUI(); var pilot=PlantScenes.pilot(new T.Vector3(80,0,0));
    progress('Loading Production 3D…'); await yieldUI(); var prod=PlantScenes.production(new T.Vector3(240,0,0));
    progress('Preparing interactive 3D…'); await yieldUI(); return assembleWorld(lab,pilot,prod);
  }
  async function start() {
    fillText();
    var mobile = mqMobile.matches;
    if (mobile) { window.AO = null; } // Keep full geometry; skip expensive screen-space AO on small devices.
    canvas.addEventListener('webglcontextlost', function () { root.classList.add('static-mode', 'no-webgl'); root.classList.remove('ready','loading3d'); });
    try {
    if (!window.THREE || !Stage.init(canvas, { mobile: mobile })) { root.classList.add('static-mode', 'no-webgl'); root.classList.remove('loading3d'); return; }
    world = mobile ? await buildWorldMobile() : buildWorld(); Stage.setWorld(world); if (window.RouteGhost) { var rg0 = []; world.root.traverse(function (o) { if (/^route-/.test(o.name)) rg0.push(o); }); RouteGhost.apply(rg0, true); }
    if (window.StaticMerge && world.byName.lab) { var dy = LabApparatus.dynamic(); StaticMerge.apply(world.byName.lab.units, { skip: new Set(dy.skip), own: new Set(dy.own) }, world.byName.lab.root, world.root); }
    makePins(); wireControls(); applyMotion(); setRoute(optState.route); setStream(optState.stream); measure();
    window.addEventListener('resize', measure); mqMobile.addEventListener('change', measure);
    mqReduce.addEventListener('change', function () { if (motionPref == null) applyMotion(); });
    window.addEventListener('scroll', kick, { passive: true });
    window.__lae = { stats: stats, camCmd: camCmd, select: select, close: closeCard, tour: function () { tourStart(); return tour && tour.ids; }, tourStep: tourStep, tourGo: tourGo, tourPause: tourPause, setDwell: function (ms) { DWELL = ms; }, tourState: function () { return tour && { i: tour.i, n: tour.ids.length, id: tour.ids[tour.i], paused: tour.paused }; }, world: world, renderer: Stage.renderer };
    root.classList.remove('loading3d'); root.classList.add('ready');
    } catch (error) { console.error('LAE 3D initialization failed', error); root.classList.add('static-mode', 'no-webgl'); root.classList.remove('ready','loading3d'); }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
