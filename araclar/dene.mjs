// Yayından önceki deneme. Bu klasördeki index.html dosyasını masaüstü ve telefon boyutunda açar, yeni oyun başlatır, kısa bir süre uçar.
// Hata çıkarsa 1 ile biter. node araclar/dene.mjs <chrome> [masaustu | telefon] [--klasor=yayin] [ek bayraklar]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { KOK, bekle, chromeAc, hataMetni, konsolMetni, sun } from './tarayici.mjs';
const [, , chrome, ...kalan] = process.argv; if (!chrome) { console.log('Kullanım  node araclar/dene.mjs <chrome> [masaustu | telefon] [--klasor=yayin] [ek bayraklar]'); process.exit(2); }
const cikti = path.join(KOK, 'araclar', 'deneme'), klasor = kalan.find(q => q.startsWith('--klasor='))?.slice(9), adres = await sun(klasor && path.resolve(klasor)), UCUS = 4; fs.mkdirSync(cikti, { recursive: true });
const BOYLAR = [{ ad: 'masaustu', W: 1280, H: 800, oran: 1 }, { ad: 'telefon', W: 390, H: 844, oran: 2, dokun: 1 }], secili = BOYLAR.filter(b => kalan.includes(b.ad)), ek = kalan.filter(q => !q.startsWith('--klasor=') && !BOYLAR.some(b => b.ad == q));

async function dene({ ad, W, H, oran, dokun }) {
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'pasli-')), hatalar = [], istek = new Map(); let patla, T = null, asama = 'Chrome açılışı';
  const hata = s => { hatalar.push(s); console.log(`  HATA ${s}`); }, koptu = new Promise((_, h) => patla = h); koptu.catch(() => {});
  const olay = m => {
    const p = m.params;
    if (m.method == 'Runtime.exceptionThrown') hata(hataMetni(m));
    else if (m.method == 'Runtime.consoleAPICalled' && /^(error|assert)$/.test(p.type)) hata('konsol ' + konsolMetni(m));
    else if (m.method == 'Network.requestWillBeSent') istek.set(p.requestId, p.request.url);
    else if (m.method == 'Network.responseReceived' && p.response.url.startsWith(adres) && p.response.status >= 400) hata(`${p.response.status} ${p.response.url}`);
    else if (m.method == 'Network.loadingFailed' && !p.canceled && istek.get(p.requestId)?.startsWith(adres)) hata(`${p.errorText} ${istek.get(p.requestId)}`);
    else if (m.method == 'Inspector.targetCrashed' || m.method == 'koptu') patla(Error('sayfa çöktü'));
  };
  const olana = async (ne, sn, f, ...a) => { asama = ne; for (const t = Date.now(); Date.now() - t < sn * 1000; await bekle(200)) { const q = await T.ev(f, ...a).catch(() => null); if (q) return q; if (hatalar.length) throw Error(`${ne} beklenirken hata çıktı`); } throw Error(`${ne} ${sn} saniyede olmadı`); };
  // Düğmeye gerçek girdiyle basar. Düğme ekran dışında ya da başka bir şeyin altındaysa basamaz.
  const bas = async sec => {
    const [x, y] = await olana(`${sec} düğmesi`, 30, s => { const e = document.querySelector(s); if (!e || e.disabled || !e.offsetParent) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return e.contains(document.elementFromPoint(x, y)) ? [x, y] : null; }, sec);
    if (dokun) { await T.c('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await T.c('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await T.c('Input.dispatchMouseEvent', { type, x, y, ...(type != 'mouseMoved' && { button: 'left', clickCount: 1 }) });
  };
  const resim = async n => { const r = await T.c('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); if (r.result) fs.writeFileSync(path.join(cikti, `${ad}_${n}.jpg`), Buffer.from(r.result.data, 'base64')); };
  const oyna = async () => {
    for (const a of ['Page', 'Runtime', 'Network', 'Inspector']) await T.c(a + '.enable');
    await T.c('Emulation.setFocusEmulationEnabled', { enabled: true });
    await T.c('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: oran, mobile: !!dokun });
    if (dokun) await T.c('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await T.c('Page.navigate', { url: adres });
    await olana('menü', 120, () => typeof durum != 'undefined' && durum == 'menu' && !document.getElementById('yukleniyor') && !document.getElementById('menu').hidden);
    if (await T.ev(() => document.body.classList.contains('dokun')) != !!dokun) hata(dokun ? 'telefonda dokunmatik düğmeler açılmadı' : 'masaüstünde dokunmatik düğmeler açıldı');
    await resim('menu'); await bas('#devamB'); await olana('açılış hikâyesi', 30, () => durum == 'giris' || !document.getElementById('giris').hidden); await bas('#gGec');
    const ilk = await olana('uçuş', 60, () => durum == 'ucus' && ben && { x: ben.x, y: ben.y, z: D.zaman });
    if (dokun) { await T.c('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 110, y: H - 200 }] }); await T.c('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 160, y: H - 200 }] }); }
    else await T.c('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyW', key: 'w', windowsVirtualKeyCode: 87 });
    const son = await olana('geminin uçması', 120, (i, s) => D.zaman - i.z >= s && Math.hypot(ben.x - i.x, ben.y - i.y) > 5 && { yol: Math.hypot(ben.x - i.x, ben.y - i.y), ciz: Sahne.ren.info.render.calls }, ilk, UCUS);
    if (!son.ciz) hata('sahne çizilmedi'); console.log(`  gemi ${Math.round(son.yol)} birim uçtu`);
  };
  console.log(`${ad} ${W}x${H}`);
  try {
    T = await chromeAc({ chrome, profil, W, H, ek, olay }); await Promise.race([oyna(), koptu]);
  } catch (e) { hata(e.message.includes(asama) ? e.message : `${e.message} (${asama})`); }
  if (T) { await Promise.race([resim('son'), bekle(10000)]); await T.kapat(); }
  try { fs.rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} // Chrome geç kapanırsa geçici klasör kalabilir
  console.log(hatalar.length ? `  KALDI, ${hatalar.length} hata` : '  geçti'); return !hatalar.length;
}
let tamam = true; for (const b of secili.length ? secili : BOYLAR) tamam = await dene(b) && tamam;
process.exit(tamam ? 0 : 1);
