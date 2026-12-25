// ---------- Yaşayan dünya: kıtlık ve bolluk olayları, savaşın pazara etkisi, haberler, acil işler ----------
const YERDE = { dunya: metin('dunya.dunyada'), ay: metin('dunya.ayda'), mars: metin('dunya.marsta'), venus: metin('dunya.venuste'), karakol: metin('dunya.karakolda'), jupiter: metin('dunya.jupiterde'), saturn: metin('dunya.saturnde'), neptun: metin('dunya.neptunde'), aurea: metin('dunya.aureada'), kara: metin('dunya.kemik_tarlasinda'), kacak: metin('dunya.zifirde'), korsan: metin('dunya.skarnda'), uzayli: metin('dunya.vaeliste'), gorza: metin('dunya.gorzada') };
// yer: olabileceği istasyonlar, yoksa bütün sıradan limanlar. mal: fiyat çarpanları. ara: kıtlığı çekilen mal, yeterince getirilirse olay erken biter
const OLAY = {
  salgin:  { kisa: metin('dunya.salgin_var'), m: metin('dunya.salgin_cikti_ilac_ariyorlar'), son: metin('dunya.salgin_bitti'), mal: { ilac: 1.9, su: 1.25 }, ara: 'ilac', degil: ['venus'] },
  susuz:   { kisa: metin('dunya.su_sikintisi_var'), m: metin('dunya.su_aritma_tesisi_bozuldu'), son: metin('dunya.su_sikintisi_bitti'), mal: { su: 2.2 }, ara: 'su', degil: ['saturn'] },
  ac:      { kisa: metin('dunya.gida_sikintisi_var'), m: metin('dunya.raflar_bosaldi_gida_ariyorlar'), son: metin('dunya.gida_sikintisi_bitti'), mal: { gida: 2.1 }, ara: 'gida', degil: ['mars'] },
  yakit:   { kisa: metin('dunya.yakit_sikintisi_var'), m: metin('dunya.yakit_deposu_patladi_yakit'), son: metin('dunya.yakit_sikintisi_bitti'), mal: { yakit: 1.9 }, ara: 'yakit', degil: ['jupiter'] },
  rihtim:  { kisa: metin('dunya.yeni_rihtim_yapiliyor'), m: metin('dunya.yeni_bir_rihtim_yapiliyor'), son: metin('dunya.yeni_rihtim_tamamlandi'), mal: { hurda: 2.2, cevher: 1.5 }, ara: 'cevher', degil: ['ay'] },
  grevAy:  { yer: ['ay'], kisa: metin('dunya.madenciler_grevde'), m: metin('dunya.madenciler_greve_cikti_demir'), son: metin('dunya.madenciler_ise_dondu'), mal: { cevher: 2, altin: 1.3 } },
  grevJup: { yer: ['jupiter'], kisa: metin('dunya.isciler_grevde'), m: metin('dunya.gaz_toplayicilari_greve_cikti'), son: metin('dunya.gaz_toplayicilari_ise_dondu'), mal: { yakit: 2.3 } },
  bayram:  { yer: ['mars', 'jupiter', 'saturn', 'neptun'], kisa: metin('dunya.bayram_var'), m: metin('dunya.bayram_basladi_luks_esya'), son: metin('dunya.bayram_bitti'), mal: { luks: 1.45, gida: 1.25 } },
  hasat:   { yer: ['mars'], kisa: metin('dunya.hasat_bol'), m: metin('dunya.hasat_iyi_gecti_gida'), son: metin('dunya.fazla_gida_tukendi'), mal: { gida: .6 } },
  damar:   { yer: ['ay', 'mars'], kisa: metin('dunya.maden_bol'), m: metin('dunya.yeni_bir_maden_damari'), son: metin('dunya.yeni_maden_damari_tukendi'), mal: { cevher: .6, altin: .8 } },
  ilacbol: { yer: ['venus'], kisa: metin('dunya.ilac_bol'), m: metin('dunya.laboratuvarlar_fazla_ilac_uretti'), son: metin('dunya.fazla_ilac_tukendi'), mal: { ilac: .65 } },
  stok:    { yer: ['jupiter'], kisa: metin('dunya.elektronik_bol'), m: metin('dunya.fabrikalar_depo_bosaltiyor_elektronik'), son: metin('dunya.ucuz_elektronik_tukendi'), mal: { elek: .7 } },
  ganimet: { yer: ['korsan', 'kacak'], kisa: metin('dunya.ganimet_bol'), m: metin('dunya.buyuk_bir_soygunun_mallari'), son: metin('dunya.soygun_mallari_tukendi'), mal: { silah: .75, luks: .8 } },
  onarim:  { sira: 0, kisa: metin('dunya.savas_yaralari_sariliyor'), m: metin('dunya.savasin_hasari_onariliyor_hurda'), son: metin('dunya.onarim_bitti'), mal: { hurda: 1.9, ilac: 1.35 } },
};
const SAVAS_MAL = { silah: 1.6, ilac: 1.45, yakit: 1.3 }; // saldırı sürerken
const SAHIP_MAL = { asker: { silah: 1.12, gida: 1.08 }, birlik: { gida: .85, silah: .9, elek: 1.12 }, konsor: { yakit: .85, elek: .88, gida: 1.1 }, gorzan: { silah: .75, gida: 1.25, ilac: 1.2 } }; // istasyon el değiştirince pazarı yeni sahibine benzer
const OLAY_ENCOK = 3, HABER_ENCOK = 24;

