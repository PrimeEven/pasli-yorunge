// Oyuncunun gördüğü bütün yazılar metin klasöründe durur. Kod onları anahtarla ister: metin('oyku.hedef_borcu_ode')
// {ad} gibi yerler ikinci parametreyle dolar: metin('filo.hangara_vardi', { gemi: 'Serçe' })
const DIL = document.documentElement.lang || 'tr'; // METINLER'i birlestir.js, metin/<dil>/*.json dosyalarından kurar
const metin = (() => {
  const S = METINLER[DIL] || {}, T = METINLER.tr;
  return (k, d) => { const m = S[k] ?? T[k] ?? k; return d ? m.replace(/\{(\w+)\}/g, (_, a) => d[a]) : m; };
})();
// Sayfadaki sabit yazıların Türkçesi birlestir.js ile gelir, başka dilde burada değişir
if (DIL != 'tr') { for (const e of document.querySelectorAll('[data-metin]')) e.textContent = metin(e.dataset.metin); for (const e of document.querySelectorAll('[data-etiket]')) e.setAttribute('aria-label', metin(e.dataset.etiket)); }
