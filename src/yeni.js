// ---------- Kilitlenme, silah çeşitleri, sabıka, patronlar, kaçakçılık, özel yerler ----------
let hedefG = null, hizliH = null, gorT = -99, sucT = -99, sinirT = -99, yasakT = -99, tara = 0, taraK = null, yerT = 0, isiT = 0, kuyular = [];

// ---- Çevredeki gemilerin silahları ----
function npcSilah(taraf, tip) {
  const b = SILAH[tip.silah], guc = b.hasar * b.hiz, lz = LAZER_RENK[taraf]; let k;
  if (lz) k = { ...sec(LAZER), renk: lz };
  else { const say = q => gemiler.reduce((n, g) => n + (g.silah?.ad == q.ad), 0), en = Math.min(...KALIP.map(say)); k = sec(KALIP.filter(q => say(q) == en)); } // çevrede en az görülen silahı takar
  return { ...k, hasar: guc / k.hiz / (k.sayi || 1) * (k.guv ? .75 : k.menzil < 80 ? 1.35 : 1) };
}
function cokluAtes(g, aci, w, taretMi) {
  const tek = { ...w, sayi: 0 }, c = Math.cos(aci + Math.PI / 2), s = Math.sin(aci + Math.PI / 2), ses = Ses.cal;
  for (let i = 0; i < w.sayi; i++) { const o = mermiler.length; atesEt(g, aci, i ? { ...tek, ses: '', duman: 0 } : tek, taretMi); if (w.yan) { const b = mermiler[o], k = (i - (w.sayi - 1) / 2) * w.yan * 2; b.x += c * k; b.y += s * k; } }
}
function alevCiz(b) { const o = b.o / (b.w.omur || 1), r = Math.random; const u = r() * .03; Sahne.ates.at(b.x - b.vx * u + (r() - .5) * 2, b.y - b.vy * u + (r() - .5) * 2, 0, b.vx * (.25 + r() * .3), b.vy * .35, 0, .22 + r() * .2, 2.2 + (1 - o) * 7, 5 + (1 - o) * 9, b.w.renk[0] * .3 * (.35 + o), b.w.renk[1] * .34 * o + .04, b.w.renk[2] * .5 * o * o, .85); if (r() < .1) Sahne.duman.at(b.x, b.y, .5, b.vx * .2, b.vy * .2, 2, .8, 3, 9, .1, .08, .07, .25); }
function arkVur(a, w) { // yıldırım, hedeften hedefe atlar
  const M = 165, L = [...gemiler.filter(g => !g.dost && !g.yok && g.olcek > .5), ...kayalar.filter(k => !k.yok), ...(kusatma ? [varlik[kusatma.id]] : [])], aday = (x, y, m, f) => { let e = m, h = null; for (const g of L) if (!vurulan.includes(g) && f(g)) { const d = Math.hypot(g.x - x, g.y - y) - g.r; if (d < e) { e = d; h = g; } } return h; }, vurulan = [];
  let x = ben.x + Math.cos(ben.a) * ben.R * .8, y = ben.y + Math.sin(ben.a) * ben.R * .8, n = w.hasar * (perkVar('oc') ? 2 : 1), h = aday(x, y, M, g => Math.abs(fark(a, Math.atan2(g.y - ben.y, g.x - ben.x))) < .35); Ses.cal('ark', .8);
  if (!h) { Sahne.simsek(x, y, x + Math.cos(a) * 70 + rast(-12, 12), y + Math.sin(a) * 70 + rast(-12, 12), w.renk); return; }
  for (let i = 0; i < 4 && h; i++) { Sahne.simsek(x, y, h.x, h.y, w.renk); Sahne.kivilcim(h.x, h.y, rast(0, TAU), w.renk, 5); vurulan.push(h); x = h.x; y = h.y; if (h.mal) kayaVur(h, n, ben, x, y); else hasarVer(h, n, ben, x, y); n *= .65; h = aday(x, y, 75, g => g.mal ? false : g.istasyon || dusman(g, ben)); }
}
function buyukPatla(b) {
  if (b.w.nuk) {
    Sahne.patla(b.x, b.y, 17, [4, 2.6, 1]); Sahne.halka(b.x, b.y, 150, [1.6, 1.1, .5], 1.5); Sahne.halka(b.x, b.y, 95, [1, .8, .6], .9); Sahne.sars(1.6); Ses.cal('nuk', sinirla(1.2 - uzak(b, ben) / 500, .2, 1)); parlama = 1;
    for (let i = 0; i < 46; i++) { const a = rast(0, TAU), v = rast(12, 60); Sahne.duman.at(b.x, b.y, rast(-4, 4), Math.cos(a) * v, Math.sin(a) * v, rast(0, 9), rast(2, 4), 8, 26, .3, .2, .14, .4); }
    { // bir başlık yalnızca bir büyük gemiyi yok eder, yakındaki öteki büyükler en çok canının üçte birini kaybeder
      const L = gemiler.filter(g => !g.yok && !g.dost && g.olcek > .5 && uzak(g, b) - g.r < b.w.alan), B = L.filter(g => g.R > 9 && !g.olmez && !g.nukDayan), h = B.includes(b.isabet) ? b.isabet : B.sort((p, q) => dusman(q, ben) - dusman(p, ben) || uzak(p, b) - p.r - uzak(q, b) + q.r)[0];
      for (const g of L) { const n = b.h * (1 - Math.max(0, uzak(g, b) - g.r) / b.w.alan * .6); hasarVer(g, g === h ? g.govde + g.kalkan + 1 : g.R > 9 ? Math.min(n, (g.govde + g.kalkan) / 3) : n, b.kim, g.x, g.y); }
    }
    for (const k of [...kayalar]) if (uzak(k, b) < b.w.alan) kayaVur(k, b.h, b.kim, k.x, k.y); if (kusatma && uzak(kusatma, b) < b.w.alan) istVur(varlik[kusatma.id], b.h * 2, b.kim, b.x, b.y);
  } else kuyuAc(b.x, b.y, b.h, b.kim);
}
let parlama = 0;
function kuyuAc(x, y, h, kim, sure_ = 4.5) { const m = Sahne.girdap(); m.position.set(x, y, 0); m.scale.setScalar(.1); Sahne.sc.add(m); kuyular.push({ x, y, h, kim, o: sure_, t: 0, v: 0, m }); Ses.cal('ray', .7); }
function kuyuSil() { kuyular.forEach(k => Sahne.sc.remove(k.m)); kuyular = []; }
function kuyuGun(dt) {
  for (const k of kuyular) {
    k.o -= dt; k.t += dt; k.v -= dt; k.m.scale.setScalar(Math.min(7, k.t * 14, Math.max(.1, k.o * 14))); for (let i = 0; i < 3; i++) { const a = rast(0, TAU), r = rast(18, 60); Sahne.ates.at(k.x + Math.cos(a) * r, k.y + Math.sin(a) * r, 0, -Math.cos(a) * r * 1.6 - Math.sin(a) * 34, -Math.sin(a) * r * 1.6 + Math.cos(a) * 34, 0, .55, .9, .2, .7, .3, 1.4, .9); }
    const vur = k.v <= 0; if (vur) { k.v = .3; Sahne.halka(k.x, k.y, 34, [.3, .1, .55], .5); }
    for (const g of [ben, ...gemiler]) { if (g.yok || !dusman(k.kim, g)) continue; const d = uzak(g, k); if (d > 135) continue; const q = (g === ben ? 55 : 150) * (1 - d / 150) * dt / Math.max(8, d); g.x += (k.x - g.x) * q; g.y += (k.y - g.y) * q; if (vur && d < 45 + g.r) hasarVer(g, k.h, k.kim, g.x, g.y); if (g.yok) break; }
    if (k.o <= 0) { Sahne.sc.remove(k.m); Sahne.patla(k.x, k.y, 12, [2, .6, 3.4]); }
  } kuyular = kuyular.filter(k => k.o > 0);
}

