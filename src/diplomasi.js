// ---------- Diplomasi: savaş ve barış, ilişkiler, generaller ve görevleri ----------
// il: başlangıç ilişkisi. Olmayanlarla ilişki sayıyla tutulmaz, davranışları sabittir. yer: liderin limanı
const DIPLO = {
  asker:  { ad: 'Dünya Ordusu', lider: 'Mareşal Toren Halvek', yer: 'karakol', il: 5, uye: 1, not: 'Dünya çevresini korurlar. Kurallara uyanı severler.' },
  birlik: { ad: 'Mars Birliği', lider: 'Başkan Sorra Venn', yer: 'mars', il: 0, uye: 1, not: FRAK.birlik.not },
  konsor: { ad: 'Halka Konsorsiyumu', lider: 'Direktör Ilmar Quess', yer: 'jupiter', il: 0, uye: 1, not: FRAK.konsor.not },
  gorzan: { ad: 'Gorzan', lider: 'Han Gorgath', yer: 'gorza', il: -40, uye: 1, not: 'Saldırgan bir uzaylı ırkı. Haraç verene dokunmazlar, gerisini av sayarlar.' },
  parali: { ad: 'Aurea', lider: 'Lord Vaelith', yer: 'aurea', il: -10, not: 'Temiz havayı parayla satarlar. Dışarıdan kimseyi aralarına almazlar.' },
  uzayli: { ad: 'Pasifistler', lider: 'Bilge Oune', yer: 'uzayli', il: 10, not: 'Savaşı çok önce bırakmış bir uzaylı ırkı. Kimseye saldırmazlar, bölgelerinde silahlar çalışmaz.' },
  mafya:  { ad: 'Mafya', lider: 'Baron Ozrik', yer: 'kacak', not: 'Zifir onların. Sen saldırmazsan onlar da saldırmaz.' },
  korsan: { ad: 'Korsanlar', lider: 'Gece Ana', yer: 'korsan', not: 'Skarn dışında önlerine gelene saldırırlar. Üç elebaşı kendi bölgelerinde dolaşır.' },
};
const ORDU = ['asker', 'birlik', 'konsor', 'gorzan'], SIVIL = { sivil: 1, tuccar: 1, yolcu: 1 };
const GENLER = Object.entries({ asker: ['Kravos', 'Tyrrek', 'Vandrel'], birlik: ['Ostrak', 'Zhurin', 'Malgren'], konsor: ['Okhar', 'Serrakis', 'Lindrax'], gorzan: ['Brakka', 'Urzhul', 'Dromak'], parali: ['Yorvek', 'Cassian'] })
  .flatMap(([t, L]) => L.map(ad => ({ k: ad.toLowerCase(), t, ad: `General ${ad}` })));
const OUNE = { k: 'oune', t: 'uzayli', ad: DIPLO.uzayli.lider }, genBul = k => k == 'oune' ? OUNE : GENLER.find(q => q.k == k);
const GEN_DOGUS = 600, KIN = -25, GEN_KIN = -50; // düşen general kaç saniyede döner, Gorzan ve generaller hangi ilişkiden sonra saldırır
// Savaşların tamamı burada değişir. Korsanlar herkesle savaşta, pasifistler ve mafya herkesle barıştadır
const CIFT = [['asker', 'birlik'], ['asker', 'konsor'], ['birlik', 'konsor'], ['asker', 'gorzan'], ['birlik', 'gorzan'], ['konsor', 'gorzan'], ['gorzan', 'parali']], DIP0 = { 'birlik-konsor': 1, 'asker-gorzan': 1, 'konsor-gorzan': 1 };

