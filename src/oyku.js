// ---- Hikâye: telsiz konuşmaları, görevler ve sonu değiştiren seçimler ----
const KISI = { nazli: { ad: metin('oyku.nezra_kolt') }, selin: { ad: metin('oyku.kaeli_orrin') }, arikan: { ad: metin('oyku.yuzbasi_dravik') }, riza: { ad: metin('oyku.pasli_morrok') }, vale: { ad: metin('oyku.lord_vaelith') }, dask: { ad: metin('oyku.dask') }, sael: { ad: metin('oyku.sael') }, oune: { ad: metin('oyku.bilge_oune') }, ozrik: { ad: metin('oyku.baron_ozrik') } };
// Portreler Blender'da çizilir (blender/portre2.py ve portre3.py). İkinci resim yalnızca kapalı gözler
function yuz(k) { const p = PORTRE[k], [x, y, w, h] = p.yer; return `<div class="yz"><img src="${p.a}" alt=""><img class="goz" src="${p.b}" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></div>`; }
const sc = k => D.oyku.s[k], duzey = () => gemiDuzey(), gemiSv = () => Math.max(0, ...D.filo.filter(f => !f.oy).map(f => gemiDuzey(f.g))), girilir = id => !yasakli(istById(id)) && !rakip(D.sahip[id]), selinYer = () => istById(['venus', 'ay', 'mars', 'jupiter', 'dunya', 'kara'].find(girilir) || 'uzayli');
const nokta_ = (x, y, ad) => () => OY.y ||= { x, y, ad }, odul_ = n => { D.kredi += n; bildir(metin('oyku.kredi_aldin', { sayi: para(n) }), 'iyi'); };
const REHIN = nokta_(330, 1620, metin('oyku.kaeli')), DEPO = nokta_(700, -1420, metin('oyku.daskin_deposu')), KURYE = nokta_(-760, -1480, metin('oyku.kacak_kurye')), HURDALIK = nokta_(-150, -120, metin('oyku.nezranin_hurdaligi')), TARLA = nokta_(1400, -4500, metin('oyku.konteyner_tarlasi')), INI = nokta_(5650, 3480, metin('oyku.morrokun_ini')), TESLIM = nokta_(7900, -2900, metin('oyku.kaeli_ve_gemin')), CEPHE = nokta_(5850, -3560, metin('oyku.vaelithin_filosu'));

// ---- Hikâyenin gemileri: satılmaz, tersanede görünmez ----
const OYKU_GEMI = {
  elci: { ad: metin('oyku.elci_gemisi'), m: 'uzayli', fiyat: 0, govde: 500, kalkan: 900, hiz: 118, donus: 3, yuk: 40, silah: 'kizil', taret: 0, guc: 1.6, ekip: 0, koltuk: 6, perk: 'hayalet', not: metin('oyku.pasifistlerden_odunc_aurea_onu') },
  korvet: { ad: metin('oyku.sael'), m: 'korvet_vaelis', fiyat: 0, govde: 1700, kalkan: 1900, hiz: 92, donus: 2.7, yuk: 100, silah: 'yesil', taret: 3, guc: 4.6, ekip: 4, koltuk: 14, perk: 'duvar', not: metin('oyku.pasifistlerin_sessizce_verdigi_korvet') },
};
const gemiTanim = f => OYKU_GEMI[f.oy] || GEMILER[f.g], elcide = () => !!D && akt()?.oy == 'elci';
function oykuGemi(tur) { // filoda yoksa ekler, sonra ona geçer
  let f = D.filo.find(q => q.oy == tur); if (f === akt()) return f; if (!f) { f = { ...yeniGemi(tur == 'korvet' ? 7 : akt().g), oy: tur, ana: null, ozel: null, kacak: 0, yuva: tur == 'korvet' ? ['yesil', 'yesil', 'yesil', 'lazer', null] : ['kizil'] }; D.filo.push(esitle(f)); }
  if (tur == 'elci') D.oyku.asil = D.aktif; f.govde = ozellik(f).govde; gemiyeGec(f.id); return f;
}
const geriCek = () => { for (const g of gemiler) if (g.hasim) { g.hasim = 0; g.kin = g.hedef = g.silah = null; g.hal = 'gez'; g.dest = { x: g.x - 900, y: g.y - 900 }; } }; // avcılar çekilir
function kendiGemine() { // elçi gemisi filodan çıkar, oyuncu uçarken kendi gemisine geçer
  const L = D.filo.filter(f => !f.oy && f.is != 'aktif'); let f = L.find(q => q.id == D.oyku.asil) || L.sort((a, b) => b.g - a.g)[0]; if (!f) D.filo.push(f = yeniGemi(0)); if (elcide()) { if (DISARI[f.is]) { if (f.tic) ticBirak(f); const g = filG_(f); if (g) gemiSil(g); delete filG[f.id]; } gemiyeGec(f.id); } for (const e of D.ekip) if (D.filo.some(q => q.oy == 'elci' && q.id == e.g)) e.g = null;
  for (const q of D.filo) if (q.oy == 'elci') for (const k of q.yuva) if (k && k != 'kizil') D.silahlar[k] = (D.silahlar[k] || 0) + 1; D.filo = D.filo.filter(q => q.oy != 'elci'); D.govde = Math.max(D.govde, Math.round(gemim().govde * .8)); hedefG = null; geriCek(); const { x, y, a } = ben; benKur(x, y, a); ben.kalkan = ben.kalkanM;
}

