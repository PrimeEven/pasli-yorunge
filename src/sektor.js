// ---------- Silah yuvaları, yetenekler, dronlar, kaçakçı ve korsan gezegenleri, pasifistler ----------
const YER = Object.fromEntries(Object.entries({ kacak: 640, korsan: 680, uzayli: 720 }).map(([id, r]) => { const g = GEZEGENLER.find(q => q.id == id); return [id, { x: g.x, y: g.y, r }]; }));
const yerde = (id, p = ben, ek = 0) => !!p && Math.hypot(p.x - YER[id].x, p.y - YER[id].y) < YER[id].r + ek, sakin = () => aureada() || siginakta() || yerde('uzayli') || yerde('korsan');

// ---- Silah yuvaları ----
// f.yuva bütün takılı silahları tutar. f.ana ve f.ozel ondan türer, eski kodlar onları okur.
const yuvaTaban = f => f.oy == 'elci' ? 1 : f.g < 3 ? 2 : 5, yuvaUst = f => f.oy == 'elci' ? 1 : f.g < 3 ? 5 : 7, yuvaSay = f => Math.min(yuvaUst(f), yuvaTaban(f) + (f.kacak || 0));
const karaF = n => D.oyku.ind ? Math.round(n * .85) : n; // Dask'in tanıdıkları indirim yapar
const kacakUcret = f => Math.round(karaF(Math.max(4000, GEMILER[f.g].fiyat * .12) * (1 + (f.kacak || 0) * .75)) / 100) * 100;
function esitle(f) {
  f.yuva = Array.from({ length: yuvaSay(f) }, (_, i) => { const k = f.yuva?.[i]; return ANA[k] || OZEL[k] ? k : null; });
  if (!f.yuva.some(k => ANA[k])) f.yuva[f.yuva.indexOf(null) < 0 ? 0 : f.yuva.indexOf(null)] = gemiTanim(f).silah;
  f.ana = f.yuva.find(k => ANA[k]); f.ozel = f.yuva.find(k => OZEL[k]) || null; return f;
}
function silahListe(f) {
  const o = ozellik(f), sog = o.silahO.isi / (ANA[f.ana].isi || 1), sesler = {}, L = f.yuva.map((k, i) => ANA[k] && { k, i, t: 0, kacak: i >= yuvaTaban(f) }).filter(Boolean), n = L.length;
  for (const q of L) { const w = ANA[q.k]; q.w = { ...w, hasar: w.hasar * o.hc, isi: w.isi * sog / Math.sqrt(n), ses: sesler[w.ses] ? '' : w.ses, az: 1 / n }; sesler[w.ses] = 1; } return L;
}
const tekSilah = (f, i) => ANA[f.yuva[i]] && f.yuva.filter(k => ANA[k]).length < 2;
function silahTak(f, k, i) { // yuvadaki silah envantere döner
  const birak = j => { const e = f.yuva[j]; if (e) D.silahlar[e] = (D.silahlar[e] || 0) + 1; f.yuva[j] = null; }; birak(i); if (OZEL[k]) f.yuva.forEach((q, j) => OZEL[q] && birak(j)); f.yuva[i] = k; esitle(f);
}
const azMermi = () => ben.silahlar.filter(q => q.w.cep).sort((a, b) => (D.muhimmat[a.k] || 0) / a.w.cep - (D.muhimmat[b.k] || 0) / b.w.cep)[0];
function silahGun(dt, ates, aci) {
  const L = ben.silahlar, n = L.length, var_ = q => !q.w.cep || D.muhimmat[q.k] > 0, dolu = L.filter(var_), kiz = perkVar('namlu'); for (const q of L) q.t -= dt;
  if (ates) { const bos = L.find(q => !var_(q) && !q.uyar); if (bos || !dolu.length && sure - bosT > 4) { const q = bos || L[0]; bosT = sure; for (const p of L) if (p.k == q.k) p.uyar = 1; bildir(metin('sektor.bitti_doldurabilirsin', { mad: q.w.mad, yer: q.w.yasak ? metin('sektor.kara_borsadan') : metin('sektor.pazardan') }), 'uyari'); Ses.cal('olmaz'); } }
  if (ates) for (const q of dolu) {
    if (kilitli) break; if (q.t > 0 || !var_(q)) continue; const w = q.w; if (w.cep) D.muhimmat[q.k]--; q.t = 1 / w.hiz / (kiz ? 2 : 1); isi += kiz ? 0 : w.isi; if (isi >= 1) { kilitli = true; bildir(metin('sektor.silahlar_asiri_isindi'), 'uyari'); }
    yasakGordu(w.yasak || !q.kacak ? w : { yasak: 1, yuva: 1 }); const a = nisan(aci, w); if (w.isin) isinVur(a, w); else if (w.ark) arkVur(a, w); else { const o = mermiler.length; atesEt(ben, a, w); const kay = (L.indexOf(q) - (n - 1) / 2) * Math.min(1.7, ben.R * .26); for (let i = o; i < mermiler.length; i++) { mermiler[i].x -= Math.sin(a) * kay; mermiler[i].y += Math.cos(a) * kay; } }
  }
  const iw = ates && !kilitli && dolu.find(q => q.w.isin); if (!iw) return Sahne.isinCiz(0, 0, 0, 0); const ia = nisan(aci, iw.w); isinBoy = isinMenzil(ia); Sahne.isinCiz(ben.x + Math.cos(ia) * ben.R * .8, ben.y + Math.sin(ia) * ben.R * .8, ia, Math.max(1, isinBoy.d - ben.R * .8), iw.w.renk);
}

