// ---- Hikâye: telsiz konuşmaları, görevler ve sonu değiştiren seçimler ----
const KISI = { nazli: { ad: 'Nezra Kolt' }, selin: { ad: 'Kaeli Orrin' }, arikan: { ad: 'Yüzbaşı Dravik' }, riza: { ad: 'Paslı Morrok' }, vale: { ad: 'Lord Vaelith' }, dask: { ad: 'Dask' }, sael: { ad: 'Sael' }, oune: { ad: 'Bilge Oune' }, ozrik: { ad: 'Baron Ozrik' } };
// Portreler Blender'da çizilir (blender/portre2.py ve portre3.py). İkinci resim yalnızca kapalı gözler
function yuz(k) { const p = PORTRE[k], [x, y, w, h] = p.yer; return `<div class="yz"><img src="${p.a}" alt=""><img class="goz" src="${p.b}" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></div>`; }
const sc = k => D.oyku.s[k], duzey = () => gemiDuzey(), gemiSv = () => Math.max(0, ...D.filo.filter(f => !f.oy).map(f => gemiDuzey(f.g))), girilir = id => !yasakli(istById(id)) && !rakip(D.sahip[id]), selinYer = () => istById(['venus', 'ay', 'mars', 'jupiter', 'dunya', 'kara'].find(girilir) || 'uzayli');
const nokta_ = (x, y, ad) => () => OY.y ||= { x, y, ad }, odul_ = n => { D.kredi += n; bildir(`${para(n)} kredi aldın.`, 'iyi'); };
const REHIN = nokta_(330, 1620, 'Kaeli'), DEPO = nokta_(700, -1420, 'Dask\'in deposu'), KURYE = nokta_(-760, -1480, 'Kaçak kurye'), HURDALIK = nokta_(-150, -120, 'Nezra\'nın hurdalığı'), TARLA = nokta_(1400, -4500, 'Konteyner tarlası'), INI = nokta_(5650, 3480, 'Morrok\'un ini'), TESLIM = nokta_(7900, -2900, 'Kaeli ve gemin'), CEPHE = nokta_(5850, -3560, 'Vaelith\'in filosu');