const dipM = {}, genG = {}; // savaş tablosu ve generallerin o an çizilen gemileri
function dipYaz(d) { for (const t in dipM) delete dipM[t]; for (const [a, b] of CIFT) if (d.dip[`${a}-${b}`]) { (dipM[a] ||= {})[b] = 1; (dipM[b] ||= {})[a] = 1; } for (const t in d.bizim?.sav) { (dipM.bizim ||= {})[t] = 1; (dipM[t] ||= {}).bizim = 1; } }
function dipHazirla(d) { // yeni oyunu ve eski kayıtları tamamlar
  const ilk = !d.iliski; d.iliski ||= {}; for (const t in DIPLO) if (DIPLO[t].il !== undefined) d.iliski[t] ??= DIPLO[t].il; if (ilk && d.frak) d.iliski[d.frak] = 40;
  d.dip ||= { ...DIP0 }; d.gen ||= {}; for (const q of GENLER) if (!d.gen[q.k]) { const s = d.gen[q.k] = { x: 0, y: 0, il: q.t == 'gorzan' ? -20 : 0, ol: 0, bek: 0 }; genHedef(q, s, d); s.x = s.hx; s.y = s.hy; } dipYaz(d);
}
const savasta = (a, b) => a != b && (!!dipM[a]?.[b] || (a == 'korsan' || b == 'korsan') && ![a, b].some(t => t == 'mafya' || t == 'uzayli'));
const rakip = t => !!dipM[ben_()]?.[t], kinli = t => t == 'gorzan' && D.frak != t && D.iliski.gorzan <= KIN; // Gorzan ilişki düzelene kadar görünce saldırır
const genKin = g => !!g.gen && D.frak != g.taraf && D.gen[g.gen].il <= GEN_KIN;
const ilisAd = n => n >= 60 ? 'Dost' : n >= 25 ? 'İyi' : n > -25 ? 'Nötr' : n > -60 ? 'Soğuk' : 'Düşman';
function ilisArt(t, n) { const e = D.iliski[t]; if (e === undefined || !n) return; const k = kinli(t); D.iliski[t] = sinirla(e + n, -80, 100); if (k && !kinli(t)) { bildir('Gorzan artık sana saldırmıyor.', 'iyi'); for (const g of gemiler) if (g.taraf == t && g.kin === ben) g.kin = null; } else if (!k && kinli(t)) bildir('Gorzan seni düşman saydı.', 'kotu'); }
function genIlis(k, n) { const s = D.gen[k]; if (s) s.il = sinirla(s.il + n, -100, 100); }

// ---- Savaş ilanı ve barış ----
const ikiAd = (a, b) => `${DIPLO[a].ad} ile ${DIPLO[b].ad}`, ciftBul = (a, b) => CIFT.find(c => c.includes(a) && c.includes(b))?.join('-');
function savasAc(a, b) { const k = ciftBul(a, b); if (!k || D.dip[k]) return; D.dip[k] = 1; dipYaz(D); const m = `${ikiAd(a, b)} arasında savaş çıktı.`, f = D.frak == a || D.frak == b; haber('Diplomasi', m, f); bildir(m, f ? 'kotu' : 'uyari'); if (f) gorevDenetle(); }
function barisYap(a, b, benim) {
  const k = ciftBul(a, b); if (!k || !D.dip[k]) return; delete D.dip[k]; dipYaz(D); const m = `${ikiAd(a, b)} barıştı.`; haber('Diplomasi', benim ? `${m} Elçiyi sen götürdün.` : m, benim); bildir(m, 'iyi');
  for (const g of gemiler) if (g.taraf == a || g.taraf == b) { if (g.kin?.taraf == a || g.kin?.taraf == b) g.kin = null; g.hedef = null; }
  const s = savas; if (s && [a, b].includes(s.sal) && [a, b].includes(D.sahip[s.hedef.id])) { for (const g of gemiler) if (g.kusat === s.hedef) g.kusat = null; savas = null; savasBitti(s.hedef, 'Barış imzalandı. Saldırı durdu.'); } gorevDenetle();
}
function dipGun(dt) {
  genGun(dt); const g = D.gg; if (g?.tur == 'kesif' && durum == 'ucus' && uzak(ben, g) < 260) gorevBitti();
  if (D.hedef < 4 || (D.dipT -= dt) > 0) return; D.dipT = rast(260, 460); const S = CIFT.filter(c => D.dip[c.join('-')]), B = CIFT.filter(c => !D.dip[c.join('-')]);
  if (S.length > 3 || S.length > 2 && Math.random() < .5) { const L = S.filter(c => !(savas && c.includes(savas.sal) && c.includes(D.sahip[savas.hedef.id]))); if (L.length) barisYap(...sec(L)); }
  else { const L = B.flatMap(c => c.includes('gorzan') ? [c, c, c] : baristi() ? [] : [c]); if (L.length) savasAc(...sec(L)); } // savaşı en çok Gorzan çıkarır
}

