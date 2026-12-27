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