// ---- Mermi ----
let bosT = -99;
const bosMuhimmat = () => Object.fromEntries(Object.keys(ANA).filter(k => ANA[k].cep).map(k => [k, k == 'barut' ? ANA[k].cep : 0]));
function mermiTopla(oran) { for (const k of new Set(akt().yuva)) if (ANA[k]?.cep) { const c = ANA[k].cep; D.muhimmat[k] = Math.min(c, (D.muhimmat[k] || 0) + Math.ceil(c * oran)); } } // vurulan gemiden biraz mermi çıkar

// ---- Motor izi ----
function izle(g, c, s) {
  if (sure - (g.izT || 0) < .028) return; g.izT = sure; const q = g.m.t.motor[0]; if (!q) return; g.iz ||= [];
  const L = [g.m.t.motor[0], g.m.t.motor[1]].filter(Boolean); L.forEach((q, i) => { const z = g.iz[i] ||= []; if (g.gaz > .2) z.unshift(g.x + (q.x * c - q.y * s) * g.boy, g.y + (q.x * s + q.y * c) * g.boy); else z.length = Math.max(0, z.length - 4); if (z.length > 32) z.length = 32; });
}
function izListe() { const L = []; for (const g of [ben, ...gemiler]) if (g && !g.yok && g.iz && g.m.g.visible) g.iz.forEach((iz, i) => { const q = g.m.t.motor[i]; if (iz.length > 3) { const k = g.siy > 0 ? 1 + g.siy * 3 : 1; L.push({ iz, w: q.r * .8 * g.boy * k, r: q.renk.r * 1.2 * k, g: q.renk.g * 1.2 * k, b: q.renk.b * 1.2 * k }); } }); return L; }

