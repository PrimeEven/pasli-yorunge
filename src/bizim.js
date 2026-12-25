// ---------- Oyuncunun kendi fraksiyonu ----------
// D.bizim: { ad, renk, amb, ordu, sav, kur, T }. sav: savaşta olunan fraksiyonlar ve başlangıç zamanları. Taraf adı 'bizim', istasyonlar D.sahip içinde yine 'ben' olarak durur
const KUR_F = 100000, BARIS_SURE = 900, ORDU_F = [0, 60000, 180000, 450000, 1100000], KUR_AD = [metin('bizim.pas_birligi'), metin('bizim.hurda_filosu'), metin('bizim.yeni_yorunge')];
const BIZIM_RENK = { '#8affc8': metin('bizim.nane'), '#ffd75e': metin('bizim.sari'), '#ff7fb2': metin('bizim.pembe'), '#b69cff': metin('bizim.mor'), '#6fb8ff': metin('bizim.mavi'), '#f0ece0': metin('bizim.beyaz') };
const BIZIM_AMB = {
  bayrak: [metin('bizim.bayrak'), 'M5 2h2v1.500h13L16.500 8 20 12.500H7V22H5z'],
  cark: [metin('bizim.cark'), 'M10.500 1.500h3l.500 3 2.300 1 2.500-1.800 2.100 2.100-1.800 2.500 1 2.300 3 .400v3l-3 .500-1 2.300 1.800 2.500-2.100 2.100-2.500-1.800-2.300 1-.500 2.900h-3l-.500-2.900-2.300-1-2.500 1.800-2.100-2.100 1.800-2.500-1-2.300-3-.500v-3l3-.400 1-2.300-1.800-2.500 2.100-2.100 2.500 1.800 2.300-1zM12 8a4 4 0 100 8 4 4 0 000-8z'],
  simsek: [metin('bizim.simsek'), 'M14 1L4 14h6.500L8.500 23 20 9.500h-7z'],
  kalkan: [metin('bizim.kalkan'), 'M12 1.500l9 3.200V11c0 5.600-3.800 9.800-9 11.500C6.800 20.800 3 16.600 3 11V4.700zM11 6v5H7v2.500h4V19h2v-5.500h4V11h-4V6z'],
  hilal: [metin('bizim.hilal'), 'M15 2.500A10 10 0 1020.500 17 8.300 8.300 0 1115 2.500zM18.500 6l1 2.500 2.500.200-2 1.700.700 2.600-2.200-1.500-2.200 1.500.700-2.600-2-1.700 2.500-.200z'],
  kanat: [metin('bizim.kanat'), 'M12 21l-2.500-6L1 11.500 2 4l7.500 5L12 3l2.500 6L22 4l1 7.500-8.500 3.500z'],
};
const adTemiz = s => String(s ?? '').replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
TARAF.bizim = { ad: metin('bizim.askerin'), renk: '#8affc8' };
// Askerlerin gemisi ordu düzeyiyle büyür
const BIZIM_TIP = [
  { ad: metin('bizim.nobetci'),  m: 'serce',   govde: 220,  kalkan: 90,   hiz: 78, donus: 2.6, silah: 'ikiz' }, { ad: metin('bizim.atmaca'), m: 'atmaca', govde: 420, kalkan: 220, hiz: 88, donus: 2.7, silah: 'top' },
  { ad: metin('bizim.engerek'),  m: 'engerek', govde: 700,  kalkan: 460,  hiz: 92, donus: 2.7, silah: 'lazer' }, { ad: metin('bizim.kartal'), m: 'kartal', govde: 1200, kalkan: 800, hiz: 90, donus: 2.5, silah: 'plazma' },
  { ad: metin('bizim.muhafiz'),  m: 'muhafiz', govde: 2200, kalkan: 1400, hiz: 72, donus: 1.8, silah: 'agir', taret: 2 } ].map((t, i) => ({ ...t, odul: 0, sv: i }));
