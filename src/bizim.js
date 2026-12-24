// ---------- Oyuncunun kendi fraksiyonu ----------
// D.bizim: { ad, renk, amb, ordu, sav, kur, T }. sav: savaşta olunan fraksiyonlar ve başlangıç zamanları. Taraf adı 'bizim', istasyonlar D.sahip içinde yine 'ben' olarak durur
const KUR_F = 100000, BARIS_SURE = 900, ORDU_F = [0, 60000, 180000, 450000, 1100000], KUR_AD = ['Pas Birliği', 'Hurda Filosu', 'Yeni Yörünge'];
const BIZIM_RENK = { '#8affc8': 'Nane', '#ffd75e': 'Sarı', '#ff7fb2': 'Pembe', '#b69cff': 'Mor', '#6fb8ff': 'Mavi', '#f0ece0': 'Beyaz' };
const BIZIM_AMB = {
  bayrak: ['Bayrak', 'M5 2h2v1.500h13L16.500 8 20 12.500H7V22H5z'],
  cark: ['Çark', 'M10.500 1.500h3l.500 3 2.300 1 2.500-1.800 2.100 2.100-1.800 2.500 1 2.300 3 .400v3l-3 .500-1 2.300 1.800 2.500-2.100 2.100-2.500-1.800-2.300 1-.500 2.900h-3l-.500-2.900-2.300-1-2.500 1.800-2.100-2.100 1.800-2.500-1-2.300-3-.500v-3l3-.400 1-2.300-1.800-2.500 2.100-2.100 2.500 1.800 2.300-1zM12 8a4 4 0 100 8 4 4 0 000-8z'],
  simsek: ['Şimşek', 'M14 1L4 14h6.500L8.500 23 20 9.500h-7z'],
  kalkan: ['Kalkan', 'M12 1.500l9 3.200V11c0 5.600-3.800 9.800-9 11.500C6.800 20.800 3 16.600 3 11V4.700zM11 6v5H7v2.500h4V19h2v-5.500h4V11h-4V6z'],
  hilal: ['Hilal', 'M15 2.500A10 10 0 1020.500 17 8.300 8.300 0 1115 2.500zM18.500 6l1 2.500 2.500.200-2 1.700.700 2.600-2.200-1.500-2.200 1.500.700-2.600-2-1.700 2.500-.200z'],
  kanat: ['Kanat', 'M12 21l-2.500-6L1 11.500 2 4l7.500 5L12 3l2.500 6L22 4l1 7.500-8.500 3.500z'],
};
const adTemiz = s => String(s ?? '').replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
TARAF.bizim = { ad: 'Askerin', renk: '#8affc8' };
// Askerlerin gemisi ordu düzeyiyle büyür
const BIZIM_TIP = [
  { ad: 'Nöbetçi',  m: 'serce',   govde: 220,  kalkan: 90,   hiz: 78, donus: 2.6, silah: 'ikiz' }, { ad: 'Atmaca', m: 'atmaca', govde: 420, kalkan: 220, hiz: 88, donus: 2.7, silah: 'top' },
  { ad: 'Engerek',  m: 'engerek', govde: 700,  kalkan: 460,  hiz: 92, donus: 2.7, silah: 'lazer' }, { ad: 'Kartal', m: 'kartal', govde: 1200, kalkan: 800, hiz: 90, donus: 2.5, silah: 'plazma' },
  { ad: 'Muhafız',  m: 'muhafiz', govde: 2200, kalkan: 1400, hiz: 72, donus: 1.8, silah: 'agir', taret: 2 } ].map((t, i) => ({ ...t, odul: 0, sv: i }));
function bizimHazirla(d) { // yeni oyunda, kayıt açılınca ve bayrak değişince
  const b = d.bizim, rk = b && BIZIM_RENK[b.renk] ? b.renk : '#8affc8'; if (b) { b.ad = adTemiz(b.ad) || KUR_AD[0]; b.renk = rk; if (!BIZIM_AMB[b.amb]) b.amb = 'bayrak'; b.ordu = sinirla(b.ordu | 0, 1, 5); b.sav ||= {}; if (d.frak) d.frak = null; }
  TARAF.bizim.renk = TARAF.dost.renk = rk; const [r, g, l] = [1, 3, 5].map(i => parseInt(rk.slice(i, i + 2), 16) / 255 * 3.4); LAZER_RENK.bizim = [r, g, l]; LAZER_TARET.bizim = { ...LAZER_TARET.konsor, renk: [r, g, l] }; TIPLER.bizim = BIZIM_TIP.map(t => ({ ...t, boya: rk }));
  if (b) { DIPLO.bizim = { ad: b.ad, lider: 'Sen', yer: 'siginak', not: '' }; TARAF.bizim.ad = `${b.ad} askeri`; } else delete DIPLO.bizim; Harita.bayrak(BIZIM_AMB[b?.amb || 'bayrak'][1]);
}
const ben_ = () => D.bizim ? 'bizim' : D.frak, bizimSay = () => Object.values(D.sahip).filter(v => v == 'ben').length, devriye = () => 2 + D.bizim.ordu;
const savunma = i => (D.sahip[i.id] == 'ben' && D.bizim ? D.bizim.ordu * .07 : 0) + nobetci(i) * .08; // oyuncu uzaktayken saldırının tutma ihtimalini düşürür
const kapaliBolum = () => typeof surgun == 'function' && surgun(); // hikâyede hiçbir gezegenin oyuncuyu almadığı bölüm