// ---- Generaller: uzaktayken yalnızca konumları ilerler, yaklaşınca gemileri çıkar ----
function genHedef(q, s, d = D) { // kendi limanları arasında dolaşır, savaştaysa arada düşman limanına sokulur
  const i0 = istById(DIPLO[q.t].yer), biz = ISTASYONLAR.filter(i => d.sahip[i.id] == q.t), cephe = LEGAL.filter(i => dipM[q.t]?.[d.sahip[i.id]] && (q.t != 'gorzan' || i.id != 'dunya' && i.id != 'ay')), on = cephe.length && Math.random() < (q.t == 'gorzan' ? .5 : .25);
  const i = on ? sec(cephe) : biz.length ? sec(biz) : i0, a = rast(0, TAU), r = on ? rast(380, 520) : q.t == 'parali' ? rast(200, 480) : rast(110, 260); s.hx = i.x + Math.cos(a) * r; s.hy = i.y + Math.sin(a) * r;
}
function genVardi(q, s) { if (Math.hypot(s.hx - s.x, s.hy - s.y) > 45) return false; if (!s.bek) s.bek = D.zaman + rast(40, 90); else if (D.zaman > s.bek) { s.bek = 0; genHedef(q, s); } return true; }
function genGun(dt) {
  for (const q of GENLER) {
    const s = D.gen[q.k], g = genG[q.k];
    if (s.ol) { const i = istById(DIPLO[q.t].yer); if (D.zaman - s.ol > GEN_DOGUS && uzak(i, ben) > 800) { s.ol = 0; s.bek = 0; s.x = i.x + 60; s.y = i.y + 60; genHedef(q, s); haber(i.yer, `${q.ad} yeniden göreve döndü.`); } continue; }
    if (g && !g.yok) { s.x = g.x; s.y = g.y; continue; }
    if (!genVardi(q, s)) { const l = Math.hypot(s.hx - s.x, s.hy - s.y); s.x += (s.hx - s.x) / l * 34 * dt; s.y += (s.hy - s.y) / l * 34 * dt; }
    if (uzak(s, ben) < 640 && durum == 'ucus' && gemiler.length < 46) { const b = genKur(q, s.x, s.y); gemiler.push(b); for (let i = 0; i < 2 + (gemiDuzey() > 3); i++) gemiler.push(gemiEkle(q.t, q.t == 'parali' ? sec(TIPLER.parali.slice(1, 3)) : seviyeTip(q.t), s.x - 16 - i * 9, s.y + (i % 2 ? -18 : 18), b.a, { lider: b, sira: i })); }
  }
}
function genKur(q, x, y, ek = {}) { const L = TIPLER[q.t], s = D.gen[q.k], g = gemiEkle(q.t, L[Math.min(L.length - 1, 1 + (gemiDuzey() / 2 | 0))], x, y, Math.atan2(s.hy - y, s.hx - x), { ...ek, gen: q.k }); s.x = x; s.y = y; genG[q.k] = g; g.seviye = 2; return guclendir(g, 4.5, 1.6, 1.3, q.ad); }
function general(taraf, x, y, ek = {}) { // baskın, kuşatma ve arama için en yakındaki boş general gelir. Yoksa bir subay yollarlar
  const p = { x, y }, q = GENLER.filter(q => q.t == taraf && !D.gen[q.k].ol && !(genG[q.k] && !genG[q.k].yok) && uzak(D.gen[q.k], p) < 4000 && !(ek.avci && D.gen[q.k].il >= 25)).sort((a, b) => uzak(D.gen[a.k], p) - uzak(D.gen[b.k], p))[0]; if (q) return genKur(q, x, y, ek);
  const L = TIPLER[taraf]; return guclendir(gemiEkle(taraf, L[Math.min(L.length - 1, 1 + (gemiDuzey() / 2 | 0))], x, y, rast(0, TAU), ek), 2.6, 1.35, 1.2, 'Kıdemli subay');
}
function genGez(g, dt) { const s = D.gen[g.gen], q = genBul(g.gen); s.x = g.x; s.y = g.y; genVardi(q, s) ? sur(g, g.a + .6, .3, dt) : sur(g, Math.atan2(s.hy - g.y, s.hx - g.x), .6, dt); }
function takipEt(g, dt) { // generalin muhafızları
  const l = g.lider, c = Math.cos(l.a), n = Math.sin(l.a), y = (g.sira % 2 ? -1 : 1) * (l.R + 12), b = l.R + 8 + (g.sira / 2 | 0) * 14, h = { x: l.x - c * b - n * y, y: l.y - n * b + c * y }, d = uzak(g, h); sur(g, d < 14 ? l.a : Math.atan2(h.y - g.y, h.x - g.x), sinirla(d / 50, .3, 1.2), dt);
}
function genDustu(h, hak) {
  const q = genBul(h.gen), s = D.gen[h.gen]; s.ol = Math.max(1, D.zaman); s.bek = 0; delete genG[h.gen]; if (hedefYol?.gen == h.gen) hedefYol = null; if (hak) genIlis(h.gen, -30); else { haber(bolge(h)?.ad || yakinIst(h).yer, `${q.ad} çatışmada düştü.`); if (uzak(h, ben) < 700) bildir(`${q.ad} çatışmada düştü.`); }
  const g = D.gg; if (!g) return; if (g.hedef == h.gen) hak ? gorevBitti() : gorevIptal('Hedefi başkası düşürdü. Görev iptal.'); else if (g.k == h.gen && hak) gorevIptal('Görevi veren generali düşürdün. Görev iptal.');
}
function dipDustu(h) { // oyuncunun düşürdüğü her gemi ilişkileri değiştirir
  const t = h.taraf; if (KANUNSUZ[t]) { const i = yakinIst(h); if (uzak(i, h) < 1200) ilisArt(D.sahip[i.id], .6); } else if (D.iliski[t] !== undefined) { ilisArt(t, h.gen ? -12 : -3); for (const f of ORDU) if (savasta(f, t)) ilisArt(f, h.gen ? 6 : 1); }
  const g = D.gg; if (g?.tur == 'av' && (g.taraf == t || g.taraf == 'korsan' && KANUNSUZ[t]) && ++g.say >= g.n) gorevBitti();
}
const genNok = Object.fromEntries(GENLER.map(q => [q.k, { gen: q.k, t: q.t, ad: q.ad, nokta: 1, renk: TARAF[q.t].renk, get x() { return D.gen[q.k].x; }, get y() { return D.gen[q.k].y; }, get not() { return `${DIPLO[q.t].ad}, ${genYer(q.k)}`; } }]));
const genler = () => GENLER.filter(q => !D.gen[q.k].ol).map(q => genNok[q.k]);
function genYer(k) { const s = D.gen[k], i = yakinIst(s); return uzak(s, i) < 700 ? `${i.yer} yakınında` : 'yolda'; }
const konusGen = () => gemiler.filter(g => g.gen && !g.yok && uzak(g, ben) < 95 + g.r && !dusman(g, ben)).sort((a, b) => uzak(a, ben) - uzak(b, ben))[0];

