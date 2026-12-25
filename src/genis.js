// ---------- Genişleme: filo, ekip, perk, meslek, fraksiyon, dalgalar ----------
let savas = null, savasT = 110, dalga = null, dalgaT = 360, aranmaNo = 0, aranmaT = 40, gezginT = 22, gelirT = 0, kayalar = [], kayaT = 0, kusatma = null, istCan = {}, istT = 0, perkT = -99, perkSon = 0, ozelT = 0, isinBoy = { d: 0 };
const akt = () => D.filo.find(f => f.id == D.aktif), yeniGemi = g => esitle({ id: D.sayac++, g, govde: GEMILER[g].govde, gel: {}, yuva: [GEMILER[g].silah], boya: null, alev: null, is: 'hangar' });
const ekibi = (f, r) => D.ekip.filter(e => e.g == f.id && (!r || e.rol == r)), rolGuc = (f, r) => ekibi(f, r).reduce((a, e) => a + e.sv, 0);
// Eski kayıtları yeni düzene çevirir
const ESKI_ISIM = 'Deniz Ada Mert Elif Bora Selin Kaan Zeynep Emre Nil Toprak Yaman Umut Sibel Rüzgâr Ilgaz Mira Tuna Doruk Ece'.split(' '); // eski kayıtlardaki ekip adları
function gocet(d) { if (!d.filo) { d.filo = [{ id: 1, g: d.gemi, govde: d.govde, gel: {}, ana: GEMILER[d.gemi].silah, ozel: null, boya: null, alev: null, is: 'aktif' }]; d.aktif = 1; d.sayac = 2; } for (const f of d.filo) { f.yuva ||= [f.ana, f.ozel]; esitle(f); } d.perkler ||= {}; d.dron = (d.dron || []).filter(k => DRON[k]).slice(0, DRON_ENCOK); d.sahip = { ...SAHIP0, ...d.sahip }; if (d.ceza && !Object.values(d.sabika).some(Boolean)) d.sabika = { asker: d.ceza }; for (const k in ANA) if (ANA[k].cep) d.muhimmat[k] ??= ANA[k].cep; for (const e of d.ekip || []) { const [a, s] = (e.ad || '').split(' '), n = ESKI_ISIM.indexOf(a); if (n >= 0) e.ad = `${ISIMLER[n]} ${s}`; }
  oykuGocet(d); { const n = (d.muhimmat.nukleer || 0) - OZEL.nukleer.cep; if (n > 0) { d.muhimmat.nukleer -= n; d.kredi += n * 2600; } } bizimHazirla(d); filoHazirla(d); dipHazirla(d); return d; }
function ozellik(f) {
  const b = gemiTanim(f), s = k => 1 + (f.gel[k] || 0) * GELISTIR[k].k, pil = Math.min(10, rolGuc(f, 'pilot')), nis = Math.min(12, rolGuc(f, 'nisanci')), a = ANA[f.ana], hc = b.guc * s('silah') * (1 + nis * .03);
  return { ...b, perk: PERK[f.perk] ? f.perk : b.perk, govde: Math.round(b.govde * s('zirh')), kalkan: Math.round(b.kalkan * s('kalkan')), hiz: b.hiz * s('motor') * (1 + pil * .01), donus: b.donus * (1 + (f.gel.motor || 0) * .04 + pil * .02), yuk: Math.round(b.yuk * s('ambar')), hc, muh: rolGuc(f, 'muhendis'), mad: rolGuc(f, 'madenci'), silahO: { ...a, hasar: a.hasar * hc, isi: a.isi / s('sogut') } };
}
const dpsHesap = f => { const o = ozellik(f); return silahListe(f).reduce((a, q) => a + q.w.hasar * q.w.hiz, 0) + o.taret * SILAH.taret.hasar * 2.4; };
const serbest = h => !!(h.hasim || surgun() && FRAK[h.taraf] && h.taraf != D.frak || KANUNSUZ[h.taraf] || h.taraf == 'mafya' || h.baskin || rakip(h.taraf) || kinli(h.taraf) || genKin(h) || (h.kusat && ['ben', D.frak].includes(D.sahip[h.kusat.id])) || (h.avci && h.taraf == 'parali'));
function banaDusman(a) {
  if (durum != 'ucus' || siginakta() || a === ben || BIZDEN[a.taraf] || a.taraf == 'uzayli' || yerde('uzayli') || yerde('uzayli', a)) return false; if (a.hasim || a.taraf == 'mafya' && mafyaDusman() || baskinda(a)) return true; if (elcide() && a.taraf == 'parali') return a.kin === ben; if (OY.L && !a.oyku && (KANUNSUZ[a.taraf] || a.taraf == 'gorzan')) return a.kin === ben; /* hikâye dövüşüne yoldan geçenler karışmaz */ if (KANUNSUZ[a.taraf]) return a.kin === ben || !yerde('korsan', a); if (a.unuttu > sure) return false; if (a.kin === ben || a.kin?.taraf == 'dost') return true; const s = kusatma && D.sahip[kusatma.id];
  if (a.kusat && D.sahip[a.kusat.id] == 'ben') return true; if (s == a.taraf) return true;
  if (FRAK[a.taraf]) return D.frak == a.taraf ? false : surgun() || rakip(a.taraf) || kinli(a.taraf) || genKin(a) ? true : D.sabika[a.taraf] > 0 || !!a.avci && D.ceza > 0;
  if (a.taraf == 'parali') return a.avci ? D.ceza > 0 : genKin(a) || aureada(a) && (aureaDusman || surgun() || D.sabika.parali > 0); return false;
}
const avciTaraf = () => Object.keys(FRAK).filter(t => t != D.frak && D.sabika[t] > 0).sort((a, b) => D.sabika[b] - D.sabika[a])[0] || 'asker';

