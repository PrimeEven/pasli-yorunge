// ---------- Oyun verileri. Dengeyi değiştirmek için önce buraya bak. ----------
const TAU = Math.PI * 2;

const SILAH = {
  barut:  { ad: 'Barutlu taramalı', hasar: 5,   hiz: 9,   mermi: 190, sac: .05,  isi: .042, renk: [3.2, 1.7, .5],  boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  ikiz:   { ad: 'İkiz taramalı',    hasar: 6,   hiz: 14,  mermi: 210, sac: .04,  isi: .03,  renk: [3.2, 2.1, .7],  boy: 3.4, en: .32, ses: 'barut', duman: 1 },
  top:    { ad: 'Seri top',         hasar: 14,  hiz: 8,   mermi: 220, sac: .025, isi: .045, renk: [3.4, 1.1, .3],  boy: 4,   en: .5,  ses: 'top', duman: 1 },
  lazer:  { ad: 'Darbeli lazer',    hasar: 14,  hiz: 12,  mermi: 330, sac: .012, isi: .035, renk: [.5, 3, 2.2],    boy: 7,   en: .3,  ses: 'lazer' },
  plazma: { ad: 'Plazma topu',      hasar: 42,  hiz: 6,   mermi: 240, sac: .015, isi: .06,  renk: [1.2, 1.4, 4],   boy: 4.5, en: 1.1, ses: 'plazma' },
  agir:   { ad: 'Ağır plazma',      hasar: 64,  hiz: 6,   mermi: 250, sac: .015, isi: .055, renk: [2.6, .9, 3.6],  boy: 5.5, en: 1.3, ses: 'plazma' },
  ray:    { ad: 'Raylı top',        hasar: 150, hiz: 3.6, mermi: 420, sac: .006, isi: .09,  renk: [2.4, 3, 4],     boy: 14,  en: .6,  ses: 'ray' },
  yildiz: { ad: 'Yıldız topu',      hasar: 230, hiz: 4,   mermi: 340, sac: .008, isi: .08,  renk: [4.5, 2.6, .8],  boy: 10,  en: 1.6, ses: 'ray' },
  taret:  { ad: 'Taret',            hasar: 16,  hiz: 4,   mermi: 270, sac: .04,  isi: 0,    renk: [3, 2.2, .8],    boy: 4,   en: .4,  ses: 'taret' },
};

// 10 satın alınabilir gemi, zayıftan güçlüye
const GEMILER = [
  { ad: 'Paslı Teneke', m: 'hurda',    fiyat: 0,       govde: 90,   kalkan: 20,   hiz: 62,  donus: 2.6, yuk: 10,  silah: 'barut',  taret: 0, not: 'Hurdalıktan toplama. Uçuyor, şimdilik.' },
  { ad: 'Serçe',        m: 'serce',    fiyat: 3500,    govde: 120,  kalkan: 45,   hiz: 84,  donus: 3.4, yuk: 16,  silah: 'ikiz',   taret: 0, not: 'Küçük, çevik, tek kişilik.' },
  { ad: 'Katır',        m: 'katir',    fiyat: 11000,   govde: 200,  kalkan: 70,   hiz: 70,  donus: 2.5, yuk: 42,  silah: 'ikiz',   taret: 0, not: 'Ticarete başlamak için sağlam bir yük gemisi.' },
  { ad: 'Atmaca',       m: 'atmaca',   fiyat: 26000,   govde: 240,  kalkan: 110,  hiz: 94,  donus: 3.4, yuk: 28,  silah: 'top',    taret: 0, not: 'Eski ordu avcısı. İt dalaşı için yapılmış.' },
  { ad: 'Kervan',       m: 'kervan',   fiyat: 58000,   govde: 420,  kalkan: 170,  hiz: 74,  donus: 2.2, yuk: 95,  silah: 'top',    taret: 1, not: 'Uzun yol tüccarı. Arkasını kollayan bir tareti var.' },
  { ad: 'Engerek',      m: 'engerek',  fiyat: 105000,  govde: 430,  kalkan: 260,  hiz: 106, donus: 3.6, yuk: 36,  silah: 'lazer',  taret: 0, not: 'Hızlı ve isabetli. Korsanlar bunu görünce yol değiştirir.' },
  { ad: 'Kartal',       m: 'kartal',   fiyat: 210000,  govde: 640,  kalkan: 400,  hiz: 100, donus: 3.1, yuk: 55,  silah: 'plazma', taret: 0, not: 'Ağır avcı. Plazma topları zırhı eritir.' },
  { ad: 'Muhafız',      m: 'muhafiz',  fiyat: 420000,  govde: 1050, kalkan: 650,  hiz: 86,  donus: 2.5, yuk: 95,  silah: 'agir',   taret: 2, not: 'İki taretli korvet. Tek başına küçük bir filo.' },
  { ad: 'Fırtına',      m: 'firtina',  fiyat: 850000,  govde: 1700, kalkan: 1100, hiz: 82,  donus: 2.1, yuk: 150, silah: 'ray',    taret: 4, not: 'Raylı topuyla uzaktan delip geçen fırkateyn.' },
  { ad: 'Hükümdar',     m: 'hukumdar', fiyat: 1800000, govde: 3200, kalkan: 2200, hiz: 78,  donus: 1.8, yuk: 240, silah: 'yildiz', taret: 6, not: 'Aurea tersanesinin gururu. Karşısında duran kalmaz.' },
];

const TARAF = {
  sivil:   { ad: 'Sivil',         renk: '#d9d4c7' },
  tuccar:  { ad: 'Tüccar',        renk: '#e8cf6a' },
  yolcu:   { ad: 'Yolcu',         renk: '#9fd0ea' },
  asker:   { ad: 'Asker',         renk: '#8fc56b' },
  korsan:  { ad: 'Korsan',        renk: '#ff4b3e' },
  haydut:  { ad: 'Haydut',        renk: '#ff9448' },
  parali:  { ad: 'Paralı asker',  renk: '#c79bff' },
  vip:     { ad: 'VIP',           renk: '#ffe9b0' },
};

// Haritada gezen gemiler. sv = hangi oyuncu gemisi seviyesinden itibaren çıkar
const TIPLER = {
  sivil: [
    { ad: 'Mekik', m: 'mekik', govde: 60, kalkan: 10, hiz: 44, donus: 1.8, odul: 0, sv: 0 },
    { ad: 'Serçe', m: 'serce', govde: 80, kalkan: 30, hiz: 60, donus: 2.4, odul: 0, sv: 0 },
    { ad: 'Teneke', m: 'hurda', govde: 70, kalkan: 0, hiz: 40, donus: 1.8, odul: 0, sv: 0 },
  ],
  tuccar: [
    { ad: 'Katır', m: 'katir', govde: 170, kalkan: 40, hiz: 42, donus: 1.5, silah: 'ikiz', odul: 0, sv: 0 },
    { ad: 'Kervan', m: 'kervan', govde: 340, kalkan: 110, hiz: 38, donus: 1.1, silah: 'top', odul: 0, sv: 0 },
  ],
  yolcu: [
    { ad: 'Yolcu gemisi', m: 'yolcu', govde: 300, kalkan: 90, hiz: 40, donus: 1, odul: 0, sv: 0 },
    { ad: 'Mekik', m: 'mekik', govde: 80, kalkan: 20, hiz: 48, donus: 1.8, odul: 0, sv: 0 },
  ],
  asker: [
    { ad: 'Devriye', m: 'asker', govde: 130, kalkan: 60, hiz: 74, donus: 2.5, silah: 'ikiz', odul: 0, sv: 0 },
    { ad: 'Önleyici', m: 'asker', govde: 300, kalkan: 180, hiz: 88, donus: 2.7, silah: 'top', odul: 0, sv: 3 },
    { ad: 'Kartal', m: 'kartal', govde: 560, kalkan: 360, hiz: 90, donus: 2.5, silah: 'plazma', odul: 0, sv: 5 },
    { ad: 'Korvet', m: 'muhafiz', govde: 1300, kalkan: 800, hiz: 70, donus: 1.7, silah: 'agir', taret: 2, odul: 0, sv: 7 },
  ],
  haydut: [
    { ad: 'Haydut', m: 'haydut', govde: 50, kalkan: 0, hiz: 56, donus: 2, silah: 'barut', odul: 180, sv: 0 },
    { ad: 'Yağmacı', m: 'hurda', govde: 80, kalkan: 20, hiz: 58, donus: 2.1, silah: 'barut', odul: 260, sv: 0 },
    { ad: 'Kaçak avcı', m: 'serce', govde: 130, kalkan: 50, hiz: 74, donus: 2.6, silah: 'ikiz', odul: 600, sv: 2 },
    { ad: 'Başıboş avcı', m: 'atmaca', govde: 280, kalkan: 120, hiz: 84, donus: 2.7, silah: 'top', odul: 1600, sv: 4 },
    { ad: 'Kanun kaçağı', m: 'engerek', govde: 480, kalkan: 240, hiz: 86, donus: 2.7, silah: 'lazer', odul: 4800, sv: 6 },
  ],
  korsan: [
    { ad: 'Korsan', m: 'korsan', govde: 90, kalkan: 20, hiz: 66, donus: 2.3, silah: 'barut', odul: 420, sv: 0 },
    { ad: 'Akıncı', m: 'korsan', govde: 190, kalkan: 80, hiz: 78, donus: 2.5, silah: 'ikiz', odul: 950, sv: 1 },
    { ad: 'Kesici', m: 'korsan', govde: 380, kalkan: 180, hiz: 86, donus: 2.6, silah: 'top', odul: 2600, sv: 3 },
    { ad: 'Korsan reisi', m: 'reis', govde: 1000, kalkan: 500, hiz: 64, donus: 1.6, silah: 'plazma', taret: 2, odul: 9000, sv: 5 },
  ],
  parali: [
    { ad: 'Paralı avcı', m: 'parali', govde: 480, kalkan: 380, hiz: 96, donus: 2.8, silah: 'lazer', odul: 0, sv: 0 },
    { ad: 'Paralı muhafız', m: 'parali', govde: 800, kalkan: 600, hiz: 92, donus: 2.6, silah: 'plazma', odul: 0, sv: 0 },
    { ad: 'Paralı fırkateyn', m: 'firtina', govde: 2000, kalkan: 1300, hiz: 60, donus: 1.3, silah: 'agir', taret: 4, odul: 0, sv: 0 },
  ],
  vip: [
    { ad: 'Yat', m: 'yat', govde: 320, kalkan: 300, hiz: 58, donus: 1.6, odul: 0, sv: 0 },
  ],
};

const MALLAR = {
  su:     { ad: 'Temiz su', baz: 22 },
  gida:   { ad: 'Gıda', baz: 36 },
  hurda:  { ad: 'Hurda metal', baz: 15 },
  cevher: { ad: 'Demir cevheri', baz: 44 },
  yakit:  { ad: 'Yakıt', baz: 58 },
  ilac:   { ad: 'İlaç', baz: 125 },
  elek:   { ad: 'Elektronik', baz: 190 },
  silah:  { ad: 'Silah parçası', baz: 270 },
  luks:   { ad: 'Lüks eşya', baz: 430 },
  eser:   { ad: 'Eski Dünya eseri', baz: 680 },
};

// z ekseninde gemilerin altında durur, o yüzden konum düzlemdeki izdüşümüdür
const GEZEGENLER = [
  { id: 'dunya',   ad: 'Dünya',   x: 0,     y: 0,     r: 92,  tur: 0, bulut: 7, hava: [.95, .62, .3],  donus: .006, bas: .35 },
  { id: 'ay',      ad: 'Ay',      x: 640,   y: 430,   r: 36,  tur: 1, hava: null, donus: .004, bas: 0 },
  { id: 'mars',    ad: 'Mars',    x: -1900, y: 1500,  r: 66,  tur: 2, hava: [1, .5, .3], donus: .008, bas: 0 },
  { id: 'venus',   ad: 'Venüs',   x: -1500, y: -1150, r: 80,  tur: 3, hava: [1, .8, .4], donus: .01, bas: 0 },
  { id: 'jupiter', ad: 'Jüpiter', x: 2700,  y: 1900,  r: 180, tur: 4, hava: [.9, .7, .5], donus: .012, bas: 0 },
  { id: 'saturn',  ad: 'Satürn',  x: 3300,  y: -1300, r: 125, tur: 5, hava: [.95, .85, .6], donus: .012, bas: 0, halka: 1 },
  { id: 'aurea',   ad: 'Aurea',   x: 6800,  y: -4200, r: 105, tur: 6, bulut: 8, hava: [.35, .7, 1.4], donus: .006, bas: 0 },
];

const ISTASYONLAR = [
  { id: 'dunya', ad: 'Yörünge 7', yer: 'Dünya', x: 105, y: 38, m: 'ist_eski', gemi: 4, not: 'Aşağıda nefes alınmıyor. Kalan herkes burada iş arıyor.',
    k: { su: 1.8, gida: 1.7, hurda: .6, cevher: 1.2, yakit: 1.1, ilac: 1.6, elek: .95, silah: 1.1, luks: 1.05, eser: .55 } },
  { id: 'ay', ad: 'Tycho Kulesi', yer: 'Ay', x: 700, y: 470, m: 'ist_kule', gemi: 4, not: 'Maden kasabası. Toz her yere giriyor.',
    k: { su: 1.35, gida: 1.25, hurda: 1.35, cevher: .68, yakit: .8, ilac: 1.1, elek: 1.15, silah: 1, luks: 1, eser: .95 } },
  { id: 'mars', ad: 'Olympus Rıhtımı', yer: 'Mars', x: -1805, y: 1545, m: 'ist_halka', gemi: 6, not: 'Seralar ve dökümhaneler. Mars kendi kendine yetiyor.',
    k: { su: 1.2, gida: .62, hurda: 1.6, cevher: .75, yakit: 1.25, ilac: .95, elek: 1.3, silah: .8, luks: 1.15, eser: 1.15 } },
  { id: 'venus', ad: 'Sarı Bulut', yer: 'Venüs', x: -1395, y: -1105, m: 'ist_kule', gemi: 5, not: 'Bulutların üstünde kurulu ilaç laboratuvarları.',
    k: { su: 1.6, gida: 1.35, hurda: 1, cevher: 1.15, yakit: .85, ilac: .6, elek: 1.1, silah: 1.1, luks: 1.1, eser: 1.05 } },
  { id: 'karakol', ad: 'Kalkan Karakolu', yer: 'Askeri üs', x: -850, y: 820, m: 'ist_asker', gemi: 7, not: 'Ordunun yakıt ve cephane durağı.',
    k: { su: 1.15, gida: 1.35, hurda: 1.2, cevher: 1.3, yakit: 1.35, ilac: 1.35, elek: 1.1, silah: 1.5, luks: .95, eser: .9 } },
  { id: 'jupiter', ad: 'Büyük Göz', yer: 'Jüpiter', x: 2850, y: 1960, m: 'ist_halka', gemi: 8, not: 'Gaz toplayıcılarının başkenti. Yakıt burada ucuz.',
    k: { su: .95, gida: 1.2, hurda: 1.1, cevher: 1.25, yakit: .48, ilac: 1.15, elek: .7, silah: 1.15, luks: 1.2, eser: 1.3 } },
  { id: 'saturn', ad: 'Halka Kapısı', yer: 'Satürn', x: 3440, y: -1230, m: 'ist_halka', gemi: 9, not: 'Halkalardan buz kesip su satıyorlar.',
    k: { su: .4, gida: 1.1, hurda: .9, cevher: .9, yakit: .9, ilac: 1.3, elek: 1.3, silah: 1.2, luks: .75, eser: 1.2 } },
  { id: 'aurea', ad: 'Altın Rıhtım', yer: 'Aurea', x: 6930, y: -4140, m: 'ist_altin', gemi: 10, vip: 1, not: 'Temiz hava, mavi deniz ve kapıda silahlı adamlar.',
    k: { su: .9, gida: .85, hurda: .5, cevher: .8, yakit: 1.2, ilac: .8, elek: 1, silah: 1.35, luks: 1.8, eser: 2.1 } },
  { id: 'kara', ad: 'Kara Pazar', yer: 'Kemik Tarlası', x: 1500, y: -2300, m: 'ist_kara', gemi: 6, kara: 1, not: 'Burada kimse adını sormaz.',
    k: { su: 1.2, gida: 1.2, hurda: 1.3, cevher: 1, yakit: 1, ilac: 1.5, elek: .85, silah: .65, luks: .6, eser: .75 } },
];

const SIGINAK = { id: 'siginak', ad: 'Sığınak', x: -2750, y: -250 };

const BOLGELER = [
  { ad: 'Kızıl Kuşak',   x: 500,  y: 2400,  r: 750, sev: 0, renk: [.5, .08, .05] },
  { ad: 'Kemik Tarlası', x: 1500, y: -2300, r: 750, sev: 1, renk: [.35, .22, .1] },
  { ad: 'Kara Bulutsu',  x: 4900, y: -3000, r: 900, sev: 2, renk: [.3, .05, .35] },
];
const AUREA_R = 900, VIP_FIYAT = 75000, DUNYA_SINIR = 9800;

// ---------- Genişleme: silah, fraksiyon, ekip, meslek ----------
// Oyuncunun takabildiği 8 silah. hasar değeri geminin güç çarpanıyla büyür.
const ANA = {
  barut:  { ad: 'Barutlu taramalı', fiyat: 800,   not: 'Ucuz ve güvenilir.', hasar: 5,   hiz: 9,  mermi: 190, sac: .05,  isi: .042, renk: [3.2, 1.7, .5], boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  top:    { ad: 'Seri top',         fiyat: 6000,  not: 'Ağır mermi, sert tekme.', hasar: 7.8, hiz: 8,  mermi: 220, sac: .025, isi: .045, renk: [3.4, 1.1, .3], boy: 4, en: .5, ses: 'top', duman: 1 },
  lazer:  { ad: 'Darbeli lazer',    fiyat: 18000, not: 'Hızlı ve isabetli.', hasar: 6.3, hiz: 12, mermi: 330, sac: .012, isi: .035, renk: [.5, 3, 2.2], boy: 7, en: .3, ses: 'lazer' },
  isin:   { ad: 'Işın lazeri',      fiyat: 34000, not: 'Kesintisiz ışın. Kayaları üç kat hızlı kırar.', hasar: 8.5, hiz: 10, mermi: 330, sac: 0, isi: .04, renk: [3.4, .5, .9], boy: 7, en: .4, ses: 'lazer', isin: 1 },
  plazma: { ad: 'Plazma topu',      fiyat: 60000, not: 'Yavaş ama çok yakar.', hasar: 17, hiz: 6, mermi: 240, sac: .015, isi: .06, renk: [1.2, 1.4, 4], boy: 4.5, en: 1.1, ses: 'plazma' },
};
const OZEL = {
  fuze:    { ad: 'Güdümlü füze', fiyat: 9000,  not: 'Hedefini kendi bulur.', hasar: 45,  ara: .5,  mermi: 150, omur: 2.6, sac: .1, renk: [3, 1.6, .5], boy: 3, en: .7, ses: 'top', guv: 3.4, alan: 7, duman: 1, cep: 60, mad: 'Füze', mf: 45 },
  torpido: { ad: 'Torpido',      fiyat: 45000, not: 'İstasyonlara dört kat hasar verir.', hasar: 170, ara: 2.2, mermi: 95, omur: 3.4, sac: 0, renk: [3.6, .7, .4], boy: 5, en: 1.6, ses: 'plazma', guv: .8, alan: 24, duman: 1, cep: 20, mad: 'Torpil', mf: 240 },
  ray:     { ad: 'Raylı top',    fiyat: 80000, not: 'Önüne geleni delip geçer.', hasar: 120, ara: 1.1, mermi: 460, omur: .55, sac: 0, renk: [2.4, 3, 4], boy: 14, en: .7, ses: 'ray', delici: 1, cep: 40, mad: 'Ray çekirdeği', mf: 130 },
};
const PERK = {
  gaz:     { ad: 'Son gaz', not: 'İki kat hız' },
  hayalet: { ad: 'Hayalet', not: 'Kimse seni hedef alamaz' },
  zirh:    { ad: 'Zırh kilidi', not: 'Hasarın dörtte biri geçer' },
  namlu:   { ad: 'Kızgın namlu', not: 'İki kat atış, ısınma yok' },
  tamir:   { ad: 'Acil tamir', not: 'Gövdenin üçte biri onarılır' },
  zaman:   { ad: 'Ağır çekim', not: 'Düşmanlar yarı hızda' },
  oc:      { ad: 'Aşırı yük', not: 'İki kat hasar' },
  duvar:   { ad: 'Kalkan duvarı', not: 'Hiç hasar almazsın' },
  emp:     { ad: 'Elektrik şoku', not: 'Yakındakiler ateş edemez' },
  yaylim:  { ad: 'Yaylım', not: 'Her yöne füze yağdırır' },
};
const PERK_SURE = 5, PERK_BEKLE = 28;
[[1, 'barut', 1, 'gaz'], [1.8, 'barut', 1, 'hayalet'], [1.8, 'barut', 2, 'zirh'], [1.9, 'top', 2, 'namlu'], [1.9, 'top', 3, 'tamir'], [2.3, 'lazer', 2, 'zaman'], [2.5, 'plazma', 3, 'oc'], [3.8, 'plazma', 4, 'duvar'], [5.4, 'plazma', 5, 'emp'], [9, 'plazma', 6, 'yaylim']]
  .forEach(([guc, silah, ekip, perk], i) => Object.assign(GEMILER[i], { guc, silah, ekip, perk, koltuk: 2 + Math.floor(GEMILER[i].yuk * .3) }));
GEMILER[8].not = 'Dört taretli, uzun menzilli fırkateyn.';

const GELISTIR = {
  motor:  { ad: 'Motor',   not: 'Hız ve dönüş', k: .06 }, zirh: { ad: 'Zırh', not: 'Gövde', k: .14 }, kalkan: { ad: 'Kalkan', not: 'Kalkan gücü', k: .14 },
  silah:  { ad: 'Silah',   not: 'Hasar', k: .1 }, ambar: { ad: 'Ambar', not: 'Yük alanı', k: .14 }, sogut: { ad: 'Soğutma', not: 'Daha az ısınma', k: .11 },
};
const BOYALAR = { '#c8432b': 'Kızıl', '#d9962e': 'Hardal', '#3f7d4e': 'Zeytin', '#2f6fae': 'Mavi', '#7a4bb0': 'Mor', '#e6e2d8': 'Beyaz', '#26282c': 'Siyah', '#d66b9a': 'Pembe' };
const ALEVLER = { '#ff8a3a': 'Turuncu', '#6fb4ff': 'Mavi', '#4affa0': 'Yeşil', '#c070ff': 'Mor', '#ff3a4a': 'Kırmızı' };

const FRAK = {
  asker:  { ad: 'Dünya Ordusu', asker: 'Dünya askeri', renk: '#8fc56b' },
  birlik: { ad: 'Mars Birliği', asker: 'Mars askeri', renk: '#f28cb0', not: 'Mars ve Venüs işçilerinin ordusu. Kalabalık ve öfkeliler.' },
  konsor: { ad: 'Halka Konsorsiyumu', asker: 'Halka askeri', renk: '#5fd8c8', not: 'Jüpiter ve Satürn şirketlerinin ordusu. Az ama iyi donanımlılar.' },
};
const RAKIP = { birlik: 'konsor', konsor: 'birlik' }, SAHIP0 = { dunya: 'asker', ay: 'asker', karakol: 'asker', mars: 'birlik', venus: 'birlik', jupiter: 'konsor', saturn: 'konsor', aurea: 'parali', kara: 'korsan' };
const RUTBE = [[0, 'Er', 60], [40, 'Onbaşı', 180], [120, 'Teğmen', 450], [300, 'Yüzbaşı', 1100], [700, 'General', 3000]];
const IST_CAN = { dunya: 30000, ay: 12000, karakol: 34000, mars: 22000, venus: 17000, jupiter: 30000, saturn: 25000, aurea: 110000, kara: 22000 };
TARAF.asker.ad = 'Dünya askeri'; TARAF.birlik = { ad: 'Mars askeri', renk: FRAK.birlik.renk }; TARAF.konsor = { ad: 'Halka askeri', renk: FRAK.konsor.renk }; TARAF.dost = { ad: 'Filom', renk: '#8affc8' };
TIPLER.birlik = [
  { ad: 'Çekiç', m: 'birlik', govde: 170, kalkan: 30, hiz: 72, donus: 2.4, silah: 'ikiz', odul: 0, sv: 0 }, { ad: 'Balyoz', m: 'birlik', govde: 400, kalkan: 120, hiz: 80, donus: 2.5, silah: 'top', odul: 0, sv: 3 },
  { ad: 'Kızıl Kartal', m: 'kartal', boya: '#a83244', govde: 760, kalkan: 240, hiz: 86, donus: 2.4, silah: 'plazma', odul: 0, sv: 5 }, { ad: 'Kızıl Korvet', m: 'muhafiz', boya: '#a83244', govde: 1600, kalkan: 600, hiz: 66, donus: 1.6, silah: 'agir', taret: 2, odul: 0, sv: 7 } ];
TIPLER.konsor = [
  { ad: 'İğne', m: 'konsor', govde: 100, kalkan: 110, hiz: 82, donus: 2.7, silah: 'ikiz', odul: 0, sv: 0 }, { ad: 'Neşter', m: 'konsor', govde: 240, kalkan: 280, hiz: 92, donus: 2.8, silah: 'lazer', odul: 0, sv: 3 },
  { ad: 'Halka Engereği', m: 'engerek', boya: '#2f9f98', govde: 420, kalkan: 520, hiz: 96, donus: 2.8, silah: 'lazer', odul: 0, sv: 5 }, { ad: 'Halka Fırkateyni', m: 'firtina', boya: '#2f9f98', govde: 1300, kalkan: 1300, hiz: 60, donus: 1.4, silah: 'agir', taret: 3, odul: 0, sv: 7 } ];
TIPLER.parali.unshift({ ad: 'Kiralık silah', m: 'parali', govde: 170, kalkan: 100, hiz: 84, donus: 2.6, silah: 'ikiz', odul: 0, sv: 0, gezgin: 1 });
const KRUVAZIYER = { ad: 'Kruvaziyer', m: 'kruvaziyer', govde: 1900, kalkan: 700, hiz: 26, donus: .5, odul: 0, sv: 0 };

// Haydut ve korsan gücü rastgele. şans, can çarpanı, hasar çarpanı, boy, ödül çarpanı
const BELA = [ { s: .03, ad: 'Efsane', can: 9, hasar: 2.4, boy: 1.55, odul: 9 }, { s: .11, ad: 'Belalı', can: 3.6, hasar: 1.7, boy: 1.28, odul: 5 }, { s: .32, ad: 'Azılı', can: 1.8, hasar: 1.25, boy: 1.12, odul: 2 } ];
const LAKAP = ['Kör Rıza', 'Demir Diş', 'Kanlı Selim', 'Yaralı Kurt', 'Deli Nuri', 'Kara Şahin', 'Jilet', 'Çengel Kemal', 'Azrail', 'Topal Baron'];
const GENERAL = ['Korkmaz', 'Aydın', 'Volkov', 'Santos', 'Tanaka', 'Demirel', 'Okafor', 'Reyes', 'Lindqvist', 'Yıldırım'];
const ISIMLER = ['Deniz', 'Ada', 'Mert', 'Elif', 'Bora', 'Selin', 'Kaan', 'Zeynep', 'Emre', 'Nil', 'Toprak', 'Yaman', 'Umut', 'Sibel', 'Rüzgâr', 'Ilgaz', 'Mira', 'Tuna', 'Doruk', 'Ece'];
const ROL = { pilot: { ad: 'Pilot', not: 'Boş gemini uçurur, seninkini çevikleştirir', f: 1.3 }, nisanci: { ad: 'Nişancı', not: 'Hasarı artırır', f: 1 }, muhendis: { ad: 'Mühendis', not: 'Uçarken onarır, kalkanı hızlı doldurur', f: 1.1 }, madenci: { ad: 'Madenci', not: 'Kayadan daha çok maden çıkarır', f: .8 } };

MALLAR.altin = { ad: 'Altın cevheri', baz: 230 }; MALLAR.kristal = { ad: 'Kristal', baz: 360 };
const EKFIYAT = { dunya: [1.15, 1.2], ay: [.9, 1.05], mars: [1, 1.3], venus: [1.1, 1.25], karakol: [.95, 1.1], jupiter: [1.3, .95], saturn: [1.2, .8], aurea: [1.9, 1.7], kara: [.85, .9] };
for (const i of ISTASYONLAR) [i.k.altin, i.k.kristal] = EKFIYAT[i.id];
const MADENLER = [ { ad: 'Ay Kuşağı', x: 1150, y: -420, r: 380, zengin: 0 }, { ad: 'Buz Halkası', x: 2650, y: -650, r: 420, zengin: 1 } ];
const DUKKAN = { dunya: ['Su bayii', 9000], ay: ['Kazma dükkânı', 12000], mars: ['Sera', 20000], venus: ['Eczane', 26000], karakol: ['Kantin', 30000], jupiter: ['Yakıt istasyonu', 55000], saturn: ['Buz fabrikası', 60000], aurea: ['Mücevherci', 240000], kara: ['Gizli bar', 40000] };
const PAKET = ['Mühürlü zarf', 'Kan örneği', 'Yedek parça', 'Aile yadigârı', 'Soğuk kutu', 'Şifreli disk', 'Doğum günü paketi', 'Tohum sandığı'];
