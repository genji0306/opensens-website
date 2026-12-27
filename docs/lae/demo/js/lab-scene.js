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
