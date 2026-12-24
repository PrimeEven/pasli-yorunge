// ---- Açılış hikâyesi ----
// Çizimler blender/giris.py ile yapılır, src/giris-resim.js içinde durur. Her çizimin bir de derinlik resmi var:
// kamera yavaşça kayarken yakındaki nesneler uzaktakilerden daha çok kayar.
// kam: resmin bakılan noktası ve yakınlığı, baştan sona. dik: telefonu dik tutunca kullanılan yol (x, y, yakınlık).
// kayma: derinlik hareketinin payı, ön planı çok yakın sahnelerde 1'den küçük.
// toz: havada uçuşan parçacıklar. isik: yanıp sönen ışıklar (x, y, yarıçap, güç, hız, renk). gok: gökyüzünün akışı.
const GIRIS_S = [
  { r: 'cati', m: 'Çocukken Kaeli ile hep bu çatıya çıkardınız. Mavi gökyüzünü ikiniz de yalnızca bu eski fotoğrafta görmüştünüz.', kam: [.5, .46, 1.02, .46, .6, 1.14], dik: [.6, .5, 1, .39, .5, 1.06], gok: [.004, 0, .006], kirpis: .5, toz: { n: 70, hiz: [.012, .02], boy: 3.2, renk: [1, .72, .42], guc: .5 }, isik: [] },
  { r: 'aurea', m: 'Parası olanlar Aurea\'ya taşındı. Orada gökyüzü hâlâ mavi. Dünya\'da kalanlara temiz havayı kutuyla satıyorlar.', kam: [.56, .44, 1.18, .5, .5, 1.03], dik: [.32, .5, 1.02, .66, .5, 1.02], kayma: .35, kirpis: .12, toz: { n: 34, hiz: [-.03, .028], boy: 4.5, renk: [1, .72, .86], guc: .75, duz: 1 }, isik: [] },
  { r: 'savas', m: 'Ordu parayı verene çalışıyor. Mars Birliği ile Halka Konsorsiyumu gökyüzünü paylaşamıyor. Dünya ise kimsenin umurunda değil.', ses: ['patla', .4], kam: [.46, .5, 1.03, .54, .46, 1.15], dik: [.3, .5, 1, .68, .48, 1.05], kirpis: .3, toz: { n: 46, hiz: [.02, -.006], boy: 2.6, renk: [1, .7, .4], guc: .7 }, isik: [[.543, .36, .16, .55, 9, [1, .5, .2]], [.25, .38, .1, .5, 13, [1, .5, .2]], [.76, .5, .1, .5, 11, [1, .5, .2]]] },
  { r: 'kaeli_lab', m: 'Kaeli vazgeçmedi. Bilim insanı oldu ve Dünya\'nın havasını temizleyecek bir filtre yapmaya başladı.', kam: [.42, .5, 1.02, .52, .44, 1.2], dik: [.28, .5, 1.02, .66, .48, 1.1], kayma: .6, toz: { n: 40, hiz: [.004, .012], boy: 2.6, renk: [.6, 1, .85], guc: .5 }, isik: [[.27, .55, .3, .12, 1.6, [.35, 1, .75]], [.97, .37, .16, .06, 5, [1, .75, .45]]] },
  { r: 'bos_lab', m: 'Üç hafta önce sesi kesildi. Laboratuvarına gittiğinde kapı açıktı. Duvarda o fotoğraf kalmıştı.', kam: [.56, .5, 1.02, .58, .4, 1.22], dik: [.8, .5, 1, .56, .42, 1.12], toz: { n: 60, hiz: [-.006, .006], boy: 2.4, renk: [1, .78, .5], guc: .55 }, isik: [[.78, .45, .26, .1, 7, [1, .6, .3]]] },
  { r: 'hurdalik', m: 'Peşinden gitmek için bir gemi gerekiyordu, alacak paran yoktu. Nezra\'nın hurdalığında kendi gemini yaptın.', kam: [.56, .46, 1.02, .46, .52, 1.14], dik: [.68, .5, 1, .32, .5, 1.04], kirpis: .25, gok: [.002, 0, .003], kivilcim: [.402, .51], toz: { n: 130, boy: 3, renk: [1, .72, .3], guc: 1.1 }, isik: [[.402, .51, .3, .4, 23, [.55, .78, 1]]] },
  { r: 'kalkis', m: 'Paslı Teneke\'nin uçacağına kimse inanmıyordu. Uçtu.', ses: ['kalkis', 1], kam: [.4, .56, 1.2, .52, .46, 1.03], dik: [.28, .55, 1.02, .46, .48, 1.02], gok: [-.016, .003, .004], kirpis: .4, titre: 1, kayma: .5, toz: { n: 60, hiz: [-.22, -.13], boy: 3, renk: [1, .8, .55], guc: .6 }, isik: [[.2, .68, .3, .22, 17, [1, .5, .15]]], alev: [.32, .62, -.62, .78] },
  { r: 'kokpit', m: 'Önce Kaeli\'yi bul. Sonra o maviyi birlikte geri getirin.', kam: [.44, .5, 1.02, .52, .54, 1.26], dik: [.3, .5, 1, .53, .54, 1.14], kirpis: .5, titre: .3, toz: { n: 22, hiz: [.004, .004], boy: 2.2, renk: [1, .85, .6], guc: .4 }, isik: [[.7, .335, .2, .06, 2, [1, .8, .5]]] },
];

