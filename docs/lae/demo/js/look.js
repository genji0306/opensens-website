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
