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