// ---- Görevler: aynı anda tek görev ----
const mallarim = m => D.yuk[m] || 0, kucukAd = m => MALLAR[m].ad.toLocaleLowerCase('tr');
function gorevUret(q) {
  const t = q.t, k = isKat() * (q === OUNE || D.gen[q.k].il < 40 ? 1 : 1.25), dus = ORDU.filter(f => dipM[t]?.[f] && (D.frak == t || kinli(f))), L = [], tas = (H, not) => { // elindeki parayla alıp getirebileceği kadar mal ister
    const h = sec(H), m = sec(['su', 'gida', 'ilac', 'yakit', 'elek', 'silah'].filter(m => h.k[m] >= 1 && (m != 'silah' || t != 'uzayli'))); if (!m) return; const n = Math.round(sinirla(gemim().yuk * rast(.3, .6), 3, Math.max(3, Math.min(60, (D.kredi * .7 + 200) / MALLAR[m].baz)))); L.push({ tur: 'mal', mal: m, n, yer: h.id, not, odul: MALLAR[m].baz * h.k[m] * n * 1.35 + 260 * k }); };
  if (q === OUNE) {
    const S = CIFT.filter(c => D.dip[c.join('-')]).flatMap(c => LEGAL.filter(i => c.includes(D.sahip[i.id]) && girilir(i.id)).map(i => ({ c, i }))); if (S.length) { const { c, i } = sec(S); L.push({ tur: 'elci', a: c[0], b: c[1], yer: i.id, odul: (450 + uzak(istById('uzayli'), i) * .07) * k }); }
    if (!L.length) tas(LEGAL.filter(i => girilir(i.id)));
  } else {
    const n = 3 + (Math.random() * 3 | 0), h = dus.length && Math.random() < .6 ? sec(dus) : 'korsan'; L.push({ tur: 'av', taraf: h, n, say: 0, odul: n * (h == 'korsan' ? 260 : 420) * k });
    const biz = ISTASYONLAR.filter(i => D.sahip[i.id] == t && !i.vip); if (biz.length) tas(biz);
    const y = sec([...MADENLER, ...LEGAL.filter(i => D.sahip[i.id] != t && i.id != 'dunya')]), a = rast(0, TAU), r = y.m ? 200 : 0; L.push({ tur: 'kesif', x: y.x + Math.cos(a) * r, y: y.y + Math.sin(a) * r, ad: y.yer || y.ad, odul: (240 + uzak(D.gen[q.k], y) * .055) * k });
    const V = GENLER.filter(v => dus.includes(v.t) && !D.gen[v.k].ol); if (V.length && gemiDuzey() > 2 && D.gen[q.k].il >= 14) L.push({ tur: 'suikast', hedef: sec(V).k, odul: 3400 * k });
  }
  const g = sec(L); return { ...g, k: q.k, t, odul: Math.round(g.odul / 10) * 10 };
}
const gorevUygun = g => g.tur == 'elci' ? savasta(g.a, g.b) && girilir(g.yer) : g.tur == 'suikast' ? !D.gen[g.hedef].ol && !!dipM[g.t]?.[genBul(g.hedef).t] : g.tur == 'av' ? g.taraf == 'korsan' || !!dipM[g.t]?.[g.taraf] && (D.frak == g.t || kinli(g.taraf)) : g.tur != 'mal' || D.sahip[g.yer] == g.t || g.k == 'oune';
const teklif = q => { let g = ilan({ id: q.k }, 'gen', 300, () => gorevUret(q)); if (!gorevUygun(g)) { teklifSil(q.k); g = ilan({ id: q.k }, 'gen', 300, () => gorevUret(q)); } return g; }, teklifSil = k => { delete uret['gen' + k]; };
const gorevYol = g => g.tur == 'mal' || g.tur == 'elci' ? istById(g.yer) : g.tur == 'suikast' ? genNok[g.hedef] : g.tur == 'kesif' ? { x: g.x, y: g.y, ad: `${g.ad} keşfi`, nokta: 1, not: genBul(g.k).ad } : null;
function gorevMetin(g) {
  if (g.tur == 'av') return g.taraf == 'korsan' ? `${g.n} korsan ya da haydut düşür.` : `${g.n} ${FRAK[g.taraf].asker} düşür.`; if (g.tur == 'mal') return `${istById(g.yer).ad} limanına ${g.n} ${kucukAd(g.mal)} getir.`;
  if (g.tur == 'kesif') return `${g.ad} çevresinde keşif yap.`; if (g.tur == 'suikast') return `${genBul(g.hedef).ad} hedef. Gemisini düşür.`; return `Barış elçisini ${istById(g.yer).ad} limanına götür. Ulaşırsa ${ikiAd(g.a, g.b)} barışır.`;
}
const gorevKisa = g => `${genBul(g.k).ad} · ${g.tur == 'av' ? `${g.say}/${g.n} ${g.taraf == 'korsan' ? 'korsan' : 'asker'}` : g.tur == 'mal' ? `${Math.min(mallarim(g.mal), g.n)}/${g.n} ${kucukAd(g.mal)}, ${istById(g.yer).yer}` : g.tur == 'kesif' ? `${g.ad} keşfi` : g.tur == 'suikast' ? `Hedef ${genBul(g.hedef).ad}` : `Elçi, ${istById(g.yer).yer}`}`;
function gorevAl(q) { if (D.gg) return; D.gg = { ...teklif(q) }; teklifSil(q.k); hedefYol ||= gorevYol(D.gg); bildir(`${q.ad} görevi verdi. ${gorevMetin(D.gg)}`, 'iyi'); }
function gorevBitti() {
  const g = D.gg, q = genBul(g.k); D.gg = null; D.kredi += g.odul; genIlis(g.k, 14); ilisArt(g.t, 8); if (g.t == D.frak) liyakat(g.tur == 'suikast' ? 40 : 15); if (hedefYol && (hedefYol.gen == g.hedef || hedefYol.not == q.ad)) hedefYol = null;
  bildir(`${q.ad} görevini tamamladın. ${para(g.odul)} kredi aldın, ilişkiniz düzeldi.`, 'iyi'); Ses.cal('al'); if (g.tur == 'elci') barisYap(g.a, g.b, 1);
}
function gorevIptal(m) { const g = D.gg; if (!g) return; D.gg = null; if (hedefYol && (hedefYol.gen == g.hedef || hedefYol.not == genBul(g.k).ad)) hedefYol = null; if (m) bildir(m, 'uyari'); }
function gorevDenetle() { const g = D.gg; if (!g) return; if (rakip(g.t)) gorevIptal(`${DIPLO[g.t].ad} artık düşmanın. Görev iptal.`); else if (!gorevUygun(g)) gorevIptal('Savaşın gidişi değişti. Görev iptal.'); }
function gorevLiman(i) { const g = D.gg; if (!g || g.yer != i.id) return; if (g.tur == 'mal') { const v = mallarim(g.mal); if (v < g.n) return; D.yuk[g.mal] = v - g.n; if (!D.yuk[g.mal]) delete D.yuk[g.mal]; } setTimeout(bildir, 50, g.tur == 'mal' ? `${g.n} ${kucukAd(g.mal)} teslim edildi.` : 'Elçi limana indi.'); gorevBitti(); }

