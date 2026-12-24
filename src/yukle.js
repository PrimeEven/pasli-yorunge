// Dosya inerken hangi parçanın geldiğini tutar. geldi çağrılarını birlestir.js ekler
const Yukle = (() => {
  const S = {}, soz = ad => S[ad] ||= (() => { let ok; const p = new Promise(r => ok = r); return { p, ok }; })();
  const Y = { oran: 0, an: performance.now(), gelince: ad => soz(ad).p, geldi(ad, oran) { Y.oran = oran; Y.an = performance.now(); soz(ad).ok(); } };
  return Y;
})();
