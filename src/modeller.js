// ---------- 3D modeller. İleri yön +X, yukarı (kameraya doğru) +Z ----------
const Modeller = (() => {
  const T = THREE, cache = {};
  let tohum = 77; const rnd = () => (tohum = Math.imul(tohum ^ tohum >>> 15, 2246822519) + 0x6D2B79F5 | 0, ((tohum ^ tohum >>> 13) >>> 0) / 4294967296); // her tarif aynı tohumdan başlar, Blender modeliyle ışıklar tutar
  let camK = 1; // kokpit parıltısı
  let P, L, N, G; // parçalar, ışıklar, motorlar, namlular

  function ekle(list, geo, renk, x, y, z, rx = 0, ry = 0, rz = 0, kir = .1) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    list.push({ geo, renk: new T.Color(renk), kir });
  }
  const kutu = (x, y, z, a, b, c, r, rx, ry, rz) => ekle(P, new T.BoxGeometry(a, b, c), r, x, y, z, rx, ry, rz);
  const cift = (x, y, z, a, b, c, r, rx = 0, ry = 0, rz = 0) => { kutu(x, y, z, a, b, c, r, rx, ry, rz); kutu(x, -y, z, a, b, c, r, -rx, ry, -rz); };
  // X boyunca uzanan silindir: r1 ön, r2 arka
  const tup = (x, y, z, r1, r2, boy, r, seg = 10) => ekle(P, new T.CylinderGeometry(r1, r2, boy, seg), r, x, y, z, 0, 0, -Math.PI / 2);
  const cifttup = (x, y, z, r1, r2, b, r, s) => { tup(x, y, z, r1, r2, b, r, s); tup(x, -y, z, r1, r2, b, r, s); };
  const kure = (x, y, z, a, b, c, r, s = 12) => { const g = new T.SphereGeometry(1, s, s * .7 | 0); g.scale(a, b, c); ekle(P, g, r, x, y, z); };
  function levha(n, kal, z, r, ayna = 1) { // n: [[x,y],...] üstten görünen kanat
    for (const s of ayna ? [1, -1] : [1]) {
      const sh = new T.Shape(n.map(([x, y]) => new T.Vector2(x, y * s)));
      ekle(P, new T.ExtrudeGeometry(sh, { depth: kal, bevelEnabled: true, bevelSize: .12, bevelThickness: .1, bevelSegments: 1 }), r, 0, 0, z - kal / 2);
    }
  }
  const cam = (x, y, z, a, b, c, r = '#7fd8ff') => { const g = new T.SphereGeometry(1, 10, 7); g.scale(a, b, c); ekle(P, g, '#101820', x, y, z); const h = new T.SphereGeometry(1, 8, 5); h.scale(a * .7, b * .45, c * .5); ekle(L, h, new T.Color(r).multiplyScalar(camK), x + a * .15, y, z + c * .6); };
  function kol(f, t0, t1, n, r, dil = 10) { // ucuna doğru incelen kıvrık kol. f(t) = [x, y, z, yarıçap]
    const p = [], h = i => { const t = t0 + (t1 - t0) * i / n, a = f(t), b = f(t + .01), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return Array.from({ length: dil }, (_, k) => { const u = k / dil * Math.PI * 2, c = Math.cos(u) * a[3], s = Math.sin(u) * a[3] * .72; return [a[0] + nx * c, a[1] + ny * c, a[2] + s]; }); };
    let e = h(0); for (let i = 1; i <= n; i++) { const y = h(i); for (let k = 0; k < dil; k++) { const m = (k + 1) % dil; p.push(...e[k], ...y[k], ...y[m], ...e[k], ...y[m], ...e[m]); } e = y; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); ekle(P, g, r, 0, 0, 0);
  }
  const isik = (x, y, z, a, b, c, r) => ekle(L, new T.BoxGeometry(a, b, c), r, x, y, z);
  const motor = (x, y, z, r, renk = '#ff9a4a', boy = 1) => {
    tup(x + r * .5, y, z, r * .8, r * 1.12, r * 1.6, '#2b2a2a');
    ekle(L, new T.CylinderGeometry(r * .8, r * .8, .1, 10), renk, x - r * .34, y, z, 0, 0, Math.PI / 2);
    N.push({ x: x - r * .3, y, z, r, renk: new T.Color(renk), boy });
  };
  const cmotor = (x, y, z, r, c, b) => { motor(x, y, z, r, c, b); motor(x, -y, z, r, c, b); };
  const namlu = (x, y, z, boy, r = .16) => { tup(x, y, z, r, r, boy, '#1c1d20', 6); G.push([x + boy / 2, y]); };
  const cnamlu = (x, y, z, b, r) => { namlu(x, y, z, b, r); namlu(x, -y, z, b, r); };
  const taret = (x, y, z, s = 1) => { ekle(P, new T.CylinderGeometry(s * .8, s, s * .7, 8), '#4a4d52', x, y, z, Math.PI / 2); tup(x + s, y + s * .25, z + s * .2, .13 * s, .13 * s, s * 2, '#1c1d20', 5); tup(x + s, y - s * .25, z + s * .2, .13 * s, .13 * s, s * 2, '#1c1d20', 5); };

  const C = {
    hurda() {
      kutu(0, 0, 0, 5, 2.2, 1.5, '#7a4a30'); kutu(2.9, .1, -.1, 1.6, 1.7, 1.1, '#8d8478', 0, .12, .05);
      kutu(-.6, 0, .85, 2.6, 1.5, .5, '#5d6a5c', 0, 0, .06); kutu(.9, .95, .3, 1.6, .3, 1, '#a3552c', .1);
      levha([[1.2, .9], [.4, 3.9], [-1.4, 4.1], [-1.8, .9]], .22, -.1, '#69503f', 0); // sağlam kanat
      kutu(-.4, -2, 0, 2.2, 2.1, .2, '#8f3f24', .14, 0, -.18); kutu(-.9, -2.9, .1, 1.3, .9, .16, '#9a978c', .2, .1, .3); // yamalı kanat
      tup(-1, 1.7, .5, .55, .55, 2.6, '#b0742f', 9); kutu(-1, 1.7, .5, .2, 1.2, 1.2, '#3b3633');
      tup(-.3, -1.3, .55, .16, .16, 3.4, '#777', 6); tup(.4, -1, .8, .1, .1, 2.6, '#a36a3a', 5);
      kutu(-1.9, .4, 1.4, .1, .1, 1.6, '#999', .3, -.4); kutu(-2.2, -.7, 1, .7, .5, .6, '#46525a', .3, .2, .4);
      cam(1.7, 0, .85, 1, .65, .55, '#ffc36b'); motor(-2.9, .55, 0, .75, '#ff8a3a', .9); motor(-2.7, -.75, -.1, .45, '#ff6a2a', .7);
      namlu(3.4, -.75, .1, 2.6, .17); kutu(2.3, -.8, .2, 1.1, .6, .6, '#33343a');
    },
    serce() {
      tup(.2, 0, 0, .3, 1.05, 6.4, '#c9c4b4', 8); levha([[1, .5], [-1.2, 3.4], [-2.4, 3.4], [-2.2, .5]], .2, -.1, '#3f7f8c');
      cift(-2.2, .9, .7, 1.4, .14, 1.2, '#e0632f', .35); cam(.9, 0, .65, 1.1, .5, .5); cmotor(-3, .6, 0, .5, '#6fd0ff'); cnamlu(.6, 1.35, -.1, 2.2, .12);
    },
    katir() {
      kutu(-.6, 0, 0, 6.6, 2, 1.6, '#8c8f86'); kutu(3.4, 0, .1, 2, 2.4, 1.7, '#d09a2f'); cam(4.2, 0, .7, .8, .9, .5);
      for (const x of [-2.6, -.4]) for (const s of [1, -1]) kutu(x, s * 2.05, .1, 2, 1.9, 1.7, s > 0 ? '#a5502f' : '#4f6f7f');
      kutu(-1.5, 0, 1.1, 3.4, 1.2, .5, '#5a5d58'); cift(1.6, 1.7, 0, .5, 1.8, .4, '#55584f'); cmotor(-4.4, .75, 0, .8, '#ffb054'); cnamlu(4.2, 1.25, -.4, 2, .14);
    },
    atmaca() {
      tup(1, 0, 0, .25, 1.05, 7.4, '#6d7a63', 7); kutu(-1.8, 0, 0, 3.4, 2.4, 1.1, '#59654f');
      levha([[1.6, .8], [-1.6, 4.8], [-3.2, 5], [-2.8, .8]], .24, -.1, '#7d8a6f'); levha([[3.6, .3], [2.6, 1.7], [2, 1.7], [2.2, .3]], .14, .1, '#a03c28');
      cift(-3, 1.2, .9, 1.7, .16, 1.7, '#4b5644', .3); cam(1.6, 0, .75, 1.4, .55, .6, '#ffd27a'); cmotor(-3.8, .72, 0, .72, '#ff9a4a', 1.2); cnamlu(-.2, 2.3, -.1, 3.2, .18); cift(-1.6, 4.9, 0, 2.2, .24, .4, '#a03c28');
    },
    kervan() {
      kutu(-1, 0, 0, 12, 1.4, 1.4, '#70747a');
      const r = ['#b2562e', '#c79a3a', '#48707d', '#8d8f88', '#7a3f33', '#5e7a58'];
      for (let i = 0; i < 4; i++) for (const s of [1, -1]) { kutu(-5 + i * 2.5, s * 1.75, .1, 2.25, 2.1, 2, r[(i * 2 + (s > 0)) % 6]); kutu(-5 + i * 2.5, s * 1.75, 1.2, 2.3, .2, .15, '#3a3b3d'); }
      kutu(6, 0, .2, 3, 3, 2, '#d8d2c2'); kutu(7.5, 0, 0, 1, 2, 1.2, '#b2562e'); cam(6.6, 0, 1.2, 1, 1.1, .5); taret(4, 0, 1.3, .8);
      kutu(-7, 0, 0, 1.8, 4, 1.8, '#55585c'); cmotor(-8.3, 1.3, 0, 1, '#ffb054', 1.1); motor(-8.3, 0, .2, .7, '#ffb054'); cnamlu(7.4, 1.4, -.5, 2.2, .2);
    },
    engerek() {
      tup(1.6, 0, 0, .15, .9, 8.4, '#24302f', 6); kutu(-2, 0, .1, 3.6, 2, 1, '#1c2625');
      levha([[-3.4, .6], [1.8, 4.6], [3.4, 4.7], [1.2, 3], [.4, .6]], .22, 0, '#2f4a46'); levha([[-2.6, .7], [-4.6, 3], [-5.2, 3], [-4, .7]], .18, .1, '#1f8f79');
      cifttup(.8, 4.7, 0, .12, .4, 5, '#24302f', 6); isik(-1.2, 2, .2, 2.4, .12, .1, '#3affc8'); isik(-1.2, -2, .2, 2.4, .12, .1, '#3affc8');
      cam(1.8, 0, .6, 1.5, .5, .5, '#5affd0'); cmotor(-4.2, .65, .1, .65, '#4affd0', 1.4); G.push([3.4, 4.7], [3.4, -4.7]);
    },
    kartal() {
      tup(1.4, 0, 0, .5, 1.4, 9.4, '#d5d3cb', 8); kutu(-2.4, 0, .1, 4.6, 3.2, 1.5, '#aeb0ac');
      levha([[2.4, 1], [-1.2, 6.6], [-3.6, 7], [-3.8, 1]], .32, -.2, '#3d5c8f'); levha([[1.4, 1], [-1.8, 4.6], [-3, 4.6], [-3, 1]], .24, .75, '#c9c7be');
      cift(-3.8, 2, 1.3, 2.4, .2, 2.4, '#b4342b', .35); cam(2.6, 0, 1, 1.7, .7, .7, '#9fd0ff'); cmotor(-5.2, 1, 0, .95, '#7f9cff', 1.4); cmotor(-4.8, 2.5, -.1, .55, '#7f9cff'); cnamlu(.6, 3.3, -.2, 4.4, .28); cift(-2.4, 6.8, -.1, 3, .3, .6, '#b4342b');
    },
    muhafiz() {
      kutu(0, 0, 0, 12, 3.6, 2, '#5b6470'); tup(7.4, 0, 0, .8, 2, 3.4, '#4a525d', 6); levha([[2, 1.6], [-2, 5.2], [-6.4, 5.4], [-6, 1.6]], .8, -.2, '#6d7783');
      kutu(-2.6, 0, 1.5, 4.4, 2.2, 1.4, '#7d8792'); kutu(-3.2, 0, 2.5, 2, 1.4, .9, '#8f99a3'); cift(2, 1.9, .4, 5, .4, 1.2, '#d38b2c'); taret(2.6, 0, 1.4, 1.1); taret(-6, 0, 1.3, 1);
      for (let i = 0; i < 5; i++) { isik(-4.4 + i * .8, 1.12, 1.6, .4, .06, .2, '#ffe2a0'); isik(-4.4 + i * .8, -1.12, 1.6, .4, .06, .2, '#ffe2a0'); }
      cam(-1.4, 0, 2.5, .7, .9, .4, '#ffe2a0'); cmotor(-7, 1.2, 0, 1.2, '#ff9a5a', 1.3); cmotor(-6.8, 3.8, -.2, .8, '#ff9a5a'); cnamlu(5.4, 1.7, -.2, 5, .34);
    },
    firtina() {
      kutu(-1, 0, 0, 18, 3, 2.2, '#394450'); kutu(8.6, 0, 0, 4, 6.4, 1.8, '#465360'); levha([[11.6, 0], [10.4, 3.2], [8, 3.4], [8, 0]], 1, 0, '#52606e');
      levha([[-2, 1.4], [-5, 6.4], [-9.6, 6.8], [-9, 1.4]], .9, -.3, '#465360'); cift(-1, 2.4, .1, 9, 1.4, 1.4, '#2d3640'); kutu(-4, 0, 1.8, 6, 2, 1.6, '#5d6b79'); kutu(-5, 0, 3, 2.6, 2.8, .9, '#6d7b89');
      tup(6, 0, 1.2, .4, .5, 12, '#22282f', 8); isik(4, .5, 1.3, 7, .1, .1, '#8fd0ff'); isik(4, -.5, 1.3, 7, .1, .1, '#8fd0ff');
      for (const [x, y] of [[2, 2.4], [2, -2.4], [-7, 3.8], [-7, -3.8]]) taret(x, y, 1, 1);
      for (let i = 0; i < 8; i++) { isik(-6.6 + i * .8, 1.02, 2, .4, .06, .2, '#cfe6ff'); isik(-6.6 + i * .8, -1.02, 2, .4, .06, .2, '#cfe6ff'); }
      cmotor(-10.4, 1.1, 0, 1.3, '#6fb4ff', 1.5); cmotor(-10, 4.6, -.3, 1, '#6fb4ff', 1.2); G.push([12, 0]);
    },
    hukumdar() {
      kutu(-1, 0, 0, 24, 4.6, 3, '#26242b'); tup(13.6, 0, 0, .7, 3, 6, '#34313b', 6); levha([[6, 2], [0, 6], [-10, 9.6], [-13.4, 9.8], [-12, 2]], 1.3, -.4, '#322f39');
      levha([[4, 2], [-1, 5], [-9, 6.4], [-9, 2]], .5, .9, '#c79a3f'); kutu(-4, 0, 2.4, 11, 3, 2, '#3b3843'); kutu(-6, 0, 3.9, 5, 4.4, 1.2, '#4a4653'); kutu(-6.4, 0, 5, 2.4, 2, 1.2, '#c79a3f');
      cift(3, 2.7, .6, 12, .5, 1, '#c79a3f'); cifttup(9, 1.3, 1.4, .35, .5, 10, '#17161a', 8); G.push([14.2, 1.3], [14.2, -1.3]);
      for (const [x, y] of [[4, 3.4], [-1, 5], [-9, 7.4]]) for (const s of [1, -1]) taret(x, y * s, 1.5, 1.25);
      for (let i = 0; i < 12; i++) for (const s of [1, -1]) isik(-9 + i * .85, s * 1.53, 2.6, .45, .06, .25, '#ffd890');
      isik(-6, 2.25, 4, 4, .06, .3, '#ffd890'); isik(-6, -2.25, 4, 4, .06, .3, '#ffd890');
      cmotor(-14, 1.6, 0, 1.7, '#ffb44a', 1.6); cmotor(-14, 5, -.4, 1.3, '#ffb44a', 1.4); cmotor(-13.6, 8.2, -.4, .9, '#ffb44a', 1.2);
    },
    mekik() {
      kutu(0, 0, 0, 5, 2, 1.7, '#d6d2c6'); tup(3, 0, 0, .5, 1.1, 1.8, '#c4bfb0', 8); cam(2.6, 0, .6, .8, .7, .5); levha([[-.4, .8], [-1.8, 2.7], [-2.6, 2.7], [-2.6, .8]], .2, -.4, '#5c86a0');
      kutu(-1.8, 0, 1.4, 1.6, .2, 1.4, '#5c86a0'); isik(0, 1.03, .3, 2.6, .05, .3, '#ffe9b8'); isik(0, -1.03, .3, 2.6, .05, .3, '#ffe9b8'); cmotor(-2.9, .55, 0, .5, '#8fd8ff');
    },
    yolcu() {
      tup(0, 0, 0, 1.5, 1.6, 14, '#e6e2d6', 12); kure(7, 0, 0, 2.4, 1.5, 1.5, '#e6e2d6'); cam(7.6, 0, .9, 1.1, .8, .6); kutu(-1, 0, 1.4, 9, 1.8, 1, '#c8d6dc');
      for (let i = 0; i < 16; i++) for (const s of [1, -1]) { isik(-6 + i * .75, s * 1.42, .55, .4, .1, .3, '#ffe2a6'); if (i < 11) isik(-5 + i * .75, s * .92, 1.5, .4, .06, .3, '#ffe2a6'); }
      levha([[-3, 1.2], [-6, 4.6], [-7.6, 4.6], [-7, 1.2]], .4, 0, '#2f6f9a'); kutu(-6, 0, 2.4, 2.4, .3, 2, '#2f6f9a'); cmotor(-7.6, .8, 0, .85, '#9fdcff'); cmotor(-7, 4.4, 0, .6, '#9fdcff');
    },
    yat() {
      kure(0, 0, 0, 7, 1.9, 1.1, '#f4f1e8', 18); levha([[1, 1], [-3, 3.6], [-5.6, 3.8], [-5, 1]], .24, 0, '#f4f1e8'); kure(-.6, 0, .8, 3.2, 1.2, .8, '#17191d'); isik(-.6, 0, 1.6, 3, .1, .1, '#fff0c8');
      cift(0, 1.75, .1, 7, .12, .25, '#d9a94a'); isik(-1, 2.5, .15, 2.6, .1, .06, '#ffdf9a'); isik(-1, -2.5, .15, 2.6, .1, .06, '#ffdf9a'); cmotor(-6, .8, 0, .6, '#ffe6b0', 1.3);
    },
    korsan() {
      kutu(-.6, 0, 0, 4.6, 1.8, 1.2, '#2a2224'); tup(2.8, 0, 0, .1, .8, 3.2, '#8c1f1a', 5); levha([[.4, .8], [2.6, 3.6], [.4, 3], [-1, 4.6], [-1.6, 3], [-3.4, 3.8], [-2.8, .8]], .22, 0, '#7e1c18');
      cift(-1, 1, .8, 2.6, .2, .8, '#b8b0a0', .5); cam(.9, 0, .65, .8, .5, .4, '#ff5040'); kure(-.8, 0, .8, .5, .5, .4, '#d8d0c0', 8); cmotor(-3.2, .6, 0, .6, '#ff4a2a', 1.3); cnamlu(1.8, 1.4, 0, 2.6, .16);
    },
    reis() {
      kutu(-1, 0, 0, 12, 3.4, 2, '#231c1e'); tup(7, 0, 0, .2, 1.9, 5, '#8c1f1a', 5); levha([[3, 1.6], [6, 5.6], [2, 5], [-1, 7.6], [-3, 5], [-7, 6.6], [-6, 1.6]], .6, 0, '#6a1815'); kutu(-3, 0, 1.7, 4, 2, 1.5, '#3a2c2c');
      kure(3.4, 0, 1.1, 1.3, 1.1, .8, '#d8d0c0', 9); isik(3.9, .45, 1.7, .4, .3, .2, '#ff3a20'); isik(3.9, -.45, 1.7, .4, .3, .2, '#ff3a20'); taret(0, 2.6, 1, 1.1); taret(0, -2.6, 1, 1.1);
      for (let i = 0; i < 4; i++) cift(-5 + i * 1.8, 1.9, 1, .3, .3, 1.8, '#b8b0a0', .6); cmotor(-7.4, 1.1, 0, 1.2, '#ff4a2a', 1.4); cmotor(-7, 3.8, 0, .8, '#ff4a2a'); cnamlu(4.4, 2.6, 0, 4, .3);
    },
    haydut() {
      tup(0, 0, 0, .5, .7, 5, '#6b5846', 7); kutu(.2, 0, .6, 1.6, 1, .6, '#b06a2c', .1); cift(-.4, 1.5, 0, .3, 2.2, .3, '#4a4440'); cifttup(-.6, 2.6, 0, .3, .5, 3, '#8a7a50', 7); kutu(-1.4, .3, .8, 1.2, .5, .5, '#7a3a2a', .4, .2, .5);
      cam(1.4, 0, .5, .7, .4, .4, '#ffb060'); motor(-2.6, 0, 0, .6, '#ff7a30'); cmotor(-2.2, 2.6, 0, .4, '#ff7a30'); namlu(2.4, .5, .1, 2, .15);
    },
    asker() {
      levha([[5, 0], [1.6, 1.3], [-3.4, 1.6], [-3.4, 0]], 1, 0, '#4d5a45'); levha([[1, 1.2], [-1.4, 4.2], [-3.4, 4.2], [-3, 1.2]], .24, 0, '#5f6e55'); kutu(-1.4, 0, .8, 2.8, 1.2, .5, '#3d4837'); cift(-1.9, 2.9, .2, 1.4, .8, .12, '#e5e0d0');
      cift(-2.8, 1.5, .9, 1.3, .14, 1.4, '#3d4837', .35); cam(1, 0, .75, 1.1, .5, .45, '#c8ff9a'); cmotor(-3.8, .7, 0, .6, '#b8ff9a', 1.2); cnamlu(1.6, 1.8, 0, 2.8, .17); isik(-3.2, 4.3, .1, .3, .2, .2, '#ff4030'); isik(-3.2, -4.3, .1, .3, .2, .2, '#40ff60');
    },
    parali() {
      levha([[7, 0], [0, 1.8], [-4, 5.6], [-5.2, 5.6], [-3.6, 0]], .7, 0, '#1d1c22'); levha([[3, 0], [-1, 1.2], [-3.4, 1.4], [-3.4, 0]], .6, .6, '#2c2a34'); isik(-1.6, 2.3, .5, 3.4, .1, .08, '#b070ff'); isik(-1.6, -2.3, .5, 3.4, .1, .08, '#b070ff');
      cam(1.2, 0, .8, 1.3, .45, .4, '#d0a0ff'); cmotor(-4, .9, .1, .7, '#b080ff', 1.4); cnamlu(1.4, 2, -.1, 3, .2);
    },
    birlik() {
      kutu(-.4, 0, 0, 5.6, 2.2, 1.5, '#8a3040'); kutu(3, 0, 0, 1.8, 3.4, 1.7, '#5a2530'); kutu(3.9, 0, 0, .5, 3.8, 1.9, '#c9b9a8'); levha([[.6, 1], [.2, 4], [-2.4, 4.4], [-2.8, 1]], .6, 0, '#a83a4c'); cift(-1, 4.3, 0, 3.4, .5, 1.1, '#4a2028');
      cam(1, 0, .8, .9, .6, .5, '#ffb0c8'); kutu(-1.6, 0, 1, 2, 1, .6, '#c9b9a8'); cmotor(-3.6, .7, 0, .7, '#ff7aa8', 1.1); cnamlu(2, 2.4, .1, 3, .22);
    },
    konsor() {
      tup(1.8, 0, 0, .1, .7, 7, '#d8e4e2', 6); kure(-1.4, 0, 0, 2, 1.1, .9, '#d8e4e2', 12); const g = new T.TorusGeometry(2.9, .28, 6, 28); ekle(P, g, '#2f9f98', -1.4, 0, 0); cift(-1.4, 2, 0, .4, 1.8, .2, '#7f9a98');
      const h = new T.TorusGeometry(2.9, .1, 4, 28); ekle(L, h, '#5fffe8', -1.4, 0, .28); cam(.2, 0, .6, 1, .4, .4, '#8ffff0'); motor(-3.6, 0, 0, .7, '#5fffe8', 1.5); cnamlu(.6, 2.9, 0, 2.6, .13);
    },
    kruvaziyer() {
      tup(0, 0, 0, 3.4, 4, 38, '#f1ede2', 14); kure(19, 0, 0, 6, 3.4, 3.4, '#f1ede2', 16); kutu(-2, 0, 3.4, 26, 4.6, 2, '#dfe6e6'); kutu(-3, 0, 5, 18, 3.4, 1.6, '#f1ede2'); kutu(-13, 0, 6.6, 3, 2, 3, '#c8432b'); kure(8, 0, 4.4, 3, 2, 1.8, '#3f7f9a', 12);
      for (let i = 0; i < 34; i++) for (const s of [1, -1]) { isik(-17 + i, s * 3.55, 1.4, .5, .12, .45, '#ffe2a6'); isik(-17 + i, s * 3.75, -.2, .5, .12, .45, i % 4 ? '#ffd48a' : '#8fe0ff'); if (i < 24) isik(-13.4 + i, s * 2.35, 3.8, .5, .1, .5, '#ffe2a6'); if (i < 16) isik(-10.6 + i, s * 1.75, 5.2, .5, .1, .5, '#fff0c8'); }
      kutu(-4, 0, 5.9, 8, 1.8, .2, '#2f8fae'); isik(-4, 0, 6.02, 7.4, 1.3, .1, '#3ac8e8'); levha([[-8, 3], [-15, 9], [-19, 9], [-18, 3]], .8, 0, '#c8432b'); cmotor(-20, 1.8, 0, 1.6, '#9fdcff', 1.2); cmotor(-19, 7.6, 0, 1.1, '#9fdcff');
    },
    kalyon() { // korsanların çalıp zırhladığı yolcu gemisi
      C.kruvaziyer(); for (let i = 0; i < 6; i++) cift(-14 + i * 5.4, 4.6, .2, 4.2, 1.1, 3.4, i % 2 ? '#3a2a28' : '#5c241e', 0, 0, .05); for (let i = 0; i < 5; i++) cift(-11 + i * 5, 6.4, .6, .5, 3, .5, '#cfc6b2', .3, 0, -.5);
      tup(26, 0, 0, .1, 2.6, 7, '#8c1f1a', 5); kure(17, 0, 3.6, 2.2, 1.9, 1.5, '#d8d0c0', 10); isik(18.2, .8, 4.7, .7, .6, .3, '#ff2a14'); isik(18.2, -.8, 4.7, .7, .6, .3, '#ff2a14'); taret(3, 0, 6.4, 1.7); taret(-9, 0, 6.8, 1.7); taret(11, 0, 5, 1.3); cnamlu(16, 4.6, .4, 7, .5);
    },
    dretnot() {
      kutu(-2, 0, 0, 40, 9, 5, '#3a3536'); levha([[30, 0], [20, 5], [6, 6.5], [-6, 15], [-22, 18], [-26, 13], [-20, 0]], 3, 0, '#4a4344'); levha([[16, 2], [22, 9], [12, 8], [6, 14], [2, 8]], 1.2, .4, '#6a5f5c'); kutu(-6, 0, 4, 20, 6, 3, '#4f484a'); kutu(-10, 0, 7, 9, 9, 2.4, '#5d5557'); kutu(-11, 0, 9, 4, 4, 2.4, '#756a68');
      kure(15, 0, 3, 5, 3.6, 2.6, '#d8d0c0', 12); isik(17.6, 1.6, 4.9, 1.6, 1.1, .4, '#ff3018'); isik(17.6, -1.6, 4.9, 1.6, 1.1, .4, '#ff3018'); for (let i = 0; i < 7; i++) cift(-18 + i * 4.4, 5, 3, .7, .7, 5, '#cfc6b2', .6);
      for (const [x, y] of [[6, 5], [-6, 10], [-17, 13]]) for (const s of [1, -1]) taret(x, y * s, 2.6, 2.4); for (let i = 0; i < 16; i++) for (const s of [1, -1]) isik(-15 + i * 1.1, s * 3.06, 4.4, .6, .1, .5, '#ff8a4a'); isik(-10, 4.6, 7.2, 7, .1, .5, '#ffb070'); isik(-10, -4.6, 7.2, 7, .1, .5, '#ffb070');
      cmotor(-23, 3, 0, 2.6, '#ff4a2a', 1.4); cmotor(-23, 10, 0, 2, '#ff4a2a', 1.2); cnamlu(24, 3, .5, 10, .7);
    },
    iskelet() { // Kemik Tarlası'ndaki dev uzay canavarı
      const k = '#cfc4a8'; for (let i = 0; i < 17; i++) kure(-60 + i * 7, Math.sin(i * .35) * 5, 0, 4, 2.4, 2.6, k, 8);
      for (let i = 0; i < 10; i++) { const r = 11 + Math.sin(i / 9 * Math.PI) * 15, y = Math.sin((i + 3) * .35) * 5, x = -39 + i * 7; for (const s of [1, -1]) ekle(P, new T.TorusGeometry(r, 1.1, 5, 14, 2.5), k, x, y, 0, 0, Math.PI / 2, 0), ekle(P, new T.TorusGeometry(r * .92, 1, 5, 12, 1.9), k, x, y + s * r * .1, -2, s > 0 ? .4 : 2.4, Math.PI / 2, 0); }
      kure(64, 4, 0, 15, 10, 8, k, 12); kutu(80, 4, -2, 18, 9, 3, k, 0, .1); kure(68, 9, 5, 3.4, 3, 3, '#14100c', 8); kure(68, -1, 5, 3.4, 3, 3, '#14100c', 8); for (let i = 0; i < 6; i++) for (const s of [1, -1]) ekle(P, new T.ConeGeometry(.9, 4, 5), '#e6dcc4', 74 + i * 2.6, 4 + s * 4, -4, -Math.PI / 2);
    },
    // ---- büyük gemiler: korvetler ve kruvazörler ----
    kama() { // çatal burunlu hızlı korvet, iki yan gövde ortadakine köprülerle bağlı
      kutu(-3, 0, 0, 23, 3.4, 2.4, '#59636d'); levha([[8, .4], [19, 1], [17, 2.5], [8, 3.4]], 1.3, .1, '#d8d3c4'); kutu(9.4, 0, -.1, 3, 2.6, 1.6, '#3a424a'); isik(12.6, .62, .5, 7.4, .1, .1, '#8fe4ff'); isik(12.6, -.62, .5, 7.4, .1, .1, '#8fe4ff');
      levha([[1, 5.2], [6, 6], [10.4, 6.2], [6.2, 7.9], [-11, 8.3], [-14, 7.4], [-13, 5.2]], 1.8, -.2, '#cfcabb'); cift(-4, 6.7, .95, 12, 1, .5, '#59636d'); for (const x of [3.2, -3.4, -10]) cift(x, 3.6, -.1, 2.2, 4, .9, '#3a424a', 0, 0, .12);
      levha([[-8, 8], [-12, 11.4], [-15.4, 11.6], [-13.4, 7.8]], .5, -.2, '#b2402c'); cift(6.2, 6.5, .85, 3, 1.1, .3, '#b2402c', 0, 0, -.12); cift(-13, 2.2, 1.6, 4, .3, 2.6, '#b2402c', .3);
      kutu(-3.4, 0, 1.7, 9, 2.2, 1.4, '#7b858e'); kutu(-4.6, 0, 2.9, 4, 1.5, 1.2, '#8f99a2'); kutu(-6, 0, 4, 1, 3.6, .3, '#3a424a'); cam(-2.4, 0, 3, .9, .8, .5, '#bfeaff'); taret(4.6, 0, 1.5, 1.2); taret(-10.6, 0, 1.5, 1.2); taret(1.4, 6.8, 1.1, 1); taret(1.4, -6.8, 1.1, 1);
      for (let i = 0; i < 9; i++) for (const s of [1, -1]) { isik(-7 + i * .9, s * 1.13, 1.9, .45, .06, .22, '#d6f2ff'); if (i < 6) isik(-10 + i * 1.7, s * 8.05, .2, .7, .1, .16, '#ffb27a'); } cmotor(-15, 1, 0, 1.3, '#7fd4ff', 1.6); cmotor(-14, 6.7, -.2, 1.2, '#7fd4ff', 1.5); cnamlu(13.4, 1.9, .9, 7, .24);
    },
    akrep() { // önde iki kıskaç, sırtta öne uzanan kuyruk topu
      kure(-2, 0, 0, 10, 4.2, 2.2, '#4b4a33', 20); levha([[9, 0], [6, 2.6], [-4, 4.4], [-11, 3.4], [-12, 0]], 1.4, .9, '#6d6a45'); for (let i = 0; i < 5; i++) kutu(5 - i * 3.5, 0, 1.9 + (i == 2) * .1, 2.4, 5.4 - Math.abs(i - 2) * .9, .7, i % 2 ? '#8b8557' : '#5c593b');
      for (const s of [1, -1]) {
        kol(t => { const a = 3.1 - t * 2.7; return [4 + Math.cos(a) * 11.5, s * (3.4 + Math.sin(a) * 7.6), .1 + t * .3, 1.9 - t * .5]; }, 0, .95, 15, '#5c593b', 8); levha([[11, 5.2], [15, 8.8], [19.4, 7.4], [21, 4.2], [17.4, 5.6], [14.4, 4.6]].map(([x, y]) => [x, y * s]), 1.5, .3, '#c98a2c', 0); levha([[12.4, 6.8], [16, 4.4], [20, 1.9], [15.4, 1.8], [11.8, 3.6]].map(([x, y]) => [x, y * s]), 1.1, .3, '#8b8557', 0);
        for (let k = 0; k < 3; k++) kol(t => [-3 - k * 3.2 - t * 3.6, s * (3.4 + t * (6.4 - k * 1.1)), .1 + Math.sin(t * 2.6) * 1.1, .75 * (1 - t * .9)], 0, 1, 7, '#8b8557', 6); for (let i = 0; i < 6; i++) isik(3 - i * 2.2, s * (3.5 - Math.abs(i - 2.6) * .24), 1.75, .8, .14, .14, '#ffb43a'); isik(16.6, s * 6.9, 1.2, 2.6, .16, .12, '#ffb43a');
      }
      for (let i = 0; i < 6; i++) kutu(-12.6 + i * 1.5, 0, 2.2 + Math.sin(i / 5 * 2) * 2.3, 2, 2.3 - i * .2, 1.4, i % 2 ? '#5c593b' : '#8b8557', 0, -.5 + i * .16); tup(1, 0, 4.7, .5, .8, 9, '#26261f', 10); kutu(-2.6, 0, 4.7, 3.4, 1.7, 1.5, '#c98a2c'); isik(1, 0, 5.35, 6, .14, .1, '#ffcf6a'); G.push([6, 0]);
      cam(6.4, 0, 1.8, 1.4, 1, .6, '#ffd27a'); taret(-1, 3, 1.9, 1.1); taret(-1, -3, 1.9, 1.1); taret(-8.4, 2.6, 1.7, 1); taret(-8.4, -2.6, 1.7, 1); cmotor(-13, 2, 0, 1.4, '#ffa23a', 1.5); motor(-13.8, 0, .1, 1.3, '#ffa23a', 1.5); G.push([20, 4], [20, -4]);
    },
    boran() { // uzun kirişli füze kruvazörü, iki yanda dikey füze hücreleri, arkada radar çanağı
      kutu(-1, 0, 0, 40, 3.2, 3, '#33475e'); levha([[24, 0], [22, 2], [15, 4.4], [11, 4.2], [11, 0]], 2.2, 0, '#4d6680'); levha([[23, 0], [20, .9], [14, 1.6], [14, 0]], 1, 1.6, '#c9ced2');
      for (let b = 0; b < 3; b++) { const x = 6 - b * 7; cift(x, 4.6, .1, 5.8, 6, 2.2, b % 2 ? '#4d6680' : '#3d5570'); cift(x, 7.9, .1, 5, .8, 1.5, '#d7a531'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (const s of [1, -1]) { ekle(P, new T.CylinderGeometry(.5, .5, .35, 5), '#1d2630', x - 2 + i * 1.33, s * (2.9 + j * 1.45), 1.35, Math.PI / 2); if ((i + j + b) % 3 == 0) isik(x - 2 + i * 1.33, s * (2.9 + j * 1.45), 1.56, .3, .3, .08, '#ff7a4a'); } }
      kutu(-14, 0, .2, 8, 9, 3, '#3d5570'); levha([[-11, 4], [-15, 9.6], [-21, 10.4], [-20, 3.5]], 1, 0, '#4d6680'); cift(-18.4, 9.8, .6, 3.4, .4, 2, '#d7a531');
      kutu(-3, 0, 2.2, 12, 2.4, 1.6, '#c9ced2'); kutu(-9.4, 0, 2.7, 5, 5, 2.4, '#5f7890'); kutu(-9.8, 0, 4.4, 3, 3.4, 1.2, '#c9ced2'); cam(-7.4, 0, 3.9, .8, 1.6, .5, '#bfe0ff'); ekle(P, new T.CylinderGeometry(3.1, 1.1, 1.1, 18), '#c9ced2', -15, 0, 3.6, Math.PI / 2); ekle(P, new T.CylinderGeometry(2.4, 2.4, .2, 18), '#33475e', -15, 0, 4.2, Math.PI / 2); isik(-15, 0, 4.5, .7, .7, .5, '#8fd0ff');
      taret(12.6, 0, 1.6, 1.3); taret(16.8, 0, 2.2, 1); taret(-17, 6.4, .9, 1.2); taret(-17, -6.4, .9, 1.2); for (let i = 0; i < 14; i++) for (const s of [1, -1]) isik(-8.4 + i * .85, s * 1.23, 2.5, .42, .06, .24, '#dcecff');
      isik(12, 3.7, 1.2, 3, .1, .1, '#8fd0ff'); isik(12, -3.7, 1.2, 3, .1, .1, '#8fd0ff'); cmotor(-21.4, 1.4, 0, 1.6, '#6fa8ff', 1.5); cmotor(-19.4, 4, -.2, 1.2, '#6fa8ff', 1.3); cmotor(-21, 8, 0, 1, '#6fa8ff', 1.2); cnamlu(19, 1.5, -.6, 8, .3);
    },
    tunc() { // üst üste zırh levhalı ağır kruvazör, burnu mahmuzlu
      kutu(-3, 0, -.2, 38, 12, 4, '#3b322b'); levha([[26, 0], [21, 4.4], [12, 7], [12, 0]], 3.2, 0, '#9a6233'); levha([[24.6, 0], [19, 2.2], [9, 3.4], [9, 0]], 1.2, 1.9, '#c58a4a');
      for (let i = 0; i < 4; i++) { const x = 9 - i * 7.4; levha([[x + 3.8, 4.8], [x + 2.4, 10.6 + i * .9], [x - 3, 11.8 + i * .9], [x - 4, 4.8]], 2.6, .5 + (i % 2) * .5, i % 2 ? '#7d4e2b' : '#a56c39'); cift(x - .4, 9.4 + i * .8, 2.3 + (i % 2) * .5, 4, .5, .5, '#3b322b', 0, 0, -.12); } cift(-21, 8, .4, 4, 8, 3.4, '#5a4433');
      kutu(-5, 0, 2.7, 22, 6, 2.2, '#5a4433'); kutu(-8, 0, 4.6, 12, 4.6, 1.8, '#8b8071'); kutu(-10, 0, 6.2, 5, 6.4, 1.5, '#5a4433'); kutu(-10.6, 0, 7.5, 2.6, 2.6, 1.3, '#c58a4a'); cam(-7.6, 0, 6.4, .7, 2.2, .5, '#ffdca0'); cifttup(-15.4, 1.5, 5, .8, 1, 3, '#2a2522', 10);
      for (const [x, y, z, b] of [[12.5, 0, 2.7, 1.9], [5.4, 0, 3.9, 1.8]]) taret(x, y, z, b); for (const [x, y] of [[8, 8], [-6.5, 9.4], [-14, 11]]) for (const s of [1, -1]) taret(x, y * s, 2.3, 1.5);
      for (let i = 0; i < 12; i++) for (const s of [1, -1]) isik(-13.4 + i, s * 2.33, 4.9, .5, .08, .3, '#ffd08a'); for (let i = 0; i < 7; i++) for (const s of [1, -1]) isik(14 - i * .1 - i * 5, s * 5.9 * (i ? 1.03 : .9), 1.7, 1, .16, .2, '#ff8f45');
      cmotor(-23, 2, 0, 1.9, '#ff9a4a', 1.4); cmotor(-23.4, 6.2, 0, 1.6, '#ff9a4a', 1.3); cmotor(-23.4, 10, 0, 1.3, '#ff9a4a', 1.2); cnamlu(20, 3.6, .2, 7, .42);
    },
    hakan() { // amiral gemisi: üç dişli burun, geniş kanatlar, kıç kulesi
      kutu(-4, 0, 0, 44, 6, 4.4, '#d9d2c2'); tup(23, 0, 0, .5, 2.9, 14, '#b9b1a0', 8); levha([[20, 1.4], [6, 4.4], [4, 0], [18, 0]], 1, 1.9, '#8e2430');
      levha([[25, 7.2], [22, 9], [6, 10.6], [-8, 9], [-6, 4], [4, 5.4], [14, 6.4]], 2.4, 0, '#c9c1af'); levha([[23, 7.5], [10, 9.3], [2, 8.6], [6, 7.4]], .5, 1.4, '#8e2430'); cift(4, 4.4, 0, 5, 5, 1.6, '#3a3840');
      levha([[-4, 8], [-13, 19], [-25, 23], [-28, 21], [-22, 12], [-22, 3]], 1.7, -.3, '#d9d2c2'); levha([[-9, 9], [-15, 16.4], [-23, 19.6], [-20, 11]], .5, .9, '#8e2430'); cift(-23.6, 21.4, .2, 8, .8, 2.4, '#3a3840', 0, 0, -.08); cift(-16, 8, .8, 9, 4, 1.8, '#a79f8e');
      kutu(-8, 0, 3, 24, 4.4, 2, '#a79f8e'); kutu(-13, 0, 4.9, 12, 6.4, 2, '#d9d2c2'); kutu(-15, 0, 6.8, 7, 9, 1.5, '#a79f8e'); kutu(-16, 0, 8.3, 3.6, 4, 1.8, '#8e2430'); cam(-11.6, 0, 6.9, .9, 3, .6, '#cfe6ff'); kutu(-18, 0, 10, .4, .4, 3.5, '#3a3840'); cifttup(4, 1.1, 2.6, .5, .7, 14, '#26252b', 10); G.push([11, 1.1], [11, -1.1]);
      for (const [x, y, z, b] of [[14, 8.2, 1.5, 1.4], [1, 9, 1.5, 1.6], [-12, 12.5, 1.2, 1.7], [-20, 15.5, 1.2, 1.5], [-19, 5.5, 2.4, 1.5]]) for (const s of [1, -1]) taret(x, y * s, z, b);
      for (let i = 0; i < 15; i++) for (const s of [1, -1]) { isik(-18 + i * .8, s * 3.24, 5.1, .45, .08, .34, '#ffe9bd'); if (i < 11) isik(-3 + i * 1.2, s * 2.24, 3.3, .5, .08, .26, '#ffe9bd'); if (i < 7) isik(8 + i * 2, s * (10.6 - i * .24), .2, .9, .14, .2, '#ff5a5a'); }
      cmotor(-27, 1.7, 0, 2, '#ff6a7a', 1.5); cmotor(-24, 6.5, 0, 1.7, '#ff6a7a', 1.4); cmotor(-23.4, 14, -.3, 1.3, '#ff6a7a', 1.3); cnamlu(24, 8.1, 0, 8, .4);
    },
    korvet_vaelis() { // pasifistlerin hikâyede verdiği Sael: ince burun, gövdeyi saran iki kat kanat
      kure(-2, 0, 0, 8, 2.6, 1.7, '#34315a', 22); kol(t => [1 + t * 14, 0, .15 + t * .2, 2.2 * (1 - t * .97) + .04], 0, 1, 12, '#4a4672', 12); kure(1.5, 0, .9, 4.2, 1.2, .8, '#8f88c4', 16);
      for (const s of [1, -1]) {
        const dis = t => [5 - t * 17, s * (1.3 + 9.5 * Math.sin(t * 2.35)), .1 + t * .6, 1.45 * (1 - t * .95) + .03], ic = t => [2 - t * 13, s * (1.2 + 5.4 * Math.sin(t * 2.1)), .5 + t * .7, .9 * (1 - t * .94) + .03], on = t => [6 + t * 6.5, s * (1 + 3.1 * Math.sin(t * 2.5)), .3, .55 * (1 - t * .94) + .03];
        kol(dis, 0, .6, 13, '#4a4672', 10); kol(dis, .6, 1, 9, '#c9c2f0', 10); kol(ic, 0, 1, 14, '#6f6aa0', 9); kol(on, 0, 1, 10, '#c9c2f0', 8); levha([[3, 1.5], [-1, 6.4], [-6, 9], [-8, 5.5], [-7, 1.5]].map(([x, y]) => [x, y * s]), .16, -.1, '#22203e', 0);
        for (const t of [.12, .24, .36, .48, .6, .72]) { const q = dis(t); isik(q[0], q[1], q[2] + q[3] * .72, .5, .2, .14, '#7dffe0'); } for (let i = 0; i < 6; i++) isik(8.5 - i * 1.3, s * (.45 + i * .1), .95 + i * .09, .6, .1, .1, '#7dffe0');
      }
      { const g = new T.SphereGeometry(1, 16, 10); g.scale(1.5, 1.2, .7); ekle(L, g, '#9dffe8', -3.6, 0, 1.45); const h = new T.TorusGeometry(2.2, .14, 6, 40); ekle(L, h, '#b48aff', -3.6, 0, 1.45); }
      cmotor(-9, 1.3, 0, .9, '#7dffe0', 1.6); motor(-10, 0, .2, 1, '#b48aff', 1.7); G.push([13, .5], [13, -.5]);
      const k = .73; for (const q of [...P, ...L]) q.geo.scale(k, k, k); for (const m of N) { m.x *= k; m.y *= k; m.z *= k; m.r *= k; } G = G.map(([x, y]) => [x * k, y * k]);
    },
    // ---- istasyonlar ----
    ist_eski() {
      const g = new T.TorusGeometry(17, 1.7, 7, 36, TAU * .8); ekle(P, g, '#7b7268', 0, 0, 0); // halkanın bir parçası kopuk
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .2; kutu(Math.cos(a) * 9, Math.sin(a) * 9, 0, 16, 1.1, 1.1, '#5b534b', 0, 0, a); }
      ekle(P, new T.CylinderGeometry(4.6, 5.4, 8, 10), '#8d8478', 0, 0, 0, Math.PI / 2); ekle(P, new T.CylinderGeometry(2.6, 3.6, 5, 8), '#a3552c', 0, 0, 5.5, Math.PI / 2);
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU * .8; if (i % 5 == 3) continue; isik(Math.cos(a) * 17, Math.sin(a) * 17, 1.7, .9, .9, .15, i % 7 ? '#ffc878' : '#ff5a30'); }
      for (let i = 0; i < 9; i++) { const a = rnd() * TAU * .8; kutu(Math.cos(a) * 19, Math.sin(a) * 19, rnd(), 2.4, 2, 1.5, ['#8f4a2c', '#5d6a5c', '#a09684'][i % 3], 0, 0, a); }
      kutu(-9, 15, 0, 5, .4, .4, '#777', 0, .4, .8); levha([[20, 3], [32, 3], [32, 8], [20, 8]], .15, 0, '#2d3e58', 0); levha([[20, -8], [30, -8], [29, -3], [20, -3]], .15, 0, '#2d3e58', 0); isik(0, 0, 8.2, 1.2, 1.2, .3, '#ff4a2a');
    },
    ist_halka() {
      ekle(P, new T.TorusGeometry(20, 2.2, 8, 44), '#c9c4b8', 0, 0, 0); ekle(P, new T.TorusGeometry(12, .9, 6, 36), '#9a968c', 0, 0, 1);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; kutu(Math.cos(a) * 11, Math.sin(a) * 11, 0, 18, 1.2, 1.2, '#8a867c', 0, 0, a); kutu(Math.cos(a) * 20, Math.sin(a) * 20, 0, 5.4, 4.4, 5, i % 2 ? '#b8502e' : '#5b7480', 0, 0, a); }
      ekle(P, new T.CylinderGeometry(4, 6, 9, 12), '#d8d3c6', 0, 0, 1, Math.PI / 2); kure(0, 0, 6, 3.6, 3.6, 3, '#7e96a0');
      for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; isik(Math.cos(a) * 20, Math.sin(a) * 20, 2.2, .7, .7, .15, '#ffe2a8'); } isik(0, 0, 9.1, 1, 1, .3, '#ff5a3a');
    },
    // Pasifist gemileri: kemik gibi kıvrık gövde, ortada parlayan çekirdek
    uzayli() {
      kure(0, 0, .1, 3.4, 1.25, .8, '#3d3a5c', 20); kure(1.1, 0, .55, 1.5, .7, .5, '#6f6aa0', 16);
      const yay = (s, r0, a0, a1, kal, y) => { const f = t => { const a = a0 + (a1 - a0) * t; return [-1.6 + Math.cos(a) * r0 * 1.12, s * Math.sin(a) * r0, .05 + t * .3 - y, kal * (1 - t * .95) + .02]; }; kol(f, 0, .55, 9, '#4a4672'); kol(f, .55, 1, 8, '#8f88c4'); };
      for (const s of [1, -1]) { yay(s, 3.3, 1.95, -.05, .95, 0); yay(s, 2.3, 2.2, .75, .55, .15); yay(s, 4.1, 2.3, 1.25, .55, .1); levha([[.2, .9], [-1.4, 2.7], [-2.6, 2.6], [-1.8, .8]], .16, 0, '#2c2a48', 0); }
      { const g = new T.SphereGeometry(1, 14, 9); g.scale(.75, .55, .4); ekle(L, g, '#7dffe0', -.7, 0, .72); } for (const s of [1, -1]) for (let i = 0; i < 4; i++) isik(.4 + i * .55, s * (.72 - i * .1), .62 - i * .03, .3, .12, .1, '#7dffe0');
      cmotor(-3.1, .8, 0, .45, '#7dffe0', 1.4); G.push([3.2, 0]);
    },
    uzayli_ana() {
      kure(0, 0, 0, 9, 4.2, 2.4, '#3d3a5c', 24); kure(4.2, 0, 1.3, 4.2, 2.4, 1.3, '#6f6aa0', 20);
      for (const s of [1, -1]) for (let k = 0; k < 3; k++) { const f = t => { const a = 1.5 + k * .42 - t * 1.75, r = 6.4 + k * 1.5; return [-3 - k * 1.6 + Math.cos(a) * r, s * Math.sin(a) * r, .2 + t * .8, 1.75 * (1 - t * .96) + .03]; }; kol(f, 0, .58, 11, '#4a4672', 12); kol(f, .58, 1, 9, '#8f88c4', 12); }
      { const h = new T.TorusGeometry(3.1, .22, 6, 40); ekle(L, h, '#7dffe0', -2, 0, 2.05); const g = new T.SphereGeometry(1, 16, 10); g.scale(1.9, 1.9, .9); ekle(L, g, '#b48aff', -2, 0, 1.75); }
      for (const s of [1, -1]) for (let i = 0; i < 9; i++) isik(6.6 - i * 1.5, s * (1.1 + Math.sin(i / 8 * 3) * 2.1), 1.75 - Math.abs(i - 4) * .1, .5, .22, .16, '#7dffe0');
      cmotor(-8.6, 2, 0, 1.1, '#7dffe0', 1.4); motor(-9.2, 0, .2, 1.3, '#b48aff', 1.4); G.push([8, 0]);
    },
    ist_uzayli() {
      kure(0, 0, 1, 8, 8, 5.5, '#4a4672', 28); { const g = new T.TorusGeometry(12.5, 1.1, 10, 56); ekle(P, g, '#6f6aa0', 0, 0, 0); const h = new T.TorusGeometry(12.5, .22, 6, 56); ekle(L, h, '#7dffe0', 0, 0, 1.1); const e = new T.TorusGeometry(5.2, .2, 6, 44); ekle(L, e, '#b48aff', 0, 0, 5.3); }
      for (let k = 0; k < 7; k++) { const b = k * TAU / 7, f = t => { const r = 6.5 + t * 16.500, a = b + t * t * .95; return [Math.cos(a) * r, Math.sin(a) * r, Math.sin(t * 3) * 1.8, 2.2 * (1 - t * .93)]; }; kol(f, 0, .6, 12, '#4a4672', 12); kol(f, .6, 1, 9, '#8f88c4', 12); for (const t of [.22, .4, .57, .73, .88]) { const q = f(t); isik(q[0], q[1], q[2] + q[3] * .7, .42, .42, .3, '#7dffe0'); } const q = f(1); isik(q[0], q[1], q[2], .7, .7, .5, '#b48aff'); }
      { const g = new T.SphereGeometry(1, 20, 12); g.scale(2.6, 2.6, 2.2); ekle(L, g, '#9dffe8', 0, 0, 5.8); } for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; isik(Math.cos(a) * 7.1, Math.sin(a) * 7.1, 3.6, .45, .45, .3, i % 2 ? '#b48aff' : '#7dffe0'); }
    },
    // Gorzan gemileri: öne kıvrılan orak kollar, sırtta kemik dikenler, asit yeşili ışıklar
    gorzan() {
      kure(-.4, 0, 0, 3, 1.15, .85, '#34382a', 18); kure(1.5, 0, .3, 1.7, .72, .55, '#5d6340', 14);
      for (const s of [1, -1]) {
        const orak = t => { const a = 2.5 - t * 2.25; return [.3 + Math.cos(a) * 4.3, s * (.6 + Math.sin(a) * 2.7), .1 + t * .15, .82 * (1 - t * .95) + .03]; }; kol(orak, 0, .55, 9, '#42472f'); kol(orak, .55, 1, 8, '#b9b48c');
        const arka = t => [-1.6 - t * 3.2, s * (.9 + t * 1.9 - t * t * .5), .2 + t * .5, .5 * (1 - t * .95) + .03]; kol(arka, 0, 1, 8, '#5d6340');
        levha([[.6, .8], [-.6, 2.5], [-2.7, 2.1], [-2.3, .7]], .2, 0, '#272a20', 0); for (let i = 0; i < 4; i++) isik(1.7 - i * .75, s * (.5 + i * .1), .82 - i * .06, .42, .1, .1, '#c6f032'); isik(2.75, s * .3, .5, .3, .2, .16, '#f2ff7a');
      }
      for (let i = 0; i < 4; i++) ekle(P, new T.ConeGeometry(.26 - i * .03, 1.5 - i * .16, 6), '#b9b48c', .5 - i * .85, 0, 1 - i * .04, 0, 0, .9 + Math.PI / 2 - .9);
      cmotor(-3.2, .62, 0, .5, '#c6f032', 1.3); cnamlu(2.1, .95, -.1, 2.2, .13);
    },
    gorzan_ana() {
      kure(-1, 0, 0, 9.5, 3.4, 2.3, '#34382a', 24); kure(5, 0, .9, 4.6, 2, 1.4, '#5d6340', 18); kure(-5.5, 0, 1.2, 4, 2.8, 1.6, '#42472f', 18);
      for (const s of [1, -1]) {
        const orak = t => { const a = 2.4 - t * 2.2; return [1.5 + Math.cos(a) * 12, s * (1.6 + Math.sin(a) * 7.2), .2 + t * .4, 1.9 * (1 - t * .95) + .05]; }; kol(orak, 0, .55, 12, '#42472f', 12); kol(orak, .55, 1, 10, '#b9b48c', 12);
        for (let k = 0; k < 3; k++) { const f = t => [-2.5 - k * 2.6 - t * 3.6, s * (2.6 + t * (4.8 - k * .7)), .3 + Math.sin(t * 2.4) * 1.1, .85 * (1 - t * .95) + .04]; kol(f, 0, 1, 9, k % 2 ? '#5d6340' : '#42472f'); }
        for (let i = 0; i < 9; i++) isik(7 - i * 1.6, s * (.95 + Math.sin(i / 8 * 3) * 1.5), 1.95 + Math.sin(i / 8 * 3) * .2, .75, .2, .18, '#c6f032'); isik(9, s * .75, .9, .6, .4, .3, '#f2ff7a');
      }
      for (let i = 0; i < 7; i++) ekle(P, new T.ConeGeometry(.6 - Math.abs(i - 3) * .06, 3.4 - Math.abs(i - 3) * .4, 6), '#b9b48c', 4.6 - i * 2, 0, 2.6, 0, 0, Math.PI / 2);
      taret(2.5, 1.9, 1.9, 1); taret(2.5, -1.9, 1.9, 1); taret(-4, 2.3, 2, 1); taret(-4, -2.3, 2, 1); cmotor(-9.4, 1.7, 0, 1.15, '#c6f032', 1.3); motor(-10.2, 0, .3, 1.2, '#f2ff7a', 1.3); cnamlu(8, 1.2, 0, 4, .24);
    },
    ist_gorzan() { // kapanan bir pençe gibi, ortasında yanan çukur
      ekle(P, new T.CylinderGeometry(7, 10, 5, 9), '#34382a', 0, 0, 0, Math.PI / 2); ekle(P, new T.TorusGeometry(6.2, 1.3, 8, 36), '#5d6340', 0, 0, 2.6); { const g = new T.SphereGeometry(1, 20, 12); g.scale(4.4, 4.4, 1.6); ekle(L, g, '#8fb81c', 0, 0, 2.4); const h = new T.TorusGeometry(5, .22, 6, 44); ekle(L, h, '#f2ff7a', 0, 0, 3.6); }
      for (let k = 0; k < 6; k++) { const b = k * TAU / 6, f = t => { const r = 7 + Math.sin(t * 2.3) * 13, a = b + t * 1.25; return [Math.cos(a) * r, Math.sin(a) * r, Math.sin(t * 3) * 3.2, 2.6 * (1 - t * .93)]; }; kol(f, 0, .6, 13, '#42472f', 12); kol(f, .6, 1, 10, '#b9b48c', 12); for (const t of [.2, .34, .48, .62, .76]) { const q = f(t); isik(q[0], q[1], q[2] + q[3] * .74, .7, .7, .3, '#c6f032'); }
        const c = b + .5; ekle(P, new T.ConeGeometry(1.2, 9, 6), '#5d6340', Math.cos(c) * 12, Math.sin(c) * 12, .5, 0, 0, c - Math.PI / 2); }
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; isik(Math.cos(a) * 8, Math.sin(a) * 8, 2.6, .6, .6, .3, i % 3 ? '#c6f032' : '#ff9a3a'); } for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .3; taret(Math.cos(a) * 9, Math.sin(a) * 9, 2.4, 1.5); }
    },
    ist_korsan() { // batık gemilerden kaynatılmış kale
      ekle(P, new T.CylinderGeometry(6, 8.5, 5, 7), '#3a2a28', 0, 0, 0, Math.PI / 2); ekle(P, new T.CylinderGeometry(3.4, 5, 5, 7), '#5c241e', 0, 0, 4.4, Math.PI / 2); kutu(0, 0, 7.4, 3.6, 3.6, 1.4, '#2a2224');
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 8 + (i % 3) * 1.6; ekle(P, new T.ConeGeometry(1.1, 9 + (i % 3) * 3, 6), i % 3 ? '#b8b0a0' : '#8c1f1a', Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35, .4, 0, 0, a - Math.PI / 2); }
      for (const [a, b, c] of [[.4, 17, '#6d5a48'], [2.3, 16, '#4a3a30'], [4.4, 18, '#5c241e']]) { const x = Math.cos(a) * b, y = Math.sin(a) * b; kutu(x, y, -.6, 15, 4.6, 3, c, .06, 0, a + 1.3); kutu(x, y, 1.6, 7, 3, 1.6, '#38383a', 0, 0, a + 1.3); kutu(Math.cos(a) * 9, Math.sin(a) * 9, 0, 9, 1.3, 1, '#55585c', 0, 0, a); for (let j = -2; j < 3; j++) isik(x + Math.cos(a + 1.3) * j * 2.7, y + Math.sin(a + 1.3) * j * 2.7, 2.5, .6, .6, .3, j % 2 ? '#ff7a30' : '#ff2a1a'); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; isik(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 2.7, .7, .7, .3, i % 2 ? '#ff2a1a' : '#ff9a3a'); } isik(0, 0, 8.3, 1.6, 1.6, .4, '#ff3a1a'); taret(5, 5, 3, 1.5); taret(-5, 5, 3, 1.5); taret(0, -7, 3, 1.5);
    },
    ist_kacak() { // üst üste konteynerler, neon tabelalar
      kutu(0, 0, -2, 26, 9, 1.6, '#33343a'); kutu(0, 0, -2, 9, 26, 1.6, '#33343a'); ekle(P, new T.CylinderGeometry(5.5, 6.5, 6, 10), '#4a4d52', 0, 0, .6, Math.PI / 2);
      const R_ = ['#a5502f', '#4f6f7f', '#8a7a3a', '#5f7358', '#6b4a6a', '#9a978c', '#7a3030']; for (let i = 0; i < 34; i++) { const u = rnd() * 4 | 0, l = 7 + rnd() * 9, w = (rnd() - .5) * 11, k = rnd() * 3 | 0, [x, y] = [[l, w], [-l, w], [w, l], [w, -l]][u]; kutu(x, y, -.2 + k * 1.75, 5.2, 2, 1.7, R_[i % 7], 0, 0, (rnd() < .5 ? 0 : Math.PI / 2) + (rnd() - .5) * .16); }
      tup(0, 0, 0, .1, .1, .1, '#33343a', 6); for (const [x, y, a, c] of [[0, 7.4, 0, '#ff3a9a'], [0, -7.4, 0, '#3affd0'], [7.4, 0, 1.571, '#ffc23a'], [-7.4, 0, 1.571, '#b05aff']]) { kutu(x, y, 5.4, 7, .5, 2, '#1c1d20', 0, 0, a); ekle(L, new T.BoxGeometry(6.2, .3, .3), c, x, y, 6.55, 0, 0, a); ekle(L, new T.BoxGeometry(6.2, .3, .3), c, x, y * 1.05, 5.4, 0, 0, a); }
      for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 6 + rnd() * 10; isik(Math.cos(a) * r, Math.sin(a) * r, 4.6, .45, .45, .3, ['#ff3a9a', '#3affd0', '#ffc23a'][i % 3]); } kutu(2.4, 1.6, 6, .25, .25, 6, '#9a978c'); isik(2.4, 1.6, 9.1, .6, .6, .5, '#ff3a3a');
    },
    mafya() { // koyu, uzun burunlu, altın şeritli
      tup(1.4, 0, 0, .55, 1.15, 8.4, '#4a4e5e', 12); kutu(-2.2, 0, 0, 4.2, 2.8, 1.3, '#3c4050'); kutu(-1.6, 0, .85, 3, 1.5, .7, '#565b6c'); levha([[1.6, .8], [.2, 3.5], [-2.8, 4.2], [-3.8, 3.4], [-3.2, .9]], .24, -.15, '#3c4050'); levha([[-.2, 3.35], [-2.7, 4.05], [-3, 3.8], [-.4, 3.1]], .1, .06, '#e0ab3c');
      kutu(2.2, 0, .82, 4.4, .22, .22, '#e0ab3c'); cift(5.2, .42, 0, .9, .16, .6, '#e0ab3c'); cift(-3.2, 1.1, .9, 1.6, .16, 1.2, '#565b6c', .3); cam(.7, 0, .95, 1.3, .55, .42, '#ffcf7a'); cmotor(-4.5, .8, 0, .62, '#ffb23a', 1.3); cnamlu(1.6, 1.7, -.1, 3, .16); isik(5.7, .42, .1, .1, .3, .3, '#ffe6a0'); isik(5.7, -.42, .1, .1, .3, .3, '#ffe6a0');
    },
    dron_tamir() {
      kure(0, 0, 0, 1.1, 1.1, .7, '#d9962e', 18); kutu(0, 0, .62, .9, .9, .3, '#e6e2d8'); cift(1.2, .75, 0, 1.3, .2, .2, '#8d9095', 0, 0, -.25); cift(1.95, .56, 0, .5, .34, .24, '#55585c'); cift(-.4, 1.35, 0, .9, .5, .36, '#4a4d52');
      isik(0, 0, .82, .55, .16, .08, '#5fff9a'); isik(0, 0, .82, .16, .55, .08, '#5fff9a'); isik(1.06, 0, .15, .16, .5, .22, '#bfffd8'); cmotor(-.9, 1.35, 0, .28, '#7dffb0', 1); G.push([1.9, 0]);
    },
    dron_savas() {
      tup(.3, 0, 0, .16, .62, 2.8, '#8f959c', 10); levha([[.7, .4], [-.5, 1.75], [-1.3, 1.85], [-1, .4]], .14, 0, '#a83226'); kutu(-.7, 0, .42, .9, .5, .5, '#33353a'); cam(.55, 0, .36, .42, .24, .2, '#ff6a4a'); isik(-.9, 1.6, .14, .3, .12, .1, '#ff5a3a'); isik(-.9, -1.6, .14, .3, .12, .1, '#ff5a3a'); motor(-1.25, 0, 0, .36, '#ff8a5a', 1.2); cnamlu(.5, .85, -.05, 1.3, .08);
    },
    ist_kule() {
      ekle(P, new T.CylinderGeometry(9, 12, 3, 8), '#8f8d86', 0, 0, -2, Math.PI / 2); ekle(P, new T.CylinderGeometry(6, 8, 4, 8), '#b0aca0', 0, 0, 1, Math.PI / 2); ekle(P, new T.CylinderGeometry(2.4, 4, 9, 8), '#d6d1c2', 0, 0, 6, Math.PI / 2);
      for (let i = 0; i < 3; i++) { const a = i * TAU / 3; kutu(Math.cos(a) * 15, Math.sin(a) * 15, -2, 14, 3, 1.6, '#6f6d68', 0, 0, a); kutu(Math.cos(a) * 23, Math.sin(a) * 23, -2, 5, 8, 2.4, '#c78b32', 0, 0, a); for (let j = 0; j < 5; j++) isik(Math.cos(a) * (10 + j * 2.4), Math.sin(a) * (10 + j * 2.4), -1.1, .6, .6, .15, '#a8e4ff'); }
      for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; isik(Math.cos(a) * 7, Math.sin(a) * 7, 2.4, .6, .6, .6, '#ffdca0'); } isik(0, 0, 10.7, 1, 1, .3, '#ff5a3a');
    },
    ist_asker() {
      levha([[22, 0], [12, 9], [-14, 11], [-20, 5], [-20, 0]], 3, 0, '#4d5a45'); kutu(-4, 0, 3, 18, 7, 3, '#5f6e55'); kutu(-7, 0, 5.4, 7, 5, 3, '#3d4837'); for (const [x, y] of [[12, 4], [12, -4], [-14, 7], [-14, -7]]) taret(x, y, 2.4, 2.2);
      for (let i = 0; i < 10; i++) for (const s of [1, -1]) { isik(-13 + i * 2, s * 3.55, 3.6, .9, .1, .5, '#d8ffb0'); isik(-14 + i * 3, s * 9, 1.7, .5, .5, .15, '#ff4030'); } levha([[-6, 12], [6, 12], [6, 19], [-6, 19]], .3, 0, '#27374d'); cift(0, 11.6, 0, 1, 2, .8, '#3d4837');
    },
    ist_altin() {
      for (const [r, t] of [[24, 1.4], [18, .8]]) ekle(P, new T.TorusGeometry(r, t, 10, 64), r > 20 ? '#f2eee2' : '#d9a94a', 0, 0, 0);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; kutu(Math.cos(a) * 14, Math.sin(a) * 14, 0, 20, .8, .8, '#d9a94a', 0, 0, a); const x = Math.cos(a) * 24, y = Math.sin(a) * 24; kure(x, y, 0, 2.8, 2.8, 2.8, '#f2eee2', 12); isik(x, y, 2.8, 1.4, 1.4, .2, '#8fe8ff'); }
      kure(0, 0, 1, 7.5, 7.5, 5, '#f7f4ea', 20); ekle(L, new T.TorusGeometry(7.6, .25, 5, 40), '#ffe2a0', 0, 0, 1.4); kure(0, 0, 5, 3.6, 3.6, 3.4, '#4f9a58', 14); ekle(P, new T.ConeGeometry(1, 6, 8), '#d9a94a', 0, 0, 10, Math.PI / 2);
      for (let i = 0; i < 80; i++) { const a = i / 80 * TAU; isik(Math.cos(a) * 24, Math.sin(a) * 24, 1.45, .5, .5, .1, '#fff0c8'); }
    },
    ist_kara() {
      for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = rnd() * 15; kutu(Math.cos(a) * r, Math.sin(a) * r, (rnd() - .5) * 5, 4 + rnd() * 8, 3 + rnd() * 4, 2 + rnd() * 3, ['#3a2a28', '#4a3a30', '#5c241e', '#38383a'][i % 4], rnd() * .5, rnd() * .5, rnd() * 3); }
      kure(0, 0, 2, 7, 6, 5, '#cfc6b2', 12); kutu(4, 2.2, 6, 2.6, 2.4, 1.5, '#0c0808'); kutu(4, -2.2, 6, 2.6, 2.4, 1.5, '#0c0808'); isik(4, 2.2, 6.9, 1.4, 1.2, .2, '#ff3a1a'); isik(4, -2.2, 6.9, 1.4, 1.2, .2, '#ff3a1a');
      for (let i = 0; i < 22; i++) { const a = rnd() * TAU, r = 8 + rnd() * 11; isik(Math.cos(a) * r, Math.sin(a) * r, 3 + rnd() * 2, .7, .7, .4, i % 3 ? '#ff7a30' : '#ff2a4a'); }
    },
    siginak() {
      const g = new T.IcosahedronGeometry(17, 3), p = g.attributes.position, v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * .31 + 1) * Math.cos(v.y * .37) + .09 * Math.sin(v.y * .8 + v.z * .6) + .04 * Math.sin(v.x * 1.7 + v.z); v.multiplyScalar(k); p.setXYZ(i, v.x * 1.15, v.y * .9, v.z * .55); }
      kutu(5, 0, 5.6, 9, 6, 2, '#33363a'); kutu(5, 0, 6.8, 7, 4.2, .3, '#1a1c1f');
      for (let i = 0; i < 6; i++) for (const s of [1, -1]) isik(1.4 + i * 1.4, s * 2.5, 6.8, .7, .25, .2, '#8affc8'); isik(9.7, 0, 6.8, .3, 3, .2, '#8affc8'); kutu(-6, 4, 6, .3, .3, 5, '#999'); isik(-6, 4, 8.6, .4, .4, .3, '#8affc8');
    },
  };

  function birlestir(list, parla) {
    let n = 0; for (const p of list) n += p.geo.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const { geo, renk, kir } of list) {
      geo.computeVertexNormals(); const c = geo.attributes.position.count;
      pos.set(geo.attributes.position.array, o * 3); nor.set(geo.attributes.normal.array, o * 3);
      const k = parla ? 2.4 : 1 + (rnd() - .5) * kir * 2;
      for (let i = 0; i < c; i++) { col[(o + i) * 3] = renk.r * k; col[(o + i) * 3 + 1] = renk.g * k; col[(o + i) * 3 + 2] = renk.b * k; } o += c; geo.dispose();
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeBoundingSphere(); return g;
  }
  function alevGeo(N) { // iç içe iki koni, uç kısmı shader'da motor gücüne göre uzar
    const pos = [], k = [], col = [];
    for (const m of N) for (const [cap, boy, pr] of [[.85, 5.5, .5], [.45, 3.4, 1.6]]) for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU, b = (i + 1) / 8 * TAU, r = m.r * cap;
      pos.push(m.x, m.y + Math.cos(a) * r, m.z + Math.sin(a) * r, m.x, m.y + Math.cos(b) * r, m.z + Math.sin(b) * r, m.x, m.y, m.z);
      k.push(0, 0, boy * m.r * m.boy); for (let j = 0; j < 3; j++) col.push(m.renk.r * pr, m.renk.g * pr, m.renk.b * pr);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('k', new T.Float32BufferAttribute(k, 1)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }

  // Panel çizgileri ve kir, dokusuz
  const govdeMat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, metalness: .5, roughness: .46, envMapIntensity: .9 });
  govdeMat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vYer; float hsh(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float gur(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 q=abs(fract(vYer.xy*vec2(.9,1.1)+.13)-.5); float cz=smoothstep(.46,.49,max(q.x,q.y)); diffuseColor.rgb*=1.-.32*cz;
vec2 q2=abs(fract(vYer.xy*vec2(2.7,3.1)+.4)-.5); diffuseColor.rgb*=1.-.13*smoothstep(.45,.49,max(q2.x,q2.y));
diffuseColor.rgb*=.8+.5*gur(vYer*1.3)*gur(vYer*4.1+3.)+.2*gur(vYer*.6);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.55+.95*gur(vYer*1.9+7.))+.25*cz,.34,1.);');
  };
  const isikMat = new T.MeshBasicMaterial({ vertexColors: true });
  const alevMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { g: { value: 0 }, ren: { value: new T.Color(1, 1, 1) }, rk: { value: 0 } },
    vertexShader: 'attribute float k;attribute vec3 color;uniform float g,rk;uniform vec3 ren;varying vec4 c;void main(){vec3 p=position;p.x-=k*g;c=vec4(mix(color,ren*dot(color,vec3(.55)),rk),k>0.?0.:1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying vec4 c;uniform float g;void main(){gl_FragColor=vec4(c.rgb*2.2,c.a*c.a*min(1.,g*1.6));}' });

  // Blender'dan gelen modeller: geometri ve dokular src/model-*.js içinde
  const hazirYap = { hurda() { isik(1.95, .3, 1.16, .1, .1, .06, '#ffc36b'); isik(1.95, -.3, 1.16, .1, .1, .06, '#ffc36b'); isik(3.74, .36, -.06, .08, .16, .12, '#fff0c8'); isik(3.74, -.16, -.06, .08, .16, .12, '#fff0c8'); isik(-.4, 4.2, .1, .3, .1, .14, '#ff4030'); isik(-1.12, -3.02, .02, .24, .1, .12, '#50ff70'); motor(-2.65, .55, 0, .75, '#ff8a3a', .9); motor(-2.5, -.75, -.1, .47, '#ff6a2a', .7); G.push([4.9, -.75]); } };
  // kenar piksellerinde bozulan ışık hesabı ekranda titreme yapmasın
  // verilen modellerin bütün dokuları açılınca biter, böylece hiçbir gemi ilk karede karanlık görünmez
  const hazirla = L => new Promise(ok => { Promise.all(L.map(k => hazir[k].dokular)).then(ok); setTimeout(ok, 8000); });
  const temizle = s => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=max(roughnessFactor,.3);'); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if(!(dot(outgoingLight,vec3(1.))>=0.&&dot(outgoingLight,vec3(1.))<1e4))outgoingLight=diffuseColor.rgb*.3;\noutgoingLight=min(outgoingLight,vec3(1.6));\n#include <opaque_fragment>'); };
  function hazirCoz(m) {
    const oku = (s, K) => new K(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), g = new T.BufferGeometry(), p = Float32Array.from(oku(m.p, Int16Array), v => v / 32767 * m.olcek);
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(oku(m.n, Int8Array), v => v / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(oku(m.u, Uint16Array), 2, true)); g.setIndex(new T.BufferAttribute(oku(m.i, Uint16Array), 1));
    const bek = [], doku = (s, renkli) => { let t; bek.push(new Promise(ok => { t = new T.TextureLoader().load('data:image/webp;base64,' + s, ok, undefined, ok); })); if (renkli) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }, orm = doku(m.orm);
    const mat = new T.MeshStandardMaterial({ map: doku(m.renk, 1), normalMap: doku(m.normal), roughnessMap: orm, metalnessMap: orm, metalness: 1, roughness: 1, envMapIntensity: 1.1 }); mat.onBeforeCompile = temizle; mat.customProgramCacheKey = () => 'hazir'; return { geo: g, mat, dokular: Promise.all(bek) };
  }
  const hazir = new Proxy({}, { get: (o, k) => o[k] ||= globalThis.MODEL3D?.[k] && hazirCoz(MODEL3D[k]) }); // her model ilk kullanıldığında açılır
  function hazirBoya(ad, r) { // boya yalnız boyalı yerlere işler, pas ve çıplak metal kalır
    const a = ad + r, h = hazir[ad]; if (!r) return h.mat; if (boyali[a]) return boyali[a]; const m = h.mat.clone(), c = new T.Color(r);
    m.onBeforeCompile = s => { temizle(s); s.uniforms.boyaR = { value: c }; s.fragmentShader = 'uniform vec3 boyaR;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\nfloat lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,boyaR*(.3+lm*2.2),.85*texture2D(roughnessMap,vMapUv).r);`); };
    m.customProgramCacheKey = () => 'hazirBoya'; return boyali[a] = m;
  }

  function tarif(ad) {
    if (cache[ad]) return cache[ad];
    tohum = 77; P = []; L = []; N = []; G = []; camK = hazir[ad] ? .16 : 1; (hazir[ad] && hazirYap[ad] || C[ad])();
    const govde = hazir[ad] ? hazir[ad].geo : birlestir(P), isikG = L.length ? birlestir(L, 1) : null;
    let R = 0; for (const [i, v] of govde.attributes.position.array.entries()) if (i % 3 < 2) R = Math.max(R, Math.abs(v));
    return cache[ad] = { govde, isik: isikG, alev: N.length ? alevGeo(N) : null, motor: N, namlu: G.length ? G : [[R, 0]], R };
  }
  const boyali = {};
  function boyaMat(r) { // gemi boyası, renk başına bir malzeme
    if (!r) return govdeMat; if (boyali[r]) return boyali[r]; const m = govdeMat.clone(), c = new T.Color(r);
    m.onBeforeCompile = s => { govdeMat.onBeforeCompile(s); s.uniforms.boyaR = { value: c }; s.fragmentShader = 'uniform vec3 boyaR;\n' + s.fragmentShader.replace('vec2 q=abs(', `float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,boyaR*(.35+lm*1.7),.66);\nvec2 q=abs(`); };
    m.customProgramCacheKey = () => 'boya'; return boyali[r] = m;
  }
  const podG = new T.CylinderGeometry(.35, .35, 2.6, 8).rotateZ(Math.PI / 2), podM = { fuze: new T.MeshPhongMaterial({ color: '#b0502e' }), torpido: new T.MeshPhongMaterial({ color: '#8a2a2a' }), ray: new T.MeshPhongMaterial({ color: '#9fc4e0' }), nukleer: new T.MeshPhongMaterial({ color: '#e0c040' }), tekillik: new T.MeshPhongMaterial({ color: '#5a2a80' }) };
  function yap(ad, boya, alevR, ozel) {
    const t = tarif(ad), g = new T.Group(), ic = new T.Group(); g.add(ic);
    { const h = new T.Mesh(t.govde, hazir[ad] ? hazirBoya(ad, boya) : boyaMat(boya)); h.castShadow = h.receiveShadow = true; ic.add(h); } if (t.isik) ic.add(new T.Mesh(t.isik, isikMat));
    let alev = null; if (t.alev) { alev = new T.Mesh(t.alev, alevMat.clone()); alev.frustumCulled = false; ic.add(alev); if (alevR) { alev.material.uniforms.ren.value = new T.Color(alevR); alev.material.uniforms.rk.value = 1; } }
    if (ozel) for (const s of [1, -1]) { const p = new T.Mesh(podG, podM[ozel]), b = Math.max(.8, t.R * .14); p.scale.set(ozel == 'ray' ? b * 1.7 : b, b, b); if (ozel != 'ray') { const h = parca(ozel); p.geometry = h.geo; p.material = h.mat; p.scale.setScalar(b * .72); } p.position.set(0, s * t.R * .36, .5); ic.add(p); }
    return { g, ic, alev, t };
  }
  const hazirMat = ad => hazir[ad]?.mat, parca = ad => hazir['p_' + ad]; // küçük parçalar: kaya, hurda, sandık, füze
  return { yap, tarif, govdeMat, hazirla, ac: ad => { hazir[ad]; }, hazirMat, parca, parcaBoya: (ad, r) => hazirBoya('p_' + ad, r) };
})();
