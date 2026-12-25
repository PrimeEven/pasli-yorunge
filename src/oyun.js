// ---------- Oyun mantığı ----------
const $ = id => document.getElementById(id), rast = (a, b) => a + Math.random() * (b - a), sec = a => a[Math.random() * a.length | 0];
const fark = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), sinirla = (v, a, b) => Math.max(a, Math.min(b, v)), para = n => Math.round(n).toLocaleString(DIL);
const KAYIT = 'pasli-yorunge-1', DUSMAN_ISABET = .13; // büyüdükçe düşmanlar daha çok ıskalar
const LEGAL = ISTASYONLAR.filter(i => !i.kara && !i.vip && !i.baris && !i.sert);

let D; // kaydedilen durum
let durum = 'menu', ben = null, gemiler = [], mermiler = [], sandiklar = [], sure = 0, hedefYol = null, tasit = { x: 0, y: 0 };
let hizliYol = 0, enerji = 1, isi = 0, kilitli = false, izinsiz = 0, aureaDusman = false, sonSuc = -99, uyariT = 0, haydutT = 45, askerT = 0, dogurT = 0, kayitT = 0, taretT = 0, suBolge = '', secili = null, olumT = 0, sonHasar = 0;

const yeniDurum = () => ({ v: 1, kredi: 500, gemi: 0, govde: GEMILER[0].govde, yuk: {}, kasa: 0, depo: {}, ceza: 0, vip: 0, son: 'dunya', x: 60, y: -28, oynat: {}, avlanan: 0, zaman: 0, ipucu: 0, filo: null, aktif: 0, sayac: 1, ekip: [], silahlar: {}, muhimmat: {}, isler: [], perkler: {}, dron: [], meslek: {}, dukkan: {}, sahip: { ...SAHIP0 }, frak: null, liyakat: 0, sabika: {}, patron: {}, bolme: 0, say: {}, ugra: {}, hedef: null, temiz: 0, oyku: { n: 0, s: {} }, sonYan: '', olaylar: [], haber: [], olayT: 50, sonOlay: '', iliski: null, gen: null, dip: null, dipT: 300, gg: null, hed: {}, basv: {}, femir: 'serbest', bizim: null });
function kaydet() { if (!D || durum == 'menu') return; if (ben) { D.x = ben.x; D.y = ben.y; if (durum != 'liman' && !ben.yok) D.govde = ben.govde; } akt().govde = D.govde; try { localStorage.setItem(KAYIT, JSON.stringify(D)); } catch { } }
function yukle() { try { const d = JSON.parse(localStorage.getItem(KAYIT)); return d && d.v === 1 && GEMILER[d.gemi] ? gocet(Object.assign(yeniDurum(), d)) : null; } catch { return null; } }
const yukTop = () => Object.values(D.yuk).reduce((a, b) => a + b, 0) + D.isler.reduce((a, j) => a + (j.yer || 0), 0), gemim = () => ozellik(akt()), bosYer = () => gemim().yuk - yukTop();
const yildiz = () => { const c = D.ceza; return !c ? 0 : c < 1500 ? 1 : c < 5000 ? 2 : c < 12000 ? 3 : c < 30000 ? 4 : 5; };

// ---- Gemi oluşturma ----
function gemiEkle(taraf, tip, x, y, a, ek = {}) {
  const m = Modeller.yap(tip.m, ek.boya || tip.boya, ek.alev, ek.ozel); Sahne.sc.add(m.g);
  const g = { taraf, tip, ad: tip.ad, x, y, a, vx: 0, vy: 0, yat: 0, gaz: 0, R: m.t.R, r: Math.max(2.4, m.t.R * .62), m, govde: tip.govde, govdeM: tip.govde, kalkan: tip.kalkan, kalkanM: tip.kalkan, hiz: tip.hiz, donus: tip.donus, boy: 1, hk: 1, ok: 1, silah: ek.silah || tip.silah && npcSilah(taraf, tip), taret: tip.taret || 0, bek: rast(0, 1), atisT: 0, namluNo: 0, vurT: -99, olcek: 1, z: rast(-3, 1.5), kararT: 0, hal: 'gez', aci: 0, sapma: 0, patlat: 0, ara: rast(0, 1), benHasar: 0, kin: null, hedef: null, taretT: 0, ...ek };
  m.g.position.set(x, y, g.z); m.g.rotation.z = a; return g;
}
function gemiSil(g) { g.yok = true; Sahne.sc.remove(g.m.g); g.m.alev?.material.dispose(); }
function benKur(x, y, a = 0) {
  if (ben) gemiSil(ben); const s = gemim();
  ben = gemiEkle('ben', s, x, y, a, { z: 0, silah: s.silahO, boya: akt().boya, alev: akt().alev, ozel: akt().ozel }); ben.silahlar = silahListe(akt()); ben.hc = s.hc; filoKur(); dronKur(); ben.ben = true; ben.govde = sinirla(D.govde || s.govde, 1, s.govde); isi = 0; kilitli = false; enerji = 1; hizliYol = 0;
}
const seviyeTip = (t, ust = gemiDuzey() + (D.zaman > 240 && Math.random() < .12 ? 2 : 0)) => { const L = TIPLER[t].filter(q => q.sv <= ust); return Math.random() < .55 ? L[L.length - 1] : sec(L.slice(-3)); };

// ---- Kim kime düşman ----
const KANUNSUZ = { korsan: 1, haydut: 1 }, BIZDEN = { dost: 1, bizim: 1 }, siginakta = () => ben && siginakVar() && uzak(ben, SIGINAK) < 170;
function dusman(a, b) {
  if (a === b || b.yok || yerde('uzayli', a) || yerde('uzayli', b)) return false; if (b === ben || BIZDEN[b.taraf]) return banaDusman(a); if (a === ben || BIZDEN[a.taraf]) return banaDusman(b);
  if (a.kin === b) return true; if (a.taraf == 'uzayli' || b.taraf == 'uzayli') return false; { const p = baskinda(a), q = baskinda(b); if (p || q) return p != q && !(FRAK[a.taraf] && FRAK[b.taraf]); } if (dipM[a.taraf]?.[b.taraf] || a.akin && SIVIL[b.taraf] || b.akin && SIVIL[a.taraf]) return true; if (a.kusat && D.sahip[a.kusat.id] == b.taraf || b.kusat && D.sahip[b.kusat.id] == a.taraf) return true;
  if (KANUNSUZ[a.taraf]) return !KANUNSUZ[b.taraf] && b.taraf != 'mafya' && !yerde('korsan', a);
  if (FRAK[a.taraf] || a.taraf == 'parali') return !!KANUNSUZ[b.taraf]; return false;
}

// ---- Ateş ----
function atesEt(g, aci, silah = g.silah, taretMi) {
  if (silah.sayi) return cokluAtes(g, aci, silah, taretMi);
  const N = g.m.t.namlu, n = taretMi ? [rast(-.4, .4) * g.R, rast(-.4, .4) * g.R * .5] : N[g.namluNo++ % N.length], c = Math.cos(g.a), s = Math.sin(g.a);
  const x = g.x + n[0] * c - n[1] * s, y = g.y + n[0] * s + n[1] * c, a = aci + (Math.random() + Math.random() - 1) * silah.sac * (g.ben ? 1 : 1.4);
  mermiler.push({ x, y, a, vx: Math.cos(a) * silah.mermi + g.vx * .6, vy: Math.sin(a) * silah.mermi + g.vy * .6, o: silah.omur || 210 / silah.mermi, w: silah, kim: g, hedef: silah.guv ? g.hedef : null, h: silah.hasar * (g.ben ? perkVar('oc') ? 2 : 1 : .52 * g.hk) });
  const [r, gg, b] = silah.renk; Sahne.ates.at(x, y, 1, g.vx, g.vy, 0, .07, -silah.en * 5 - 1.6, -1.2, r * .8, gg * .8, b * .8);
  if (silah.duman) { Sahne.duman.at(x, y, .5, g.vx * .5 + Math.cos(a) * 9, g.vy * .5 + Math.sin(a) * 9, 2, .7, .8, 3, .3, .27, .24, .28, 1.5); const k = g.a - Math.PI / 2; Sahne.ates.at(g.x, g.y, 2, g.vx + Math.cos(k) * rast(9, 16), g.vy + Math.sin(k) * rast(9, 16), 6, .5, .55, .3, 1.6, .9, .25); }
  Ses.cal(silah.ses, g.ben ? 1 : sinirla(1 - uzak(g, ben) / 190, 0, 1) * .5); if (g.ben && !taretMi) Sahne.sars((silah.hasar * .0011 + .02) * (silah.az || 1));
}
function onleme(g, h, w) { const d = uzak(g, h), t = d / w.mermi; return Math.atan2(h.y + (h.vy - g.vy * .6) * t - g.y, h.x + (h.vx - g.vx * .6) * t - g.x); }

