// Oyuncunun gördüğü bütün yazılar metin klasöründe durur. Kod onları anahtarla ister: metin('oyku.hedef_borcu_ode')
// {ad} gibi yerler ikinci parametreyle dolar: metin('filo.hangara_vardi', { gemi: 'Serçe' })
const DIL = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && METINLER[q]) return q;
  try { const a = JSON.parse(localStorage.getItem('pasli-yorunge-ayar')); if (a?.dil && METINLER[a.dil]) return a.dil; } catch {}
  return document.documentElement.lang || 'tr';
})();
document.documentElement.lang = DIL;
const metin = (() => {
  const S = METINLER[DIL] || {}, T = METINLER.tr;
  return (k, d) => { const m = S[k] ?? T[k] ?? k; return d ? m.replace(/\{(\w+)\}/g, (_, a) => d[a]) : m; };
})();
// Sayfadaki sabit yazıların Türkçesi birlestir.js ile gelir, başka dilde burada değişir
if (DIL != 'tr') { document.title = metin('sayfa.pasli_yorunge'); for (const e of document.querySelectorAll('[data-metin]')) e.textContent = metin(e.dataset.metin); for (const e of document.querySelectorAll('[data-etiket]')) e.setAttribute('aria-label', metin(e.dataset.etiket)); }
