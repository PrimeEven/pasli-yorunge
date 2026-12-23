// ---- Hikâye: telsiz konuşmaları, görevler ve sonu değiştiren seçimler ----
const KISI = {
  nazli: { ad: 'Nazlı Usta', renk: '#c4622a', sac: 'topuz', sacR: '#b9b2a4', ten: '#b9805a', ek: 'gozluk' },
  selin: { ad: 'Selin Okyay', renk: '#3f7f8c', sac: 'uzun', sacR: '#241a18', ten: '#d7a27c', ek: '' },
  arikan: { ad: 'Yüzbaşı Arıkan', renk: '#56693f', sac: 'kasket', sacR: '#39472b', ten: '#c08d66', ek: '' },
  riza: { ad: 'Paslı Rıza', renk: '#7a1d16', sac: 'kel', sacR: '#1c1512', ten: '#a8724e', ek: 'bant' },
  vale: { ad: 'Lord Vale', renk: '#6b4d9c', sac: 'yatik', sacR: '#e6dcc0', ten: '#e6c3a4', ek: 'yaka' },
};
function yuz(k) {
  const p = KISI[k], S = { topuz: '<circle cx="60" cy="17" r="12"/><path d="M32 54C30 24 90 24 88 54L82 42H38Z"/>', uzun: '<path d="M28 96C22 20 98 20 92 96L80 90V48L60 36 40 48V90Z"/>', kasket: '<path d="M30 40C32 16 88 16 90 40L96 46H24Z"/><rect x="28" y="38" width="64" height="7" fill="#12160e"/><circle cx="60" cy="30" r="4.5" fill="#d8b64a"/>', kel: '<path d="M38 70C40 98 80 98 82 70L76 78H44Z"/>', yatik: '<path d="M32 52C28 18 84 14 90 34 92 44 88 50 88 54L82 40C66 44 48 40 38 38Z"/>' }[p.sac], E = { gozluk: '<g fill="#ffd38a" stroke="#2a2320" stroke-width="4"><circle cx="48" cy="56" r="9"/><circle cx="72" cy="56" r="9"/></g>', bant: '<path d="M34 46 88 60" stroke="#120d0b" stroke-width="5"/><ellipse cx="49" cy="55" rx="8" ry="7" fill="#120d0b"/>', yaka: '<path d="M34 118 46 88 60 104 74 88 86 118Z" fill="#e8d9a8"/>' }[p.ek] || '';
  const arka = p.sac == 'uzun' ? `<path d="M28 100C20 22 100 22 92 100Z" fill="${p.sacR}"/>` : '';
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="${p.renk}" opacity=".38"/>${arka}<path d="M12 120C14 94 40 90 60 90S106 94 108 120Z" fill="${p.renk}"/><path d="M50 74H70V94L60 100 50 94Z" fill="${p.ten}"/><path d="M50 82 70 78V88L60 92Z" opacity=".25"/><ellipse cx="60" cy="58" rx="23" ry="28" fill="${p.ten}"/><path d="M60 30C80 30 84 46 83 60 82 76 70 86 60 86Z" opacity=".16"/><g fill="#1a1412"><ellipse cx="50" cy="57" rx="2.8" ry="3.2"/><ellipse cx="70" cy="57" rx="2.8" ry="3.2"/><path d="M43 48 55 47V49.500L43 51ZM65 47 77 48V51L65 49.500Z"/></g><path d="M52 74Q60 77 68 73" stroke="#6b3226" stroke-width="2.4" fill="none"/><g fill="${p.sac == 'uzun' ? 'none' : p.sacR}">${p.sac == 'uzun' ? '' : S}</g>${p.sac == 'uzun' ? `<path d="M36 56C34 30 58 28 62 32 78 28 86 40 84 56 78 46 68 42 62 40 52 42 42 46 36 56Z" fill="${p.sacR}"/>` : ''}${E}</svg>`;
}
const sc = k => D.oyku.s[k], gemiSv = () => Math.max(...D.filo.map(f => f.g)), girilir = id => !yasakli(istById(id)) && !(D.frak && D.sahip[id] == RAKIP[D.frak]), selinYer = () => istById(['venus', 'ay', 'mars', 'jupiter', 'dunya'].find(girilir) || 'kara');
const nokta_ = (x, y, ad) => () => OY.y ||= { x, y, ad }, ENKAZ = nokta_(430, -820, 'Düşen mekik'), INI = nokta_(1350, -760, 'Rıza\'nın ini'), odul_ = n => { D.kredi += n; bildir(`${para(n)} kredi aldın.`, 'iyi'); };
const haydutlar = (n, y, taraf = 'haydut') => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + rast(0, 1), L = TIPLER[taraf].filter(q => q.sv <= D.gemi && !q.taret); return gemiEkle(taraf, L.at(-1 - (Math.random() * Math.min(2, L.length) | 0)), y.x + Math.cos(a) * 60, y.y + Math.sin(a) * 60, rast(0, TAU), { oyku: 1 }); });
const rizaKur = y => { const t = { ad: 'Paslı Rıza', m: 'reis', govde: 300 + 230 * D.gemi, kalkan: 120 + 110 * D.gemi, hiz: 62, donus: 1.8, silah: 'plazma', taret: 1, odul: 0 }; return [gemiEkle('korsan', t, y.x + 30, y.y + 20, 2, { oyku: 1, olmez: 1, unvan: 'Paslı Rıza' }), ...haydutlar(2, y, 'korsan')]; };
const OYKU = [
  { t: 'bekle', kos: () => D.hedef > 5 },
  { t: 'konus', L: [['nazli', 'Yörünge 7 hurdalığından Nazlı ben. Uçurduğun tenekeyi ben kaynakladım. Dağılmadığına göre iyi iş çıkarmışım.'], ['nazli', 'Üç gün önce buraya yakın bir mekik düştü. İçindeki kayıt Dünya\'nın havasıyla ilgiliymiş. Haydutlar enkazı sökmeden sen al.']],
    sec: [['Gidip alırım', 'tavir', 'iyi', [['nazli', 'Aferin. Yerini haritana koydum.']]], ['Karşılığında ne var?', 'tavir', 'para', [['nazli', 'Daha uçmadan pazarlık. Al sana üç yüz, gerisi iş bitince.']], () => odul_(300)]] },
  { t: 'git', yer: ENKAZ, r: 130, h: 'Düşen mekiği bul', i: 'Sarı oku izle.' },
  { t: 'vur', yer: ENKAZ, kur: y => haydutlar(D.gemi ? 3 : 2, y), h: 'Haydutları temizle', i: 'Enkazın başından ayrılmıyorlar.' },
  { t: 'git', yer: ENKAZ, r: 26, h: 'Kaydı al', i: 'Enkazın üstünden geç.' },
  { t: 'konus', L: [['selin', 'Kayıt on dört. Ben Selin Okyay. Filtre çalıştı. Tek bir odada, on dakika, ama çalıştı.'], ['selin', 'Dünya\'nın havası temizlenebilir. Aurea bunu duyarsa beni susturur. Bu kaydı bulan, lütfen bana ulaşsın.'], ['nazli', 'Yaşıyor demek. Ordu da bu kayda iyi para verir, bunu bil. Karar senin.']],
    sec: [['Kaydı Selin\'e götür', 'kayit', 'selin', [['nazli', 'Ben de öyle yapardım.']]], ['Kaydı orduya sat', 'kayit', 'ordu', [['arikan', 'Altı bin kredi hesabında. Bu konuşma hiç olmadı.'], ['nazli', 'Duydum ne yaptığını. Hiç değilse Selin\'i uyar, artık ordu da peşinde.']], () => odul_(6000)]] },
  { t: 'yanas', yer: selinYer, h: 'Selin ile buluş', i: () => `${selinYer().ad} istasyonuna yanaş.` },
  { t: 'konus', L: () => [sc('kayit') == 'ordu' ? ['selin', 'Kaydı satmışsın. Yine de beni uyarmaya geldin. İkisini de unutmam.'] : ['selin', 'Kaydı getirdin. Bunu yapan ilk kişisin.'], ['selin', 'Filtrenin çekirdeği bende değil. Paslı Rıza diye bir korsan çaldı, ne olduğunu bile bilmiyor.'], ['selin', 'Üstüne gitmek için bu gemi yetmez. Hazır olunca Nazlı seni arar.']], son: () => odul_(2500) },
  { t: 'bekle', kos: () => gemiSv() >= 2 && D.gemi >= 1 },
  { t: 'konus', L: [['nazli', 'Rıza\'nın inini buldum. Yanında iki adamı var. Gemisi pas içinde ama topları sağlam.'], ['nazli', 'Çekirdek ambarında. Gemiyi tamamen dağıtma, sonra parçalarını toplarız.']] },
  { t: 'git', yer: INI, r: 170, h: 'Rıza\'nın inine git', i: 'Mermini ve gövdeni önce tamamla.' },
  { t: 'vur', yer: INI, kur: rizaKur, h: 'Rıza\'yı durdur', i: 'Gövdesi azalınca teslim olur.' },
  { t: 'konus', L: [['riza', 'Tamam, tamam! Kes ateşi. O tuhaf metal topu istiyorsan al, zaten geceleri uğulduyordu.'], ['riza', 'Bırak gideyim. Rıza borcunu unutmaz.']],
    sec: [['Bırak gitsin', 'riza', 'dost', [['riza', 'Bir gün başın sıkışırsa topları sayarım. Söz.']], () => rizaGit(0)], ['Gemisini parçala', 'riza', 'oldu', [['nazli', 'Çekirdeği aldık. Gerisini sormuyorum.']], () => { rizaGit(1); odul_(8000); }]] },
  { t: 'bekle', kos: () => gemiSv() >= 3 && D.gemi >= 2 },
  { t: 'konus', L: [['selin', 'Çekirdeği taktım, filtre hazır. Onu Yörünge 7\'ye götürmem lazım. Mekiğimin silahı yok.'], ['selin', 'Aurea yolumu kesmesi için korsan tutmuş. Yanımda uçar mısın?']] },
  { t: 'git', yer: nokta_(-1230, -960, 'Selin\'in mekiği'), r: 120, h: 'Selin\'in yanına git', i: 'Venüs yakınında bekliyor.' },
  { t: 'eslik', h: 'Selin\'i Yörünge 7\'ye götür', i: 'Mekiğin yanından ayrılma.' },
  { t: 'konus', L: [['selin', 'Vardık. Ellerim hâlâ titriyor. Teşekkür ederim.'], ['nazli', 'Filtreyi hurdalığa sakladım. Yörünge ordunun elindeyken çalıştıramayız. Sen güçlen, ben beklerim.']], son: () => odul_(15000) },
  { t: 'bekle', kos: () => gemiSv() >= 5 && D.gemi >= 4 },
  { t: 'konus', L: [['vale', 'Aurea\'dan Lord Vale. Bir filtre etrafında koşturduğunu duydum. Ne kadar dokunaklı.'], ['vale', 'Dünya kirli kaldıkça insanlar bana temiz hava için para ödüyor. Yüz elli bin kredi. Filtrenin yerini söyle, sonra unut.']],
    sec: [['Teklifi reddet', 'vale', 'red', [['vale', 'Yazık. Adamlarım zaten yola çıkmıştı.']]], ['Parayı al', 'vale', 'kabul', [['vale', 'Akıllı insanlarla çalışmak ne güzel.'], ['selin', 'Filtreyi son anda kaçırdım. Bana bir daha yazma.']], () => odul_(150000)]] },
  { t: 'vur', kos: () => sc('vale') == 'red', yer: () => OY.y ||= { x: ben.x, y: ben.y, ad: 'Vale\'nin adamları' }, kur: y => [0, 1, 2].map(i => gemiEkle('haydut', { ...TIPLER.parali[i ? 0 : 1], ad: 'Vale\'nin adamı', odul: 6000 }, ben.x + Math.cos(i * 2.1) * 230, ben.y + Math.sin(i * 2.1) * 230, 0, { oyku: 1, kin: ben, tarz: ['arka', 'uzak', 'dal'][i] })), h: 'Vale\'nin adamlarını yen', i: 'Üç gemi. Birini kuyruğuna alma.' },
  { t: 'konus', L: () => [['nazli', 'Geriye tek iş kaldı. Yörünge 7\'yi ordunun elinden alacaksın. O gün gelince telsizi açık tut.'], sc('vale') == 'red' ? ['selin', 'Kuşatma başlayınca istasyonun kalkanlarını içeriden kapatırım.'] : ['nazli', 'Selin\'den ses yok. Filtre onda, umarım döner.']] },
  { t: 'bekle', kos: () => false },
];
let OY = {}, konusma = null;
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
  if (!OY.g) { const g = OY.g = gemiEkle('sivil', { ad: 'Selin\'in mekiği', m: 'mekik', govde: 420 + 260 * D.gemi, kalkan: 150 + 90 * D.gemi, hiz: 36, donus: 1.6, odul: 0 }, -1230, -960, .6, { oyku: 1, oyYol: son, unvan: 'Selin' }); gemiler.push(g); OY.d = 0; OY.top = uzak(g, son); return; }
  const g = OY.g; if (g.yok) { telsiz(g.govde > 0 ? 'selin' : 'nazli', g.govde > 0 ? 'Seni göremiyorum. Geri dönüyorum, yeniden deneyelim.' : 'Mekiği vurdular ama Selin kapsülle atladı. Yeni mekikle Venüs\'te bekliyor.'); D.oyku.n--; OY = {}; kaydet(); return; }
  hedefYol = null; const u = uzak(g, ben); if (u > 420 && sure - (OY.uy || -99) > 9) { OY.uy = sure; telsiz('selin', 'Çok uzaklaştın, yanıma dön.'); }
  const p = 1 - uzak(g, son) / OY.top; if (p > [.14, .42, .7][OY.d]) { OY.d++; const L = haydutlar(OY.d < 3 ? 2 : 3, { x: g.x + 190, y: g.y + (OY.d % 2 ? 150 : -150) }, 'korsan'); L.forEach((q, i) => { if (i || OY.d == 1) q.kin = g; }); gemiler.push(...L); Ses.cal('alarm'); telsiz('selin', ['Geliyorlar!', 'Bir grup daha, sol yanımda!', 'Son düzlük. Dayan!'][OY.d - 1]); }
  if (uzak(g, son) < 70) { gemiSil(g); Ses.cal('al'); oykuIleri(); }
}
// Seçimlerin karşılığı son kuşatmada gelir
function kusatmaYardim() {
  if (durum != 'ucus' || kusatma?.id != 'dunya' || OY.yardim || D.temiz) return; OY.yardim = 1; const vur = (o, t, k, m) => setTimeout(() => { if (kusatma?.id != 'dunya') return; istCan.dunya = Math.max(2000, (istCan.dunya ?? IST_CAN.dunya) - IST_CAN.dunya * o); telsiz(k, m); Sahne.patla(kusatma.x + rast(-14, 14), kusatma.y + rast(-14, 14), 12); Ses.cal('patla', .7); }, t * 1000);
  if (D.oyku.n < OYKU.length - 1) return; if (sc('vale') == 'red') vur(.3, 5, 'selin', 'Kalkanlar kapandı. Şimdi vur!'); if (sc('riza') == 'dost') vur(.22, 12, 'riza', 'Rıza borcunu ödüyor! Arka topları biz aldık.'); if (sc('kayit') == 'ordu') vur(.1, 19, 'arikan', 'Bir kayıt için sana borcum vardı. Kuzey bataryası susacak. Ödeştik.');
}
function sonYazi() { return [D.oyku.n < OYKU.length - 1 ? '' : sc('vale') == 'kabul' ? 'Vale\'nin parasıyla aldığın gemi, Vale\'nin düzenini bitirdi. Selin filtreyi getirdi ama yüzüne bakmadı.' : 'Selin filtreyi çalıştırdı. Nazlı hurdalıktan çıkıp gökyüzüne baktı ve ilk kez mavi gördü.', sc('riza') == 'dost' ? 'Paslı Rıza şimdi yörüngede yolcu taşıyor.' : ''].filter(Boolean).join(' '); }
function telsiz(k, m) { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = KISI[k].ad; p.className = 'telsiz'; p.append(b, m); $('bildir').append(p); Ses.cal('kilit'); setTimeout(() => p.classList.add('git'), 5600); setTimeout(() => p.remove(), 6200); }
function konus(s) { konusma = { s, L: [...(typeof s.L == 'function' ? s.L() : s.L)], i: 0, geri: durum, sec: s.sec }; durum == 'liman' ? (durum = 'konusma', Arayuz.goster('konusma')) : ac('konusma'); konusCiz(); }
function konusCiz() {
  const k = konusma, [kim, m] = k.L[k.i], son = k.i == k.L.length - 1, sec = son && k.sec; $('kYuz').innerHTML = yuz(kim); $('kAd').textContent = KISI[kim].ad; $('kMetin').textContent = m; Ses.cal('tik');
  $('kDugme').replaceChildren(...(sec ? sec.map((q, i) => [q[0], () => { D.oyku.s[q[1]] = q[2]; q[4]?.(); k.sec = null; k.L = q[3]; k.i = 0; konusCiz(); }, i]) : [[son ? 'Telsizi kapat' : 'Dinle', () => { if (!son) { k.i++; return konusCiz(); } k.s.son?.(); konusma = null; oykuIleri(); if (k.geri == 'liman') { Arayuz.limanDon(); } else ucusaDon(); }, 0]]).map(([t, f, i]) => { const b = document.createElement('button'); b.textContent = t; if (i) b.className = 'ikinci'; b.addEventListener('click', () => { Ses.basla(); f(); }); return b; })); if (!sec && !document.body.classList.contains('dokun')) $('kDugme').firstChild.focus({ preventScroll: true });
}