// ---- Rastgele güçlü düşmanlar ----
function guclendir(g, can, hasar, boy, unvan) { g.govde = g.govdeM *= can; g.kalkan = g.kalkanM = Math.max(g.kalkanM * can, can > 3 ? g.govdeM * .3 : 0); g.hk = hasar; g.boy = boy; g.R *= boy; g.r *= boy; g.unvan = unvan; return g; }
function belali(taraf, tip, x, y, a, ek) {
  const g = gemiEkle(taraf, tip, x, y, a, ek); if (D.zaman < 150) return g; const r = Math.random(), b = BELA.find(q => r < q.s); if (!b) return g;
  guclendir(g, b.can, b.hasar, b.boy, b.can > 8 ? sec(LAKAP) : `${b.ad} ${TARAF[taraf].ad.toLocaleLowerCase(DIL)}`); g.ok = b.odul; g.seviye = 3 - BELA.indexOf(b); if (b.can > 8) bildir(metin('genis.yakinlarda_bu_isim_askerleri', { unvan: g.unvan }), 'kotu'); return g;
}
function gezginler() { // haritada dolaşan askerler, paralı askerler, Gorzan akıncıları
  const [x, y] = kenar(260, 480), d = sec(LEGAL), n = Math.random(), h = { dest: d }, a = Math.atan2(d.y - y, d.x - x); if (gemiler.filter(g => g.gezer).length > 7) return;
  const ekle = (t, tip, i) => { const g = gemiEkle(t, tip, x + i * 15, y + rast(-16, 16), a, h); g.gezer = 1; gemiler.push(g); };
  if (n < .45) for (let i = 0; i < 1 + rast(0, 3); i++) ekle('parali', TIPLER.parali[gemiDuzey() > 4 ? sec([0, 1, 2]) : gemiDuzey() > 2 ? sec([0, 1]) : 0], i);
  else if (n > .84 && D.hedef > 6 && Math.hypot(ben.x, ben.y) > 1400) { for (let i = 0; i < 2 + (gemiDuzey() > 2); i++) { ekle('gorzan', seviyeTip('gorzan'), i); Object.assign(gemiler.at(-1), { dest: null, akin: 1 }); } if (kinli('gorzan')) { bildir(metin('genis.gorzan_akincilari_yakinda'), 'kotu'); Ses.cal('alarm'); } }
  else { const t = sec(['asker', 'birlik', 'konsor']); for (let i = 0; i < 4; i++) ekle(t, seviyeTip(t), i); }
}

// ---- Dalgalar ----
function dalgaKur() { dalga = { no: 0, top: 2 + Math.min(2, gemiDuzey() / 4 | 0), T: 3, yok: 0 }; bildir(metin('genis.korsan_dalgasi_geliyor'), 'kotu'); Ses.cal('alarm'); }
const dalgaKalan = () => gemiler.filter(g => g.dalga === dalga).length;
function dalgaGun(dt) {
  if (!dalga) { if (dalgaT <= 0) { if (savas?.canli || sakin() || kusatma || D.ceza) dalgaT = 30; else { dalgaT = rast(420, 600); dalgaKur(); } } return; }
  const k = dalgaKalan(); dalga.T -= dt; if (k) { dalga.T = 10; return; } if (dalga.T > 0) return;
  if (sakin()) { dalga = null; return; }
  if (dalga.no >= dalga.top) { const o = 1500 * (dalga.top + 1) * (1 + gemiDuzey()); D.kredi += o; bildir(metin('genis.korsan_dalgasi_puskurtuldu_kredi', { tutar: para(o) }), 'iyi'); Ses.cal('al'); dalga = null; haydutT = Math.max(haydutT, 45); return; }
  dalga.no++; const n = 1 + dalga.no + (gemiDuzey() / 3 | 0), a = rast(0, TAU); for (let i = 0; i < n; i++) { const u = a + rast(-.4, .4), g = belali('korsan', seviyeTip('korsan', gemiDuzey()), ben.x + Math.cos(u) * 300, ben.y + Math.sin(u) * 300, u + Math.PI, { avci: 1 }); g.dalga = dalga; gemiler.push(g); }
  if (dalga.no == dalga.top) { const g = guclendir(gemiEkle('korsan', TIPLER.korsan[Math.min(3, 1 + gemiDuzey() / 2 | 0)], ben.x + Math.cos(a) * 320, ben.y + Math.sin(a) * 320, a + Math.PI, { avci: 1 }), 2.6, 1.5, 1.35, metin('genis.reis', { ad: sec(LAKAP) })); g.ok = 6; g.seviye = 2; g.reis = 1; g.dalga = dalga; gemiler.push(g); }
  Ses.cal('alarm');
}
function aranmaGun(dt) {
  if (yildiz() < 2 || siginakta() || yerde('uzayli') || sure - gorT > 4) return; aranmaT -= dt; if (aranmaT > 0) return; aranmaT = 48; aranmaNo++; const n = Math.min(8, yildiz() + aranmaNo - 1), t = aureada() ? 'parali' : avciTaraf(), [x, y] = arkadan(320, 380), a = Math.atan2(y - ben.y, x - ben.x);
  if (gemiler.filter(g => g.avci).length > 12) return; bildir(metin('genis.arama_dalgasi_geliyor', { no: aranmaNo }), 'kotu'); Ses.cal('alarm');
  for (let k = 0; k < n; k++) { const od = yildiz() > 3 && k % 3 == 2, p = od ? 'parali' : t, L = TIPLER.parali; gemiler.push(avciYap(gemiEkle(p, p == 'parali' ? L[Math.min(2, gemiDuzey() / 3 | 0)] : seviyeTip(p), x + k * 14, y + rast(-20, 20), a + Math.PI, { avci: 1, unvan: od ? metin('genis.odul_avcisi') : undefined }))); }
  if (aranmaNo > 2 && t != 'parali') gemiler.push(avciYap(general(t, x, y, { avci: 1 })));
}