function hasarVer(h, n, kim, x, y) {
  if (kim && yerde('uzayli', h) || kim === ben && h.taraf == 'bizim') return; // pasifistlerin bölgesinde silahlar iş görmez
  if (h.istasyon) return istVur(h, n, kim, x, y); h.vurT = sure; if (h === ben) { if (perkVar('duvar')) { Sahne.kalkanVur(h, x, y); return; } if (perkVar('zirh')) n *= .25; for (const j of D.isler) if (j.kisi) j.korku = Math.min(.5, (j.korku || 0) + n / (h.govdeM + h.kalkanM) * .4); sonHasar = sure; if (hizliYol) hizliDur(); }
  if (h.kalkan > 0) { h.kalkan -= n; Sahne.kalkanVur(h, x, y); Ses.cal('kalkan', h === ben ? 1 : .35); if (h.kalkan < 0) { h.govde += h.kalkan; h.kalkan = 0; } }
  else { h.govde -= n; Ses.cal('vur', h === ben ? 1 : .4); if (h === ben) Sahne.sars(.1 + n * .008); }
  h.topHasar = (h.topHasar || 0) + n; if (kim === ben || kim?.taraf == 'dost') h.bizHasar = (h.bizHasar || 0) + n;
  if (h.olmez && h.govde < 1) h.govde = 1; if (kim === ben && h !== ben) vurus(h);
  if (kim === ben && h !== ben && !kazara(h, n)) suc(h, n);
  else if (h !== ben && kim && !kim.yok && !h.kin && dusman(kim, h)) h.kin = kim;
  if (h.govde <= 0) yokEt(h, kim);
}
// Çatışmada araya giren gemiye tek tük isabet suç sayılmaz
function kazara(h, n) {
  if (h.govde <= 0 || h.kin === ben || dusman(h, ben)) return false; h.kaza = (h.kaza || 0) + n; if (h.kaza > Math.max(24, (h.govdeM + h.kalkanM) * .3) || !gemiler.some(g => !g.yok && dusman(g, ben) && uzak(g, ben) < 260)) return false;
  if (sure - kazaT > 8) { kazaT = sure; bildir(metin('oyun.dikkat_et_araya_girdi', { ad: h.ad }), 'uyari'); } return true;
}
let kazaT = -99;
function suc(h, n) {
  h.benHasar += n; if (mafyaVur(h, n)) return; if (KANUNSUZ[h.taraf] && yerde('korsan', h)) return korsanKizdir(h); if (serbest(h)) return;
  const esik = (h.govdeM + h.kalkanM) * .16;
  if (h.benHasar < esik && !h.sucSay && !D.ceza) { if (sure - uyariT > 5) { uyariT = sure; bildir(metin('oyun.dost_gemiye_ates_ediyorsun'), 'uyari'); } return; }
  if (h.taraf == 'parali' || h.taraf == 'vip') aureaDusman = true;
  if (!h.sucSay) { h.sucSay = 1; cezaEkle(FRAK[h.taraf] || h.taraf == 'parali' ? 600 : 300, sucTaraf(h)); }
  h.kin = ben; h.hal = h.silah ? 'saldir' : 'kac';
}
function cezaEkle(n, t = 'asker') { ilisArt(t, -Math.min(8, n / 250)); const once = D.ceza; D.ceza += Math.round(n); D.sabika[t] = (D.sabika[t] || 0) + Math.round(n); gorT = sucT = sure; if (!once) { aranmaNo = 0; aranmaT = 40; } if (!once) { bildir(metin('oyun.araniyorsun_askerler_yolda'), 'kotu'); Ses.cal('alarm'); askerT = 3; } }
function yokEt(h, kim) {
  if (h.yok) return; Sahne.patla(h.x, h.y, sinirla(h.R, 3, 22), h.taraf == 'parali' ? [1.8, 1.1, 3.2] : undefined); Ses.cal('patla', h === ben ? 1 : sinirla(1.1 - uzak(h, ben) / 260, 0, 1)); if (uzak(h, ben) < 160) Sahne.sars(.25 + h.R * .04);
  if (h === ben) { ol(); return; } gemiSil(h); if (h.patron !== undefined) patronDustu(h); if (h === hedefG) hedefG = null; if (h.taraf == 'dost') { dostDustu(h); return; } if (h.kusat && savas && h.taraf == savas.sal) savasKayip(kim);
  const son = kim === ben || kim?.taraf == 'dost', hak = son || h.bizHasar > 0 && h.bizHasar >= h.topHasar * .98; // ödül son vuruşu yapana ya da tek başına düşürene gider
  if (h.baskin && hak) baskinBen++; if (hak) { unluDustu(h); dipDustu(h); } if (h.gen) genDustu(h, hak); if (h.byk) bykDustu(h, hak);
  if (!hak && h.tip.odul && h.benHasar > h.govdeM * .2) ucan(h.x, h.y, metin('oyun.odul_baskasina_gitti'), '#b9b5a6');
  if (hak || h.benHasar > h.govdeM * .4) { const odul = hak ? Math.round((h.tip.odul || 0) * h.ok) : 0;
    if (odul) { const ek = seriOdul(odul); D.kredi += odul + ek; D.avlanan++; const gor = ucan(h.x, h.y, `+${para(odul + ek)}${ek ? metin('oyun.seri', { sayi: seri }) : ''}`, '#ffd75e'); if (!gor || h.unvan) bildir(metin('oyun.dusuruldu_kredi_odul', { unvan: h.unvan || h.ad, tutar: para(odul), ek: ek ? metin('oyun.seri_icin', { sayi: seri, tutar: para(ek) }) : '' }), 'iyi'); }
    else if (hak && (h.baskin || rakip(h.taraf) || kinli(h.taraf))) { const p = Math.round((h.govdeM + h.kalkanM) * 1.6); D.kredi += p; if (rakip(h.taraf)) liyakat(h.unvan ? 25 : 3); if (!ucan(h.x, h.y, `+${para(p)}`, '#ffd75e')) bildir(metin('oyun.dusuruldu_kredi_savas_primi', { ad: TARAF[h.taraf].ad, tutar: para(p) }), 'iyi'); }
    else if (!serbest(h)) cezaEkle({ sivil: 1200, tuccar: 2000, yolcu: 3500, asker: 1800, parali: 2500, vip: 5000 }[h.taraf] || 1800, sucTaraf(h)); if (h.taraf == D.frak && !h.baskin) frakAyril(metin('oyun.kendi_askerini_vurdugun_icin'));
  }
  if (kim === ben && h.silah) mermiTopla(.05);
  const n = Math.min(6, 1 + (h.R / 4 | 0) + (h.taraf == 'tuccar' ? 2 : 0)), zengin = { tuccar: ['gida', 'yakit', 'ilac', 'elek', 'cevher'], vip: ['luks', 'eser'], korsan: ['silah', 'hurda', 'yakit', 'luks'], haydut: ['hurda', 'hurda', 'yakit', 'silah'], parali: ['silah', 'elek'], asker: ['silah', 'yakit'], gorzan: ['silah', 'altin', 'cevher'] }[h.taraf] || ['hurda', 'su', 'gida'];
  for (let i = 0; i < n; i++) if (Math.random() < .75) sandik(h.x, h.y, sec(zengin), 1 + (Math.random() * (1 + h.R / 6) | 0), 16);
}

