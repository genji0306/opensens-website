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