// ---- Fraksiyon savaşı ve kuşatma ----
const istById = id => ISTASYONLAR.find(i => i.id == id), sahipAd = id => D.sahip[id] == 'ben' ? D.bizim?.ad || metin('genis.senin_kontrolunde') : FRAK[D.sahip[id]]?.ad || ({ aurea: metin('genis.aurea_muhafizlari'), kacak: metin('genis.mafya'), uzayli: metin('genis.pasifistler') }[id] || metin('genis.korsanlar')), sahipRenk = id => D.sahip[id] == 'ben' ? TARAF.dost.renk : TARAF[D.sahip[id]].renk;
const varlik = Object.fromEntries(ISTASYONLAR.map(i => [i.id, { istasyon: 1, i, x: i.x, y: i.y, r: 19, R: 22, vx: 0, vy: 0, a: 0, olcek: 1, get taraf() { return D.sahip[i.id]; } }]));
const canOran = i => (istCan[i.id] ?? IST_CAN[i.id]) / IST_CAN[i.id];
function kusatHedef(g) { if (g.kusat && D.sahip[g.kusat.id] != g.taraf) return varlik[g.kusat.id]; if (g.dost && kusatma && uzak(g, kusatma) < 420) return varlik[kusatma.id]; return null; }
function istVur(v, n, kim, x, y) { const i = v.i; istCan[i.id] = (istCan[i.id] ?? IST_CAN[i.id]) - n; i.vurT = sure; Ses.cal('vur', uzak(i, ben) < 200 ? .5 : 0); if (istCan[i.id] <= 0) { const yeni = kim === ben || kim.taraf == 'dost' ? D.frak || 'ben' : kim.taraf; eleGecir(i, yeni, 1); } }
function eleGecir(i, yeni, canli) {
  const eski = D.sahip[i.id]; D.sahip[i.id] = yeni; istCan[i.id] = IST_CAN[i.id] * .5; if (canli) { Sahne.patla(i.x + 6, i.y, 16); Sahne.patla(i.x - 9, i.y + 8, 10); Sahne.halka(i.x, i.y, 130, [2, 1.6, .8], 1.6); Ses.cal('patla'); }
  const benim = kusatma === i; if (benim) { ilisArt(eski, -15); ilisArt(yeni, 10); kusatma = null; if (D.frak == yeni) { liyakat(60); D.kredi += 8000; } } for (const g of gemiler) if (g.kusat === i) { g.kusat = null; g.nokta = null; g.ev = i; }
  bildir(yeni == 'ben' ? metin('genis.artik_senin', { yer: i.yer, ek: D.bizim ? metin('genis.orada_bayragi_dalgalaniyor', { ad: D.bizim.ad }) : metin('genis.duzenli_vergi_getirecek') }) : metin('genis.bolgesini_ele_gecirdi', { ad: FRAK[yeni]?.ad || TARAF[yeni].ad, yer: i.yer }), yeni == 'ben' || yeni == D.frak ? 'iyi' : eski == 'ben' ? 'kotu' : 'uyari'); savasBitti(i, yeni == 'ben' ? metin('genis.yonetim_artik_sende') : metin('genis.yonetimi_ele_gecirdi', { ad: FRAK[yeni]?.ad || TARAF[yeni].ad, ek: benim ? metin('genis.kusatmada_sen_de_vardin') : '' }), benim); if (savas?.hedef === i) savas = null; kaydet();
}
function savasKur() {
  // yalnız savaşta olduklarına ve arası iyi olmayan oyuncuya saldırırlar. Gorzan Dünya ile Ay'a gelmez, yeni oyuncu orada başlar
  const hedefler = sal => LEGAL.filter(i => (D.sahip[i.id] == 'ben' ? D.bizim ? rakip(sal) : sal != D.frak && D.iliski[sal] < 25 && (sal != 'asker' || SAHIP0[i.id] == 'asker') : savasta(sal, D.sahip[i.id])) && (i.id != 'dunya' || D.zaman > 900) && (sal != 'gorzan' || i.id != 'dunya' && i.id != 'ay')), S = ORDU.filter(t => hedefler(t).length); if (!S.length) return;
  const sal = sec(S), h = sec(hedefler(sal)); savas = { hedef: h, sal, kalan: 150, guc: 11, canli: false, gen: 0, benim: 0 }; savasBasladi(savas); bildir(metin('genis.bolgesine_saldiriyor', { ad: FRAK[sal].ad, yer: h.yer }), D.sahip[h.id] == 'ben' || D.sahip[h.id] == D.frak ? 'kotu' : 'uyari');
}
function savasKayip(kim) { savas.guc--; if (kim === ben || kim?.taraf == 'dost') savas.benim++; if (savas.guc > 0) return; const h = savas.hedef; if (savas.benim && savas.sal != D.frak) { const o = 1200 * savas.benim * (1 + gemiDuzey() * .6 | 0 || 1); D.kredi += o; liyakat(D.sahip[h.id] == D.frak ? 20 : 0); ilisArt(D.sahip[h.id], 8); bildir(metin('genis.savunmasi_tuttu_kredi_aldin', { yer: h.yer, tutar: para(o) }), 'iyi'); savasBitti(h, metin('genis.saldiri_puskurtuldu_savunmada_sen'), 1); } else { bildir(metin('genis.saldiriyi_puskurttu', { yer: h.yer })); savasBitti(h, metin('genis.saldiri_puskurtuldu')); } savas = null; }
function savasGun(dt) {
  if (!savas) { savasT -= dt; if (savasT <= 0) { savasT = rast(150, 260); savasKur(); } return; }
  const s = savas, h = s.hedef; s.kalan -= dt; s.canli = uzak(ben, h) < 760;
  if (s.canli) { const v = gemiler.filter(g => g.kusat === h).length; s.dT = (s.dT || 0) - dt; if (v < 6 && v < s.guc && s.dT <= 0) { s.dT = 1.6; const a = rast(0, TAU), x = h.x + Math.cos(a) * 280, y = h.y + Math.sin(a) * 280; if (!s.gen && s.guc < 7) { s.gen = 1; gemiler.push(general(s.sal, x, y, { kusat: h })); } else gemiler.push(gemiEkle(s.sal, seviyeTip(s.sal), x, y, a + Math.PI, { kusat: h })); } if (s.kalan < -60 && s.guc > 7) eleGecir(h, s.sal, 1); else if (s.kalan < -60) { bildir(metin('genis.bolgesinden_cekildi', { ad: FRAK[s.sal].ad, yer: h.yer })); savasBitti(h, metin('genis.saldiranlar_geri_cekildi')); for (const g of gemiler) if (g.kusat) g.kusat = null; savas = null; } }
  else if (s.kalan <= 0) { if (Math.random() < Math.max(.03, .2 + s.guc * .03 - savunma(h))) eleGecir(h, s.sal); else { bildir(metin('genis.saldiriyi_puskurttu', { yer: h.yer })); savasBitti(h, metin('genis.saldiri_puskurtuldu')); savas = null; } }
}
const kusatilacak = () => ISTASYONLAR.find(i => uzak(i, ben) < 190 && kusatma !== i && !i.baris && D.sahip[i.id] != 'ben' && D.sahip[i.id] != D.frak);
function kusatSor() {
  const i = kusatilacak(); if (!i) return; const t = D.sahip[i.id], ilan_ = D.bizim && ORDU.includes(t) && !rakip(t), d = ilan_ || rakip(t) || kinli(t);
  soru(metin('genis.kusatmasi', { yer: i.yer }), metin('genis.toplarini_sana_cevirecek_duserse', { ad: i.ad, uyari: ilan_ ? metin('genis.bu_icin_savas_ilanidir', { ad: DIPLO[t].ad }) : d || i.kara ? '' : metin('genis.ceza_alirsin_ve_pesine'), sonuc: D.frak ? metin('genis.yonetimine_gecer', { ad: FRAK[D.frak].ad }) : metin('genis.senin_olur_ve_duzenli') }), metin('genis.saldir'), () => { if (ilan_) savasIlan(t); kusatma = i; if (i.vip) aureaDusman = true; if (!d && !i.kara) cezaEkle(6000, FRAK[D.sahip[i.id]] || D.sahip[i.id] == 'parali' ? D.sahip[i.id] : 'asker'); Ses.cal('alarm'); });
}
function istasyonGun(dt) {
  if (kusatma && uzak(ben, kusatma) > 620) { bildir(metin('genis.kusatmayi_biraktin')); kusatma = null; }
  istT -= dt; for (const i of ISTASYONLAR) if (istCan[i.id] < IST_CAN[i.id] && !(sure - i.vurT < 14)) istCan[i.id] = Math.min(IST_CAN[i.id], istCan[i.id] + IST_CAN[i.id] * dt * .012);
  if (istT > 0) return; istT = .55; const i = yakinIst(); if (uzak(i, ben) > 800) return; const v = varlik[i.id], sh = D.sahip[i.id]; let h = null, ed = 215;
  for (const g of [ben, ...gemiler]) { if (g.olcek < .6 || g.taraf == sh) continue; const d = uzak(g, i); if (d < ed && (g === ben || g.dost ? (kusatma === i || yasakli(i)) && durum == 'ucus' && !perkVar('hayalet') : g.kusat === i || g.baskin && i.id == 'korsan' || (KANUNSUZ[g.taraf] && !i.kara))) { ed = d; h = g; } }
  if (h) { const w0 = SILAH[IST_CAN[i.id] > 50000 ? 'agir' : 'plazma'], w = LAZER_RENK[sh] ? { ...w0, renk: LAZER_RENK[sh], mermi: 340, boy: 16, en: .7 } : w0; for (let k = 0; k < 2; k++) { const a = onleme(v, h, w) + rast(-1, 1) * DUSMAN_ISABET, c = rast(0, TAU); mermiler.push({ x: i.x + Math.cos(c) * 15, y: i.y + Math.sin(c) * 15, a, vx: Math.cos(a) * w.mermi, vy: Math.sin(a) * w.mermi, o: 1, w, kim: { taraf: sh, istasyon: 1, x: i.x, y: i.y, kusat: null }, h: w.hasar * .5 }); } Ses.cal('plazma', sinirla(1 - uzak(i, ben) / 220, 0, .5)); }
}
function liyakat(n) { if (!D.frak || !n) return; const e = rutbem()[1]; D.liyakat += n; if (rutbem()[1] != e) bildir(metin('genis.terfi_ettin_yeni_rutben', { ad: rutbem()[1] }), 'iyi'); }
const rutbem = () => RUTBE.filter(r => D.liyakat >= r[0]).at(-1);
function frakAyril(m) { D.frak = null; D.liyakat = 0; bildir(m, 'uyari'); }