function bizimHazirla(d) { // yeni oyunda, kayıt açılınca ve bayrak değişince
  const b = d.bizim, rk = b && BIZIM_RENK[b.renk] ? b.renk : '#8affc8'; if (b) { b.ad = adTemiz(b.ad) || KUR_AD[0]; b.renk = rk; if (!BIZIM_AMB[b.amb]) b.amb = 'bayrak'; b.ordu = sinirla(b.ordu | 0, 1, 5); b.sav ||= {}; if (d.frak) d.frak = null; }
  TARAF.bizim.renk = TARAF.dost.renk = rk; const [r, g, l] = [1, 3, 5].map(i => parseInt(rk.slice(i, i + 2), 16) / 255 * 3.4); LAZER_RENK.bizim = [r, g, l]; LAZER_TARET.bizim = { ...LAZER_TARET.konsor, renk: [r, g, l] }; TIPLER.bizim = BIZIM_TIP.map(t => ({ ...t, boya: rk }));
  if (b) { DIPLO.bizim = { ad: b.ad, lider: metin('bizim.sen'), yer: 'siginak', not: '' }; TARAF.bizim.ad = metin('bizim.askeri', { ad: b.ad }); } else delete DIPLO.bizim; Harita.bayrak(BIZIM_AMB[b?.amb || 'bayrak'][1]);
}
const ben_ = () => D.bizim ? 'bizim' : D.frak, bizimSay = () => Object.values(D.sahip).filter(v => v == 'ben').length, devriye = () => 2 + D.bizim.ordu;
const savunma = i => (D.sahip[i.id] == 'ben' && D.bizim ? D.bizim.ordu * .07 : 0) + nobetci(i) * .08; // oyuncu uzaktayken saldırının tutma ihtimalini düşürür
const kapaliBolum = () => typeof surgun == 'function' && surgun(); // hikâyede hiçbir gezegenin oyuncuyu almadığı bölüm

function bizimKur(ad, renk, amb) {
  if (D.bizim) { Object.assign(D.bizim, { ad, renk, amb }); bizimHazirla(D); return true; } if (D.frak || D.kredi < KUR_F) return false;
  D.kredi -= KUR_F; D.bizim = { ad, renk, amb, ordu: 1, sav: {}, kur: D.zaman, T: rast(500, 700) }; bizimHazirla(D); dipYaz(D); haber(metin('bizim.diplomasi'), metin('bizim.kuruldu_lideri_sensin', { ad: D.bizim.ad }), 1); bildir(metin('bizim.kuruldu', { ad: D.bizim.ad }), 'iyi'); return true;
}
function bizimDagit() { const ad = D.bizim.ad; D.bizim = null; bizimHazirla(D); dipYaz(D); for (const g of gemiler) if (g.taraf == 'bizim') gemiSil(g); gemiler = gemiler.filter(g => !g.yok); haber(metin('bizim.diplomasi'), metin('bizim.dagildi', { ad: ad }), 1); bildir(metin('bizim.dagildi_istasyonlarin_sende_kaldi', { ad: ad }), 'uyari'); }

