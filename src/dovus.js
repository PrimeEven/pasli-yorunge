// ---- Dövüş: düşman tarzları, sıra bekleme, sıyrılma, vuruş hissi ----
// dal: üstüne gelip yana kırar. arka: kuyruğuna dolanır. uzak: mesafeden nişan alıp tek ağır atış yapar. tokmak: hızlanıp çarpar.
let hakT = 0, agirCekim = 0, vurusT = -99, vurusH = null, seri = 0, seriT = -99, siyrilT = -9, sonYan = 1, ciftT = {};
function tarzSec(g) {
  if (D.avlanan < 2) return 'dal'; if (g.taraf == 'gorzan') return Math.random() < .5 ? 'tokmak' : 'arka'; const w = g.silah, r = Math.random(); if (w.menzil < 110) return r < .55 ? 'tokmak' : 'dal'; if (w.guv) return r < .6 ? 'uzak' : 'arka';
  return r < .34 ? 'dal' : r < .66 ? 'arka' : r < .86 ? 'uzak' : 'tokmak';
}
function hakDagit(dt) { // kalabalıkta hepsi birden ateş etmesin, gerisi çevrede dönüp sırasını beklesin
  if ((hakT -= dt) > 0) return; hakT = .3; const L = gemiler.filter(g => g.hedef === ben && !g.yok && g.silah), n = 2 + Math.ceil(gemiDuzey() / 2);
  L.sort((a, b) => uzak(a, ben) - (a.hak ? 60 : 0) - uzak(b, ben) + (b.hak ? 60 : 0)).forEach((g, i) => g.hak = i < n || g.patron !== undefined || g.R > 9);
}
const don = (g, h, d, ha, r) => ha + (g.yon ||= Math.random() < .5 ? 1 : -1) * (Math.PI / 2 - sinirla((d - r) / 70, -.8, 1.1));
function dovusTarz(g, h, d, ha, dt) { // doğru dönerse bu karede geminin kararı verildi
  if (g.R > 9 || g.dost || h.istasyon || g.patron !== undefined) return false; g.tarz ||= tarzSec(g); g.korkak ??= KANUNSUZ[g.taraf] && !g.unvan && !g.oyku && Math.random() < .4;
  if (g.korkak && g.govde < g.govdeM * .35) {
    if (!g.kacti) { g.kacti = 1; g.nisT = 0; for (let i = 0; i < 2; i++) sandik(g.x, g.y, sec(['hurda', 'yakit', 'silah']), 1 + (Math.random() * 2 | 0), 12); if (h === ben) bildir(metin('dovus.yukunu_birakip_kaciyor', { ad: g.ad })); }
    sur(g, ha + Math.PI + Math.sin(sure * 2.4 + g.bek * 9) * .5, 1.35, dt); return true;
  }
  if (h === ben && !g.hak) { g.nisT = 0; sur(g, don(g, h, d, ha, 135), 1, dt); return true; }
  g.tarzT = (g.tarzT ?? rast(1, 3)) - dt; const w = g.silah;
  if (g.tarz == 'uzak') {
    if (g.nisT > 0) {
      g.nisT -= dt; if (g.nisT > .38) g.nisA = onleme(g, { x: h.x + h.vx * g.nisT, y: h.y + h.vy * g.nisT, vx: h.vx, vy: h.vy }, { mermi: 420 }); sur(g, g.nisA, .08, dt); // son anda nişan sabitlenir, sıyrılmaya vakit kalır
      if (g.nisT <= 0) { if (!(g.empT > sure)) atesEt(g, g.nisA, { ...w, sayi: 0, guv: 0, alan: 0, alev: 0, yan: 0, omur: .75, mermi: 420, boy: 9, en: Math.max(.6, w.en), sac: .01, ses: 'ray', hasar: w.hasar * w.hiz * (w.sayi || 1) * 1.5 }); g.tarzT = rast(2.6, 4); g.yon *= -1; } return true;
    }
    if (g.tarzT <= 0 && d < 210 && d > 45) { g.nisT = 1.15; g.nisA = ha; return true; } if (d < 70) return false; sur(g, don(g, h, d, ha, 140), .95, dt); return true;
  }
  if (g.tarz == 'arka') { const x = h.x - Math.cos(h.a) * 50, y = h.y - Math.sin(h.a) * 50, ark = Math.abs(fark(h.a, ha)) < 1.1; if (ark && d < 95 || d > 200) return false; if (g.tarzT < -4) { g.tarzT = 3; } if (g.tarzT > 0) return false; sur(g, Math.atan2(y - g.y, x - g.x), 1.25, dt); return true; }
  if (g.tarz == 'tokmak') {
    if (g.hucT > 0) { g.hucT -= dt; if (g.hucT > .9) { sur(g, ha, .1, dt); g.hucA = ha; return true; } const k = Math.min(1, dt * 5); g.a = g.hucA; g.vx += (Math.cos(g.hucA) * g.hiz * 2.3 - g.vx) * k; g.vy += (Math.sin(g.hucA) * g.hiz * 2.3 - g.vy) * k; g.gaz = 2;
      if (d < g.r + h.r + 3 && !(h === ben && ben.siy > 0)) { const n = Math.min(g.govdeM * .3, h.govdeM * .22); g.hucT = 0; Sahne.halka(h.x, h.y, 22, [1.6, .8, .3], .5); Ses.cal('carp'); hasarVer(h, n, g, (g.x + h.x) / 2, (g.y + h.y) / 2); h.vx += Math.cos(g.hucA) * 40; h.vy += Math.sin(g.hucA) * 40; if (!g.yok) hasarVer(g, n * .6, null, g.x, g.y); } return true; }
    if (g.tarzT <= 0 && d > 40 && d < 125) { g.tarzT = rast(3.5, 5.5); g.hucT = 1.6; Sahne.halka(g.x, g.y, g.R * 2.4, [1.6, .5, .1], .6); return true; }
  }
  return false;
}
function siyril(yon) { // kısa süre hiçbir mermi değmez
  if (durum != 'ucus' || hizliYol || sure - siyrilT < .85) return; if (enerji < .2) { Ses.cal('olmaz'); return; }
  yon ||= sonYan = -sonYan; siyrilT = sure; enerji -= .2; ben.siy = .4; ben.siyY = yon; const a = ben.a + Math.PI / 2 * yon, v = ben.hiz * 1.7 + 40; ben.vx += Math.cos(a) * v; ben.vy += Math.sin(a) * v; Ses.cal('siyril'); Sahne.halka(ben.x, ben.y, ben.R * 2, [.2, .5, .8], .35);
}
addEventListener('keydown', e => { if (e.repeat || durum != 'ucus') return; const y = { KeyA: 1, ArrowLeft: 1, KeyD: -1, ArrowRight: -1 }[e.code]; if (e.code == 'KeyV') siyril(tus.KeyA ? 1 : tus.KeyD ? -1 : 0); if (!y) return; if (performance.now() - (ciftT[y] || 0) < 260) { ciftT[y] = 0; siyril(y); } else ciftT[y] = performance.now(); });
{ let t = 0; $('dHizlan').addEventListener('pointerdown', () => t = performance.now()); $('dHizlan').addEventListener('pointerup', () => { if (performance.now() - t < 190) siyril(ben && dok.id !== null ? Math.sign(fark(ben.a, Math.atan2(-dok.dy, dok.dx))) : 0); }); }
function vurus(h) { vurusT = sure; vurusH = { x: h.x, y: h.y, k: h.govde <= 0 }; if (h.govde <= 0) agirCekim = Math.max(agirCekim, h.patron !== undefined ? .7 : h.R > 9 ? .22 : .08); }
function seriOdul(odul) { seri = sure - seriT < 14 ? seri + 1 : 1; seriT = sure; return seri > 1 ? Math.round(odul * Math.min(.6, (seri - 1) * .15)) : 0; }
let ucanlar = [];
function ucan(x, y, m, renk) { // olayın olduğu yerde yükselen yazı, ekran dışındaysa false döner
  const p = Sahne.ekrana(x, y); if (p.x < 20 || p.x > Sahne.W - 20 || p.y < 40 || p.y > Sahne.H - 20) return false; const yakin = ucanlar.filter(q => sure - q.t < .5 && Math.hypot(q.x - x, q.y - y) < 14).length; ucanlar.push({ x, y, m, renk, t: sure, k: yakin * 19 }); if (ucanlar.length > 12) ucanlar.shift(); return true;
}
const canIz = (o, k, dt) => o.canI = Math.max(k, (o.canI ?? k) - (sure - (o.vurT ?? -99) > .35 || o.canI - k > .22 ? dt * Math.max(.15, (o.canI - k) * 2) : 0)); // az önce giden can kısa süre görünür
function dovusCiz(u) {
  ucanlar = ucanlar.filter(q => sure >= q.t && sure - q.t < 1.5); u.textAlign = 'center'; u.lineJoin = 'round'; for (const q of ucanlar) { const t = sure - q.t, p = Sahne.ekrana(q.x, q.y), y = p.y - 16 - q.k - 34 * (1 - Math.pow(1 - t / 1.5, 2)); u.globalAlpha = Math.min(1, (1.5 - t) * 2.2); u.font = '700 17px "Saira Semi Condensed",sans-serif'; u.lineWidth = 4; u.strokeStyle = '#08090bd0'; u.strokeText(q.m, p.x, y); u.fillStyle = q.renk; u.fillText(q.m, p.x, y); } u.globalAlpha = 1;
  for (const g of gemiler) if (g.nisT > 0 && !g.yok && uzak(g, ben) < 260) { const a = Sahne.ekrana(g.x, g.y), b = Sahne.ekrana(g.x + Math.cos(g.nisA) * 260, g.y + Math.sin(g.nisA) * 260), s = g.nisT < .38; u.strokeStyle = s ? '#ff4b3e' : '#ff944880'; u.lineWidth = s ? 2.6 : 1.2; u.setLineDash(s ? [] : [7, 7]); u.beginPath(); u.moveTo(a.x, a.y); u.lineTo(b.x, b.y); u.stroke(); } u.setLineDash([]);
  const t = sure - vurusT; if (t >= 0 && t < .16 && vurusH) { const p = Sahne.ekrana(vurusH.x, vurusH.y), r = vurusH.k ? 15 : 8; u.strokeStyle = vurusH.k ? '#ffd75e' : '#fff'; u.lineWidth = vurusH.k ? 3 : 2; for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { u.beginPath(); u.moveTo(p.x + x * r * .5, p.y + y * r * .5); u.lineTo(p.x + x * r, p.y + y * r); u.stroke(); } }
}