// ---- Filo ----
function dostGemi(f, x, y, a, ek) { // oyuncunun filosundan bir gemiyi sahneye koyar
  const o = ozellik(f), w = o.silahO.isin || o.silahO.ark ? { ...ANA.lazer, hasar: o.silahO.hasar } : { ...o.silahO }; w.hasar *= Math.sqrt(silahListe(f).length); const g = gemiEkle('dost', o, x, y, a, { silah: w, boya: f.boya, alev: f.alev, ozel: f.ozel, dost: f, sira: 0, ...ek }); g.govde = sinirla(f.govde, 1, o.govde); g.hk = 1.2; g.regen = 1.2; return g;
}
function filoKur() { gemiler.filter(g => g.dost).forEach(gemiSil); gemiler = gemiler.filter(g => !g.yok); D.filo.filter(f => f.is == 'koruma' && !elcide()).forEach((f, i) => gemiler.push(dostGemi(f, ben.x - 14 - i * 6, ben.y + (i % 2 ? -1 : 1) * (14 + i * 7), ben.a, { sira: i }))); }
function dizil(g, dt) { // oyuncunun arkasında uçar
  const s = g.sira % 2 ? -1 : 1, b = 15 + ben.R * .7 + g.R * .7, k = 1 + (g.sira / 2 | 0), c = Math.cos(ben.a), n = Math.sin(ben.a), x = ben.x - c * b * .8 * k - n * s * b * k, y = ben.y - n * b * .8 * k + c * s * b * k, d = Math.hypot(x - g.x, y - g.y); g.dost.govde = g.govde;
  if (hizliYol || d > 330) { const q = Math.min(1, dt * 4); g.x += (x - g.x) * q + ben.vx * dt * .5; g.y += (y - g.y) * q + ben.vy * dt * .5; g.vx = ben.vx * .5; g.vy = ben.vy * .5; g.a += fark(g.a, ben.a) * q; g.gaz = ben.gaz; return; }
  if (d < 9) { g.vx += (ben.vx - g.vx) * dt * 3; g.vy += (ben.vy - g.vy) * dt * 3; g.a += fark(g.a, ben.a) * Math.min(1, dt * 3); g.gaz = ben.gaz; return; } sur(g, Math.atan2(y - g.y, x - g.x), sinirla(d / 40, .2, 1.6), dt);
}
function dostDustu(g) { const f = g.dost; f.is = 'hangar'; f.govde = Math.round(ozellik(f).govde * .2); bildir(metin('genis.agir_hasar_aldi_hangara', { ad: gemiTanim(f).ad }), 'kotu'); }
const yagmaTaban = f => Math.round((90 + GEMILER[f.g].fiyat * .0032 + dpsHesap(f) * .8) * (1 + rolGuc(f, 'pilot') * .1 + rolGuc(f, 'nisanci') * .06)), dukkanGelir = id => Math.round(DUKKAN[id][1] * .045 * (D.dukkan[id] || 0)), vergi = id => D.sahip[id] == 'ben' ? Math.round(IST_CAN[id] * (D.bizim ? .1125 : .09)) : 0, yagmaGelir = f => Math.round(yagmaTaban(f) * yagmaKat(f));
function gelirToplam() { let t = 0; for (const id in DUKKAN) t += dukkanGelir(id) + vergi(id); for (const f of D.filo) if (yagmada(f)) t += yagmaGelir(f); if (D.frak) t += rutbem()[2]; return t; }
function gelirGun(dt) {
  gelirT += dt; if (gelirT < 60) return; gelirT = 0; const t = gelirToplam(); if (t) { D.kredi += t; bildir(metin('genis.gelirlerinden_kredi_geldi', { tutar: para(t) }), 'iyi'); }
  for (const f of D.filo) if (yagmada(f) && !filG_(f) && Math.random() < .06 * yagmaRisk(f) / (1 + rolGuc(f, 'pilot') * .25)) { f.is = 'hangar'; f.govde = Math.round(ozellik(f).govde * .3); bildir(metin('genis.yagmadan_hasarli_dondu', { ad: gemiTanim(f).ad }), 'kotu'); }
}
function gemiyeGec(id) { const e = akt(), y = D.filo.find(f => f.id == id); e.govde = D.govde; e.is = 'hangar'; y.is = 'aktif'; D.aktif = y.id; D.gemi = y.g; D.govde = sinirla(y.govde, 1, ozellik(y).govde); }