const GirisCizer = (() => {
  const EN = 1600, BOY = 900, sakin = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const TAM = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const RESIM = `precision highp float;varying vec2 v;uniform sampler2D r,d;uniform vec4 k;uniform vec2 kay,uz;uniform vec3 gok;uniform float t,al,kirpis;uniform vec4 is[3];uniform vec4 ir[3];uniform vec4 alev;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float g(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){
vec2 u=k.xy+(v-.5)*k.zw,a=u+kay*.5,adim=kay/12.;float y=1.,z=0.;vec2 e=a;
for(int i=0;i<13;i++){z=texture2D(d,a).r;if(z>=y)break;e=a;a-=adim;y-=1./12.;}
float z0=texture2D(d,e).r,p0=y+1./12.-z0,p1=z-y;a=mix(a,e,clamp(p1/max(p0+p1,1e-4),0.,1.));
float z1=texture2D(d,a).r,uzakca=1.-smoothstep(.35,.6,z1),uzak=1.-smoothstep(.0,.05,z1);
if(gok.z>0.){vec2 q=a*vec2(5.,9.);float s=t*.12;vec2 n=vec2(g(q+s),g(q+7.3-s))-.5;a+=uzak*(n*gok.z+gok.xy*sin(t*.09)*1.6);}
if(alev.z!=0.||alev.w!=0.){vec2 b=(a-alev.xy)*uz,yn=normalize(alev.zw);float o=dot(b,yn),c=abs(b.x*yn.y-b.y*yn.x),m=smoothstep(.0,.12,o)*smoothstep(.3,.1,c)*uzak;a+=m*vec2(g(b*22.-yn*t*13.)-.5,g(b*22.+9.-yn*t*13.)-.5)*.014;}
vec3 c=texture2D(r,a).rgb;float l=max(c.r,max(c.g,c.b));
if(kirpis>0.){vec2 o=vec2(.007,.012);vec3 q=(texture2D(r,a+o).rgb+texture2D(r,a-o).rgb+texture2D(r,a+vec2(o.x,-o.y)).rgb+texture2D(r,a+vec2(-o.x,o.y)).rgb)*.25;float kf=smoothstep(.12,.4,l-max(q.r,max(q.g,q.b)))*uzakca;c=mix(c,c*g(a*uz*55.+t*.9)*1.9,kf*kirpis);}
for(int i=0;i<3;i++){float m=length((a-is[i].xy)*uz)/is[i].z;if(is[i].z>0.&&m<1.){float f=(g(vec2(t*ir[i].w,float(i)*7.))-.35)*is[i].w*(1.-m)*(1.-m);c+=(c*1.6+.12)*ir[i].rgb*f;}}
gl_FragColor=vec4(c,1.)*al;}`;
  // Parçacıkların yerini ekran kartı hesaplar, işlemciye iş düşmez
  const TOZ_V = `attribute vec4 s;uniform float t,boy,olc;uniform vec2 hiz,kiv,uz;uniform vec4 k;varying float o;varying float sc;
void main(){float y=.35+s.z*.65;vec2 p;float b=1.;
if(kiv.x>0.){float w=.7+s.w*.9,f=fract(t/w+s.z);float a=s.x*6.2832;vec2 h=vec2(cos(a)*.8-.35,sin(a)*.6-.5)*(.05+.16*s.y);p=kiv+(h*f+vec2(0.,.34)*f*f*(.4+s.w*.3))/uz*vec2(1.,1.)*1.6;o=(1.-f)*(1.-f)*1.2;b=.5+s.w*.7;sc=1.;}
else{p=fract(s.xy+hiz*vec2(1.,-1.)*t*y+vec2(sin(t*.3*y+s.w*40.),cos(t*.23*y+s.z*50.))*.014);vec2 q=min(p,1.-p);o=smoothstep(0.,.08,min(q.x,q.y))*(.35+.65*(.5+.5*sin(t*(.6+s.w*1.6)+s.w*30.)));b=.5+y*y*1.2;sc=0.;p=p*1.12-.06;p+=(k.xy-.5)*-.35*y;}
vec2 e=kiv.x>0.?(p-k.xy)/k.zw:p-.5;gl_Position=vec4(e.x*2.,-e.y*2.,0.,1.);gl_PointSize=boy*olc*b;}`;
  const TOZ_F = 'precision mediump float;varying float o,sc;uniform vec3 renk;uniform float guc,al,duz;void main(){vec2 q=gl_PointCoord-.5;float d=length(q*mix(vec2(1.),vec2(1.,1.9),duz))*2.,m=duz>.5?smoothstep(1.,.7,d):pow(max(0.,1.-d),1.8);m*=o*guc*al;gl_FragColor=vec4(renk*m,duz*m);}';
  let c, gl, pr, pt, tam, toz, tozN = 0, L = [], dongu = 0, bas = 0, fx = 0, fy = 0, hx = 0, hy = 0;
  const kur = () => {
    c = document.createElement('canvas'); gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return false;
    const golge = (t, k) => { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); return s; };
    const prog = (a, b, u) => { const p = gl.createProgram(); gl.attachShader(p, golge(gl.VERTEX_SHADER, a)); gl.attachShader(p, golge(gl.FRAGMENT_SHADER, b)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; } return { p, u: Object.fromEntries(u.map(k => [k, gl.getUniformLocation(p, k)])) }; };
    pr = prog(TAM, RESIM, ['r', 'd', 'k', 'kay', 'uz', 'gok', 't', 'al', 'kirpis', 'is', 'ir', 'alev']); pt = prog(TOZ_V, TOZ_F, ['t', 'boy', 'olc', 'hiz', 'kiv', 'uz', 'k', 'renk', 'guc', 'al', 'duz']); if (!pr || !pt) return false;
    tam = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tam); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    toz = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, toz); tozN = 160; gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: tozN * 4 }, Math.random), gl.STATIC_DRAW);
    c.addEventListener('webglcontextlost', () => { cancelAnimationFrame(dongu); dongu = 0; L = []; gl = undefined; if (giris) { giris.gl = null; $('gResim').replaceChildren(); girisGit(giris.i); } });
    gl.enable(gl.BLEND); return true;
  };
  const doku = r => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, r); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
  const sil = q => { gl.deleteTexture(q.r); gl.deleteTexture(q.d); };
  const boyut = () => { const e = c.parentElement; if (!e) return; const o = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, 1600 / (e.clientWidth * o)), w = Math.max(1, Math.round(e.clientWidth * o * k)), h = Math.max(1, Math.round(e.clientHeight * o * k)); if (c.width != w || c.height != h) { c.width = w; c.height = h; } };
  function ciz(q, al, simdi) {
    const s = q.s, t = q.dur ? 3 : (simdi - q.t0) / 1000, dar = c.width / c.height, dik = dar < 1, y = dik ? s.dik : s.kam, f = q.dur ? .6 : 1 - Math.exp(-t / 7), z = y[2] + (y[5] - y[2]) * f;
    // resim ekranı doldurur, taşan kenarlar kesilir
    const kw = Math.min(1, dar / (EN / BOY)) / z, kh = Math.min(1, EN / BOY / dar) / z, ti = q.dur ? 0 : (s.titre || 0) * .0012, kis = (v, w) => Math.max(w / 2 + .006, Math.min(1 - w / 2 - .006, v));
    const kx = kis(y[0] + (y[3] - y[0]) * f + Math.sin(t * 31) * ti, kw), ky = kis(y[1] + (y[4] - y[1]) * f + Math.sin(t * 37 + 2) * ti, kh), sx = q.dur ? 0 : Math.sin(t * .21 + 1.2) * .011 + (f - .5) * (y[3] - y[0] > 0 ? 1 : -1) * .016 + fx * .008, sy = q.dur ? 0 : Math.cos(t * .17) * .005 + fy * .006;
    gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, tam); gl.disableVertexAttribArray(1); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr.p, 'p'), 2, gl.FLOAT, false, 0, 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_CONSTANT_ALPHA); gl.blendColor(0, 0, 0, al);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q.r); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q.d); const u = pr.u; gl.uniform1i(u.r, 0); gl.uniform1i(u.d, 1);
    gl.uniform4f(u.k, kx, ky, kw, kh); gl.uniform2f(u.kay, sx * (s.kayma || 1), sy * (s.kayma || 1)); gl.uniform2f(u.uz, EN / BOY, 1); gl.uniform3fv(u.gok, s.gok || [0, 0, 0]); gl.uniform1f(u.t, t); gl.uniform1f(u.al, al); gl.uniform1f(u.kirpis, s.kirpis || 0); gl.uniform4fv(u.alev, s.alev || [0, 0, 0, 0]);
    const is = new Float32Array(12), ir = new Float32Array(12); s.isik.forEach((i, n) => { is.set(i.slice(0, 4), n * 4); ir.set([...i[5], i[4]], n * 4); }); gl.uniform4fv(u.is, is); gl.uniform4fv(u.ir, ir);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (q.dur) return;
    const w = pt.u, o = s.toz; gl.useProgram(pt.p); gl.bindBuffer(gl.ARRAY_BUFFER, toz); const a = gl.getAttribLocation(pt.p, 's'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(w.t, t + 20); gl.uniform1f(w.boy, o.boy); gl.uniform1f(w.olc, Math.max(c.width, c.height) / 640); gl.uniform2fv(w.hiz, o.hiz || [0, 0]); gl.uniform2fv(w.kiv, s.kivilcim || [0, 0]); gl.uniform2f(w.uz, EN / BOY, 1); gl.uniform4f(w.k, kx, ky, kw, kh); gl.uniform3fv(w.renk, o.renk); gl.uniform1f(w.guc, o.guc); gl.uniform1f(w.al, al); gl.uniform1f(w.duz, o.duz || 0);
    gl.drawArrays(gl.POINTS, 0, Math.min(tozN, o.n));
  }
  let son = 0;
  function kare(simdi) {
    dongu = requestAnimationFrame(kare); if (simdi - son < 15) return; son = simdi; boyut(); gl.viewport(0, 0, c.width, c.height); fx += (hx - fx) * .04; fy += (hy - fy) * .04;
    const ac = L.map(q => Math.min(1, (simdi - q.t0) / GECIS)); const ilk = ac.lastIndexOf(1); if (ilk > 0) { L.splice(0, ilk).forEach(sil); ac.splice(0, ilk); } // üstü tamamen örtülen çizim bırakılır
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); L.forEach((q, i) => ciz(q, ac[i] * ac[i] * (3 - 2 * ac[i]), simdi));
  }
  const GECIS = 1100;
  addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { hx = e.clientX / innerWidth * 2 - 1; hy = e.clientY / innerHeight * 2 - 1; } });
  return {
    // Ekran kartı çizemiyorsa null döner, o zaman düz resim gösterilir
    ac(yer) { if (gl === undefined && !kur() || !gl || gl.isContextLost()) { gl = null; return null; } yer.replaceChildren(c); hx = hy = fx = fy = 0; if (!dongu) dongu = requestAnimationFrame(kare); return c; },
    goster(s, r, d) { L.push({ s, r: doku(r), d: doku(d), t0: performance.now(), dur: sakin() }); },
    kapat() { cancelAnimationFrame(dongu); dongu = 0; if (gl) L.forEach(sil); L = []; c?.remove(); },
  };
})();

