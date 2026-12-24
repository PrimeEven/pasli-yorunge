// src klasöründeki parçaları tek dosyaya toplar. Çalıştır: node birlestir.js
const fs = require('fs'), o = f => fs.readFileSync(__dirname + '/src/' + f, 'utf8');
const kod = ['three.min.js', 'kitalar.js', 'veri.js', ...fs.readdirSync(__dirname + '/src').filter(f => f.startsWith('model-')).sort(), 'modeller.js', 'sesler.js', 'sahne.js', 'oyun.js', 'genis.js', 'yeni.js', 'sektor.js', 'gorev.js', 'dunya.js', 'borsa.js', 'dovus.js', 'portre.js', 'portre-ekip.js', 'giris-resim.js', 'oyku.js', 'giris.js', 'harita.js', 'arayuz.js'].map(f => `<script>\n${o(f)}\n</script>`).join('\n');
fs.writeFileSync(__dirname + '/index.html', o('sayfa.html').replace('<!--KOD-->', () => kod)); console.log('index.html hazır');