// ---- Hikâyenin düşmanları ----
const cember = (n, y, r, f) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + rast(0, 1); return f(y.x + Math.cos(a) * r, y.y + Math.sin(a) * r, i); });
const haydutlar = (n, y, taraf = 'haydut') => cember(n, y, 60, (x, z) => { const L = TIPLER[taraf].filter(q => q.sv <= duzey() && !q.taret); return gemiEkle(taraf, L.at(-1 - (Math.random() * Math.min(2, L.length) | 0)), x, z, rast(0, TAU), { oyku: 1 }); });
const fedailer = (n, y, r = 60) => cember(n, y, r, (x, z) => { const t = TIPLER.mafya[duzey() > 4 ? 1 : 0], k = Math.min(1.6, .5 + .2 * duzey()); return gemiEkle('mafya', { ...t, govde: t.govde * k, kalkan: t.kalkan * k }, x, z, rast(0, TAU), { oyku: 1, kin: ben, hk: Math.min(1, .4 + .1 * duzey()) }); });
const avciAd = () => gectik('itiraf') ? metin('oyku.vaelithin_avcisi') : metin('oyku.kimliksiz_avci');
// hasim: tarafı ne olursa olsun oyuncunun düşmanı
const avcilar = (n, y, r) => cember(n, y, r, (x, z, i) => { const t = TIPLER.parali[Math.min(2, (duzey() / 3 | 0) + (i ? 0 : 1))], k = Math.min(1.3, .25 + .1 * duzey()); return gemiEkle('parali', { ...t, govde: t.govde * k, kalkan: t.kalkan * k, ad: avciAd(), odul: 1500 + 700 * duzey() }, x, z, 0, { oyku: 1, hk: Math.min(1, .4 + .08 * duzey()), kin: ben, hasim: 1, unvan: avciAd(), tarz: ['arka', 'uzak', 'dal'][i % 3] }); });
// Grubun vuruş gücü, oyuncunun gövdesi ve kalkanı hiç kaçmadan sn saniye dayanacak kadar olur. Zayıf gemiyle gelen de kazanabilsin diye
const dayanir = (L, sn) => { const v = L.reduce((t, g) => t + .52 * (g.silah.hasar * g.silah.hiz * (g.silah.sayi || 1) + (g.taret || 0) * SILAH.taret.hasar * 2.4), 0), k = sinirla((ben.govdeM + ben.kalkanM) / (v * sn), .15, 1); for (const g of L) g.hk = Math.min(g.hk, k); return L; };
const yenildikce = L => { const n = Math.min(3, D.oyku.yen || 0); if (n) for (const g of L) { g.hk *= .8 ** n; g.govde = g.govdeM *= .88 ** n; g.kalkan = g.kalkanM *= .88 ** n; } return L; }; // her yenilgiden sonra aynı dövüş biraz kolaylaşır
const gucum = sn => dpsHesap(akt()) * sn; // oyuncunun bu kadar saniyede vereceği hasar
const morrokKur = y => { const t = { ad: metin('oyku.pasli_morrok'), m: 'reis', govde: Math.max(600 + 200 * duzey(), gucum(11)), kalkan: Math.max(200 + 90 * duzey(), gucum(3)), hiz: 62, donus: 1.8, silah: duzey() > 3 ? 'plazma' : 'top', taret: 1, odul: 0 }; return dayanir([gemiEkle('korsan', t, y.x + 30, y.y + 20, 2, { oyku: 1, olmez: 1, kin: ben, unvan: metin('oyku.pasli_morrok') }), ...haydutlar(duzey() > 2 ? 2 : 1, y, 'korsan').map(g => Object.assign(g, { kin: ben }))], duzey() > 4 ? 12 : 7); };
const amiralKur = y => { const g = gemiEkle('parali', { ad: metin('oyku.altin_hukum'), m: 'hukumdar', boya: '#c9a24a', govde: Math.max(9000, gucum(22)), kalkan: Math.max(4000, gucum(7)), hiz: 50, donus: 1, silah: 'agir', taret: 5, odul: 0 }, y.x + 40, y.y - 30, 2.5, { oyku: 1, olmez: 1, unvan: metin('oyku.lord_vaelith'), kin: ben, hasim: 1, hk: 1.1, seviye: 3 }); g.boy = 1.2; g.R *= 1.2; g.r *= 1.2; return [g, ...avcilar(4, y, 110)]; };