const olayi = id => D.olaylar.find(o => o.yer == id), olayGuc = o => sinirla(o.kalan / 50, 0, 1); // son saniyelerde fiyat yavaşça eski yerine döner
function olayKat(i, mal) {
  const o = olayi(i.id), sh = D.sahip[i.id]; let k = 1; if (o) k *= 1 + ((OLAY[o.tur].mal[mal] || 1) - 1) * olayGuc(o);
  if (savas?.hedef === i) k *= SAVAS_MAL[mal] || 1; if (sh != SAHIP0[i.id]) k *= SAHIP_MAL[sh]?.[mal] || 1; return k;
}
// Bir malı şu an arayan başka limanlar
const arayanlar = (mal, i) => D.olaylar.filter(o => o.yer != i.id && OLAY[o.tur].ara == mal && o.kalan > 30).map(o => YERDE[o.yer]);

// ---- Haberler ----
function haber(yer, m, benim) { D.haber.unshift({ z: D.zaman, yer, m, b: benim ? 1 : 0 }); D.haber.length = Math.min(D.haber.length, HABER_ENCOK); }
const buyukHarf = s => s[0].toLocaleUpperCase(DIL) + s.slice(1);
function unluDustu(h) { if (h.oyku || !(h.patron !== undefined || LAKAP.includes(h.unvan) || h.gen || h.reis)) return; haber(bolge(h)?.ad || yakinIst(h).yer, metin('dunya.dusuruldu_bunu_senin_yaptigini', { unvan: h.unvan }), 1); }

// ---- Olaylar ----
function olayBaslat(tur, yer) {
  const t = OLAY[tur], o = { no: D.sayac++, tur, yer, kalan: rast(320, 520), is: {} }; if (t.ara) o.lazim = Math.max(12, Math.round(gemim().yuk * 1.2)); // ne kadar mal gerektiği oyuncunun gemisine göre
  D.olaylar.push(o); haber(istById(yer).yer, buyukHarf(t.m)); bildir(metin('dunya.yerde_olay', { yerde: YERDE[yer], olay: t.m }), t.ara ? 'uyari' : ''); return o;
}
function olaySec() {
  const L = []; for (const [tur, t] of Object.entries(OLAY)) if (t.sira !== 0 && tur != D.sonOlay) for (const id of t.yer || LEGAL.map(i => i.id)) if (!t.degil?.includes(id) && !olayi(id) && savas?.hedef.id != id && !D.olaylar.some(o => o.tur == tur)) L.push([tur, id]);
  if (!L.length) return; const tur = sec([...new Set(L.map(q => q[0]))]); D.sonOlay = tur; olayBaslat(...sec(L.filter(q => q[0] == tur))); // önce olay seçilir, yoksa her limanda olabilenler hep öne geçer
}
function olayBitir(o, benim) { D.olaylar = D.olaylar.filter(q => q !== o); const t = OLAY[o.tur]; haber(istById(o.yer).yer, benim ? metin('dunya.getirerek_sen_yardim_ettin', { son: t.son, ad: MALLAR[t.ara].ad }) : t.son, benim); if (benim) bildir(metin('dunya.yardimin_ise_yaradi', { yerde: YERDE[o.yer], son: t.son }), 'iyi'); }
function malGeldi(i, mal, n) { const o = olayi(i.id); if (!o || OLAY[o.tur].ara != mal || !(o.lazim > 0)) return; o.lazim -= n; if (o.lazim <= 0) { o.lazim = 0; o.kalan = Math.min(o.kalan, 50); olayBitti(o); } }
function olayBitti(o) { o.benim = 1; bildir(metin('dunya.yeterince_toplandi_fiyat_dusuyor', { yerde: YERDE[o.yer], ad: MALLAR[OLAY[o.tur].ara].ad.toLocaleLowerCase(DIL) }), 'iyi'); }
function olayGun(dt) {
  for (const o of [...D.olaylar]) if ((o.kalan -= dt) <= 0) olayBitir(o, o.benim);
  if (D.hedef < 4 || (D.olayT -= dt) > 0) return; D.olayT = rast(90, 170); if (D.olaylar.length < OLAY_ENCOK) olaySec(); // yeni oyuncu önce ilk satışını yapsın
}