// ---- Sandıklar ve hurda ----
const MALRENK = { hurda: '#9a5a34', su: '#4d93b5', gida: '#7fa04a', yakit: '#d0902c', ilac: '#dcdcdc', elek: '#3fae95', silah: '#9a3a30', luks: '#c9a24a', eser: '#c06ab0', cevher: '#9a7a5c', altin: '#e8b83a', kristal: '#6fd8ff' };
const malParca = mal => ({ su: 'varil', yakit: 'varil', hurda: 'modul', cevher: 'kaya1', altin: 'altin', kristal: 'kristal' }[mal] || 'sandik'), malBoya = mal => ['sandik', 'varil'].includes(malParca(mal)) ? MALRENK[mal] : '';
const malImg = mal => `<img class="mr" src="${Sahne.malResim(malParca(mal), malBoya(mal))}" alt="">`;
function sandik(x, y, mal, n, v = 0, omur = 70) {
  const ad = malParca(mal), h = Modeller.parca(ad), b = malBoya(mal), m = new THREE.Mesh(h.geo, b ? Modeller.parcaBoya(ad, b) : h.mat); if (!h.geo.boundingSphere) h.geo.computeBoundingSphere(); const a = rast(0, TAU); m.position.set(x, y, 0); m.castShadow = true; Sahne.sc.add(m);
  const renk = new THREE.Color(MALRENK[mal]); sandiklar.push({ x, y, vx: Math.cos(a) * rast(0, v), vy: Math.sin(a) * rast(0, v), mal, n, m, o: omur, d: rast(-.8, .8), b: 2.5 / h.geo.boundingSphere.radius, p: rast(0, 1), r: [renk.r, renk.g, renk.b] });
}
function sandikGun(dt) {
  for (const s of sandiklar) {
    s.o -= dt; s.vx *= 1 - dt * .8; s.vy *= 1 - dt * .8; const d = uzak(s, ben), yer = bosYer();
    if (d < 34 && yer > 0 && durum == 'ucus') { const k = 160 * dt / Math.max(4, d); s.vx += (ben.x - s.x) * k; s.vy += (ben.y - s.y) * k; if (d < 26) { s.x += (ben.x - s.x) * dt * 3; s.y += (ben.y - s.y) * dt * 3; } }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (d < ben.R * .7 + 3 && durum == 'ucus') { if (yer > 0) { const n = Math.min(yer, s.n); D.yuk[s.mal] = (D.yuk[s.mal] || 0) + n; ucan(s.x, s.y, `+${n} ${MALLAR[s.mal].ad.toLocaleLowerCase(DIL)}`, '#e9e4d6'); Ses.cal('al'); s.o = 0; D.say.sandik = (D.say.sandik || 0) + 1; } else if (sure - uyariT > 6) { uyariT = sure; bildir(metin('oyun.ambar_dolu'), 'uyari'); } }
    if (s.o <= 0 || d > 1300) { s.yok = 1; Sahne.sc.remove(s.m); continue; }
    s.m.position.set(s.x, s.y, 0); s.m.rotation.set(sure * s.d, sure * .4 + s.d * 4, s.d); s.m.scale.setScalar(s.b * sinirla(s.o / 4, .05, 1)); if ((s.p -= dt) < 0) { s.p = 1.1; Sahne.ates.at(s.x, s.y, -1.2, s.vx, s.vy, 0, 1.6, -4, -7.5, s.r[0] * .5 + .06, s.r[1] * .5 + .06, s.r[2] * .5 + .06, .8); }
  }
  sandiklar = sandiklar.filter(s => !s.yok);
}

// ---- Dünyayı gemiyle doldur ----
const yakinIst = (p = ben) => ISTASYONLAR.reduce((a, b) => uzak(a, p) < uzak(b, p) ? a : b), bolge = (p = ben) => BOLGELER.find(b => uzak(b, p) < b.r), aureada = (p = ben) => uzak(p, GEZEGENLER[6]) < AUREA_R;
function kenar(d0 = 260, d1 = 420) { const a = rast(0, TAU), d = rast(d0, d1); return [ben.x + Math.cos(a) * d, ben.y + Math.sin(a) * d]; }
function istasyondanCik(i, taraf, tip) { const a = rast(0, TAU), g = gemiEkle(taraf, tip, i.x + Math.cos(a) * 14, i.y + Math.sin(a) * 14, a, { olcek: .05, cikis: 2.2 }); const o = ISTASYONLAR.filter(q => q !== i && (!q.vip || taraf == 'vip') && !q.kara && !q.baris && !q.sert); g.dest = FRAK[taraf] || taraf == 'parali' || taraf == 'bizim' ? null : sec(o); g.ev = i; gemiler.push(g); return g; }
function dogur() {
  const say = t => gemiler.filter(g => g.taraf == t && uzak(g, ben) < 900).length, i = yakinIst(), d = uzak(i, ben), b = bolge(), au = aureada();
  const trafik = say('sivil') + say('tuccar') + say('yolcu') + say('vip'), hedefT = au ? 9 : i.kara && d < 600 ? 3 : i.baris ? 5 : i.sert && d < 900 ? 1 : d < 700 ? 13 : 4;
  if (trafik < hedefT) {
    const t = au ? sec(['vip', 'vip', 'tuccar', 'yolcu']) : sec(['sivil', 'sivil', 'tuccar', 'tuccar', 'yolcu']), tip = t == 'yolcu' && Math.random() < .3 && !gemiler.some(g => g.tip === KRUVAZIYER) ? KRUVAZIYER : sec(TIPLER[t]);
    if (d < 700 && Math.random() < .55) istasyondanCik(i, t, tip);
    else { const [x, y] = kenar(230, 520), h = d < 900 && Math.random() < .7 ? i : sec(LEGAL); gemiler.push(gemiEkle(t, tip, x, y, Math.atan2(h.y - y, h.x - x), { dest: h })); }
  }
  const sh = D.sahip[i.id]; if (FRAK[sh] && d < 800 && say(sh) < (savas?.hedef === i ? 2 : i.id == 'karakol' || i.sert ? 7 : 4)) istasyondanCik(i, sh, seviyeTip(sh)); if (sh == 'ben' && D.bizim) { if (d < 800 && say('bizim') < devriye()) istasyondanCik(i, 'bizim', TIPLER.bizim[D.bizim.ordu - 1]); } else if (sh == 'ben' && d < 800 && say('parali') < 3) istasyondanCik(i, 'parali', TIPLER.parali[Math.min(2, gemiDuzey() / 3 | 0)]);
  if (au && say('parali') < 9) { const k = say('parali') < 3 && Math.random() < .3 ? TIPLER.parali[3] : sec(TIPLER.parali.slice(1)), [x, y] = kenar(230, 520); gemiler.push(gemiEkle('parali', k, x, y, rast(0, TAU), { ev: GEZEGENLER[6] })); }
  yerliDogur(say);
  if (b && say('korsan') < 5 + b.sev * 2 && !dalga) { const [x, y] = kenar(300, 520), L = TIPLER.korsan.filter(q => q.sv <= Math.max(b.sev * 1.6, gemiDuzey())); if (uzak({ x, y }, b) < b.r + 100) for (let n = 0; n < 1 + (Math.random() * 2 | 0); n++) gemiler.push(belali('korsan', Math.random() < .5 ? sec(L) : L[L.length - 1 - (Math.random() * Math.min(2, L.length) | 0)], x + n * 16, y + rast(-14, 14), rast(0, TAU), { ev: b })); }
  if (b && !dalga) bolgeBuyuk(b);
  if (haydutT <= 0 && !dalga) { haydutT = rast(14, 34); if (!sakin() && say('haydut') < 4) { const [x, y] = kenar(270, 440), n = 1 + (Math.random() * Math.min(3, 1.4 + gemiDuzey() * .4) | 0); for (let k = 0; k < n; k++) gemiler.push(belali('haydut', seviyeTip('haydut'), x + k * 14, y + rast(-12, 12), rast(0, TAU))); } }
  if (D.ceza > 0 && askerT <= 0 && !siginakta() && !yerde('uzayli') && sure - gorT < 2) {
    askerT = 19 - yildiz() * 2; const av = gemiler.filter(g => g.avci && uzak(g, ben) < 700).length, at = avciTaraf();
    if (av < yildiz() * 2) { const [x, y] = arkadan(330, 400); for (let k = 0; k < Math.min(1 + yildiz() / 2 | 0, 3); k++) gemiler.push(avciYap(gemiEkle(au ? 'parali' : at, au ? sec(TIPLER.parali.slice(1, 3)) : seviyeTip(at, gemiDuzey() + (yildiz() > 3 ? 1 : 0)), x + k * 18, y, Math.atan2(ben.y - y, ben.x - x), { avci: 1 }))); }
  }
  if (uzak(ben, GEZEGENLER[0]) < 700 && sandiklar.filter(s => s.cop).length < 16) { const a = rast(0, TAU), r = rast(70, 330); sandik(Math.cos(a) * r, Math.sin(a) * r, Math.random() < .93 ? 'hurda' : 'eser', 1 + (Math.random() * 2 | 0), 2, 400); sandiklar.at(-1).cop = 1; }
}