// ---- Dronlar ----
const DRON = {
  tamir: { ad: metin('sektor.tamir_dronu'), m: 'dron_tamir', fiyat: 14000, not: metin('sektor.hasar_almadiginda_govdeni_onarir') },
  savas: { ad: metin('sektor.savas_dronu'), m: 'dron_savas', fiyat: 22000, not: metin('sektor.yakindaki_dusmanlara_ates_eder') },
}, DRON_ENCOK = 2, DRON_LAZER = { ad: metin('sektor.dron_lazeri'), hasar: 6, hiz: 3, mermi: 320, sac: .02, renk: [.6, 3, 1.9], boy: 4.5, en: .24, ses: 'lazer' };
let dronlar = [];
function dronSil() { for (const d of dronlar) { Sahne.sc.remove(d.m.g); d.m.alev?.material.dispose(); } dronlar = []; }
function dronKur() { dronSil(); dronlar = D.dron.map((t, i) => { const m = Modeller.yap(DRON[t].m); Sahne.sc.add(m.g); m.g.scale.setScalar(.95); return { t, i, x: ben.x, y: ben.y, a: ben.a, m, at: rast(0, .3) }; }); }
function dronGun(dt) {
  for (const d of dronlar) {
    d.m.g.visible = !ben.yok; if (ben.yok) continue; const s = d.i ? -1 : 1, u = ben.a + s * (1.9 + Math.sin(sure * 1.3 + d.i * 2) * .35), r = ben.R + 5 + Math.sin(sure * 2 + d.i * 3) * .8, k = Math.min(1, dt * (hizliYol ? 9 : 4.5));
    d.x += (ben.x + Math.cos(u) * r - d.x) * k + ben.vx * dt * (1 - k); d.y += (ben.y + Math.sin(u) * r - d.y) * k + ben.vy * dt * (1 - k); let yon = ben.a;
    if (d.t == 'savas' && durum == 'ucus' && !hizliYol && !yerde('uzayli')) {
      let h = null, e = 170; if (hedefG && !hedefG.yok && dusman(hedefG, ben) && uzak(hedefG, d) < e) h = hedefG; else for (const g of gemiler) if (g.olcek > .6 && uzak(g, d) < e && dusman(g, ben)) { e = uzak(g, d); h = g; }
      if (h) { yon = onleme({ ...d, vx: ben.vx, vy: ben.vy }, h, DRON_LAZER); if ((d.at -= dt) <= 0 && Math.abs(fark(d.a, yon)) < .3) { d.at = 1 / DRON_LAZER.hiz; const w = DRON_LAZER, a = yon + rast(-1, 1) * w.sac; mermiler.push({ x: d.x + Math.cos(a) * 2, y: d.y + Math.sin(a) * 2, a, vx: Math.cos(a) * w.mermi + ben.vx * .6, vy: Math.sin(a) * w.mermi + ben.vy * .6, o: .6, w, kim: ben, dron: 1, h: w.hasar * ben.hc }); Ses.cal('lazer', .3); } }
    } else if (d.t == 'tamir' && ben.govde < ben.govdeM && sure - ben.vurT > 1.5) {
      yon = Math.atan2(ben.y - d.y, ben.x - d.x); ben.govde = Math.min(ben.govdeM, ben.govde + ben.govdeM * .011 * dt); if (Math.random() < dt * 26) { const t = rast(.15, .9); Sahne.ates.at(d.x + (ben.x - d.x) * t, d.y + (ben.y - d.y) * t, 2, ben.vx, ben.vy, 1, .3, .7, .15, .3, 1.7, .8, .9); }
    }
    d.a += fark(d.a, yon) * Math.min(1, dt * 7); const g = d.m.g; g.position.set(d.x, d.y, 3.2 + Math.sin(sure * 1.7 + d.i) * .5); g.rotation.z = d.a; d.m.ic.rotation.x = Math.sin(sure * 1.9 + d.i * 2) * .12; if (d.m.alev) d.m.alev.material.uniforms.g.value = .5 + ben.gaz * .5;
  }
}