function bizimKur(ad, renk, amb) {
  if (D.bizim) { Object.assign(D.bizim, { ad, renk, amb }); bizimHazirla(D); return true; } if (D.frak || D.kredi < KUR_F) return false;
  D.kredi -= KUR_F; D.bizim = { ad, renk, amb, ordu: 1, sav: {}, kur: D.zaman, T: rast(500, 700) }; bizimHazirla(D); dipYaz(D); haber('Diplomasi', `${D.bizim.ad} kuruldu. Lideri sensin.`, 1); bildir(`${D.bizim.ad} kuruldu.`, 'iyi'); return true;
}
function bizimDagit() { const ad = D.bizim.ad; D.bizim = null; bizimHazirla(D); dipYaz(D); for (const g of gemiler) if (g.taraf == 'bizim') gemiSil(g); gemiler = gemiler.filter(g => !g.yok); haber('Diplomasi', `${ad} dağıldı.`, 1); bildir(`${ad} dağıldı. İstasyonların sende kaldı.`, 'uyari'); }

// ---- Savaş ve barış ----
const barisF = t => Math.round(12000 * isKat() * Math.max(0, 1 - (D.zaman - D.bizim.sav[t]) / BARIS_SURE) / 100) * 100; // savaş uzadıkça ucuzlar
function savasIlan(t, onlar) {
  const b = D.bizim; if (!b || b.sav[t]) return; b.sav[t] = Math.max(1, D.zaman); dipYaz(D); if (!onlar) ilisArt(t, -30); const m = onlar ? `${DIPLO[t].ad} sana savaş açtı.` : `${DIPLO[t].ad} ile savaştasın.`; haber('Diplomasi', m, 1); bildir(m, 'kotu'); Ses.cal('alarm'); savasT = Math.min(savasT, 90); gorevDenetle();
}
function savasBitir(t, m) {
  const b = D.bizim; delete b.sav[t]; if (b.yor) delete b.yor[t]; dipYaz(D); for (const g of gemiler) if (g.taraf == t) { g.kin = g.hedef = null; } else if (g.hedef?.taraf == t) g.hedef = null; if (kusatma && D.sahip[kusatma.id] == t) kusatma = null;
  if (savas?.sal == t && D.sahip[savas.hedef.id] == 'ben') { const h = savas.hedef; for (const g of gemiler) if (g.kusat === h) g.kusat = null; savas = null; savasBitti(h, 'Barış imzalandı. Saldırı durdu.', 1); } haber('Diplomasi', m, 1); bildir(m, 'iyi'); gorevDenetle();
}
function barisIste(t) { const f = barisF(t); if (D.kredi < f) return false; D.kredi -= f; ilisArt(t, 12); savasBitir(t, `${DIPLO[t].ad} ile barıştın.`); return true; }
function bizimGun(dt) {
  const b = D.bizim; if (!b) return; if (typeof baristi == 'function' && baristi()) for (const t in b.sav) if (t != 'gorzan') savasBitir(t, `${DIPLO[t].ad} ile barıştın.`); // hikâyenin sonunda bütün ordular barışır
  if ((b.T -= dt) > 0) return; b.T = rast(260, 440); const S = Object.keys(b.sav); for (const t of S) if (!barisF(t) && !b.yor?.[t]) { (b.yor ||= {})[t] = 1; bildir(`${DIPLO[t].ad} savaştan yoruldu. Diplomasi ekranından barışabilirsin.`); return; }
  if (S.length || kapaliBolum() || sakin() || typeof baristi == 'function' && baristi()) return; const L = ORDU.filter(t => D.iliski[t] < -20 && (t != 'gorzan' || bizimSay())); if (L.length && Math.random() < .5) savasIlan(sec(L), 1); // yalnızca arası bozuk olanlar, aynı anda tek savaş
}