// ---- Yapay zekâ ----
function yz(g, dt) {
  if (g.oyYol) return sur(g, Math.atan2(g.oyYol.y - g.y, g.oyYol.x - g.x), 1, dt);
  g.kararT -= dt; const w = g.silah;
  if (g.cikis > 0) { g.cikis -= dt; g.olcek = Math.min(1, g.olcek + dt * .7); return sur(g, g.a, .7, dt); }
  if (g.varis) { g.olcek -= dt * .8; if (g.olcek < .05) gemiSil(g); return sur(g, Math.atan2(g.dest.y - g.y, g.dest.x - g.x), .35, dt); }
  if (g.kararT <= 0) {
    g.kararT = rast(.35, .7); if (g.kin && (g.kin.yok || uzak(g, g.kin) > 420 || (g.kin === ben && (siginakta() || durum != 'ucus')))) g.kin = null;
    if (g.dost && hizliYol) g.hedef = null, g.hal = 'gez'; else if (w) { let en = null, ed = 1e9; const men = g.avci || g.baskin ? 520 : D.sabika[g.taraf] > 0 ? 420 : FRAK[g.taraf] || g.taraf == 'parali' ? 320 : 230; const oyk = OY.L?.includes(g); /* hikâye düşmanı yoldan geçenlerin peşine takılmaz */ for (const h of [ben, ...gemiler]) if (h.olcek > .6 && !(oyk && h !== ben && !BIZDEN[h.taraf]) && !(h === ben && perkVar('hayalet')) && dusman(g, h)) { let d = uzak(g, h); if (h === ben && KANUNSUZ[g.taraf]) d *= .8; if (h === g.kin) d *= .5; if (d < men && d < ed) { ed = d; en = h; } }
      if ((g.taraf == 'tuccar' || g.taraf == 'vip' || g.taraf == 'sivil') && !g.kin) en = null; if (g.dost) en = filoDusman(g, en); if (!en) en = kusatHedef(g); g.hedef = en; if (en && g.hal == 'gez') g.hal = 'saldir'; if (!en) g.hal = 'gez'; }
    else g.hal = g.kin || sure - g.vurT < 6 ? 'kac' : 'gez';
  }
  if (g.hal == 'kac') { const k = g.kin; return sur(g, k ? Math.atan2(g.y - k.y, g.x - k.x) + Math.sin(sure * 2 + g.bek * 9) * .5 : g.a, 1.35, dt); }
  const h = g.hedef;
  if (h && !h.yok) {
    const d = uzak(g, h), ha = Math.atan2(h.y - g.y, h.x - g.x), agir = g.R > 9;
    if (w && dovusTarz(g, h, d, ha, dt)) return;
    if (g.kacT > 0) { g.kacT -= dt; sur(g, g.aci + Math.sin(sure * 3.1 + g.bek * 20) * .55, 1.25, dt); }
    else {
      const nis = onleme(g, h, w) + g.sapma; sur(g, nis, d > 90 ? 1.1 : d > 45 ? .8 : .5, dt);
      if (d < (agir ? Math.max(26, g.r + 14) : 20) + h.r) { g.kacT = rast(.9, 1.7); g.aci = ha + (Math.random() < .5 ? 1 : -1) * rast(1.1, 1.9); } // fazla yaklaştı, yana kır
      else if (!agir && sure - g.vurT < .3 && Math.abs(fark(h.a, ha + Math.PI)) < .35 && Math.random() < dt * 2.2) { g.kacT = rast(.7, 1.4); g.aci = g.a + (Math.random() < .5 ? 1 : -1) * rast(.8, 1.6); } // kuyruğunda biri var
      g.ara -= dt; if (g.ara <= 0) { if (g.patlat > 0) { g.patlat = 0; g.ara = rast(.6, 1.4); } else { g.patlat = 1; g.ara = rast(.5, 1.1); g.sapma = (Math.random() + Math.random() - 1) * DUSMAN_ISABET * 1.7; } }
      g.atisT -= dt; if (g.patlat && g.atisT <= 0 && !(g.empT > sure) && d < (w.menzil || 165) + (h.istasyon ? 20 : 0) && Math.abs(fark(g.a, nis)) < .3) { g.atisT = 1.35 / w.hiz; atesEt(g, g.a + (Math.random() + Math.random() - 1) * DUSMAN_ISABET); }
    }
    if (g.taret) { g.taretT -= dt; if (g.taretT <= 0 && d < 180 && !(g.empT > sure)) { g.taretT = .5 / g.taret; { const tw = LAZER_TARET[g.taraf] || SILAH.taret; atesEt(g, onleme(g, h, tw) + rast(-1, 1) * DUSMAN_ISABET, tw, 1); } } } return;
  }
  // gezinme
  if (g.dost) return g.uz ? filoGez(g, dt) : dizil(g, dt);
  if (g.dest) { const d = uzak(g, g.dest); if (d < 34) g.varis = 1; return sur(g, Math.atan2(g.dest.y - g.y, g.dest.x - g.x) + Math.sin(sure * .3 + g.bek * 9) * .1, 1, dt); }
  if (g.avci && D.ceza <= 0) g.avci = 0; if (g.gen && !g.avci && !g.baskin) return genGez(g, dt); if (g.byk && !g.avci) return bykGez(g, dt); if (g.lider) { if (!g.lider.yok) return takipEt(g, dt); g.lider = null; }
  if (!g.nokta || uzak(g, g.nokta) < 30 || Math.random() < dt * .05) { const e = g.ev && uzak(g, g.ev) < 1000 ? g.ev : g, r = g.ev?.r ? Math.min(g.ev.r * .9, 520) : 190, a = rast(0, TAU), m = g.yerli ? e : g.taraf == 'korsan' && g.patron === undefined || g.taraf == 'parali' ? g : e; g.nokta = { x: m.x + Math.cos(a) * r * Math.random(), y: m.y + Math.sin(a) * r * Math.random() }; }
  sur(g, Math.atan2(g.nokta.y - g.y, g.nokta.x - g.x), .6, dt);
}
function sur(g, aci, gaz, dt) {
  const f = fark(g.a, aci), d = sinirla(f * 4, -g.donus, g.donus); g.a += d * dt; g.yat += (sinirla(-d / g.donus, -1, 1) * .75 - g.yat) * Math.min(1, dt * 5);
  if (Math.abs(f) > 1.4) gaz *= .6; const k = Math.min(1, dt * 1.7), v = g.hiz * gaz; g.vx += (Math.cos(g.a) * v - g.vx) * k; g.vy += (Math.sin(g.a) * v - g.vy) * k; g.gaz += (gaz - g.gaz) * Math.min(1, dt * 4);
}