// ---- Mafya: sen saldırmadıkça dokunmaz ----
let mafyaKin = -99; const mafyaDusman = () => mafyaKin > sure || oykuMafya();
function mafyaVur(h, n) { // doğru dönerse suç sistemi karışmaz
  if (h.taraf != 'mafya') return false; if (mafyaDusman()) return true; if (h.benHasar < (h.govdeM + h.kalkanM) * .1) { if (sure - uyariT > 4) { uyariT = sure; bildir(metin('sektor.mafyaya_ates_ediyorsun_devam'), 'uyari'); } return true; }
  mafyaKin = sure + 240; for (const g of gemiler) if (g.taraf == 'mafya') { g.kin = ben; if (g.silah) g.hal = 'saldir'; } bildir(metin('sektor.mafyayi_karsina_aldin'), 'kotu'); Ses.cal('siren'); return true;
}
function korsanKizdir(h) { if (h.kin === ben) return; h.kin = ben; h.hal = 'saldir'; for (const g of gemiler) if (KANUNSUZ[g.taraf] && uzak(g, h) < 190) { g.kin = ben; g.hal = 'saldir'; } if (sure - uyariT > 4) { uyariT = sure; bildir(metin('sektor.yakindaki_korsanlar_sana_saldirdi'), 'kotu'); } }

// ---- Korsan gezegenine asker baskını ----
let baskinT = 28, baskinN = 0, baskinVar = 0, baskinO = 0, baskinBen = 0;
const baskinKalan = () => gemiler.filter(g => g.baskin && !g.yok).length, baskinda = g => !!g.baskin && yerde('korsan', g, 260);
function baskinGun(dt) {
  if (!yerde('korsan')) { if (baskinN && !yerde('korsan', ben, 400)) { baskinN = baskinVar = 0; baskinT = 25; } return; }
  const k = baskinKalan(); baskinO += dt; if (k && baskinO < 85) return;
  if (baskinVar && !k) { baskinVar = 0; baskinT = rast(26, 40); if (baskinBen) { const o = Math.round(500 * baskinBen * (1 + gemiDuzey() * .7) / 50) * 50; D.kredi += o; bildir(metin('sektor.baskin_puskurtuldu_korsanlar_kredi', { tutar: para(o) }), 'iyi'); Ses.cal('al'); } else bildir(metin('sektor.korsanlar_baskini_puskurttu')); return; }
  if ((baskinT -= dt) > 0 && !k) return; baskinN++; baskinVar = 1; baskinO = 0; baskinBen = 0; const t = sec(['asker', 'asker', 'birlik', 'konsor']), n = Math.min(7, 1 + baskinN + (gemiDuzey() / 3 | 0)), u = rast(0, TAU), M = YER.korsan;
  bildir(metin('sektor.asker_baskini_geliyor_onlerine', { no: baskinN }), 'kotu'); Ses.cal('siren');
  const ek = { baskin: 1, ev: { x: M.x, y: M.y, r: 300 } }, ekle = (g, i) => { g.x = ben.x + Math.cos(u) * 330 - Math.sin(u) * (i - n / 2) * 22; g.y = ben.y + Math.sin(u) * 330 + Math.cos(u) * (i - n / 2) * 22; gemiler.push(g); };
  for (let i = 0; i < n; i++) ekle(gemiEkle(t, seviyeTip(t, gemiDuzey()), 0, 0, u + Math.PI, { ...ek }), i); if (baskinN % 3 == 0) ekle(general(t, 0, 0, { ...ek }), n + 1);
}

// ---- Bölgelerin kendi gemileri ----
function yerliDogur(say) {
  const ekle = (id, taraf, tip) => { const M = YER[id], a = rast(0, TAU), r = rast(120, M.r * .8), g = gemiEkle(taraf, tip, M.x + Math.cos(a) * r, M.y + Math.sin(a) * r, rast(0, TAU), { yerli: 1, ev: { x: M.x, y: M.y, r: M.r * .85 } }); if (uzak(g, ben) < 240 && sure > 3) return gemiSil(g); gemiler.push(g); };
  if (yerde('kacak') && say('mafya') < 7) { const L = TIPLER.mafya; ekle('kacak', 'mafya', gemiler.some(g => g.tip === L[2]) ? sec(L.slice(0, 2)) : sec(L)); }
  if (yerde('korsan') && gemiler.filter(g => g.yerli && KANUNSUZ[g.taraf]).length < 8) ekle('korsan', Math.random() < .75 ? 'korsan' : 'haydut', seviyeTip('korsan', gemiDuzey() + 1));
  if (yerde('uzayli') && say('uzayli') < 7) { const L = TIPLER.uzayli; ekle('uzayli', 'uzayli', gemiler.some(g => g.tip === L[1]) ? L[0] : L[1]); }
}
const YER_SOZ = { kacak: [metin('sektor.zifir_mafyanin_yeri_sen'), ''], korsan: [metin('sektor.skarn_korsanlar_burada_kimseye'), 'uyari'], uzayli: [metin('sektor.pasifist_bolgesindesin_burada_kimse'), 'iyi'] };
let yerSon = '';
function yerSozu() { const id = Object.keys(YER).find(k => yerde(k)) || ''; if (id && id != yerSon && !(id == 'kacak' && mafyaDusman())) bildir(...YER_SOZ[id]); if (!id && yerSon && yerde(yerSon, ben, 80)) return; yerSon = id; }
