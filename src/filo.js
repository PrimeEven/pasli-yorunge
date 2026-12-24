// ---------- Filo: dışarıdaki gemiler, emirler ve ticaret seferleri ----------
// f.is: aktif, koruma, hangar, yagma, ticaret, gel (oyuncuya geliyor), nobet (bir yeri koruyor), don (hangara dönüyor)
// Dışarıdaki gemilerin yeri f.x ve f.y içinde kaydedilir. Uzaktayken yalnızca konumları ilerler, yaklaşınca gemileri çıkar
const DISARI = { yagma: 1, ticaret: 1, gel: 1, nobet: 1, don: 1 }, KORUMA_ENCOK = 3, filG = {}; // filG: dışarıdakilerin o an çizilen gemileri
// Yağma bölgeleri, BOLGELER ile aynı sırada. kat: gelir çarpanı, risk: hasarlı dönme çarpanı
const YAGMA_YER = [{ de: 'Kızıl Kuşak\'ta', kat: 1, risk: 1 }, { de: 'Kemik Tarlası\'nda', kat: 1.25, risk: 1.6 }, { de: 'Kara Bulutsu\'da', kat: 1.6, risk: 2.4 }];
const TIC_PAY = .2, TIC_BEKLE = 12, TIC_YARDIM = 80; // tayfanın kârdan payı, limanda geçen süre, saldırıda yetişmek için verilen süre
const EMIR = { serbest: ['Serbest', 'Yakındaki düşmanlara kendileri saldırır.'], hedef: ['Hedefime saldır', 'Kilitlendiğin düşmana birlikte saldırırlar.'], yakin: ['Yanımda kal', 'Yalnızca dibine giren düşmana ateş ederler.'] };

const filoBul = id => D.filo.find(f => f.id == id), tanim = f => typeof gemiTanim == 'function' ? gemiTanim(f) : GEMILER[f.g], filoAd = f => tanim(f).ad;
const pilotlu = f => rolGuc(f, 'pilot') > 0, emirli = f => f.oy != 'elci' && f.is != 'aktif' && pilotlu(f), saglam = f => f.govde > ozellik(f).govde * .25; // hikâyenin geçici gemisi emir almaz
const korumaSay = () => D.filo.filter(f => f.is == 'koruma' || f.is == 'gel').length, disarida = () => D.filo.filter(f => DISARI[f.is]);
const yagmada = f => f.is == 'yagma' && uzak(f, BOLGELER[f.bl]) < BOLGELER[f.bl].r, yagmaKat = f => YAGMA_YER[f.bl || 0].kat, yagmaRisk = f => YAGMA_YER[f.bl || 0].risk;
const filG_ = f => { const g = filG[f.id]; return g && !g.yok ? g : null; };
function filoHazirla(d) { // eski kayıtlarda yağmadaki gemilerin yeri yoktu
  for (const f of d.filo) if (DISARI[f.is] && !(isFinite(f.x) && isFinite(f.y))) { const b = BOLGELER[f.bl ??= 0]; f.x = b.x; f.y = b.y; f.is = 'yagma'; f.tic = null; }
  if (!EMIR[d.femir]) d.femir = 'serbest';
}