// ---- Girdi ----
const tus = {}, fare = { x: innerWidth / 2 + 100, y: innerHeight / 2, sol: 0 }, dok = { var: matchMedia('(pointer:coarse)').matches, dx: 0, dy: 0, id: null, ates: 0, hizlan: 0 };
addEventListener('keydown', e => {
  if (e.target.matches?.('input:not([type=range])')) { if (e.code == 'Escape') e.target.blur(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; const ilk = !tus[e.code]; tus[e.code] = 1; if (/Space|Arrow|Tab/.test(e.code) && durum == 'ucus') e.preventDefault(); if (!ilk) return;
  if (e.code == 'Escape') { if (durum == 'ucus') ac('duraklat'); else if (durum == 'duraklat' || durum == 'harita' || durum == 'diplomasi' || durum == 'filoE' || durum == 'teslim' || durum == 'soru' || durum == 'cezaE') ucusaDon(); else if (durum == 'liman') ayril(); return; }
  if (e.code == 'KeyM') { if (durum == 'ucus') ac('harita'); else if (durum == 'harita') ucusaDon(); }
  if (e.code == 'KeyP') { if (durum == 'ucus') ac('diplomasi'); else if (durum == 'diplomasi') ucusaDon(); }
  if (e.code == 'KeyL') { if (durum == 'ucus') ac('filoE'); else if (durum == 'filoE') ucusaDon(); }
  if (durum != 'ucus') return; ({ KeyF: perkAc, KeyX: kilitBas, Tab: kilitBas, KeyG: kusatSor, KeyE: yanas, KeyQ: hizliDegis, KeyC: cezaOde, KeyT: () => borc() > 0 && ac('teslim') })[e.code]?.(e); if (e.key == '+' || e.key == '-') zoomla(e.key == '+' ? 1 / 1.2 : 1.2);
});
addEventListener('keyup', e => { tus[e.code] = 0; if (e.code == 'KeyX' || e.code == 'Tab') kilitBirak(e); }); addEventListener('blur', () => { for (const k in tus) tus[k] = 0; fare.sol = fare.sag = 0; dokSifirla(); if (durum == 'ucus' && !dok.var && location.hash != '#test') ac('duraklat'); });
const tuval = $('sahne');
addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { fare.x = e.clientX; fare.y = e.clientY; } });
tuval.addEventListener('pointerdown', e => { Ses.basla(); if (e.pointerType == 'mouse') {} else { document.body.classList.add('dokun'); dok.var = true; kisBas(e); dok.t = { id: e.pointerId, x: e.clientX, y: e.clientY, z: performance.now() }; if (dok.id === null && e.clientX < innerWidth * .6) { dok.id = e.pointerId; dok.bx = e.clientX; dok.by = e.clientY; tuval.setPointerCapture(e.pointerId); cubuk(); } } });
tuval.addEventListener('pointermove', e => { if (kisOyna(e)) return; if (e.pointerId === dok.id) { const x = e.clientX - dok.bx, y = e.clientY - dok.by, l = Math.hypot(x, y) || 1, k = Math.min(l, 56) / 56; dok.dx = x / l * k; dok.dy = y / l * k; cubuk(); } });
tuval.addEventListener('mousedown', e => { if (e.button == 0) fare.sol = 1; if (e.button == 2) fare.sag = 1; if (e.button == 1) { e.preventDefault(); if (durum == 'ucus') kilitBas(e); } }); addEventListener('mouseup', e => { if (e.button == 0) fare.sol = 0; if (e.button == 2) fare.sag = 0; if (e.button == 1) kilitBirak(e); });
const birak = e => { kis.delete(e.pointerId); const t = dok.t; if (t && t.id === e.pointerId) { dok.t = null; if (e.type == 'pointerup' && durum == 'ucus' && performance.now() - t.z < 260 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 14) { const g = ekranGemi(t.x, t.y, 42); if (g) kilitAyar(hedefG === g ? null : g); } } if (e.pointerId === dok.id) { dok.id = null; dok.dx = dok.dy = 0; cubuk(); } }; addEventListener('pointerup', birak); addEventListener('pointercancel', birak); addEventListener('contextmenu', e => e.preventDefault());
// Uçuş kamerası: fare tekerleği, + ve - tuşları, ekrandaki düğmeler ya da iki parmak. 1'den büyük değer uzaklaştırır
let tekerlek = 1, zoomT = 0; const kis = new Map(); let kisAra = 0, kisAcik = false;
function zoomla(k) { if (durum != 'ucus') return; tekerlek = ayar.zoom = sinirla(tekerlek * k, .6, 2); clearTimeout(zoomT); zoomT = setTimeout(() => ayarUygula(), 500); }
addEventListener('wheel', e => { if (durum != 'ucus') return; e.preventDefault(); zoomla(Math.exp(sinirla(e.deltaY * (e.deltaMode ? 33 : 1) * (e.ctrlKey ? 6 : 1), -120, 120) * .001)); }, { passive: false });
const kisUzak = () => { const [a, b] = [...kis.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
function kisBas(e) { kis.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (kis.size == 2) { kisAra = kisUzak(); kisAcik = false; for (const p of kis.values()) { p.bx = p.x; p.by = p.y; } } }
function kisOyna(e) { // iki parmak da kaymadan başlamaz, yoksa çubuğu tutarken gemiye dokunmak kamerayı oynatır
  const p = kis.get(e.pointerId); if (!p) return false; p.x = e.clientX; p.y = e.clientY; if (kis.size != 2) return false; const d = kisUzak();
  if (!kisAcik) { if (Math.abs(d - kisAra) < 24 || [...kis.values()].some(q => Math.hypot(q.x - q.bx, q.y - q.by) < 9)) return false; kisAcik = true; kisAra = d; dok.id = dok.t = null; dok.dx = dok.dy = 0; cubuk(); }
  zoomla(kisAra / d); kisAra = d; return true;
}
function cubuk() { const c = $('cubuk'); c.hidden = dok.id === null; $('cubukY').hidden = !c.hidden; c.style.left = dok.bx + 'px'; c.style.top = dok.by + 'px'; c.firstElementChild.style.transform = `translate(${dok.dx * 46}px,${dok.dy * 46}px)`; }
function dokSifirla() { kis.clear(); kilitT = 0; dok.id = null; dok.t = null; dok.dx = dok.dy = dok.ates = dok.hizlan = dok.ozel = 0; cubuk(); }
for (const [id, k] of [['dAtes', 'ates'], ['dHizlan', 'hizlan'], ['dOzel', 'ozel']]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); dok[k] = 1; Ses.basla(); }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => dok[k] = 0); }

function hizliDegis() {
  if (hizliYol) return hizliDur(); if (gemiler.some(g => uzak(g, ben) < 210 && dusman(g, ben))) { bildir(metin('oyun.yakinda_dusman_varken_hizli'), 'uyari'); Ses.cal('olmaz'); return; }
  hizliH = hedefG && uzak(hedefG, ben) > 200 ? hedefG : null; hizliYol = .01; Ses.cal('yol');
}
function hizliDur() { hizliYol = 0; const v = Math.hypot(ben.vx, ben.vy), m = ben.hiz * 1.3; if (v > m) { ben.vx *= m / v; ben.vy *= m / v; } }

