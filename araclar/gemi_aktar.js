// Oyundaki gemileri ve küçük parçaları açılış çizimleri için json ve png olarak çıkarır. Küçük parçaların adı p_ ile başlar.
// node araclar/gemi_aktar.js <klasör> hurda asker birlik konsor yat mekik ist_eski p_levha
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), [, , K, ...AD] = process.argv; fs.mkdirSync(K, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForSelector('#yukleniyor', { state: 'detached', timeout: 90000 });
  for (const ad of AD) {
    const r = await p.evaluate(a => {
      let h = null; if (a.startsWith('p_')) { const q = Modeller.parca(a.slice(2)); h = { geometry: q.geo, material: q.mat }; } else Modeller.yap(a, '', '').g.traverse(q => { if (q.isMesh && q.material.map && q.geometry.attributes.uv) h ||= q; });
      const g = h.geometry, i = h.material.map.image, c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0);
      const al = (t, n) => Array.from({ length: t.count * n }, (_, k) => +[t.getX, t.getY, t.getZ][k % n].call(t, k / n | 0).toFixed(5)); return { v: al(g.attributes.position, 3), u: al(g.attributes.uv, 2), f: g.index ? [...g.index.array] : null, doku: c.toDataURL('image/png') };
    }, ad);
    fs.writeFileSync(path.join(K, ad + '.png'), Buffer.from(r.doku.split(',')[1], 'base64')); delete r.doku; fs.writeFileSync(path.join(K, ad + '.json'), JSON.stringify(r)); console.log(ad);
  }
  await b.close();
})();