// ---- Savaşın haberleri ve izi ----
function savasBasladi(s) { s.no = D.sayac++; s.is = {}; haber(s.hedef.yer, metin('dunya.saldiriya_gecti_silah_parcasi', { ad: FRAK[s.sal].ad })); }
function savasBitti(h, m, benim) { haber(h.yer, m, benim); if (!olayi(h.id) && !h.kara && !h.vip && !h.baris) { const o = { no: D.sayac++, tur: 'onarim', yer: h.id, kalan: 300, is: {} }; D.olaylar.push(o); } }

// ---- Acil işler: olaylardan ve savaştan doğar, sıradan işlerden iyi öder ----
const MAL_PAKET = { ilac: metin('dunya.ilac_kolisi'), su: metin('dunya.su_tanki'), gida: metin('dunya.gida_kolisi'), yakit: metin('dunya.yakit_varili'), cevher: metin('dunya.demir_yuku') };
function acilIsler(i) {
  if (i.kara || i.baris) return []; const L = [], var_ = (no, k) => D.isler.some(j => j.olay == no && j.neden == k), uygun = h => h !== i && girilir(h.id) && (!h.vip || D.vip);
  const paket = (kap, no, neden, h, mal, ad, sn) => { if (kap.tes?.[neden] || var_(no, neden)) return; L.push(kap.is[neden + i.id] ||= { tur: 'kurye', olay: no, neden, mal, ad, yer: 3 + (Math.random() * 3 | 0), hedef: h.id, sn: Math.round(sn), odul: Math.round((55 + uzak(i, h) * .032) * isKat() * rast(2, 2.5)) }); };
  for (const o of D.olaylar) { const t = OLAY[o.tur], h = istById(o.yer); if (t.ara && !o.benim && o.kalan > 60 && uygun(h)) paket(o, o.no, 'yardim', h, t.ara, MAL_PAKET[t.ara], 70 + uzak(i, h) / 40); }
  const s = savas; if (!s?.is) return L;
  if (s.hedef === i) { if (!s.tes?.tahliye && !var_(s.no, 'tahliye')) { const O = LEGAL.filter(uygun); if (O.length) L.push(s.is['tahliye' + i.id] ||= (() => { const h = sec(O), kisi = Math.max(1, Math.round(gemim().koltuk * rast(.5, .9))); return { tur: 'yolcu', olay: s.no, neden: 'tahliye', nereden: i.id, kisi, hedef: h.id, odul: Math.round(kisi * (16 + uzak(i, h) * .009) * isKat() * rast(1.7, 2.1)) }; })()); } }
  else if (s.sal != D.frak && s.kalan > 40 && uygun(s.hedef)) paket(s, s.no, 'cephane', s.hedef, 'silah', metin('dunya.cephane_sandigi'), s.kalan);
  return L;
}
const ACIL_NOT = { yardim: metin('dunya.acil_yardim'), cephane: metin('dunya.savunma_icin'), tahliye: metin('dunya.saldiridan_kaciyorlar') };
function acilTeslim(j) { // işin dünyaya etkisi
  const o = D.olaylar.find(q => q.no == j.olay), s = savas?.no == j.olay ? savas : null; for (const k of [o, s]) if (k) (k.tes ||= {})[j.neden] = 1;
  if (j.neden == 'yardim' && o) malGeldi(istById(o.yer), j.mal, Math.ceil(o.lazim / 2)); if (j.neden == 'cephane' && s) { s.guc = Math.max(1, s.guc - 3); haber(s.hedef.yer, metin('dunya.savunmaya_cephane_yetistirdin_saldiranlar'), 1); }
  if (j.neden == 'tahliye') haber(istById(j.nereden).yer, metin('dunya.saldiridan_kacan_yolcuyu_sen', { sayi: j.kisi }), 1);
}