// ---- Oyuncu ----
function nisan(aci, w) { // telefonda parmakla ince nişan zor, geminin burnuna yakın düşmana doğru küçük bir düzeltme yapılır. Kilitli gemi de oradaysa düzeltme ona gider, kilit bunun dışında nişan almaz.
  if (!document.body.classList.contains('dokun')) return isinA(aci); let ed = 190, h = null; for (const g of gemiler) if (dusman(g, ben)) { const q = uzak(g, ben); if (q < ed && Math.abs(fark(ben.a, Math.atan2(g.y - ben.y, g.x - ben.x))) < .6) { ed = q; h = g; } }
  if (hedefG && !hedefG.yok && (!h || dusman(hedefG, ben)) && uzak(hedefG, ben) < 190 && Math.abs(fark(ben.a, Math.atan2(hedefG.y - ben.y, hedefG.x - ben.x))) < .6) h = hedefG;
  return h ? w.isin || w.ark ? Math.atan2(h.y - ben.y, h.x - ben.x) : onleme(ben, h, w) : ben.a;
}
function benGun(dt) {
  const s = gemim(); let aci = ben.a, gaz = 0, yan = 0, ates = 0, hiz = 0, oz = 0;
  if (dok.var && (dok.id !== null || dok.ates || document.body.classList.contains('dokun'))) { const l = Math.hypot(dok.dx, dok.dy); if (l > .12) { aci = Math.atan2(-dok.dy, dok.dx); gaz = l; } ates = dok.ates; oz = dok.ozel; hiz = dok.hizlan; if (hiz && !gaz) gaz = 1; }
  else { const p = Sahne.dunyaya(fare.x, fare.y); fare.d = p; if (Math.hypot(p.x - ben.x, p.y - ben.y) > 3) aci = Math.atan2(p.y - ben.y, p.x - ben.x); gaz = (tus.KeyW || tus.ArrowUp ? 1 : 0) - (tus.KeyS || tus.ArrowDown ? .6 : 0); yan = (tus.KeyA || tus.ArrowLeft ? 1 : 0) - (tus.KeyD || tus.ArrowRight ? 1 : 0); ates = fare.sol || tus.Space; oz = fare.sag || tus.KeyR; hiz = tus.ShiftLeft || tus.ShiftRight; }
  if (hedefG && (hedefG.yok || hedefG.varis || uzak(hedefG, ben) > 1150)) hedefG = null; const hg = hedefG, turbo = hiz && hg && !hizliYol; let yaninda = 0; const kd = !hizliYol && !turbo && kilitDon();
  if (turbo) { const d = uzak(hg, ben), y = 44 + hg.r + ben.r; aci = Math.atan2(hg.y + hg.vy * .3 - ben.y, hg.x + hg.vx * .3 - ben.x); if (d > y) gaz = sinirla((d - y) / 45, .35, 1); else { gaz = 0; yaninda = 1; } }
  if (kd) { // kilit tuşu basılıyken burun hedefe döner, çubuk gemiyi yana ve geriye kaydırır
    if (dok.dx || dok.dy) { const l = gaz, q = fark(ben.a, aci); gaz = Math.cos(q) * l * (Math.cos(q) < 0 ? .6 : 1); yan = Math.sin(q) * l; }
    const w = ben.silah; aci = w.isin || w.ark ? Math.atan2(kd.y - ben.y, kd.x - ben.x) : onleme(ben, kd, w);
  }
  if (hizliYol) {
    if (hizliH?.yok) hizliH = null; const hy = hizliH || hedefYol; hizliYol = Math.min(1, hizliYol + dt * .8); if (hy) { aci = Math.atan2(hy.y - ben.y, hy.x - ben.x); if (uzak(ben, hy) < 85 + hizliYol * 40 + (hy.r && !hy.m ? hy.r * .6 : 0)) { hizliDur(); if (hy === hizliH) hizliH = null; else if (hy.nokta) hedefYol = null; } } if (gaz < 0 || ates) hizliDur();
    if (hizliYol && gemiler.some(g => dusman(g, ben) && uzak(g, ben) < 170 && g.silah && g.olcek > .6)) { hizliDur(); bildir(metin('oyun.onunu_kestiler_hizli_seyir'), 'uyari'); Ses.cal('alarm'); }
  }
  if ((ates || oz) && yerde('uzayli')) { ates = oz = 0; if (sure - uyariT > 9) { uyariT = sure; bildir(metin('oyun.pasifist_bolgesinde_silahlar_calismiyor'), 'uyari'); } }
  const f = fark(ben.a, aci), d = sinirla(f * 6, -ben.donus, ben.donus); ben.a += d * dt; ben.yat += (sinirla(-d / ben.donus - yan * .5, -1, 1) * .7 - ben.yat) * Math.min(1, dt * 6);
  let carp = perkVar('gaz') ? 2 : 1; if (hiz && enerji > 0 && gaz > 0 && !hizliYol) { carp *= turbo ? 2 : 1.5; enerji = Math.max(0, enerji - dt * (turbo ? .13 : .3)); } else enerji = Math.min(1, enerji + dt * .16);
  const v = hizliYol ? ben.hiz * (1.4 + hizliYol * hizliYol * 4.4) : ben.hiz * gaz * carp, c = Math.cos(ben.a), n = Math.sin(ben.a), y = yan * ben.hiz * .6, k = Math.min(1, dt * (hizliYol ? 2.6 : gaz || yan ? 1.9 : .7));
  ben.vx += (c * v - n * y - ben.vx) * k; ben.vy += (n * v + c * y - ben.vy) * k; if (yaninda) { const q = Math.min(1, dt * 3.5); ben.vx += (hg.vx - ben.vx) * q; ben.vy += (hg.vy - ben.vy) * q; } ben.gaz += ((hizliYol ? 2.2 : Math.max(0, gaz) * carp + Math.abs(yan) * .3) - ben.gaz) * Math.min(1, dt * 6); Ses.motor(Math.min(1.6, ben.gaz));
  const l = Math.hypot(ben.x, ben.y); if (l > DUNYA_SINIR) { ben.vx -= ben.x / l * 300 * dt; ben.vy -= ben.y / l * 300 * dt; if (hizliYol) hizliDur(); if (sure - uyariT > 6) { uyariT = sure; bildir(metin('oyun.bundan_otesi_bosluk_geri'), 'uyari'); } }
  // silah
  isi = Math.max(0, isi - dt * .34); if (kilitli && isi < .3) kilitli = false; silahGun(dt, ates, aci);
  ozelGun(dt, oz, s);
  if (s.taret) { taretT -= dt; if (taretT <= 0) { let h = null, ed = 185; if (hg && ates && uzak(hg, ben) < ed) h = hg; else for (const g of gemiler) if (dusman(g, ben) && uzak(g, ben) < ed) { ed = uzak(g, ben); h = g; } if (h) { taretT = 1 / (SILAH.taret.hiz * s.taret * .6); atesEt(ben, onleme(ben, h, LAZER_TARET.dost), LAZER_TARET.dost, 1); } else taretT = .2; } }
}
function gemiCiz(g, dt) {
  if (!g.varis) for (const h of gemiler) if (h !== g && !h.varis && g.olcek > .9) { const dx = g.x - h.x, dy = g.y - h.y, d2 = dx * dx + dy * dy, r = (g.r + h.r) * .9; if (d2 < r * r && d2 > .01) { const d = Math.sqrt(d2), k = (r - d) / d * dt * 2.2 * (g.ben ? .5 : 1); g.x += dx * k; g.y += dy * k; } }
  g.x += g.vx * dt; g.y += g.vy * dt; if (sure - g.vurT > 4.5 && g.kalkan < g.kalkanM) g.kalkan = Math.min(g.kalkanM, g.kalkan + g.kalkanM * dt * .12 * (g.regen || 1));
  const m = g.m; m.g.position.set(g.x, g.y, g.z); m.g.rotation.z = g.a; if (g.siy > 0) { g.siy -= dt; for (const u of [-.8, -.3, .3, .8]) { const x = Math.cos(g.a) * g.R * u, y = Math.sin(g.a) * g.R * u; Sahne.ates.at(g.x + x, g.y + y, 0, g.vx * .1, g.vy * .1, 0, .28, -1.6, -.3, .25, .6, .9, .7); } } m.ic.rotation.x = g.yat + (g.siy > 0 ? (1 - g.siy / .4) * TAU * -g.siyY : 0); m.g.scale.setScalar(Math.max(.02, g.olcek * g.boy)); if (m.alev) m.alev.material.uniforms.g.value = g.gaz * (.75 + Math.random() * .3);
  const yakin = Math.abs(g.x - ben.x) < 260 && Math.abs(g.y - ben.y) < 200; m.g.visible = Math.abs(g.x - ben.x) < 420 && Math.abs(g.y - ben.y) < 380; if (!yakin) return;
  const c = Math.cos(g.a), s = Math.sin(g.a); izle(g, c, s);
  if (g.gaz > .3 && Math.random() < dt * (g.ben ? 70 : 24)) { const q = sec(m.t.motor); if (q) Sahne.ates.at(g.x + q.x * c - q.y * s, g.y + q.x * s + q.y * c, -.5, g.vx * .25 - c * 12, g.vy * .25 - s * 12, 0, .55, -q.r * 1.7, -q.r * .5, q.renk.r * .8, q.renk.g * .7, q.renk.b * .8, .7); }
  const o = g.govde / g.govdeM; if (o < .5 && Math.random() < dt * 22) { Sahne.duman.at(g.x + rast(-1, 1), g.y + rast(-1, 1), 1, g.vx * .4, g.vy * .4, 2, 1.3, g.R * .3, g.R * .9, .08, .07, .07, .5); if (o < .3) { const u = rast(0, .06); Sahne.ates.at(g.x - g.vx * u + rast(-1, 1) * g.R * .4, g.y - g.vy * u + rast(-1, 1) * g.R * .3, 1, g.vx * .55, g.vy * .55, 3, rast(.3, .6), g.R * rast(.3, .6), g.R * .7, 1.1, .4, .1, .8, 1.2); } }
}
function mermiGun(dt) {
  for (const b of mermiler) {
    if (b.w.guv) guduml(b, dt); if (b.w.alev) alevCiz(b); const ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.o -= dt; const dx = b.x - ox, dy = b.y - oy, l2 = dx * dx + dy * dy || 1;
    const vur = g => { if (g === ben && ben.siy > 0) return false; if (b.dron && !dusman(g, ben)) return false; if (g === b.kim || g.yok || g.olcek < .5 || (KANUNSUZ[g.taraf] && KANUNSUZ[b.kim.taraf]) || (g.taraf == b.kim.taraf)) return false; if (b.vurdu?.includes(g) || (BIZDEN[g.taraf] && b.kim === ben) || (g === ben && BIZDEN[b.kim.taraf])) return false; if (b.kim !== ben && g !== ben && !dusman(b.kim, g)) return false; if (g === ben && durum != 'ucus') return false; const t = sinirla(((g.x - ox) * dx + (g.y - oy) * dy) / l2, 0, 1), px = ox + dx * t, py = oy + dy * t, r = g.r + b.w.en; if ((g.x - px) ** 2 + (g.y - py) ** 2 > r * r) return false; if (b.w.delici) (b.vurdu ||= []).push(g); else b.o = 0; if (b.w.alan && !b.w.nuk) alanVur(b, px, py, g); Sahne.kivilcim(px, py, b.a, b.w.renk, b.w.hasar > 30 ? 12 : 5); if (b.w.hasar > 30) Sahne.halka(px, py, 5 + b.w.hasar * .04, b.w.renk.map(q => q * .35), .3); if (b.w.nuk) b.isabet = g; else hasarVer(g, b.h, b.kim, px, py); return !b.w.delici; };
    if (!vur(ben)) for (const g of gemiler) if (Math.abs(g.x - b.x) < 40 && Math.abs(g.y - b.y) < 40 && vur(g)) break; if (b.o > 0) sabitVur(b, ox, oy);
  }
  for (const b of mermiler) if (b.o <= 0 && (b.w.nuk || b.w.tek)) buyukPatla(b);
  mermiler = mermiler.filter(b => b.o > 0); gemiler = gemiler.filter(g => !g.yok);
}
function kurallar(dt) {
  const b = bolge(), au = aureada(), i = yakinIst(); yerSozu(); const sg = siginakVar() && uzak(ben, SIGINAK) < 260, gz = GEZEGENLER.find(g => uzak(g, ben) < 420 + g.r);
  const ad = b ? b.ad : au ? metin('oyun.aurea') : sg ? metin('oyun.siginak') : gz ? gz.ad : uzak(i, ben) < 400 ? i.ad : (MADENLER.find(m => uzak(m, ben) < m.r)?.ad || metin('oyun.acik_uzay')); if (ad != suBolge) { suBolge = ad; $('yer').textContent = ad; if (b) { bildir(metin('oyun.korsan_bolgesi', { ad: b.ad }), 'uyari'); Ses.cal('alarm'); } }
  if (au && !aureaGir() && !aureaDusman && !surgun()) { if (!izinsiz) { izinsiz = 10; bildir(metin('oyun.burasi_ozel_bolge_aurea'), 'kotu'); Ses.cal('alarm'); } izinsiz -= dt; if (izinsiz <= 0) { aureaDusman = true; izinsiz = 0; bildir(metin('oyun.parali_askerler_ates_aciyor'), 'kotu'); } } else if (!au) { izinsiz = 0; if (aureaDusman && uzak(ben, GEZEGENLER[6]) > AUREA_R + 350) aureaDusman = false; }
  sinirGun(i);
}
function ucusKare(dt) {
  sure += dt; D.zaman += dt; haydutT -= dt; askerT -= dt; dogurT -= dt; kayitT += dt; if (dogurT <= 0) { dogurT = .7; dogur(); } pusuGun(dt); if (kayitT > 8) { kayitT = 0; kaydet(); }
  if (durum == 'ucus') benGun(dt); else { ben.vx *= 1 - dt; ben.vy *= 1 - dt; }
  hakDagit(dt); dunyaOlay(dt); if (durum == 'ucus') baskinGun(dt); const agir_ = perkVar('zaman'); for (const g of gemiler) { const dt_ = agir_ && uzak(g, ben) < 320 && banaDusman(g) ? dt * .4 : dt; yz(g, dt_); if (!g.yok) { gemiCiz(g, dt_); if ((!g.dost || g.uz) && uzak(g, ben) > 1250) gemiSil(g); } } if (!ben.yok) gemiCiz(ben, dt); dronGun(dt); mermiGun(dt); sandikGun(dt); if (durum == 'ucus') kurallar(dt);
}