// ---- Kilitlenme ----
function ekranGemi(x, y, m) { let e = m, h = null; for (const g of gemiler) { if (g.dost || g.yok || g.olcek < .5) continue; const p = Sahne.ekrana(g.x, g.y, g.z), k = Math.abs(Sahne.ekrana(g.x + g.R, g.y).x - p.x), d = Math.max(0, Math.hypot(p.x - x, p.y - y) - k); if (d < e) { e = d; h = g; } } return h; }
function kilitAyar(g) { hedefG = g; Ses.cal(g ? 'kilit' : 'tik'); }
let kilitSon = [null, -99];
function kilitle() {
  if (durum != 'ucus') return; const dk = document.body.classList.contains('dokun'), f = !dk && ekranGemi(fare.x, fare.y, 60); if (f) return kilitAyar(f === hedefG ? null : f);
  if (hedefG) return kilitCoz(); kilitSec();
}
function kilitCoz() { kilitSon = [hedefG, sure]; kilitAyar(null); }
// Kısa basış kilitler ya da çözer. Basılı tutunca kilit kalır ve gemi hedefe döner
const KILIT_TUT = 180; let kilitT = 0, kilitVardi = false;
function kilitBas(e, dugme) { // süre olayın kendi saatinden ölçülür, kare geciktiğinde kısa basış uzun sayılmaz
  if (durum != 'ucus') return; const f = !dugme && !document.body.classList.contains('dokun') && ekranGemi(fare.x, fare.y, 60); kilitVardi = false;
  if (f && f !== hedefG) kilitAyar(f); else if (hedefG) kilitVardi = true; else kilitSec(); kilitT = hedefG ? e?.timeStamp || performance.now() : 0;
}
function kilitBirak(e) { if (kilitT && kilitVardi && hedefG && (e?.timeStamp || performance.now()) - kilitT < KILIT_TUT) kilitCoz(); kilitT = 0; }
const kilitDon = () => kilitT && performance.now() - kilitT >= KILIT_TUT ? hedefG : null;
function kilitSec() {
  const L = gemiler.filter(g => !g.dost && !g.yok && g.olcek > .5 && uzak(g, ben) < 420).sort((a, b) => dusman(b, ben) - dusman(a, ben) || uzak(a, ben) - uzak(b, ben));
  if (!L.length) { bildir(metin('yeni.yakinda_kilitlenecek_gemi_yok'), 'uyari'); return Ses.cal('olmaz'); } const ayni = L.filter(g => dusman(g, ben) == dusman(L[0], ben)); kilitAyar(sure - kilitSon[1] < 6 && ayni.find(g => g !== kilitSon[0]) || L[0]); // az önce bıraktığın gemi yerine sıradakini seçer
}