// ---- Katılma, ayrılma, hediye ----
const katilSans = t => D.sabika[t] > 0 || D.iliski[t] < -10 ? 0 : Math.round(sinirla(15 + D.iliski[t] * 1.3, 5, 100)), hediyeF = t => Math.round(1500 * isKat() * (t == 'gorzan' ? 1.5 : 1) / 100) * 100;
const bekler = (o, t) => Math.max(0, (D[o][t] || 0) - D.zaman);
function basvur(t) {
  if (D.frak || D.bizim || bekler('basv', t)) return; if (Math.random() * 100 >= katilSans(t)) { D.basv[t] = D.zaman + 150; bildir(`${DIPLO[t].ad} başvurunu reddetti. Generallerinin görevlerini yaparsan şansın artar.`, 'uyari'); return Ses.cal('olmaz'); }
  D.frak = t; D.liyakat = 0; ilisArt(t, 10); haber('Diplomasi', `${DIPLO[t].ad} seni aralarına aldı.`, 1); bildir(`${DIPLO[t].ad} seni aralarına aldı.`, 'iyi'); gorevDenetle();
}
function ayrilF() { const t = D.frak; if (!t) return; frakAyril(`${DIPLO[t].ad} ile yollarını ayırdın.`); ilisArt(t, -15); for (const q of GENLER) if (q.t == t) genIlis(q.k, -8); gorevDenetle(); }
function hediye(t) { const f = hediyeF(t); if (D.kredi < f || bekler('hed', t)) return; D.kredi -= f; D.hed[t] = D.zaman + 90; ilisArt(t, 8); bildir(`${DIPLO[t].ad} ${t == 'gorzan' ? 'haracını' : 'hediyeni'} aldı.`, 'iyi'); }

