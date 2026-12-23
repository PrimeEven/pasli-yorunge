// src/modeller.js içindeki gemi tariflerini Blender'ın okuyacağı parçalara çevirir. node blender/parcalar.js cikti.json
const fs = require('fs'), vm = require('vm'), o = f => fs.readFileSync(__dirname + '/../src/' + f, 'utf8');
const c = vm.createContext({ TAU: Math.PI * 2, console, performance, self: {}, document: { createElementNS: () => ({}) } });
vm.runInContext(o('three.min.js') + `
;for (const [k, i, f] of [['CylinderGeometry', 3, 2], ['SphereGeometry', 1, 1.6]]) { const A = THREE[k]; THREE = { ...THREE, [k]: function (...a) { if (a[i] > 5) a[i] = Math.round(a[i] * f); if (k == 'SphereGeometry' && a[2]) a[2] = Math.round(a[2] * f); return new A(...a); } }; }
` + o('modeller.js').replace(/return { yap, tarif, govdeMat, hazirla.*? };/, () => 'return Object.fromEntries(Object.keys(C).map(k => { tohum = 77; P = []; L = []; N = []; G = []; C[k](); return [k, P.map(p => [p.renk.getHexString(), [...p.geo.attributes.position.array].map(v => +v.toFixed(3))])]; }));') + '\n;globalThis.cikti = Modeller;', c);
fs.writeFileSync(process.argv[2], JSON.stringify(c.cikti)); console.log(Object.entries(c.cikti).map(([k, v]) => k + ' ' + v.length).join(', '));