// ---- Savaş ve barış ----
const barisF = t => Math.round(12000 * isKat() * Math.max(0, 1 - (D.zaman - D.bizim.sav[t]) / BARIS_SURE) / 100) * 100; // savaş uzadıkça ucuzlar
function savasIlan(t, onlar) {
  const b = D.bizim; if (!b || b.sav[t]) return; b.sav[t] = Math.max(1, D.zaman); dipYaz(D); if (!onlar) ilisArt(t, -30); const m = onlar ? metin('bizim.sana_savas_acti', { ad: DIPLO[t].ad }) : metin('bizim.ile_savastasin', { ad: DIPLO[t].ad }); haber(metin('bizim.diplomasi'), m, 1); bildir(m, 'kotu'); Ses.cal('alarm'); savasT = Math.min(savasT, 90); gorevDenetle();
}
function savasBitir(t, m) {
  const b = D.bizim; delete b.sav[t]; if (b.yor) delete b.yor[t]; dipYaz(D); for (const g of gemiler) if (g.taraf == t) { g.kin = g.hedef = null; } else if (g.hedef?.taraf == t) g.hedef = null; if (kusatma && D.sahip[kusatma.id] == t) kusatma = null;
  if (savas?.sal == t && D.sahip[savas.hedef.id] == 'ben') { const h = savas.hedef; for (const g of gemiler) if (g.kusat === h) g.kusat = null; savas = null; savasBitti(h, metin('bizim.baris_imzalandi_saldiri_durdu'), 1); } haber(metin('bizim.diplomasi'), m, 1); bildir(m, 'iyi'); gorevDenetle();
}
function barisIste(t) { const f = barisF(t); if (D.kredi < f) return false; D.kredi -= f; ilisArt(t, 12); savasBitir(t, metin('bizim.ile_baristin', { ad: DIPLO[t].ad })); return true; }
function bizimGun(dt) {
  const b = D.bizim; if (!b) return; if (typeof baristi == 'function' && baristi()) for (const t in b.sav) if (t != 'gorzan') savasBitir(t, metin('bizim.ile_baristin', { ad: DIPLO[t].ad })); // hikâyenin sonunda bütün ordular barışır
  if ((b.T -= dt) > 0) return; b.T = rast(260, 440); const S = Object.keys(b.sav); for (const t of S) if (!barisF(t) && !b.yor?.[t]) { (b.yor ||= {})[t] = 1; bildir(metin('bizim.savastan_yoruldu_diplomasi_ekranindan', { ad: DIPLO[t].ad })); return; }
  if (S.length || kapaliBolum() || sakin() || typeof baristi == 'function' && baristi()) return; const L = ORDU.filter(t => D.iliski[t] < -20 && (t != 'gorzan' || bizimSay())); if (L.length && Math.random() < .5) savasIlan(sec(L), 1); // yalnızca arası bozuk olanlar, aynı anda tek savaş
}

