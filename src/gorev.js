// ---- Hedefler: ilk uçuştan Dünya'yı geri almaya kadar oyuncuya yol gösterir ----
// ad, ipucu (bilgisayar), ipucu (telefon, boşsa aynısı), ödül, ölçüm: [şimdi, gereken]
const say = k => D.say[k] || 0, sahipSay = () => Object.values(D.sahip).filter(v => v == 'ben').length;
const HEDEF = [
  [metin('gorev.gemini_ucur'), metin('gorev.w_ile_ilerle_fareyle'), metin('gorev.ekranin_sol_yarisinda_parmagini'), 50, () => [say('yol'), 120]],
  [metin('gorev.uc_hurda_topla'), metin('gorev.dunya_cevresindeki_yuzen_parcalarin'), '', 100, () => [say('sandik'), 3]],
  [metin('gorev.yorunge_7ye_yanas'), metin('gorev.sari_oku_izle_yaklasinca'), metin('gorev.sari_oku_izle_yaklasinca_yanas'), 100, () => [say('yanas'), 1]],
  [metin('gorev.pazarda_mal_sat'), metin('gorev.ucuz_alip_pahali_yerde'), '', 100, () => [say('sat'), 1]],
  [metin('gorev.bir_is_al'), metin('gorev.isler_sekmesinden_bir_gorev'), '', 100, () => [say('is'), 1]],
  [metin('gorev.aldigin_isi_bitir'), metin('gorev.q_ile_hizli_seyre'), metin('gorev.hizli_seyir_dugmesine_dokun'), 300, () => [say('teslim'), 1]],
  [metin('gorev.bir_haydut_ya_da'), metin('gorev.fareyle_nisan_al_sol'), metin('gorev.burnunu_dusmana_cevir_ates'), 300, () => [D.avlanan, 1]],
  [metin('gorev.yeni_bir_gemi_al'), metin('gorev.serce_3_500_krediye'), '', 500, () => [D.filo.filter(f => f.g > 0).length, 1]],
  [metin('gorev.dort_farkli_istasyona_ugra'), metin('gorev.haritadan_rota_sec_fiyatlari'), '', 800, () => [Object.keys(D.ugra).length, 4]],
  [metin('gorev.ekibine_birini_al'), metin('gorev.ekip_sekmesinden_bir_aday'), '', 800, () => [D.ekip.length, 1]],
  [metin('gorev.on_dusman_dusur'), metin('gorev.korsan_bolgelerinde_cok_dunya'), '', 1500, () => [D.avlanan, 10]],
  [metin('gorev.bir_dukkan_satin_al'), metin('gorev.mulk_sekmesinden_al_ucarken'), '', 2000, () => [Object.keys(D.dukkan).length, 1]],
  [metin('gorev.bir_fraksiyona_katil_ya'), metin('gorev.general_gorevleri_sansini_artirir'), '', 3000, () => [D.frak || D.bizim || sahipSay() ? 1 : 0, 1]],
  [metin('gorev.bir_korsan_elebasini_dusur'), metin('gorev.korsan_bolgelerinin_ortasinda_dolasirlar'), '', 12000, () => [Object.keys(D.patron).length, 1]],
  [metin('gorev.bir_istasyonu_ele_gecir'), metin('gorev.g_ile_kusat_savunmasini'), metin('gorev.yaklas_kusat_dugmesine_dokun'), 20000, () => [sahipSay(), 1]],
  [metin('gorev.aureaya_gir'), metin('gorev.aurea_gecis_izni_alinca'), '', 25000, () => [D.vip || D.sahip.aurea == 'ben' ? 1 : 0, 1]],
  [metin('gorev.firtina_ya_da_daha'), metin('gorev.uzun_savaslarda_buyuk_gemi'), '', 60000, () => [D.filo.filter(f => gemiDuzey(f.g) > 7).length, 1]],
  [metin('gorev.dunyanin_havasini_temizle'), metin('gorev.kaeli_ile_nezradan_haber'), '', 250000, () => [D.temiz ? 1 : 0, 1]],
];
const HEDEF_ESKI = [metin('gorev.dunyayi_geri_al'), metin('gorev.yorunge_7yi_kusat_ve'), '', 250000, () => [D.sahip.dunya == 'ben' ? 1 : 0, 1]]; // eski hikâyeyi bitirmiş kayıtların son hedefi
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
  if (!bitti) return; bildir(metin('gorev.tamamlandi_kredi_kazandin', { ad: h[0], tutar: para(h[3]) }), 'iyi');
  if (D.hedef == HEDEF.length && !D.temiz) telsiz('nazli', metin('gorev.nezra_yorunge_7_artik_senin')); kaydet();
}
function hedefYaz() { const o = oykuAdim(); if (o?.h) { $('hedef').hidden = false; const f = q => typeof q == 'function' ? q() : q, g = o.elci && !elcide(); yazi('hedefA', g ? metin('gorev.elci_gemisini_geri_al') : f(o.h)); yazi('hedefI', g ? metin('gorev.vaelisteki_sessiz_koza_limanina') : f(o.i)); return; } const h = hedefNo(D.hedef) || sonHedef(o), e = $('hedef'); e.hidden = !h; if (!h) return; const [a, b] = h[4]().map(Math.floor); yazi('hedefA', h[0] + (b > 1 && D.hedef ? `, ${Math.min(a, b)} / ${b}` : '')); yazi('hedefI', dok.var && h[2] || h[1]); }
// Hedefler bitti ama Dünya temizlenmedi: ya hikâye büyük gemi bekliyor ya da Dünya savaşta geri kaybedildi
function sonHedef(o) { if (D.temiz) return; if (!oykuBitti()) return o.t == 'bekle' && !o.kos() ? [metin('gorev.daha_buyuk_bir_gemiye'), metin('gorev.pesindekiler_gucleniyor_saglam_bir'), '', 0, () => [0, 1]] : undefined; if (!dunyaBende()) return HEDEF_ESKI; }
const yazi = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
function sonAc() { D.temiz = 1; dunyaTemizle(); const s = D.zaman / 60 | 0; $('sonM').textContent = metin('gorev.hurdadan_bir_gemiyle_basladin', { ek: D.oyku.eski ? metin('gorev.simdi_yorunge_senin') : '', hikaye: sonYazi(), sure: s > 59 ? metin('gorev.saat', { sayi: s / 60 | 0, sayi2: s % 60 }) : s, avlanan: para(D.avlanan), sayi: D.filo.length }); ac('son'); kaydet(); }
function dunyaTemizle() { Sahne.dunyaRengi(!!D.temiz); }

