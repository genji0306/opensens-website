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