// ---- Suç, teslim, ölüm ----
function cezaBitti() { D.ceza = 0; D.sabika = {}; kusatma = null; aureaDusman = false; for (const g of gemiler) { if (g.kin === ben) g.kin = null; g.avci = 0; if (!KANUNSUZ[g.taraf]) { g.hedef = null; g.hal = 'gez'; } } mermiler = mermiler.filter(b => KANUNSUZ[b.kim.taraf] || b.kim === ben); }
function cezaOde() { const b = borc(); if (!b) return; if (D.kredi < b) { bildir(metin('oyun.cezayi_odemek_icin_kredi', { tutar: para(b - D.kredi) }), 'kotu'); Ses.cal('olmaz'); return; } D.kredi -= b; bildir(metin('oyun.kredi_ceza_odedin_kimse', { tutar: para(b) }), 'iyi'); cezaBitti(); Ses.cal('al'); kaydet(); }
function sahneyiBosalt() { gemiler.forEach(gemiSil); gemiler = []; mermiler = []; sandiklar.forEach(s => Sahne.sc.remove(s.m)); sandiklar = []; kayalar.forEach(k => Sahne.sc.remove(k.m)); kayalar = []; dalga = null; kusatma = null; hedefG = null; hizliH = null; tara = 0; kuyuSil(); Sahne.isinCiz(0, 0, 0, 0); haydutT = 30; izinsiz = 0; dogurT = 0; mafyaKin = -99; baskinN = baskinVar = 0; baskinT = 28; yerSon = ''; }
function teslimOl() { for (const f of D.filo) if (f.oy == 'korvet') f.is = 'hangar'; D.filo = D.filo.filter(f => f.is == 'hangar' || DISARI[f.is]); for (const e of D.ekip) if (e.g && !D.filo.some(f => f.id == e.g)) e.g = null; const yeni = yeniGemi(0); yeni.is = 'aktif'; D.filo.push(yeni); D.aktif = yeni.id; D.gemi = 0; D.dron = []; D.isler = []; D.muhimmat = bosMuhimmat(); D.govde = GEMILER[0].govde; D.yuk = {}; D.kredi = 0; cezaBitti(); sahneyiBosalt(); D.son = 'dunya'; hedefYol = null; benKur(60, -28); isinla(); ucusaDon(); bildir(metin('oyun.seni_dunya_yorungesine_eski')); kaydet(); }
function ol() { if (OY.L && oykuAdim()?.t == 'vur') D.oyku.yen = (D.oyku.yen || 0) + 1; durum = 'olum'; olumT = 1.7; dokSifirla(); ben.m.g.visible = false; ben.yok = true; Ses.motor(0); D.kayip = Math.round(D.kredi * .15); D.kredi -= D.kayip; D.yuk = {}; D.isler = []; D.arandi = D.ceza > 0; D.ceza = 0; for (const t in D.sabika) { D.sabika[t] = Math.round(D.sabika[t] / 2); if (D.sabika[t] < 600) delete D.sabika[t]; } kusatma = null; Sahne.isinCiz(0, 0, 0, 0); D.govde = gemim().govde; if (yasakli(istById(D.son))) D.son = (LEGAL.filter(q => !yasakli(q)).sort((a, b) => uzak(a, ben) - uzak(b, ben))[0] || [...ISTASYONLAR].filter(q => (q.baris || q.kara) && !yasakli(q)).sort((a, b) => uzak(a, ben) - uzak(b, ben))[0] || istById('kara')).id; const i = istById(D.son); D.x = i.x; D.y = i.y - 48; try { localStorage.setItem(KAYIT, JSON.stringify(D)); } catch { } }
function yenidenBasla() { sahneyiBosalt(); aureaDusman = false; ben = null; benKur(D.x, D.y, -Math.PI / 2); isinla(); askerT = 14; ucusaDon(); }
function isinla() { tasit.x = ben.x; tasit.y = ben.y; for (let i = 0; i < 9; i++) dogur(); }