// ---- Ayarlar ----
const AYARK = 'pasli-yorunge-ayar', ayar = Object.assign({ ses: 70, muzik: 60, grafik: 'oto', kamera: 1, zoom: 1, dil: DIL }, (() => { try { return JSON.parse(localStorage.getItem(AYARK)); } catch { return null; } })(), { dil: DIL });
function ayarUygula(kaydetme) {
  tekerlek = sinirla(+ayar.zoom || 1, .6, 2);  Ses.duzey(ayar.ses / 100, ayar.muzik / 100); Sahne.kalite(ayar.grafik); for (const k of ['ses', 'muzik']) { $(k + 'A').value = ayar[k]; $(k + 'A').style.setProperty('--v', ayar[k] + '%'); }
  for (const b of document.querySelectorAll('[data-ayar]')) { const [k, v] = b.dataset.ayar.split('.'); b.setAttribute('aria-pressed', String(ayar[k]) == v.replace(',', '.')); }
  if (!kaydetme) try { localStorage.setItem(AYARK, JSON.stringify(ayar)); } catch {}
}
function kayitIndir() { kaydet(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([localStorage.getItem(KAYIT)], { type: 'application/json' })); a.download = 'pasli-yorunge-kayit.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
async function kayitYukle(f) { const n = $('kayitN'); try { const d = JSON.parse(await f.text()); if (d.v !== 1 || !GEMILER[d.gemi] || typeof d.kredi != 'number') throw 0; const e = gocet(Object.assign(yeniDurum(), d)); oyunaBasla(e); bildir(metin('gorev.kayit_yuklendi'), 'iyi'); n.textContent = ''; } catch { n.textContent = metin('gorev.bu_dosya_bir_pasli'); } }