// ---- Ekip ve işler ----
const uret = {};
function ilan(i, tur, sn, f) { const k = tur + i.id, b = Math.floor(D.zaman / sn); if (uret[k]?.b !== b) uret[k] = { b, L: f() }; return uret[k].L; }
const adaylar = i => ilan(i, 'ekip', 300, (_, y0 = Math.random() * 10 | 0) => Array.from({ length: 5 }, (_, n) => { const rol = n == 0 ? 'pilot' : sec(Object.keys(ROL)), sv = 1 + Math.floor(Math.pow(Math.random(), 1.7) * 5); return { ad: `${sec(ISIMLER)} ${sec('ABCDEGHKLMNPQRSTUVWXYZ'.split(''))}.`, rol, sv, y: (y0 + n * 3) % 10, f: Math.round(550 * Math.pow(sv, 1.9) * ROL[rol].f / 10) * 10 }; }));
const mesSv = m => Math.floor(Math.sqrt((D.meslek[m] || 0) / 2)), mesKat = m => 1 + mesSv(m) * .08; function mesArt(m, n = 1) { const e = mesSv(m); D.meslek[m] = (D.meslek[m] || 0) + n; if (mesSv(m) > e) bildir(metin('genis.seviyen_oldu', { ad: { maden: metin('genis.madencilik'), kurye: metin('genis.kuryelik'), yolcu: metin('genis.yolcu_tasima'), kacak: metin('genis.kacakcilik') }[m], seviye: mesSv(m) }), 'iyi'); }
const isKat = () => [1, 1.5, 2.2, 3.2, 4.6, 6.5, 9, 12, 15, 20, 25][gemiDuzey()]; // büyük gemiye büyük iş verilir
const isler = i => ilan(i, 'is', 200, () => { const O = ISTASYONLAR.filter(q => q !== i && !q.kara && (!q.vip || D.vip) && (!(q.sert || surgun()) || girilir(q.id))); return !O.length ? [] : Array.from({ length: 6 }, (_, n) => { const h = sec(O), d = uzak(i, h); if (i.kara ? n < 4 : n == 0) return { tur: 'kacak', ad: sec(KACAK), yer: 2 + (Math.random() * 4 | 0), hedef: h.id, odul: Math.round((150 + d * .11) * isKat() * rast(.85, 1.35)) }; if (n % 2) { const kisi = 1 + Math.floor(Math.random() * Math.max(3, gemim().koltuk)); return { tur: 'yolcu', kisi, hedef: h.id, odul: Math.round(kisi * (16 + d * .009) * isKat() * rast(.85, 1.25)) }; } return { tur: 'kurye', ad: sec(PAKET), yer: 1 + (Math.random() * 3 | 0), hedef: h.id, sn: Math.round(50 + d / 45), odul: Math.round((55 + d * .032) * isKat() * rast(.85, 1.35)) }; }); });
const koltukDolu = () => D.isler.reduce((a, j) => a + (j.kisi || 0), 0);
function isTeslim(i) { for (const j of D.isler.filter(j => j.hedef == i.id)) { const m = j.tur, p = Math.round(j.odul * mesKat(m) * (1 - (j.korku || 0))); D.kredi += p; if (j.olay) acilTeslim(j); D.say.teslim = (D.say.teslim || 0) + 1; mesArt(m, m == 'yolcu' ? Math.ceil(j.kisi / 3) : 1); setTimeout(() => bildir(m == 'yolcu' ? metin('genis.yolcular_indi_kredi_aldin', { tutar: para(p) }) : m == 'kacak' ? metin('genis.alicisini_buldu_kredi_aldin', { ad: j.ad, tutar: para(p) }) : metin('genis.teslim_edildi_kredi_aldin', { ad: j.ad, tutar: para(p) }), 'iyi'), 50); } D.isler = D.isler.filter(j => j.hedef != i.id); }
function isGun(dt) { for (const j of D.isler) if (j.sn) { j.sn -= dt; if (j.sn <= 0) { j.bitti = 1; bildir(metin('genis.icin_sure_doldu_is', { ad: j.ad }), 'kotu'); } } if (D.isler.some(j => j.bitti)) D.isler = D.isler.filter(j => !j.bitti); }