// ---- Emirler ----
function filoCik(f, p) { if (!DISARI[f.is]) { const g = gemiler.find(q => q.dost === f && !q.yok), y = g || p; f.x = y.x; f.y = y.y; if (g) { f.govde = g.govde; g.uz = 1; filG[f.id] = g; } } if (f.tic) ticBirak(f); f.hx = undefined; }
function filoEmir(f, is, ek) { // gemi neredeyse oradan yola çıkar
  if (!f || !emirli(f) || is != 'don' && !saglam(f) || is == 'gel' && (elcide() || korumaSay() >= KORUMA_ENCOK)) return false; const p = f.is == 'hangar' && durum != 'liman' ? SIGINAK : ben;
  filoCik(f, p); f.is = is; Object.assign(f, ek); siralaF(); return true;
}
function siralaF() { let i = 0; for (const g of gemiler) if (g.dost && !g.uz && !g.yok) g.sira = i++; }
function filoKatil(f, g) { f.is = 'koruma'; if (g) { delete filG[f.id]; g.uz = 0; g.nokta = null; } else gemiler.push(dostGemi(f, f.x, f.y, ben.a)); siralaF(); bildir(`${filoAd(f)} yanına geldi.`, 'iyi'); Ses.cal('kilit'); }
function filoSiginak(f) { const g = filG_(f); if (g) { f.govde = g.govde; gemiSil(g); } delete filG[f.id]; f.is = 'hangar'; bildir(`${filoAd(f)} hangara vardı.`); }
const sabitYol = () => hedefYol && !hedefYol.gen && !hedefYol.byk && !hedefYol.filo && hedefYol !== SIGINAK && hedefYol !== kuyruklu ? hedefYol : null; // nöbete yalnızca yerinde duran bir noktaya gidilir
const nobetAd = () => { const i = yakinIst(); return uzak(i, ben) < 700 ? i.yer : bolge()?.ad || 'Açık uzay'; };

// ---- Yol ----
const RAST_YER = (f, x, y, r) => { if (f.hx === undefined || uzak(f, { x: f.hx, y: f.hy }) < 25) { const a = rast(0, TAU), q = r * Math.sqrt(Math.random()); f.hx = x + Math.cos(a) * q; f.hy = y + Math.sin(a) * q; } return { x: f.hx, y: f.hy }; };
function filoHedef(f) {
  if (f.is == 'gel') return ben; if (f.is == 'don') return SIGINAK; if (f.is == 'yagma') { const b = BOLGELER[f.bl]; return RAST_YER(f, b.x, b.y, b.r * .7); }
  if (f.is == 'ticaret') { const t = f.tic; return istById(t.fz == 'git' ? t.b : t.a); } return uzak(f, f.nok) < 170 ? RAST_YER(f, f.nok.x, f.nok.y, 130) : f.nok;
}
const filoYerde = f => f.is == 'yagma' ? yagmada(f) : f.is == 'nobet' && uzak(f, f.nok) < 200;
const ticHiz = f => ozellik(f).hiz * .65, filoHiz = f => f.is == 'ticaret' ? ticHiz(f) : ozellik(f).hiz * (filoYerde(f) ? .5 : 4.5);
function filoGun(dt) {
  if (ben.yok) return;
  for (const f of D.filo) {
    if (!DISARI[f.is]) { if (f.tic) f.tic = null; continue; } let g = filG_(f); if (g) { f.x = g.x; f.y = g.y; f.govde = g.govde; }
    const dur = f.is == 'ticaret' && ticGun(f, dt); if (!DISARI[f.is]) continue; const h = filoHedef(f), d = uzak(f, h); g = filG_(f);
    if (!g && !dur && d > 1) { const l = Math.min(d, filoHiz(f) * dt); f.x += (h.x - f.x) / d * l; f.y += (h.y - f.y) / d * l; }
    if (f.is == 'gel' && !elcide() && durum == 'ucus' && !hizliYol && d < (g ? 90 : 60)) { filoKatil(f, g); continue; } if (f.is == 'don' && d < 45) { filoSiginak(f); continue; }
    if (!g && durum == 'ucus' && !hizliYol && uzak(f, ben) < 600 && gemiler.length < 46) { filG[f.id] = g = dostGemi(f, f.x, f.y, Math.atan2(h.y - f.y, h.x - f.x), { uz: 1 }); gemiler.push(g); }
  }
  filoRota();
}
function filoGez(g, dt) { // yakındayken çizilen, ama oyuncunun yanında uçmayan gemi
  const f = g.dost, t = f.tic, h = filoHedef(f), d = uzak(g, h); if (t && (t.t > 0 || t.sl > 0)) return sur(g, g.a + .5, .2, dt);
  sur(g, Math.atan2(h.y - g.y, h.x - g.x), f.is == 'gel' || f.is == 'don' ? 1.5 : f.is == 'ticaret' ? .8 : filoYerde(f) ? .6 : 1.2, dt);
}
function filoDusman(g, en) { // yanındaki gemiler hangi düşmana saldıracak
  if (g.uz || D.femir == 'serbest') return en; if (D.femir == 'hedef') return hedefG && !hedefG.yok && dusman(hedefG, ben) && uzak(hedefG, ben) < 460 ? hedefG : en; return en && uzak(en, ben) < 110 ? en : null;
}
const nobetci = i => D.filo.filter(f => f.is == 'nobet' && uzak(f, i) < 500).length;