// ---- Bölümler ----
// t: adımın türü. h ve i: hedef kutusundaki yazılar. ad: gectik() ile sorulan dönüm noktası. kos: doğru değilse adım atlanır. elci: elçi gemisiyle yapılır
const OYKU = [
  // 1. Kaeli'yi kurtar
  { t: 'bekle', kos: () => D.hedef > 5 },
  { t: 'konus', L: () => [D.oyku.once > 7 ? ['nazli', metin('oyku.nezra_kotu_haber_kaeliyi_kacirmislar')] : ['nazli', metin('oyku.nezra_yorunge_7_hurdaligindan_nezra')], ['nazli', metin('oyku.nezra_filtrenin_parcalari_icin_korsanlardan')], ['nazli', metin('oyku.nezra_baslarinda_pasli_morrok_adinda')]] },
  { t: 'git', yer: REHIN, r: 150, h: metin('oyku.hedef_kaeliyi_bul'), i: metin('oyku.ipucu_sari_oku_izle') },
  { t: 'konus', L: () => [['riza', D.oyku.once > 11 ? metin('oyku.morrok_yine_mi_sen_ben') : metin('oyku.morrok_bu_tenekeyle_mi_geldin')], ['riza', metin('oyku.morrok_bin_bes_yuz_kredi')]],
    sec: () => [[metin('oyku.secim_kaeliyi_birak_yoksa_ates'), 'borc', 'vur', [['riza', metin('oyku.morrok_cesursun_cocuklar_su_tenekeyi')]]], ...D.kredi >= 1500 ? [[metin('oyku.secim_borcu_ode'), 'borc', 'ode', [['riza', metin('oyku.morrok_borcunu_odeyen_adama_lafim')]], () => { D.kredi -= 1500; bildir(metin('oyku.morroka_1_500_kredi')); }]] : []] },
  { t: 'vur', kos: () => sc('borc') == 'vur', yer: REHIN, kur: y => haydutlar(duzey() ? 3 : 2, y, 'korsan'), h: metin('oyku.hedef_morrokun_adamlarini_dusur'), i: metin('oyku.ipucu_kaelinin_basinda_bekliyorlar') },
  { t: 'git', yer: REHIN, r: 26, h: metin('oyku.hedef_kaeliyi_al'), i: metin('oyku.ipucu_tutuldugu_geminin_ustunden_gec') },
  { t: 'konus', L: [['selin', metin('oyku.kaeli_kanka_gelecegini_biliyordum_borcu')], ['sael', metin('oyku.sael_ben_sael_ayni_hucredeydik')], ['selin', metin('oyku.kaeli_uc_hafta_boyunca_bana')], ['sael', metin('oyku.sael_mavi_gokyuzunu_hic_gormemis')]], son: () => odul_(2500) },
  // 2. Dask'in işleri
  { t: 'yanas', yer: selinYer, h: metin('oyku.hedef_kaeli_ile_bulus'), i: () => metin('oyku.ipucu_limanina_yanas', { ad: selinYer().ad }) },
  { t: 'konus', L: [['selin', metin('oyku.kaeli_filtre_calisti_kanka_tek')], ['selin', metin('oyku.kaeli_bu_isleri_bilen_biri')], ['dask', metin('oyku.dask_kaeli_seni_cok_ovdu')], ['dask', metin('oyku.dask_ilk_is_kolay_depomda')]] },
  { t: 'git', yer: DEPO, r: 40, h: metin('oyku.hedef_sandigi_al'), i: metin('oyku.ipucu_daskin_deposunun_ustunden_gec') },
  { t: 'tasi', yer: () => istById('kacak'), h: metin('oyku.hedef_sandigi_zifire_gotur'), i: metin('oyku.ipucu_askerlerden_uzak_dur_konteyner') },
  { t: 'konus', L: () => [['dask', metin('oyku.dask_kimse_seni_durdurmadi_guzel')], ['dask', D.bolme ? metin('oyku.dask_ilk_ders_gizli_bolmeydi') : metin('oyku.dask_ilk_ders_mali_govdenin')], ['dask', metin('oyku.dask_simdi_ikinci_is_bana')]], son: () => { odul_(D.bolme ? 6000 : 2000); D.bolme = 1; } },
  { t: 'git', yer: KURYE, r: 160, h: metin('oyku.hedef_kuryeyi_bul'), i: metin('oyku.ipucu_yaninda_korumalari_var') },
  { t: 'vur', yer: KURYE, kur: y => haydutlar(duzey() ? 3 : 2, y).map((g, i) => { g.unvan = i ? metin('oyku.kurye_korumasi') : metin('oyku.kacak_kurye'); return g; }), h: metin('oyku.hedef_kuryeyi_durdur'), i: metin('oyku.ipucu_korumalarini_da_dusur') },
  { t: 'konus', L: [['dask', metin('oyku.dask_temiz_is_ikinci_ders')], ['dask', metin('oyku.dask_son_is_yorunge_7den')], ['nazli', metin('oyku.nezra_o_ilaclar_bizim_hastaneden')]],
    sec: [[metin('oyku.secim_ilaclari_nezraya_geri_ver'), 'ilac', 'nezra', [['nazli', metin('oyku.nezra_hurdalikta_bekliyorum_cabuk_ol')]]], [metin('oyku.secim_sandigi_zifire_gotur'), 'ilac', 'dask', [['dask', metin('oyku.dask_aklin_para_kazanmaya_calisiyor')]]]], son: () => { D.oyku.iz = 1; } },
  { t: 'git', kos: () => sc('ilac') == 'nezra', yer: HURDALIK, r: 45, h: metin('oyku.hedef_ilaclari_hurdaliga_gotur'), i: metin('oyku.ipucu_nezra_dunyanin_yaninda_bekliyor') },
  { t: 'yanas', kos: () => sc('ilac') == 'dask', yer: () => istById('kacak'), h: metin('oyku.hedef_ilac_sandigini_zifire_gotur'), i: metin('oyku.ipucu_konteyner_limanina_yanas') },
  { t: 'konus', L: () => [...sc('ilac') == 'nezra' ? [['nazli', metin('oyku.nezra_hepsi_yerine_ulasti_bunu')], ['dask', metin('oyku.dask_malimi_yanlis_adrese_birakmissin')]] : [['dask', metin('oyku.dask_sozunu_tutan_az_kisi')], ['dask', metin('oyku.dask_son_ders_bu_isler')]], ['selin', D.oyku.sg ? metin('oyku.kaeli_kanka_siginaginin_disini_kayayla') : metin('oyku.kaeli_kanka_ici_bos_bir')], ['dask', metin('oyku.dask_siginak_mi_neredeymis')], ['selin', metin('oyku.kaeli_sana_soyler_miyim_hic')]], son: () => { if (sc('ilac') == 'dask') { D.oyku.ind = 1; odul_(6000); } else odul_(1500); } },
  // 3. Sığınak
  { t: 'getir', mal: 'hurda', n: 6, yer: () => SIGINAK, h: () => D.oyku.sg ? metin('oyku.hedef_siginaga_hurda_gotur') : metin('oyku.hedef_kaeliye_hurda_gotur'), i: () => mallarim('hurda') < 6 ? metin('oyku.ipucu_ambarinda_6_hurda_metal', { sayi: mallarim('hurda') }) : metin('oyku.ipucu_asteroitin_yanina_git'), son: siginakAc },
  { t: 'konus', L: [['selin', metin('oyku.kaeli_oldu_bile_disaridan_bakinca')], ['selin', metin('oyku.kaeli_icerideyken_seni_kimse_goremez')]] },
  { t: 'bekle', kos: () => gemiSv() >= 1 && duzey() >= 1 },
  { t: 'konus', gec: 25, L: [['sael', metin('oyku.sael_ben_sael_eve_vardim')], ['sael', metin('oyku.sael_filtre_bitince_beni_de')]] },
  // 4. İhanet ve Zifir
  { t: 'bekle', kos: () => gemiSv() >= 2 && duzey() >= 1 },
  { t: 'konus', ad: 'kacir', L: [['nazli', metin('oyku.nezra_kaeliye_ulasamiyorum_daskle_bulusmaya')], ['ozrik', metin('oyku.ozrik_ben_baron_ozrik_dask')], ['ozrik', metin('oyku.ozrik_kaeli_artik_benim_misafirim')], ['nazli', metin('oyku.nezra_dask_bizi_satmis_mafya')]] },
  { t: 'vur', acik: 1, kur: y => fedailer(2, y, 230), h: metin('oyku.hedef_mafyanin_adamlarini_dusur'), i: metin('oyku.ipucu_baron_seni_durdurmak_istiyor') },
  { t: 'konus', L: [['sael', metin('oyku.sael_olanlari_duydum_zifire_gittim')], ['sael', metin('oyku.sael_kaeli_yasiyor_onu_gezegenin')]] },
  { t: 'git', yer: TARLA, r: 170, h: metin('oyku.hedef_konteyner_tarlasina_git'), i: metin('oyku.ipucu_zifirin_cevresinden_dolas') },
  { t: 'vur', yer: TARLA, kur: y => dayanir(fedailer(3, y), 7), h: metin('oyku.hedef_kaelinin_basindakileri_dusur'), i: metin('oyku.ipucu_uc_fedai_var') },
  { t: 'git', yer: TARLA, r: 30, h: metin('oyku.hedef_kaeliyi_cikar'), i: metin('oyku.ipucu_konteynerlerin_ustunden_gec') },
  { t: 'eslik', bas: { x: 1400, y: -4500 }, bit: { x: 2650, y: -3900 }, h: metin('oyku.hedef_kaeliyi_buradan_uzaklastir'), i: metin('oyku.ipucu_mekiginin_yanindan_ayrilma') },
  { t: 'konus', L: [['selin', metin('oyku.kaeli_kurtulduk_ellerim_hala_titriyor')], ['selin', metin('oyku.kaeli_baron_filtreyi_kendisi_icin')], ['nazli', metin('oyku.nezra_kaeli_bundan_sonra_hurdalikta')]], son: () => odul_(12000) },
  // 5. Kimliksiz avcılar
  { t: 'bekle', kos: () => gemiSv() >= 3 && duzey() >= 2 },
  { t: 'konus', L: [['nazli', metin('oyku.nezra_pesinde_birileri_var_mafya')], ['nazli', metin('oyku.nezra_cok_yakinindalar_hazir_ol')]] },
  { t: 'vur', acik: 1, ad: 'avci', kur: y => dayanir(avcilar(3, y, 230), 7), h: metin('oyku.hedef_kimliksiz_avcilari_dusur'), i: metin('oyku.ipucu_uc_gemi_birini_kuyruguna') },
  { t: 'konus', L: [['selin', metin('oyku.kaeli_enkazlarina_baktim_ne_plaka')], ['nazli', metin('oyku.nezra_yine_gelirler_kim_olduklarini')]] },
  // 6. Skarn
  { t: 'bekle', kos: () => gemiSv() >= 4 && duzey() >= 3 },
  { t: 'konus', L: () => [['nazli', metin('oyku.nezra_daski_buldum_skarnin_arkasinda')], sc('borc') == 'ode' ? ['nazli', metin('oyku.nezra_morrokun_borcunu_odemistin_ama')] : ['nazli', metin('oyku.nezra_morrok_adamlarini_dusurdugunu_unutmamis')]] },
  { t: 'git', yer: INI, r: 170, h: metin('oyku.hedef_morrokun_inine_git'), i: metin('oyku.ipucu_once_mermini_doldur_gemini') },
  { t: 'vur', yer: INI, kur: morrokKur, h: metin('oyku.hedef_morroku_durdur'), i: metin('oyku.ipucu_govdesi_azalinca_teslim_olur') },
  { t: 'konus', L: () => [['riza', metin('oyku.morrok_tamam_tamam_kes_atesi')], ['riza', sc('borc') == 'ode' ? metin('oyku.morrok_sen_borcunu_odemistin_sana') : metin('oyku.morrok_birak_gideyim_morrok_borcunu')]],
    sec: [[metin('oyku.secim_birak_gitsin'), 'riza', 'dost', [['riza', metin('oyku.morrok_bir_gun_basin_sikisirsa')]], () => teslimGit(0)], [metin('oyku.secim_gemisini_yok_et'), 'riza', 'oldu', [['nazli', metin('oyku.nezra_kapsulu_firladi_yasiyor_ama')]], () => { teslimGit(1); odul_(8000); }]] },
  { t: 'git', yer: INI, r: 30, h: metin('oyku.hedef_daski_yakala'), i: metin('oyku.ipucu_inin_ustunden_gec') },
  { t: 'konus', ad: 'itiraf', L: [['dask', metin('oyku.dask_ates_etme_her_seyi')], ['dask', metin('oyku.dask_kaeliyi_barona_sattim_dogru')], ['dask', metin('oyku.dask_dunya_temizlenirse_kimse_ondan')], ['arikan', metin('oyku.dravik_ben_yuzbasi_dravik_vaelithin')], ['arikan', metin('oyku.dravik_pasifistlere_gidin_aureaya_sorgusuz')]],
    sec: [[metin('oyku.secim_daski_dravike_teslim_et'), 'dask', 'ordu', [['arikan', metin('oyku.dravik_ifadesini_kaydedecegim_gunu_gelince')]]], [metin('oyku.secim_daski_serbest_birak'), 'dask', 'serbest', [['dask', metin('oyku.dask_bunu_hak_etmedim_sana')]]]], son: () => { mafyaKin = -99; telsiz('ozrik', metin('oyku.ozrik_dask_beni_de_kandirmis')); } },
  // 7. Vaelis ve elçi gemisi
  { t: 'yanas', yer: () => istById('uzayli'), h: metin('oyku.hedef_pasifistlerden_yardim_iste'), i: metin('oyku.ipucu_vaelisteki_sessiz_koza_limanina') },
  { t: 'konus', L: [['oune', metin('oyku.oune_hos_geldin_ben_oune')], ['selin', metin('oyku.kaeli_kimseyle_savasmak_istemiyoruz_dunya')], ['oune', metin('oyku.oune_filtreniz_bir_odaya_yetiyor')], ['oune', metin('oyku.oune_size_elci_gemimizi_odunc')], ['sael', metin('oyku.sael_ben_de_seninle_geliyorum')]], son: () => { oykuGemi('elci'); bildir(metin('oyku.elci_gemisine_gectin_kendi'), 'iyi'); } },
  { t: 'yanas', elci: 1, yer: () => istById('aurea'), h: metin('oyku.hedef_aureaya_gir'), i: metin('oyku.ipucu_altin_rihtima_yanas_elci') },
  { t: 'konus', L: [['vale', metin('oyku.vaelith_vaelisin_elcisi_demek_ben')], ['sael', metin('oyku.sael_cok_temiz_keske_herkes')], ['vale', metin('oyku.vaelith_herkes_solursa_kimse_para')], ['sael', metin('oyku.sael_cekirdek_ambarda_kimse_fark')]] },
  { t: 'git', elci: 1, yer: TESLIM, r: 60, h: metin('oyku.hedef_cekirdegi_kaeliye_gotur'), i: metin('oyku.ipucu_kaeli_kendi_geminle_bekliyor'), her: alarmGun },
  { t: 'konus', zorla: 1, L: [['selin', metin('oyku.kaeli_basardiniz_gemin_burada_kanka')], ['sael', metin('oyku.sael_ben_elci_gemisini_eve')]], son: kendiGemine },
  { t: 'sahne', h: metin('oyku.hedef_saeli_ugurla'), i: metin('oyku.ipucu_elci_gemisi_vaelise_donuyor') },
  // 8. Sürgün
  { t: 'konus', gec: 2.5, ad: 'surgun', L: [['selin', metin('oyku.kaeli_sael_sael_cevap_ver')], ['selin', metin('oyku.kaeli_o_silah_yasak_savasta')], ['nazli', metin('oyku.nezra_vaelith_butun_kanallarda_konusuyor')], ['nazli', metin('oyku.nezra_artik_hicbir_liman_seni')]], son: surgunBasla },
  { t: 'konus', gec: 20, yolda: 1, L: [['vale', metin('oyku.vaelith_yorulmus_olmalisin_seni_alan')], ['vale', metin('oyku.vaelith_filtrenin_yerini_soyle_yuz')]],
    sec: [[metin('oyku.secim_teklifi_reddet'), 'vale', 'red', [['vale', metin('oyku.vaelith_yazik_o_zaman_avcilarim')], ['selin', metin('oyku.kaeli_hepsini_duydum_sag_ol')]]], [metin('oyku.secim_parayi_al_yerini_soyle'), 'vale', 'kabul', [['vale', metin('oyku.vaelith_mantikli_insanlarla_anlasmak_kolay')], ['selin', metin('oyku.kaeli_filtreyi_son_anda_kacirdim')]], () => odul_(150000)]] },
  { t: 'yanas', yer: () => istById('uzayli'), h: metin('oyku.hedef_vaelise_ulas'), i: metin('oyku.ipucu_askerlerden_kac_yolda_siginaga') },
  { t: 'konus', L: [['oune', metin('oyku.oune_saelin_gemisinden_son_bir')], ['sael', metin('oyku.sael_bunu_dinliyorsaniz_yetisemedim_demektir')], ['oune', metin('oyku.oune_halkim_kimseye_ates_etmez')], ['oune', metin('oyku.oune_ama_rihtimda_kapisi_acik')]], son: () => { oykuGemi('korvet'); bildir(metin('oyku.sael_adli_korvete_gectin'), 'iyi'); } },
  // 9. Son savaş ve barış
  { t: 'git', yer: CEPHE, r: 230, h: metin('oyku.hedef_vaelithin_filosunu_bul'), i: metin('oyku.ipucu_aureanin_onunde_bekliyor_once') },
  { t: 'vur', yer: CEPHE, kur: amiralKur, h: metin('oyku.hedef_lord_vaelithi_yen'), i: metin('oyku.ipucu_altin_hukumun_govdesi_azalinca'), her: yardimGun },
  { t: 'konus', ad: 'yenildi', L: () => [['vale', metin('oyku.vaelith_atesi_kes_teslim_oluyorum')], ['arikan', sc('dask') == 'ordu' ? metin('oyku.dravik_daskin_ifadesini_butun_limanlara') : metin('oyku.dravik_rusvet_kayitlarini_butun_limanlara')]],
    sec: [[metin('oyku.secim_yargilansin'), 'son', 'yargi', [['arikan', metin('oyku.dravik_onu_ben_gotururum_butun')]], () => teslimGit(0)], [metin('oyku.secim_gemisini_yok_et'), 'son', 'vur', [['arikan', metin('oyku.dravik_kurtulan_olmadi_aureanin_yonetimi')]], () => teslimGit(1)]], son: barisKur },
  { t: 'git', yer: () => istById('dunya'), r: 75, h: metin('oyku.hedef_yorunge_7ye_don'), i: metin('oyku.ipucu_kaeli_ile_nezra_filtreyi') },
  { t: 'konus', L: () => [['oune', metin('oyku.oune_ordu_mars_ve_halka')], ['nazli', metin('oyku.nezra_cocukken_ciktiginiz_catiyi_hatirliyor')], sc('vale') == 'kabul' ? ['selin', metin('oyku.kaeli_sana_hala_kizginim_ama')] : ['selin', metin('oyku.kaeli_fotograf_yanimda_kanka_yaninda')], ['selin', metin('oyku.kaeli_calistiriyorum_yukari_bak')]] },
  { t: 'bekle', kos: () => false },
];
let OY = {}, konusma = null;
const DURAK = Object.fromEntries(OYKU.map((s, i) => [s.ad, i])), gectik = ad => !!D && !D.oyku.eski && D.oyku.n > DURAK[ad]; // adım tamamlandı mı
const dunyaBende = () => D.sahip.dunya == 'ben', oykuBitti = (d = D) => d.oyku.n >= OYKU.length - 1;
const siginakVar = () => !!D?.oyku.sg, surgun = () => gectik('surgun') && !gectik('yenildi'), oykuMafya = () => gectik('kacir') && !gectik('itiraf');
const surgunde = i => surgun() && !['uzayli', 'korsan', 'ben'].includes(D.sahip[i.id]), aureaGir = () => !!D.vip || D.sahip.aurea == 'ben' || elcide(), baristi = () => gectik('yenildi');

