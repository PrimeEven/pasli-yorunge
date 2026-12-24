// ---------- Borsa: bütün limanların fiyatları, kârlı seferler ----------
const borsaGir = i => girilir(i.id) && (!i.vip || D.vip || D.sahip.aurea == 'ben') && (!D.ceza || i.kara); // oyuncunun şu an alışveriş yapabileceği limanlar
const enUcuz = m => ISTASYONLAR.filter(borsaGir).map(i => ({ i, f: fiyat(i, m) })).sort((a, b) => a.f - b.f)[0];
const enPahali = (m, haric) => ISTASYONLAR.filter(i => i !== haric && borsaGir(i)).map(i => ({ i, f: satis(i, m) })).sort((a, b) => b.f - a.f)[0];
function egilim(i, m) { const k = fiyat(i, m, 1, D.zaman + 45) / fiyat(i, m); return k > 1.025 ? 1 : k < .975 ? -1 : 0; } // yoldayken fiyat nereye gidecek
function borsaNeden(i, m) { // fiyatı değiştiren olay
  if (savas?.hedef === i && SAVAS_MAL[m]) return 'saldırı altında'; const o = olayi(i.id); return o && OLAY[o.tur].mal[m] ? OLAY[o.tur].kisa : '';
}
function seferler(i) { // buradan alınıp başka yerde satılınca en çok kazandıran mallar
  return Object.keys(MALLAR).map(m => { const f = fiyat(i, m), n = Math.min(bosYer(), Math.floor(D.kredi / f)), h = enPahali(m, i); return { m, n, f, h: h?.i, kar: h ? (h.f - f) * n : 0 }; }).filter(s => s.n > 0 && s.kar > 0).sort((a, b) => b.kar - a.kar).slice(0, 3);
}
