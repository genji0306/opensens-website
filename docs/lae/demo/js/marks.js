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
