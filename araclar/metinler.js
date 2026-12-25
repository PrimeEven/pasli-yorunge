// metin/<dil>/*.json dosyalarını okur ve denetler. birlestir.js kullanır, tek başına da çalışır: node araclar/metinler.js
// Dosyadaki başlıklar yalnızca okuyana yardım eder, anahtara girmez. metin/tr/oyku.json içindeki borcu_ode koda oyku.borcu_ode olarak gelir
const fs = require('fs'), path = require('path'), KOK = path.dirname(__dirname);
const yerler = m => [...new Set([...m.matchAll(/\{(\w+)\}/g)].map(q => q[1]))].sort().join();

function oku() {
  const M = {}, hatalar = [];
  for (const dil of fs.readdirSync(path.join(KOK, 'metin'))) {
    const D = M[dil] = {}, klasor = path.join(KOK, 'metin', dil);
    for (const f of fs.readdirSync(klasor).filter(q => q.endsWith('.json')).sort()) {
      let J; try { J = JSON.parse(fs.readFileSync(path.join(klasor, f), 'utf8')); } catch (e) { hatalar.push(`metin/${dil}/${f} okunamadı. ${e.message}`); continue; }
      for (const bolum of Object.values(J)) for (const [k, m] of Object.entries(bolum)) {
        const ad = `${path.basename(f, '.json')}.${k}`; if (ad in D) hatalar.push(`${dil} ${ad} iki kez yazılmış`); if (typeof m != 'string') hatalar.push(`${dil} ${ad} yazı değil`); else D[ad] = m;
      }
    }
  }
  // Kodun istediği her yazı Türkçede bulunsun, {yer} adları koddakilerle ve bütün dillerde aynı olsun
  const src = path.join(KOK, 'src'), kullanilan = new Set();
  for (const f of fs.readdirSync(src).filter(q => /\.(js|html)$/.test(q) && !q.startsWith('model-'))) {
    for (const [, k] of fs.readFileSync(path.join(src, f), 'utf8').matchAll(/(?:\bmetin\('|data-(?:metin|etiket)=")(\w+\.\w+)['"]/g)) { if (kullanilan.has(k)) continue; kullanilan.add(k); if (!(k in M.tr) && f != 'metin.js') hatalar.push(`${k} src/${f} içinde kullanılıyor ama metin/tr içinde yok`); }
  }
  for (const k in M.tr) if (!kullanilan.has(k)) hatalar.push(`${k} metin/tr içinde var ama oyunda kullanılmıyor`);
  for (const [dil, D] of Object.entries(M)) if (dil != 'tr') for (const k in D) { if (!(k in M.tr)) hatalar.push(`${dil} ${k} Türkçede yok`); else if (yerler(D[k]) != yerler(M.tr[k])) hatalar.push(`${dil} ${k} içindeki {yer} adları Türkçesiyle aynı değil`); }
  if (hatalar.length) { console.error(hatalar.join('\n')); process.exit(1); } return M;
}
module.exports = { oku };
if (require.main === module) for (const [dil, D] of Object.entries(oku())) console.log(`${dil} ${Object.keys(D).length} yazı`);
