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