// ---- Ekran ----
let bizF = null, dipOnay = '';
const onayli = (k, d) => { if (dipOnay == k) { dipOnay = ''; return true; } dipOnay = k; return false; }; // geri alınması zor işler ikinci basışta olur
const amblemB = (k, c) => `<span class="amb buyuk" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${BIZIM_AMB[k][1]}"/></svg></span>`;
function bizimForm() {
  const b = D.bizim, f = bizF; return `<div class="kutu bizF"><div class="bizU">${amblemB(f.amb, f.renk)}<div><label for="bizAd">${metin('bizim.fraksiyonun_adi')}</label><input id="bizAd" type="text" maxlength="20" autocomplete="off" spellcheck="false" value="${adTemiz(f.ad)}"></div></div>
    <div class="renkler tek" role="group" aria-label="${metin('bizim.renk')}">${Object.entries(BIZIM_RENK).map(([r, a]) => `<button data-bizrenk="${r}" aria-pressed="${f.renk == r}" aria-label="${a}" title="${a}" style="background:${r}"></button>`).join('')}</div>
    <div class="renkler tek amblar" role="group" aria-label="${metin('bizim.amblem')}">${Object.entries(BIZIM_AMB).map(([k, [a, p]]) => `<button data-bizamb="${k}" aria-pressed="${f.amb == k}" aria-label="${a}" title="${a}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${p}"/></svg></button>`).join('')}</div>
    <div class="dugmeler"><button data-bizkur="1" ${b || D.kredi >= KUR_F ? '' : 'disabled'}>${b ? metin('bizim.degisiklikleri_kaydet') : metin('bizim.krediye_kur', { tutar: para(KUR_F) })}</button><button class="ikinci" data-bizkapa="1">${metin('bizim.vazgec')}</button></div></div>`;
}
function bizimCiz() {
  const b = D.bizim; if (!b && D.frak) return `<p class="dn bizN">${metin('bizim.kendi_fraksiyonunu_kurmak_icin', { ad: DIPLO[D.frak].ad })}</p>`; if (bizF) return bizimForm();
  if (!b) return `<div class="kutu"><div><h3>${metin('bizim.kendi_fraksiyonunu_kur')}</h3><p>${metin('bizim.kendi_bayragin_olur_istasyonlarini')}</p></div><button data-bizac="1">${metin('bizim.bayragini_sec')}</button></div>`;
  const n = bizimSay(), S = Object.keys(b.sav), u = ORDU_F[b.ordu], v = ISTASYONLAR.reduce((t, i) => t + vergi(i.id), 0);
  return `<div class="kutu bizK" style="--c:${b.renk}">${amblemB(b.amb, b.renk)}<div><h3>${b.ad}</h3><p>${n ? metin('bizim.istasyonun_var_vergiden_dakikada', { sayi: n, tutar: para(v) }) : metin('bizim.henuz_istasyonun_yok_birini')}${S.length ? metin('bizim.ile_savastasin_2', { taraflar: veli(S.map(t => DIPLO[t].ad)) }) : ''}</p><p>${metin('bizim.ordu_duzeyin_istasyonlarinda_devriye', { ordu: b.ordu, devriye: devriye(), ad: BIZIM_TIP[b.ordu - 1].ad })}</p></div>
    <div class="dugmeler">${u ? `<button data-bizordu="1" ${D.kredi >= u ? '' : 'disabled'}>${metin('bizim.orduyu_krediye_buyut', { tutar: para(u) })}</button>` : ''}<button class="ikinci" data-bizac="1">${metin('bizim.bayragi_degistir')}</button><button class="${dipOnay == 'dagit' ? 'tehlike' : 'ikinci'}" data-bizdagit="1">${dipOnay == 'dagit' ? metin('bizim.evet_dagit') : metin('bizim.fraksiyonu_dagit')}</button></div></div>`;
}
function bizimDugme(t) { // fraksiyonun ayrıntısındaki savaş ve barış düğmesi
  const b = D.bizim; if (!b || !ORDU.includes(t)) return ''; if (b.sav[t]) { const f = barisF(t); return `<button data-bizbaris="${t}" ${D.kredi >= f ? '' : 'disabled'}>${f ? metin('bizim.krediye_baris_yap', { tutar: para(f) }) : metin('bizim.baris_yap')}</button>`; }
  return `<button class="${dipOnay == 'sav' + t ? 'tehlike' : 'ikinci'}" data-bizsavas="${t}">${dipOnay == 'sav' + t ? metin('bizim.evet_savas_ilan_et') : metin('bizim.savas_ilan_et')}</button>`;
}
function bizimEylem(d) { // 1 işlem, 2 yalnızca görünüm
  if (!d.bizdagit && !d.bizsavas) dipOnay = '';
  if (d.bizac) { bizF = D.bizim ? { ...D.bizim } : { ad: sec(KUR_AD), renk: '#8affc8', amb: 'bayrak' }; return 2; } if (d.bizkapa) { bizF = null; return 2; } if (d.bizrenk) { bizF.renk = d.bizrenk; return 2; } if (d.bizamb) { bizF.amb = d.bizamb; return 2; }
  if (d.bizkur) { if (!bizF || !bizimKur(adTemiz(bizF.ad) || KUR_AD[0], bizF.renk, bizF.amb)) return 2; bizF = null; return 1; }
  if (d.bizordu) { const b = D.bizim, u = ORDU_F[b.ordu]; if (!u || D.kredi < u) return 2; D.kredi -= u; b.ordu++; return 1; } if (d.bizdagit) { if (!onayli('dagit')) return 2; bizimDagit(); return 1; }
  if (d.bizsavas) { if (!onayli('sav' + d.bizsavas)) return 2; savasIlan(d.bizsavas); return 1; } if (d.bizbaris) return barisIste(d.bizbaris) ? 1 : 2; return 0;
}
document.addEventListener('input', e => { if (e.target.id == 'bizAd' && bizF) bizF.ad = e.target.value; });