// ---- Aranma ve sabıka ----
// D.ceza yıldızları belirler ve izini kaybettirince düşer. D.sabika ödenmemiş borçtur, ordular onu unutmaz.
const sabikali = () => Object.keys(D.sabika).filter(t => D.sabika[t] > 0), borc = () => Math.max(D.ceza, sabikali().reduce((a, t) => a + D.sabika[t], 0)), yasakli = i => surgunde(i) || oykuMafya() && D.sahip[i.id] == 'mafya' || !(i.vip && elcide()) && (D.sabika[D.sahip[i.id]] > 0 || kinli(D.sahip[i.id]));
function sucTaraf(h) { if (FRAK[h.taraf]) return h.taraf; if (h.taraf == 'parali' || h.taraf == 'vip' || aureada(h)) return 'parali'; const s = D.sahip[yakinIst(h).id]; return FRAK[s] && s != D.frak ? s : 'asker'; }
// Takviye oyuncunun geldiği yönden çıkar ve biraz yavaştır, böylece kaçmak mümkün olur
function arkadan(d0, d1) { const v = Math.hypot(ben.vx, ben.vy), a = v > 12 ? Math.atan2(-ben.vy, -ben.vx) + rast(-.9, .9) : rast(0, TAU), d = rast(d0, d1); return [ben.x + Math.cos(a) * d, ben.y + Math.sin(a) * d]; }
const avciYap = g => { g.hiz *= .86; return g; };
const arayanAd = () => sabikali().map(t => FRAK[t]?.ad || metin('yeni.aurea')).join(', '), izKayip = () => sure - gorT > 4;
function izGun(dt) {
  if (!D.ceza) return; const goren = !siginakta() && !perkVar('hayalet') && gemiler.some(g => (FRAK[g.taraf] || g.taraf == 'parali') && banaDusman(g) && uzak(g, ben) < 300); if (goren) gorT = sure;
  for (const g of gemiler) if (g.avci && !KANUNSUZ[g.taraf]) { g.pes = (g.pes || 0) + dt; if (g.pes > 38 && uzak(g, ben) > 170) { g.avci = 0; g.kin = null; g.hedef = null; g.unuttu = sure + 45; } }
  if (!izKayip()) return; D.ceza = Math.max(0, D.ceza - (25 + D.ceza * .028) * dt * (siginakta() ? 3 : 1) * (D.oyku.iz ? 2 : 1)); if (D.ceza > 0) return;
  D.ceza = 0; for (const g of gemiler) if (!KANUNSUZ[g.taraf]) { g.avci = 0; if (g.kin === ben) g.kin = null; } bildir(metin('yeni.izini_kaybettirdin_seni_unutmadi', { arayan: arayanAd() }), 'iyi'); Ses.cal('al');
}
function sinirGun(i) { if (yasakli(i) && uzak(i, ben) < 640 && kusatma !== i && sure - sinirT > 30) { sinirT = sure; bildir(metin('yeni.bolgesine_giremezsin_seni_gorunce', { sahip: sahipAd(i.id) }), 'kotu'); Ses.cal('alarm'); } }
function yasakGordu(w) { if (!w.yasak || sure - yasakT < 15) return; const g = gemiler.find(q => FRAK[q.taraf] && q.taraf != 'gorzan' && q.taraf != D.frak && !banaDusman(q) && uzak(q, ben) < 230); if (!g) return; yasakT = sure; cezaEkle(1200, g.taraf); bildir(w.yuva ? metin('yeni.askerler_kacak_yuvandaki_silahi') : metin('yeni.askerler_yasakli_silahini_gordu'), 'kotu'); }

// ---- Kaçakçılık ----
function kacakGun(dt) {
  const L = D.isler.filter(j => j.tur == 'kacak'); if (!L.length) { tara = 0; taraK = null; return; }
  taraK = perkVar('hayalet') || siginakta() ? null : gemiler.find(g => FRAK[g.taraf] && g.taraf != 'gorzan' && g.taraf != D.frak && g.olcek > .6 && uzak(g, ben) < 100 + g.r) || null; tara = sinirla(tara + (taraK ? dt / (D.bolme ? 7 : 2.6) : -dt * .5), 0, 1); if (tara < 1) return;
  const t = taraK.taraf, c = Math.round(L.reduce((a, j) => a + j.odul, 0) * .7); tara = 0; D.isler = D.isler.filter(j => j.tur != 'kacak'); bildir(metin('yeni.kacak_mali_buldular_ve'), 'kotu'); cezaEkle(c, t);
}