// ---- Yanaşma ----
function yanasilacak() { if (siginakVar() && uzak(ben, SIGINAK) < 42) return SIGINAK; return ISTASYONLAR.find(i => uzak(i, ben) < (i.vip ? 48 : 42)); }
function yanas() {
  const i = yanasilacak(); if (!i) { const g = konusGen(); if (g) { dipS = g.taraf; ac('diplomasi'); } return; } if (i !== SIGINAK && gemiler.some(g => dusman(g, ben) && g.hedef === ben && uzak(g, ben) < 130) && !D.ceza) { bildir(metin('oyun.pesinde_dusman_varken_kapiyi'), 'uyari'); Ses.cal('olmaz'); return; }
  if (kusatma === i || rakip(D.sahip[i.id])) { bildir(metin('oyun.dusman_istasyonu_seni_iceri'), 'kotu'); Ses.cal('olmaz'); return; }
  if (i !== SIGINAK && surgunde(i)) { bildir(metin('oyun.seni_iceri_almiyorlar_herkes'), 'kotu'); Ses.cal('olmaz'); return; }
  if (i !== SIGINAK && yasakli(i)) { bildir(oykuMafya() && D.sahip[i.id] == 'mafya' ? metin('oyun.baron_ozrik_kapilari_sana') : kinli(D.sahip[i.id]) && !(D.sabika.gorzan > 0) ? metin('oyun.gorzan_seni_iceri_almiyor') : metin('oyun.seni_unutmadi_cezani_odemeden', { sahip: sahipAd(i.id) }), 'kotu'); Ses.cal('olmaz'); return; }
  if (i.vip && !aureaGir()) { bildir(metin('oyun.altin_rihtim_yalnizca_gecis'), 'kotu'); Ses.cal('olmaz'); return; }
  dokSifirla(); hizliDur(); hedefG = null; Ses.cal('yanas'); Ses.motor(0); if (i !== SIGINAK && !i.kara) D.son = i.id; D.say.yanas = (D.say.yanas || 0) + 1; if (i !== SIGINAK) D.ugra[i.id] = 1; isTeslim(i); gorevLiman(i); Arayuz.limanAc(i); D.sonYan = i.id; OY.liman = 1; oykuGun(0); setTimeout(() => { if (durum == 'liman') oykuGun(0); }, 450); kaydet();
}
function ayril() { kaydet(); { const { x, y, a } = ben; benKur(x, y, a); } ben.vx = ben.vy = 0; ben.kalkan = ben.kalkanM; ucusaDon(); Ses.cal('kalkis'); }

// ---- Fiyatlar ----
// yon: alırken biriken zam, satarken biriken indirim geçerli. Aynı yerde al-sat yaparak para kazanılmasın.
function fiyat(i, mal, yon = 1, t = D.zaman) { const tohum = (i.x * 7 + Object.keys(MALLAR).indexOf(mal) * 991) % 97, dal = 1 + .09 * Math.sin(t / 140 + tohum); const o = D.oynat[i.id + mal]; let e = 1; if (o) { e = 1 + o.k * Math.exp(-(t - o.t) / 260); } e = yon > 0 ? Math.max(1, e) : Math.min(1, e); return Math.max(2, Math.round(MALLAR[mal].baz * i.k[mal] * dal * e * olayKat(i, mal))); }
function oynat(i, mal, n) { const k = i.id + mal, o = D.oynat[k], e = o ? o.k * Math.exp(-(D.zaman - o.t) / 260) : 0; D.oynat[k] = { k: sinirla(e + n * .0035 * (1 + MALLAR[mal].baz / 170), -.45, .8), t: D.zaman }; }
const satis = (i, mal) => Math.max(1, Math.floor(fiyat(i, mal, -1) * .94));

// ---- Durum geçişleri ----
function ac(d) { durum = d; fare.sol = fare.sag = 0; dokSifirla(); Ses.motor(0); Arayuz.goster(d); if (d == 'duraklat') kaydet(); }
function ucusaDon() { durum = 'ucus'; document.activeElement?.blur?.(); Arayuz.goster('ucus'); }
function oyunaBasla(d) { Ses.basla(); if (!tamam) return oyunuBeklet(d); D = gocet(d); bykKur(); hedefKur(D); dunyaTemizle(); sonKonum = null; sahneyiBosalt(); benKur(D.x, D.y, D.zaman ? 0 : .5); haydutT = D.zaman ? 25 : 45; sure = 0; OY = {}; vurusT = seriT = siyrilT = -99; suBolge = ''; hedefYol = D.zaman ? null : ISTASYONLAR[0]; isinla(); ucusaDon(); if (D.karardi) { delete D.karardi; telsiz('nazli', metin('oyun.nezra_eski_filtreler_dayanmadi_dunyanin')); } kaydet(); }