// ---- Madencilik ----
const kayaMat = {};
const KAYARENK = { cevher: ['#8a7566', 0], altin: ['#a8893c', .35], kristal: ['#5fa8c8', .5] };
function kayaGun(dt) {
  kayaT -= dt; const m = MADENLER.find(q => uzak(q, ben) < q.r + 120), b = bolge(), al = m || b || (uzak(ben, SIGINAK) < 300 && { ...SIGINAK, r: 230 });
  if (kayaT <= 0) { kayaT = .35; if (al && kayalar.length < (m ? 20 : 9)) { const a = rast(0, TAU), d = rast(90, 330), x = ben.x + Math.cos(a) * d, y = ben.y + Math.sin(a) * d; if (Math.hypot(x - al.x, y - al.y) < al.r && uzak(SIGINAK, { x, y }) > 50) { const z = (m?.zengin || b?.sev || 0) * .1, r = Math.random(), mal = r < .06 + z ? 'kristal' : r < .2 + z * 2 ? 'altin' : 'cevher', s = rast(3, 8), [c] = KAYARENK[mal]; const ad = mal == 'cevher' ? sec(['kaya1', 'kaya2', 'kaya3']) : mal, h = Modeller.parca(ad), q = new THREE.Mesh(h.geo, kayaMat[mal + ad] ||= (() => { if (mal != 'cevher') return h.mat; const n = h.mat.clone(); n.color.set(c).multiplyScalar(1.6); return n; })()); q.castShadow = q.receiveShadow = true; Sahne.sc.add(q); kayalar.push({ x, y, vx: rast(-2, 2), vy: rast(-2, 2), r: s, mal, can: s * 14, m: q, d: rast(-.4, .4), k: 0, t: 0 }); } } }
  for (const k of kayalar) { k.x += k.vx * dt; k.y += k.vy * dt; k.t = Math.min(1, k.t + dt); k.m.position.set(k.x, k.y, -1); k.m.rotation.set(sure * k.d, sure * k.d * .7, k.d * 9); k.m.scale.set(k.r * 1.15 * k.t, k.r * k.t, k.r * .8 * k.t); if (uzak(k, ben) > 520) k.can = -1e9; const d = uzak(k, ben), q = k.r + ben.r; if (d < q && !hizliYol) { const n = (q - d) / d; ben.x += (ben.x - k.x) * n; ben.y += (ben.y - k.y) * n; } if (k.can <= -1e8) { Sahne.sc.remove(k.m); k.yok = 1; } } kayalar = kayalar.filter(k => !k.yok);
}
function kayaVur(k, n, kim, x, y) {
  const o = kim === ben ? gemim() : null; n /= o ? Math.max(1, o.guc * .55) : 1; k.can -= n; k.k += n; const [r, g, b] = new THREE.Color(KAYARENK[k.mal][0]).multiplyScalar(4).toArray(); Sahne.kivilcim(x, y, rast(0, TAU), [r, g, b], 3); if (kim === ben && Math.random() < .4) Ses.cal('kaya', .5); if (kim !== ben && kim.taraf != 'dost') return;
  if (k.can <= 0 && !k.yok) { k.yok = 1; k.can = -1e9; Sahne.sc.remove(k.m); Sahne.patla(k.x, k.y, k.r * .9, [1.4, 1, .7], 1); Ses.cal('kaya'); Ses.cal('patla', .4); const c = Math.round((1 + k.r / 2.2) * (1 + (o?.mad || 0) * .12) * mesKat('maden')); for (let i = 0; i < Math.min(5, c); i++) sandik(k.x + rast(-k.r, k.r) * .6, k.y + rast(-k.r, k.r) * .6, k.mal, Math.max(1, Math.round(c / Math.min(5, c))), 9); mesArt('maden', k.mal == 'cevher' ? 1 : 2); }
}
function sabitVur(b, ox, oy) { // kaya ve istasyon isabeti
  const dx = b.x - ox, dy = b.y - oy, l = dx * dx + dy * dy || 1, carp = (h, r) => { const t = sinirla(((h.x - ox) * dx + (h.y - oy) * dy) / l, 0, 1), px = ox + dx * t, py = oy + dy * t; return (h.x - px) ** 2 + (h.y - py) ** 2 < r * r ? [px, py] : null; };
  if (b.kim === ben || b.kim.taraf == 'dost') for (const k of kayalar) { const p = !k.yok && carp(k, k.r + b.w.en); if (p) { b.o = 0; kayaVur(k, b.h, b.kim, ...p); return; } }
  const i = b.kim === ben || b.kim.taraf == 'dost' ? kusatma : b.kim.kusat; if (i && !b.kim.istasyon) { const p = carp(i, 19); if (p) { b.o = 0; Sahne.kivilcim(...p, b.a, b.w.renk, 8); if (b.w.alan) Sahne.patla(...p, b.w.alan * .3); istVur(varlik[i.id], b.h * (b.w.mad == metin('veri.torpido') ? 4 : 1) * (b.kim === ben || b.kim.taraf == 'dost' ? 1 : 9), b.kim, ...p); } }
}

