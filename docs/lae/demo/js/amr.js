// Illustrative sample carrier: a compact differential-drive base with two drive wheels, four swivel casters, a sealed
// sample tote, a sensor mast and status lights. It carries samples only (no arm, no liquid handling, no equipment
// operation) and no autonomy is implemented: in the Lab it simply replays a fixed illustrative path.
window.AMR = (function () {
  'use strict';
  var T = THREE, shadowTex = null;
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  var M = null;
  function mats() {
    if (M) return M;
    M = {
      body: new T.MeshPhysicalMaterial({ color: lin(0xF4F6F8), roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.9 }),
      band: new T.MeshStandardMaterial({ color: lin(0x2B3238), roughness: 0.55, metalness: 0.1 }),
      tyre: new T.MeshStandardMaterial({ color: lin(0x1C2125), roughness: 0.85 }),
      hub: new T.MeshStandardMaterial({ color: lin(0xB9C1C7), roughness: 0.35, metalness: 0.6 }),
      deck: new T.MeshStandardMaterial({ color: lin(0xDDE3E7), roughness: 0.5 }),
      tote: new T.MeshPhysicalMaterial({ color: lin(0xE9EEF1), roughness: 0.4, clearcoat: 0.3 }),
      cap: new T.MeshStandardMaterial({ color: lin(0x0FA697), roughness: 0.4 }),
      vial: new T.MeshStandardMaterial({ color: lin(0xF7FAFB), roughness: 0.15, transparent: true, opacity: 0.7 }),
      mast: new T.MeshStandardMaterial({ color: lin(0xC9D0D5), roughness: 0.3, metalness: 0.7 }),
      sensor: new T.MeshStandardMaterial({ color: lin(0x15191C), roughness: 0.25, metalness: 0.2 }),
      glow: new T.MeshBasicMaterial({ color: lin(0x2DD4BF), toneMapped: false })
    };
    M.glow.userData.amrGlow = true;
    return M;
  }
  function rounded(w, d, h, r, m) {
    var s = new T.Shape(), x = -w / 2, z = -d / 2;
    s.moveTo(x + r, z); s.lineTo(x + w - r, z); s.quadraticCurveTo(x + w, z, x + w, z + r); s.lineTo(x + w, z + d - r);
    s.quadraticCurveTo(x + w, z + d, x + w - r, z + d); s.lineTo(x + r, z + d); s.quadraticCurveTo(x, z + d, x, z + d - r); s.lineTo(x, z + r); s.quadraticCurveTo(x, z, x + r, z);
    var bev = Math.min(0.02, h * 0.25), g = new T.ExtrudeGeometry(s, { depth: h - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); g.translate(0, bev, 0);
    var o = new T.Mesh(g, m); o.castShadow = false; o.receiveShadow = true; return o;
  }
  function blob() {
    if (shadowTex) return shadowTex;
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(20,28,34,0.85)'); gr.addColorStop(0.45, 'rgba(20,28,34,0.42)'); gr.addColorStop(1, 'rgba(20,28,34,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shadowTex = new T.CanvasTexture(c); return shadowTex;
  }
  function cyl(r, h, m, x, y, z, p, seg) { var o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 16), m); o.position.set(x, y + h / 2, z); p.add(o); return o; }
  function shadowPlane(w, d, op) {
    var sh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: blob(), transparent: true, opacity: op, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.003; sh.userData.overlay = true; sh.raycast = function () {}; return sh;
  }
  // Drive wheel: tyre + hub, spinning about the local z axle; the wheel centre sits at its radius so the tyre touches the floor.
  function wheel(k, r, w) {
    var spin = new T.Group(), t = new T.Mesh(new T.CylinderGeometry(r, r, w, 24), k.tyre), h = new T.Mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, w + 0.004, 16), k.hub);
    t.rotation.x = Math.PI / 2; h.rotation.x = Math.PI / 2; spin.add(t); spin.add(h);
    var spoke = new T.Mesh(new T.BoxGeometry(r * 1.0, r * 0.18, w + 0.006), k.tyre); spin.add(spoke);
    return spin;
  }
  function caster(k, r) {
    var yaw = new T.Group(), fork = new T.Mesh(new T.BoxGeometry(0.03, 0.035, 0.026), k.hub), roll = new T.Group();
    fork.position.set(-0.008, 2 * r + 0.012, 0); yaw.add(fork);
    var t = new T.Mesh(new T.CylinderGeometry(r, r, 0.016, 14), k.tyre); t.rotation.x = Math.PI / 2; roll.add(t);
    roll.position.set(-0.014, r, 0); yaw.add(roll); yaw.userData.roll = roll; return yaw;
  }
  var R_DRIVE = 0.055, R_CASTER = 0.02, TRACK = 0.42;
  function build(opts) {
    var k = mats(), g = new T.Group(), W = 0.48, L = 0.62, CLR = 0.028, H = 0.2;
    g.name = 'amr-sample-carrier'; g.userData.dynamic = true;
    g.add(shadowPlane(L * 1.45, W * 1.5, 1.0));
    var wheels = [], casters = [];
    // Body: clearance under the base so wheels and casters read as the only floor contacts.
    var base = rounded(L, W - 0.07, H, 0.09, k.body); base.position.y = CLR + 0.012; g.add(base);
    var band = rounded(L + 0.01, W - 0.06, 0.045, 0.095, k.band); band.position.y = CLR; g.add(band);
    var strip = rounded(L + 0.012, W - 0.058, 0.012, 0.096, k.glow); strip.position.y = CLR + 0.13; strip.userData.overlay = true; g.add(strip);
    var bar = new T.Mesh(new T.BoxGeometry(0.01, 0.026, W * 0.42), k.glow); bar.position.set(L / 2 + 0.003, CLR + 0.09, 0); bar.userData.overlay = true; g.add(bar);
    [-1, 1].forEach(function (s) {
      var wl = wheel(k, R_DRIVE, 0.034); wl.position.set(0, R_DRIVE, s * TRACK / 2); wl.userData.side = s; g.add(wl); wheels.push(wl);
      var arch = new T.Mesh(new T.BoxGeometry(0.15, 0.012, 0.04), k.band); arch.position.set(0, 2 * R_DRIVE + 0.012, s * TRACK / 2); g.add(arch);
    });
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (q) { var c = caster(k, R_CASTER); c.position.set(q[0] * (L / 2 - 0.07), 0, q[1] * (W / 2 - 0.09)); g.add(c); casters.push(c); });
    var top = CLR + 0.012 + H;
    cyl(0.045, 0.035, k.sensor, L / 2 - 0.08, top, 0, g, 20);
    var deck = rounded(L - 0.1, W - 0.14, 0.015, 0.06, k.deck); deck.position.y = top; g.add(deck);
    var tote = rounded(0.34, 0.28, 0.1, 0.025, k.tote); tote.position.set(-0.03, top + 0.015, 0); g.add(tote);
    for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) {
      var x = -0.16 + i * 0.075, z = -0.075 + j * 0.075;
      cyl(0.014, 0.07, k.vial, x, top + 0.085, z, g, 10); cyl(0.016, 0.018, k.cap, x, top + 0.155, z, g, 10);
    }
    var mx = -L / 2 + 0.07; cyl(0.015, 0.55, k.mast, mx, top, 0, g, 12);
    var head = new T.Mesh(new T.BoxGeometry(0.06, 0.05, 0.11), k.sensor); head.position.set(mx + 0.01, top + 0.575, 0); g.add(head);
    var lamp = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, 0.032, 14), k.glow); lamp.position.set(mx, top + 0.62, 0); lamp.userData.overlay = true; g.add(lamp);
    g.traverse(function (o) { if (o.isMesh) { o.castShadow = false; if (!o.userData.overlay) o.receiveShadow = true; } });
    g.userData.rig = { wheels: wheels, casters: casters };
    if (opts && opts.scale) g.scale.setScalar(opts.scale);
    return g;
  }

  // Motion: a fixed illustrative replay. Smooth (jerk-limited) acceleration and braking, heading on the path tangent,
  // an on-the-spot turn during each pause, wheels rolling with distance travelled.
  var V = 0.3, TR = 1.8, DWELL = 4.5, TURN = 2.4, GLOW = lin(0x2DD4BF);
  var lab = null;
  function path(group, pts, staticAt) {
    var q = [pts[0]];
    for (var i = 1; i < pts.length - 1; i++) {
      var a = pts[i].clone().sub(pts[i - 1]).normalize(), b = pts[i + 1].clone().sub(pts[i]).normalize(), r = 0.45;
      q.push(pts[i].clone().addScaledVector(a, -r), pts[i].clone().addScaledVector(a, -r * 0.3).addScaledVector(b, r * 0.3), pts[i].clone().addScaledVector(b, r));
    }
    q.push(pts[pts.length - 1]);
    var curve = new T.CatmullRomCurve3(q, false, 'centripetal');
    lab = { g: group, curve: curve, len: curve.getLength(), staticAt: staticAt, last: null };
    lab.run = 2 * TR + Math.max(0, lab.len - V * TR) / V;
    lab.cycle = 2 * (lab.run + DWELL);
    place(staticAt * lab.len, 0, 0, 0, false); return lab;
  }
  function sm(x) { return x * x * x - x * x * x * x / 2; }
  function travelled(t) {
    var Lp = lab.len, T1 = lab.run, cr = V * TR / 2;
    if (t <= 0) return 0; if (t >= T1) return Lp;
    if (t < TR) return V * TR * sm(t / TR);
    if (t > T1 - TR) return Lp - V * TR * sm((T1 - t) / TR);
    return cr + V * (t - TR);
  }
  function speed(t) { var T1 = lab.run, x = t < TR ? t / TR : t > T1 - TR ? (T1 - t) / TR : 1; x = Math.max(0, Math.min(1, x)); return V * x * x * (3 - 2 * x); }
  function heading(s) { var t = lab.curve.getTangentAt(Math.min(0.9999, Math.max(0.0001, s / lab.len))); return Math.atan2(-t.z, t.x); }
  function place(s, extraYaw, roll, spin, turning) {
    var p = lab.curve.getPointAt(Math.min(1, Math.max(0, s / lab.len))), g = lab.g, rig = g.userData.rig;
    g.position.set(p.x, 0, p.z); g.rotation.y = heading(s) + extraYaw;
    if (!rig) return;
    rig.wheels.forEach(function (w) { w.rotation.z = -(roll + w.userData.side * spin * TRACK / 2) / R_DRIVE; });
    rig.casters.forEach(function (c) { c.rotation.y += ((turning ? 1.1 : 0) - c.rotation.y) * 0.25; c.userData.roll.rotation.z = -roll / R_CASTER; });
  }
  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function tick(now, anim) {
    if (!lab) return false;
    if (!anim) { if (lab.last !== 'still') { lab.last = 'still'; place(lab.staticAt * lab.len, 0, 0, 0, false); mats().glow.color.copy(GLOW); return true; } return false; }
    var c = lab.cycle, R = lab.run, Lp = lab.len, n = Math.floor(now / 1000 / c), s = (now / 1000) % c, glow = 0.85, turnStart = 0.9, r0 = 2 * Lp * n, w0 = -2 * Math.PI * n;
    // Phase A: pause at the feed bench (loading), turning on the spot towards the path.
    if (s < DWELL) { var a = ease((s - turnStart) / TURN); place(0, Math.PI * (1 - a), r0, w0 - Math.PI * a, a > 0 && a < 1); glow = 1.0; }
    else if (s < DWELL + R) { var d = travelled(s - DWELL); place(d, 0, r0 + d, w0 - Math.PI, false); glow = 0.8 + 0.25 * speed(s - DWELL) / V; }
    else if (s < 2 * DWELL + R) { var b = ease((s - DWELL - R - turnStart) / TURN); place(Lp, Math.PI * b, r0 + Lp, w0 - Math.PI * (1 + b), b > 0 && b < 1); glow = 1.0; }
    else { var e = travelled(s - 2 * DWELL - R); place(Lp - e, Math.PI, r0 + Lp + e, w0 - 2 * Math.PI, false); glow = 0.8 + 0.25 * speed(s - 2 * DWELL - R) / V; }
    mats().glow.color.copy(GLOW).multiplyScalar(glow);
    lab.last = s; return true;
  }
  function state() { if (!lab) return null; var g = lab.g; return { x: g.position.x, z: g.position.z, yaw: g.rotation.y, wheel: g.userData.rig ? g.userData.rig.wheels[0].rotation.z : 0, len: lab.len, cycle: lab.cycle }; }
  return { build: build, path: path, tick: tick, state: state };
})();