// ---- Korsan patronları ----
// Uzun yolda haydutlar önünü keser. Kaçak yükün varsa iki kat sık gelirler. İlk pusu tek ve zayıftır.
let pusuY = 0, pusuS = 0;
function pusuGun(dt) {
  if (!hizliYol || D.hedef < 6) return; const kacak = D.isler.some(j => j.tur == 'kacak'), ilk = !D.avlanan; pusuS ||= ilk && !D.pusu ? 700 : rast(5500, 9500) * (1 + gemiDuzey() * .08); pusuY += Math.hypot(ben.vx, ben.vy) * dt * (kacak ? 2 : 1); if (pusuY < pusuS) return;
  if (sakin() || bolge() || aureada() || uzak(yakinIst(), ben) < 620 || uzak(ben, SIGINAK) < 500 || gemiler.some(g => dusman(g, ben) && uzak(g, ben) < 400)) return; pusuY = pusuS = 0; D.pusu = 1;
  const a = Math.atan2(ben.vy, ben.vx), n = ilk ? 1 : 1 + (kacak && Math.random() < .55) + (gemiDuzey() > 2 && Math.random() < .5);
  for (let k = 0; k < n; k++) { const u = a + (k - (n - 1) / 2) * .16, x = ben.x + Math.cos(u) * 300, y = ben.y + Math.sin(u) * 300; gemiler.push(ilk ? gemiEkle('haydut', TIPLER.haydut[0], x, y, a + Math.PI) : belali('haydut', seviyeTip('haydut'), x, y, a + Math.PI)); }
}
const patronVar = n => D.zaman - (D.patron[n] ?? -1e9) > 1200;
function bolgeBuyuk(b) {
  const n = b.sev, uygun = () => { for (let i = 0; i < 12; i++) { const a = rast(0, TAU), r = b.r * rast(.45, .8), p = { x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r }; if (uzak(p, ben) > 330 && uzak(p, ben) < 900) return p; } };
  if (patronVar(n) && !gemiler.some(g => g.patron !== undefined) && uzak(ben, b) < b.r * .85) { const p = uygun(); if (!p) return; const t = PATRON[n], g = gemiEkle('korsan', { ...t, ad: t.gemi }, p.x, p.y, rast(0, TAU), { ev: { ...p, r: 170 }, patron: n, unvan: t.ad, seviye: 3, hk: 1.2, boya: t.boya, ozT: 7 }); g.boy = n == 2 ? 1.35 : 1.1; g.R *= g.boy; g.r *= g.boy; gemiler.push(g); koruma(g, 2 + n); return; }
  if (Math.random() < .035 && !gemiler.some(g => g.kalyon)) { const p = uygun(); if (!p) return; const g = gemiEkle('korsan', KALYON[n], p.x, p.y, rast(0, TAU), { ev: b, kalyon: 1, unvan: metin('yeni.korsan_kruvazoru'), seviye: 1 + (n > 0) }); gemiler.push(g); koruma(g, 2); }
}
function koruma(g, n) { for (let i = 0; i < n; i++) { const a = rast(0, TAU), L = TIPLER.korsan.filter(q => q.sv <= Math.max(bolge(g)?.sev * 1.6 || 0, gemiDuzey())); gemiler.push(gemiEkle('korsan', sec(L), g.x + Math.cos(a) * (g.R + 18), g.y + Math.sin(a) * (g.R + 18), a, { ev: g.ev })); } }
function patronGun(dt) {
  for (const g of [...gemiler]) if (g.patron !== undefined && !g.yok) {
    const d = uzak(g, ben), n = g.patron; if (d < 420 && !g.tanit) { g.tanit = 1; bildir(metin('yeni.seni_fark_etti', { unvan: g.unvan }), 'kotu'); Ses.cal('siren'); } if (g.hedef !== ben || g.empT > sure) continue;
    g.ozT -= dt; if (g.ozT < 1 && !g.hazir) { g.hazir = 1; Sahne.halka(g.x, g.y, g.R * 2, [.9, .15, .08], .9); } if (g.ozT > 0) continue; g.hazir = 0; g.ozT = 8.5 - n; g.oz = (g.oz || 0) + 1;
    const h = SILAH[g.tip.silah].hasar * .5 * g.hk, at = (a, w) => mermiler.push({ x: g.x + Math.cos(a) * g.R * .5, y: g.y + Math.sin(a) * g.R * .5, a, vx: Math.cos(a) * w.mermi, vy: Math.sin(a) * w.mermi, o: w.omur || 1.4, w, kim: g, h, hedef: ben });
    if (g.oz % 3 == 0 && gemiler.filter(q => q.taraf == 'korsan').length < 12) { koruma(g, 2 + n); bildir(metin('yeni.adamlarini_cagirdi', { unvan: g.unvan }), 'uyari'); }
    else if (n == 2 && g.oz % 2) kuyuAc(ben.x + rast(-30, 30), ben.y + rast(-30, 30), h * .6, g, 3.2);
    else if (n && g.oz % 2 == 0) for (let i = 0; i < 20; i++) at(i / 20 * TAU, { ...KALIP[3], mermi: 95, omur: 2.2 });
    else for (let i = 0; i < 6 + n * 2; i++) at(g.a + (i % 2 ? 1 : -1) * (.6 + i * .16), KALIP[2]); Ses.cal('ray', sinirla(1 - d / 400, 0, .8));
  }
}
function patronDustu(g) { D.patron[g.patron] = D.zaman; for (let i = 0; i < 12; i++) sandik(g.x + rast(-8, 8), g.y + rast(-8, 8), sec(['eser', 'luks', 'kristal', 'altin', 'silah']), 2 + g.patron * 2, 22, 120); Sahne.halka(g.x, g.y, 170, [1.6, .8, .3], 1.7); Sahne.sars(1.2); setTimeout(() => bildir(metin('yeni.dusuruldu_yuku_etrafa_sacildi', { unvan: g.unvan }), 'iyi'), 700); }