// ---- Işın, özel silah, perk ----
const isinA = aci => ben.a + sinirla(fark(ben.a, aci), -.2, .2);
function isinMenzil(a) { const c = Math.cos(a), s = Math.sin(a); let e = { d: 165 }; const bak = (h, r) => { const x = h.x - ben.x, y = h.y - ben.y, t = x * c + y * s; if (t > 0 && t < e.d + r && Math.abs(x * s - y * c) < r) e = { d: Math.max(2, t - r * .6), h }; }; for (const g of gemiler) if (!BIZDEN[g.taraf] && g.olcek > .5) bak(g, g.r + .5); for (const k of kayalar) bak(k, k.r); if (kusatma) bak(varlik[kusatma.id], 19); return e; }
function isinVur(a, w) { const e = isinMenzil(a), h = e.h; Ses.cal('isin', .5); if (!h) return; const x = ben.x + Math.cos(a) * e.d, y = ben.y + Math.sin(a) * e.d, n = w.hasar * (perkVar('oc') ? 2 : 1); if (h.mal) kayaVur(h, n * 3, ben, x, y); else { Sahne.kivilcim(x, y, a, w.renk, 4); hasarVer(h, n, ben, x, y); } }
function ozelGun(dt, oz, s) {
  if (s.muh && ben.govde < ben.govdeM) ben.govde = Math.min(ben.govdeM, ben.govde + ben.govdeM * dt * .0012 * s.muh); ben.regen = 1 + s.muh * .08; ozelT -= dt; const k = akt().ozel; if (!oz || !k || ozelT > 0) return; const w = OZEL[k];
  if (!D.muhimmat[k]) { ozelT = 1; if (sure - uyariT > 3) { uyariT = sure; bildir(metin('genis.bitti_alabilirsin', { mad: w.mad, yer: w.yasak ? metin('genis.kara_borsadan') : metin('genis.pazardan') }), 'uyari'); Ses.cal('olmaz'); } return; } if (hizliYol) hizliDur(); D.muhimmat[k]--; ozelT = w.ara; yasakGordu(w); ozelAt(ben.a, w, s); Sahne.sars(.2);
}
function ozelAt(a, w, s) { let h = null, e = 260; if (w.guv && hedefG && !hedefG.yok && dusman(hedefG, ben) && uzak(hedefG, ben) < e && Math.abs(fark(a, Math.atan2(hedefG.y - ben.y, hedefG.x - ben.x))) < 1.1) h = hedefG; else if (w.guv) for (const g of gemiler) { const d = uzak(g, ben); if (d < e && dusman(g, ben) && Math.abs(fark(a, Math.atan2(g.y - ben.y, g.x - ben.x))) < 1.1) { e = d; h = g; } } a += rast(-1, 1) * w.sac; mermiler.push({ x: ben.x + Math.cos(a) * ben.R * .7, y: ben.y + Math.sin(a) * ben.R * .7, a, vx: Math.cos(a) * w.mermi + ben.vx * .5, vy: Math.sin(a) * w.mermi + ben.vy * .5, o: w.omur, w, kim: ben, h: w.hasar * s.hc * (perkVar('oc') ? 2 : 1), hedef: h }); Ses.cal(w.ses); }
function guduml(b, dt) { if (b.hedef?.yok) b.hedef = null; if (b.hedef) { const f = fark(b.a, Math.atan2(b.hedef.y - b.y, b.hedef.x - b.x)); b.a += sinirla(f, -b.w.guv * dt, b.w.guv * dt); } const v = b.w.mermi * 1.2; b.vx += (Math.cos(b.a) * v - b.vx) * dt * 5; b.vy += (Math.sin(b.a) * v - b.vy) * dt * 5; Sahne.duman.at(b.x, b.y, 0, 0, 0, 0, .6, 1, 2.6, .35, .32, .3, .3); Sahne.ates.at(b.x, b.y, 0, 0, 0, 0, .15, 3, 1, 3, 1.4, .5); }
function alanVur(b, x, y, ilk) { Sahne.patla(x, y, b.w.alan * .35); Ses.cal('patla', .5); for (const g of [ben, ...gemiler]) if (g !== ilk && g !== b.kim && !g.yok && g.olcek > .5 && dusman(b.kim, g) && Math.hypot(g.x - x, g.y - y) < b.w.alan + g.r) hasarVer(g, b.h * .5, b.kim, g.x, g.y); }
const perkVar = k => sure - perkT < PERK_SURE && gemim().perk == k, perkHazir = () => sure - perkT > PERK_BEKLE;
function perkAc() {
  if (durum != 'ucus' || !perkHazir()) return Ses.cal('olmaz'); perkT = sure; perkSon = 0; const p = gemim().perk; bildir(PERK[p].ad, 'iyi'); Ses.cal('yol'); Sahne.halka(ben.x, ben.y, 50, [.12, .5, .38], .8);
  if (p == 'emp') { Sahne.halka(ben.x, ben.y, 230, [.15, .4, .9], 1.1); for (const g of gemiler) if (banaDusman(g) && uzak(g, ben) < 240) g.empT = sure + PERK_SURE; } if (p == 'hayalet') for (const g of gemiler) { if (g.hedef === ben) g.hedef = null; }
}
function perkGun(dt) { const a = sure - perkT; if (a > PERK_SURE) return; const p = gemim().perk; perkSon -= dt; if (p == 'tamir') ben.govde = Math.min(ben.govdeM, ben.govde + ben.govdeM * dt * .34 / PERK_SURE); if (perkSon <= 0) { perkSon = p == 'yaylim' ? .22 : .7; if (p == 'yaylim') ozelAt(rast(0, TAU), { ...OZEL.fuze, hasar: 30 }, gemim()); else Sahne.halka(ben.x, ben.y, ben.R * 2.4, p == 'duvar' ? [.08, .28, .5] : [.07, .26, .18], .6); } }

function dunyaOlay(dt) {
  if (ben.yok) return; if (!dalga) dalgaT -= dt; /* ara, dalga bitince başlar */ gezginT -= dt; if (gezginT <= 0) { gezginT = rast(26, 60); if (!sakin()) gezginler(); }
  if (durum == 'ucus') { dalgaGun(dt); aranmaGun(dt); perkGun(dt); } savasGun(dt); olayGun(dt); dipGun(dt); bizimGun(dt); bykGun(dt); filoGun(dt); istasyonGun(dt); if (durum == 'ucus') { izGun(dt); kacakGun(dt); yerGun(dt); patronGun(dt); } kuyuGun(dt); gelirGun(dt); isGun(dt); kayaGun(dt);
}
let soruF = null; function soru(b, m, e, f) { $('soruB').textContent = b; $('soruM').textContent = m; $('soruE').textContent = e; soruF = f; ac('soru'); }
