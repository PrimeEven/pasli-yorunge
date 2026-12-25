// Oyuncunun gördüğü bütün yazılar metin klasöründe durur. Kod onları anahtarla ister: metin('oyku.hedef_borcu_ode')
// {ad} gibi yerler ikinci parametreyle dolar: metin('filo.hangara_vardi', { gemi: 'Serçe' })
const DIL = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && METINLER[q]) return q;
  // Seçim yoksa tarayıcının diline bakılır. Dil seçimi gelmeden önce oynamış olan Türkçede kalır. Sonuç saklanır, kayıtlı oyunun dili sonradan değişmez
  const AYAR = 'pasli-yorunge-ayar'; let a = null, eski = false;
  try { a = JSON.parse(localStorage.getItem(AYAR)); eski = !!(a || localStorage.getItem('pasli-yorunge-1')); } catch {}
  if (a?.dil && METINLER[a.dil]) return a.dil;
  const dil = eski || /^tr\b/i.test(navigator.language || 'tr') ? 'tr' : 'en';
  try { localStorage.setItem(AYAR, JSON.stringify({ ...a, dil })); } catch {}
  return dil;
})();
document.documentElement.lang = DIL;
const metin = (() => {
  const S = METINLER[DIL] || {}, T = METINLER.tr;
  return (k, d) => { const m = S[k] ?? T[k] ?? k; return d ? m.replace(/\{(\w+)\}/g, (_, a) => d[a]) : m; };
})();
// Sayfadaki sabit yazıların Türkçesi birlestir.js ile gelir, başka dilde burada değişir
if (DIL != 'tr') { document.title = metin('sayfa.pasli_yorunge'); for (const e of document.querySelectorAll('[data-metin]')) e.textContent = metin(e.dataset.metin); for (const e of document.querySelectorAll('[data-etiket]')) e.setAttribute('aria-label', metin(e.dataset.etiket)); }