// ---- Güneş, kara delik, kuyruklu yıldız, mezarlık ----
function yerGun(dt) {
  const g = uzak(ben, GUNES_YER), k = uzak(ben, KARADELIK), uyar = m => { if (sure - uyariT > 6) { uyariT = sure; bildir(m, 'kotu'); Ses.cal('alarm'); } }, yan = (n, c) => { ben.govde -= ben.govdeM * n * dt; ben.vurT = sonHasar = sure; if (ben.govde <= 0 && !ben.yok) yokEt(ben, null); };
  if (g < 400) { uyar(metin('yeni.gunese_cok_yaklastin_govde')); yan(.04 + (400 - g) / 400 * .22); if (Math.random() < dt * 20) Sahne.ates.at(ben.x + rast(-3, 3), ben.y + rast(-3, 3), 1, rast(-5, 5), rast(-5, 5), 3, .6, 3, .5, 2, .7, .15); if (ben.yok) return; }
  if (k < 400) { const q = 4200 / Math.max(60, k) * dt; ben.vx += (KARADELIK.x - ben.x) / k * q; ben.vy += (KARADELIK.y - ben.y) / k * q; if (k < 90) { uyar(metin('yeni.kara_delik_gemini_parcaliyor')); yan(.1 + (90 - k) / 90 * .5); if (ben.yok) return; } }
  yerT -= dt; if (yerT > 0) return; yerT = 1.2; const say = a => sandiklar.filter(s => s.yer == a).length, at = (a, x, y, mal, n) => { sandik(x, y, mal, n, 2, 200); sandiklar.at(-1).yer = a; }, M = MADENLER[2], a = rast(0, TAU);
  if (k < 900 && say('k') < 7) { const r = rast(120, 300); at('k', KARADELIK.x + Math.cos(a) * r, KARADELIK.y + Math.sin(a) * r, sec(['eser', 'kristal', 'luks']), 1 + (Math.random() * 3 | 0)); }
  if (uzak(ben, kuyruklu) < 700 && say('y') < 6) { const u = Math.atan2(kuyruklu.y - GUNES_YER.y, kuyruklu.x - GUNES_YER.x), r = rast(60, 480); at('y', kuyruklu.x + Math.cos(u) * r + rast(-50, 50), kuyruklu.y + Math.sin(u) * r + rast(-50, 50), 'kristal', 1 + (Math.random() * 2 | 0)); }
  if (uzak(ben, M) < 800 && say('m') < 10) { const r = Math.sqrt(Math.random()) * M.r; at('m', M.x + Math.cos(a) * r, M.y + Math.sin(a) * r, sec(['hurda', 'hurda', 'elek', 'silah', 'yakit', 'eser']), 1 + (Math.random() * 3 | 0)); }
}
function fonRenk(p) { let r = [.03, .025, .05]; for (const [x, y, m, c] of FON) { const k = Math.max(0, 1 - Math.hypot(p.x - x, p.y - y) / m), q = k * k * (3 - 2 * k); r = r.map((v, i) => v + c[i] * q * .62); } return r; }
