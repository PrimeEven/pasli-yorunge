// ---------- Oyun verileri. Dengeyi değiştirmek için önce buraya bak. ----------
const TAU = Math.PI * 2;

const SILAH = {
  barut:  { ad: 'Makineli top',     hasar: 5,   hiz: 9,   mermi: 190, sac: .05,  isi: .042, renk: [3.2, 1.7, .5],  boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  ikiz:   { ad: 'Çift makineli',    hasar: 6,   hiz: 14,  mermi: 210, sac: .04,  isi: .03,  renk: [3.2, 2.1, .7],  boy: 3.4, en: .32, ses: 'barut', duman: 1 },
  top:    { ad: 'Otomatik top',     hasar: 14,  hiz: 8,   mermi: 220, sac: .025, isi: .045, renk: [3.4, 1.1, .3],  boy: 4,   en: .5,  ses: 'top', duman: 1 },
  lazer:  { ad: 'Atımlı lazer',     hasar: 14,  hiz: 12,  mermi: 330, sac: .012, isi: .035, renk: [.5, 3, 2.2],    boy: 7,   en: .3,  ses: 'lazer' },
  plazma: { ad: 'Plazma topu',      hasar: 42,  hiz: 6,   mermi: 240, sac: .015, isi: .06,  renk: [1.2, 1.4, 4],   boy: 4.5, en: 1.1, ses: 'plazma' },
  agir:   { ad: 'Ağır plazma',      hasar: 64,  hiz: 6,   mermi: 250, sac: .015, isi: .055, renk: [2.6, .9, 3.6],  boy: 5.5, en: 1.3, ses: 'plazma' },
  ray:    { ad: 'Manyetik top',     hasar: 150, hiz: 3.6, mermi: 420, sac: .006, isi: .09,  renk: [2.4, 3, 4],     boy: 14,  en: .6,  ses: 'ray' },
  yildiz: { ad: 'Yıldız topu',      hasar: 230, hiz: 4,   mermi: 340, sac: .008, isi: .08,  renk: [4.5, 2.6, .8],  boy: 10,  en: 1.6, ses: 'ray' },
  taret:  { ad: 'Taret',            hasar: 16,  hiz: 4,   mermi: 270, sac: .04,  isi: 0,    renk: [3, 2.2, .8],    boy: 4,   en: .4,  ses: 'taret' },
};

// 10 satın alınabilir gemi, zayıftan güçlüye
const GEMILER = [
  { ad: 'Paslı Teneke', m: 'hurda',    fiyat: 0,       govde: 90,   kalkan: 20,   hiz: 62,  donus: 2.6, yuk: 10,  silah: 'barut',  taret: 0, not: 'Hurdalıktan toplama ama hâlâ uçuyor.' },
  { ad: 'Serçe',        m: 'serce',    fiyat: 3500,    govde: 120,  kalkan: 45,   hiz: 84,  donus: 3.4, yuk: 16,  silah: 'ikiz',   taret: 0, not: 'Küçük, çevik, tek kişilik.' },
  { ad: 'Katır',        m: 'katir',    fiyat: 11000,   govde: 200,  kalkan: 70,   hiz: 70,  donus: 2.5, yuk: 42,  silah: 'ikiz',   taret: 0, not: 'Ticarete başlamak için sağlam bir yük gemisi.' },
  { ad: 'Atmaca',       m: 'atmaca',   fiyat: 26000,   govde: 240,  kalkan: 110,  hiz: 94,  donus: 3.4, yuk: 28,  silah: 'top',    taret: 0, not: 'Eski ordu avcısı. İt dalaşı için yapılmış.' },
  { ad: 'Kervan',       m: 'kervan',   fiyat: 58000,   govde: 420,  kalkan: 170,  hiz: 74,  donus: 2.2, yuk: 95,  silah: 'top',    taret: 1, not: 'Uzun yol tüccarı. Arkasını kollayan bir tareti var.' },
  { ad: 'Engerek',      m: 'engerek',  fiyat: 105000,  govde: 430,  kalkan: 260,  hiz: 106, donus: 3.6, yuk: 36,  silah: 'lazer',  taret: 0, not: 'Hızlı ve isabetli. Korsanlar bunu görünce yol değiştirir.' },
  { ad: 'Kartal',       m: 'kartal',   fiyat: 210000,  govde: 640,  kalkan: 400,  hiz: 100, donus: 3.1, yuk: 55,  silah: 'plazma', taret: 0, not: 'Ağır avcı. Plazma topları zırhı eritir.' },
  { ad: 'Muhafız',      m: 'muhafiz',  fiyat: 420000,  govde: 1050, kalkan: 650,  hiz: 86,  donus: 2.5, yuk: 95,  silah: 'agir',   taret: 2, not: 'İki taretli korvet. Tek başına küçük bir filo.' },
  { ad: 'Fırtına',      m: 'firtina',  fiyat: 850000,  govde: 1700, kalkan: 1100, hiz: 82,  donus: 2.1, yuk: 150, silah: 'ray',    taret: 4, not: 'Dört taretli, uzun menzilli fırkateyn.' },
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
  vip:     { ad: 'Seçkin',        renk: '#ffe9b0' },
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
    { ad: 'Kanunsuz avcı', m: 'serce', govde: 130, kalkan: 50, hiz: 74, donus: 2.6, silah: 'ikiz', odul: 600, sv: 2 },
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
  eser:   { ad: 'Eski Dünya kalıntısı', baz: 680 },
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
    k: { su: 1.8, gida: 1.7, hurda: .6, cevher: 1.2, yakit: 1.1, ilac: 1.6, elek: .95, silah: 1.1, luks: 1.05, eser: .75 } },
  { id: 'ay', ad: 'Tycho Kulesi', yer: 'Ay', x: 700, y: 470, m: 'ist_kule', gemi: 4, not: 'Maden kasabası. Toz her yere giriyor.',
    k: { su: 1.35, gida: 1.25, hurda: 1.35, cevher: .68, yakit: .8, ilac: 1.1, elek: 1.15, silah: 1, luks: 1, eser: .95 } },
  { id: 'mars', ad: 'Olympus Rıhtımı', yer: 'Mars', x: -1805, y: 1545, m: 'ist_halka', gemi: 6, not: 'Seralar ve dökümhaneler. Mars kendi kendine yetiyor.',
    k: { su: 1.2, gida: .62, hurda: 1.6, cevher: .75, yakit: 1.25, ilac: .95, elek: 1.3, silah: .8, luks: 1.15, eser: 1.15 } },
  { id: 'venus', ad: 'Sarı Bulut', yer: 'Venüs', x: -1395, y: -1105, m: 'ist_kule', gemi: 5, not: 'Bulutların üstünde kurulu ilaç laboratuvarları.',
    k: { su: 1.6, gida: 1.35, hurda: 1, cevher: 1.15, yakit: .85, ilac: .6, elek: 1.1, silah: 1.1, luks: 1.1, eser: 1.05 } },
  { id: 'karakol', ad: 'Kalkan Karakolu', yer: 'Karakol', x: -850, y: 820, m: 'ist_asker', gemi: 7, not: 'Ordunun yakıt ve cephane durağı.',
    k: { su: 1.15, gida: 1.35, hurda: 1.2, cevher: 1.3, yakit: 1.35, ilac: 1.35, elek: 1.1, silah: 1.5, luks: .95, eser: .9 } },
  { id: 'jupiter', ad: 'Büyük Göz', yer: 'Jüpiter', x: 2850, y: 1960, m: 'ist_halka', gemi: 8, not: 'Gaz toplayıcılarının başkenti. Yakıt burada ucuz.',
    k: { su: .95, gida: 1.2, hurda: 1.1, cevher: 1.25, yakit: .48, ilac: 1.15, elek: .7, silah: 1.15, luks: 1.2, eser: 1.3 } },
  { id: 'saturn', ad: 'Halka Kapısı', yer: 'Satürn', x: 3440, y: -1230, m: 'ist_halka', gemi: 9, not: 'Halkalardan buz kesip su satıyorlar.',
    k: { su: .4, gida: 1.1, hurda: .9, cevher: .9, yakit: .9, ilac: 1.3, elek: 1.3, silah: 1.2, luks: .75, eser: 1.2 } },
  { id: 'aurea', ad: 'Altın Rıhtım', yer: 'Aurea', x: 6930, y: -4140, m: 'ist_altin', gemi: 10, vip: 1, not: 'Temiz hava, mavi deniz ve kapıda silahlı muhafızlar.',
    k: { su: .9, gida: .85, hurda: .5, cevher: .8, yakit: 1.2, ilac: .8, elek: 1, silah: 1.35, luks: 1.8, eser: 2.1 } },
  { id: 'kara', ad: 'Kara Pazar', yer: 'Kemik Tarlası', x: 1500, y: -2300, m: 'ist_kara', gemi: 6, kara: 1, not: 'Soru sorulmaz, kayıt tutulmaz.',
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
  barut:  { ad: 'Makineli top',     fiyat: 800,   not: 'Ucuz ve güvenilir.', hasar: 5,   hiz: 9,  mermi: 190, sac: .05,  isi: .042, renk: [3.2, 1.7, .5], boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  top:    { ad: 'Otomatik top',     fiyat: 6000,  not: 'Ağır mermi, sert tepme.', hasar: 7.8, hiz: 8,  mermi: 220, sac: .025, isi: .045, renk: [3.4, 1.1, .3], boy: 4, en: .5, ses: 'top', duman: 1 },
  kizil:  { ad: 'Kızıl lazer',      fiyat: 3000,  not: 'Başlangıç lazeri. Mermi harcamaz.', hasar: 4.4, hiz: 11, mermi: 300, sac: .02, isi: .04, renk: [4.2, .12, .1], boy: 6, en: .27, ses: 'lazer', lz: 1 },
  lazer:  { ad: 'Atımlı lazer',     fiyat: 18000, not: 'Hızlı ve isabetli.', hasar: 6.3, hiz: 12, mermi: 330, sac: .012, isi: .035, renk: [.2, 1.5, 3.9], boy: 7, en: .3, ses: 'lazer', lz: 1 },
  isin:   { ad: 'Kesintisiz lazer', fiyat: 34000, not: 'Kayaları üç kat hızlı kırar.', hasar: 8.5, hiz: 10, mermi: 330, sac: 0, isi: .04, renk: [1.7, 3.2, .4], boy: 7, en: .4, ses: 'lazer', isin: 1, lz: 1 },
  yesil:  { ad: 'Yeşil lazer',      fiyat: 52000, not: 'Ağır atışlı, yüksek hasarlı.', hasar: 12, hiz: 8, mermi: 350, sac: .01, isi: .046, renk: [.35, 3.5, .7], boy: 9, en: .38, ses: 'lazer', lz: 1 },
  mor:    { ad: 'Mor lazer',        fiyat: 140000, not: 'En güçlü lazer.', hasar: 21, hiz: 6.5, mermi: 390, sac: .006, isi: .06, renk: [2.5, .55, 4], boy: 12, en: .5, ses: 'lazer', lz: 1 },
  plazma: { ad: 'Plazma topu',      fiyat: 60000, not: 'Yavaş ama yüksek hasarlı.', hasar: 17, hiz: 6, mermi: 240, sac: .015, isi: .06, renk: [1.2, 1.4, 4], boy: 4.5, en: 1.1, ses: 'plazma' },
};
const OZEL = {
  fuze:    { ad: 'Güdümlü füze', fiyat: 9000,  not: 'Hedefini kendi bulur.', hasar: 45,  ara: .5,  mermi: 150, omur: 2.6, sac: .1, renk: [3, 1.6, .5], boy: 3, en: .7, ses: 'top', guv: 3.4, alan: 7, duman: 1, cep: 60, mad: 'Füze', mf: 45 },
  torpido: { ad: 'Torpido',      fiyat: 45000, not: 'İstasyonlara dört kat hasar verir.', hasar: 170, ara: 2.2, mermi: 95, omur: 3.4, sac: 0, renk: [3.6, .7, .4], boy: 5, en: 1.6, ses: 'plazma', guv: .8, alan: 24, duman: 1, cep: 20, mad: 'Torpido', mf: 240 },
  ray:     { ad: 'Manyetik top', fiyat: 80000, not: 'Önüne geleni delip geçer.', hasar: 120, ara: 1.1, mermi: 460, omur: .55, sac: 0, renk: [2.4, 3, 4], boy: 14, en: .7, ses: 'ray', delici: 1, cep: 40, mad: 'Manyetik mermi', mf: 130 },
};
const PERK = {
  gaz:     { ad: 'Son gaz', not: 'İki kat hız' },
  hayalet: { ad: 'Hayalet', not: 'Kimse seni hedef alamaz' },
  zirh:    { ad: 'Ağır zırh', not: 'Hasarın dörtte birini alırsın' },
  namlu:   { ad: 'Seri ateş', not: 'İki kat atış, ısınma yok' },
  tamir:   { ad: 'Acil tamir', not: 'Gövdenin üçte birini onarır' },
  zaman:   { ad: 'Yavaşlatma', not: 'Düşmanlar yarı hızda kalır' },
  oc:      { ad: 'Tam güç', not: 'İki kat hasar' },
  duvar:   { ad: 'Tam kalkan', not: 'Hiç hasar almazsın' },
  emp:     { ad: 'EMP dalgası', not: 'Yakındakiler ateş edemez' },
  yaylim:  { ad: 'Yaylım', not: 'Her yöne füze yağdırır' },
};
const PERK_SURE = 5, PERK_BEKLE = 28;
[[1, 'barut', 1, 'gaz'], [1.8, 'barut', 1, 'hayalet'], [1.8, 'barut', 2, 'zirh'], [1.9, 'top', 2, 'namlu'], [1.9, 'top', 3, 'tamir'], [2.3, 'lazer', 2, 'zaman'], [2.5, 'plazma', 3, 'oc'], [3.8, 'plazma', 4, 'duvar'], [5.4, 'plazma', 5, 'emp'], [9, 'plazma', 6, 'yaylim']]
  .forEach(([guc, silah, ekip, perk], i) => Object.assign(GEMILER[i], { guc, silah, ekip, perk, koltuk: 2 + Math.floor(GEMILER[i].yuk * .3) }));

const GELISTIR = {
  motor:  { ad: 'Motor',   not: 'Hız ve dönüş', k: .06 }, zirh: { ad: 'Zırh', not: 'Gövde', k: .14 }, kalkan: { ad: 'Kalkan', not: 'Kalkan gücü', k: .14 },
  silah:  { ad: 'Silah',   not: 'Hasar', k: .1 }, ambar: { ad: 'Ambar', not: 'Yük alanı', k: .14 }, sogut: { ad: 'Soğutma', not: 'Daha az ısınma', k: .11 },
};
const BOYALAR = { '#c8432b': 'Kızıl', '#d9962e': 'Hardal', '#3f7d4e': 'Zeytin', '#2f6fae': 'Mavi', '#7a4bb0': 'Mor', '#e6e2d8': 'Beyaz', '#26282c': 'Siyah', '#d66b9a': 'Pembe' };
const ALEVLER = { '#ff8a3a': 'Turuncu', '#6fb4ff': 'Mavi', '#4affa0': 'Yeşil', '#c070ff': 'Mor', '#ff3a4a': 'Kırmızı' };

const FRAK = {
  asker:  { ad: 'Dünya Ordusu', asker: 'Dünya askeri', renk: '#8fc56b' },
  birlik: { ad: 'Mars Birliği', asker: 'Mars askeri', renk: '#f28cb0', not: 'Mars ve Venüs işçilerinin ordusu. Kalabalık ve sertler.' },
  konsor: { ad: 'Halka Konsorsiyumu', asker: 'Konsorsiyum askeri', renk: '#5fd8c8', not: 'Jüpiter ve Satürn şirketlerinin ordusu. Az ama iyi donanımlılar.' },
};
const SAHIP0 = { dunya: 'asker', ay: 'asker', karakol: 'asker', mars: 'birlik', venus: 'birlik', jupiter: 'konsor', saturn: 'konsor', aurea: 'parali', kara: 'korsan' };
const RUTBE = [[0, 'Er', 60], [40, 'Onbaşı', 180], [120, 'Teğmen', 450], [300, 'Yüzbaşı', 1100], [700, 'General', 3000]];
const IST_CAN = { dunya: 30000, ay: 12000, karakol: 34000, mars: 22000, venus: 17000, jupiter: 30000, saturn: 25000, aurea: 110000, kara: 22000 };
TARAF.asker.ad = 'Dünya askeri'; TARAF.birlik = { ad: 'Mars askeri', renk: FRAK.birlik.renk }; TARAF.konsor = { ad: 'Konsorsiyum askeri', renk: FRAK.konsor.renk }; TARAF.dost = { ad: 'Filom', renk: '#8affc8' };
TIPLER.birlik = [
  { ad: 'Çekiç', m: 'birlik', govde: 170, kalkan: 30, hiz: 72, donus: 2.4, silah: 'ikiz', odul: 0, sv: 0 }, { ad: 'Balyoz', m: 'birlik', govde: 400, kalkan: 120, hiz: 80, donus: 2.5, silah: 'top', odul: 0, sv: 3 },
  { ad: 'Kızıl Kartal', m: 'kartal', boya: '#a83244', govde: 760, kalkan: 240, hiz: 86, donus: 2.4, silah: 'plazma', odul: 0, sv: 5 }, { ad: 'Kızıl Korvet', m: 'muhafiz', boya: '#a83244', govde: 1600, kalkan: 600, hiz: 66, donus: 1.6, silah: 'agir', taret: 2, odul: 0, sv: 7 } ];
TIPLER.konsor = [
  { ad: 'İğne', m: 'konsor', govde: 100, kalkan: 110, hiz: 82, donus: 2.7, silah: 'ikiz', odul: 0, sv: 0 }, { ad: 'Neşter', m: 'konsor', govde: 240, kalkan: 280, hiz: 92, donus: 2.8, silah: 'lazer', odul: 0, sv: 3 },
  { ad: 'Konsorsiyum Engereği', m: 'engerek', boya: '#2f9f98', govde: 420, kalkan: 520, hiz: 96, donus: 2.8, silah: 'lazer', odul: 0, sv: 5 }, { ad: 'Konsorsiyum Fırkateyni', m: 'firtina', boya: '#2f9f98', govde: 1300, kalkan: 1300, hiz: 60, donus: 1.4, silah: 'agir', taret: 3, odul: 0, sv: 7 } ];
TIPLER.parali.unshift({ ad: 'Paralı pilot', m: 'parali', govde: 170, kalkan: 100, hiz: 84, donus: 2.6, silah: 'ikiz', odul: 0, sv: 0, gezgin: 1 });
const KRUVAZIYER = { ad: 'Kruvaziyer', m: 'kruvaziyer', govde: 1900, kalkan: 700, hiz: 26, donus: .5, odul: 0, sv: 0 };

// Haydut ve korsan gücü rastgele. şans, can çarpanı, hasar çarpanı, boy, ödül çarpanı
const BELA = [ { s: .03, ad: 'Efsane', can: 9, hasar: 2.4, boy: 1.55, odul: 9 }, { s: .11, ad: 'Belalı', can: 3.6, hasar: 1.7, boy: 1.28, odul: 5 }, { s: .32, ad: 'Azılı', can: 1.8, hasar: 1.25, boy: 1.12, odul: 2 } ];
const LAKAP = ['Kör Rıza', 'Demir Diş', 'Kanlı Selim', 'Yaralı Kurt', 'Deli Nuri', 'Kara Şahin', 'Jilet', 'Çengel Kemal', 'Azrail', 'Topal Baron'];
const ISIMLER = ['Taryk', 'Ilexa', 'Noveq', 'Sarvo', 'Quillan', 'Ondra', 'Jexa', 'Brannok', 'Velka', 'Ryzo', 'Mirax', 'Kordan', 'Thessa', 'Umbrik', 'Pyrana', 'Dexen', 'Luvek', 'Ashka', 'Orvik', 'Zenna'];
const ROL = { pilot: { ad: 'Pilot', not: 'Boş gemini uçurur, seninkini çevikleştirir', f: 1.3 }, nisanci: { ad: 'Nişancı', not: 'Hasarı artırır', f: 1 }, muhendis: { ad: 'Mühendis', not: 'Uçarken onarır, kalkanı hızlı doldurur', f: 1.1 }, madenci: { ad: 'Madenci', not: 'Kayadan daha çok maden çıkarır', f: .8 } };

MALLAR.altin = { ad: 'Altın cevheri', baz: 230 }; MALLAR.kristal = { ad: 'Kristal', baz: 360 };
const EKFIYAT = { dunya: [1.15, 1.2], ay: [.9, 1.05], mars: [1, 1.3], venus: [1.1, 1.25], karakol: [.95, 1.1], jupiter: [1.3, .95], saturn: [1.2, .8], aurea: [1.9, 1.7], kara: [.85, .9] };
for (const i of ISTASYONLAR) [i.k.altin, i.k.kristal] = EKFIYAT[i.id];
const MADENLER = [ { ad: 'Ay Kuşağı', x: 1150, y: -420, r: 380, zengin: 0 }, { ad: 'Buz Halkası', x: 2650, y: -650, r: 420, zengin: 1 } ];
const DUKKAN = { dunya: ['Su bayii', 9000], ay: ['Kazma dükkânı', 12000], mars: ['Sera', 20000], venus: ['Eczane', 26000], karakol: ['Kantin', 30000], jupiter: ['Yakıt istasyonu', 55000], saturn: ['Buz fabrikası', 60000], aurea: ['Mücevherci', 240000], kara: ['Gizli bar', 40000] };
const PAKET = ['Mühürlü zarf', 'Kan örneği', 'Yedek parça', 'Aile yadigârı', 'Soğuk kutu', 'Şifreli disk', 'Doğum günü paketi', 'Tohum sandığı'];

// ---------- Üçüncü sürüm: silah çeşitleri, yeni yerler, korsan elebaşıları, kara borsa ----------
// Çevredeki gemilerin silah kalıpları. Hasar, geminin gücüne göre atış başına dağıtılır.
const KALIP = [
  { ad: 'makineli',        hiz: 9,   mermi: 190, sac: .05,  renk: [3.2, 1.7, .5],  boy: 3.2, en: .32, ses: 'barut', duman: 1 },
  { ad: 'saçma topu',      hiz: 1.5, mermi: 175, sac: .2,   renk: [3.4, 2.3, .9],  boy: 1.8, en: .34, ses: 'top', sayi: 7, menzil: 105, duman: 1 },
  { ad: 'güdümlü füze',    hiz: .8,  mermi: 125, sac: .25,  renk: [3, 1.5, .5],    boy: 3,   en: .7,  ses: 'top', guv: 1.5, alan: 8, omur: 2.4, menzil: 200 },
  { ad: 'plazma küresi',   hiz: 2.6, mermi: 150, sac: .05,  renk: [1.9, .8, 3.8],  boy: 2.2, en: 1.9, ses: 'plazma' },
  { ad: 'gatling',         hiz: 19,  mermi: 230, sac: .09,  renk: [3.4, 2.6, .8],  boy: 2.4, en: .22, ses: 'barut' },
  { ad: 'alev püskürtücü', hiz: 14,  mermi: 105, sac: .2,   renk: [3.4, 1.3, .25], boy: 2,   en: 1.6, ses: 'alev', alev: 1, omur: .75, menzil: 72 },
  { ad: 'ağır havan',      hiz: .9,  mermi: 130, sac: .04,  renk: [3.6, .9, .25],  boy: 3.4, en: 1.5, ses: 'top', alan: 12, duman: 1 },
  { ad: 'asit püskürtücü', hiz: 4,   mermi: 140, sac: .08,  renk: [1.1, 3.4, .35], boy: 1.9, en: 1.3, ses: 'alev' },
  { ad: 'çivi tüfeği',     hiz: 3.2, mermi: 330, sac: .015, renk: [2.6, 2.7, 3],   boy: 6,   en: .18, ses: 'top' },
  { ad: 'buz iğnesi',      hiz: 6,   mermi: 210, sac: .1,   renk: [1.3, 2.3, 3.6], boy: 2.6, en: .5,  ses: 'plazma', sayi: 2 },
];
// Bütün askerler lazer kullanır, her ordunun rengi ayrı
const LAZER_RENK = { asker: [.45, 3.4, .7], birlik: [3.8, .35, .55], konsor: [.4, 2.7, 3.6], parali: [2.2, .6, 3.8], gorzan: [2.6, 3.3, .15] };
const LAZER = [
  { ad: 'atımlı lazer', hiz: 8,   mermi: 330, sac: .02, boy: 8,  en: .3, ses: 'lazer' },
  { ad: 'çift lazer',   hiz: 5,   mermi: 310, sac: .03, boy: 9,  en: .3, ses: 'lazer', sayi: 2, yan: 1.6 },
  { ad: 'mızrak lazer', hiz: 1.7, mermi: 430, sac: .01, boy: 24, en: .55, ses: 'ray' },
  { ad: 'seri lazer',   hiz: 14,  mermi: 350, sac: .05, boy: 5,  en: .22, ses: 'lazer' },
];
const LAZER_TARET = Object.fromEntries(Object.entries(LAZER_RENK).map(([k, renk]) => [k, { ad: 'Lazer taret', hasar: 16, hiz: 4, mermi: 320, sac: .03, isi: 0, renk, boy: 7, en: .28, ses: 'lazer' }]));

// Yalnız kara borsada satılan silahlar
ANA.alev = { ad: 'Alev püskürtücü', yasak: 1, fiyat: 48000, not: 'Yakına alev saçar, zırhı eritir.', hasar: 8.5, hiz: 16, mermi: 125, sac: .17, isi: .024, renk: [3.6, 1.5, .3], boy: 2, en: 2, ses: 'alev', alev: 1, omur: .72 };
ANA.ark = { ad: 'Ark topu', yasak: 1, fiyat: 120000, not: 'Hedeften hedefe atlar.', hasar: 24, hiz: 4.5, mermi: 900, sac: 0, isi: .055, renk: [1.6, 2.2, 4.4], boy: 1, en: .3, ses: 'ark', ark: 1 };
OZEL.nukleer = { ad: 'Nükleer başlık', yasak: 1, ilk: 1, fiyat: 400000, not: 'Bir büyük gemiyi tek atışta yok eder.', hasar: 950, ara: 4, mermi: 85, omur: 3.2, sac: 0, renk: [4, 3.4, 1.4], boy: 5, en: 2, ses: 'plazma', guv: .7, alan: 78, duman: 1, cep: 2, mad: 'Nükleer başlık', mf: 120000, nuk: 1 };
OZEL.tekillik = { ad: 'Kara delik bombası', yasak: 1, fiyat: 150000, not: 'Düşmanları içine çekip ezer.', hasar: 60, ara: 5, mermi: 110, omur: 1.1, sac: 0, renk: [2.4, .6, 4], boy: 3, en: 2.2, ses: 'ray', cep: 6, mad: 'Çekim çekirdeği', mf: 1900, tek: 1 };

GEZEGENLER.push(
  { id: 'neptun', ad: 'Neptün', x: 6100, y: 1000, r: 110, tur: 9, hava: [.25, .5, 1.3], donus: .012, bas: 0 },
  { id: 'io', ad: 'Io', x: 3260, y: 2330, r: 34, tur: 10, hava: [1.1, .5, .15], donus: .01, bas: 0 });
ISTASYONLAR.push({ id: 'neptun', ad: 'Derin Mavi', yer: 'Neptün', x: 6220, y: 1060, m: 'ist_kule', gemi: 9, not: 'Güneşten en uzak liman. Buraya gelenin işi büyüktür.',
  k: { su: .7, gida: 1.5, hurda: 1, cevher: 1.1, yakit: .7, ilac: 1.4, elek: 1.2, silah: 1.1, luks: 1.3, eser: 1.4, altin: 1.25, kristal: .7 } });
SAHIP0.neptun = 'konsor'; IST_CAN.neptun = 26000; DUKKAN.neptun = ['Balıkçı lokantası', 70000];
MADENLER.push({ ad: 'Filo Mezarlığı', x: -900, y: -2900, r: 520, zengin: 0, enkaz: 1 });
const GUNES_YER = { id: 'gunes', ad: 'Güneş', x: -4300, y: 2700, r: 300 }, KARADELIK = { ad: 'Kara delik', x: -3100, y: -3900, r: 130 };
const kuyruklu = { ad: 'Kuyruklu yıldız', x: 0, y: 0, r: 260, a: 0 };

// Kaçakçıların, korsanların ve pasifistlerin gezegenleri. Çevrelerindeki kurallar sektor.js içinde
TARAF.mafya = { ad: 'Mafya', renk: '#e0a83c' }; TARAF.uzayli = { ad: 'Pasifist', renk: '#e48bff' };
TIPLER.mafya = [
  { ad: 'Fedai', m: 'mafya', govde: 260, kalkan: 160, hiz: 84, donus: 2.6, silah: 'top', odul: 1500, sv: 0 }, { ad: 'Tahsilatçı', m: 'mafya', govde: 640, kalkan: 420, hiz: 86, donus: 2.5, silah: 'plazma', odul: 4800, sv: 0 },
  { ad: 'Baronun gemisi', m: 'muhafiz', boya: '#26282c', govde: 2400, kalkan: 1400, hiz: 60, donus: 1.5, silah: 'agir', taret: 2, odul: 16000, sv: 0 } ];
TIPLER.uzayli = [ { ad: 'Süzülen', m: 'uzayli', govde: 400, kalkan: 700, hiz: 58, donus: 1.8, odul: 0, sv: 0 }, { ad: 'Yuva gemisi', m: 'uzayli_ana', govde: 5000, kalkan: 8000, hiz: 18, donus: .35, odul: 0, sv: 0 } ];
GEZEGENLER.push(
  { id: 'kacak', ad: 'Zifir', x: 500, y: -4350, r: 84, tur: 12, hava: [.8, .35, .6], donus: .008, bas: 0 },
  { id: 'korsan', ad: 'Skarn', x: 4700, y: 3050, r: 90, tur: 13, hava: [1.2, .3, .12], donus: .007, bas: 0 },
  { id: 'uzayli', ad: 'Vaelis', x: -4150, y: -1650, r: 112, tur: 14, bulut: 8, hava: [.5, .75, 1.5], donus: .009, bas: 0 });
ISTASYONLAR.push(
  { id: 'kacak', ad: 'Konteyner Limanı', yer: 'Zifir', x: 615, y: -4300, m: 'ist_kacak', gemi: 6, kara: 1, not: 'Yasak olan her şey burada açıkta satılır.', k: { su: 1.3, gida: 1.25, hurda: 1.2, cevher: 1.05, yakit: 1.05, ilac: 1.7, elek: .8, silah: .6, luks: .55, eser: .7, altin: .8, kristal: .85 } },
  { id: 'korsan', ad: 'Kancalı Kale', yer: 'Skarn', x: 4820, y: 3110, m: 'ist_korsan', gemi: 7, kara: 1, not: 'Kapı herkese açık. Çıkarken arkanı kolla.', k: { su: 1.5, gida: 1.6, hurda: .7, cevher: 1.1, yakit: 1.25, ilac: 1.6, elek: 1, silah: .75, luks: .65, eser: .85, altin: .95, kristal: .95 } },
  { id: 'uzayli', ad: 'Sessiz Koza', yer: 'Vaelis', x: -4010, y: -1590, m: 'ist_uzayli', gemi: 6, baris: 1, not: 'Savaşı çok önce bıraktılar. Çoğu mal burada ucuz.', k: { su: .55, gida: .55, hurda: 1.35, cevher: .7, yakit: .6, ilac: .5, elek: .62, silah: 1.2, luks: .7, eser: 1.4, altin: 1.25, kristal: .5 } });
Object.assign(SAHIP0, { kacak: 'mafya', korsan: 'korsan', uzayli: 'uzayli' }); Object.assign(IST_CAN, { kacak: 40000, korsan: 38000, uzayli: 90000 });
Object.assign(DUKKAN, { kacak: ['Kumarhane', 65000], korsan: ['Meyhane', 50000], uzayli: ['Kristal bahçesi', 110000] });
const PERK_FIYAT = { gaz: 5000, hayalet: 12000, zirh: 14000, tamir: 16000, namlu: 20000, zaman: 24000, oc: 32000, emp: 38000, duvar: 45000, yaylim: 60000 };

// Gorzan: pasifistlerin aksine saldırgan uzaylı ırkı. İlişki düzelmeden kimseyi limanlarına almazlar (sert)
FRAK.gorzan = { ad: 'Gorzan', asker: 'Gorzan savaşçısı', renk: '#c6f032' }; TARAF.gorzan = { ad: 'Gorzan', renk: FRAK.gorzan.renk };
TIPLER.gorzan = [
  { ad: 'Orak', m: 'gorzan', govde: 220, kalkan: 0, hiz: 80, donus: 2.7, silah: 'ikiz', odul: 0, sv: 0 }, { ad: 'Kıyıcı', m: 'gorzan', govde: 520, kalkan: 60, hiz: 90, donus: 2.8, silah: 'top', odul: 0, sv: 3 },
  { ad: 'Kemikkıran', m: 'gorzan', boya: '#7a2a1c', govde: 1050, kalkan: 160, hiz: 92, donus: 2.7, silah: 'plazma', odul: 0, sv: 5 }, { ad: 'Sürü gemisi', m: 'gorzan_ana', govde: 2600, kalkan: 500, hiz: 58, donus: 1.3, silah: 'agir', taret: 3, odul: 0, sv: 7 } ];
GEZEGENLER.push({ id: 'gorza', ad: 'Gorza', x: 7150, y: -1450, r: 98, tur: 15, hava: [.75, 1, .15], donus: .008, bas: 0 });
ISTASYONLAR.push({ id: 'gorza', ad: 'Kıskaç', yer: 'Gorza', x: 7280, y: -1390, m: 'ist_gorzan', gemi: 8, sert: 1, not: 'Burada güçlü olan konuşur, zayıf olan öder.', k: { su: 1.7, gida: 1.8, hurda: .6, cevher: .6, yakit: .9, ilac: 1.7, elek: 1.45, silah: .5, luks: .85, eser: 1.1, altin: .6, kristal: 1.2 } });
SAHIP0.gorza = 'gorzan'; IST_CAN.gorza = 70000; DUKKAN.gorza = ['Dövüş çukuru', 95000];

// Boşluğun rengi bulunduğun yere göre değişir
const FON = [ [0, 0, 1500, [.2, .11, .04]], [-1900, 1500, 1500, [.3, .07, .05]], [-1500, -1150, 1300, [.26, .19, .04]], [2700, 1900, 1700, [.27, .13, .05]], [3300, -1300, 1500, [.2, .16, .07]], [6100, 1000, 1900, [.02, .1, .36]], [6800, -4200, 1700, [.03, .16, .3]], [-900, -2900, 1100, [.05, .13, .12]], [-3100, -3900, 1600, [.26, .07, .3]], [-4300, 2700, 1700, [.42, .2, .04]], [1150, -420, 900, [.1, .1, .14]], [500, -4350, 1300, [.26, .06, .2]], [4700, 3050, 1400, [.36, .04, .02]], [-4150, -1650, 1600, [.1, .1, .4]], [7150, -1450, 1500, [.2, .27, .03]] ];

// Korsan bölgelerinin elebaşıları
const PATRON = [
  { ad: 'Kızıl Kaptan', gemi: 'Kan Kalyonu', m: 'kalyon', boya: '#8a1a14', govde: 3200, kalkan: 1200, hiz: 38, donus: .8, silah: 'top', taret: 3, odul: 24000, kat: 1 },
  { ad: 'Kemik Kral', gemi: 'Mezar Taşı', m: 'dretnot', boya: '#b8ac90', govde: 11000, kalkan: 4000, hiz: 34, donus: .7, silah: 'plazma', taret: 4, odul: 90000, kat: 2 },
  { ad: 'Gece Ana', gemi: 'Son Fener', m: 'dretnot', boya: '#4a2466', govde: 34000, kalkan: 14000, hiz: 38, donus: .8, silah: 'agir', taret: 6, odul: 300000, kat: 3 },
];
const KALYON = [
  { ad: 'Çalıntı yolcu gemisi', m: 'kalyon', govde: 1100, kalkan: 300, hiz: 32, donus: .7, silah: 'top', taret: 2, odul: 5200, sv: 0 },
  { ad: 'Zırhlı yolcu gemisi', m: 'kalyon', govde: 2600, kalkan: 900, hiz: 34, donus: .7, silah: 'top', taret: 3, odul: 14000, sv: 0 },
  { ad: 'Zırhlı kale', m: 'kalyon', govde: 6000, kalkan: 2400, hiz: 36, donus: .7, silah: 'plazma', taret: 4, odul: 36000, sv: 0 },
];
// Haritada gidilebilecek diğer yerler
const YERLER = [ ...BOLGELER.map(b => ({ ad: b.ad, x: b.x + b.r * .6, y: b.y, not: 'Korsan bölgesi', nokta: 1, renk: '#ff6a58' })), ...MADENLER.map(m => ({ ad: m.ad, x: m.x, y: m.y, not: m.enkaz ? 'Batık gemiler' : 'Maden', nokta: 1, renk: '#d8c49a' })), { ad: 'Güneş', x: GUNES_YER.x + 620, y: GUNES_YER.y - 200, not: 'Fazla yaklaşma', nokta: 1, renk: '#ffb347' }, { ad: 'Kara delik', x: KARADELIK.x + 300, y: KARADELIK.y + 60, not: 'Çevresinde değerli enkaz dönüyor', nokta: 1, renk: '#c79bff' }, Object.assign(kuyruklu, { not: 'Kuyruğundan kristal dökülür', renk: '#9fe0ff' }) ];
const KACAK = ['Sahte pasaport', 'Mühürsüz sandık', 'Kayıt dışı silah', 'Çalıntı tablo', 'Yasak tohum', 'Sahipsiz robot', 'İsimsiz kasa'];

// Lazer dışındaki ana silahlar mermi harcar. cep: en fazla mermi, mf: bir merminin fiyatı
for (const [k, mad, cep, mf] of [['barut', 'Makineli mermisi', 600, .25], ['top', 'Top mermisi', 400, 1.2], ['plazma', 'Plazma hücresi', 260, 5], ['alev', 'Alev yakıtı', 700, 2.5], ['ark', 'Ark pili', 200, 9]]) Object.assign(ANA[k], { mad, cep, mf });
LAZER_TARET.dost = { ...LAZER_TARET.konsor, renk: [.5, 3, 2.2] }; // taretler de lazerli, mermi istemez

// ---------- Büyük gemiler: korvetler ve kruvazörler ----------
// Listenin sonuna eklenir, çünkü kayıtlar gemiyi sırasıyla tutar. duzey: düşmanların ve işlerin ona göre ayarlandığı güç. satan: satıldığı limanlar
GEMILER.push(
  { ad: 'Kama',  m: 'kama',  fiyat: 1250000,  govde: 2300,  kalkan: 1600, hiz: 92, donus: 2.1, yuk: 130, taret: 4,  guc: 7,    silah: 'yesil',  ekip: 5,  perk: 'gaz',     duzey: 8,  satan: ['mars', 'karakol', 'jupiter'], not: 'Çatal burunlu hızlı korvet. Boyuna göre çok çevik.' },
  { ad: 'Akrep', m: 'akrep', fiyat: 2600000,  govde: 3800,  kalkan: 2600, hiz: 84, donus: 1.9, yuk: 170, taret: 5,  guc: 10.5, silah: 'mor',    ekip: 6,  perk: 'oc',      duzey: 9,  satan: ['jupiter', 'neptun'], not: 'Kıskaçlı saldırı korveti. Kuyruğundaki top hep ileri bakar.' },
  { ad: 'Boran', m: 'boran', fiyat: 4400000,  govde: 5600,  kalkan: 4000, hiz: 76, donus: 1.5, yuk: 300, taret: 7,  guc: 13,   silah: 'plazma', ekip: 7,  perk: 'yaylim',  duzey: 9,  satan: ['saturn', 'karakol'], not: 'Uzun gövdeli füze kruvazörü. Ambarı da geniş.' },
  { ad: 'Tunç',  m: 'tunc',  fiyat: 7000000,  govde: 10000, kalkan: 5000, hiz: 66, donus: 1.2, yuk: 380, taret: 9,  guc: 15,   silah: 'plazma', ekip: 8,  perk: 'duvar',   duzey: 10, satan: ['mars', 'karakol'], not: 'Kat kat zırhlı ağır kruvazör. Yavaş ama kolay batmaz.' },
  { ad: 'Hakan', m: 'hakan', fiyat: 12000000, govde: 13000, kalkan: 9500, hiz: 72, donus: 1.3, yuk: 450, taret: 10, guc: 19,   silah: 'mor',    ekip: 10, perk: 'emp',     duzey: 10, satan: ['neptun', 'aurea'], not: 'Amiral gemisi. Bundan büyüğü satılmıyor.' });
for (const g of GEMILER) g.koltuk ??= 2 + Math.floor(g.yuk * .3);
const gemiDuzey = (n = D.gemi) => GEMILER[n].duzey ?? n, satar = (i, n) => GEMILER[n].satan ? GEMILER[n].satan.includes(i.id) : n < i.gemi;
// Aynı modellerin çevrede dolaşan halleri. Rotaları src/buyuk.js içinde
const BUYUK = {
  kama:  { ad: 'Kama korveti',     m: 'kama',  govde: 2600,  kalkan: 1600, hiz: 62, donus: 1.3, silah: 'agir',   taret: 4, odul: 0 },
  akrep: { ad: 'Akrep korveti',    m: 'akrep', govde: 3800,  kalkan: 2300, hiz: 58, donus: 1.2, silah: 'agir',   taret: 4, odul: 0 },
  boran: { ad: 'Boran kruvazörü',  m: 'boran', govde: 5600,  kalkan: 3600, hiz: 46, donus: .9,  silah: 'agir',   taret: 6, odul: 0 },
  tunc:  { ad: 'Tunç kruvazörü',   m: 'tunc',  govde: 10000, kalkan: 4500, hiz: 40, donus: .7,  silah: 'agir',   taret: 7, odul: 0 },
  hakan: { ad: 'Hakan kruvazörü',  m: 'hakan', govde: 13000, kalkan: 9000, hiz: 44, donus: .8,  silah: 'yildiz', taret: 7, odul: 0 },
};
