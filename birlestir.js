// src klasöründeki parçaları tek dosyaya toplar. Çalıştır: node birlestir.js
const fs = require('fs'), o = f => fs.readFileSync(__dirname + '/src/' + f, 'utf8');
// Menü, dosyanın tamamı inmeden açılır. Bunun için menüde görünenler ve oyunun kodu başta, kalanlar sonda durur
const MENU = ['ist_eski', 'p_gunes', 'p_kiris', 'p_levha', 'p_modul', 'p_nozul', 'p_tank'].map(m => `model-${m}.js`);
const ilk = ['yukle.js', 'three.min.js', 'kitalar.js', 'veri.js', ...MENU, 'modeller.js', 'sahne.js', 'oyun.js', 'genis.js', 'yeni.js', 'sektor.js', 'gorev.js', 'dunya.js', 'borsa.js', 'diplomasi.js', 'buyuk.js', 'filo.js', 'bizim.js', 'dovus.js', 'oyku.js', 'giris.js', 'harita.js', 'arayuz.js'];
const sonra = ['giris-resim.js', 'sesler.js', 'portre.js', 'portre-yeni.js', 'portre-ekip.js', ...fs.readdirSync(__dirname + '/src').filter(f => f.startsWith('model-') && !MENU.includes(f)).sort()];
const betik = k => `<script>\n${k}\n</script>`, L = sonra.map(f => [f, o(f)]), top = L.reduce((t, [, k]) => t + k.length, 0); let n = 0;
const kod = [...ilk.map(f => betik(o(f))), ...L.map(([f, k]) => { n += k.length; const m = f.match(/^model-(.+)\.js$/); return betik(`${k}\n${m ? `Modeller.ac('${m[1]}'); ` : ''}Yukle.geldi('${f}', ${(n / top).toFixed(3)});`); }), betik(`Yukle.geldi('hepsi', 1);`)].join('\n');
fs.writeFileSync(__dirname + '/index.html', o('sayfa.html').replace('<!--KOD-->', () => kod)); console.log('index.html hazır');
