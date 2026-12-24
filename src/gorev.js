// ---- Hedefler: ilk uçuştan Dünya'yı geri almaya kadar oyuncuya yol gösterir ----
// ad, ipucu (bilgisayar), ipucu (telefon, boşsa aynısı), ödül, ölçüm: [şimdi, gereken]
const say = k => D.say[k] || 0, sahipSay = () => Object.values(D.sahip).filter(v => v == 'ben').length;
const HEDEF = [
  ['Gemini uçur', 'W ile ilerle, fareyle yön ver.', 'Ekranın sol yarısında parmağını sürükle.', 50, () => [say('yol'), 120]],
  ['Üç hurda topla', 'Dünya çevresindeki yüzen parçaların yanından geç.', '', 100, () => [say('sandik'), 3]],
  ['Yörünge 7\'ye yanaş', 'Sarı oku izle, yaklaşınca E tuşuna bas.', 'Sarı oku izle, yaklaşınca Yanaş düğmesine dokun.', 100, () => [say('yanas'), 1]],
  ['Pazarda mal sat', 'Ucuz alıp pahalı yerde sat.', '', 100, () => [say('sat'), 1]],
  ['Bir iş al', 'İşler sekmesinden bir görev seç.', '', 100, () => [say('is'), 1]],
  ['Aldığın işi bitir', 'Q ile hızlı seyre geç, sarı oku izle.', 'Hızlı seyir düğmesine dokun, sarı oku izle.', 300, () => [say('teslim'), 1]],
  ['Bir haydut ya da korsan düşür', 'Fareyle nişan al, sol tıkla ateş et.', 'Burnunu düşmana çevir, Ateş düğmesini basılı tut.', 300, () => [D.avlanan, 1]],
  ['Yeni bir gemi al', 'Serçe 3.500 krediye tersanede.', '', 500, () => [D.filo.filter(f => f.g > 0).length, 1]],
  ['Dört farklı istasyona uğra', 'Haritadan rota seç, fiyatları öğren.', '', 800, () => [Object.keys(D.ugra).length, 4]],
  ['Ekibine birini al', 'Ekip sekmesinden bir aday seç.', '', 800, () => [D.ekip.length, 1]],
  ['On düşman düşür', 'Korsan bölgelerinde çok, Dünya çevresinde az.', '', 1500, () => [D.avlanan, 10]],
  ['Bir dükkân satın al', 'Mülk sekmesinden al, uçarken düzenli gelir getirsin.', '', 2000, () => [Object.keys(D.dukkan).length, 1]],
  ['Bir fraksiyona katıl ya da kendininkini kur', 'General görevleri şansını artırır. İkisi de Diplomasi ekranında.', '', 3000, () => [D.frak || D.bizim || sahipSay() ? 1 : 0, 1]],
  ['Bir korsan elebaşını düşür', 'Korsan bölgelerinin ortasında dolaşırlar. Sağlam bir gemiyle git.', '', 12000, () => [Object.keys(D.patron).length, 1]],
  ['Bir istasyonu ele geçir', 'G ile kuşat, savunmasını düşür.', 'Yaklaş, Kuşat düğmesine dokun.', 20000, () => [sahipSay(), 1]],
  ['Aurea\'ya gir', 'Aurea geçiş izni alınca Altın Rıhtım kapısını açar.', '', 25000, () => [D.vip || D.sahip.aurea == 'ben' ? 1 : 0, 1]],
  ['Fırtına ya da daha büyük bir gemi al', 'Uzun savaşlarda büyük gemi ayakta kalır.', '', 60000, () => [D.filo.filter(f => gemiDuzey(f.g) > 7).length, 1]],
  ['Dünya\'nın havasını temizle', 'Kaeli ile Nezra\'dan haber bekle, bu arada gemini güçlendir.', '', 250000, () => [D.temiz ? 1 : 0, 1]],
];
const HEDEF_ESKI = ['Dünya\'yı geri al', 'Yörünge 7\'yi kuşat ve ordunun elinden al.', '', 250000, () => [D.sahip.dunya == 'ben' ? 1 : 0, 1]]; // eski hikâyeyi bitirmiş kayıtların son hedefi
const hedefNo = n => n == HEDEF.length - 1 && D.oyku.eski ? HEDEF_ESKI : HEDEF[n];
function hedefKur(d) { // eski kayıtlarda yapılmış işleri ödülsüz geçer
  if (d.hedef != null) return; d.hedef = 0; if (d.zaman < 30) return; const e = D; D = d; d.hedef = 7; while (d.hedef < HEDEF.length && bittiMi(hedefNo(d.hedef))) d.hedef++; D = e;
}
const bittiMi = h => { const [a, b] = h[4](); return a >= b; };
let hedefT = 0, sonKonum = null;
function hedefGun(dt) {
  if (sonKonum && ben) { const u = uzak(ben, sonKonum); if (u < 40) D.say.yol = say('yol') + u; } sonKonum = { x: ben.x, y: ben.y };
  if ((hedefT -= dt) > 0) return; hedefT = .5; const h = hedefNo(D.hedef), bitti = h && bittiMi(h);
  if (bitti) { D.hedef++; D.kredi += h[3]; Ses.cal('al'); Ses.cal('kilit'); }
  if (!D.temiz && oykuBitti() && (!D.oyku.eski || dunyaBende())) return sonAc(); // eski hikâyenin sonu Dünya'nın alınmasını da bekler
  if (!bitti) return; bildir(`${h[0]} tamamlandı. ${para(h[3])} kredi kazandın.`, 'iyi');
  if (D.hedef == HEDEF.length && !D.temiz) telsiz('nazli', 'Yörünge 7 artık senin. Ama aşağıda hâlâ nefes alınmıyor. Kaeli\'nin filtresi çalışmadan bu iş bitmez.'); kaydet();
}
function hedefYaz() { const o = oykuAdim(); if (o?.h) { $('hedef').hidden = false; const f = q => typeof q == 'function' ? q() : q, g = o.elci && !elcide(); yazi('hedefA', g ? 'Elçi gemisini geri al' : f(o.h)); yazi('hedefI', g ? 'Vaelis\'teki Sessiz Koza limanına yanaş.' : f(o.i)); return; } const h = hedefNo(D.hedef) || sonHedef(o), e = $('hedef'); e.hidden = !h; if (!h) return; const [a, b] = h[4]().map(Math.floor); yazi('hedefA', h[0] + (b > 1 && D.hedef ? `, ${Math.min(a, b)} / ${b}` : '')); yazi('hedefI', dok.var && h[2] || h[1]); }
// Hedefler bitti ama Dünya temizlenmedi: ya hikâye büyük gemi bekliyor ya da Dünya savaşta geri kaybedildi
function sonHedef(o) { if (D.temiz) return; if (!oykuBitti()) return o.t == 'bekle' && !o.kos() ? ['Daha büyük bir gemiye geç', 'Peşindekiler güçleniyor, sağlam bir gemi lazım.', '', 0, () => [0, 1]] : undefined; if (!dunyaBende()) return HEDEF_ESKI; }
const yazi = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
function sonAc() { D.temiz = 1; dunyaTemizle(); const s = D.zaman / 60 | 0; $('sonM').textContent = `Hurdadan bir gemiyle başladın${D.oyku.eski ? ', şimdi yörünge senin' : ''}. ${sonYazi()} ${s > 59 ? `${s / 60 | 0} saat ${s % 60}` : s} dakika uçtun, ${para(D.avlanan)} düşman düşürdün, ${D.filo.length} gemin var.`; ac('son'); kaydet(); }
function dunyaTemizle() { Sahne.dunyaRengi(!!D.temiz); }