// ---- Ticaret seferleri ----
// Gemi a limanından mal alır, b limanında satar, dönüp yeniden yükler. Mal parası senden çıkar, satış sana gelir
const ticGir = i => girilir(i.id) && (!i.vip || D.vip || D.sahip.aurea == 'ben'), malEtki = (m, n) => n * .0035 * (1 + MALLAR[m].baz / 170) / 2;
const ticSure = (f, a, b) => uzak(a, b) / ticHiz(f) + TIC_BEKLE, ticAl = (i, m, n) => Math.ceil(fiyat(i, m) * (1 + Math.min(.4, malEtki(m, n))) * n), ticSat = (i, m, n) => Math.floor(satis(i, m) * (1 - Math.min(.225, malEtki(m, n))) * n);
const ticUcret = (f, a, b) => Math.round(yagmaTaban(f) * ticSure(f, a, b) * 2 / 60 * 1.25); // malın kârına ek taşıma ücreti, büyük gemi çok alır
function ticHesap(f, a, m, b) { // ambarı doldurmak fiyatı bozuyorsa daha azını alır
  let en = null; const yuk = ozellik(f).yuk, u = ticUcret(f, a, b); for (const o of [.25, .5, .75, 1]) { const n = Math.max(1, Math.floor(yuk * o)), mly = ticAl(a, m, n); if (mly > D.kredi) break; const k = ticSat(b, m, n) - mly, kar = Math.round(k > 0 ? k * (1 - TIC_PAY) : k); if (kar > 0 && (!en || kar > en.kar)) en = { m, b: b.id, n, mly, kar }; }
  return en && { ...en, kar: en.kar + u, sn: ticSure(f, a, b) * 2 };
}
const seferBul = (f, a) => ISTASYONLAR.filter(b => b !== a && ticGir(b)).map(b => Object.keys(MALLAR).map(m => ticHesap(f, a, m, b)).filter(Boolean).sort((p, q) => q.kar - p.kar)[0]).filter(Boolean).sort((p, q) => q.kar / q.sn - p.kar / p.sn).slice(0, 3);
function ticBasla(f, a, m, b) { const h = ticHesap(f, a, m, istById(b)); if (!h || !emirli(f) || !saglam(f)) return false; filoCik(f, a); f.x = a.x; f.y = a.y; f.is = 'ticaret'; f.tic = { a: a.id, b, m, n: 0, mly: 0, fz: 'yuk', t: 0, kar: 0, say: 0, bos: 0 }; const g = filG_(f); if (g) { gemiSil(g); delete filG[f.id]; } siralaF(); return ticYukle(f); }
function ticYukle(f) {
  const t = f.tic, a = istById(t.a), b = istById(t.b); let h = ticGir(a) && ticGir(b) && ticHesap(f, a, t.m, b); if (!h && ticGir(a) && (h = seferBul(f, a)[0])) { t.m = h.m; t.b = h.b; if (t.say) bildir(`${filoAd(f)} daha kârlı bir sefer buldu. ${istById(h.b).yer} limanına ${kucukAd(h.m)} taşıyacak.`); } // fiyat bozulunca mal ya da liman değiştirir
  if (!h) { t.t = 25; if (++t.bos > 3) { bildir(`${filoAd(f)} ${a.yer} limanında kârlı sefer bulamadı. Hangara dönüyor.`, 'uyari'); filoEmir(f, 'don'); } return false; }
  D.kredi -= h.mly; oynat(a, t.m, h.n / 2); Object.assign(t, { n: h.n, mly: h.mly, fz: 'git', t: TIC_BEKLE, bos: 0, pusu: t.say && Math.random() < ticRisk(f) ? rast(.25, .7) : 0 }); return true;
}
function ticVardi(f) {
  const t = f.tic, b = istById(t.b); if (!ticGir(b)) { t.t = 25; if (++t.bos > 3) { bildir(`${b.yer} ticaret gemini içeri almadı. Yükü deponda.`, 'uyari'); filoEmir(f, 'don'); } return; }
  const s = ticSat(b, t.m, t.n), k = s - t.mly, pay = k > 0 ? Math.round(k * TIC_PAY) : 0, u = ticUcret(f, istById(t.a), b), net = k - pay + u; D.kredi += s - pay + u; oynat(b, t.m, -t.n / 2); malGeldi(b, t.m, t.n); ilisArt(D.sahip[b.id], 1);
  t.kar += net; t.say++; bildir(`${filoAd(f)}, ${b.yer} limanında ${t.n} ${kucukAd(t.m)} sattı. ${net < 0 ? `${para(-net)} kredi zarar etti.` : `${para(net)} kredi kazandın.`}`, net < 0 ? 'uyari' : 'iyi'); Object.assign(t, { n: 0, mly: 0, fz: 'don', t: TIC_BEKLE, bos: 0 });
}
function ticBirak(f) { const t = f.tic; if (t.n) D.depo[t.m] = (D.depo[t.m] || 0) + t.n; f.tic = null; } // yarım kalan yük sığınaktaki depoya gider
const ticGuc = f => Math.min(.5, gemiDuzey(f.g) * .035 + rolGuc(f, 'nisanci') * .03 + rolGuc(f, 'pilot') * .02);
function ticRisk(f) { const a = istById(f.tic.a), b = istById(f.tic.b), l = uzak(a, b), kot = BOLGELER.some(q => { const u = sinirla(((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / (l * l), 0, 1); return Math.hypot(a.x + (b.x - a.x) * u - q.x, a.y + (b.y - a.y) * u - q.y) < q.r; }); return (kot ? .2 : .09) * (1 - ticGuc(f)); }
const pusucu = f => gemiler.filter(g => g.tic === f.id && !g.yok);
function ticGun(f, dt) { // true dönerse gemi yerinde durur
  const t = f.tic, g = filG_(f);
  if (t.sl) {
    if (g) { if (!t.can) { t.can = 1; for (let i = 0; i < 2 + (gemiDuzey(f.g) > 4); i++) { const a = rast(0, TAU); gemiler.push(gemiEkle('haydut', seviyeTip('haydut', Math.max(0, gemiDuzey(f.g) - 1)), g.x + Math.cos(a) * 110, g.y + Math.sin(a) * 110, a + Math.PI, { kin: g, tic: f.id })); } } else if (!pusucu(f).length) { t.sl = t.can = 0; bildir(`${filoAd(f)} kurtuldu. Yoluna devam ediyor.`, 'iyi'); Ses.cal('al'); } return true; }
    if ((t.sl -= dt) > 0) return true; t.sl = t.can = 0; if (Math.random() < .4 + ticGuc(f)) { bildir(`${filoAd(f)} saldırıyı kendi başına atlattı.`, 'iyi'); return false; }
    haber(yakinIst(f).yer, `Haydutlar ${filoAd(f)} gemini soydu. ${t.n} ${kucukAd(t.m)} gitti.`, 1); bildir(`Haydutlar ${filoAd(f)} gemini soydu. Hasarlı halde hangara dönüyor.`, 'kotu'); t.n = 0; f.govde = Math.min(f.govde, Math.round(ozellik(f).govde * .3)); filoEmir(f, 'don'); return false;
  }
  if (t.t > 0) { t.t -= dt; return true; } if (t.fz == 'yuk') return !ticYukle(f);
  const h = filoHedef(f), d = uzak(f, h); if (t.fz == 'git' && t.pusu && 1 - d / uzak(istById(t.a), h) > t.pusu) { t.pusu = 0; t.sl = TIC_YARDIM; bildir(`${filoAd(f)} ${h.yer} yolunda saldırıya uğradı. Yetişirsen kurtarırsın.`, 'kotu'); Ses.cal('alarm'); return true; }
  if (d < 45) { if (t.fz == 'git') ticVardi(f); else { t.fz = 'yuk'; } return true; } return false;
}

// ---- Haritadaki işaretler ----
const filoN = {}, filoNok = f => filoN[f.id] ||= { filo: f.id, nokta: 1, get renk() { return TARAF.dost.renk; }, get f() { return filoBul(f.id); }, get ad() { return this.f ? filoAd(this.f) : ''; }, get x() { return this.f?.x ?? 0; }, get y() { return this.f?.y ?? 0; }, get not() { return this.f ? filoDurum(this.f) : ''; } };
const filoNoklar = () => disarida().map(filoNok);
function filoRota() { if (hedefYol?.filo && !DISARI[filoBul(hedefYol.filo)?.is]) hedefYol = null; }

// ---- Ekran: uçarken Filo ekranı, limanda Filo sekmesi ----
let ticAc = null;
function filoDurum(f) {
  const t = f.tic; if (f.is == 'yagma') return yagmada(f) ? `${YAGMA_YER[f.bl].de} yağmada` : `${BOLGELER[f.bl].ad} yolunda`; if (f.is == 'nobet') return filoYerde(f) ? `${f.nok.ad} çevresinde nöbette` : `${f.nok.ad} yolunda`;
  if (f.is == 'ticaret') return t.sl ? 'Saldırı altında' : t.t > 0 || t.fz == 'yuk' ? `${istById(t.fz == 'don' ? t.b : t.a).yer} limanında` : t.fz == 'git' ? `${istById(t.b).yer} yolunda, ${t.n} ${kucukAd(t.m)} taşıyor` : `${istById(t.a).yer} limanına dönüyor`;
  return { aktif: 'Sen kullanıyorsun', koruma: 'Yanında uçuyor', hangar: 'Hangarda', gel: 'Sana geliyor', don: 'Hangara dönüyor' }[f.is];
}
const dg = (veri, id, ad, acik = true, ana) => `<button class="${ana ? '' : 'ikinci'}" data-${veri}="${id}" ${acik ? '' : 'disabled'}>${ad}</button>`;
function filoDugme(f) { // dışarıdaki ya da yanındaki gemiye verilebilecek emirler
  if (!emirli(f)) return ''; const y = durum != 'liman' && sabitYol(), k = f.is == 'koruma', L = [];
  if (!k && f.is != 'gel') L.push(dg('fgel', f.id, 'Yanıma çağır', !elcide() && korumaSay() < KORUMA_ENCOK && saglam(f), 1)); if (f.is != 'yagma') L.push(dg('fyagma', f.id, 'Yağmaya yolla', saglam(f)));
  if (k && durum != 'liman') L.push(dg('fbekle', f.id, 'Burada beklet')); if (y && f.is != 'hangar' && !(f.is == 'nobet' && f.nok.ad == y.ad)) L.push(dg('fnobet', f.id, y.ad == 'İşaret' ? 'İşarete yolla' : `${y.yer || y.ad} nöbetine yolla`, saglam(f)));
  if (DISARI[f.is] && durum != 'liman' && hedefYol !== filoNok(f)) L.push(dg('frota', f.id, 'Rota çiz')); if (f.is != 'hangar' && f.is != 'don' && !(k && durum == 'liman')) L.push(dg('fdon', f.id, 'Hangara yolla')); return L.join('');
}
const yagmaSec = f => f.is == 'yagma' ? `<select data-yer="${f.id}" aria-label="Yağma bölgesi">${BOLGELER.map((b, i) => `<option value="${i}" ${i == f.bl ? 'selected' : ''}>${b.ad}, dakikada ${para(yagmaTaban(f) * YAGMA_YER[i].kat)}</option>`).join('')}</select>` : '';
const ticNot = f => f.tic?.say ? ` ${f.tic.say} seferde ${para(f.tic.kar)} kredi kazandırdı.` : '';
function filoKart(f) {
  const o = ozellik(f), p = Math.max(1, Math.round(f.govde / o.govde * 100)); return `<article><img src="${Sahne.gemiResim(tanim(f).m, f.boya, f.alev)}" alt=""><h3>${filoAd(f)}</h3><p${f.tic?.sl ? ' class="aranan"' : ''}>${filoDurum(f)}. Gövde %${p}.${saglam(f) ? '' : ' Önce bir limanda onarman gerek.'}${ticNot(f)}</p>${yagmaSec(f)}<div class="dugmeler">${filoDugme(f)}</div></article>`;
}
function filoCiz() {
  const K = D.filo.filter(f => f.is == 'koruma'), S = disarida(), H = D.filo.filter(f => f.is == 'hangar' && emirli(f)), grup = L => `<div class="gemiler genis">${L.map(filoKart).join('')}</div>`;
  return `<h3 class="ara">Yanındakiler <small>${K.length} / ${KORUMA_ENCOK}</small></h3>${K.length ? `<div class="adet" role="group" aria-label="Yanındakilere emir ver">${Object.entries(EMIR).map(([k, [a]]) => `<button data-femir="${k}" aria-pressed="${D.femir == k}">${a}</button>`).join('')}</div><p class="dipnot">${EMIR[D.femir][1]}</p>${grup(K)}` : '<p class="bos">Yanında uçan gemi yok.</p>'}
  ${S.length ? `<h3 class="ara">Görevdekiler</h3>${grup(S)}` : ''}${H.length ? `<h3 class="ara">Hangardakiler</h3>${grup(H)}` : ''}${S.length || H.length || K.length ? '' : '<p class="bos">Limandaki Filo sekmesinden bir gemine pilot ata, buradan emir verebilirsin.</p>'}`;
}
function seferSec(f, a) { // limandaki Filo sekmesinde, geminin kartının içinde
  if (ticAc != f.id) return ''; const L = seferBul(f, a);
  return `<div class="tics">${L.map(s => `<div><span><b>${s.n} ${kucukAd(s.m)}, ${istById(s.b).yer}</b><small>${para(s.mly)} krediye yükler. Gidiş dönüş ${dakika(s.sn)}.</small></span><button data-tic="${f.id}.${s.m}.${s.b}">${para(s.kar)} kazandırır</button></div>`).join('') || '<p>Buradan kârlı sefer yok ya da paran yetmiyor.</p>'}${L.length ? '<p>Sen durdurana kadar sefere devam eder, kâr biterse mal değiştirir. Yolda haydutlar saldırabilir.</p>' : ''}</div>`;
}
function filoEylem(d, yer) { // 1 işlem, 2 yalnızca görünüm
  if (d.femir) { D.femir = d.femir; return 1; } if (d.fgel) return filoEmir(filoBul(d.fgel), 'gel') ? 1 : 2; if (d.fdon) return filoEmir(filoBul(d.fdon), 'don') ? 1 : 2;
  if (d.fyagma) { const f = filoBul(d.fyagma), p = f.is == 'hangar' && durum != 'liman' ? SIGINAK : DISARI[f.is] ? f : ben, bl = sabitYol() ? BOLGELER.findIndex(b => uzak(b, hedefYol) < b.r) : -1; return filoEmir(f, 'yagma', { bl: bl >= 0 ? bl : BOLGELER.indexOf(BOLGELER.reduce((a, b) => uzak(a, p) < uzak(b, p) ? a : b)) }) ? 1 : 2; }
  if (d.fbekle) return filoEmir(filoBul(d.fbekle), 'nobet', { nok: { x: ben.x, y: ben.y, ad: nobetAd() } }) ? 1 : 2; if (d.fnobet) { const y = sabitYol(); return y && filoEmir(filoBul(d.fnobet), 'nobet', { nok: { x: y.x, y: y.y, ad: y.yer || y.ad } }) ? 1 : 2; }
  if (d.frota) { hedefYol = filoNok(filoBul(d.frota)); return 2; } if (d.ticac) { ticAc = ticAc == d.ticac ? null : +d.ticac; return 2; }
  if (d.tic) { const [id, m, b] = d.tic.split('.'); ticAc = null; return ticBasla(filoBul(id), yer, m, b) ? 1 : 2; } return 0;
}
function yagmaTasi(id, bl) { const f = filoBul(id); if (f?.is != 'yagma' || !BOLGELER[bl]) return; f.bl = +bl; f.hx = undefined; }