let giris = null;
const girisResim = (ad, k) => { const r = new Image(); r.alt = ''; r.src = GIRIS[ad][k]; return r.decode().then(() => r); };
function girisAc(bitince, dugme) {
  giris = { i: -1, bitince, dugme }; $('gResim').replaceChildren(); Arayuz.goster('giris'); giris.gl = GirisCizer.ac($('gResim'));
  $('gSira').replaceChildren(...GIRIS_S.map(() => document.createElement('i'))); girisGit(0);
}
const girisIleri = () => giris && girisGit(giris.i + 1);
function girisGit(i) {
  const g = giris; if (!g || i < 0) return; if (i >= GIRIS_S.length) return girisKapat(); g.i = i; const s = GIRIS_S[i], son = i == GIRIS_S.length - 1, m = $('gMetin');
  m.textContent = s.m; m.style.animation = 'none'; m.offsetWidth; m.style.animation = ''; [...$('gSira').children].forEach((q, n) => q.className = n <= i ? 'dolu' : '');
  $('gIleri').textContent = son ? g.dugme : 'Sonraki'; $('gGec').hidden = son; if (s.ses) Ses.cal(...s.ses); if (!document.body.classList.contains('dokun')) $('gIleri').focus({ preventScroll: true });
  // resimler dosyanın sonundaysa inmelerini bekle, sıradakini de önceden aç
  const hazir = typeof Yukle == 'undefined' ? Promise.resolve() : Yukle.gelince('giris-resim.js');
  hazir.then(() => Promise.all([girisResim(s.r, 'a'), g.gl && girisResim(s.r, 'd')])).then(([r, d]) => {
    if (giris !== g || g.i != i) return; if (g.gl) GirisCizer.goster(s, r, d); else { r.style.objectPosition = s.dik[3] * 100 + '% 50%'; $('gResim').append(r); r.getBoundingClientRect(); r.classList.add('acik'); setTimeout(() => { if (r.isConnected) while (r.previousSibling) r.previousSibling.remove(); }, 900); }
    if (!son) girisResim(GIRIS_S[i + 1].r, 'a').catch(() => 0);
  }).catch(e => console.warn('Hikâye çizimi açılamadı', e));
}
function girisKapat() { const g = giris; if (!g) return; giris = null; g.bitince(); GirisCizer.kapat(); $('gResim').replaceChildren(); }
addEventListener('keydown', e => { if (!giris) return; const y = { ArrowRight: 1, ArrowLeft: -1 }[e.code]; if (e.code == 'Escape') { e.preventDefault(); girisKapat(); } else if (y && !(y > 0 && giris.i == GIRIS_S.length - 1)) { e.preventDefault(); girisGit(giris.i + y); } });