// ---- Ayarlar ----
const AYARK = 'pasli-yorunge-ayar', ayar = Object.assign({ ses: 70, muzik: 60, grafik: 'oto', kamera: 1, zoom: 1 }, (() => { try { return JSON.parse(localStorage.getItem(AYARK)); } catch { return null; } })());
function ayarUygula(kaydetme) {
  tekerlek = sinirla(+ayar.zoom || 1, .6, 2);  Ses.duzey(ayar.ses / 100, ayar.muzik / 100); Sahne.kalite(ayar.grafik); for (const k of ['ses', 'muzik']) { $(k + 'A').value = ayar[k]; $(k + 'A').style.setProperty('--v', ayar[k] + '%'); }
  for (const b of document.querySelectorAll('[data-ayar]')) { const [k, v] = b.dataset.ayar.split('.'); b.setAttribute('aria-pressed', String(ayar[k]) == v.replace(',', '.')); }
  if (!kaydetme) try { localStorage.setItem(AYARK, JSON.stringify(ayar)); } catch {}
}
function kayitIndir() { kaydet(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([localStorage.getItem(KAYIT)], { type: 'application/json' })); a.download = 'pasli-yorunge-kayit.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
async function kayitYukle(f) { const n = $('kayitN'); try { const d = JSON.parse(await f.text()); if (d.v !== 1 || !GEMILER[d.gemi] || typeof d.kredi != 'number') throw 0; const e = gocet(Object.assign(yeniDurum(), d)); oyunaBasla(e); bildir('Kayıt yüklendi.', 'iyi'); n.textContent = ''; } catch { n.textContent = 'Bu dosya bir Paslı Yörünge kaydı değil.'; } }