// ---- Hikâyenin gemileri: satılmaz, tersanede görünmez ----
const OYKU_GEMI = {
  elci: { ad: 'Elçi gemisi', m: 'uzayli', fiyat: 0, govde: 500, kalkan: 900, hiz: 118, donus: 3, yuk: 40, silah: 'kizil', taret: 0, guc: 1.6, ekip: 0, koltuk: 6, perk: 'hayalet', not: 'Pasifistlerden ödünç. Aurea onu aramaz.' },
  korvet: { ad: 'Sael', m: 'korvet_vaelis', fiyat: 0, govde: 1700, kalkan: 1900, hiz: 92, donus: 2.7, yuk: 100, silah: 'yesil', taret: 3, guc: 4.6, ekip: 4, koltuk: 14, perk: 'duvar', not: 'Pasifistlerin sessizce verdiği korvet.' },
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
const avciAd = () => gectik('itiraf') ? 'Vaelith\'in avcısı' : 'Kimliksiz avcı';
// hasim: tarafı ne olursa olsun oyuncunun düşmanı
const avcilar = (n, y, r) => cember(n, y, r, (x, z, i) => { const t = TIPLER.parali[Math.min(2, (duzey() / 3 | 0) + (i ? 0 : 1))], k = Math.min(1.3, .25 + .1 * duzey()); return gemiEkle('parali', { ...t, govde: t.govde * k, kalkan: t.kalkan * k, ad: avciAd(), odul: 1500 + 700 * duzey() }, x, z, 0, { oyku: 1, hk: Math.min(1, .4 + .08 * duzey()), kin: ben, hasim: 1, unvan: avciAd(), tarz: ['arka', 'uzak', 'dal'][i % 3] }); });
// Grubun vuruş gücü, oyuncunun gövdesi ve kalkanı hiç kaçmadan sn saniye dayanacak kadar olur. Zayıf gemiyle gelen de kazanabilsin diye
const dayanir = (L, sn) => { const v = L.reduce((t, g) => t + .52 * (g.silah.hasar * g.silah.hiz * (g.silah.sayi || 1) + (g.taret || 0) * SILAH.taret.hasar * 2.4), 0), k = sinirla((ben.govdeM + ben.kalkanM) / (v * sn), .15, 1); for (const g of L) g.hk = Math.min(g.hk, k); return L; };
const yenildikce = L => { const n = Math.min(3, D.oyku.yen || 0); if (n) for (const g of L) { g.hk *= .8 ** n; g.govde = g.govdeM *= .88 ** n; g.kalkan = g.kalkanM *= .88 ** n; } return L; }; // her yenilgiden sonra aynı dövüş biraz kolaylaşır
const gucum = sn => dpsHesap(akt()) * sn; // oyuncunun bu kadar saniyede vereceği hasar
const morrokKur = y => { const t = { ad: 'Paslı Morrok', m: 'reis', govde: Math.max(600 + 200 * duzey(), gucum(11)), kalkan: Math.max(200 + 90 * duzey(), gucum(3)), hiz: 62, donus: 1.8, silah: duzey() > 3 ? 'plazma' : 'top', taret: 1, odul: 0 }; return dayanir([gemiEkle('korsan', t, y.x + 30, y.y + 20, 2, { oyku: 1, olmez: 1, kin: ben, unvan: 'Paslı Morrok' }), ...haydutlar(duzey() > 2 ? 2 : 1, y, 'korsan').map(g => Object.assign(g, { kin: ben }))], duzey() > 4 ? 12 : 7); };
const amiralKur = y => { const g = gemiEkle('parali', { ad: 'Altın Hüküm', m: 'hukumdar', boya: '#c9a24a', govde: Math.max(9000, gucum(22)), kalkan: Math.max(4000, gucum(7)), hiz: 50, donus: 1, silah: 'agir', taret: 5, odul: 0 }, y.x + 40, y.y - 30, 2.5, { oyku: 1, olmez: 1, unvan: 'Lord Vaelith', kin: ben, hasim: 1, hk: 1.1, seviye: 3 }); g.boy = 1.2; g.R *= 1.2; g.r *= 1.2; return [g, ...avcilar(4, y, 110)]; };

// ---- Bölümler ----
// t: adımın türü. h ve i: hedef kutusundaki yazılar. ad: gectik() ile sorulan dönüm noktası. kos: doğru değilse adım atlanır. elci: elçi gemisiyle yapılır
const OYKU = [
  // 1. Kaeli'yi kurtar
  { t: 'bekle', kos: () => D.hedef > 5 },
  { t: 'konus', L: () => [D.oyku.once > 7 ? ['nazli', 'Kötü haber. Kaeli\'yi kaçırmışlar, ama bu kez nerede olduğunu biliyorum.'] : ['nazli', 'Yörünge 7 hurdalığından Nezra ben. Yaptığın o teneke gerçekten uçuyor demek. Kaeli\'yi buldum.'], ['nazli', 'Filtrenin parçaları için korsanlardan borç almış. Ödeyemeyince de rehin düşmüş. Kızıl Kuşak\'ın kıyısında tutuyorlar.'], ['nazli', 'Başlarında Paslı Morrok adında biri var. Yerini haritana işaretledim.']] },
  { t: 'git', yer: REHIN, r: 150, h: 'Kaeli\'yi bul', i: 'Sarı oku izle.' },
  { t: 'konus', L: () => [['riza', D.oyku.once > 11 ? 'Yine mi sen? Ben Paslı Morrok. Kankan bende, borcu da ortada.' : 'Bu tenekeyle mi geldin? Ben Paslı Morrok. Kankanın bana borcu var.'], ['riza', 'Bin beş yüz kredi. Öde, al götür. Ödemezsen adamlarımla konuş.']],
    sec: () => [['Kaeli\'yi bırak, yoksa ateş ederim', 'borc', 'vur', [['riza', 'Cesursun. Çocuklar, şu tenekeyi parçalayın.']]], ...D.kredi >= 1500 ? [['Borcu öde', 'borc', 'ode', [['riza', 'Borcunu ödeyen adama lafım olmaz. Al arkadaşını, git.']], () => { D.kredi -= 1500; bildir('Morrok\'a 1.500 kredi ödedin.'); }]] : []] },
  { t: 'vur', kos: () => sc('borc') == 'vur', yer: REHIN, kur: y => haydutlar(duzey() ? 3 : 2, y, 'korsan'), h: 'Morrok\'un adamlarını düşür', i: 'Kaeli\'nin başında bekliyorlar.' },
  { t: 'git', yer: REHIN, r: 26, h: 'Kaeli\'yi al', i: 'Tutulduğu geminin üstünden geç.' },
  { t: 'konus', L: [['selin', 'Kanka! Geleceğini biliyordum. Borcu sana söylemeye utandım, kusura bakma.'], ['sael', 'Ben Sael. Aynı hücredeydik. Korsanlar gemimi soyarken beni de aldı. Karşı koymadım, halkım kimseye ateş etmez.'], ['selin', 'Üç hafta boyunca bana yıldızların adını öğretti. Ben de ona bizim fotoğrafı anlattım.'], ['sael', 'Mavi gökyüzünü hiç görmemiş olmanıza üzüldüm. Bizim gezegenimiz Vaelis\'te gökyüzü hep mavidir. Şimdi eve dönüyorum. İyiliğini unutmam.']], son: () => odul_(2500) },
  // 2. Dask'in işleri
  { t: 'yanas', yer: selinYer, h: 'Kaeli ile buluş', i: () => `${selinYer().ad} limanına yanaş.` },
  { t: 'konus', L: [['selin', 'Filtre çalıştı kanka. Tek bir odada, on dakika, ama çalıştı. Bütün gökyüzü için parça lazım ve çoğu yasak.'], ['selin', 'Bu işleri bilen biri var, adı Dask. Tekin biri değil ama herkesi tanır.'], ['dask', 'Kaeli seni çok övdü. Parçaları bulurum. Sen de bana birkaç iş yaparsın, bildiklerimi öğretirim.'], ['dask', 'İlk iş kolay. Depomda bir sandık var. Onu al, Zifir\'e götür. Askerlere yaklaşma, gemini tararlar.']] },
  { t: 'git', yer: DEPO, r: 40, h: 'Sandığı al', i: 'Dask\'in deposunun üstünden geç.' },
  { t: 'tasi', yer: () => istById('kacak'), h: 'Sandığı Zifir\'e götür', i: 'Askerlerden uzak dur, Konteyner Limanı\'na yanaş.' },
  { t: 'konus', L: () => [['dask', 'Kimse seni durdurmadı. Güzel.'], ['dask', D.bolme ? 'İlk ders gizli bölmeydi ama gemine çoktan taktırmışsın. Onun yerine para vereyim.' : 'İlk ders. Malı gövdenin içine saklarsan tarayıcı zor görür. Gemine gizli bölme taktırdım.'], ['dask', 'Şimdi ikinci iş. Bana borcu olan bir kurye var, ödemeye niyeti yok. Onu durdur.']], son: () => { odul_(D.bolme ? 6000 : 2000); D.bolme = 1; } },
  { t: 'git', yer: KURYE, r: 160, h: 'Kuryeyi bul', i: 'Yanında korumaları var.' },
  { t: 'vur', yer: KURYE, kur: y => haydutlar(duzey() ? 3 : 2, y).map((g, i) => { g.unvan = i ? 'Kurye koruması' : 'Kaçak kurye'; return g; }), h: 'Kuryeyi durdur', i: 'Korumalarını da düşür.' },
  { t: 'konus', L: [['dask', 'Temiz iş. İkinci ders. Peşine asker takılırsa kimlik sinyalini değiştir. Cihazı gemine yolladım, aranırken izini iki kat hızlı kaybedersin.'], ['dask', 'Son iş. Yörünge 7\'den çıkan bir ilaç sandığı var. Zifir\'de alıcısı bekliyor.'], ['nazli', 'O ilaçlar bizim hastaneden çalındı. Aşağıda onları bekleyen iki yüz kişi var. Karar senin.']],
    sec: [['İlaçları Nezra\'ya geri ver', 'ilac', 'nezra', [['nazli', 'Hurdalıkta bekliyorum. Çabuk ol.']]], ['Sandığı Zifir\'e götür', 'ilac', 'dask', [['dask', 'Aklın para kazanmaya çalışıyor. Sevdim.']]]], son: () => { D.oyku.iz = 1; } },
  { t: 'git', kos: () => sc('ilac') == 'nezra', yer: HURDALIK, r: 45, h: 'İlaçları hurdalığa götür', i: 'Nezra Dünya\'nın yanında bekliyor.' },
  { t: 'yanas', kos: () => sc('ilac') == 'dask', yer: () => istById('kacak'), h: 'İlaç sandığını Zifir\'e götür', i: 'Konteyner Limanı\'na yanaş.' },
  { t: 'konus', L: () => [...sc('ilac') == 'nezra' ? [['nazli', 'Hepsi yerine ulaştı. Bunu hurdalıktaki herkes biliyor, unutmazlar.'], ['dask', 'Malımı yanlış adrese bırakmışsın. Kara borsada sana indirim yaptıracaktım, vazgeçtim.']] : [['dask', 'Sözünü tutan az kişi kaldı. Al payını.'], ['dask', 'Son ders. Bu işler tanıdıkla yürür. Kara borsadakilere adını verdim, sana indirim yapacaklar.']], ['selin', D.oyku.sg ? 'Kanka, sığınağının dışını kayayla kaplıyorum. Altı birim hurda metal getirirsen bugün biter.' : 'Kanka, içi boş bir asteroit buldum. Sana sığınak yapıyorum. Altı birim hurda metal getirirsen bugün biter.'], ['dask', 'Sığınak mı? Neredeymiş?'], ['selin', 'Sana söyler miyim hiç.']], son: () => { if (sc('ilac') == 'dask') { D.oyku.ind = 1; odul_(6000); } else odul_(1500); } },
  // 3. Sığınak
  { t: 'getir', mal: 'hurda', n: 6, yer: () => SIGINAK, h: () => D.oyku.sg ? 'Sığınağa hurda götür' : 'Kaeli\'ye hurda götür', i: () => mallarim('hurda') < 6 ? `Ambarında ${mallarim('hurda')} / 6 hurda metal var. Dünya\'nın çevresinden topla ya da pazardan al.` : 'Asteroitin yanına git.', son: siginakAc },
  { t: 'konus', L: [['selin', 'Oldu bile. Dışarıdan bakınca sıradan bir kaya.'], ['selin', 'İçerideyken seni kimse göremez, peşindekiler izini kaybeder. Yükünü ve paranı da burada saklayabilirsin.']] },
  { t: 'bekle', kos: () => gemiSv() >= 1 && duzey() >= 1 },
  { t: 'konus', gec: 25, L: [['sael', 'Ben Sael. Eve vardım. Penceremden bakınca aklıma sizin fotoğrafınız geliyor.'], ['sael', 'Filtre bitince beni de çağırın. O gökyüzüne üçümüz birlikte bakalım.']] },
  // 4. İhanet ve Zifir
  { t: 'bekle', kos: () => gemiSv() >= 2 && duzey() >= 1 },
  { t: 'konus', ad: 'kacir', L: [['nazli', 'Kaeli\'ye ulaşamıyorum. Dask\'le buluşmaya gitmişti, dönmedi.'], ['ozrik', 'Ben Baron Ozrik. Dask bana filtreyi anlattı. Dünya\'nın havasını temizleyen bir makine çok para eder.'], ['ozrik', 'Kaeli artık benim misafirim. Peşine düşersen bir daha hiçbir limana varamazsın.'], ['nazli', 'Dask bizi satmış. Mafya da adamlarını yola çıkardı, dikkat et.']] },
  { t: 'vur', acik: 1, kur: y => fedailer(2, y, 230), h: 'Mafyanın adamlarını düşür', i: 'Baron seni durdurmak istiyor.' },
  { t: 'konus', L: [['sael', 'Olanları duydum. Zifir\'e gittim. Orada kimse bir pasifistten şüphelenmez.'], ['sael', 'Kaeli yaşıyor. Onu gezegenin arkasındaki konteyner tarlasında tutuyorlar. Zifir\'in içinden geçme, etrafından dolaş.']] },
  { t: 'git', yer: TARLA, r: 170, h: 'Konteyner tarlasına git', i: 'Zifir\'in çevresinden dolaş.' },
  { t: 'vur', yer: TARLA, kur: y => dayanir(fedailer(3, y), 7), h: 'Kaeli\'nin başındakileri düşür', i: 'Üç fedai var.' },
  { t: 'git', yer: TARLA, r: 30, h: 'Kaeli\'yi çıkar', i: 'Konteynerlerin üstünden geç.' },
  { t: 'eslik', bas: { x: 1400, y: -4500 }, bit: { x: 2650, y: -3900 }, h: 'Kaeli\'yi buradan uzaklaştır', i: 'Mekiğinin yanından ayrılma.' },
  { t: 'konus', L: [['selin', 'Kurtulduk. Ellerim hâlâ titriyor. Teşekkür ederim kanka.'], ['selin', 'Baron filtreyi kendisi için istemiyordu. Bir alıcısı var, adını söylerken sesini kısıyordu.'], ['nazli', 'Kaeli bundan sonra hurdalıkta kalacak. Sen de güçlen, bu iş bitmedi.']], son: () => odul_(12000) },
  // 5. Kimliksiz avcılar
  { t: 'bekle', kos: () => gemiSv() >= 3 && duzey() >= 2 },
  { t: 'konus', L: [['nazli', 'Peşinde birileri var. Mafya olamaz, gemileri fazla temiz.'], ['nazli', 'Çok yakınındalar. Hazır ol!']] },
  { t: 'vur', acik: 1, ad: 'avci', kur: y => dayanir(avcilar(3, y, 230), 7), h: 'Kimliksiz avcıları düşür', i: 'Üç gemi. Birini kuyruğuna alma.' },
  { t: 'konus', L: [['selin', 'Enkazlarına baktım. Ne plaka var ne işaret. Bu kadar iyi donanımı ancak çok zengin biri alır.'], ['nazli', 'Yine gelirler. Kim olduklarını Dask biliyordur. Saklandığı yeri arıyorum, sen gemini güçlendir.']] },
  // 6. Skarn
  { t: 'bekle', kos: () => gemiSv() >= 4 && duzey() >= 3 },
  { t: 'konus', L: () => [['nazli', 'Dask\'i buldum. Skarn\'ın arkasında, Paslı Morrok\'un ininde saklanıyor.'], sc('borc') == 'ode' ? ['nazli', 'Morrok\'un borcunu ödemiştin ama Dask ona daha çok para veriyor. Yine de dövüşeceksin.'] : ['nazli', 'Morrok adamlarını düşürdüğünü unutmamış. Önce mermini doldur, gemini onar.']] },
  { t: 'git', yer: INI, r: 170, h: 'Morrok\'un inine git', i: 'Önce mermini doldur, gemini onar.' },
  { t: 'vur', yer: INI, kur: morrokKur, h: 'Morrok\'u durdur', i: 'Gövdesi azalınca teslim olur.' },
  { t: 'konus', L: () => [['riza', 'Tamam, tamam! Kes ateşi. Dask içeride, al senin olsun.'], ['riza', sc('borc') == 'ode' ? 'Sen borcunu ödemiştin. Sana ateş etmek zaten içime sinmiyordu.' : 'Bırak gideyim. Morrok borcunu unutmaz.']],
    sec: [['Bırak gitsin', 'riza', 'dost', [['riza', 'Bir gün başın sıkışırsa arkandayım. Söz.']], () => teslimGit(0)], ['Gemisini yok et', 'riza', 'oldu', [['nazli', 'Kapsülü fırladı, yaşıyor. Ama bir daha gemi bulması zor.']], () => { teslimGit(1); odul_(8000); }]] },
  { t: 'git', yer: INI, r: 30, h: 'Dask\'i yakala', i: 'İnin üstünden geç.' },
  { t: 'konus', ad: 'itiraf', L: [['dask', 'Ateş etme! Her şeyi anlatırım.'], ['dask', 'Kaeli\'yi Baron\'a sattım, doğru. Ama bilgiyi isteyen o değildi. Aurea\'nın lideri Lord Vaelith\'ti.'], ['dask', 'Dünya temizlenirse kimse ondan hava almaz. Peşindeki avcılar da onun.'], ['arikan', 'Ben Yüzbaşı Dravik. Vaelith\'in orduya rüşvet verdiğini öğrenince beni korsanlara sattılar. Hücreyi açtığın için sağ ol.'], ['arikan', 'Pasifistlere gidin. Aurea\'ya sorgusuz girebilen bir tek onlar var. Size yardım ederler.']],
    sec: [['Dask\'i Dravik\'e teslim et', 'dask', 'ordu', [['arikan', 'İfadesini kaydedeceğim. Günü gelince çok işe yarayacak.']]], ['Dask\'i serbest bırak', 'dask', 'serbest', [['dask', 'Bunu hak etmedim. Sana bir iyilik borcum olsun.']]]], son: () => { mafyaKin = -99; telsiz('ozrik', 'Dask beni de kandırmış. Seninle işim bitti, Zifir\'e gelebilirsin.'); } },
  // 7. Vaelis ve elçi gemisi
  { t: 'yanas', yer: () => istById('uzayli'), h: 'Pasifistlerden yardım iste', i: 'Vaelis\'teki Sessiz Koza limanına yanaş.' },
  { t: 'konus', L: [['oune', 'Hoş geldin. Ben Oune. Sael seni o kadar anlattı ki yüzünü hemen tanıdım.'], ['selin', 'Kimseyle savaşmak istemiyoruz. Dünya yeniden yaşanır bir yer olsun, insanlar da barışsın istiyoruz.'], ['oune', 'Filtreniz bir odaya yetiyor. Bütün gökyüzü için hava çekirdeği gerek. Elimizdeki son çekirdeği Aurea yıllar önce aldı ve geri vermedi.'], ['oune', 'Size elçi gemimizi ödünç vereyim. Aurea onu aramaz. İçeri girin, bizim olanı alın.'], ['sael', 'Ben de seninle geliyorum. Kapıda beni görürlerse soru sormazlar.']], son: () => { oykuGemi('elci'); bildir('Elçi gemisine geçtin. Kendi gemin hangarda.', 'iyi'); } },
  { t: 'yanas', elci: 1, yer: () => istById('aurea'), h: 'Aurea\'ya gir', i: 'Altın Rıhtım\'a yanaş. Elçi gemisini aramazlar.' },
  { t: 'konus', L: [['vale', 'Vaelis\'in elçisi demek. Ben Lord Vaelith. Havamızı nasıl buldunuz?'], ['sael', 'Çok temiz. Keşke herkes böyle soluyabilse.'], ['vale', 'Herkes solursa kimse para ödemez. İyi günler, elçi.'], ['sael', 'Çekirdek ambarda. Kimse fark etmeden çıkalım.']] },
  { t: 'git', elci: 1, yer: TESLIM, r: 60, h: 'Çekirdeği Kaeli\'ye götür', i: 'Kaeli kendi geminle bekliyor.', her: alarmGun },
  { t: 'konus', zorla: 1, L: [['selin', 'Başardınız! Gemin burada kanka, hemen geç. Çekirdeği de bana ver.'], ['sael', 'Ben elçi gemisini eve götüreyim. Filtreyi çalıştıracağınız gün beni çağırmayı unutmayın.']], son: kendiGemine },
  { t: 'sahne', h: 'Sael\'i uğurla', i: 'Elçi gemisi Vaelis\'e dönüyor.' },
  // 8. Sürgün
  { t: 'konus', gec: 2.5, ad: 'surgun', L: [['selin', 'Sael? Sael, cevap ver.'], ['selin', 'O silah yasak. Savaşta bile kimse kullanmıyor. Senin o gemide olduğunu sandılar.'], ['nazli', 'Vaelith bütün kanallarda konuşuyor. Elçiyi senin öldürdüğünü söylüyor ve herkes ona inanıyor.'], ['nazli', 'Artık hiçbir liman seni almaz. Vaelis\'e git, onlar gerçeği bilir. Yolda sıkışırsan korsan limanları sana kapı açar.']], son: surgunBasla },
  { t: 'konus', gec: 20, yolda: 1, L: [['vale', 'Yorulmuş olmalısın. Seni alan tek bir liman kalmadı.'], ['vale', 'Filtrenin yerini söyle. Yüz elli bin kredi senin olsun, adını da temize çıkarayım.']],
    sec: [['Teklifi reddet', 'vale', 'red', [['vale', 'Yazık. O zaman avcılarım işini bitirir.'], ['selin', 'Hepsini duydum. Sağ ol kanka.']]], ['Parayı al, yerini söyle', 'vale', 'kabul', [['vale', 'Mantıklı insanlarla anlaşmak kolay oluyor. Adını temizlemeyi ise biraz düşüneceğim.'], ['selin', 'Filtreyi son anda kaçırdım. Yaptığını biliyorum. Bu iş bitene kadar beni arama.']], () => odul_(150000)]] },
  { t: 'yanas', yer: () => istById('uzayli'), h: 'Vaelis\'e ulaş', i: 'Askerlerden kaç. Yolda sığınağa ya da korsan limanlarına uğrayabilirsin.' },
  { t: 'konus', L: [['oune', 'Sael\'in gemisinden son bir kayıt geldi. Seninle dinlemek istedim.'], ['sael', 'Bunu dinliyorsanız yetişemedim demektir. O gün gelince gökyüzüne benim yerime de bakın.'], ['oune', 'Halkım kimseye ateş etmez. Sana silah da veremem.'], ['oune', 'Ama rıhtımda kapısı açık bir korvet duruyor. Adını Sael koyduk. Ben şimdi arkamı dönüyorum.']], son: () => { oykuGemi('korvet'); bildir('Sael adlı korvete geçtin. Artık senin.', 'iyi'); } },
  // 9. Son savaş ve barış
  { t: 'git', yer: CEPHE, r: 230, h: 'Vaelith\'in filosunu bul', i: 'Aurea\'nın önünde bekliyor. Önce mermini doldur, gemini onar.' },
  { t: 'vur', yer: CEPHE, kur: amiralKur, h: 'Lord Vaelith\'i yen', i: 'Altın Hüküm\'ün gövdesi azalınca teslim olur.', her: yardimGun },
  { t: 'konus', ad: 'yenildi', L: () => [['vale', 'Ateşi kes! Teslim oluyorum. Ne istersen vereyim.'], ['arikan', sc('dask') == 'ordu' ? 'Dask\'in ifadesini bütün limanlara dinlettim. Sael\'i kimin öldürdüğünü artık herkes biliyor.' : 'Rüşvet kayıtlarını bütün limanlara yolladım. Sael\'i kimin öldürdüğünü artık herkes biliyor.']],
    sec: [['Yargılansın', 'son', 'yargi', [['arikan', 'Onu ben götürürüm. Bütün dünyanın önünde hesap verecek.']], () => teslimGit(0)], ['Gemisini yok et', 'son', 'vur', [['arikan', 'Kurtulan olmadı. Aurea\'nın yönetimi bundan sonra bir konseyde.']], () => teslimGit(1)]], son: barisKur },
  { t: 'git', yer: () => istById('dunya'), r: 75, h: 'Yörünge 7\'ye dön', i: 'Kaeli ile Nezra filtreyi kurdu, seni bekliyorlar.' },
  { t: 'konus', L: () => [['oune', 'Ordu, Mars ve Halka bugün aynı masaya oturdu. Barış anlaşmasına Sael\'in adını verdiler.'], ['nazli', 'Çocukken çıktığınız çatıyı hatırlıyor musun? Filtreyi oraya kurduk.'], sc('vale') == 'kabul' ? ['selin', 'Sana hâlâ kızgınım. Ama o fotoğrafa ilk seninle bakmıştım. Bunu da seninle göreceğim.'] : ['selin', 'Fotoğraf yanımda kanka. Yanında da Sael için boş bir yer var.'], ['selin', 'Çalıştırıyorum. Yukarı bak.']] },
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
function siginakAc() { const vardi = D.oyku.sg; D.oyku.sg = 1; Sahne.halka(SIGINAK.x, SIGINAK.y, 60, [.4, 1.3, .8], 1.2); Ses.cal('yanas'); bildir(vardi ? 'Sığınağın kayayla kaplandı.' : 'Sığınağın hazır. Haritada yeşil noktayla görünür.', 'iyi'); }
const ilanSil = () => { for (const k in uret) if (/^is[a-z]/.test(k)) delete uret[k]; }; // limanlardaki iş listeleri yenilensin
function surgunBasla() {
  for (const j of D.isler) if (!girilir(j.hedef)) j.bitti = 1; if (D.isler.some(j => j.bitti)) { D.isler = D.isler.filter(j => !j.bitti); bildir('Limanlar kapandı. Teslim edemeyeceğin işler iptal oldu.', 'uyari'); }
  const y = D.gg && gorevYol(D.gg); if (y?.id && !girilir(y.id)) gorevIptal('Limanlar kapandı. Generalin görevi iptal oldu.'); ilanSil(); takipT = 6; haber('Aurea', 'Pasifistlerin elçisi öldürüldü. Lord Vaelith seni suçluyor, bütün limanlar kapılarını sana kapattı.', 1);
}
function barisKur() {
  D.dip = {}; dipYaz(D); if (savas) { for (const g of gemiler) g.kusat = null; savas = null; } cezaBitti(); ilanSil(); for (const g of gemiler) { g.kin = g.hedef = null; g.hasim = 0; }
  for (const t of ['asker', 'birlik', 'konsor']) ilisArt(t, 25); ilisArt('uzayli', 40); for (const q of GENLER) if (D.gen[q.k].il < 0) D.gen[q.k].il = 0; D.dipT = 900; haber('Diplomasi', 'Vaelith yenildi. Dünya Ordusu, Mars Birliği ve Halka Konsorsiyumu barış imzaladı.', 1); bildir('Limanlar sana yeniden açıldı.', 'iyi'); gorevDenetle();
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
  for (const g of L) { g.takip = 1; g.a = Math.atan2(ben.y - g.y, ben.x - g.x); avciYap(g); } gemiler.push(...L); Ses.cal('alarm'); bildir(s ? 'Peşine yeni bir birlik takıldı.' : v ? gectik('itiraf') ? 'Vaelith\'in avcıları seni buldu.' : 'Kimliksiz avcılar seni buldu.' : 'Mafyanın adamları seni buldu.', 'kotu');
}
function alarmGun(dt) { // Aurea çekirdeğin çalındığını biraz geç anlar
  if (OY.al || uzak(ben, istById('aurea')) < 170) return; OY.al = 1; telsiz('vale', 'Çekirdek yerinde yok! Durdurun şu elçiyi!'); Ses.cal('siren'); const [x, y] = arkadan(300, 340); OY.L2 = avcilar(2, { x, y }, 20).map(avciYap); gemiler.push(...OY.L2);
}
function sahneGun(dt) { // Sael'in son uçuşu. Dik ekranda yukarı doğru uçar, yoksa kenardan çıkar
  const dik = innerWidth < innerHeight, v = { x: ben.x - (dik ? 8 : 20), y: ben.y + (dik ? 14 : 18) }; if (!OY.g) { if (hizliYol) hizliDur(); geriCek(); OY.t = 0; const t = OYKU_GEMI.elci, a = dik ? 1.8 : 2.75; OY.g = gemiEkle('uzayli', { ad: t.ad, m: t.m, govde: 900, kalkan: 900, hiz: dik ? 8 : 11, donus: 1.4, odul: 0 }, v.x, v.y, a, { oyku: 1, oyYol: { x: v.x + Math.cos(a) * 4000, y: v.y + Math.sin(a) * 4000 }, unvan: 'Sael' }); gemiler.push(OY.g); kilitAyar(OY.g); return; } // kilit, kamerayı ona doğru kaydırır
  const g = OY.g; if (g.yok && !OY.son) { OY = {}; return; } OY.t += dt; const t = OY.t; if (t > 1.2 && !OY.a) { OY.a = 1; telsiz('sael', 'Hoşça kalın dostlarım. Eve varınca yazarım.'); }
  if (t > 4.4 && !OY.b) { OY.b = 1; const a = rast(-.7, .1), d = 210; OY.f = { x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d }; Ses.cal('alarm'); telsiz('selin', 'O da ne? Sael, arkanda bir şey var!'); }
  const f = OY.f; if (f && !g.yok) { const u = uzak(f, g), k = Math.min(u, 105 * dt); f.x += (g.x - f.x) / u * k; f.y += (g.y - f.y) / u * k; Sahne.ates.at(f.x, f.y, 0, 0, 0, 0, .5, 6, 2, 1.6, .5, 3.2, 1); Sahne.duman.at(f.x, f.y, 0, 0, 0, 0, 1.4, 2, 7, .16, .1, .24, .4);
    if (u < 9) { Sahne.patla(g.x, g.y, 18, [2, .8, 3.6]); Sahne.halka(g.x, g.y, 150, [1, .4, 1.8], 1.6); Sahne.halka(g.x, g.y, 80, [1.4, .9, 2], .9); Sahne.sars(1.4); Ses.cal('nuk', .9); parlama = .8; agirCekim = 1.2; gemiSil(g); OY.son = t; } }
  if (OY.son && t > OY.son + 2.2) oykuIleri();
}
// Seçimlerin karşılığı son savaşta gelir
function yardimGun(dt) {
  const r = OY.L.find(g => g.olmez && !g.yok); if (!r) return; OY.t = (OY.t || 0) + dt;
  OY.Y ||= [[sc('vale') == 'red', 'selin', 'Kalkanının frekansını buldum. Şimdi savunmasız!', () => { r.kalkan = 0; r.kalkanM *= .3; }], [sc('riza') == 'dost', 'riza', 'Morrok borcunu ödüyor! Arka topları biz aldık.', () => { r.taret = 1; r.govde -= r.govdeM * .1; }], [sc('ilac') == 'nezra', 'nazli', 'Hurdalıktaki herkes yola çıktı. Uçan ne varsa getirdik!', () => { r.govde -= r.govdeM * .12; }], [sc('dask') == 'ordu', 'arikan', 'Dask\'in ifadesi yetti. Muhafızların yarısı Vaelith\'i bıraktı.', () => { let n = 2; for (const g of OY.L) if (g !== r && !g.yok && n-- > 0) { g.hasim = 0; g.kin = g.hedef = null; g.taraf = 'sivil'; g.silah = null; g.hal = 'gez'; g.dest = { x: g.x - 900, y: g.y + 700 }; } }], [sc('dask') == 'serbest', 'dask', 'İyilik borcumu ödüyorum. Nişan sistemine bir virüs yolladım.', () => { r.empT = sure + 9; }]].filter(q => q[0]);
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
    const burada = OY.liman && D.sonYan == y.id; if (!burada) return; if (s.elci && !elcide()) { oykuGemi('elci'); bildir('Elçi gemisine geçtin.', 'iyi'); OY = {}; return Arayuz.limanDon(); }
    if (s.t == 'yanas' || s.t == 'tasi' && OY.yuk && !D.isler.some(j => j.oy)) oykuIleri(); return;
  }
  if (s.her && (!s.elci || elcide())) s.her(dt);
  if (s.t == 'git') { if (uzak(ben, y) < s.r && !(s.elci && !elcide())) { if (hedefYol === y) hedefYol = null; Ses.cal('al'); oykuIleri(); } return; }
  if (s.t == 'getir') { if (uzak(ben, y) < 60 && mallarim(s.mal) >= s.n) { D.yuk[s.mal] -= s.n; if (!D.yuk[s.mal]) delete D.yuk[s.mal]; if (hedefYol === y) hedefYol = null; s.son(); oykuIleri(); } return; }
  if (s.t == 'tasi') { // sandık sıradan bir kaçak iş gibi taşınır, askerler tararsa el konur
    if (!OY.yuk) { OY.yuk = 1; if (!D.isler.some(j => j.oy)) { D.isler.push({ tur: 'kacak', ad: 'Mühürlü sandık', yer: 1, hedef: y.id, odul: 1500, oy: 1 }); bildir('Mühürlü sandık ambarında.', 'iyi'); } return; }
    if (!D.isler.some(j => j.oy)) { telsiz('dask', 'Malı kaptırdın. Depoda bir tane daha var, bu kez dikkatli ol.'); D.oyku.n--; OY = {}; kaydet(); }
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
  if (!OY.g) { const g = OY.g = gemiEkle('sivil', { ad: 'Kaeli\'nin mekiği', m: 'mekik', govde: 420 + 260 * duzey(), kalkan: 150 + 90 * duzey(), hiz: 40, donus: 1.6, odul: 0 }, s.bas.x, s.bas.y, .4, { oyku: 1, oyYol: son, unvan: 'Kaeli' }); gemiler.push(g); OY.d = 0; OY.top = uzak(g, son); return; }
  const g = OY.g; if (g.yok) { telsiz(g.govde > 0 ? 'selin' : 'nazli', g.govde > 0 ? 'Seni göremiyorum. Tarlaya dönüp saklanıyorum, gel beni al.' : 'Mekiği vurdular ama Kaeli kapsülle atladı. Tarlada saklanıyor, onu yeniden al.'); D.oyku.n--; OY = {}; kaydet(); return; }
  hedefYol = null; const u = uzak(g, ben); if (u > 420 && sure - (OY.uy || -99) > 9) { OY.uy = sure; telsiz('selin', 'Çok uzaklaştın, yanıma dön.'); }
  const p = 1 - uzak(g, son) / OY.top; if (p > [.14, .42, .7][OY.d]) { OY.d++; const L = fedailer(OY.d < 3 ? 2 : 3, { x: g.x + 190, y: g.y + (OY.d % 2 ? 150 : -150) }); L.forEach((q, i) => { if (i || OY.d == 1) q.kin = g; }); gemiler.push(...L); Ses.cal('alarm'); telsiz('selin', ['Geliyorlar!', 'Bir grup daha, sol yanımda!', 'Son düzlük. Dayan!'][OY.d - 1]); }
  if (uzak(g, son) < 70) { gemiSil(g); Ses.cal('al'); oykuIleri(); }
}
// Eski hikâyeyi bitirmiş kayıtlarda seçimlerin karşılığı Yörünge 7 kuşatmasında gelir
function kusatmaYardim() {
  if (durum != 'ucus' || kusatma?.id != 'dunya' || OY.yardim || D.temiz || !D.oyku.eski) return; OY.yardim = 1; const vur = (o, t, k, m) => setTimeout(() => { if (kusatma?.id != 'dunya') return; istCan.dunya = Math.max(2000, (istCan.dunya ?? IST_CAN.dunya) - IST_CAN.dunya * o); telsiz(k, m); Sahne.patla(kusatma.x + rast(-14, 14), kusatma.y + rast(-14, 14), 12); Ses.cal('patla', .7); }, t * 1000);
  if (!oykuBitti()) return; if (sc('vale') == 'red') vur(.3, 5, 'selin', 'Kalkanlar kapandı. Şimdi vur!'); if (sc('riza') == 'dost') vur(.22, 12, 'riza', 'Morrok borcunu ödüyor! Arka topları biz aldık.'); if (sc('kayit') == 'ordu') vur(.1, 19, 'arikan', 'O kayıt işimize çok yaradı. Üst kuleleri kapatıyorum, ödeştik.');
}
function sonYazi() {
  if (D.oyku.eski) return [sc('vale') == 'kabul' ? 'Vaelith\'in parasıyla aldığın gemi, Vaelith\'in düzenini bitirdi. Kaeli filtreyi getirdi ama yüzüne bakmadı.' : 'Kaeli filtreyi çalıştırdı. Nezra hurdalıktan çıkıp gökyüzüne baktı ve ilk kez mavi gördü.', sc('riza') == 'dost' ? 'Paslı Morrok şimdi yörüngede yolcu taşıyor.' : ''].filter(Boolean).join(' ');
  return [sc('vale') == 'kabul' ? 'Kaeli filtreyi çalıştırdı. Vaelith\'ten aldığın parayı unutmadı ama yanından da ayrılmadı.' : 'Kaeli filtreyi çalıştırdı. Nezra hurdalıktan çıkıp gökyüzüne baktı ve ilk kez mavi gördü.', sc('son') == 'yargi' ? 'Vaelith yargılanıyor.' : 'Aurea\'yı artık bir konsey yönetiyor.', sc('ilac') == 'nezra' ? 'Hastanedeki yataklar bir bir boşalıyor.' : '', sc('riza') == 'dost' ? 'Paslı Morrok yörüngede yolcu taşıyor.' : '', 'Çatıda üç sandalye var. Biri Sael\'in.'].filter(Boolean).join(' ');
}
function telsiz(k, m) { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = KISI[k].ad; const r = document.createElement('img'), d = document.createElement('span'); r.src = PORTRE[k].a; r.alt = ''; p.className = 'telsiz'; d.append(b, m); p.append(r, d); $('bildir').append(p); Ses.cal('kilit'); setTimeout(() => p.classList.add('git'), 5600); setTimeout(() => p.remove(), 6200); }
function konus(s) { const ac_ = f => typeof f == 'function' ? f() : f; konusma = { s, L: [...ac_(s.L)], i: 0, geri: durum, sec: ac_(s.sec) }; durum == 'liman' ? (durum = 'konusma', Arayuz.goster('konusma')) : ac('konusma'); konusCiz(); }
function konusCiz() {
  const k = konusma, [kim, m] = k.L[k.i], son = k.i == k.L.length - 1, sec = son && k.sec; if ($('kYuz').dataset.k !== kim) { $('kYuz').dataset.k = kim; $('kYuz').innerHTML = yuz(kim); } $('kAd').textContent = KISI[kim].ad; $('kMetin').textContent = m; Ses.cal('tik');
  $('kDugme').replaceChildren(...(sec ? sec.map((q, i) => [q[0], () => { D.oyku.s[q[1]] = q[2]; q[4]?.(); k.sec = null; k.L = q[3]; k.i = 0; konusCiz(); }, i]) : [[son ? 'Telsizi kapat' : 'Sonraki', () => { if (!son) { k.i++; return konusCiz(); } if (k.geri == 'liman') durum = 'liman'; k.s.son?.(); konusma = null; oykuIleri(); if (k.geri != 'liman') return ucusaDon(); Arayuz.limanDon(); OY.liman = 1; setTimeout(() => { if (durum == 'liman') oykuGun(0); }, 700); }, 0]]).map(([t, f, i]) => { const b = document.createElement('button'); b.textContent = t; if (i) b.className = 'ikinci'; b.addEventListener('click', () => { Ses.basla(); f(); }); return b; })); if (!sec && !document.body.classList.contains('dokun')) $('kDugme').firstChild.focus({ preventScroll: true });
}