// Eski hikâyeyle kaydedilmiş oyunlar. O hikâyeyi bitirenlerin sonu durur, yarıda kalanlar yeni hikâyeye baştan başlar. Kazandıkları ve sığınakları onlarda kalır
const ESKI_SON = 22;
function oykuGocet(d) {
  const o = d.oyku; if (o.v) return; if (!(d.zaman > 0)) { d.oyku = { n: 0, s: {}, v: 2 }; return; }
  const bitti = o.n >= ESKI_SON; if (d.temiz && !bitti) { d.temiz = 0; d.karardi = 1; } // eskiden hikâye bitmeden de Dünya temizleniyordu
  d.oyku = bitti ? { n: OYKU.length - 1, s: o.s, v: 2, sg: 1, eski: 1 } : { n: 0, s: {}, v: 2, sg: 1, once: o.n };
}

// ---- Dönüm noktaları ----
function siginakAc() { const vardi = D.oyku.sg; D.oyku.sg = 1; Sahne.halka(SIGINAK.x, SIGINAK.y, 60, [.4, 1.3, .8], 1.2); Ses.cal('yanas'); bildir(vardi ? metin('oyku.siginagin_kayayla_kaplandi') : metin('oyku.siginagin_hazir_haritada_yesil'), 'iyi'); }
const ilanSil = () => { for (const k in uret) if (/^is[a-z]/.test(k)) delete uret[k]; }; // limanlardaki iş listeleri yenilensin
function surgunBasla() {
  for (const j of D.isler) if (!girilir(j.hedef)) j.bitti = 1; if (D.isler.some(j => j.bitti)) { D.isler = D.isler.filter(j => !j.bitti); bildir(metin('oyku.limanlar_kapandi_teslim_edemeyecegin'), 'uyari'); }
  const y = D.gg && gorevYol(D.gg); if (y?.id && !girilir(y.id)) gorevIptal(metin('oyku.limanlar_kapandi_generalin_gorevi')); ilanSil(); takipT = 6; haber(metin('oyku.aurea'), metin('oyku.pasifistlerin_elcisi_olduruldu_lord'), 1);
}
function barisKur() {
  D.dip = {}; dipYaz(D); if (savas) { for (const g of gemiler) g.kusat = null; savas = null; } cezaBitti(); ilanSil(); for (const g of gemiler) { g.kin = g.hedef = null; g.hasim = 0; }
  for (const t of ['asker', 'birlik', 'konsor']) ilisArt(t, 25); ilisArt('uzayli', 40); for (const q of GENLER) if (D.gen[q.k].il < 0) D.gen[q.k].il = 0; D.dipT = 900; haber(metin('oyku.diplomasi'), metin('oyku.vaelith_yenildi_dunya_ordusu'), 1); bildir(metin('oyku.limanlar_sana_yeniden_acildi'), 'iyi'); gorevDenetle();
}
// Teslim olan geminin sonu
function teslimGit(patlat) { const g = gemiler.find(q => q.olmez && !q.yok); if (!g) return; if (patlat) { g.olmez = 0; g.govde = 0; Sahne.patla(g.x, g.y, 14); Ses.cal('patla'); gemiSil(g); } else g.dest = { x: g.x + 900, y: g.y - 700 }; }

