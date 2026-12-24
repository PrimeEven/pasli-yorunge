// oyna.mjs ve dene.mjs ortak parçaları. Yerel sunucu ve Chrome bağlantısı.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const KOK = path.dirname(path.dirname(fileURLToPath(import.meta.url))), bekle = ms => new Promise(r => setTimeout(r, ms));
const TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };

// Klasörü yayındaki gibi /pasli-yorunge/ altında açar, adresi verir.
export async function sun(kok = KOK) {
  const s = http.createServer((q, y) => {
    let ad; try { ad = decodeURIComponent(new URL(q.url, 'http://yerel').pathname); } catch { return y.writeHead(400).end(); }
    const f = path.join(kok, ad.replace(/^\/pasli-yorunge\//, '/').replace(/\/$/, '/index.html'));
    if (!ad.startsWith('/pasli-yorunge/') || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) return y.writeHead(404).end();
    y.writeHead(200, { 'content-type': TUR[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(y);
  });
  await new Promise((r, h) => { s.on('error', h); s.listen(0, '127.0.0.1', r); }); return `http://127.0.0.1:${s.address().port}/pasli-yorunge/`;
}

// Chrome'u açar. olay(m) her tarayıcı olayında, kopunca da { method: 'koptu' } ile çağrılır.
export async function chromeAc({ chrome, profil, W, H, ek = [], olay }) {
  const kapi = path.join(profil, 'DevToolsActivePort'); fs.rmSync(kapi, { force: true });
  const pr = spawn(chrome, ['--remote-debugging-port=0', `--user-data-dir=${profil}`, '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=CalculateNativeWinOcclusion', '--autoplay-policy=no-user-gesture-required', '--mute-audio', `--window-size=${W},${H}`, ...ek, 'about:blank'], { stdio: 'ignore' });
  let hata = null; pr.on('error', e => hata = e); const son = () => { try { pr.kill(); } catch {} }; process.on('exit', son);
  let t = null; for (let i = 0; i < 120 && !t && !hata && pr.exitCode === null; i++) { await bekle(250); try { t = (await (await fetch(`http://127.0.0.1:${fs.readFileSync(kapi, 'utf8').split('\n')[0]}/json`)).json()).find(q => q.type == 'page'); } catch {} }
  if (!t) { son(); throw Error('Chrome açılmadı. ' + (hata?.message || chrome)); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, h) => { ws.onopen = r; ws.onerror = () => h(Error('Chrome bağlantısı kurulamadı')); });
  let id = 0; const bek = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { bek.get(m.id)?.(m); bek.delete(m.id); } else olay(m); };
  ws.onclose = () => olay({ method: 'koptu' });
  const c = (method, params = {}) => new Promise(r => { bek.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (f, ...a) => { const r = await c('Runtime.evaluate', { expression: `(${f})(${a.map(q => JSON.stringify(q)).join()})`, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description?.slice(0, 400)); return r.result?.result?.value; };
  return { c, ev, kapat: () => new Promise(r => { ws.onclose = null; if (pr.exitCode !== null || pr.signalCode) return r(); pr.on('exit', r); son(); }) };
}
export const hataMetni = m => (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 400);
export const konsolMetni = m => m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 400);
