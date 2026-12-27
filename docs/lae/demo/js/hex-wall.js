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