// ---- Ekran ----
let bizF = null, dipOnay = '';
const onayli = (k, d) => { if (dipOnay == k) { dipOnay = ''; return true; } dipOnay = k; return false; }; // geri alınması zor işler ikinci basışta olur
const amblemB = (k, c) => `<span class="amb buyuk" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${BIZIM_AMB[k][1]}"/></svg></span>`;
function bizimForm() {
  const b = D.bizim, f = bizF; return `<div class="kutu bizF"><div class="bizU">${amblemB(f.amb, f.renk)}<div><label for="bizAd">Fraksiyonun adı</label><input id="bizAd" type="text" maxlength="20" autocomplete="off" spellcheck="false" value="${adTemiz(f.ad)}"></div></div>
    <div class="renkler tek" role="group" aria-label="Renk">${Object.entries(BIZIM_RENK).map(([r, a]) => `<button data-bizrenk="${r}" aria-pressed="${f.renk == r}" aria-label="${a}" title="${a}" style="background:${r}"></button>`).join('')}</div>
    <div class="renkler tek amblar" role="group" aria-label="Amblem">${Object.entries(BIZIM_AMB).map(([k, [a, p]]) => `<button data-bizamb="${k}" aria-pressed="${f.amb == k}" aria-label="${a}" title="${a}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${p}"/></svg></button>`).join('')}</div>
    <div class="dugmeler"><button data-bizkur="1" ${b || D.kredi >= KUR_F ? '' : 'disabled'}>${b ? 'Değişiklikleri kaydet' : `${para(KUR_F)} krediye kur`}</button><button class="ikinci" data-bizkapa="1">Vazgeç</button></div></div>`;
}
function bizimCiz() {
  const b = D.bizim; if (!b && D.frak) return `<p class="dn bizN">Kendi fraksiyonunu kurmak için önce ${DIPLO[D.frak].ad} üyeliğinden ayrıl.</p>`; if (bizF) return bizimForm();
  if (!b) return `<div class="kutu"><div><h3>Kendi fraksiyonunu kur</h3><p>Kendi bayrağın olur. İstasyonlarını askerlerin korur, vergin dörtte bir artar, savaşa ve barışa sen karar verirsin.</p></div><button data-bizac="1">Bayrağını seç</button></div>`;
  const n = bizimSay(), S = Object.keys(b.sav), u = ORDU_F[b.ordu], v = ISTASYONLAR.reduce((t, i) => t + vergi(i.id), 0);
  return `<div class="kutu bizK" style="--c:${b.renk}">${amblemB(b.amb, b.renk)}<div><h3>${b.ad}</h3><p>${n ? `${n} istasyonun var. Vergiden dakikada ${para(v)} kredi geliyor.` : 'Henüz istasyonun yok. Birini kuşatıp ele geçirirsen bayrağın orada dalgalanır.'}${S.length ? ` ${veli(S.map(t => DIPLO[t].ad))} ile savaştasın.` : ''}</p><p>Ordu düzeyin ${b.ordu}. İstasyonlarında ${devriye()} ${BIZIM_TIP[b.ordu - 1].ad} devriye gezer.</p></div>
    <div class="dugmeler">${u ? `<button data-bizordu="1" ${D.kredi >= u ? '' : 'disabled'}>Orduyu ${para(u)} krediye büyüt</button>` : ''}<button class="ikinci" data-bizac="1">Bayrağı değiştir</button><button class="${dipOnay == 'dagit' ? 'tehlike' : 'ikinci'}" data-bizdagit="1">${dipOnay == 'dagit' ? 'Evet, dağıt' : 'Fraksiyonu dağıt'}</button></div></div>`;
}
function bizimDugme(t) { // fraksiyonun ayrıntısındaki savaş ve barış düğmesi
  const b = D.bizim; if (!b || !ORDU.includes(t)) return ''; if (b.sav[t]) { const f = barisF(t); return `<button data-bizbaris="${t}" ${D.kredi >= f ? '' : 'disabled'}>${f ? `${para(f)} krediye barış yap` : 'Barış yap'}</button>`; }
  return `<button class="${dipOnay == 'sav' + t ? 'tehlike' : 'ikinci'}" data-bizsavas="${t}">${dipOnay == 'sav' + t ? 'Evet, savaş ilan et' : 'Savaş ilan et'}</button>`;
}
function bizimEylem(d) { // 1 işlem, 2 yalnızca görünüm
  if (!d.bizdagit && !d.bizsavas) dipOnay = '';
  if (d.bizac) { bizF = D.bizim ? { ...D.bizim } : { ad: sec(KUR_AD), renk: '#8affc8', amb: 'bayrak' }; return 2; } if (d.bizkapa) { bizF = null; return 2; } if (d.bizrenk) { bizF.renk = d.bizrenk; return 2; } if (d.bizamb) { bizF.amb = d.bizamb; return 2; }
  if (d.bizkur) { if (!bizF || !bizimKur(adTemiz(bizF.ad) || KUR_AD[0], bizF.renk, bizF.amb)) return 2; bizF = null; return 1; }
  if (d.bizordu) { const b = D.bizim, u = ORDU_F[b.ordu]; if (!u || D.kredi < u) return 2; D.kredi -= u; b.ordu++; return 1; } if (d.bizdagit) { if (!onayli('dagit')) return 2; bizimDagit(); return 1; }
  if (d.bizsavas) { if (!onayli('sav' + d.bizsavas)) return 2; savasIlan(d.bizsavas); return 1; } if (d.bizbaris) return barisIste(d.bizbaris) ? 1 : 2; return 0;
}
document.addEventListener('input', e => { if (e.target.id == 'bizAd' && bizF) bizF.ad = e.target.value; });