// ---- Peşindekiler: önce mafya, sonra Vaelith'in avcıları, sürgünde bütün ordular ----
let takipT = 90;
function takipGun(dt) {
  const m = oykuMafya(), v = gectik('avci') && !baristi(), o = oykuAdim(); if (!m && !v || elcide() || /vur|eslik|sahne/.test(o?.t) && !surgun()) return; if ((takipT -= dt) > 0) return;
  if (sakin() || o?.t == 'vur' || !surgun() && (bolge() || uzak(yakinIst(), ben) < 400) || gemiler.filter(g => g.takip && !g.yok).length > 2) { takipT = 8; return; }
  const s = surgun(), [x, y] = arkadan(330, 400), n = s ? 2 + (Math.random() * 2 | 0) : 2 + (v && duzey() > 5); takipT = s ? rast(45, 75) : rast(190, 320);
  let L; if (s && Math.random() < .65) { const t = sec(['asker', 'birlik', 'konsor'].filter(q => q != D.frak)); L = cember(n, { x, y }, 20, (a, b) => gemiEkle(t, seviyeTip(t, Math.min(6, duzey())), a, b, 0, { kin: ben })); } else L = v ? avcilar(n, { x, y }, 20) : fedailer(n, { x, y }, 20);
  for (const g of L) { g.takip = 1; g.a = Math.atan2(ben.y - g.y, ben.x - g.x); avciYap(g); } gemiler.push(...L); Ses.cal('alarm'); bildir(s ? metin('oyku.pesine_yeni_bir_birlik') : v ? gectik('itiraf') ? metin('oyku.vaelithin_avcilari_seni_buldu') : metin('oyku.kimliksiz_avcilar_seni_buldu') : metin('oyku.mafyanin_adamlari_seni_buldu'), 'kotu');
}
function alarmGun(dt) { // Aurea çekirdeğin çalındığını biraz geç anlar
  if (OY.al || uzak(ben, istById('aurea')) < 170) return; OY.al = 1; telsiz('vale', metin('oyku.vaelith_cekirdek_yerinde_yok_durdurun')); Ses.cal('siren'); const [x, y] = arkadan(300, 340); OY.L2 = avcilar(2, { x, y }, 20).map(avciYap); gemiler.push(...OY.L2);
}
function sahneGun(dt) { // Sael'in son uçuşu. Dik ekranda yukarı doğru uçar, yoksa kenardan çıkar
  const dik = innerWidth < innerHeight, v = { x: ben.x - (dik ? 8 : 20), y: ben.y + (dik ? 14 : 18) }; if (!OY.g) { if (hizliYol) hizliDur(); geriCek(); OY.t = 0; const t = OYKU_GEMI.elci, a = dik ? 1.8 : 2.75; OY.g = gemiEkle('uzayli', { ad: t.ad, m: t.m, govde: 900, kalkan: 900, hiz: dik ? 8 : 11, donus: 1.4, odul: 0 }, v.x, v.y, a, { oyku: 1, oyYol: { x: v.x + Math.cos(a) * 4000, y: v.y + Math.sin(a) * 4000 }, unvan: metin('oyku.sael') }); gemiler.push(OY.g); kilitAyar(OY.g); return; } // kilit, kamerayı ona doğru kaydırır
  const g = OY.g; if (g.yok && !OY.son) { OY = {}; return; } OY.t += dt; const t = OY.t; if (t > 1.2 && !OY.a) { OY.a = 1; telsiz('sael', metin('oyku.sael_hosca_kalin_dostlarim_eve')); }
  if (t > 4.4 && !OY.b) { OY.b = 1; const a = rast(-.7, .1), d = 210; OY.f = { x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d }; Ses.cal('alarm'); telsiz('selin', metin('oyku.kaeli_o_da_ne_sael')); }
  const f = OY.f; if (f && !g.yok) { const u = uzak(f, g), k = Math.min(u, 105 * dt); f.x += (g.x - f.x) / u * k; f.y += (g.y - f.y) / u * k; Sahne.ates.at(f.x, f.y, 0, 0, 0, 0, .5, 6, 2, 1.6, .5, 3.2, 1); Sahne.duman.at(f.x, f.y, 0, 0, 0, 0, 1.4, 2, 7, .16, .1, .24, .4);
    if (u < 9) { Sahne.patla(g.x, g.y, 18, [2, .8, 3.6]); Sahne.halka(g.x, g.y, 150, [1, .4, 1.8], 1.6); Sahne.halka(g.x, g.y, 80, [1.4, .9, 2], .9); Sahne.sars(1.4); Ses.cal('nuk', .9); parlama = .8; agirCekim = 1.2; gemiSil(g); OY.son = t; } }
  if (OY.son && t > OY.son + 2.2) oykuIleri();
}
// Seçimlerin karşılığı son savaşta gelir
function yardimGun(dt) {
  const r = OY.L.find(g => g.olmez && !g.yok); if (!r) return; OY.t = (OY.t || 0) + dt;
  OY.Y ||= [[sc('vale') == 'red', 'selin', metin('oyku.kaeli_kalkaninin_frekansini_buldum_simdi'), () => { r.kalkan = 0; r.kalkanM *= .3; }], [sc('riza') == 'dost', 'riza', metin('oyku.morrok_morrok_borcunu_oduyor_arka'), () => { r.taret = 1; r.govde -= r.govdeM * .1; }], [sc('ilac') == 'nezra', 'nazli', metin('oyku.nezra_hurdaliktaki_herkes_yola_cikti'), () => { r.govde -= r.govdeM * .12; }], [sc('dask') == 'ordu', 'arikan', metin('oyku.dravik_daskin_ifadesi_yetti_muhafizlarin'), () => { let n = 2; for (const g of OY.L) if (g !== r && !g.yok && n-- > 0) { g.hasim = 0; g.kin = g.hedef = null; g.taraf = 'sivil'; g.silah = null; g.hal = 'gez'; g.dest = { x: g.x - 900, y: g.y + 700 }; } }], [sc('dask') == 'serbest', 'dask', metin('oyku.dask_iyilik_borcumu_oduyorum_nisan'), () => { r.empT = sure + 9; }]].filter(q => q[0]);
  if (OY.Y.length && OY.t > 7) { OY.t = 0; const [, k, m, f] = OY.Y.shift(); f(); r.govde = Math.max(r.govde, r.govdeM * .24); telsiz(k, m); Sahne.patla(r.x + rast(-10, 10), r.y + rast(-10, 10), 9); Ses.cal('patla', .7); }
}

