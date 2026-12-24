// ---- Hikâye: telsiz konuşmaları, görevler ve sonu değiştiren seçimler ----
const KISI = { nazli: { ad: 'Nezra Kolt' }, selin: { ad: 'Kaeli Orrin' }, arikan: { ad: 'Yüzbaşı Dravik' }, riza: { ad: 'Paslı Morrok' }, vale: { ad: 'Lord Vaelith' } };
// Portreler Blender'da çizilir (blender/portre2.py). İkinci resim yalnızca kapalı gözler
function yuz(k) { const p = PORTRE[k], [x, y, w, h] = p.yer; return `<div class="yz"><img src="${p.a}" alt=""><img class="goz" src="${p.b}" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></div>`; }
const sc = k => D.oyku.s[k], gemiSv = () => Math.max(...D.filo.map(f => f.g)), girilir = id => !yasakli(istById(id)) && !(D.frak && D.sahip[id] == RAKIP[D.frak]), selinYer = () => istById(['venus', 'ay', 'mars', 'jupiter', 'dunya'].find(girilir) || 'kara');
const nokta_ = (x, y, ad) => () => OY.y ||= { x, y, ad }, ENKAZ = nokta_(430, -820, 'Düşen mekik'), INI = nokta_(1350, -760, 'Morrok\'un ini'), odul_ = n => { D.kredi += n; bildir(`${para(n)} kredi aldın.`, 'iyi'); };
const haydutlar = (n, y, taraf = 'haydut') => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + rast(0, 1), L = TIPLER[taraf].filter(q => q.sv <= D.gemi && !q.taret); return gemiEkle(taraf, L.at(-1 - (Math.random() * Math.min(2, L.length) | 0)), y.x + Math.cos(a) * 60, y.y + Math.sin(a) * 60, rast(0, TAU), { oyku: 1 }); });
const rizaKur = y => { const t = { ad: 'Paslı Morrok', m: 'reis', govde: 300 + 230 * D.gemi, kalkan: 120 + 110 * D.gemi, hiz: 62, donus: 1.8, silah: 'plazma', taret: 1, odul: 0 }; return [gemiEkle('korsan', t, y.x + 30, y.y + 20, 2, { oyku: 1, olmez: 1, unvan: 'Paslı Morrok' }), ...haydutlar(2, y, 'korsan')]; };
const OYKU = [
  { t: 'bekle', kos: () => D.hedef > 5 },
  { t: 'konus', L: [['nazli', 'Yörünge 7 hurdalığından Nezra ben. Benden topladığın parçalarla yaptığın o teneke gerçekten uçuyor demek. İyi iş çıkarmışsın.'], ['nazli', 'Üç gün önce buraya yakın bir mekik düştü. İçindeki kayıtta kankan Kaeli\'nin sesi varmış. Haydutlar enkazı sökmeden sen al.']],
    sec: [['Gidip alırım', 'tavir', 'iyi', [['nazli', 'Aferin. Yerini haritana işaretledim.']]], ['Karşılığında ne var?', 'tavir', 'para', [['nazli', 'Daha uçmadan pazarlık. Al sana üç yüz, gerisi iş bitince.']], () => odul_(300)]] },
  { t: 'git', yer: ENKAZ, r: 130, h: 'Düşen mekiği bul', i: 'Sarı oku izle.' },
  { t: 'vur', yer: ENKAZ, kur: y => haydutlar(D.gemi ? 3 : 2, y), h: 'Haydutları düşür', i: 'Enkazın başından ayrılmıyorlar.' },
  { t: 'git', yer: ENKAZ, r: 26, h: 'Kaydı al', i: 'Enkazın üstünden geç.' },
  { t: 'konus', L: [['selin', '14. kayıt. Ben Kaeli Orrin. Filtre çalıştı. Tek bir odada, on dakika, ama çalıştı.'], ['selin', 'Dünya\'nın havası temizlenebilir. Aurea bunu duyarsa beni susturur. Kanka, bunu sen bulduysan çabuk yanıma gel.'], ['nazli', 'Yaşıyor demek. Ordu da bu kayda iyi para verir, haberin olsun. Karar senin.']],
    sec: [['Kaydı Kaeli\'ye götür', 'kayit', 'selin', [['nazli', 'Ben de öyle yapardım.']]], ['Kaydı orduya sat', 'kayit', 'ordu', [['arikan', 'Altı bin kredi hesabında. Bunu kimse bilmeyecek.'], ['nazli', 'Duydum ne yaptığını. Hiç değilse Kaeli\'yi uyar, artık ordu da peşinde.']], () => odul_(6000)]] },
  { t: 'yanas', yer: selinYer, h: 'Kaeli ile buluş', i: () => `${selinYer().ad} limanına yanaş.` },
  { t: 'konus', L: () => [sc('kayit') == 'ordu' ? ['selin', 'Kaydı satmışsın. Yine de beni uyarmaya geldin. İkisini de unutmam.'] : ['selin', 'Geleceğini biliyordum kanka. O hurdaları gerçekten uçurmuşsun.'], ['selin', 'Filtrenin çekirdeği bende değil. Paslı Morrok diye bir korsan çaldı, ne olduğunu bile bilmiyor.'], ['selin', 'Bu gemiyle karşısına çıkamazsın. Hazır olunca Nezra seni arar.']], son: () => odul_(2500) },
  { t: 'bekle', kos: () => gemiSv() >= 2 && D.gemi >= 1 },
  { t: 'konus', L: [['nazli', 'Morrok\'un inini buldum. Yanında iki adamı var. Gemisi pas içinde ama topları sağlam.'], ['nazli', 'Çekirdek ambarında. Gemiyi tamamen dağıtma, parçalarını sonra toplarız.']] },
  { t: 'git', yer: INI, r: 170, h: 'Morrok\'un inine git', i: 'Önce mermini doldur, gemini onar.' },
  { t: 'vur', yer: INI, kur: rizaKur, h: 'Morrok\'u durdur', i: 'Gövdesi azalınca teslim olur.' },
  { t: 'konus', L: [['riza', 'Tamam, tamam! Kes ateşi. O tuhaf metal topu istiyorsan al, zaten geceleri uğulduyordu.'], ['riza', 'Bırak gideyim. Morrok borcunu unutmaz.']],
    sec: [['Bırak gitsin', 'riza', 'dost', [['riza', 'Bir gün başın sıkışırsa arkandayım. Söz.']], () => rizaGit(0)], ['Gemisini yok et', 'riza', 'oldu', [['nazli', 'Çekirdeği aldık. Nasıl aldığını sormuyorum.']], () => { rizaGit(1); odul_(8000); }]] },
  { t: 'bekle', kos: () => gemiSv() >= 3 && D.gemi >= 2 },
  { t: 'konus', L: [['selin', 'Çekirdeği taktım, filtre hazır. Onu Yörünge 7\'ye götürmem lazım ama mekiğim silahsız.'], ['selin', 'Aurea yolumu kesmesi için korsan tutmuş. Bana eşlik eder misin?']] },
  { t: 'git', yer: nokta_(-1230, -960, 'Kaeli\'nin mekiği'), r: 120, h: 'Kaeli\'nin yanına git', i: 'Venüs yakınında bekliyor.' },
  { t: 'eslik', h: 'Kaeli\'yi Yörünge 7\'ye götür', i: 'Mekiğin yanından ayrılma.' },
  { t: 'konus', L: () => [['selin', 'Vardık. Ellerim hâlâ titriyor. Teşekkür ederim.'], ['nazli', dunyaBende() ? 'Filtreyi hurdalıkta kurmaya başladım. Bütün gökyüzüne yetmesi biraz sürer. Sen etrafı kolla.' : 'Filtreyi hurdalığa sakladım. Yörünge ordunun elindeyken çalıştıramayız. Sen güçlen, ben beklerim.']], son: () => odul_(15000) },
  { t: 'bekle', kos: () => gemiSv() >= 5 && D.gemi >= 4 },
  { t: 'konus', L: [['vale', 'Aurea\'dan Lord Vaelith. Bir filtreyle dünyayı kurtarmaya çalışıyormuşsun. Ne hoş.'], ['vale', 'Dünya kirli kaldıkça insanlar temiz hava için bana para ödüyor. Yüz elli bin kredi veriyorum. Filtrenin yerini söyle, gerisini unut.']],
    sec: [['Teklifi reddet', 'vale', 'red', [['vale', 'Yazık. Adamlarım zaten yola çıkmıştı.']]], ['Parayı al', 'vale', 'kabul', [['vale', 'Mantıklı insanlarla anlaşmak kolay oluyor.'], ['selin', 'Filtreyi son anda kaçırdım. Bir daha telsizime çıkma.']], () => odul_(150000)]] },
  { t: 'vur', kos: () => sc('vale') == 'red', yer: () => OY.y ||= { x: ben.x, y: ben.y, ad: 'Vaelith\'in adamları' }, kur: y => [0, 1, 2].map(i => gemiEkle('haydut', { ...TIPLER.parali[i ? 0 : 1], ad: 'Vaelith\'in adamı', odul: 6000 }, ben.x + Math.cos(i * 2.1) * 230, ben.y + Math.sin(i * 2.1) * 230, 0, { oyku: 1, kin: ben, tarz: ['arka', 'uzak', 'dal'][i] })), h: 'Vaelith\'in adamlarını düşür', i: 'Üç gemi. Birini kuyruğuna alma.' },
  { t: 'konus', L: () => dunyaBende() ? (sc('vale') == 'red' ? [['nazli', 'Vaelith\'in adamları dağıldı. Yörünge 7 zaten sende, filtre de hazır.'], ['selin', 'Yanındayım Nezra. Çalıştırıyorum.']] : [['nazli', 'Yörünge 7 sende ama filtre Kaeli\'de. Ona haber gönderdim.'], ['selin', 'Senin için değil, aşağıda kalanlar için geliyorum.']]) : [['nazli', 'Geriye tek iş kaldı. Yörünge 7\'yi ordunun elinden alacaksın. O gün gelince telsizi açık tut.'], sc('vale') == 'red' ? ['selin', 'Kuşatma başlayınca istasyonun kalkanlarını içeriden kapatırım.'] : ['nazli', 'Kaeli\'den ses yok. Filtre onda, umarım döner.']] },
  { t: 'bekle', kos: () => false },
];
let OY = {}, konusma = null;
const dunyaBende = () => D.sahip.dunya == 'ben', oykuBitti = (d = D) => d.oyku.n >= OYKU.length - 1;
function rizaGit(patlat) { const g = gemiler.find(q => q.olmez && !q.yok); if (!g) return; if (patlat) { g.olmez = 0; g.govde = 0; Sahne.patla(g.x, g.y, 14); Ses.cal('patla'); gemiSil(g); } else { g.dest = { x: g.x + 900, y: g.y - 700 }; } }
function oykuIleri() { D.oyku.n++; OY = {}; kaydet(); }
function oykuAdim() { return OYKU[D.oyku.n]; }
function oykuGun(dt) {
  const s = oykuAdim(); if (!s || durum == 'konusma') return; kusatmaYardim();
  if (s.t == 'bekle') { if (s.kos()) oykuIleri(); return; } if (s.kos && !s.kos()) return oykuIleri();
  if (s.t == 'konus') { OY.b = (OY.b || 0) + dt; if (durum == 'liman' || OY.b > 1.5 && !hizliYol && !gemiler.some(g => dusman(g, ben) && g.hedef === ben && uzak(g, ben) < 260)) konus(s); return; }
  if (s.t == 'eslik') return eslikGun(s); const y = s.yer(); if (!OY.isaret) { OY.isaret = 1; if (s.t != 'vur') hedefYol = y; } if (durum != 'ucus') return s.t == 'yanas' && D.sonYan == y.id && OY.liman ? oykuIleri() : 0;
  if (s.t == 'git') { if (uzak(ben, y) < s.r) { if (hedefYol === y) hedefYol = null; Ses.cal('al'); oykuIleri(); } return; }
  if (s.t == 'vur') {
    if (!OY.L) { if (uzak(ben, y) < 330) { OY.L = s.kur(y); gemiler.push(...OY.L); Ses.cal('alarm'); } else hedefYol ||= y; return; }
    const r = OY.L.find(g => g.olmez); if (r && r.govde < r.govdeM * .25 && !r.yok) { for (const g of OY.L) if (g !== r && !g.yok) { g.korkak = true; g.oyku = 0; g.govde = Math.min(g.govde, g.govdeM * .3); } r.taraf = 'sivil'; r.silah = null; r.taret = 0; r.kin = r.hedef = null; r.hal = 'gez'; r.vurT = -99; if (hedefG === r) hedefG = null; mermiler = mermiler.filter(b => b.kim !== r && b.kim !== ben); return oykuIleri(); }
    if (OY.L.some(g => g.yok && g.govde > 0)) { OY = { y: OY.y }; return; } if (OY.L.every(g => g.yok)) { Ses.cal('al'); oykuIleri(); }
  }
}
function eslikGun(s) {
  if (durum != 'ucus') return; const son = ISTASYONLAR[0];
  if (!OY.g) { const g = OY.g = gemiEkle('sivil', { ad: 'Kaeli\'nin mekiği', m: 'mekik', govde: 420 + 260 * D.gemi, kalkan: 150 + 90 * D.gemi, hiz: 36, donus: 1.6, odul: 0 }, -1230, -960, .6, { oyku: 1, oyYol: son, unvan: 'Kaeli' }); gemiler.push(g); OY.d = 0; OY.top = uzak(g, son); return; }
  const g = OY.g; if (g.yok) { telsiz(g.govde > 0 ? 'selin' : 'nazli', g.govde > 0 ? 'Seni göremiyorum. Geri dönüyorum, yeniden deneyelim.' : 'Mekiği vurdular ama Kaeli kapsülle atladı. Yeni mekikle Venüs\'te bekliyor.'); D.oyku.n--; OY = {}; kaydet(); return; }
  hedefYol = null; const u = uzak(g, ben); if (u > 420 && sure - (OY.uy || -99) > 9) { OY.uy = sure; telsiz('selin', 'Çok uzaklaştın, yanıma dön.'); }
  const p = 1 - uzak(g, son) / OY.top; if (p > [.14, .42, .7][OY.d]) { OY.d++; const L = haydutlar(OY.d < 3 ? 2 : 3, { x: g.x + 190, y: g.y + (OY.d % 2 ? 150 : -150) }, 'korsan'); L.forEach((q, i) => { if (i || OY.d == 1) q.kin = g; }); gemiler.push(...L); Ses.cal('alarm'); telsiz('selin', ['Geliyorlar!', 'Bir grup daha, sol yanımda!', 'Son düzlük. Dayan!'][OY.d - 1]); }
  if (uzak(g, son) < 70) { gemiSil(g); Ses.cal('al'); oykuIleri(); }
}
// Seçimlerin karşılığı son kuşatmada gelir
function kusatmaYardim() {
  if (durum != 'ucus' || kusatma?.id != 'dunya' || OY.yardim || D.temiz) return; OY.yardim = 1; const vur = (o, t, k, m) => setTimeout(() => { if (kusatma?.id != 'dunya') return; istCan.dunya = Math.max(2000, (istCan.dunya ?? IST_CAN.dunya) - IST_CAN.dunya * o); telsiz(k, m); Sahne.patla(kusatma.x + rast(-14, 14), kusatma.y + rast(-14, 14), 12); Ses.cal('patla', .7); }, t * 1000);
  if (!oykuBitti()) return; if (sc('vale') == 'red') vur(.3, 5, 'selin', 'Kalkanlar kapandı. Şimdi vur!'); if (sc('riza') == 'dost') vur(.22, 12, 'riza', 'Morrok borcunu ödüyor! Arka topları biz aldık.'); if (sc('kayit') == 'ordu') vur(.1, 19, 'arikan', 'O kayıt işimize çok yaradı. Üst kuleleri kapatıyorum, ödeştik.');
}
function sonYazi() { return [sc('vale') == 'kabul' ? 'Vaelith\'in parasıyla aldığın gemi, Vaelith\'in düzenini bitirdi. Kaeli filtreyi getirdi ama yüzüne bakmadı.' : 'Kaeli filtreyi çalıştırdı. Nezra hurdalıktan çıkıp gökyüzüne baktı ve ilk kez mavi gördü.', sc('riza') == 'dost' ? 'Paslı Morrok şimdi yörüngede yolcu taşıyor.' : ''].filter(Boolean).join(' '); }
function telsiz(k, m) { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = KISI[k].ad; const r = document.createElement('img'), d = document.createElement('span'); r.src = PORTRE[k].a; r.alt = ''; p.className = 'telsiz'; d.append(b, m); p.append(r, d); $('bildir').append(p); Ses.cal('kilit'); setTimeout(() => p.classList.add('git'), 5600); setTimeout(() => p.remove(), 6200); }
function konus(s) { konusma = { s, L: [...(typeof s.L == 'function' ? s.L() : s.L)], i: 0, geri: durum, sec: s.sec }; durum == 'liman' ? (durum = 'konusma', Arayuz.goster('konusma')) : ac('konusma'); konusCiz(); }
function konusCiz() {
  const k = konusma, [kim, m] = k.L[k.i], son = k.i == k.L.length - 1, sec = son && k.sec; if ($('kYuz').dataset.k !== kim) { $('kYuz').dataset.k = kim; $('kYuz').innerHTML = yuz(kim); } $('kAd').textContent = KISI[kim].ad; $('kMetin').textContent = m; Ses.cal('tik');
  $('kDugme').replaceChildren(...(sec ? sec.map((q, i) => [q[0], () => { D.oyku.s[q[1]] = q[2]; q[4]?.(); k.sec = null; k.L = q[3]; k.i = 0; konusCiz(); }, i]) : [[son ? 'Telsizi kapat' : 'Sonraki', () => { if (!son) { k.i++; return konusCiz(); } k.s.son?.(); konusma = null; oykuIleri(); if (k.geri == 'liman') { Arayuz.limanDon(); } else ucusaDon(); }, 0]]).map(([t, f, i]) => { const b = document.createElement('button'); b.textContent = t; if (i) b.className = 'ikinci'; b.addEventListener('click', () => { Ses.basla(); f(); }); return b; })); if (!sec && !document.body.classList.contains('dokun')) $('kDugme').firstChild.focus({ preventScroll: true });
}
// ---- Açılış çizimleri (blender/giris.py) ----
const GIRIS_L = [ // metin, dar ekranda resmin ortalanacağı yer
  ['Dünya\'nın havası artık solunmuyor. Burada yalnızca gitmeye parası yetmeyenler kaldı.', 30],
  ['Zenginler Aurea\'ya taşındı. Orada gökyüzü hâlâ mavi.', 40],
  ['Ordu parayı verene çalışıyor. Mars Birliği ile Halka Konsorsiyumu da Dünya\'yı çoktan gözden çıkardı.', 50],
  ['Kankan Kaeli bir bilim insanı. Dünya\'nın havasını temizleyecek bir filtre üzerinde çalışıyordu. Üç hafta önce sesi kesildi.', 74],
  ['Onu bulmak için uzaya çıkman gerek ama gemiler çok pahalı. Sen de hurdalıktan kendi gemini yaptın.', 42],
  ['Önce Kaeli\'yi bul. Sonra Dünya\'yı birlikte yeniden yaşanır hale getirin.', 50],
];
let giris = null;
function girisAc(bitince, dugme) { giris = { i: -1, bitince, dugme }; $('gResim').replaceChildren(); Arayuz.goster('giris'); girisIleri(); }
function girisIleri() {
  const g = giris; if (!g) return; if (++g.i >= GIRIS_L.length) return girisKapat(); const [m, x] = GIRIS_L[g.i], r = document.createElement('img'), no = g.i; r.alt = ''; r.style.objectPosition = x + '% 50%'; if (no % 2) r.className = 'ters';
  $('gMetin').textContent = m; $('gIleri').textContent = no == GIRIS_L.length - 1 ? g.dugme : 'Sonraki'; if (!document.body.classList.contains('dokun')) $('gIleri').focus({ preventScroll: true });
  // yeni çizim eskisinin üstünde yavaşça belirir, arada boş kare görünmez
  Yukle.gelince('giris-resim.js').then(() => { r.src = GIRIS[no]; return r.decode(); }).catch(() => 0).then(() => { if (giris !== g || g.i != no) return; $('gResim').append(r); r.getBoundingClientRect(); r.classList.add('acik'); setTimeout(() => { if (r.isConnected) while (r.previousSibling) r.previousSibling.remove(); }, 900); });
}
function girisKapat() { const g = giris; if (!g) return; giris = null; g.bitince(); $('gResim').replaceChildren(); }
addEventListener('keydown', e => { if (giris && e.code == 'Escape') { e.preventDefault(); girisKapat(); } });
