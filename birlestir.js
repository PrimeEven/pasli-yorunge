// src klasöründeki parçaları tek dosyaya toplar. Çalıştır: node birlestir.js
const fs = require('fs'), o = f => fs.readFileSync(__dirname + '/src/' + f, 'utf8');
const kod = ['three.min.js', 'kitalar.js', 'veri.js', 'model-hurda.js', 'modeller.js', 'sahne.js', 'oyun.js', 'genis.js', 'yeni.js', 'arayuz.js'].map(f => `<script>\n${o(f)}\n</script>`).join('\n');
fs.writeFileSync(__dirname + '/index.html', o('sayfa.html').replace('<!--KOD-->', () => kod)); console.log('index.html hazır');