// ---- Adımların işleyişi ----
function oykuIleri() { D.oyku.n++; delete D.oyku.yen; OY = {}; kaydet(); }
function oykuAdim() { return OYKU[D.oyku.n]; }
const adimYer = s => s.elci && !elcide() ? istById('uzayli') : s.yer(); // elçi gemisi kaybedildiyse yenisi Vaelis'ten alınır
function oykuGun(dt) {
  const s = oykuAdim(); if (!s || durum == 'konusma') return; kusatmaYardim(); if (durum == 'ucus') takipGun(dt);
  if (s.t == 'bekle') { if (s.kos()) oykuIleri(); return; } if (s.kos && !s.kos()) return oykuIleri();
  if (s.t == 'konus') { OY.b = (OY.b || 0) + dt; const b = OY.b - (s.gec || 1.5); if (durum == 'liman' || b > 0 && (s.yolda || !hizliYol) && (s.zorla || b > 30 || !gemiler.some(g => dusman(g, ben) && g.hedef === ben && uzak(g, ben) < 260))) konus(s); return; }
  if (s.t == 'eslik') return eslikGun(s, dt); if (s.t == 'sahne') return durum == 'ucus' ? sahneGun(dt) : 0; if (s.t == 'vur') return vurGun(s, dt);
  const y = adimYer(s); if (OY.hy !== y) { OY.hy = y; hedefYol = y; }
  if (durum != 'ucus') {
    const burada = OY.liman && D.sonYan == y.id; if (!burada) return; if (s.elci && !elcide()) { oykuGemi('elci'); bildir(metin('oyku.elci_gemisine_gectin'), 'iyi'); OY = {}; return Arayuz.limanDon(); }
    if (s.t == 'yanas' || s.t == 'tasi' && OY.yuk && !D.isler.some(j => j.oy)) oykuIleri(); return;
  }
  if (s.her && (!s.elci || elcide())) s.her(dt);
  if (s.t == 'git') { if (uzak(ben, y) < s.r && !(s.elci && !elcide())) { if (hedefYol === y) hedefYol = null; Ses.cal('al'); oykuIleri(); } return; }
  if (s.t == 'getir') { if (uzak(ben, y) < 60 && mallarim(s.mal) >= s.n) { D.yuk[s.mal] -= s.n; if (!D.yuk[s.mal]) delete D.yuk[s.mal]; if (hedefYol === y) hedefYol = null; s.son(); oykuIleri(); } return; }
  if (s.t == 'tasi') { // sandık sıradan bir kaçak iş gibi taşınır, askerler tararsa el konur
    if (!OY.yuk) { OY.yuk = 1; if (!D.isler.some(j => j.oy)) { D.isler.push({ tur: 'kacak', ad: metin('oyku.muhurlu_sandik'), yer: 1, hedef: y.id, odul: 1500, oy: 1 }); bildir(metin('oyku.muhurlu_sandik_ambarinda'), 'iyi'); } return; }
    if (!D.isler.some(j => j.oy)) { telsiz('dask', metin('oyku.dask_mali_kaptirdin_depoda_bir')); D.oyku.n--; OY = {}; kaydet(); }
  }
}
function vurGun(s, dt) {
  if (durum != 'ucus') return; if (s.acik && !OY.L) { if (sakin() || bolge() || uzak(yakinIst(), ben) < 300) return; hizliDur(); OY.y = { x: ben.x, y: ben.y, ad: s.h }; } const y = OY.y || s.yer();
  if (!OY.L) { if (uzak(ben, y) < 330) { OY.L = yenildikce(s.kur(y)); gemiler.push(...OY.L); Ses.cal('alarm'); } else hedefYol ||= y; return; }
  s.her?.(dt); const r = OY.L.find(g => g.olmez);
  if (r && r.govde < r.govdeM * .25 && !r.yok) {
    for (const g of OY.L) if (g !== r && !g.yok) { g.korkak = true; g.oyku = 0; g.govde = Math.min(g.govde, g.govdeM * .3); }
    r.taraf = 'sivil'; r.hasim = 0; r.silah = null; r.taret = 0; r.kin = r.hedef = null; r.hal = 'gez'; r.vurT = -99; if (hedefG === r) hedefG = null; mermiler = mermiler.filter(b => b.kim !== r && b.kim !== ben); return oykuIleri();
  }
  const kayip = g => g.yok && g.govde > 0; if (r ? kayip(r) : OY.L.some(g => kayip(g) && g.taraf != 'sivil')) { OY = s.acik ? {} : { y }; return; } if (OY.L.every(g => g.yok || g.taraf == 'sivil' && !g.olmez)) { Ses.cal('al'); oykuIleri(); }
}
function eslikGun(s, dt) {
  if (durum != 'ucus') return; const son = s.bit;
  if (!OY.g) { const g = OY.g = gemiEkle('sivil', { ad: metin('oyku.kaelinin_mekigi'), m: 'mekik', govde: 420 + 260 * duzey(), kalkan: 150 + 90 * duzey(), hiz: 40, donus: 1.6, odul: 0 }, s.bas.x, s.bas.y, .4, { oyku: 1, oyYol: son, unvan: metin('oyku.kaeli') }); gemiler.push(g); OY.d = 0; OY.top = uzak(g, son); return; }
  const g = OY.g; if (g.yok) { telsiz(g.govde > 0 ? 'selin' : 'nazli', g.govde > 0 ? metin('oyku.kaeli_seni_goremiyorum_tarlaya_donup') : metin('oyku.nezra_mekigi_vurdular_ama_kaeli')); D.oyku.n--; OY = {}; kaydet(); return; }
  hedefYol = null; const u = uzak(g, ben); if (u > 420 && sure - (OY.uy || -99) > 9) { OY.uy = sure; telsiz('selin', metin('oyku.kaeli_cok_uzaklastin_yanima_don')); }
  const p = 1 - uzak(g, son) / OY.top; if (p > [.14, .42, .7][OY.d]) { OY.d++; const L = fedailer(OY.d < 3 ? 2 : 3, { x: g.x + 190, y: g.y + (OY.d % 2 ? 150 : -150) }); L.forEach((q, i) => { if (i || OY.d == 1) q.kin = g; }); gemiler.push(...L); Ses.cal('alarm'); telsiz('selin', [metin('oyku.kaeli_geliyorlar'), metin('oyku.kaeli_bir_grup_daha_sol'), metin('oyku.kaeli_son_duzluk_dayan')][OY.d - 1]); }
  if (uzak(g, son) < 70) { gemiSil(g); Ses.cal('al'); oykuIleri(); }
}
// Eski hikâyeyi bitirmiş kayıtlarda seçimlerin karşılığı Yörünge 7 kuşatmasında gelir
function kusatmaYardim() {
  if (durum != 'ucus' || kusatma?.id != 'dunya' || OY.yardim || D.temiz || !D.oyku.eski) return; OY.yardim = 1; const vur = (o, t, k, m) => setTimeout(() => { if (kusatma?.id != 'dunya') return; istCan.dunya = Math.max(2000, (istCan.dunya ?? IST_CAN.dunya) - IST_CAN.dunya * o); telsiz(k, m); Sahne.patla(kusatma.x + rast(-14, 14), kusatma.y + rast(-14, 14), 12); Ses.cal('patla', .7); }, t * 1000);
  if (!oykuBitti()) return; if (sc('vale') == 'red') vur(.3, 5, 'selin', metin('oyku.kaeli_kalkanlar_kapandi_simdi_vur')); if (sc('riza') == 'dost') vur(.22, 12, 'riza', metin('oyku.morrok_morrok_borcunu_oduyor_arka')); if (sc('kayit') == 'ordu') vur(.1, 19, 'arikan', metin('oyku.dravik_o_kayit_isimize_cok'));
}
function sonYazi() {
  if (D.oyku.eski) return [sc('vale') == 'kabul' ? metin('oyku.vaelithin_parasiyla_aldigin_gemi') : metin('oyku.kaeli_filtreyi_calistirdi_nezra'), sc('riza') == 'dost' ? metin('oyku.pasli_morrok_yorungede_yolcu') : ''].filter(Boolean).join(' ');
  return [sc('vale') == 'kabul' ? metin('oyku.kaeli_filtreyi_calistirdi_vaelithten') : metin('oyku.kaeli_filtreyi_calistirdi_nezra'), sc('son') == 'yargi' ? metin('oyku.vaelith_yargilaniyor') : metin('oyku.aureayi_artik_bir_konsey'), sc('ilac') == 'nezra' ? metin('oyku.hastanedeki_yataklar_bir_bir') : '', sc('riza') == 'dost' ? metin('oyku.pasli_morrok_yorungede_yolcu') : '', metin('oyku.catida_uc_sandalye_var')].filter(Boolean).join(' ');
}
function telsiz(k, m) { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = KISI[k].ad; const r = document.createElement('img'), d = document.createElement('span'); r.src = PORTRE[k].a; r.alt = ''; p.className = 'telsiz'; d.append(b, m); p.append(r, d); $('bildir').append(p); Ses.cal('kilit'); setTimeout(() => p.classList.add('git'), 5600); setTimeout(() => p.remove(), 6200); }
function konus(s) { const ac_ = f => typeof f == 'function' ? f() : f; konusma = { s, L: [...ac_(s.L)], i: 0, geri: durum, sec: ac_(s.sec) }; durum == 'liman' ? (durum = 'konusma', Arayuz.goster('konusma')) : ac('konusma'); konusCiz(); }
function konusCiz() {
  const k = konusma, [kim, m] = k.L[k.i], son = k.i == k.L.length - 1, sec = son && k.sec; if ($('kYuz').dataset.k !== kim) { $('kYuz').dataset.k = kim; $('kYuz').innerHTML = yuz(kim); } $('kAd').textContent = KISI[kim].ad; $('kMetin').textContent = m; Ses.cal('tik');
  $('kDugme').replaceChildren(...(sec ? sec.map((q, i) => [q[0], () => { D.oyku.s[q[1]] = q[2]; q[4]?.(); k.sec = null; k.L = q[3]; k.i = 0; konusCiz(); }, i]) : [[son ? metin('oyku.telsizi_kapat') : metin('oyku.sonraki'), () => { if (!son) { k.i++; return konusCiz(); } if (k.geri == 'liman') durum = 'liman'; k.s.son?.(); konusma = null; oykuIleri(); if (k.geri != 'liman') return ucusaDon(); Arayuz.limanDon(); OY.liman = 1; setTimeout(() => { if (durum == 'liman') oykuGun(0); }, 700); }, 0]]).map(([t, f, i]) => { const b = document.createElement('button'); b.textContent = t; if (i) b.className = 'ikinci'; b.addEventListener('click', () => { Ses.basla(); f(); }); return b; })); if (!sec && !document.body.classList.contains('dokun')) $('kDugme').firstChild.focus({ preventScroll: true });
}
