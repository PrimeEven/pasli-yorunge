// ---------- Oyun verileri. Dengeyi değiştirmek için önce buraya bak. ----------
const TAU = Math.PI * 2;

const SILAH = {
  barut:  { ad: metin('veri.makineli_top'),     hasar: 5,   hiz: 9,   mermi: 190, sac: .05,  isi: .042, renk: [3.2, 1.7, .5],  boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  ikiz:   { ad: metin('veri.cift_makineli'),    hasar: 6,   hiz: 14,  mermi: 210, sac: .04,  isi: .03,  renk: [3.2, 2.1, .7],  boy: 3.4, en: .32, ses: 'barut', duman: 1 },
  top:    { ad: metin('veri.otomatik_top'),     hasar: 14,  hiz: 8,   mermi: 220, sac: .025, isi: .045, renk: [3.4, 1.1, .3],  boy: 4,   en: .5,  ses: 'top', duman: 1 },
  lazer:  { ad: metin('veri.atimli_lazer'),     hasar: 14,  hiz: 12,  mermi: 330, sac: .012, isi: .035, renk: [.5, 3, 2.2],    boy: 7,   en: .3,  ses: 'lazer' },
  plazma: { ad: metin('veri.plazma_topu'),      hasar: 42,  hiz: 6,   mermi: 240, sac: .015, isi: .06,  renk: [1.2, 1.4, 4],   boy: 4.5, en: 1.1, ses: 'plazma' },
  agir:   { ad: metin('veri.agir_plazma'),      hasar: 64,  hiz: 6,   mermi: 250, sac: .015, isi: .055, renk: [2.6, .9, 3.6],  boy: 5.5, en: 1.3, ses: 'plazma' },
  ray:    { ad: metin('veri.manyetik_top'),     hasar: 150, hiz: 3.6, mermi: 420, sac: .006, isi: .09,  renk: [2.4, 3, 4],     boy: 14,  en: .6,  ses: 'ray' },
  yildiz: { ad: metin('veri.yildiz_topu'),      hasar: 230, hiz: 4,   mermi: 340, sac: .008, isi: .08,  renk: [4.5, 2.6, .8],  boy: 10,  en: 1.6, ses: 'ray' },
  taret:  { ad: metin('veri.taret'),            hasar: 16,  hiz: 4,   mermi: 270, sac: .04,  isi: 0,    renk: [3, 2.2, .8],    boy: 4,   en: .4,  ses: 'taret' },
};

// 10 satın alınabilir gemi, zayıftan güçlüye
const GEMILER = [
  { ad: metin('veri.pasli_teneke'), m: 'hurda',    fiyat: 0,       govde: 90,   kalkan: 20,   hiz: 62,  donus: 2.6, yuk: 10,  silah: 'barut',  taret: 0, not: metin('veri.hurdaliktan_toplama_ama_hala') },
  { ad: metin('veri.serce'),        m: 'serce',    fiyat: 3500,    govde: 120,  kalkan: 45,   hiz: 84,  donus: 3.4, yuk: 16,  silah: 'ikiz',   taret: 0, not: metin('veri.kucuk_cevik_tek_kisilik') },
  { ad: metin('veri.katir'),        m: 'katir',    fiyat: 11000,   govde: 200,  kalkan: 70,   hiz: 70,  donus: 2.5, yuk: 42,  silah: 'ikiz',   taret: 0, not: metin('veri.ticarete_baslamak_icin_saglam') },
  { ad: metin('veri.atmaca'),       m: 'atmaca',   fiyat: 26000,   govde: 240,  kalkan: 110,  hiz: 94,  donus: 3.4, yuk: 28,  silah: 'top',    taret: 0, not: metin('veri.eski_ordu_avcisi_it') },
  { ad: metin('veri.kervan'),       m: 'kervan',   fiyat: 58000,   govde: 420,  kalkan: 170,  hiz: 74,  donus: 2.2, yuk: 95,  silah: 'top',    taret: 1, not: metin('veri.uzun_yol_tuccari_arkasini') },
  { ad: metin('veri.engerek'),      m: 'engerek',  fiyat: 105000,  govde: 430,  kalkan: 260,  hiz: 106, donus: 3.6, yuk: 36,  silah: 'lazer',  taret: 0, not: metin('veri.hizli_ve_isabetli_korsanlar') },
  { ad: metin('veri.kartal'),       m: 'kartal',   fiyat: 210000,  govde: 640,  kalkan: 400,  hiz: 100, donus: 3.1, yuk: 55,  silah: 'plazma', taret: 0, not: metin('veri.agir_avci_plazma_toplari') },
  { ad: metin('veri.muhafiz'),      m: 'muhafiz',  fiyat: 420000,  govde: 1050, kalkan: 650,  hiz: 86,  donus: 2.5, yuk: 95,  silah: 'agir',   taret: 2, not: metin('veri.iki_taretli_korvet_tek') },
  { ad: metin('veri.firtina'),      m: 'firtina',  fiyat: 850000,  govde: 1700, kalkan: 1100, hiz: 82,  donus: 2.1, yuk: 150, silah: 'ray',    taret: 4, not: metin('veri.dort_taretli_uzun_menzilli') },
  { ad: metin('veri.hukumdar'),     m: 'hukumdar', fiyat: 1800000, govde: 3200, kalkan: 2200, hiz: 78,  donus: 1.8, yuk: 240, silah: 'yildiz', taret: 6, not: metin('veri.aurea_tersanesinin_gururu_karsisinda') },
];

const TARAF = {
  sivil:   { ad: metin('veri.sivil'),         renk: '#d9d4c7' },
  tuccar:  { ad: metin('veri.tuccar'),        renk: '#e8cf6a' },
  yolcu:   { ad: metin('veri.yolcu'),         renk: '#9fd0ea' },
  asker:   { ad: metin('veri.asker'),         renk: '#8fc56b' },
  korsan:  { ad: metin('veri.korsan'),        renk: '#ff4b3e' },
  haydut:  { ad: metin('veri.haydut'),        renk: '#ff9448' },
  parali:  { ad: metin('veri.parali_asker'),  renk: '#c79bff' },
  vip:     { ad: metin('veri.seckin'),        renk: '#ffe9b0' },
};

// Haritada gezen gemiler. sv = hangi oyuncu gemisi seviyesinden itibaren çıkar
const TIPLER = {
  sivil: [
    { ad: metin('veri.mekik'), m: 'mekik', govde: 60, kalkan: 10, hiz: 44, donus: 1.8, odul: 0, sv: 0 },
    { ad: metin('veri.serce'), m: 'serce', govde: 80, kalkan: 30, hiz: 60, donus: 2.4, odul: 0, sv: 0 },
    { ad: metin('veri.teneke'), m: 'hurda', govde: 70, kalkan: 0, hiz: 40, donus: 1.8, odul: 0, sv: 0 },
  ],
  tuccar: [
    { ad: metin('veri.katir'), m: 'katir', govde: 170, kalkan: 40, hiz: 42, donus: 1.5, silah: 'ikiz', odul: 0, sv: 0 },
    { ad: metin('veri.kervan'), m: 'kervan', govde: 340, kalkan: 110, hiz: 38, donus: 1.1, silah: 'top', odul: 0, sv: 0 },
  ],
  yolcu: [
    { ad: metin('veri.yolcu_gemisi'), m: 'yolcu', govde: 300, kalkan: 90, hiz: 40, donus: 1, odul: 0, sv: 0 },
    { ad: metin('veri.mekik'), m: 'mekik', govde: 80, kalkan: 20, hiz: 48, donus: 1.8, odul: 0, sv: 0 },
  ],
  asker: [
    { ad: metin('veri.devriye'), m: 'asker', govde: 130, kalkan: 60, hiz: 74, donus: 2.5, silah: 'ikiz', odul: 0, sv: 0 },
    { ad: metin('veri.onleyici'), m: 'asker', govde: 300, kalkan: 180, hiz: 88, donus: 2.7, silah: 'top', odul: 0, sv: 3 },
    { ad: metin('veri.kartal'), m: 'kartal', govde: 560, kalkan: 360, hiz: 90, donus: 2.5, silah: 'plazma', odul: 0, sv: 5 },
    { ad: metin('veri.korvet'), m: 'muhafiz', govde: 1300, kalkan: 800, hiz: 70, donus: 1.7, silah: 'agir', taret: 2, odul: 0, sv: 7 },
  ],
  haydut: [
    { ad: metin('veri.haydut'), m: 'haydut', govde: 50, kalkan: 0, hiz: 56, donus: 2, silah: 'barut', odul: 180, sv: 0 },
    { ad: metin('veri.yagmaci'), m: 'hurda', govde: 80, kalkan: 20, hiz: 58, donus: 2.1, silah: 'barut', odul: 260, sv: 0 },
    { ad: metin('veri.kanunsuz_avci'), m: 'serce', govde: 130, kalkan: 50, hiz: 74, donus: 2.6, silah: 'ikiz', odul: 600, sv: 2 },
    { ad: metin('veri.basibos_avci'), m: 'atmaca', govde: 280, kalkan: 120, hiz: 84, donus: 2.7, silah: 'top', odul: 1600, sv: 4 },
    { ad: metin('veri.kanun_kacagi'), m: 'engerek', govde: 480, kalkan: 240, hiz: 86, donus: 2.7, silah: 'lazer', odul: 4800, sv: 6 },
  ],
  korsan: [
    { ad: metin('veri.korsan'), m: 'korsan', govde: 90, kalkan: 20, hiz: 66, donus: 2.3, silah: 'barut', odul: 420, sv: 0 },
    { ad: metin('veri.akinci'), m: 'korsan', govde: 190, kalkan: 80, hiz: 78, donus: 2.5, silah: 'ikiz', odul: 950, sv: 1 },
    { ad: metin('veri.kesici'), m: 'korsan', govde: 380, kalkan: 180, hiz: 86, donus: 2.6, silah: 'top', odul: 2600, sv: 3 },
    { ad: metin('veri.korsan_reisi'), m: 'reis', govde: 1000, kalkan: 500, hiz: 64, donus: 1.6, silah: 'plazma', taret: 2, odul: 9000, sv: 5 },
  ],
  parali: [
    { ad: metin('veri.parali_avci'), m: 'parali', govde: 480, kalkan: 380, hiz: 96, donus: 2.8, silah: 'lazer', odul: 0, sv: 0 },
    { ad: metin('veri.parali_muhafiz'), m: 'parali', govde: 800, kalkan: 600, hiz: 92, donus: 2.6, silah: 'plazma', odul: 0, sv: 0 },
    { ad: metin('veri.parali_firkateyn'), m: 'firtina', govde: 2000, kalkan: 1300, hiz: 60, donus: 1.3, silah: 'agir', taret: 4, odul: 0, sv: 0 },
  ],
  vip: [
    { ad: metin('veri.yat'), m: 'yat', govde: 320, kalkan: 300, hiz: 58, donus: 1.6, odul: 0, sv: 0 },
  ],
};

const MALLAR = {
  su:     { ad: metin('veri.temiz_su'), baz: 22 },
  gida:   { ad: metin('veri.gida'), baz: 36 },
  hurda:  { ad: metin('veri.hurda_metal'), baz: 15 },
  cevher: { ad: metin('veri.demir_cevheri'), baz: 44 },
  yakit:  { ad: metin('veri.yakit'), baz: 58 },
  ilac:   { ad: metin('veri.ilac'), baz: 125 },
  elek:   { ad: metin('veri.elektronik'), baz: 190 },
  silah:  { ad: metin('veri.silah_parcasi'), baz: 270 },
  luks:   { ad: metin('veri.luks_esya'), baz: 430 },
  eser:   { ad: metin('veri.eski_dunya_kalintisi'), baz: 680 },
};

// z ekseninde gemilerin altında durur, o yüzden konum düzlemdeki izdüşümüdür
const GEZEGENLER = [
  { id: 'dunya',   ad: metin('veri.dunya'),   x: 0,     y: 0,     r: 92,  tur: 0, bulut: 7, hava: [.95, .62, .3],  donus: .006, bas: .35 },
  { id: 'ay',      ad: metin('veri.ay'),      x: 640,   y: 430,   r: 36,  tur: 1, hava: null, donus: .004, bas: 0 },
  { id: 'mars',    ad: metin('veri.mars'),    x: -1900, y: 1500,  r: 66,  tur: 2, hava: [1, .5, .3], donus: .008, bas: 0 },
  { id: 'venus',   ad: metin('veri.venus'),   x: -1500, y: -1150, r: 80,  tur: 3, hava: [1, .8, .4], donus: .01, bas: 0 },
  { id: 'jupiter', ad: metin('veri.jupiter'), x: 2700,  y: 1900,  r: 180, tur: 4, hava: [.9, .7, .5], donus: .012, bas: 0 },
  { id: 'saturn',  ad: metin('veri.saturn'),  x: 3300,  y: -1300, r: 125, tur: 5, hava: [.95, .85, .6], donus: .012, bas: 0, halka: 1 },
  { id: 'aurea',   ad: metin('veri.aurea'),   x: 6800,  y: -4200, r: 105, tur: 6, bulut: 8, hava: [.35, .7, 1.4], donus: .006, bas: 0 },
];

const ISTASYONLAR = [
  { id: 'dunya', ad: metin('veri.yorunge_7'), yer: metin('veri.dunya'), x: 105, y: 38, m: 'ist_eski', gemi: 4, not: metin('veri.asagida_nefes_alinmiyor_kalan'),
    k: { su: 1.8, gida: 1.7, hurda: .6, cevher: 1.2, yakit: 1.1, ilac: 1.6, elek: .95, silah: 1.1, luks: 1.05, eser: .75 } },
  { id: 'ay', ad: metin('veri.tycho_kulesi'), yer: metin('veri.ay'), x: 700, y: 470, m: 'ist_kule', gemi: 4, not: metin('veri.maden_kasabasi_toz_her'),
    k: { su: 1.35, gida: 1.25, hurda: 1.35, cevher: .68, yakit: .8, ilac: 1.1, elek: 1.15, silah: 1, luks: 1, eser: .95 } },
  { id: 'mars', ad: metin('veri.olympus_rihtimi'), yer: metin('veri.mars'), x: -1805, y: 1545, m: 'ist_halka', gemi: 6, not: metin('veri.seralar_ve_dokumhaneler_mars'),
    k: { su: 1.2, gida: .62, hurda: 1.6, cevher: .75, yakit: 1.25, ilac: .95, elek: 1.3, silah: .8, luks: 1.15, eser: 1.15 } },
  { id: 'venus', ad: metin('veri.sari_bulut'), yer: metin('veri.venus'), x: -1395, y: -1105, m: 'ist_kule', gemi: 5, not: metin('veri.bulutlarin_ustunde_kurulu_ilac'),
    k: { su: 1.6, gida: 1.35, hurda: 1, cevher: 1.15, yakit: .85, ilac: .6, elek: 1.1, silah: 1.1, luks: 1.1, eser: 1.05 } },
  { id: 'karakol', ad: metin('veri.kalkan_karakolu'), yer: metin('veri.karakol'), x: -850, y: 820, m: 'ist_asker', gemi: 7, not: metin('veri.ordunun_yakit_ve_cephane'),
    k: { su: 1.15, gida: 1.35, hurda: 1.2, cevher: 1.3, yakit: 1.35, ilac: 1.35, elek: 1.1, silah: 1.5, luks: .95, eser: .9 } },
  { id: 'jupiter', ad: metin('veri.buyuk_goz'), yer: metin('veri.jupiter'), x: 2850, y: 1960, m: 'ist_halka', gemi: 8, not: metin('veri.gaz_toplayicilarinin_baskenti_yakit'),
    k: { su: .95, gida: 1.2, hurda: 1.1, cevher: 1.25, yakit: .48, ilac: 1.15, elek: .7, silah: 1.15, luks: 1.2, eser: 1.3 } },
  { id: 'saturn', ad: metin('veri.halka_kapisi'), yer: metin('veri.saturn'), x: 3440, y: -1230, m: 'ist_halka', gemi: 9, not: metin('veri.halkalardan_buz_kesip_su'),
    k: { su: .4, gida: 1.1, hurda: .9, cevher: .9, yakit: .9, ilac: 1.3, elek: 1.3, silah: 1.2, luks: .75, eser: 1.2 } },
  { id: 'aurea', ad: metin('veri.altin_rihtim'), yer: metin('veri.aurea'), x: 6930, y: -4140, m: 'ist_altin', gemi: 10, vip: 1, not: metin('veri.temiz_hava_mavi_deniz'),
    k: { su: .9, gida: .85, hurda: .5, cevher: .8, yakit: 1.2, ilac: .8, elek: 1, silah: 1.35, luks: 1.8, eser: 2.1 } },
  { id: 'kara', ad: metin('veri.kara_pazar'), yer: metin('veri.kemik_tarlasi'), x: 1500, y: -2300, m: 'ist_kara', gemi: 6, kara: 1, not: metin('veri.soru_sorulmaz_kayit_tutulmaz'),
    k: { su: 1.2, gida: 1.2, hurda: 1.3, cevher: 1, yakit: 1, ilac: 1.5, elek: .85, silah: .65, luks: .6, eser: .75 } },
];

const SIGINAK = { id: 'siginak', ad: metin('veri.siginak'), x: -2750, y: -250 };

const BOLGELER = [
  { ad: metin('veri.kizil_kusak'),   x: 500,  y: 2400,  r: 750, sev: 0, renk: [.5, .08, .05] },
  { ad: metin('veri.kemik_tarlasi'), x: 1500, y: -2300, r: 750, sev: 1, renk: [.35, .22, .1] },
  { ad: metin('veri.kara_bulutsu'),  x: 4900, y: -3000, r: 900, sev: 2, renk: [.3, .05, .35] },
];
const AUREA_R = 900, VIP_FIYAT = 75000, DUNYA_SINIR = 9800;

// ---------- Genişleme: silah, fraksiyon, ekip, meslek ----------
// Oyuncunun takabildiği 8 silah. hasar değeri geminin güç çarpanıyla büyür.
const ANA = {
  barut:  { ad: metin('veri.makineli_top'),     fiyat: 800,   not: metin('veri.ucuz_ve_guvenilir'), hasar: 5,   hiz: 9,  mermi: 190, sac: .05,  isi: .042, renk: [3.2, 1.7, .5], boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  top:    { ad: metin('veri.otomatik_top'),     fiyat: 6000,  not: metin('veri.agir_mermi_sert_tepme'), hasar: 7.8, hiz: 8,  mermi: 220, sac: .025, isi: .045, renk: [3.4, 1.1, .3], boy: 4, en: .5, ses: 'top', duman: 1 },
  kizil:  { ad: metin('veri.kizil_lazer'),      fiyat: 3000,  not: metin('veri.baslangic_lazeri_mermi_harcamaz'), hasar: 4.4, hiz: 11, mermi: 300, sac: .02, isi: .04, renk: [4.2, .12, .1], boy: 6, en: .27, ses: 'lazer', lz: 1 },
  lazer:  { ad: metin('veri.atimli_lazer'),     fiyat: 18000, not: metin('veri.hizli_ve_isabetli'), hasar: 6.3, hiz: 12, mermi: 330, sac: .012, isi: .035, renk: [.2, 1.5, 3.9], boy: 7, en: .3, ses: 'lazer', lz: 1 },
  isin:   { ad: metin('veri.kesintisiz_lazer'), fiyat: 34000, not: metin('veri.kayalari_uc_kat_hizli'), hasar: 8.5, hiz: 10, mermi: 330, sac: 0, isi: .04, renk: [1.7, 3.2, .4], boy: 7, en: .4, ses: 'lazer', isin: 1, lz: 1 },
  yesil:  { ad: metin('veri.yesil_lazer'),      fiyat: 52000, not: metin('veri.agir_atisli_yuksek_hasarli'), hasar: 12, hiz: 8, mermi: 350, sac: .01, isi: .046, renk: [.35, 3.5, .7], boy: 9, en: .38, ses: 'lazer', lz: 1 },
  mor:    { ad: metin('veri.mor_lazer'),        fiyat: 140000, not: metin('veri.en_guclu_lazer'), hasar: 21, hiz: 6.5, mermi: 390, sac: .006, isi: .06, renk: [2.5, .55, 4], boy: 12, en: .5, ses: 'lazer', lz: 1 },
  plazma: { ad: metin('veri.plazma_topu'),      fiyat: 60000, not: metin('veri.yavas_ama_yuksek_hasarli'), hasar: 17, hiz: 6, mermi: 240, sac: .015, isi: .06, renk: [1.2, 1.4, 4], boy: 4.5, en: 1.1, ses: 'plazma' },
};
const OZEL = {
  fuze:    { ad: metin('veri.gudumlu_fuze'), fiyat: 9000,  not: metin('veri.hedefini_kendi_bulur'), hasar: 45,  ara: .5,  mermi: 150, omur: 2.6, sac: .1, renk: [3, 1.6, .5], boy: 3, en: .7, ses: 'top', guv: 3.4, alan: 7, duman: 1, cep: 60, mad: metin('veri.fuze'), mf: 45 },
  torpido: { ad: metin('veri.torpido'),      fiyat: 45000, not: metin('veri.istasyonlara_dort_kat_hasar'), hasar: 170, ara: 2.2, mermi: 95, omur: 3.4, sac: 0, renk: [3.6, .7, .4], boy: 5, en: 1.6, ses: 'plazma', guv: .8, alan: 24, duman: 1, cep: 20, mad: metin('veri.torpido'), mf: 240 },
  ray:     { ad: metin('veri.manyetik_top'), fiyat: 80000, not: metin('veri.onune_geleni_delip_gecer'), hasar: 120, ara: 1.1, mermi: 460, omur: .55, sac: 0, renk: [2.4, 3, 4], boy: 14, en: .7, ses: 'ray', delici: 1, cep: 40, mad: metin('veri.manyetik_mermi'), mf: 130 },
};
const PERK = {
  gaz:     { ad: metin('veri.son_gaz'), not: metin('veri.iki_kat_hiz') },
  hayalet: { ad: metin('veri.hayalet'), not: metin('veri.kimse_seni_hedef_alamaz') },
  zirh:    { ad: metin('veri.agir_zirh'), not: metin('veri.hasarin_dortte_birini_alirsin') },
  namlu:   { ad: metin('veri.seri_ates'), not: metin('veri.iki_kat_atis_isinma') },
  tamir:   { ad: metin('veri.acil_tamir'), not: metin('veri.govdenin_ucte_birini_onarir') },
  zaman:   { ad: metin('veri.yavaslatma'), not: metin('veri.dusmanlar_yari_hizda_kalir') },
  oc:      { ad: metin('veri.tam_guc'), not: metin('veri.iki_kat_hasar') },
  duvar:   { ad: metin('veri.tam_kalkan'), not: metin('veri.hic_hasar_almazsin') },
  emp:     { ad: metin('veri.emp_dalgasi'), not: metin('veri.yakindakiler_ates_edemez') },
  yaylim:  { ad: metin('veri.yaylim'), not: metin('veri.her_yone_fuze_yagdirir') },
};
const PERK_SURE = 5, PERK_BEKLE = 28;
[[1, 'barut', 1, 'gaz'], [1.8, 'barut', 1, 'hayalet'], [1.8, 'barut', 2, 'zirh'], [1.9, 'top', 2, 'namlu'], [1.9, 'top', 3, 'tamir'], [2.3, 'lazer', 2, 'zaman'], [2.5, 'plazma', 3, 'oc'], [3.8, 'plazma', 4, 'duvar'], [5.4, 'plazma', 5, 'emp'], [9, 'plazma', 6, 'yaylim']]
  .forEach(([guc, silah, ekip, perk], i) => Object.assign(GEMILER[i], { guc, silah, ekip, perk, koltuk: 2 + Math.floor(GEMILER[i].yuk * .3) }));

const GELISTIR = {
  motor:  { ad: metin('veri.motor'),   not: metin('veri.hiz_ve_donus'), k: .06 }, zirh: { ad: metin('veri.zirh'), not: metin('veri.govde'), k: .14 }, kalkan: { ad: metin('veri.kalkan'), not: metin('veri.kalkan_gucu'), k: .14 },
  silah:  { ad: metin('veri.silah'),   not: metin('veri.hasar'), k: .1 }, ambar: { ad: metin('veri.ambar'), not: metin('veri.yuk_alani'), k: .14 }, sogut: { ad: metin('veri.sogutma'), not: metin('veri.daha_az_isinma'), k: .11 },
};
const BOYALAR = { '#c8432b': metin('veri.kizil'), '#d9962e': metin('veri.hardal'), '#3f7d4e': metin('veri.zeytin'), '#2f6fae': metin('veri.mavi'), '#7a4bb0': metin('veri.mor'), '#e6e2d8': metin('veri.beyaz'), '#26282c': metin('veri.siyah'), '#d66b9a': metin('veri.pembe') };
const ALEVLER = { '#ff8a3a': metin('veri.turuncu'), '#6fb4ff': metin('veri.mavi'), '#4affa0': metin('veri.yesil'), '#c070ff': metin('veri.mor'), '#ff3a4a': metin('veri.kirmizi') };

const FRAK = {
  asker:  { ad: metin('veri.dunya_ordusu'), asker: metin('veri.dunya_askeri'), renk: '#8fc56b' },
  birlik: { ad: metin('veri.mars_birligi'), asker: metin('veri.mars_askeri'), renk: '#f28cb0', not: metin('veri.mars_ve_venus_iscilerinin') },
  konsor: { ad: metin('veri.halka_konsorsiyumu'), asker: metin('veri.konsorsiyum_askeri'), renk: '#5fd8c8', not: metin('veri.jupiter_ve_saturn_sirketlerinin') },
};
const SAHIP0 = { dunya: 'asker', ay: 'asker', karakol: 'asker', mars: 'birlik', venus: 'birlik', jupiter: 'konsor', saturn: 'konsor', aurea: 'parali', kara: 'korsan' };
const RUTBE = [[0, metin('veri.er'), 60], [40, metin('veri.onbasi'), 180], [120, metin('veri.tegmen'), 450], [300, metin('veri.yuzbasi'), 1100], [700, metin('veri.general'), 3000]];
const IST_CAN = { dunya: 30000, ay: 12000, karakol: 34000, mars: 22000, venus: 17000, jupiter: 30000, saturn: 25000, aurea: 110000, kara: 22000 };
TARAF.asker.ad = metin('veri.dunya_askeri'); TARAF.birlik = { ad: metin('veri.mars_askeri'), renk: FRAK.birlik.renk }; TARAF.konsor = { ad: metin('veri.konsorsiyum_askeri'), renk: FRAK.konsor.renk }; TARAF.dost = { ad: metin('veri.filom'), renk: '#8affc8' };
TIPLER.birlik = [
  { ad: metin('veri.cekic'), m: 'birlik', govde: 170, kalkan: 30, hiz: 72, donus: 2.4, silah: 'ikiz', odul: 0, sv: 0 }, { ad: metin('veri.balyoz'), m: 'birlik', govde: 400, kalkan: 120, hiz: 80, donus: 2.5, silah: 'top', odul: 0, sv: 3 },
  { ad: metin('veri.kizil_kartal'), m: 'kartal', boya: '#a83244', govde: 760, kalkan: 240, hiz: 86, donus: 2.4, silah: 'plazma', odul: 0, sv: 5 }, { ad: metin('veri.kizil_korvet'), m: 'muhafiz', boya: '#a83244', govde: 1600, kalkan: 600, hiz: 66, donus: 1.6, silah: 'agir', taret: 2, odul: 0, sv: 7 } ];
TIPLER.konsor = [
  { ad: metin('veri.igne'), m: 'konsor', govde: 100, kalkan: 110, hiz: 82, donus: 2.7, silah: 'ikiz', odul: 0, sv: 0 }, { ad: metin('veri.nester'), m: 'konsor', govde: 240, kalkan: 280, hiz: 92, donus: 2.8, silah: 'lazer', odul: 0, sv: 3 },
  { ad: metin('veri.konsorsiyum_engeregi'), m: 'engerek', boya: '#2f9f98', govde: 420, kalkan: 520, hiz: 96, donus: 2.8, silah: 'lazer', odul: 0, sv: 5 }, { ad: metin('veri.konsorsiyum_firkateyni'), m: 'firtina', boya: '#2f9f98', govde: 1300, kalkan: 1300, hiz: 60, donus: 1.4, silah: 'agir', taret: 3, odul: 0, sv: 7 } ];
TIPLER.parali.unshift({ ad: metin('veri.parali_pilot'), m: 'parali', govde: 170, kalkan: 100, hiz: 84, donus: 2.6, silah: 'ikiz', odul: 0, sv: 0, gezgin: 1 });
const KRUVAZIYER = { ad: metin('veri.kruvaziyer'), m: 'kruvaziyer', govde: 1900, kalkan: 700, hiz: 26, donus: .5, odul: 0, sv: 0 };

// Haydut ve korsan gücü rastgele. şans, can çarpanı, hasar çarpanı, boy, ödül çarpanı
const BELA = [ { s: .03, ad: metin('veri.efsane'), can: 9, hasar: 2.4, boy: 1.55, odul: 9 }, { s: .11, ad: metin('veri.belali'), can: 3.6, hasar: 1.7, boy: 1.28, odul: 5 }, { s: .32, ad: metin('veri.azili'), can: 1.8, hasar: 1.25, boy: 1.12, odul: 2 } ];
const LAKAP = [metin('veri.kor_riza'), metin('veri.demir_dis'), metin('veri.kanli_selim'), metin('veri.yarali_kurt'), metin('veri.deli_nuri'), metin('veri.kara_sahin'), metin('veri.jilet'), metin('veri.cengel_kemal'), metin('veri.azrail'), metin('veri.topal_baron')];
const ISIMLER = [metin('veri.taryk'), metin('veri.ilexa'), metin('veri.noveq'), metin('veri.sarvo'), metin('veri.quillan'), metin('veri.ondra'), metin('veri.jexa'), metin('veri.brannok'), metin('veri.velka'), metin('veri.ryzo'), metin('veri.mirax'), metin('veri.kordan'), metin('veri.thessa'), metin('veri.umbrik'), metin('veri.pyrana'), metin('veri.dexen'), metin('veri.luvek'), metin('veri.ashka'), metin('veri.orvik'), metin('veri.zenna')];
const ROL = { pilot: { ad: metin('veri.pilot'), not: metin('veri.bos_gemini_ucurur_seninkini'), f: 1.3 }, nisanci: { ad: metin('veri.nisanci'), not: metin('veri.hasari_artirir'), f: 1 }, muhendis: { ad: metin('veri.muhendis'), not: metin('veri.ucarken_onarir_kalkani_hizli'), f: 1.1 }, madenci: { ad: metin('veri.madenci'), not: metin('veri.kayadan_daha_cok_maden'), f: .8 } };

MALLAR.altin = { ad: metin('veri.altin_cevheri'), baz: 230 }; MALLAR.kristal = { ad: metin('veri.kristal'), baz: 360 };
const EKFIYAT = { dunya: [1.15, 1.2], ay: [.9, 1.05], mars: [1, 1.3], venus: [1.1, 1.25], karakol: [.95, 1.1], jupiter: [1.3, .95], saturn: [1.2, .8], aurea: [1.9, 1.7], kara: [.85, .9] };
for (const i of ISTASYONLAR) [i.k.altin, i.k.kristal] = EKFIYAT[i.id];
const MADENLER = [ { ad: metin('veri.ay_kusagi'), x: 1150, y: -420, r: 380, zengin: 0 }, { ad: metin('veri.buz_halkasi'), x: 2650, y: -650, r: 420, zengin: 1 } ];
const DUKKAN = { dunya: [metin('veri.su_bayii'), 9000], ay: [metin('veri.kazma_dukkani'), 12000], mars: [metin('veri.sera'), 20000], venus: [metin('veri.eczane'), 26000], karakol: [metin('veri.kantin'), 30000], jupiter: [metin('veri.yakit_istasyonu'), 55000], saturn: [metin('veri.buz_fabrikasi'), 60000], aurea: [metin('veri.mucevherci'), 240000], kara: [metin('veri.gizli_bar'), 40000] };
const PAKET = [metin('veri.muhurlu_zarf'), metin('veri.kan_ornegi'), metin('veri.yedek_parca'), metin('veri.aile_yadigari'), metin('veri.soguk_kutu'), metin('veri.sifreli_disk'), metin('veri.dogum_gunu_paketi'), metin('veri.tohum_sandigi')];

// ---------- Üçüncü sürüm: silah çeşitleri, yeni yerler, korsan elebaşıları, kara borsa ----------
// Çevredeki gemilerin silah kalıpları. Hasar, geminin gücüne göre atış başına dağıtılır.
const KALIP = [
  { ad: 'makineli',        hiz: 9,   mermi: 190, sac: .05,  renk: [3.2, 1.7, .5],  boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  { ad: metin('veri.sacma_topu'),      hiz: 1.5, mermi: 175, sac: .2,   renk: [3.4, 2.3, .9],  boy: 1.8, en: .34, ses: 'top', sayi: 7, menzil: 105, duman: 1 },
  { ad: metin('veri.gudumlu_fuze_2'),    hiz: .8,  mermi: 125, sac: .25,  renk: [3, 1.5, .5],    boy: 3,   en: .7,  ses: 'top', guv: 1.5, alan: 8, omur: 2.4, menzil: 200 },
  { ad: metin('veri.plazma_kuresi'),   hiz: 2.6, mermi: 150, sac: .05,  renk: [1.9, .8, 3.8],  boy: 2.2, en: 1.9, ses: 'plazma' },
  { ad: 'gatling',         hiz: 19,  mermi: 230, sac: .09,  renk: [3.4, 2.6, .8],  boy: 2.4, en: .22, ses: 'barut' },
  { ad: metin('veri.alev_puskurtucu'), hiz: 14,  mermi: 105, sac: .2,   renk: [3.4, 1.3, .25], boy: 2,   en: 1.6, ses: 'alev', alev: 1, omur: .75, menzil: 72 },
  { ad: metin('veri.agir_havan'),      hiz: .9,  mermi: 130, sac: .04,  renk: [3.6, .9, .25],  boy: 3.4, en: 1.5, ses: 'top', alan: 12, duman: 1 },
  { ad: metin('veri.asit_puskurtucu'), hiz: 4,   mermi: 140, sac: .08,  renk: [1.1, 3.4, .35], boy: 1.9, en: 1.3, ses: 'alev' },
  { ad: metin('veri.civi_tufegi'),     hiz: 3.2, mermi: 330, sac: .015, renk: [2.6, 2.7, 3],   boy: 6,   en: .18, ses: 'top' },
  { ad: metin('veri.buz_ignesi'),      hiz: 6,   mermi: 210, sac: .1,   renk: [1.3, 2.3, 3.6], boy: 2.6, en: .5,  ses: 'plazma', sayi: 2 },
];
// Bütün askerler lazer kullanır, her ordunun rengi ayrı
const LAZER_RENK = { asker: [.45, 3.4, .7], birlik: [3.8, .35, .55], konsor: [.4, 2.7, 3.6], parali: [2.2, .6, 3.8], gorzan: [2.6, 3.3, .15] };
const LAZER = [
  { ad: metin('veri.atimli_lazer_2'), hiz: 8,   mermi: 330, sac: .02, boy: 8,  en: .3, ses: 'lazer' },
  { ad: metin('veri.cift_lazer'),   hiz: 5,   mermi: 310, sac: .03, boy: 9,  en: .3, ses: 'lazer', sayi: 2, yan: 1.6 },
  { ad: metin('veri.mizrak_lazer'), hiz: 1.7, mermi: 430, sac: .01, boy: 24, en: .55, ses: 'ray' },
  { ad: metin('veri.seri_lazer'),   hiz: 14,  mermi: 350, sac: .05, boy: 5,  en: .22, ses: 'lazer' },
];
const LAZER_TARET = Object.fromEntries(Object.entries(LAZER_RENK).map(([k, renk]) => [k, { ad: metin('veri.lazer_taret'), hasar: 16, hiz: 4, mermi: 320, sac: .03, isi: 0, renk, boy: 7, en: .28, ses: 'lazer' }]));

// Yalnız kara borsada satılan silahlar
ANA.alev = { ad: metin('veri.alev_puskurtucu_2'), yasak: 1, fiyat: 48000, not: metin('veri.yakina_alev_sacar_zirhi'), hasar: 8.5, hiz: 16, mermi: 125, sac: .17, isi: .024, renk: [3.6, 1.5, .3], boy: 2, en: 2, ses: 'alev', alev: 1, omur: .72 };
ANA.ark = { ad: metin('veri.ark_topu'), yasak: 1, fiyat: 120000, not: metin('veri.hedeften_hedefe_atlar'), hasar: 24, hiz: 4.5, mermi: 900, sac: 0, isi: .055, renk: [1.6, 2.2, 4.4], boy: 1, en: .3, ses: 'ark', ark: 1 };
OZEL.nukleer = { ad: metin('veri.nukleer_baslik'), yasak: 1, ilk: 1, fiyat: 400000, not: metin('veri.bir_buyuk_gemiyi_tek'), hasar: 950, ara: 4, mermi: 85, omur: 3.2, sac: 0, renk: [4, 3.4, 1.4], boy: 5, en: 2, ses: 'plazma', guv: .7, alan: 78, duman: 1, cep: 2, mad: metin('veri.nukleer_baslik'), mf: 120000, nuk: 1 };
OZEL.tekillik = { ad: metin('veri.kara_delik_bombasi'), yasak: 1, fiyat: 150000, not: metin('veri.dusmanlari_icine_cekip_ezer'), hasar: 60, ara: 5, mermi: 110, omur: 1.1, sac: 0, renk: [2.4, .6, 4], boy: 3, en: 2.2, ses: 'ray', cep: 6, mad: metin('veri.cekim_cekirdegi'), mf: 1900, tek: 1 };

GEZEGENLER.push(
  { id: 'neptun', ad: metin('veri.neptun'), x: 6100, y: 1000, r: 110, tur: 9, hava: [.25, .5, 1.3], donus: .012, bas: 0 },
  { id: 'io', ad: metin('veri.io'), x: 3260, y: 2330, r: 34, tur: 10, hava: [1.1, .5, .15], donus: .01, bas: 0 });
ISTASYONLAR.push({ id: 'neptun', ad: metin('veri.derin_mavi'), yer: metin('veri.neptun'), x: 6220, y: 1060, m: 'ist_kule', gemi: 9, not: metin('veri.gunesten_en_uzak_liman'),
  k: { su: .7, gida: 1.5, hurda: 1, cevher: 1.1, yakit: .7, ilac: 1.4, elek: 1.2, silah: 1.1, luks: 1.3, eser: 1.4, altin: 1.25, kristal: .7 } });
SAHIP0.neptun = 'konsor'; IST_CAN.neptun = 26000; DUKKAN.neptun = [metin('veri.balikci_lokantasi'), 70000];
MADENLER.push({ ad: metin('veri.filo_mezarligi'), x: -900, y: -2900, r: 520, zengin: 0, enkaz: 1 });
const GUNES_YER = { id: 'gunes', ad: metin('veri.gunes'), x: -4300, y: 2700, r: 300 }, KARADELIK = { ad: metin('veri.kara_delik'), x: -3100, y: -3900, r: 130 };
const kuyruklu = { ad: metin('veri.kuyruklu_yildiz'), x: 0, y: 0, r: 260, a: 0 };

// Kaçakçıların, korsanların ve pasifistlerin gezegenleri. Çevrelerindeki kurallar sektor.js içinde
TARAF.mafya = { ad: metin('veri.mafya'), renk: '#e0a83c' }; TARAF.uzayli = { ad: metin('veri.pasifist'), renk: '#e48bff' };
TIPLER.mafya = [
  { ad: metin('veri.fedai'), m: 'mafya', govde: 260, kalkan: 160, hiz: 84, donus: 2.6, silah: 'top', odul: 1500, sv: 0 }, { ad: metin('veri.tahsilatci'), m: 'mafya', govde: 640, kalkan: 420, hiz: 86, donus: 2.5, silah: 'plazma', odul: 4800, sv: 0 },
  { ad: metin('veri.baronun_gemisi'), m: 'muhafiz', boya: '#26282c', govde: 2400, kalkan: 1400, hiz: 60, donus: 1.5, silah: 'agir', taret: 2, odul: 16000, sv: 0 } ];
TIPLER.uzayli = [ { ad: metin('veri.suzulen'), m: 'uzayli', govde: 400, kalkan: 700, hiz: 58, donus: 1.8, odul: 0, sv: 0 }, { ad: metin('veri.yuva_gemisi'), m: 'uzayli_ana', govde: 5000, kalkan: 8000, hiz: 18, donus: .35, odul: 0, sv: 0 } ];
GEZEGENLER.push(
  { id: 'kacak', ad: metin('veri.zifir'), x: 500, y: -4350, r: 84, tur: 12, hava: [.8, .35, .6], donus: .008, bas: 0 },
  { id: 'korsan', ad: metin('veri.skarn'), x: 4700, y: 3050, r: 90, tur: 13, hava: [1.2, .3, .12], donus: .007, bas: 0 },
  { id: 'uzayli', ad: metin('veri.vaelis'), x: -4150, y: -1650, r: 112, tur: 14, bulut: 8, hava: [.5, .75, 1.5], donus: .009, bas: 0 });
ISTASYONLAR.push(
  { id: 'kacak', ad: metin('veri.konteyner_limani'), yer: metin('veri.zifir'), x: 615, y: -4300, m: 'ist_kacak', gemi: 6, kara: 1, not: metin('veri.yasak_olan_her_sey'), k: { su: 1.3, gida: 1.25, hurda: 1.2, cevher: 1.05, yakit: 1.05, ilac: 1.7, elek: .8, silah: .6, luks: .55, eser: .7, altin: .8, kristal: .85 } },
  { id: 'korsan', ad: metin('veri.kancali_kale'), yer: metin('veri.skarn'), x: 4820, y: 3110, m: 'ist_korsan', gemi: 7, kara: 1, not: metin('veri.kapi_herkese_acik_cikarken'), k: { su: 1.5, gida: 1.6, hurda: .7, cevher: 1.1, yakit: 1.25, ilac: 1.6, elek: 1, silah: .75, luks: .65, eser: .85, altin: .95, kristal: .95 } },
  { id: 'uzayli', ad: metin('veri.sessiz_koza'), yer: metin('veri.vaelis'), x: -4010, y: -1590, m: 'ist_uzayli', gemi: 6, baris: 1, not: metin('veri.savasi_cok_once_biraktilar'), k: { su: .55, gida: .55, hurda: 1.35, cevher: .7, yakit: .6, ilac: .5, elek: .62, silah: 1.2, luks: .7, eser: 1.4, altin: 1.25, kristal: .5 } });
Object.assign(SAHIP0, { kacak: 'mafya', korsan: 'korsan', uzayli: 'uzayli' }); Object.assign(IST_CAN, { kacak: 40000, korsan: 38000, uzayli: 90000 });
Object.assign(DUKKAN, { kacak: [metin('veri.kumarhane'), 65000], korsan: [metin('veri.meyhane'), 50000], uzayli: [metin('veri.kristal_bahcesi'), 110000] });
const PERK_FIYAT = { gaz: 5000, hayalet: 12000, zirh: 14000, tamir: 16000, namlu: 20000, zaman: 24000, oc: 32000, emp: 38000, duvar: 45000, yaylim: 60000 };

// Gorzan: pasifistlerin aksine saldırgan uzaylı ırkı. İlişki düzelmeden kimseyi limanlarına almazlar (sert)
FRAK.gorzan = { ad: metin('veri.gorzan'), asker: metin('veri.gorzan_savascisi'), renk: '#c6f032' }; TARAF.gorzan = { ad: metin('veri.gorzan'), renk: FRAK.gorzan.renk };
TIPLER.gorzan = [
  { ad: metin('veri.orak'), m: 'gorzan', govde: 220, kalkan: 0, hiz: 80, donus: 2.7, silah: 'ikiz', odul: 0, sv: 0 }, { ad: metin('veri.kiyici'), m: 'gorzan', govde: 520, kalkan: 60, hiz: 90, donus: 2.8, silah: 'top', odul: 0, sv: 3 },
  { ad: metin('veri.kemikkiran'), m: 'gorzan', boya: '#7a2a1c', govde: 1050, kalkan: 160, hiz: 92, donus: 2.7, silah: 'plazma', odul: 0, sv: 5 }, { ad: metin('veri.suru_gemisi'), m: 'gorzan_ana', govde: 2600, kalkan: 500, hiz: 58, donus: 1.3, silah: 'agir', taret: 3, odul: 0, sv: 7 } ];
GEZEGENLER.push({ id: 'gorza', ad: metin('veri.gorza'), x: 7150, y: -1450, r: 98, tur: 15, hava: [.75, 1, .15], donus: .008, bas: 0 });
ISTASYONLAR.push({ id: 'gorza', ad: metin('veri.kiskac'), yer: metin('veri.gorza'), x: 7280, y: -1390, m: 'ist_gorzan', gemi: 8, sert: 1, not: metin('veri.burada_guclu_olan_konusur'), k: { su: 1.7, gida: 1.8, hurda: .6, cevher: .6, yakit: .9, ilac: 1.7, elek: 1.45, silah: .5, luks: .85, eser: 1.1, altin: .6, kristal: 1.2 } });
SAHIP0.gorza = 'gorzan'; IST_CAN.gorza = 70000; DUKKAN.gorza = [metin('veri.dovus_cukuru'), 95000];

// Boşluğun rengi bulunduğun yere göre değişir
const FON = [ [0, 0, 1500, [.2, .11, .04]], [-1900, 1500, 1500, [.3, .07, .05]], [-1500, -1150, 1300, [.26, .19, .04]], [2700, 1900, 1700, [.27, .13, .05]], [3300, -1300, 1500, [.2, .16, .07]], [6100, 1000, 1900, [.02, .1, .36]], [6800, -4200, 1700, [.03, .16, .3]], [-900, -2900, 1100, [.05, .13, .12]], [-3100, -3900, 1600, [.26, .07, .3]], [-4300, 2700, 1700, [.42, .2, .04]], [1150, -420, 900, [.1, .1, .14]], [500, -4350, 1300, [.26, .06, .2]], [4700, 3050, 1400, [.36, .04, .02]], [-4150, -1650, 1600, [.1, .1, .4]], [7150, -1450, 1500, [.2, .27, .03]] ];

// Korsan bölgelerinin elebaşıları
const PATRON = [
  { ad: metin('veri.kizil_kaptan'), gemi: metin('veri.kan_kalyonu'), m: 'kalyon', boya: '#8a1a14', govde: 3200, kalkan: 1200, hiz: 38, donus: .8, silah: 'top', taret: 3, odul: 24000, kat: 1 },
  { ad: metin('veri.kemik_kral'), gemi: metin('veri.mezar_tasi'), m: 'dretnot', boya: '#b8ac90', govde: 11000, kalkan: 4000, hiz: 34, donus: .7, silah: 'plazma', taret: 4, odul: 90000, kat: 2 },
  { ad: metin('veri.gece_ana'), gemi: metin('veri.son_fener'), m: 'dretnot', boya: '#4a2466', govde: 34000, kalkan: 14000, hiz: 38, donus: .8, silah: 'agir', taret: 6, odul: 300000, kat: 3 },
];
const KALYON = [
  { ad: metin('veri.calinti_yolcu_gemisi'), m: 'kalyon', govde: 1100, kalkan: 300, hiz: 32, donus: .7, silah: 'top', taret: 2, odul: 5200, sv: 0 },
  { ad: metin('veri.zirhli_yolcu_gemisi'), m: 'kalyon', govde: 2600, kalkan: 900, hiz: 34, donus: .7, silah: 'top', taret: 3, odul: 14000, sv: 0 },
  { ad: metin('veri.zirhli_kale'), m: 'kalyon', govde: 6000, kalkan: 2400, hiz: 36, donus: .7, silah: 'plazma', taret: 4, odul: 36000, sv: 0 },
];
// Haritada gidilebilecek diğer yerler
const YERLER = [ ...BOLGELER.map(b => ({ ad: b.ad, x: b.x + b.r * .6, y: b.y, not: metin('veri.korsan_bolgesi'), nokta: 1, renk: '#ff6a58' })), ...MADENLER.map(m => ({ ad: m.ad, x: m.x, y: m.y, not: m.enkaz ? metin('veri.batik_gemiler') : metin('veri.maden'), nokta: 1, renk: '#d8c49a' })), { ad: metin('veri.gunes'), x: GUNES_YER.x + 620, y: GUNES_YER.y - 200, not: metin('veri.fazla_yaklasma'), nokta: 1, renk: '#ffb347' }, { ad: metin('veri.kara_delik'), x: KARADELIK.x + 300, y: KARADELIK.y + 60, not: metin('veri.cevresinde_degerli_enkaz_donuyor'), nokta: 1, renk: '#c79bff' }, Object.assign(kuyruklu, { not: metin('veri.kuyrugundan_kristal_dokulur'), renk: '#9fe0ff' }) ];
const KACAK = [metin('veri.sahte_pasaport'), metin('veri.muhursuz_sandik'), metin('veri.kayit_disi_silah'), metin('veri.calinti_tablo'), metin('veri.yasak_tohum'), metin('veri.sahipsiz_robot'), metin('veri.isimsiz_kasa')];

// Lazer dışındaki ana silahlar mermi harcar. cep: en fazla mermi, mf: bir merminin fiyatı
for (const [k, mad, cep, mf] of [['barut', metin('veri.makineli_mermisi'), 600, .25], ['top', metin('veri.top_mermisi'), 400, 1.2], ['plazma', metin('veri.plazma_hucresi'), 260, 5], ['alev', metin('veri.alev_yakiti'), 700, 2.5], ['ark', metin('veri.ark_pili'), 200, 9]]) Object.assign(ANA[k], { mad, cep, mf });
LAZER_TARET.dost = { ...LAZER_TARET.konsor, renk: [.5, 3, 2.2] }; // taretler de lazerli, mermi istemez

// ---------- Büyük gemiler: korvetler ve kruvazörler ----------
// Listenin sonuna eklenir, çünkü kayıtlar gemiyi sırasıyla tutar. duzey: düşmanların ve işlerin ona göre ayarlandığı güç. satan: satıldığı limanlar
GEMILER.push(
  { ad: metin('veri.kama'),  m: 'kama',  fiyat: 1250000,  govde: 2300,  kalkan: 1600, hiz: 92, donus: 2.1, yuk: 130, taret: 4,  guc: 7,    silah: 'yesil',  ekip: 5,  perk: 'gaz',     duzey: 8,  satan: ['mars', 'karakol', 'jupiter'], not: metin('veri.catal_burunlu_hizli_korvet') },
  { ad: metin('veri.akrep'), m: 'akrep', fiyat: 2600000,  govde: 3800,  kalkan: 2600, hiz: 84, donus: 1.9, yuk: 170, taret: 5,  guc: 10.5, silah: 'mor',    ekip: 6,  perk: 'oc',      duzey: 9,  satan: ['jupiter', 'neptun'], not: metin('veri.kiskacli_saldiri_korveti_kuyrugundaki') },
  { ad: metin('veri.boran'), m: 'boran', fiyat: 4400000,  govde: 5600,  kalkan: 4000, hiz: 76, donus: 1.5, yuk: 300, taret: 7,  guc: 13,   silah: 'plazma', ekip: 7,  perk: 'yaylim',  duzey: 9,  satan: ['saturn', 'karakol'], not: metin('veri.uzun_govdeli_fuze_kruvazoru') },
  { ad: metin('veri.tunc'),  m: 'tunc',  fiyat: 7000000,  govde: 10000, kalkan: 5000, hiz: 66, donus: 1.2, yuk: 380, taret: 9,  guc: 15,   silah: 'plazma', ekip: 8,  perk: 'duvar',   duzey: 10, satan: ['mars', 'karakol'], not: metin('veri.kat_kat_zirhli_agir') },
  { ad: metin('veri.hakan'), m: 'hakan', fiyat: 12000000, govde: 13000, kalkan: 9500, hiz: 72, donus: 1.3, yuk: 450, taret: 10, guc: 19,   silah: 'mor',    ekip: 10, perk: 'emp',     duzey: 10, satan: ['neptun', 'aurea'], not: metin('veri.amiral_gemisi_bundan_buyugu') });
for (const g of GEMILER) g.koltuk ??= 2 + Math.floor(g.yuk * .3);
const gemiDuzey = (n = D.gemi) => GEMILER[n].duzey ?? n, satar = (i, n) => GEMILER[n].satan ? GEMILER[n].satan.includes(i.id) : n < i.gemi;
// Aynı modellerin çevrede dolaşan halleri. Rotaları src/buyuk.js içinde
const BUYUK = {
  kama:  { ad: metin('veri.kama_korveti'),     m: 'kama',  govde: 2600,  kalkan: 1600, hiz: 62, donus: 1.3, silah: 'agir',   taret: 4, odul: 0 },
  akrep: { ad: metin('veri.akrep_korveti'),    m: 'akrep', govde: 3800,  kalkan: 2300, hiz: 58, donus: 1.2, silah: 'agir',   taret: 4, odul: 0 },
  boran: { ad: metin('veri.boran_kruvazoru'),  m: 'boran', govde: 5600,  kalkan: 3600, hiz: 46, donus: .9,  silah: 'agir',   taret: 6, odul: 0 },
  tunc:  { ad: metin('veri.tunc_kruvazoru'),   m: 'tunc',  govde: 10000, kalkan: 4500, hiz: 40, donus: .7,  silah: 'agir',   taret: 7, odul: 0 },
  hakan: { ad: metin('veri.hakan_kruvazoru'),  m: 'hakan', govde: 13000, kalkan: 9000, hiz: 44, donus: .8,  silah: 'yildiz', taret: 7, odul: 0 },
};
