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
