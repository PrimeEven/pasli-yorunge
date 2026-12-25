// ---------- Haritada dolaşan büyük gemiler ----------
// Uzaktayken yalnızca konumları ilerler, yaklaşınca muhafızlarıyla birlikte çıkarlar. Yerleri kaydedilmez, düşenler D.buyuk içinde tutulur
const BYK_DOGUS = 900, BYK_KORSAN = 4; // düşen gemi kaç saniyede döner, korsan kruvazörleri hangi gemi düzeyinden sonra çıkar
const FILO_B = [
  { k: 'sinir',   t: 'asker',  m: 'kama',  ad: metin('buyuk.sinir_tasi'),   yol: ['dunya', 'karakol', 'ay'] },
  { k: 'halvek',  t: 'asker',  m: 'tunc',  ad: metin('buyuk.demir_kapi'),   yol: ['karakol', 'dunya'] },
  { k: 'igne',    t: 'birlik', m: 'akrep', ad: metin('buyuk.kizil_kuyruk'), yol: ['mars', 'venus'] },
  { k: 'olympus', t: 'birlik', m: 'boran', ad: metin('buyuk.olympus'),      yol: ['mars', 'karakol', 'venus'] },
  { k: 'gumus',   t: 'konsor', m: 'kama',  ad: metin('buyuk.gumus_ok'),     yol: ['jupiter', 'saturn'] },
  { k: 'halka',   t: 'konsor', m: 'boran', ad: metin('buyuk.halka_beyi'),   yol: ['saturn', 'neptun', 'jupiter'] },
  { k: 'altin',   t: 'parali', m: 'hakan', ad: metin('buyuk.altin_han'),    yol: ['aurea', 'saturn'] },
  { k: 'zehir',   t: 'korsan', m: 'akrep', ad: metin('buyuk.zehir'),        yol: ['kara', 'kacak'], odul: 45000 },
  { k: 'pasdev',  t: 'korsan', m: 'tunc',  ad: metin('buyuk.pas_devi'),     yol: ['korsan', 'jupiter', 'neptun'], odul: 80000, boya: '#5c241e' },
];
const bykG = {}, bykYer = {}, bykBul = k => FILO_B.find(q => q.k == k); // o an çizilen gemileri ve konumları
function bykHedef(q, s) { s.n = (s.n + 1) % q.yol.length; const i = istById(q.yol[s.n]), a = rast(0, TAU), r = q.t == 'korsan' && !i.kara ? rast(700, 900) : rast(230, 360); s.hx = i.x + Math.cos(a) * r; s.hy = i.y + Math.sin(a) * r; s.bek = 0; }
function bykKur() { // yeni oyunda ve kayıt açılınca her biri rotasının bir yerinden başlar
  D.buyuk ||= {}; for (const q of FILO_B) { delete bykG[q.k]; const s = bykYer[q.k] = { n: Math.random() * q.yol.length | 0, x: 0, y: 0 }; bykHedef(q, s); s.x = s.hx; s.y = s.hy; bykHedef(q, s); const u = Math.random(); s.x += (s.hx - s.x) * u; s.y += (s.hy - s.y) * u; }
}
function bykVardi(q, s) { if (Math.hypot(s.hx - s.x, s.hy - s.y) > 60) return false; if (!s.bek) s.bek = D.zaman + rast(25, 60); else if (D.zaman > s.bek) bykHedef(q, s); return true; }
const bykVar = q => !(D.buyuk[q.k] && D.zaman - D.buyuk[q.k] < BYK_DOGUS) && (q.t != 'korsan' || gemiDuzey() >= BYK_KORSAN);
function bykGun(dt) {
  for (const q of FILO_B) {
    const s = bykYer[q.k], g = bykG[q.k]; if (g && !g.yok) { s.x = g.x; s.y = g.y; continue; } if (!bykVar(q)) continue;
    if (D.buyuk[q.k]) { const i = istById(q.yol[0]); if (uzak(i, ben) < 900) continue; delete D.buyuk[q.k]; s.x = i.x + 240; s.y = i.y; bykHedef(q, s); }
    if (!bykVardi(q, s)) { const l = Math.hypot(s.hx - s.x, s.hy - s.y); s.x += (s.hx - s.x) / l * 30 * dt; s.y += (s.hy - s.y) / l * 30 * dt; }
    if (uzak(s, ben) > 640 || durum != 'ucus' || gemiler.length > 42 || q.t == 'korsan' && sakin()) continue;
    const b = gemiEkle(q.t, { ...BUYUK[q.m], odul: q.odul || 0, boya: q.boya }, s.x, s.y, Math.atan2(s.hy - s.y, s.hx - s.x), { byk: q.k, unvan: q.ad }); b.seviye = 1; bykG[q.k] = b; gemiler.push(b);
    for (let i = 0; i < 2; i++) gemiler.push(gemiEkle(q.t, q.t == 'parali' ? sec(TIPLER.parali.slice(1, 3)) : seviyeTip(q.t), s.x - 40, s.y + (i ? -45 : 45), b.a, { lider: b, sira: i }));
  }
}
function bykGez(g, dt) { const s = bykYer[g.byk]; s.x = g.x; s.y = g.y; bykVardi(bykBul(g.byk), s) ? sur(g, g.a + .4, .25, dt) : sur(g, Math.atan2(s.hy - g.y, s.hx - g.x), .7, dt); }
function bykDustu(h, hak) { D.buyuk[h.byk] = Math.max(1, D.zaman); delete bykG[h.byk]; if (hedefYol?.byk == h.byk) hedefYol = null; haber(bolge(h)?.ad || yakinIst(h).yer, metin('buyuk.yok_edildi', { ad: h.ad, unvan: h.unvan }), hak); }
const bykNok = Object.fromEntries(FILO_B.map(q => [q.k, { byk: q.k, t: q.t, ad: q.ad, nokta: 1, renk: TARAF[q.t].renk, get x() { return bykYer[q.k].x; }, get y() { return bykYer[q.k].y; }, get not() { return `${BUYUK[q.m].ad}, ${DIPLO[q.t].ad}`; } }]));
const buyukler = () => FILO_B.filter(q => bykVar(q) && !D.buyuk[q.k]).map(q => bykNok[q.k]);
