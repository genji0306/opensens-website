(function () {
  'use strict';
  var T = THREE, P = window.PlantKit, M = P.M, PS = window.PlantScenes, L7 = window.PlantLAE, C = L7.C, place = PS.place;

  PS.production = function (origin) {
    var S = PS.scene('production', origin, 1.6), root = S.root, L = S.line, U = S.util, st = S.statics, z0 = -2, dk = 0.215, yT = 5.35, u;
    var YARD = { x0: -96, x1: 78, z0: -36, z1: 52 };
    var shell = PS.prodShell(116, 60, 18, -1, 1.5, YARD), room = PS.part(shell), over = PS.part(shell.userData.overhead), qw = PS.part(shell.userData.walls); room.add(qw); window.LAEWalls.add(qw); root.add(room); over.name = 'prod-overhead'; root.add(over);
    window.__laeOverhead = function (show) { if (over.visible === show) return; over.visible = show; if (window.Stage) Stage.shadows(); };
    room.traverse(function (o) { o.userData.partition = true; });
    function wp(un, ob, q) { return [un.position.x + ob.position.x + q.x, ob.position.y + q.y, un.position.z + ob.position.z + q.z]; }
    function at(ob, q) { root.updateMatrixWorld(true); var v = root.worldToLocal(ob.localToWorld(q.clone())); return [v.x, v.y, v.z]; }
    var yS = 3.2, zS = 4.1, samp = [];

    function sampler(xp, yp, zp, x) {
      U([[xp, yp, zp], [x, yp, zp], [x, 1.9, zp], [x, 1.9, zS - 0.6]], 0.03, { valves: [0], flange: false });
      P.box(0.8, 1.7, 0.6, M.panelDark, x, 0.05, zS - 0.6, st); P.box(0.55, 0.4, 0.02, M.glass, x, 1.1, zS - 0.29, st); P.box(0.82, 0.08, 0.62, M.yellow, x, 1.75, zS - 0.6, st);
      U([[x, 1.83, zS - 0.6], [x, yS, zS - 0.6], [x, yS, zS]], 0.05, { mat: M.yellow, flange: false }); samp.push(x);
    }
    function post(x, y, z) { P.box(0.16, y - 0.1, 0.16, M.frame, x, 0, z, st); P.box(0.4, 0.1, 0.4, M.frame, x, y - 0.15, z, st); }
    place(st, P.pipeRack(92, 5.2, 1.6, { tray: false }), -4, -10.6);

    u = S.unit('q-prep', -44, z0);
    u.put(P.skid(15, 8)); [-2.2, 2.2].forEach(function (lz) { u.put(P.bagUnloader(), -6.2, lz, dk); });
    var ml = u.put(L7.mill(1.4), -3.2, 0, dk);
    var tk = [];
    [-2.2, 2.2].forEach(function (lz) { [0.6, 4.4].forEach(function (lx) { tk.push(u.put(P.tank(1.25, 3.0, { leg: 0.8, drive: true }), lx, lz, dk)); }); });
    var acc = new T.Group(), sp = P.stairs(4.4, 1.0); place(acc, P.platform(6.4, 1.4, 4.4, { rails: 'nse' }), 2.5, 0); place(acc, sp, -0.7 - sp.userData.run + 0.0, 0.0); u.put(acc, 0, 0, 0);
    [-2.2, 2.2].forEach(function (lz) { S.screw(u, [-50.2, 0.95, z0 + lz], [-47.6, 3.4, z0 + lz * 0.1], 0.15); });
    L([wp(u, ml, ml.userData.out), [-46.2, 0.6, z0], [-46.2, 4.6, z0], [-43.4, 4.6, z0 - 2.2]], 0.07, { flange: false });
    var o1 = wp(u, tk[3], tk[3].userData.outlet), zb1 = o1[2] - 1.7;

    u = S.unit('q-sx', -26, z0);
    var SXO = { pitch: 2.3, sw: 2.0, sh: 1.6, sd: 2.6, raise: 0.9, mr: 0.7, mh: 2.0, view: 'window', walk: 2.0, ww: 1.0, stairs: true }, sx = [];
    u.put(P.bund(20.2, 12.0, 0.3), -0.2, -1.75);
    [1.0, -4.6].forEach(function (lz) { sx.push(u.put(L7.mixerSettler(7, SXO), 0.45, lz, 0.04)); });
    L7.putPlate(sx[0], 'SW', 'Sight windows · settled phases', 2.4, -3.6, 2.95, 2.7);
    var lt = u.put(L7.receiver(0.85, 1.8, C.light, 'L', 1.4), 9.6, -1.6, 0.04), li = wp(u, lt, lt.userData.in);
    var si = sx.map(function (b) { return wp(u, b, b.userData.in); }), xd = si[0][0] - 0.4;
    L([o1, [o1[0], o1[1], zb1], [o1[0], yT, zb1], [o1[0], yT, -11.0], [xd, yT, -11.0], [xd, yT, si[0][2]], [xd, si[0][1], si[0][2]], si[0]], 0.09, { valves: [1] });
    L([[xd, yT, si[1][2]], [xd, si[1][1], si[1][2]], si[1]], 0.07, { flange: false, valves: [0] });
    var sl = sx.map(function (b) { return wp(u, b, b.userData.light); }), xl = sl[0][0] + 0.3, yl = li[1] + 0.5;
    L([sl[0], [xl, sl[0][1], sl[0][2]], [xl, yl, sl[0][2]], [xl, yl, li[2]], [li[0], yl, li[2]], li], 0.05, { mat: C.light, flow: false, valves: [0] });
    L([sl[1], [xl, sl[1][1], sl[1][2]], [xl, yl, sl[1][2]], [xl, yl, li[2]]], 0.05, { mat: C.light, flow: false, flange: false, valves: [0] });
    var sh = sx.map(function (b) { return wp(u, b, b.userData.heavy); }), xh = [sh[0][0] - 1.0, sh[1][0] - 0.6], yH = yT + 0.45;

    u = S.unit('q-clm', -11.4, z0);
    u.put(P.bund(8.6, 11.6, 0.3), 0, -1.75); var yx = [];
    [0.6, -4.4].forEach(function (lz) { yx.push(u.put(L7.columnSkid(3, { r: 0.42, h: 4.0, base: 0.9 }), -0.3, lz, 0.04)); });
    var yi = yx.map(function (y) { return wp(u, y, y.userData.in); }), yo = yx.map(function (y) { return wp(u, y, y.userData.out); }), xa = yi[0][0] - 0.35;

    L([sh[1], [xh[1], sh[1][1], sh[1][2]], [xh[1], yH, sh[1][2]], [xh[1], yH, -10.6], [xa, yH, -10.6], [xa, yH, yi[0][2]], [xa, yi[0][1], yi[0][2]], yi[0]], 0.07, { mat: C.heavy, valves: [3] });
    L([sh[0], [xh[0], sh[0][1], sh[0][2]], [xh[0], yH, sh[0][2]], [xh[0], yH, -10.6], [xh[1], yH, -10.6]], 0.07, { mat: C.heavy, flange: false, valves: [1] });
    L([[xa, yH, yi[1][2]], [xa, yi[1][1], yi[1][2]], yi[1]], 0.06, { mat: C.heavy, flange: false });
    sampler(xh[0], 1.6, sh[0][2], xh[0]);

    u = S.unit('q-grp', 2.6, z0);
    u.put(P.bund(14.4, 7.4, 0.3), 0, -0.4);
    var gr = u.put(L7.groupBattery(5, { pitch: 1.9, r: 0.6, h: 3.0, base: 0.9, cr: 0.8, chh: 0.9, walk: 3.9, ww: 1.0 }), -1.8, 0, 0.04);
    var rA = u.put(L7.receiver(0.85, 2.0, C.A, 'A', 1.4), 5.4, 1.4, 0.04), rB = u.put(L7.receiver(0.85, 2.0, C.B, 'B', 1.4), 5.4, -1.6, 0.04);
    var gi = wp(u, gr, gr.userData.in), xy = [yo[0][0] + 0.9, yo[1][0] + 0.5], yX = 6.3;
    L([yo[1], [xy[1], yo[1][1], yo[1][2]], [xy[1], yT, yo[1][2]], [xy[1], yT, -10.2], [gi[0], yT, -10.2], [gi[0], yX, -10.2], [gi[0], yX, gi[2]], gi], 0.07, { mat: C.clm, valves: [3] });
    L([yo[0], [xy[0], yo[0][1], yo[0][2]], [xy[0], yT, yo[0][2]], [xy[0], yT, -10.2]], 0.06, { mat: C.clm, flange: false, valves: [1] });
    sampler(xy[0], 2.0, yo[0][2], xy[0]);
    var ga = wp(u, gr, gr.userData.outA), ia = wp(u, rA, rA.userData.in), gb = wp(u, gr, gr.userData.outB), ib = wp(u, rB, rB.userData.in), xgA = ia[0] - 1.5, xgB = ib[0] - 1.85;
    L([ga, [xgA, ga[1], ga[2]], [xgA, ia[1] + 0.3, ga[2]], [xgA, ia[1] + 0.3, ia[2]], [ia[0], ia[1] + 0.3, ia[2]], ia], 0.06, { mat: C.A, flange: false });
    L([gb, [xgB, gb[1], gb[2]], [xgB, ib[1] + 0.3, gb[2]], [xgB, ib[1] + 0.3, ib[2]], [ib[0], ib[1] + 0.3, ib[2]], ib], 0.06, { mat: C.B, flange: false });
    sampler(xgA, 1.6, ga[2], xgA);

    u = S.unit('q-bay', 27.5, z0 + 0.6);
    var by = u.put(L7.bay(['ed', 'rdx', 'ed', 'rdx', 'ed', 'rdx', 'open'], 1.4, null, { prod: true }), 0, 0, 0);
    var walk = new T.Group(), ws = P.stairs(3.2, 0.9); place(walk, P.platform(by.userData.len + 2, 1.1, 3.2, { rails: 'ns' }), 0, -3.3); place(walk, ws, by.userData.len / 2 + 1, -3.3); u.put(walk, 0, 0, 0);
    S.proxy('q-ed', 27.5 + by.userData.slots[0], z0 + 0.74, 2.4, 2.2, 2.1, u); S.proxy('q-rdx', 27.5 + by.userData.slots[1], z0 + 0.74, 2.4, 2.2, 2.1, u);
    var bA = wp(u, by, by.userData.inA), bB = wp(u, by, by.userData.inB);

    function hl(name, pts, r) { pts = pts.filter(function (q, i) { return !i || Math.abs(q[0] - pts[i - 1][0]) + Math.abs(q[1] - pts[i - 1][1]) + Math.abs(q[2] - pts[i - 1][2]) > 1e-3; });
      var g = L7.addStream(new T.Group()); g.name = 'stream-' + name; g.visible = L7.stream() === name && (!L7.lit || L7.lit()); P.pipe(pts, r, g, { mat: C.route, flange: false }); PS.part(g); root.add(g); }
    [[ia, bA, C.A, 9.9, rA, 'A'], [ib, bB, C.B, 10.3, rB, 'B']].forEach(function (q) {
      var rx = 2.6 + 5.4 + 0.85, rz = q[4].position.z + z0, pts = [[rx, 0.9, rz], [q[3], 0.9, rz], [q[3], q[1][1], rz], [q[3], q[1][1], q[1][2]], q[1]];
      L(pts, 0.07, { mat: q[2], valves: [0], flange: false, flow: false }); hl(q[5], pts, 0.115);
      post(q[3], 0.9, rz); post(q[3] + 0.5, q[1][1], (rz + q[1][2]) / 2);
    });
    var oA = wp(u, by, by.userData.outA), oB = wp(u, by, by.userData.outB);

    place(st, P.bund(7.6, 4.6, 0.7), 47.0, -5.6); place(st, P.bund(8.6, 4.6, 0.7), 47.0, 1.6);
    P.box(9.6, 2.2, 0.25, M.panel, 47.0, 0, -2.0, st); P.box(9.6, 0.1, 0.3, M.yellow, 47.0, 2.2, -2.0, st);
    sampler(44.6, 1.2, 0.0, 41.0);

    function rec(id, zc, xs, r, band, code, o, hx) {
      var un = S.unit(id, 47.0, zc), tops = xs.map(function (lx, i) { var t = un.put(L7.receiver(r, 1.9, band, code, 1.3), lx, 0); return wp(un, t, t.userData.in); });
      var hy = Math.max(o[1], tops[0][1]) + 0.35, main = [o, [hx, o[1], o[2]], [hx, hy, o[2]], [hx, hy, zc]];
      L(main, 0.07, { mat: band, flange: false, flow: false }); hl(code, main, 0.115); post(hx, o[1], o[2] + (zc - o[2]) / 2);
      var hdr = [[47.0 + xs[0], hy, zc], [47.0 + xs[xs.length - 1], hy, zc]]; U(hdr, 0.06, { mat: band, flange: false }); hl(code, hdr, 0.1);
      tops.forEach(function (t) { var d = [[t[0], hy, zc], [t[0], t[1], t[2]]]; U(d, 0.045, { mat: band, valves: [0] }); hl(code, d, 0.08); });
      [xs[0], xs[xs.length - 1]].forEach(function (lx) { P.box(0.12, hy - 0.06, 0.12, M.frame, 47.0 + lx, 0, zc - r - 0.35, st); P.box(0.12, 0.08, r + 0.5, M.frame, 47.0 + lx, hy - 0.08, zc - (r + 0.35) / 2, st); });
    }
    rec('q-recA', -5.4, [-1.2, 1.2], 0.75, C.A, 'A', oA, 44.2);
    rec('q-recB', 1.6, [-1.2, 1.2], 0.75, C.B, 'B', oB, 44.6);

    var zf = 15;
    U([[47.0, 0.6, 1.6], [47.0, 0.35, 1.6], [47.0, 0.35, 2.7]], 0.05, { valves: [0], flange: false }); P.box(1.0, 0.16, 0.7, M.frame, 47.0, 0, 3.0, st); P.box(0.45, 0.45, 0.45, M.paint, 47.0, 0.16, 3.0, st); P.cyl(0.16, 0.6, M.motor, 47.35, 0.38, 3.0, st, 'x', null, 12);
    L([[47.0, 0.61, 3.0], [47.0, 0.6, 3.0], [47.0, 0.6, 5.0], [47.0, 6.5, 5.0], [47.0, 6.5, zf - 1.5], [41.0, 6.5, zf - 1.5], [41.0, 3.6, zf - 1.5]], 0.08, { valves: [0], flow: false });
    post(47.0, 6.5, 9.0);
    u = S.unit('q-solid', 38.0, zf);
    var pr = [-1.5, 1.5].map(function (lz) { return u.put(P.filterPress(4.4, { raise: 2.0, s: 1.1 }), 0, lz); }), ck = at(pr[0], pr[0].userData.cake);
    var fw = new T.Group(), fs = P.stairs(2.0, 1.0); place(fw, P.platform(1.2, 5.4, 2.0, { rails: 'w' }), -3.2, 0); place(fw, fs, -3.2, 2.7 + fs.userData.run, Math.PI / 2); u.put(fw);
    S.belt(u, [ck[0], 0.8, zf + 3.4], [ck[0], 0.8, zf - 3.2], 0.8);
    u = S.unit('q-dryer', 27.6, zf - 3.4); var dr = u.put(P.dryer(5, 2.2, 2.6), 0, 0, 0, Math.PI), di = at(dr, dr.userData.inlet), dro = at(dr, dr.userData.outlet);
    S.belt(u, [ck[0] - 0.3, 0.8, zf - 3.6], [ck[0] - 2.6, 3.9, zf - 3.6], 0.8); S.belt(u, [ck[0] - 2.6, 3.9, zf - 3.6], [di[0], 3.9, zf - 3.6], 0.8);
    U([[di[0], 3.9, zf - 3.6], [di[0], di[1] + 0.1, di[2]]], 0.2, { flange: false });
    u = S.unit('q-kiln', 15.0, zf - 3.4); var kl = u.put(P.kiln(11, 1.0, { lift: 2.2 }), 0, 0, 0, Math.PI), kf = at(kl, kl.userData.feed), kd = at(kl, kl.userData.discharge);
    S.belt(u, [dro[0] - 0.2, dro[1] + 0.1, dro[2]], [kf[0], kf[1] + 0.3, kf[2]], 0.7);
    u = S.unit('q-pack', 1.0, zf);
    var bf = u.put(P.bagFiller()), bi = at(bf, bf.userData.inlet); u.put(P.rollerTable(6), -4.0, 0); u.put(P.bags(4, 2, 2), -4, 5.2); u.put(P.palletRack(4, 3), 5.2, 5.6);
    S.belt(u, [kd[0], kd[1], kd[2]], [bi[0], bi[1] + 0.35, bi[2]], 0.7);

    u = S.unit('q-qc', -16.0, zf + 1.0); var qc = u.put(L7.qcLab(12, 8, { solidZ: -0.8, solX: -3.0 })), qs = wp(u, qc, qc.userData.solIn);

    S.belt(u, [-6.2, 0.85, zf + 0.2], [-9.8, 0.85, zf + 0.2], 0.5);
    var sdl = new T.Group(); [-6.9, -7.9, -8.9].forEach(function (x) { L7.tubs(sdl, x, 0.87, zf + 0.2, 1, 1, 0.26); }); u.world(sdl);
    place(st, L7.solidStation('SS'), -6.8, zf + 0.9); P.box(0.8, 1.7, 0.6, M.panelDark, -5.6, 0.05, zf + 1.1, st); P.box(0.82, 0.08, 0.62, L7.TUB, -5.6, 1.75, zf + 1.1, st);
    S.area(-9.8, -7.4, zf + 0.6, zf + 1.0, '138,111,82', 0.4); S.label('SS', 'Solid samples to QC', 6, -8.2, zf + 1.6);

    var x0s = Math.min(Math.min.apply(null, samp), qs[0]) - 0.3, x1s = Math.max.apply(null, samp) + 0.3;
    U([[x1s, yS, zS], [x0s, yS, zS]], 0.05, { mat: M.yellow, flange: false });
    for (var sx2 = x0s; sx2 <= x1s; sx2 += 6) { P.box(0.12, yS - 0.05, 0.12, M.frame, sx2, 0, zS + 0.2, st); P.box(0.12, 0.06, 0.4, M.frame, sx2, yS - 0.1, zS, st); }
    U([[qs[0], yS, zS], [qs[0], 5.6, zS], [qs[0], 5.6, qs[2]], [qs[0], qs[1] + 0.35, qs[2]]], 0.05, { mat: M.yellow, flange: false });
    [7.2, qs[2] - 0.5].forEach(function (z) { P.box(0.16, 5.55, 0.16, M.frame, qs[0] + 0.3, 0, z, st); P.box(0.5, 0.08, 0.16, M.frame, qs[0] + 0.1, 5.47, z, st); });
    L7.putPlate(st, 'ST', 'Solution sample tube line · automatic, to QC', 3.0, -17.1, yS + 0.45, zS + 0.07, '#C9961E');

    u = S.unit('q-tanks', -76, -8); u.put(P.bund(30, 20, 1.0)); [-9.5, 0, 9.5].forEach(function (lx) { [-5, 5].forEach(function (lz) { u.put(P.flatTank(3.2, 9.5), lx, lz); }); });
    var pb = new T.Group(); place(pb, P.pipeRack(26, 7.2, 2.0, { pipes: [0.18, 0.14, 0.18, 0.12], tray: false }), 0, 0); place(st, pb, -60.5, -8);
    [-14.6, -11.4].forEach(function (z) { U([[-73.0, 9.9, z + 6.6], [-73.0, 7.6, z + 6.6], [-47.5, 7.6, z + 6.6]], 0.16, { seg: 12 }); });
    S.label('T', 'Outdoor tank farm · bunded', 9, -76, 4.4);
    u = S.unit('q-util', -4, -22.5); u.put(P.utilitySkid(3)); u.put(P.tank(0.8, 2.6, { leg: 0.5 }), 7.4, 0);
    u = S.unit('q-scrub', 18, -22); u.put(P.scrubber(1.3, 6, { stack: 9 }));
    U([[13.0, 4.6, zf - 3.4], [13.0, 9.6, zf - 3.4], [13.0, 9.6, -19.5], [18.0, 9.6, -19.5], [18.0, 2.0, -19.5]], 0.35, { seg: 12 });
    U([[28.6, 3.4, zf - 3.4], [28.6, 9.6, zf - 3.4], [13.0, 9.6, zf - 3.4]], 0.25, { seg: 12 });
    u = S.unit('q-ctrl', 40, -22.5); u.put(P.room(10, 5, 3.4, { desks: 4, screens: true })); u.put(P.mcc(8), -9.6, 1.0);

    place(st, P.pipeRack(96, 8.0, 2.2, { pipes: [0.12, 0.1, 0.08, 0.1, 0.14], tray: true, tiers: 2 }), -2, -16.5);
    [0.12, 0.1, 0.14].forEach(function (r, k) { var z = -16.5 - 0.85 + 0.85 * k; S.flow.add([[-48, 8.0 + r, z], [44, 8.0 + r, z]], r + 0.05); });
    var mz = new T.Group(); place(mz, P.platform(94, 1.3, 3.0, { rails: 'ns' }), 0, 0);
    [-40, -12, 16, 40].forEach(function (x) { var stp = P.stairs(3.0, 0.9); place(mz, stp, x - stp.userData.run, 1.15); });
    place(st, mz, -2, -13.4);
    S.area(-49, 45, -14.1, -12.7, '79,168,103', 0.18);
    [-44, -26, -12.6, 2.6, 27.5].forEach(function (x) { U([[x + 2.4, 8.06, -15.6], [x + 2.4, 8.06, -9.55], [x + 2.4, 1.45, -9.55]], 0.06, { valves: [2] });
      P.box(0.8, 1.3, 0.3, M.panelDark, x + 2.4, 0.2, -9.55, st); P.box(0.6, 0.35, 0.02, M.steel, x + 2.4, 0.95, -9.39, st); });

    [[-20, 4.6, 0], [14, 4.2, Math.PI]].forEach(function (q) { place(st, P.carrier(), q[0], q[1], q[2]); });
    place(st, P.forklift(), -48, 9.0, 0.3); place(st, P.forklift(), 10, 21.0, 2.8);
    for (var bx = -48; bx <= 44; bx += 6) P.bollard(st, bx, 4.4);
    [[-52, -36], [-34.6, 9.8], [11.0, 51.0]].forEach(function (z) { S.zone(null, z[0], z[1], -9.0, 3.4, 1.8); });
    S.zone(null, -2.0, 44.0, 9.2, 21.0, 1.8); S.zone(null, -23.0, -9.0, 10.2, 21.5, 1.8);
    [-35.4, -17.0, -6.4, 10.4].forEach(function (x) { S.arrow(x, 5.6, 2.8); });
    S.arrow(50.0, 7.0, 2.8, -Math.PI / 2); S.arrow(22.0, 7.6, 2.8, Math.PI); S.arrow(-5.0, 7.6, 2.8, Math.PI);
    [6.6, 8.6].forEach(function (z) { P.box(98, 0.006, 0.16, M.line, 0, 0, z, st).castShadow = false; });
    S.area(-50, 50, 5.0, 8.6, '214,168,40', 0.1); S.label('S', 'Service aisle · maintenance access the full length', 12, -30, 7.6);

    S.area(-50, -30, 11.0, 17.6, '120,128,132', 0.1); place(st, P.palletRack(3, 3), -44, 14.2); place(st, P.palletRack(3, 3), -35, 14.2); S.label('F', 'Feed store', 5, -40, 16.6);

    [[-3, 'A', C.A, '216,165,79'], [5.5, 'B', C.B, '125,187,98']].forEach(function (q) {
      S.area(q[0] - 3.6, q[0] + 3.6, 22.2, 27.4, q[3], 0.14); place(st, P.palletRack(2, 3), q[0], 24.8); L7.putPlate(st, q[1], 'Group ' + q[1] + ' product store', 2.2, q[0], 5.8, 25.4, q[2].color.getStyle()); });
    heavy();

    S.area(26, 44, 22.0, 27.6, '1,141,125', 0.1);
    [29.0, 33.4].forEach(function (x, i) { var m = i ? L7.rdxP(1.4) : L7.edP(1.4); place(st, m, x, 24.6, 0, 0.05); });
    place(st, P.room(6, 4, 3.2, { desks: 2 }), 40.0, 25.0); L7.putPlate(st, 'W', 'Module workshop · spares and exchange', 2.6, 31.2, 3.6, 26.4);
    [['Feed preparation', -44, 10], ['Extraction and separation', -12.4, 14], ['Modular ED / RDX bay', 27.5, 13]].forEach(function (q) {
      S.sign('', q[0], q[2], q[1], 9.4, -9.4); });
    S.sign('', 'Recovery and finishing', 12, 22, 9.4, 22.0); S.sign('', 'Quality control', 8, -16, 9.4, 22.5);
    S.sign('', 'Services and control', 9, 2, 11.5, -26.0);
    S.label('A', 'Group A receivers', 7, 44.4, -8.0); S.label('B', 'Group B receivers', 7, 44.4, 5.6);
    function heavy() {

      var ms = new T.Group(), xs0 = -37, xs1 = -6, za = -8.9, zb2 = 3.7;
      for (var x = xs0; x <= xs1 + 0.01; x += (xs1 - xs0) / 5) [za, zb2].forEach(function (z) { P.box(0.36, 11.2, 0.36, M.frame, x, 0, z, ms); });
      [5.6, 11.0].forEach(function (y) { [za, zb2].forEach(function (z) { var w = P.platform(xs1 - xs0 + 0.4, 2.0, y, { rails: 'ns', legs: false }); place(ms, w, (xs0 + xs1) / 2, z); }); });
      for (var x2 = xs0; x2 <= xs1 + 0.01; x2 += (xs1 - xs0) / 5) P.box(0.3, 0.45, zb2 - za, M.frame, x2, 10.6, (za + zb2) / 2, ms);
      var tw = P.stairs(5.6, 1.0), tw2 = P.stairs(5.4, 1.0); place(ms, tw, xs0 - 1.2 - tw.userData.run, zb2 + 1.4); place(ms, tw2, xs0 - 1.2, zb2 - 1.4, Math.PI, 5.6);
      place(ms, P.platform(2.6, 4.0, 5.6, { rails: 'w' }), xs0 - 1.0, zb2); place(st, ms, 0, 0);

      var silo = P.silo(2.8, 10, 5.4); place(st, silo, 24, 40);
      var el = P.elevator(17); place(st, el, 19.2, 40);
      P.conveyor([6, 1.1, 26.5], [18.4, 1.1, 39.2], 1.0, st);
      U([[19.2, 17.6, 40], [19.2, 18.2, 40], [22.9, 18.2, 40], [22.9, 16.2, 40]], 0.3, { seg: 10, flange: false });

      P.box(26, 1.2, 4, M.concrete, 42, 0, 33.2, st); P.box(26, 0.12, 0.3, M.yellow, 42, 1.2, 35.1, st);
      [33, 40, 47, 54].forEach(function (x) { P.box(3.0, 0.1, 1.2, M.steel, x, 1.12, 35.4, st); P.box(0.4, 1.0, 0.3, M.dark, x - 1.8, 0.1, 35.3, st); P.box(0.4, 1.0, 0.3, M.dark, x + 1.8, 0.1, 35.3, st); });
      [[33, 36.0], [47, 36.0], [24, 46.0], [62, 44.0, -Math.PI / 2]].forEach(function (q) { place(st, truck(), q[0], q[1], q[2] || 0); });
      [[-74, 15], [-74, 21]].forEach(function (q) { place(st, truck(), q[0], q[1], Math.PI / 2); });
      S.label('D', 'Truck loading bays', 8, 42, 31.0); S.label('P', 'Product silo', 5, 24, 46.0 - 9.5);
      S.area(28, 56, 36, 50, '214,168,40', 0.08); S.area(-92, -50, 10, 20, '214,168,40', 0.06);
    }
    function truck() {
      var g = new T.Group(), cab = PS.QM.cab, box = P.box;
      box(2.5, 0.5, 15.5, M.dark, 0, 0.55, 0, g); box(2.55, 3.3, 12.2, M.panel, 0, 1.1, 1.4, g); box(2.6, 0.1, 12.3, M.line, 0, 4.4, 1.4, g);
      box(2.5, 2.4, 2.6, cab, 0, 1.0, -6.4, g); box(2.3, 0.9, 0.04, M.window, 0, 2.3, -7.71, g); box(2.5, 0.25, 0.3, M.dark, 0, 0.8, -7.8, g);
      [-6.2, -3.6, 4.2, 5.6, 7.0].forEach(function (z) { [-1, 1].forEach(function (s) { P.cyl(0.5, 0.35, M.dark, s * 1.1, 0.5, z, g, 'x', null, 14); }); });
      return g;
    }
    var QM = PS.QM, map = new Map([[M.frame, QM.steel], [M.tank, QM.tank], [C.glass, QM.smoke], [M.grate, QM.grate], [M.panelDark, QM.slab], [M.paint, QM.paint], [M.kiln, QM.paint]]);
    PS.restyle(root, map, function (o) { return o === room || /^stream-|^route-/.test(o.name || ''); });
    return S.finish(room, { w: 116, d: 60, h: 18 }, 1.5, -1);
  };
})();