// ---- Ekran. yer: yanaşılan liman, uçarken boş ----
let dipS = null; const SAVAS_CIZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3l13 13M20 3L7 16M14 19l5-5M10 19l-5-5M17 17l3 3M7 17l-3 3"/></svg>';
const amblem = t => `<span class="amb" style="--c:${TARAF[t].renk}">${Harita.amblem(t)}</span>`, veli = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} ve ${L.at(-1)}`;
const dakika = s => s > 90 ? `${Math.ceil(s / 60)} dk` : `${Math.ceil(s)} sn`;
const dipDurum = t => surgun() && (FRAK[t] || t == 'parali') ? 'Seni suçluyor' : D.frak == t ? 'Üyesin' : rakip(t) ? 'Savaştasınız' : D.sabika[t] > 0 ? 'Seni arıyor' : kinli(t) ? 'Düşman' : D.iliski[t] !== undefined ? ilisAd(D.iliski[t]) : t == 'mafya' ? mafyaDusman() ? 'Düşman' : 'Nötr' : 'Düşman';
const dipRenk = t => { const d = dipDurum(t); return /Düşman|Savaş|arıyor|suçluyor/.test(d) ? 'kt' : /Soğuk/.test(d) ? 'sg' : /Dost|İyi|Üye/.test(d) ? 'iy' : ''; };
const dipBar = n => `<i class="ib" role="img" aria-label="İlişki ${Math.round(n)}"><u style="left:${n < 0 ? 50 + n / 2 : 50}%;width:${Math.abs(n) / 2}%" class="${n < 0 ? 'ek' : ''}"></u></i>`;
const dipKapali = t => surgun() && t != 'uzayli' || rakip(t) || kinli(t) || D.sabika[t] > 0;
function genSatir(q, yer) {
  const s = q === OUNE ? null : D.gen[q.k], t = q.t; if (s?.ol) return `<div class="mal isl gn olu"><div class="mad"><b>${q.ad}</b><small>Gemisi düştü. ${dakika(Math.max(1, GEN_DOGUS - D.zaman + s.ol))} sonra dönebilir.</small></div><span></span><span></span></div>`;
  const yakin = yer && D.sahip[yer.id] == t || genG[q.k] && !genG[q.k].yok && uzak(genG[q.k], ben) < 160, acik = yakin && !dipKapali(t) && !(s && s.il <= GEN_KIN && D.frak != t), g = acik && !D.gg && teklif(q), nerede = s ? buyukHarf(genYer(q.k)) : 'Vaelis limanında', r = s ? genNok[q.k] : istById('uzayli');
  return `<div class="mal isl gn"><div class="mad"><b>${q.ad}</b><small>${nerede}${s ? `. ${ilisAd(s.il)}` : ''}</small>${g ? `<p>${gorevMetin(g)}</p>` : ''}</div>${g ? `<div class="mf"><b>${para(g.odul)}</b><small>kredi</small></div><button data-gorev="${q.k}">Görevi al</button>` : `<span>${s ? dipBar(s.il) : ''}</span>${D.gg?.k == q.k ? '<strong class="sonuk">Görevi sende</strong>' : yer && r === yer ? '<span></span>' : hedefYol === r ? '<strong class="sonuk">Rotan burası</strong>' : `<button class="ikinci" data-genrota="${q.k}">Rota çiz</button>`}`}</div>`;
}
function dipAyrinti(t, yer) {
  const F = DIPLO[t], S = Object.keys(DIPLO).filter(f => savasta(t, f)).map(f => DIPLO[f].ad), G = t == 'uzayli' ? [OUNE] : GENLER.filter(q => q.t == t), burada = yer && D.sahip[yer.id] == t, il = D.iliski[t], hb = bekler('hed', t), bb = bekler('basv', t), i = istById(F.yer);
  const uye = !F.uye ? '' : D.frak == t ? `<button class="tehlike" data-ayrilf="1">Fraksiyondan ayrıl</button>` : D.frak || D.bizim || rakip(t) ? '' : kinli(t) ? '' : !burada ? `<p class="dn">Katılmak için limanlarından birine yanaş. Kabul şansın %${katilSans(t)}.</p>` : bb ? `<p class="dn">${dakika(bb)} sonra yeniden başvurabilirsin.</p>` : `<button data-katil="${t}" ${katilSans(t) ? '' : 'disabled'}>Katılmak için başvur, şansın %${katilSans(t)}</button>`;
  const hed = il === undefined || rakip(t) ? '' : hb ? `<p class="dn">${dakika(hb)} sonra yeniden ${t == 'gorzan' ? 'haraç' : 'hediye'} yollayabilirsin.</p>` : `<button class="ikinci" data-hediye="${t}" ${D.kredi < hediyeF(t) || il >= 100 ? 'disabled' : ''}>${para(hediyeF(t))} kredilik ${t == 'gorzan' ? 'haraç' : 'hediye'} yolla</button>`;
  return `<div class="dipA"><p>${F.not}</p><p>${t == 'parali' && baristi() ? 'Yönetimi bir konseyde.' : `Lideri ${F.lider}.`} ${S.length ? `${veli(S)} ile savaşta.` : 'Kimseyle savaşta değil.'}</p>${D.frak == t ? `<p>Rütben ${rutbem()[1]}. Dakikada ${para(rutbem()[2])} kredi maaş alıyorsun.${(s => s ? ` ${s[1]} olmak için ${s[0] - D.liyakat} liyakat daha gerek.` : '')(RUTBE[RUTBE.indexOf(rutbem()) + 1])}</p>` : ''}${uye || hed || D.bizim ? `<div class="dugmeler">${uye}${hed}${bizimDugme(t)}</div>` : ''}${G.length ? `<h4>${t == 'uzayli' ? 'Lider' : 'Generaller'}</h4>${G.map(q => genSatir(q, yer)).join('')}` : ''}</div>`;
}
function dipCiz(yer) {
  const T = Object.keys(DIPLO), g = D.gg, y = g && gorevYol(g); dipS ??= yer && DIPLO[D.sahip[yer.id]] ? D.sahip[yer.id] : D.frak || 'asker';
  const kutu_ = g ? `<div class="kutu"><div><h3>${genBul(g.k).ad} görevi</h3><p>${gorevMetin(g)}${g.tur == 'av' ? ` ${g.say} tanesi tamam.` : g.tur == 'mal' ? ` Ambarında ${mallarim(g.mal)} var.` : ''} Ödülü ${para(g.odul)} kredi.</p></div><div class="ikili">${y && !(yer && y === yer) ? hedefYol && (hedefYol === y || hedefYol.not == genBul(g.k).ad) ? '<strong class="sonuk">Rotan burası</strong>' : '<button data-gorevrota="1">Rota çiz</button>' : ''}<button class="ikinci" data-gorevbirak="1">Görevi bırak</button></div></div>` : '';
  const tablo = `<div class="dipT" role="table" aria-label="Kim kiminle savaşta" style="--n:${T.length}"><div role="row"><span></span>${T.map(t => `<span role="columnheader" aria-label="${DIPLO[t].ad}" title="${DIPLO[t].ad}">${amblem(t)}</span>`).join('')}</div>${T.map(a => `<div role="row"><span role="rowheader">${amblem(a)}<b>${DIPLO[a].ad}</b></span>${T.map(b => a == b ? '<span role="cell" class="oz_"></span>' : savasta(a, b) ? `<span role="cell" class="sv" title="${ikiAd(a, b)} savaşta">${SAVAS_CIZ}<em>Savaş</em></span>` : `<span role="cell" class="br" title="${ikiAd(a, b)} barışta"><em>Barış</em></span>`).join('')}</div>`).join('')}</div><p class="dipL"><span class="sv">${SAVAS_CIZ}</span>Savaşta<span class="br"></span>Barışta</p>`;
  const liste = T.filter(t => t != 'bizim').map(t => { const a = dipS == t; return `<button class="dipF" data-dip="${t}" aria-expanded="${a}">${amblem(t)}<span class="da"><b>${DIPLO[t].ad}</b><small>${D.sahip[DIPLO[t].yer] == t ? istById(DIPLO[t].yer).yer : 'Limanını kaybetti'}</small></span><span class="dd ${dipRenk(t)}"><b>${dipDurum(t)}</b>${D.iliski[t] !== undefined ? dipBar(D.iliski[t]) : ''}</span></button>${a ? dipAyrinti(t, yer) : ''}`; }).join('');
  return `${kutu_}${bizimCiz()}<div class="dipG"><section><h3 class="ara">Bizimle ilişkileri</h3>${liste}</section><section><h3 class="ara">Kim kiminle savaşta</h3>${tablo}</section></div>`;
}
function dipEylem(d) { // 2 yalnızca görünüm, 1 işlem
  { const y = bizimEylem(d); if (y) return y; } if (d.dip) { dipS = dipS == d.dip ? '' : d.dip; return 2; } if (d.katil) { basvur(d.katil); return 1; } if (d.ayrilf) { ayrilF(); return 1; } if (d.hediye) { hediye(d.hediye); return 1; } if (d.gorev) { gorevAl(genBul(d.gorev)); return 1; }
  if (d.genrota) { hedefYol = d.genrota == 'oune' ? istById('uzayli') : genNok[d.genrota]; return 2; } if (d.gorevrota) { hedefYol = gorevYol(D.gg); return 2; } if (d.gorevbirak) { const g = D.gg; genIlis(g.k, -4); gorevIptal(); return 2; } return 0;
}
