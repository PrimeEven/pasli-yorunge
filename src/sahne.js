// ---------- Sahne: gezegenler, yıldızlar, efektler, ses ----------
const GURULTU = `
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
const Sahne = (() => {
  const T = THREE, tuval = document.getElementById('sahne');
  const ren = new T.WebGLRenderer({ canvas: tuval, antialias: false, powerPreference: 'high-performance' });
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.15; ren.setClearColor(0x050507);
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  // Metal yüzeylerde yansıyan basit bir stüdyo ortamı
  function ortam(r) { const s = new T.Scene(), kub = (c, x, y, z, a, b, d) => { const m = new T.Mesh(new T.BoxGeometry(a, b, d), new T.MeshBasicMaterial({ side: T.DoubleSide })); m.material.color.setRGB(...c); m.position.set(x, y, z); s.add(m); }; s.background = new T.Color(.05, .055, .08); kub([9, 7.6, 5.6], -8, 7, 9, 6, 6, 1); kub([.7, 1.1, 2], 9, -3, 5, 1, 12, 7); kub([1.4, .6, .25], 0, -9, -6, 16, 1, 4); kub([.35, .4, .6], 0, 0, 14, 20, 3, 1); const p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); return t; }
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, 5, 4000);
  const GUNES = new T.Vector3(-.55, .5, .62).normalize(), gx = new T.Vector3(0, 1, 0).cross(GUNES).normalize(), gy = new T.Vector3().crossVectors(GUNES, gx);
  const mobil = matchMedia('(pointer:coarse)').matches;
  const gun = new T.DirectionalLight(0xfff0dc, 3.1); gun.position.copy(GUNES); sc.add(gun, gun.target, new T.HemisphereLight(0x8fa4c8, 0x3a2a20, .5)); sc.environment = ortam(ren);
  gun.castShadow = true; const golgeBoy = mobil ? 1024 : 2048; gun.shadow.mapSize.set(golgeBoy, golgeBoy); Object.assign(gun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 10, far: 700 }); gun.shadow.bias = -.0006; gun.shadow.normalBias = .12;
  const patIsik = new T.PointLight(0xffa050, 0, 160, 1.4); sc.add(patIsik);
  // Çizim hattı: sahne -> parlama -> tek ekran geçişi. Ara görüntüler ışık değerini 32 bitte tutar, telefonda bellek trafiği yarıya iner
  const hafif = ren.getContext().getExtension('EXT_color_buffer_float') ? { type: T.HalfFloatType, format: T.RGBFormat, internalFormat: 'R11F_G11F_B10F' } : { type: T.HalfFloatType };
  const ana = new T.WebGLRenderTarget(4, 4, { ...hafif, samples: mobil ? 2 : 4 }), bloom = new T.UnrealBloomPass(new T.Vector2(4, 4), .62, .55, .92), pas = new T.Mesh(new T.PlaneGeometry(2, 2)), pasSc = new T.Scene(), pasK = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); pas.frustumCulled = false; pasSc.add(pas);
  for (const rt of [bloom.renderTargetBright, ...bloom.renderTargetsHorizontal, ...bloom.renderTargetsVertical]) Object.assign(rt.texture, hafif);
  { const m = bloom.materialHighPassFilter, a = 'vec4 texel = texture2D( tDiffuse, vUv );'; if (!m.fragmentShader.includes(a)) console.error('parlama sınırı takılamadı'); m.fragmentShader = m.fragmentShader.replace(a, a + ' texel.rgb = vec3( texel.r >= 0. ? min( texel.r, 3. ) : 0., texel.g >= 0. ? min( texel.g, 3. ) : 0., texel.b >= 0. ? min( texel.b, 3. ) : 0. );'); m.needsUpdate = true; }
  const PG = bloom.strength * [1, .8, .6, .4, .2].reduce((t, f) => t + f + (1.2 - 2 * f) * bloom.radius, 0);
  // Son renk işlemi: parlama, ton eşleme, kontrast, kenar kararması, hafif renk saçılması ve gren
  const son = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tDiffuse: { value: ana.texture }, p: { value: bloom.renderTargetsHorizontal[0].texture }, pg: { value: PG }, t: { value: 0 }, hiz: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D tDiffuse,p;uniform float t,hiz,pg;varying vec2 u;
vec3 renk(vec3 c){c=vec3(c.r>=0.?min(c.r,60.):0.,c.g>=0.?min(c.g,60.):0.,c.b>=0.?min(c.b,60.):0.);
#ifdef TONE_MAPPING
c=toneMapping(c);
#endif
return clamp(linearToOutputTexel(vec4(c,1.)).rgb,0.,1.);}
void main(){vec2 d=u-.5;float r=dot(d,d);vec2 k=d*r*(.003+hiz*.012);vec3 b=pg>0.?texture2D(p,u).rgb*pg:vec3(0.);vec3 c=renk(vec3(texture2D(tDiffuse,u+k).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-k).b)+b);
c=mix(c,c*c*(3.-2.*c),.28);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c+=(1.-l)*vec3(-.004,.002,.012);c*=1.-r*.62;c+=(fract(sin(dot(u*vec2(1920.,1080.)+t,vec2(12.9898,78.233)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}` });
  const gec = (m, rt) => { pas.material = m; ren.setRenderTarget(rt); ren.render(pasSc, pasK); };
  function parlaCiz() {
    bloom.highPassUniforms.tDiffuse.value = ana.texture; bloom.highPassUniforms.luminosityThreshold.value = bloom.threshold; gec(bloom.materialHighPassFilter, bloom.renderTargetBright); let g = bloom.renderTargetBright;
    for (let i = 0; i < bloom.nMips; i++) { const m = bloom.separableBlurMaterials[i], y = bloom.renderTargetsHorizontal[i], d = bloom.renderTargetsVertical[i]; m.uniforms.colorTexture.value = g.texture; m.uniforms.direction.value = T.UnrealBloomPass.BlurDirectionX; gec(m, y); m.uniforms.colorTexture.value = y.texture; m.uniforms.direction.value = T.UnrealBloomPass.BlurDirectionY; gec(m, d); g = d; }
    const c = bloom.compositeMaterial.uniforms; c.bloomStrength.value = bloom.strength; c.bloomRadius.value = bloom.radius; c.bloomTintColors.value = bloom.bloomTintColors; gec(bloom.compositeMaterial, bloom.renderTargetsHorizontal[0]);
  }
  function ciz() { tazele = 0; ren.setRenderTarget(ana); ren.render(sc, cam); if (bloom.enabled) parlaCiz(); son.uniforms.pg.value = bloom.enabled ? PG : 0; gec(son, null); }
  let W = 1, H = 1, oran = Math.min(devicePixelRatio || 1, mobil ? 1.6 : 2);
  let tazele = 1;
  function boyut() { tazele = 1; W = innerWidth; H = innerHeight; ren.setPixelRatio(oran); ren.setSize(W, H, false); ana.setSize(W * oran | 0, H * oran | 0); { const q = mobil ? .5 : 1; bloom.setSize(W * oran * q, H * oran * q); } cam.aspect = W / H; cam.updateProjectionMatrix(); olc.value = H * oran / (2 * Math.tan(cam.fov * Math.PI / 360)); }
  const olc = { value: 500 };

  // --- Doku pişirme (GPU'da bir kez) ---
  const pisCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pisSc = new T.Scene(), pisQ = new T.Mesh(new T.PlaneGeometry(2, 2)); pisSc.add(pisQ); pisQ.frustumCulled = false;
  const pisMat = (fs, un) => new T.ShaderMaterial({ uniforms: un, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0,1);}', fragmentShader: 'varying vec2 u;' + GURULTU + fs, depthTest: false, toneMapped: false, blending: T.NoBlending });
  function pisir(fs, w, h, un = {}, sar = T.RepeatWrapping, dose = 0) {
    const rt = new T.WebGLRenderTarget(w, h, { wrapS: sar, wrapT: dose ? sar : T.ClampToEdgeWrapping, depthBuffer: false });
    pisQ.material = pisMat(fs, un);
    ren.setRenderTarget(rt); ren.render(pisSc, pisCam); ren.setRenderTarget(null); pisQ.material.dispose(); return rt.texture;
  }
  function kitaDoku() {
    const kw = mobil ? 1024 : 2048, kh = kw / 2, c = document.createElement('canvas'); c.width = kw; c.height = kh; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, kw, kh); x.fillStyle = '#fff'; x.beginPath();
    for (const s of KITALAR.split('\n')) { const a = s.split(' '); // 180. boylamı aşan kıtalar kesilmesin diye boylamı açıp iki kez çiz
      const X = []; let kay = 0; for (let i = 0; i < a.length; i += 2) { if (i) { const d = a[i] - a[i - 2]; if (d > 400) kay -= 720; if (d < -400) kay += 720; } X.push(+a[i] + kay); } const kutup = kay != 0, tasan = Math.max(...X) > 360 ? -720 : Math.min(...X) < -360 ? 720 : 0;
      for (const o of tasan && !kutup ? [0, tasan] : [0]) { X.forEach((b, i) => x[i ? 'lineTo' : 'moveTo']((b + o + 360) / 720 * kw, (180 - a[i * 2 + 1]) / 360 * kh)); x.closePath(); } } x.fill('evenodd');
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
  }
  // Her gezegen türü kendi küçük programıyla çizilir. Hepsi tek programda olunca eski ekran kartlarında derlemesi çok uzun sürüyor
  const GEZ_FS = `uniform sampler2D kita;
void main(){float lo=(u.x-.5)*6.28318,la=(u.y-.5)*3.14159;vec3 p=vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la));vec3 c=vec3(0);float a=0.;
float n=fbm(p*3.),m=fbm(p*9.+4.),ince=fbm(p*26.);
#if TUR == 0
{float k=texture2D(kita,u+(vec2(ince,fbm(p*26.+9.))-.5)*.006).r;
 vec3 deniz=mix(vec3(.09,.15,.18),vec3(.21,.22,.15),smoothstep(.4,.65,m));deniz=mix(deniz,vec3(.34,.27,.13),smoothstep(.56,.72,fbm(p*6.+21.))*.75);
 vec3 kara=mix(vec3(.50,.37,.22),vec3(.33,.25,.19),smoothstep(.35,.62,m));kara=mix(kara,vec3(.24,.23,.20),smoothstep(.5,.7,ince));kara=mix(kara,vec3(.38,.36,.18),smoothstep(.55,.7,n)*.6);
 kara=mix(kara,vec3(.62,.58,.52),smoothstep(1.12,1.3,abs(la)+m*.2));float kiyi=smoothstep(.1,.5,k)*(1.-smoothstep(.5,.9,k));
 c=mix(deniz,kara,smoothstep(.35,.65,k))+kiyi*vec3(.13,.11,.05);a=smoothstep(.5,.8,k)*smoothstep(.56,.70,fbm(p*14.+2.))*smoothstep(.45,.7,fbm(p*60.));}
#elif TUR == 1
{float d0=fbm(p*1.35+vec3(4.,1.,2.));c=vec3(.60,.59,.57)*(.84+.3*m);c=mix(c,vec3(.27,.275,.30)*(.85+.3*ince),smoothstep(.47,.56,d0)*.85);for(int i=0;i<4;i++){float s=i==0?3.2:i==1?7.:i==2?15.:34.;vec3 g=p*s,id=floor(g);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 q=id+vec3(x,y,z);if(h3(q+21.)>.34+float(i)*.06)continue;vec3 o=vec3(h3(q),h3(q+7.),h3(q+13.))*.6+.2;vec3 e=g-q-o;float r=.16+.3*h3(q+3.),w=length(e)/r;c*=1.-.3*(1.-smoothstep(.55,.92,w));c+=.11*smoothstep(.8,1.,w)*(1.-smoothstep(1.,1.3,w));if(i<2&&h3(q+31.)>.55){float a=atan(e.y,e.x+e.z);c+=.16*(1.-smoothstep(1.,3.4,w))*pow(.5+.5*sin(a*9.+h3(q)*30.),3.)*step(1.,w);}}}}
#elif TUR == 2
{c=mix(vec3(.62,.30,.16),vec3(.80,.49,.29),smoothstep(.35,.65,n));c=mix(c,vec3(.33,.17,.12),smoothstep(.52,.68,fbm(p*4.+8.))*.8);c*=.8+.4*ince;float v=abs(p.y+.12+.12*(n-.5)*3.);c*=1.-.5*(1.-smoothstep(.0,.05,v))*smoothstep(.2,.5,p.x+.5);c=mix(c,vec3(.93,.90,.86),smoothstep(1.27,1.36,abs(la)+m*.18));}
#elif TUR == 3
{float w=fbm(p*vec3(2.,5.,2.)+vec3(0,fbm(p*3.)*2.,0));c=mix(vec3(.72,.50,.22),vec3(.95,.84,.56),smoothstep(.3,.7,w));c*=.86+.3*fbm(p*vec3(5.,12.,5.));}
#elif TUR == 4
{float y=p.y*7.+(fbm(p*vec3(3.,9.,3.))-.5)*1.3;float b=.5+.5*sin(y*3.1+sin(y*1.3)*2.);c=mix(vec3(.60,.38,.24),vec3(.92,.83,.70),b);c=mix(c,vec3(.72,.55,.42),fbm(p*vec3(6.,30.,6.)));vec2 g=vec2((lo-.35)*1.,(la+.36)*2.1);float d=length(g);float ang=atan(g.y,g.x)+d*9.;c=mix(c,mix(vec3(.72,.24,.12),vec3(.88,.45,.28),.5+.5*sin(ang*2.+d*20.)),1.-smoothstep(.20,.30,d));}
#elif TUR == 5
{float y=p.y*9.+(fbm(p*vec3(2.,8.,2.))-.5)*.7;c=mix(vec3(.78,.65,.42),vec3(.95,.87,.66),.5+.5*sin(y*2.3+sin(y)));c*=.92+.16*fbm(p*vec3(4.,24.,4.));}
#elif TUR == 6
{float k=fbm(p*1.9+3.3)+.22*(m-.5);float ks=smoothstep(.505,.52,k);vec3 deniz=mix(vec3(.02,.13,.36),vec3(.04,.48,.62),smoothstep(.41,.51,k));vec3 kara=mix(vec3(.13,.42,.16),vec3(.36,.55,.22),smoothstep(.4,.65,m));kara=mix(kara,vec3(.72,.66,.44),smoothstep(.6,.72,fbm(p*5.+11.)));kara=mix(kara,vec3(.92,.94,.96),smoothstep(.66,.74,k+ince*.1));
 c=mix(deniz,kara,ks);c=mix(c,vec3(.93,.88,.7),(1.-smoothstep(.0,.012,abs(k-.512)))*.8);c=mix(c,vec3(.95,.97,1.),smoothstep(1.25,1.36,abs(la)+m*.2));a=ks*smoothstep(.5,.62,fbm(p*16.))*smoothstep(.45,.65,fbm(p*70.));}
#elif TUR == 9
{float y=p.y*5.+(fbm(p*vec3(2.,7.,2.))-.5)*1.1;c=mix(vec3(.10,.22,.62),vec3(.28,.52,.90),.5+.5*sin(y*2.1));c=mix(c,vec3(.80,.90,1.),smoothstep(.62,.78,fbm(p*vec3(3.,22.,3.)+5.))*.7);vec2 g=vec2(lo-.3,(la-.3)*1.9);c=mix(c,vec3(.05,.10,.36),(1.-smoothstep(.14,.24,length(g)))*.85);}
#elif TUR == 10
{c=vec3(.80,.68,.30);c=mix(c,vec3(.58,.38,.16),smoothstep(.35,.65,m));c=mix(c,vec3(.16,.12,.10),smoothstep(.55,.66,n));float v=abs(fbm(p*5.+2.)-.5);a=(1.-smoothstep(.0,.035,v))*smoothstep(.45,.6,n);c=mix(c,vec3(.9,.25,.05),a);}
#elif TUR == 11
{float k=texture2D(kita,u+(vec2(ince,fbm(p*26.+9.))-.5)*.006).r,e=abs(la);
 vec3 deniz=mix(vec3(.02,.10,.30),vec3(.04,.26,.48),smoothstep(.35,.7,m));vec3 kara=mix(vec3(.16,.36,.13),vec3(.34,.46,.20),smoothstep(.35,.65,m));kara=mix(kara,vec3(.76,.62,.38),(1.-smoothstep(.12,.22,abs(e-.42)))*smoothstep(.36,.56,n));
 kara=mix(kara,vec3(.93,.95,.97),smoothstep(1.08,1.2,e+m*.2));c=mix(deniz,kara,smoothstep(.35,.65,k))+smoothstep(.1,.5,k)*(1.-smoothstep(.5,.9,k))*vec3(.0,.12,.12);a=smoothstep(.5,.8,k)*smoothstep(.56,.70,fbm(p*14.+2.))*smoothstep(.45,.7,fbm(p*60.));}
#elif TUR == 12
{float k=fbm(p*vec3(3.,4.,3.)+2.);c=mix(vec3(.20,.13,.19),vec3(.42,.27,.33),smoothstep(.35,.62,k));c=mix(c,vec3(.13,.09,.14),smoothstep(.55,.62,n));c*=.75+.5*ince;vec3 g=abs(fract(p*13.)-.5);float yol=1.-smoothstep(.02,.07,min(g.x,min(g.y,g.z)));a=yol*smoothstep(.46,.60,m)*smoothstep(.40,.62,fbm(p*30.));a=max(a,smoothstep(.60,.72,fbm(p*7.+9.))*smoothstep(.52,.66,fbm(p*48.)));}
#elif TUR == 13
{c=mix(vec3(.17,.11,.10),vec3(.34,.20,.16),smoothstep(.35,.65,m));c=mix(c,vec3(.10,.08,.09),smoothstep(.50,.60,n));c*=.75+.5*ince;float v=abs(fbm(p*3.4+vec3(1.,5.,2.)+.35*m)-.5),z=abs(fbm(p*8.+3.)-.5);a=(1.-smoothstep(.0,.022,v))*smoothstep(.36,.54,m)+.55*(1.-smoothstep(.0,.018,z))*smoothstep(.52,.62,n);a=min(a,1.);c=mix(c,vec3(.95,.30,.06),a);}
#elif TUR == 14
{float k=fbm(p*2.1+vec3(7.,1.,4.))+.2*(m-.5),ks=smoothstep(.49,.52,k);vec3 deniz=mix(vec3(.05,.08,.30),vec3(.16,.26,.62),smoothstep(.36,.5,k));vec3 kara=mix(vec3(.30,.16,.46),vec3(.66,.38,.70),smoothstep(.38,.66,m));kara=mix(kara,vec3(.20,.52,.56),smoothstep(.58,.70,fbm(p*5.+3.)));c=mix(deniz,kara*(.85+.3*ince),ks);float d=abs(fbm(p*6.+n*2.)-.5);a=(1.-smoothstep(.0,.03,d))*(.35+.65*ks)*smoothstep(.35,.6,m)*.8;c=mix(c,vec3(.35,.95,.85),a*.5);}
#elif TUR == 15
{float k=fbm(p*2.3+vec3(3.,8.,1.));c=mix(vec3(.15,.15,.10),vec3(.36,.34,.22),smoothstep(.35,.62,m));c=mix(c,vec3(.09,.09,.08),smoothstep(.5,.62,n));c*=.72+.55*ince;float gol=smoothstep(.55,.585,k+.12*(m-.5));vec3 asit=mix(vec3(.30,.42,.05),vec3(.62,.80,.12),smoothstep(.58,.74,k));c=mix(c,asit,gol);float v=abs(fbm(p*4.2+vec3(2.,1.,6.)+.3*m)-.5);a=(1.-smoothstep(.0,.024,v))*smoothstep(.4,.56,m)*(1.-gol)+gol*smoothstep(.62,.74,k)*.45;a=min(a,1.);c=mix(c,vec3(.72,.95,.12),a*.6);}
#elif TUR == 7
{float w=fbm(p*vec3(2.6,4.2,2.6)+fbm(p*4.)*1.6);a=smoothstep(.50,.80,w)*.85;c=mix(vec3(.55,.42,.24),vec3(.78,.68,.48),smoothstep(.5,.8,w));}
#else
{float w=fbm(p*vec3(3.,5.,3.)+fbm(p*5.)*1.4);a=smoothstep(.52,.74,w)*.9;c=vec3(1.);}
#endif
gl_FragColor=vec4(c,a);}`;
  let kita; const GW = mobil ? 1024 : 2048, GH = GW / 2, gezD = {}, gezFs = tur => `#define TUR ${tur}\n` + GEZ_FS;
  const gezDoku = tur => gezD[tur] ||= pisir(gezFs(tur), GW, GH, { kita: { value: kita } });
  // Aynı dokuyu şerit şerit pişirir. Program arka planda derlenir, menü bu sırada donmaz
  async function gezDokuYavas(tur) {
    if (gezD[tur]) return gezD[tur]; const rt = new T.WebGLRenderTarget(GW, GH, { wrapS: T.RepeatWrapping, depthBuffer: false }), s = new T.Scene(), q = new T.Mesh(pisQ.geometry, pisMat(gezFs(tur), { kita: { value: kita } })), N = 8; q.frustumCulled = false; s.add(q);
    ren.setRenderTarget(rt); const derle = ren.compileAsync(s, pisCam); ren.setRenderTarget(null); await derle; rt.scissorTest = true;
    for (let i = 0; i < N; i++) { rt.scissor.set(0, i * GH / N, GW, GH / N); ren.setRenderTarget(rt); ren.render(s, pisCam); ren.setRenderTarget(null); await new Promise(r => setTimeout(r)); }
    q.material.dispose(); return gezD[tur] = rt.texture;
  }

  const gezegenler = [], zaman = { value: 0 };
  function gezegenYap(g, simdi) { // simdi değilse yüzeyi gezegenPisir verir
    const grup = new T.Group(); grup.position.set(g.x, g.y, -g.r - 78);
    const bos = new T.DataTexture(new Uint8Array(4), 1, 1); bos.needsUpdate = true;
    const mat = new T.ShaderMaterial({
      uniforms: { d: { value: simdi ? gezDoku(g.tur) : bos }, b: { value: simdi && g.bulut ? gezDoku(g.bulut) : bos }, L: { value: GUNES }, t: zaman, w: { value: g.donus }, o: { value: g.bas }, hava: { value: new T.Vector3(...(g.hava || [0, 0, 0])) }, kaba: { value: { 0: 2.2, 1: 2.6, 2: 2.4, 6: 1.6, 10: 2.2, 12: 2, 13: 2.4, 14: 1.6, 15: 2.2 }[g.tur] || .5 }, sehir: { value: { 12: new T.Vector3(1.7, .5, .75), 13: new T.Vector3(3.2, .7, .1), 14: new T.Vector3(.5, 2.6, 2.2), 15: new T.Vector3(1.5, 2.3, .2) }[g.tur] || (g.tur == 0 || g.tur == 10) && new T.Vector3(3.2, .9, .18) || new T.Vector3(2.4, 1.9, 1) }, kirli: { value: g.tur == 0 || g.tur == 10 || g.tur == 13 ? 1 : 0 }, su: { value: { 6: 1 }[g.tur] || 0 } },
      vertexShader: 'varying vec3 n_,v_,yn;void main(){yn=normalize(position);n_=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v_=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform sampler2D d,b;uniform vec3 L,hava,sehir;uniform float t,w,o,kirli,su,kaba;varying vec3 n_,v_,yn;
void main(){vec3 p=normalize(yn);vec2 u=vec2(atan(p.x,p.z)/6.28318+.5,asin(clamp(p.y,-1.,1.))/3.14159+.5);vec2 q=vec2(fract(u.x+o/6.28318-t*w),u.y);vec4 c=texture2D(d,q);vec3 r=pow(c.rgb,vec3(2.2));vec3 lk=vec3(.3,.59,.11);float yuk=dot(c.rgb-texture2D(d,q+vec2(-.0011,.0014)).rgb,lk)+.6*dot(c.rgb-texture2D(d,q+vec2(-.0026,.003)).rgb,lk);r*=clamp(1.-yuk*kaba,.45,1.7);
vec4 bl=texture2D(b,vec2(fract(u.x-t*w*1.5),u.y));float gol=texture2D(b,vec2(fract(u.x-t*w*1.5-.006),u.y+.006)).a;
vec3 n=normalize(n_),v=normalize(v_);float nl=dot(n,L),gun=smoothstep(-.18,.55,nl);r*=1.-.45*gol;r=mix(r,pow(bl.rgb,vec3(2.2)),bl.a);
vec3 h=normalize(L+v);float parlak=pow(clamp(dot(n,h),0.,1.),70.)*su*step(c.r,.2)*step(c.r,c.b)*(1.-bl.a);
vec3 s=r*(gun*mix(1.05,1.75,kirli)+.014)+parlak*vec3(1.4,1.2,.9);s+=c.a*sehir*(1.-smoothstep(-.1,.35,nl)*mix(1.,.55,kirli))*(1.-bl.a*.7);
float f=pow(1.-clamp(dot(n,v),0.,1.),2.6);s+=hava*f*(gun*.75+.03)+hava*exp(-nl*nl*26.)*.07*vec3(1.3,.8,.6);gl_FragColor=vec4(s,1.);}` });
    const kur = new T.Mesh(new T.SphereGeometry(g.r, 96, 64), mat); grup.add(kur);
    if (g.hava) grup.add(new T.Mesh(new T.SphereGeometry(g.r * 1.13, 64, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, uniforms: { L: { value: GUNES }, h: { value: new T.Vector3(...g.hava) } },
      vertexShader: 'varying vec3 n,v;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform vec3 L,h;varying vec3 n,v;void main(){float f=pow(clamp(-dot(n,v)*2.1,0.,1.),2.4);gl_FragColor=vec4(h*f*(smoothstep(-.4,.6,dot(n,L))*.62+.04),1.);}' })));
    if (g.halka) {
      const rg = new T.Mesh(new T.RingGeometry(g.r * 1.3, g.r * 2.25, 128, 1), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { r: { value: g.r } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        fragmentShader: GURULTU + 'uniform float r;varying vec3 p;void main(){float d=length(p.xy)/r;float b=n3(vec3(d*38.,0,0))*.6+n3(vec3(d*140.,3.,0))*.4;float a=smoothstep(1.3,1.36,d)*(1.-smoothstep(2.18,2.25,d))*(.25+.75*b);a*=1.-.9*smoothstep(1.86,1.88,d)*(1.-smoothstep(1.93,1.95,d));gl_FragColor=vec4(mix(vec3(.45,.35,.22),vec3(.95,.85,.66),b)*.8,a*.85);}' }));
      rg.rotation.set(-1.02, .28, 0); grup.add(rg);
    }
    sc.add(grup); gezegenler.push({ ...g, grup, mat, tut: grup.position.clone() });
  }

  // --- Arka plan ---
  let bulutsu;
  function arkaplan() {
    const doku = pisir(`vec4 bul(vec2 u){vec3 p=vec3(u*3.2,2.);float a=fbm(p+fbm(p*1.7)*1.8),b=fbm(p*1.6+9.+a),t=fbm(p*5.+3.);float y=smoothstep(.42,.85,a);
vec3 c=vec3(.13,.16,.26)*y+vec3(.34,.17,.12)*smoothstep(.5,.85,b)*y+vec3(.05,.13,.15)*smoothstep(.55,.8,fbm(p*.9+30.));c+=vec3(.20,.05,.16)*smoothstep(.52,.8,fbm(p*1.3+50.))*y;float bant=exp(-pow((u.y-.5-.13*sin(u.x*6.283))*5.,2.));c+=vec3(.16,.14,.17)*bant*fbm(p*3.+8.)*1.5;c*=1.-.55*smoothstep(.5,.72,fbm(p*4.+70.))*bant;c*=.55+.9*t;return vec4(c,a);}
// kenarlar birbirine karışsın ki döşeme izi görünmesin
void main(){vec2 w=smoothstep(.55,1.,u);gl_FragColor=mix(mix(bul(u),bul(u-vec2(1,0)),w.x),mix(bul(u-vec2(0,1)),bul(u-1.),w.x),w.y);}`, 1024, 1024, {}, T.RepeatWrapping, 1);
    bulutsu = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ depthWrite: false, uniforms: { d: { value: doku }, k: { value: new T.Vector2() }, en: { value: 1 }, tint: { value: new T.Vector3() } },
      vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D d;uniform vec2 k;uniform float en;uniform vec3 tint;varying vec2 u;void main(){vec2 q=u*vec2(en,1.)*.62+k;vec4 c=texture2D(d,q),e=texture2D(d,q*1.9+k*.7+.3);vec3 r=pow(c.rgb,vec3(1.7))*1.05+tint*pow(e.a,2.6)*2.2;gl_FragColor=vec4(r+vec3(.0016,.0018,.003),1.);}' }));
    bulutsu.renderOrder = -10; bulutsu.frustumCulled = false; sc.add(bulutsu);
    const n = 4200, pos = new Float32Array(n * 3), r = new Float32Array(n * 4), B = 2600;
    for (let i = 0; i < n; i++) { const z = -140 - Math.pow(Math.random(), .7) * 1500; pos.set([Math.random() * B, Math.random() * B, z], i * 3); const s = Math.pow(Math.random(), 9), t = Math.random(), k = .35 + Math.random() * .6 + s * 3; r.set([k * (t > .7 ? 1 : .75), k * .85, k * (t < .5 ? 1.15 : .7), 1.1 + s * 3.4], i * 4); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('r', new T.BufferAttribute(r, 4));
    const y = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: zaman, dp: { value: oran } },
      vertexShader: `attribute vec4 r;uniform float t,dp;varying vec3 c;void main(){vec3 p=position;p.xy=mod(p.xy-cameraPosition.xy,${B}.)-${B / 2}.+cameraPosition.xy;c=r.rgb*(.8+.35*sin(t*1.7+position.x));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=r.a*dp*2.6;}`,
      fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float k=max(0.,1.-d);gl_FragColor=vec4(min(c*(exp(-d*d*17.)+.07*k*k*k),vec3(.86)),1.);}' })); y.frustumCulled = false; sc.add(y);
  }

  // Yakın toz, hız hissi verir
  function toz() {
    const n = 420, B = 420, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([Math.random() * B, Math.random() * B, -70 + Math.random() * 90], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { olc }, vertexShader: `uniform float olc;varying float a;void main(){vec3 p=position;p.xy=mod(p.xy-cameraPosition.xy,${B}.)-${B / 2}.+cameraPosition.xy;vec4 m=viewMatrix*vec4(p,1.);a=.16+.3*fract(position.x*7.3);gl_Position=projectionMatrix*m;gl_PointSize=max(1.,.55*olc/-m.z);}`, fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.75,.72,.66)*a*max(0.,1.-d),1.);}' })); m.frustumCulled = false; sc.add(m);
  }
  // Motorların arkasında kalan ışık şeridi
  const IZ = 46, IN = 16, izP = new Float32Array(IZ * IN * 2 * 3), izC = new Float32Array(IZ * IN * 2 * 3), izG = new T.BufferGeometry(); { izG.setAttribute('position', new T.BufferAttribute(izP, 3).setUsage(T.DynamicDrawUsage)); izG.setAttribute('color', new T.BufferAttribute(izC, 3).setUsage(T.DynamicDrawUsage)); izG.setAttribute('e', new T.BufferAttribute(Float32Array.from({ length: IZ * IN * 2 }, (_, i) => i % 2 ? 1 : -1), 1)); const ix = []; for (let s = 0; s < IZ; s++) for (let i = 0; i < IN - 1; i++) { const a = (s * IN + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } izG.setIndex(ix); const m = new T.Mesh(izG, new T.ShaderMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec3 color;attribute float e;varying vec3 c;varying float y;void main(){c=color;y=e;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c;varying float y;void main(){float g=1.-y*y,l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*g*1.25+vec3(min(l*l*.55,.9))*exp(-y*y*26.),1.);}' })); m.frustumCulled = false; m.renderOrder = 4; sc.add(m); }
  function izCiz(L) { // L: [{iz:[x,y,...], w, r,g,b}]
    let s = 0; for (const o of L) { if (s >= IZ) break; const n = o.iz.length / 2; if (n < 2) continue; for (let i = 0; i < IN; i++) { const j = Math.min(i, n - 1) * 2, k = Math.max(0, j - 2), l = Math.min((n - 1) * 2, j + 2), x = o.iz[j], y = o.iz[j + 1]; let dx = o.iz[l] - o.iz[k], dy = o.iz[l + 1] - o.iz[k + 1]; const u = Math.hypot(dx, dy) || 1, f = 1 - i / (IN - 1), w = o.w * (.08 + .92 * f), q = (s * IN + i) * 6, p = i >= n ? 0 : f * f * .55; dx *= w / u; dy *= w / u; izP[q] = x - dy; izP[q + 1] = y + dx; izP[q + 2] = -.8; izP[q + 3] = x + dy; izP[q + 4] = y - dx; izP[q + 5] = -.8; for (let v = 0; v < 2; v++) { izC[q + v * 3] = o.r * p; izC[q + v * 3 + 1] = o.g * p; izC[q + v * 3 + 2] = o.b * p; } } s++; }
    izC.fill(0, s * IN * 6); izG.attributes.position.needsUpdate = izG.attributes.color.needsUpdate = true;
  }
  // --- Özel yerler: Güneş, kara delik, kuyruklu yıldız, gaz bulutu ---
  const ozelYer = [];
  function duzlem(x, y, z, w, h, fs, un = {}, uz = 1500) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: un.kari ? T.NormalBlending : T.AdditiveBlending, uniforms: { t: zaman, ...un }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;' + GURULTU + fs })); m.position.set(x, y, z); sc.add(m); ozelYer.push({ m, uz }); return m; }
  let kuyrukM, kuyrukT;
  function ozelKur() {
    const g = GUNES_YER, k = KARADELIK;
    const gm = new T.Mesh(new T.SphereGeometry(g.r, 80, 56), new T.ShaderMaterial({ uniforms: { t: zaman }, vertexShader: 'varying vec3 n,v,p;void main(){p=normalize(position);n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GURULTU + 'uniform float t;varying vec3 n,v,p;void main(){float a=fbm(p*5.+vec3(t*.05,0.,t*.03)),b=fbm(p*14.+a*3.-t*.06);float m=clamp(dot(n,v),0.,1.);vec3 c=mix(vec3(.62,.10,.01),vec3(1.5,.62,.13),smoothstep(.3,.62,a*.5+b*.55));c=mix(c,vec3(.16,.02,.004),smoothstep(.6,.72,fbm(p*3.+4.)));c=pow(c*.82,vec3(1.18))*(.34+.62*m);float g=n3(p*46.+a*4.)*.5+n3(p*90.)*.5;c*=.74+.5*g;gl_FragColor=vec4(c,1.);}' })); gm.position.set(g.x, g.y, -g.r - 90); sc.add(gm); ozelYer.push({ m: gm, uz: 1700 });
    duzlem(g.x, g.y, -g.r - 100, g.r * 5.4, g.r * 5.4, 'void main(){float d=length(u),a=atan(u.y,u.x);float i=fbm(vec3(cos(a)*3.,sin(a)*3.,d*3.-t*.12));float k=smoothstep(1.,.36,d);gl_FragColor=vec4(vec3(.62,.21,.04)*k*k*(.2+i*1.1),1.);}', {}, 1900);
    // Kara delik: önden geçen eğik disk, arkasından bükülen ışık, ortada tam karanlık
    duzlem(k.x, k.y, -70, k.r * 5.2, k.r * 5.2, `vec3 isi(float r,float a,float h){float don=a+2.6/(r+.1)-t*.5;float n=fbm(vec3(cos(don)*2.2,sin(don)*2.2,r*11.));vec3 c=mix(vec3(1.35,.92,.55),vec3(.8,.26,.07),smoothstep(.22,.5,r));c=mix(c,vec3(.3,.13,.42),smoothstep(.48,.9,r));return c*pow(n*1.5,2.)*h;}
void main(){float cs=.93,sn=.36;vec2 p=mat2(cs,-sn,sn,cs)*u;float d=length(p),R=.19;vec2 q=vec2(p.x,p.y*3.4);float e=length(q),a=atan(q.y,q.x);float onde=smoothstep(.015,-.03,p.y+.035-.035*smoothstep(.2,.32,abs(p.x)));float hiz=1.+.6*p.x/max(d,.05);float on=smoothstep(.235,.27,e)*smoothstep(.95,.35,e);vec3 disk=isi(e,a,hiz)*on;
float ust=exp(-pow((d-R*1.38)*17.,2.))*(.55+.45*smoothstep(-.2,.25,p.y));vec3 bukuk=isi(d*1.25,atan(p.y,p.x)*.5,hiz)*ust*1.15;float foton=exp(-pow((d-R*1.06)*95.,2.));bukuk+=vec3(1.1,.75,.45)*foton*(.6+.4*hiz)*.8;
float ic=1.-smoothstep(R*.985,R*1.02,d);disk*=.62;bukuk*=.62;float da=clamp(dot(disk,vec3(.8)),0.,1.);vec3 r=mix(bukuk*(1.-ic),disk,da*mix(1.-ic,1.,onde));
r+=vec3(.35,.16,.07)*exp(-d*3.4)*.35*(1.-ic);float al=max(ic,clamp(dot(r,vec3(.7)),0.,1.)),kn=smoothstep(1.,.78,length(u));gl_FragColor=vec4(min(r,vec3(1.1))*kn,al*kn);}`, { kari: { value: 1 } }, 1500);
    kuyrukM = new T.Group(); kuyrukM.cek = new T.Group(); kuyrukM.add(kuyrukM.cek); sc.add(kuyrukM);
    kuyrukT = duzlem(0, 0, -40, 980, 420, 'void main(){float x=.5+.5*u.x,k=1.-x;float g=0.;for(int i=0;i<2;i++){float f=float(i);float y=u.y-(f-.35)*.34*k*k;float en=mix(.075,.12+.34*f,k);float n=fbm(vec3(u.x*(5.-f*2.)+t*(1.1-f*.5),y*(16.-f*8.),t*.08+f*7.));g+=exp(-pow(y/en,2.)*1.6)*pow(clamp(x*1.06,0.,1.),2.2+f)*(.12+n*n*2.)*(1.-f*.35);}g*=smoothstep(1.,.93,x);float b=exp(-dot(vec2((u.x-.86)*2.33,u.y),vec2((u.x-.86)*2.33,u.y))*34.);gl_FragColor=vec4(mix(vec3(.12,.36,.8),vec3(.62,.95,1.1),x*x)*g*.8+vec3(.4,.8,1.)*b*.32,1.)*smoothstep(1.,.9,abs(u.x))*smoothstep(1.,.8,abs(u.y));}', {}, 1600);
    // Kara Bulutsu: içinden geçilen gaz katmanları
    const b = BOLGELER[2], f = 'uniform vec3 c;uniform float s;void main(){float d=length(u);float n=fbm(vec3(u*1.7+s,t*.02+s));gl_FragColor=vec4(c*smoothstep(1.,.15,d)*smoothstep(.34,.78,n)*1.3,1.);}'; for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * b.r, w = 260 + Math.random() * 380; duzlem(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, -170 + Math.random() * 150, w, w, f, { s: { value: i * 7.7 }, c: { value: [new T.Vector3(.34, .08, .5), new T.Vector3(.1, .14, .5), new T.Vector3(.5, .07, .28)][i % 3] } }, 900); }
    const m = MADENLER[2]; for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, r = Math.random() * m.r; duzlem(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, -150, 420, 420, f, { s: { value: i * 3.3 }, c: { value: new T.Vector3(.05, .2, .18) } }, 1000); }
    // Kızıl Kuşak kristalleri
    serpinti(BOLGELER[0].x, BOLGELER[0].y, BOLGELER[0].r, 110, 1.6, 8, '#ff3a3a', -70, -10, { geo: kristalGeo(), parla: '#a01014' });
  }
  // --- Parçacıklar ---
  const gazD = pisir('void main(){vec2 h=floor(u*2.),q=fract(u*2.)*2.-1.;float s=h.x+h.y*2.;vec3 p=vec3(q*1.5+s*9.,s*3.7);float w=fbm(p*1.2+3.),n=fbm(p*1.9+w*1.7),d=length(q)*(1.+(n-.45)*.8);float a=smoothstep(.96,.2,d);gl_FragColor=vec4(a*smoothstep(.2,.7,n),a*n,n,1.);}', 256, 256, {}, T.ClampToEdgeWrapping, 1);
  function havuz(N, ekle) {
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 4), siz = new Float32Array(N), P = Array.from({ length: N }, () => ({ o: 0 })); let i = 0;
    const g = new T.BufferGeometry(), a = new T.BufferAttribute(pos, 3), b = new T.BufferAttribute(col, 4), s = new T.BufferAttribute(siz, 1); for (const q of [a, b, s]) q.setUsage(T.DynamicDrawUsage); g.setAttribute('position', a); g.setAttribute('c', b); g.setAttribute('s', s);
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: ekle ? T.AdditiveBlending : T.NormalBlending, uniforms: { olc, g: { value: gazD } },
      vertexShader: 'attribute vec4 c;attribute float s;uniform float olc;varying vec4 v;varying vec4 k;void main(){v=c;float h=fract(sin(float(gl_VertexID)*12.9898)*43758.5),r=h*6.283+(1.-c.a)*(h-.5)*1.6;k=vec4(cos(r),sin(r),floor(fract(h*37.)*4.),s<0.?0.:smoothstep(1.1,3.2,s));vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=abs(s)*olc/-m.z;}',
      fragmentShader: 'uniform sampler2D g;varying vec4 v;varying vec4 k;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),y=pow(max(0.,1.-d),1.8);p=mat2(k.x,k.y,-k.y,k.x)*p;vec2 h=vec2(mod(k.z,2.),floor(k.z*.5));vec3 t=texture2D(g,(clamp(p,-.97,.97)*.5+.5+h)*.5).rgb*step(d,1.);' + (ekle ? 'float a=mix(y,t.r*1.15,k.w);vec3 c=v.rgb*a*v.a;c+=vec3(1.,.8,.55)*dot(c,vec3(.33))*t.r*t.r*k.w*.7;gl_FragColor=vec4(c,1.);}' : 'gl_FragColor=vec4(v.rgb*mix(1.,.45+t.b*1.3,k.w),v.a*mix(pow(max(0.,1.-d),1.1),min(1.,t.g*1.7),k.w));}') }));
    m.frustumCulled = false; m.renderOrder = ekle ? 6 : 5; sc.add(m);
    return {
      at(x, y, z, vx, vy, vz, omur, s0, s1, r, gg, bb, al = 1, sur = 1) { const p = P[i = (i + 1) % N]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.o = p.m = omur; p.s0 = s0; p.s1 = s1; p.r = r; p.g = gg; p.b = bb; p.a = al; p.d = sur; },
      gun(dt) { for (let j = 0; j < N; j++) { const p = P[j]; if (p.o <= 0) { siz[j] = 0; continue; } p.o -= dt; const k = Math.max(0, p.o / p.m), e = Math.exp(-p.d * dt); p.vx *= e; p.vy *= e; p.vz *= e; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const q = j * 3, w = j * 4; pos[q] = p.x; pos[q + 1] = p.y; pos[q + 2] = p.z; col[w] = p.r; col[w + 1] = p.g; col[w + 2] = p.b; col[w + 3] = p.a * k; siz[j] = k > 0 ? p.s1 + (p.s0 - p.s1) * k : 0; } a.needsUpdate = b.needsUpdate = s.needsUpdate = true; },
      sil() { for (const p of P) p.o = 0; }
    };
  }
  const ates = havuz(3600, 1), duman = havuz(700, 0);
  const halkalar = Array.from({ length: 12 }, () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, c: { value: new T.Vector3(1, 1, 1) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;uniform vec3 c;varying vec2 u;void main(){float d=length(u),e=mix(60.,26.,k);float a=exp(-pow((d-.93)*e,2.))+.16*pow(clamp(d,0.,1.),6.)*(1.-smoothstep(.9,.98,d));gl_FragColor=vec4(c*a*k*k*1.7,1.);}' })); m.visible = false; m.o = 0; sc.add(m); return m; });
  const kabuk = Array.from({ length: 14 }, () => { const m = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, d: { value: 0 }, b: { value: 5 }, h: { value: new T.Vector3(1, 0, 0) } }, vertexShader: 'varying vec3 n,v,q;void main(){q=normalize(position);n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float k,d,b;uniform vec3 h;varying vec3 n,v,q;float alti(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.866)),p.x);}void main(){float f=pow(1.-min(abs(dot(n,v)),1.),2.2),c=clamp(dot(q,h),-1.,1.),y=pow(max(c,0.),5.),u=acos(c);vec2 p=q.xy*b,r=vec2(1.,1.732),A=mod(p,r)-r*.5,B=mod(p-r*.5,r)-r*.5;float t=alti(dot(A,A)<dot(B,B)?A:B),w=fwidth(p.x)+.02,cizgi=smoothstep(.42-w,.5,t)*(1.-smoothstep(.35,.8,w));float dalga=exp(-pow((u-d*3.2)*5.,2.))*(1.-d);gl_FragColor=vec4(vec3(.35,.85,1.25)*(f*.2+y*.3+cizgi*(y*.7+dalga*.75)+dalga*.16)*k*.8,1.);}' })); m.visible = false; m.o = 0; sc.add(m); return m; });
  // Patlamadan savrulan gerçek gövde ve kaya parçaları
  const boyR = g => (g.boundingSphere || g.computeBoundingSphere(), g.boundingSphere.radius);
  const surudeki = (ad, n) => { const h = Modeller.parca(ad), m = new T.InstancedMesh(h.geo, h.mat, n); m.frustumCulled = false; m.count = 0; m.olc = 1 / boyR(h.geo); sc.add(m); return m; };
  const COP = [], copP = Array.from({ length: 160 }, () => ({ o: 0 })); let copI = 0;
  const cizgiler = []; // hızla uçan kıvılcım çizgileri
  const cizgi = (x, y, vx, vy, o, en, c, d = 2.4) => { if (cizgiler.length < 260) cizgiler.push({ x, y, vx, vy, o, m: o, en, c, d }); };
  const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), E = new T.Euler();

  // Yavaş yanıp sönen uyarı ışıkları, modelin gerçek uçlarına konur
  const fenerMat = {};
  function fener(g, adet, renk) {
    const N = [], v = new T.Vector3(); g.updateMatrixWorld(true); const ters = g.matrixWorld.clone().invert(), uc = Array.from({ length: adet }, () => ({ k: -1e9, p: [0, 0, 0] })), A = uc.map((_, i) => .4 + i * 2 * Math.PI / adet);
    g.traverse(o => { const p = o.isMesh && o.geometry?.attributes.position; if (!p || o.material?.blending == T.AdditiveBlending) return; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(ters); uc.forEach((u, n) => { const k = v.x * Math.cos(A[n]) + v.y * Math.sin(A[n]); if (k > u.k) { u.k = k; u.p = [v.x, v.y, v.z + .8]; } }); } });
    uc.forEach(u => N.push(...u.p)); const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array(N), 3)); q.setAttribute('f', new T.BufferAttribute(Float32Array.from(uc, (_, i) => i / adet), 1));
    const m = new T.Points(q, fenerMat[renk] ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: zaman, olc, c: { value: new T.Color(renk) } }, vertexShader: 'attribute float f;uniform float t,olc;varying float a;void main(){float s=.5+.5*sin(t*2.1+f*6.283);a=.12+.88*s*s*s;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=4.6*olc/-m.z;}', fragmentShader: 'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.,g=max(0.,1.-d);gl_FragColor=vec4((c*g*g*1.3+vec3(1.)*smoothstep(.75,.95,g))*a,1.);}' })); m.frustumCulled = false; g.add(m);
  }

  // --- Mermiler ---
  const MERMI = 900, merT = new T.InstancedBufferAttribute(new Float32Array(MERMI), 1), merG = new T.PlaneGeometry(2, 2); merG.setAttribute('tip', merT); // tip: 0 iz mermisi, 1 ışın, 2 küre, 3 alev
  const mer = new T.InstancedMesh(merG, new T.ShaderMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, side: T.DoubleSide, uniforms: { t: zaman, g: { value: gazD } },
    vertexShader: 'attribute float tip;varying vec2 u;varying vec3 c;varying float k;void main(){u=position.xy;k=tip;c=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t;uniform sampler2D g;varying vec2 u;varying vec3 c;varying float k;void main(){float l=max(c.r,max(c.g,c.b)),x=u.x*.5+.5;vec3 r;
if(k<.5){float w=mix(.18,1.,smoothstep(0.,.8,x)),y=u.y/w,e=smoothstep(0.,.7,x)*(1.-smoothstep(.8,1.,x+y*y*.08));r=(c*exp(-y*y*6.)*.85+vec3(l*.8)*exp(-y*y*46.))*e;}
else if(k<1.5){float y=u.y,e=smoothstep(1.,.86,abs(u.x)),n=.8+.35*texture2D(g,vec2(fract(x*.5-t*1.7),.25)).b;r=(c*exp(-y*y*9.)*.6+vec3(l*.85)*exp(-y*y*70.))*e*n;}
else if(k<2.5){float d=length(u),a=atan(u.y,u.x),s=.6+.4*sin(a*3.+d*9.-t*11.);r=c*exp(-d*d*9.)*.9+c*s*exp(-pow((d-.36)*8.,2.))*.6+vec3(l)*exp(-d*d*42.);r*=smoothstep(1.,.7,d);}
else{float w=mix(.1,.8,pow(x,.6)),y=u.y/w,n=texture2D(g,vec2(fract(x*.4+t*1.9),.25+u.y*.2)).b;r=mix(vec3(1.2,.28,.05),vec3(1.5,1.1,.7),x*x)*exp(-y*y*4.)*pow(x,1.3)*(.4+n)*l;}
gl_FragColor=vec4(min(r,vec3(3.)),1.);}` }), MERMI); mer.frustumCulled = false; mer.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MERMI * 3), 3); mer.renderOrder = 7; sc.add(mer);
  const FUZE = {};
  const simsekler = []; function simsek(x1, y1, x2, y2, c) { const n = Math.max(2, Math.hypot(x2 - x1, y2 - y1) / 9 | 0); let px = x1, py = y1; for (let i = 1; i <= n; i++) { const f = i / n, s = i == n ? 0 : 5, x = x1 + (x2 - x1) * f + R(s), y = y1 + (y2 - y1) * f + R(s); simsekler.push({ px, py, x, y, c, o: .13 }); px = x; py = y; } }
  let isinV = null, merN = 0;
  function serit(x, y, a, boy, en, r, g, b, tip) { if (merN >= MERMI) return; Q.setFromAxisAngle(V.set(0, 0, 1), a); mer.setMatrixAt(merN, M.compose(V.set(x, y, .4), Q, S.set(boy / 2, en / 2, 1))); mer.instanceColor.setXYZ(merN, r, g, b); merT.array[merN++] = tip; }
  function mermiCiz(L, dt = .016) {
    merN = 0; for (const k in FUZE) FUZE[k].count = 0;
    const ark = Math.min(1, 26 / (simsekler.length + 1)); for (let i = simsekler.length - 1; i >= 0; i--) { const s = simsekler[i]; if ((s.o -= dt) <= 0) { simsekler.splice(i, 1); continue; } const k = Math.min(1, s.o / .1), dx = s.x - s.px, dy = s.y - s.py, c = s.c.map(q => Math.min(1.1, q * .24) * k * ark); serit((s.x + s.px) / 2, (s.y + s.py) / 2, Math.atan2(dy, dx), Math.hypot(dx, dy) * 1.14 + .6, 2.6 * (s.en || 1), ...c, 1); }
    if (isinV) { const { x, y, a, boy, c: [r, g, b] } = isinV, q = .9 + Math.random() * .2; serit(x + Math.cos(a) * boy / 2, y + Math.sin(a) * boy / 2, a, boy * 1.04, 3.4 * q, r, g, b, 1); serit(x, y, 0, 6 * q, 6 * q, r * .8, g * .8, b * .8, 2); serit(x + Math.cos(a) * boy, y + Math.sin(a) * boy, 0, 8 * q, 8 * q, r * .9, g * .9, b * .9, 2); }
    for (const b of L) { const w = b.w, co = Math.cos(b.a), si = Math.sin(b.a); if (w.alev) continue;
      if (w.govde3) { const m = FUZE[w.govde3], r = Math.max(1.7, w.boy * .5), s = r * m.olc; if (m.count < 24) { E.set(b.o * 3, 0, 0); m.setMatrixAt(m.count++, M.compose(V.set(b.x, b.y, 0), Q.setFromAxisAngle(V.set(0, 0, 1), b.a).multiply(new T.Quaternion().setFromEuler(E)), S.set(s, s, s)).setPosition(b.x, b.y, 0)); } const u = r * (2.1 + Math.random() * .5); serit(b.x - co * (r + u * .42), b.y - si * (r + u * .42), b.a, u, r * 1.1, .9, .9, .9, 3); continue; }
      const c = w.renk.map(q => Math.min(2.2, q * q * .2 + q * .1)); if (w.boy / w.en < 6) { const e = w.en * 4.6; serit(b.x - co * w.boy * .9, b.y - si * w.boy * .9, b.a, w.boy * 2.2, w.en * 2.6, c[0] * .5, c[1] * .5, c[2] * .5, 0); serit(b.x, b.y, 0, e, e, ...c, 2); } else serit(b.x - co * w.boy * .55, b.y - si * w.boy * .55, b.a, w.boy * 1.5, Math.min(2.4, w.en * 4.4), ...(w.boy > 10 ? c.map(q => q * .6) : c), 0); }
    for (const c of cizgiler) { const v = Math.hypot(c.vx, c.vy), k = Math.min(1, c.o / c.m * 1.6), u = Math.min(9, v * .075 + .6); serit(c.x, c.y, Math.atan2(c.vy, c.vx), u, c.en, c.c[0] * k, c.c[1] * k, c.c[2] * k, 0); }
    mer.count = merN; mer.instanceMatrix.needsUpdate = mer.instanceColor.needsUpdate = merT.needsUpdate = true; for (const k in FUZE) FUZE[k].instanceMatrix.needsUpdate = true;
  }
  function isinCiz(x, y, a, boy, renk = [3.4, .5, .9]) { isinV = boy > 0 ? { x, y, a, boy, c: renk.map(v => v * .32) } : null; }
  // --- Asteroit ve Dünya çöpü ---
  const sabit = [];
  function serpinti(cx, cy, R, n, r0, r1, renk, z0, z1, { ic = 0, tur = ['kaya1', 'kaya2', 'kaya3'], parla, geo } = {}) {
    const kac = Math.ceil(n / (geo ? 1 : tur.length)); (geo ? [geo] : tur).forEach(ad => {
      const h = geo ? { geo } : Modeller.parca(ad), kaya = !geo && /kaya|buz/.test(ad); let mat = h.mat;
      if (geo) mat = new T.MeshStandardMaterial({ color: renk, emissive: parla, emissiveIntensity: .75, roughness: .16, metalness: .1, flatShading: true });
      else if (kaya) { mat = h.mat.clone(); mat.color.set(renk).multiplyScalar(ad == 'buz' ? 1 : 1.55); const f = new T.Color(parla || 0); mat.onBeforeCompile = q => { h.mat.onBeforeCompile(q); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(${f.r.toFixed(3)},${f.g.toFixed(3)},${f.b.toFixed(3)})*texture2D(roughnessMap,vRoughnessMapUv).r;`); }; mat.customProgramCacheKey = () => 'kaya' + (parla || ''); }
      const m = new T.InstancedMesh(h.geo, mat, kac), P = [], olc_ = 1 / boyR(h.geo); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(kac * 3).fill(1), 3);
      for (let i = 0; i < kac; i++) { const a = Math.random() * TAU, d = ic + (R - ic) * Math.sqrt(Math.random()), s = r0 + (r1 - r0) * Math.pow(Math.random(), 3), e = kaya ? 1 + Math.random() * .5 : 1; P.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, z: z0 + (z1 - z0) * Math.random() - s, s: s * olc_ * 1.12, e, r: s * e, a: Math.random() * 6, b: Math.random() * 6, h: (Math.random() - .5) * (kaya ? .3 : .6), t: .72 + Math.random() * .5 }); }
      m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; sc.add(m); sabit.push({ m, P, cx, cy, R: R + 400 });
    });
  }
  function kristalGeo() { // yan yana büyümüş altıgen kristaller
    const p = [], q = new T.Vector3(), o = new T.Object3D(); for (let i = 0; i < 6; i++) { const b = i ? .45 + ((i * 37) % 10) * .05 : 1.1, r = i ? .1 + (i % 3) * .035 : .2, g = new T.CylinderGeometry(r, r * .7, b * 1.3, 6, 1).toNonIndexed(), u = new T.ConeGeometry(r, r * 2.4, 6, 1).toNonIndexed(); u.translate(0, b * .65 + r * 1.2, 0); o.rotation.set(i ? .55 : 0, i * 1.15, 0, 'YXZ'); o.position.set(0, -.35, 0); o.updateMatrix(); for (const k of [g, u]) { k.applyMatrix4(o.matrix); p.push(...k.attributes.position.array); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); return g;
  }

  const HURDA = ['levha', 'kiris', 'tank', 'gunes', 'nozul', 'modul'];
  function kur() { // menüde görünenler
    kita = kitaDoku(); arkaplan(); toz(); for (const g of GEZEGENLER) gezegenYap(g, g.id == 'dunya'); ozelKur(); serpinti(0, 0, 330, 300, 1.3, 6.5, '', -55, -9, { ic: 60, tur: HURDA });
  }
  async function gezegenPisir() { // menüde görünmeyen gezegenler, menü açıkken
    for (const { tur, bulut, mat } of gezegenler) { mat.uniforms.d.value = await gezDokuYavas(tur); if (bulut) mat.uniforms.b.value = await gezDokuYavas(bulut); }
  }
  function tamamla() { // modellerin hepsi inince
    COP.push(...['levha', 'modul', 'kiris', 'nozul', 'kaya2'].map(ad => surudeki(ad, 44))); for (const k of ['fuze', 'torpido', 'nukleer', 'tekillik']) { OZEL[k].govde3 = k; FUZE[k] = surudeki(k, 24); }
    { const h = Modeller.parca('buz'), c = new T.Mesh(h.geo, h.mat.clone()); c.material.emissive.set('#1d5a80'); c.material.emissiveIntensity = .35; c.scale.set(28, 22, 22); c.castShadow = true; kuyrukM.cek.add(c); }
    const [k, e, b] = BOLGELER; serpinti(k.x, k.y, k.r, 420, 2, 26, '#8a4634', -130, -14, { parla: '#ff3a14' }); serpinti(e.x, e.y, e.r, 340, 2, 22, '#94897a', -130, -14); serpinti(b.x, b.y, b.r, 380, 2, 24, '#5a4a6c', -130, -14, { parla: '#8a4aff' });
    for (const m of MADENLER) if (m.enkaz) serpinti(m.x, m.y, m.r, 210, 1, 8, '', -110, -14, { tur: HURDA }); else serpinti(m.x, m.y, m.r, 240, 1, 15, m.zengin ? '#cfe6f2' : '#8a7f72', -120, -16, m.zengin ? { tur: ['buz', 'buz', 'kaya3'], parla: '#1c6f9a' } : {}); serpinti(SIGINAK.x, SIGINAK.y, 260, 130, 2, 16, '#6f655a', -110, -14, { ic: 22 });
  }

  const girdapG = new T.PlaneGeometry(9, 9);
  function girdap() { return new T.Mesh(girdapG, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: zaman }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: GURULTU + `uniform float t;varying vec2 u;void main(){float d=length(u),a=atan(u.y,u.x),R=.2,g=a+1.3/(d+.08)+t*3.2;float n=fbm(vec3(cos(g)*2.,sin(g)*2.,d*6.-t*.4)),k=pow(.5+.5*sin(g*2.),2.);float s=smoothstep(R,R*1.35,d)*smoothstep(1.,.3,d);vec3 c=mix(vec3(1.2,.75,1.5),vec3(.45,.12,1.1),smoothstep(R,.55,d))*pow(n*1.5,2.)*(.35+k)*s;c+=vec3(1.1,.7,1.5)*exp(-pow((d-R*1.05)*42.,2.));float ic=1.-smoothstep(R*.96,R*1.02,d);c*=1.-ic;float al=max(ic,clamp(dot(c,vec3(.6)),0.,1.));gl_FragColor=vec4(c,al);}` })); }

  // --- Efekt kısayolları ---
  const R = (a = 1) => (Math.random() - .5) * 2 * a;
  let sarsinti = 0;
  function halka(x, y, r, c, sure = .7) { const m = halkalar.reduce((a, b) => a.o < b.o ? a : b); m.position.set(x, y, 1); m.o = m.m0 = sure; m.r = r; m.material.uniforms.c.value.set(...c); m.visible = true; }
  const sirada = [];
  function patla(x, y, b, renk = [3, 1.5, .5], tas) {
    if (b > 7) for (let i = 0; i < Math.min(8, b * .45); i++) sirada.push({ o: .1 + i * .1 + Math.random() * .1, x: x + R(b * .9), y: y + R(b * .9), b: b * (.2 + Math.random() * .25), renk, tas });
    const u = tas ? .35 : 1, [r, g, m] = renk.map(q => q / 3);
    ates.at(x, y, 3, 0, 0, 0, .16, -b * 4.4, -b * 2, .95 * u, .66 * u, .4 * u); ates.at(x, y, 2, 0, 0, 0, .9, -b * 7, -b * 3, r * .22 * u, g * .17 * u, m * .2 * u);
    for (let i = 0; i < 14 + b * 1.2; i++) { const a = Math.random() * TAU, d = Math.random(), v = (.3 + d) * b * 2; duman.at(x + Math.cos(a) * d * b * .5, y + Math.sin(a) * d * b * .5, R(2), Math.cos(a) * v, Math.sin(a) * v, R(3), 1.3 + Math.random() * 1.7, b * .8, b * 2.6, tas ? .3 : .13, tas ? .26 : .105, tas ? .21 : .09, tas ? .5 : .62, 1.1); }
    if (!tas) for (let i = 0; i < 9 + b * 1.3; i++) { const a = Math.random() * TAU, d = Math.random(), v = (.2 + d) * b * 2.6, k = .7 + Math.random() * .5; ates.at(x + Math.cos(a) * d * b * .4, y + Math.sin(a) * d * b * .4, R(3), Math.cos(a) * v, Math.sin(a) * v, R(5), .45 + Math.random() * .75, b * (.9 + Math.random() * .7), b * 2.1, r * .5 * k, g * .34 * k, m * .26 * k, 1, 2.2); }
    for (let i = 0; i < Math.min(46, 12 + b * 3) * (tas ? .4 : 1); i++) { const a = Math.random() * TAU, v = (.25 + Math.random()) * (22 + b * 8); cizgi(x + Math.cos(a) * b * .3, y + Math.sin(a) * b * .3, Math.cos(a) * v, Math.sin(a) * v, .35 + Math.random() * .8, .5 + Math.random() * .5 + b * .03, [r * 1.7 * u, g * 1.9 * u, m * 1.8 * u], 1.9); }
    for (let i = 0; i < Math.min(50, 10 + b * 3) * u; i++) { const a = Math.random() * TAU, v = Math.random() * (10 + b * 4); ates.at(x + R(b * .3), y + R(b * .3), R(2), Math.cos(a) * v, Math.sin(a) * v, R(9), .7 + Math.random() * 1.3, .5 + Math.random() * .5, .1, renk[0] * .8, renk[1] * .6, renk[2] * .6, 1, 1.4); }
    for (let i = 0; i < Math.min(18, 4 + b * 1.1); i++) { const p = copP[copI = (copI + 1) % 160], a = Math.random() * TAU, v = 5 + Math.random() * (tas ? 14 : 24), o = 2 + Math.random() * 2.5; Object.assign(p, { x: x + R(b * .3), y: y + R(b * .3), z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: R(6), o, m: o, t: tas ? 4 : Math.random() * 4 | 0, s: (tas ? .3 : .55) + Math.random() * Math.min(3.2, b * .16), a: R(3), h: R(4) }); }
    if (!tas) halka(x, y, b * 5, [r * .42, g * .42, m * .45], .5 + b * .03); patIsik.position.set(x, y, 14); patIsik.intensity = (500 + b * 260) * u; patIsik.color.setRGB(r, g, m);
  }
  function kivilcim(x, y, a, c, n = 6) { ates.at(x, y, 1.5, 0, 0, 0, .12, -4, -1.5, c[0] * .6, c[1] * .6, c[2] * .6); const l = Math.max(...c) || 1, q = c.map(v => v / l * 1.3); for (let i = 0; i < n; i++) { const b = a + Math.PI + R(1.1), v = 20 + Math.random() * 55; cizgi(x, y, Math.cos(b) * v, Math.sin(b) * v, .14 + Math.random() * .3, .55, q, 3.4); } }
  function kalkanVur(g, x, y) { let m = kabuk.find(k => k.g === g && k.o > 0) || kabuk.reduce((a, b) => a.o < b.o ? a : b); if (m.g !== g || m.o <= 0 || m.d > .5) { m.d = 0; m.uz = true; } m.g = g; m.o = .55; m.visible = true; m.material.uniforms.b.value = Math.min(9, 2 + g.R * .45); if (m.d === 0) m.material.uniforms.h.value.set(x - g.x, y - g.y, 1).normalize(); }

  let kx = 0, ky = 0, kh = 130;
  const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function guncelle(dt, od, yuk, tint, hiz = 0) {
    zaman.value += dt; son.uniforms.t.value = zaman.value % 7; son.uniforms.hiz.value += (hiz - son.uniforms.hiz.value) * Math.min(1, dt * 4);
    for (let i = sirada.length - 1; i >= 0; i--) { const s = sirada[i]; if ((s.o -= dt) <= 0) { sirada.splice(i, 1); patla(s.x, s.y, s.b, s.renk); } }
    { let sg = gun.shadow.camera.right; const gerek = Math.max(130, yuk * 1.05); if (gerek > sg || gerek < sg - 70) { sg = Math.ceil(gerek / 45) * 45; Object.assign(gun.shadow.camera, { left: -sg, right: sg, top: sg, bottom: -sg }); gun.shadow.camera.updateProjectionMatrix(); }
      const t = sg * 2 / golgeBoy, a = Math.round((od.x * gx.x + od.y * gx.y) / t) * t, b = Math.round((od.x * gy.x + od.y * gy.y) / t) * t; gun.target.position.copy(gx).multiplyScalar(a).addScaledVector(gy, b); gun.position.copy(gun.target.position).addScaledVector(GUNES, 320); }
    { const k = kuyruklu; k.a = zaman.value / 260; k.x = 1300 + Math.cos(k.a + 2.2) * 3300; k.y = 200 + Math.sin(k.a + 2.2) * 2500; kuyrukM.position.set(k.x, k.y, -46); kuyrukM.cek.rotation.set(zaman.value * .1, zaman.value * .07, 0); const a = Math.atan2(GUNES_YER.y - k.y, GUNES_YER.x - k.x); kuyrukT.position.set(k.x - Math.cos(a) * 420, k.y - Math.sin(a) * 420, -52); kuyrukT.rotation.z = a; kuyrukM.visible = Math.hypot(k.x - od.x, k.y - od.y) < 900; }
    for (const o of ozelYer) o.m.visible = Math.hypot(o.m.position.x - od.x, o.m.position.y - od.y) < o.uz; kx = od.x; ky = od.y; kh += (yuk - kh) * Math.min(1, dt * 2.5);
    sarsinti = Math.max(0, sarsinti - dt * 2.4); const sx = az ? 0 : R(sarsinti * 1.6), sy = az ? 0 : R(sarsinti * 1.6);
    cam.position.set(kx + sx, ky - kh * .3 + sy, kh); cam.lookAt(kx + sx, ky + sy, 0); cam.updateMatrixWorld();
    const z = 2400, bh = 2 * z * Math.tan(cam.fov * Math.PI / 360) * 1.08; bulutsu.position.copy(cam.position).add(V.set(0, 0, -1).applyQuaternion(cam.quaternion).multiplyScalar(z)); bulutsu.quaternion.copy(cam.quaternion); bulutsu.scale.set(bh * cam.aspect, bh, 1);
    const u = bulutsu.material.uniforms; u.k.value.set(kx * .00012, ky * .00012); u.en.value = cam.aspect; u.tint.value.lerp(V.set(...tint), Math.min(1, dt));
    for (const g of gezegenler) g.grup.visible = Math.hypot(g.x - kx, g.y - ky) < 1500;
    const gor = Math.hypot(1, cam.aspect) * .43; // yalnızca kameranın gördüğü parçalar çizilir
    for (const s of sabit) { s.m.visible = Math.hypot(s.cx - kx, s.cy - ky) < s.R + 250; if (!s.m.visible) continue; const m = s.m, C = m.instanceColor.array; let n = 0; for (const p of s.P) { const u = gor * (kh - p.z) + p.r + 45, dx = p.x - kx, dy = p.y - ky; if (dx * dx + dy * dy > u * u) continue; const a = p.a + zaman.value * p.h; E.set(a, a * .7 + p.b, p.b); M.compose(V.set(p.x, p.y, p.z), Q.setFromEuler(E), S.set(p.s * p.e, p.s, p.s)); m.setMatrixAt(n, M); C[n * 3] = C[n * 3 + 1] = C[n * 3 + 2] = p.t; n++; } m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    ates.gun(dt); duman.gun(dt); patIsik.intensity *= Math.exp(-dt * 7);
    for (const m of halkalar) if (m.o > 0) { m.o -= dt; const k = Math.max(0, m.o / m.m0); m.scale.setScalar(m.r * (1 - k * k) + .1); m.material.uniforms.k.value = k; m.visible = m.o > 0; }
    for (const m of kabuk) if (m.o > 0) { m.o -= dt; m.visible = m.o > 0; m.position.set(m.g.x, m.g.y, 0); m.scale.setScalar(m.g.R * 1.25 + .8); m.d = Math.min(1, m.d + dt / .5); m.material.uniforms.d.value = m.d; m.material.uniforms.k.value = Math.max(0, m.o / .55); }
    for (const m of COP) m.count = 0;
    for (const p of copP) if (p.o > 0) { p.o -= dt; const e = Math.exp(-.5 * dt); p.vx *= e; p.vy *= e; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.h * dt; const m = COP[p.t], s = p.s * m.olc * Math.min(1, p.o * 1.5); if (m.count >= 44) continue; if (p.t < 4 && p.o > p.m * .55 && Math.random() < dt * 26) ates.at(p.x, p.y, p.z, p.vx * .2, p.vy * .2, 0, .5, p.s * .9, .2, 1.3, .5, .14, .8); E.set(p.a, p.a * 1.3, p.a * .4); m.setMatrixAt(m.count++, M.compose(V.set(p.x, p.y, p.z), Q.setFromEuler(E), S.set(s, s, s))); }
    for (const m of COP) m.instanceMatrix.needsUpdate = true;
    for (let i = cizgiler.length - 1; i >= 0; i--) { const c = cizgiler[i]; if ((c.o -= dt) <= 0) { cizgiler.splice(i, 1); continue; } const e = Math.exp(-c.d * dt); c.vx *= e; c.vy *= e; c.x += c.vx * dt; c.y += c.vy * dt; }
  }
  const isin = new T.Raycaster(), duz = new T.Plane(new T.Vector3(0, 0, 1), 0), nd = new T.Vector2();
  function dunyaya(px, py) { nd.set(px / W * 2 - 1, 1 - py / H * 2); isin.setFromCamera(nd, cam); return isin.ray.intersectPlane(duz, new T.Vector3()) || new T.Vector3(kx, ky, 0); }
  function ekrana(x, y, z = 0) { V.set(x, y, z).project(cam); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H }; }

  // Ana WebGL bağlamını kullanarak tersane küçük resimlerini üretir (ek bağlam açmaz)
  let resimS = null, resimK = null, resimMat = null; const resimler = {};
  function gemiResim(m, boya, alev) {
    return resimler[[m, boya, alev]] ||= (() => {
      const rw = mobil ? 390 : 520, rh = mobil ? 225 : 300;
      if (!resimS) {
        resimS = new T.Scene(); resimS.environment = sc.environment; resimK = new T.PerspectiveCamera(28, rw / rh, .1, 300);
        const g = new T.DirectionalLight(0xfff0dc, 3.6); g.position.set(-2, 3, 5); resimS.add(g, new T.HemisphereLight(0xa9bde0, 0x4a3426, .9));
        resimMat = new T.ShaderMaterial({ uniforms: { t: { value: null } }, depthTest: false, toneMapped: false, blending: T.NoBlending,
          vertexShader: 'varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0,1);}',
          fragmentShader: 'uniform sampler2D t;varying vec2 u;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(pow(aces(c.rgb),vec3(1./2.2)),c.a);}' });
      }
      const rt = new T.WebGLRenderTarget(rw, rh, { type: T.HalfFloatType, samples: mobil ? 0 : 4 }), out = new T.WebGLRenderTarget(rw, rh, { depthBuffer: false });
      const o = Modeller.yap(m, boya, alev), d = o.t.R; if (o.alev) o.alev.material.uniforms.g.value = .55; o.g.rotation.z = -.55; resimS.add(o.g);
      resimK.position.set(0, -d * 2.4, d * 2.64); resimK.up.set(0, 0, 1); resimK.lookAt(0, 0, 0);
      const cc = new T.Color(), ca = ren.getClearAlpha(); ren.getClearColor(cc); ren.setClearColor(0, 0);
      ren.setRenderTarget(rt); ren.clear(); ren.render(resimS, resimK);
      resimMat.uniforms.t.value = rt.texture; pisQ.material = resimMat; ren.setRenderTarget(out); ren.clear(); ren.render(pisSc, pisCam);
      const b = new Uint8Array(rw * rh * 4); ren.readRenderTargetPixels(out, 0, 0, rw, rh, b); ren.setRenderTarget(null); ren.setClearColor(cc, ca);
      resimS.remove(o.g); o.alev?.material.dispose(); rt.dispose(); out.dispose();
      const c = document.createElement('canvas'); c.width = rw; c.height = rh; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.buffer), rw, rh), 0, 0); return c.toDataURL('image/png');
    })();
  }
  function malResim(ad, renk, r = [.55, .5, .45]) { // pazar ve silah listesi için küçük resim
    const N = 112; return resimler['p' + ad + renk] ||= (() => {
      gemiResim(GEMILER[0].m); const rt = new T.WebGLRenderTarget(N, N, { type: T.HalfFloatType, samples: mobil ? 0 : 4 }), out = new T.WebGLRenderTarget(N, N, { depthBuffer: false }), h = Modeller.parca(ad), o = new T.Mesh(h.geo, renk ? Modeller.parcaBoya(ad, renk) : h.mat), d = boyR(h.geo), k = new T.PerspectiveCamera(24, 1, .1, 300); o.rotation.set(...r); resimS.add(o); k.position.set(0, -d * 2.6, d * 4.3); k.up.set(0, 0, 1); k.lookAt(h.geo.boundingSphere.center);
      const cc = new T.Color(), ca = ren.getClearAlpha(); ren.getClearColor(cc); ren.setClearColor(0, 0); ren.setRenderTarget(rt); ren.clear(); ren.render(resimS, k); resimMat.uniforms.t.value = rt.texture; pisQ.material = resimMat; ren.setRenderTarget(out); ren.clear(); ren.render(pisSc, pisCam);
      const b = new Uint8Array(N * N * 4); ren.readRenderTargetPixels(out, 0, 0, N, N, b); ren.setRenderTarget(null); ren.setClearColor(cc, ca); resimS.remove(o); rt.dispose(); out.dispose(); const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.buffer), N, N), 0, 0); return c.toDataURL('image/png');
    })();
  }
  function kucukResimler() { return GEMILER.map(q => gemiResim(q.m)); }

  // Haritadaki küçük gezegen resimleri: gezegeni tek başına çizip resme çevirir
  function resimle(nesne, r, N = 176) {
    const ad = nesne.parent, s = new T.Scene(), z = nesne.position.clone(), v = nesne.visible, rt = new T.WebGLRenderTarget(N, N), k = new T.PerspectiveCamera(20, 1, 1, 40000), q = r * 7.4; nesne.position.set(0, 0, 0); nesne.visible = true; s.add(nesne); k.position.set(0, -q * .12, q); k.lookAt(0, 0, 0); const cc = new T.Color(), ca = ren.getClearAlpha(); ren.getClearColor(cc);
    ren.setClearColor(0, 0); ren.setRenderTarget(rt); ren.clear(); ren.render(s, k); const b = new Uint8Array(N * N * 4); ren.readRenderTargetPixels(rt, 0, 0, N, N, b); ren.setRenderTarget(null); ren.setClearColor(cc, ca); rt.dispose(); nesne.position.copy(z); nesne.visible = v; ad.add(nesne);
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = ((N - 1 - j) * N + i) * 4, o = (j * N + i) * 4; let m = 0; for (let e = 0; e < 3; e++) { const g = Math.pow(b[a + e] / 255, 1 / 2.2) * 255; d.data[o + e] = g; m = Math.max(m, g); } const ic = Math.hypot(i - N / 2, j - N / 2) < N / 2 * .76; d.data[o + 3] = ic && b[a + 3] ? 255 : Math.min(255, m * 1.3); } x.putImageData(d, 0, 0); return c;
  }
  // Modelin dokularını ekran kartına önceden yükler, uçarken ilk karşılaşmada takılma olmaz
  function isit(ad) { const m = Modeller.hazirMat(ad); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) if (m?.[k]) ren.initTexture(m[k]); }
  // --- Yavaş makinede kaliteyi kendiliğinden düşür ---
  let kademe = 0;
  let temizD = null; const eskiD = {};
  function dunyaRengi(temiz) { // oyunun sonunda Dünya yeniden mavi olur
    const g = gezegenler.find(q => q.id == 'dunya'), u = g.mat.uniforms, h = g.grup.children.map(m => m.material?.uniforms?.h?.value).find(Boolean); if (!eskiD.d) Object.assign(eskiD, { d: u.d.value, b: u.b.value, hava: u.hava.value.clone(), sehir: u.sehir.value.clone() });
    if (temiz) temizD ||= { d: gezDoku(11), b: gezDoku(8), hava: new T.Vector3(.35, .65, 1.3), sehir: new T.Vector3(2.4, 1.9, 1) }; const k = temiz ? temizD : eskiD; u.d.value = k.d; u.b.value = k.b; u.hava.value.copy(k.hava); h?.copy(k.hava); u.sehir.value.copy(k.sehir); u.kirli.value = temiz ? 0 : 1; u.su.value = temiz ? 1 : 0;
  }
  // oto: yavaşlarsa kendisi düşürür, hizli: baştan hafif, yuksek: hiç düşürmez
  let mod = ''; const ORAN = Math.min(devicePixelRatio || 1, mobil ? 1.6 : 2);
  function ornekAyar(n) { if (ana.samples !== n) { ana.samples = n; ana.dispose(); } }
  // kademeler: gölge, kenar yumuşatma, çözünürlük, parlama
  const KADEME = mobil ? [[1, 2, 1.6, 1], [0, 2, 1.5, 1], [0, 0, 1.35, 1], [0, 0, 1.1, 1], [0, 0, .8, 0]] : [[1, 4, 2, 1], [0, 4, 1.25, 1], [0, 0, 1, 1], [0, 0, 1, 0], [0, 0, .7, 0]], KA = 'pasli-yorunge-kademe';
  // orta sınıf telefon ekran kartları baştan hafif kademeyle açılır
  const ilkKademe = () => { try { const k = localStorage.getItem(KA); if (k !== null && KADEME[k]) return +k; } catch {} if (!mobil) return 0; const g = ren.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'), a = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; return /Mali-(T|G[3-6]\d\b)|Adreno \(TM\) [3-6]\d\d|PowerVR/.test(a) ? 1 : 0; };
  function kademeKur(k) { kademe = k; const [g, o, c, p] = KADEME[k]; gun.castShadow = !!g; ornekAyar(o); oran = Math.min(ORAN, c); bloom.enabled = !!p; boyut(); }
  function kalite(m) { if (m == mod && m != 'hizli') return; mod = m; olcum = null; if (m == 'hizli') { gun.castShadow = false; ornekAyar(0); oran = Math.min(1, ORAN); bloom.enabled = true; boyut(); } else kademeKur(m == 'oto' ? ilkKademe() : 0); }
  // Ortalama kare süresi hedefi tutmuyorsa bir kademe iner. İnmek işe yaramıyorsa (ekran 30 kareye kilitliyse) eski görüntüye döner
  let olcum = null; const HEDEF = mobil ? .0195 : .0245;
  function performans(dt) {
    if (mod != 'oto') return; const o = olcum ||= { t: 0, n: 0, bekle: 1.2, once: 0, bos: 0, ust: kademe }; if (o.bitti) return; if (o.bekle > 0) { o.bekle -= dt; return; } if (dt > .12) return; o.t += dt; o.n++; if (o.t < 2) return;
    const ort = o.t / o.n; o.t = o.n = 0; if (o.once) { if (ort > o.once * .93) o.bos++; else { o.bos = 0; o.ust = kademe; } o.once = 0; if (o.bos > 1) { kademeKur(o.ust); o.bitti = 1; return; } }
    if (ort > HEDEF && kademe < KADEME.length - 1) { o.once = ort; o.bekle = .6; kademeKur(Math.min(KADEME.length - 1, kademe + (ort > HEDEF * 1.6 ? 2 : 1))); } else if (!o.bos) try { localStorage.setItem(KA, kademe); } catch {}
  }
  return { ren, sc, cam, kur, gezegenPisir, tamamla, boyut, guncelle, ciz, ates, duman, patla, halka, kivilcim, kalkanVur, mermiCiz, isinCiz, izCiz, simsek, fener, girdap, malResim, gezegenler, resimle, dunyaya, ekrana, kucukResimler, gemiResim, performans, kalite, mobil, isit, dunyaRengi, sars: v => sarsinti = Math.min(1.6, sarsinti + v), get tazele() { return tazele; }, get W() { return W; }, get H() { return H; } };
})();

// ---------- Ses ----------
const Ses = (() => {
  let muz, sesD = .5, muzD = .5, akT = 0, akN = 0, gerilim = 0; let c, ana, gur, motorG, motorF, motorS, acik = true, son = {};
  function basla() {
    if (c) { c.resume?.(); return; } try {
      c = new (window.AudioContext || webkitAudioContext)(); ana = c.createGain(); ana.gain.value = sesD; muz = c.createGain(); muz.gain.value = muzD; const k = c.createDynamicsCompressor(); ana.connect(k); muz.connect(k); k.connect(c.destination);
      gur = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = gur; s.loop = true; motorF = c.createBiquadFilter(); motorF.type = 'lowpass'; motorF.frequency.value = 120; motorG = c.createGain(); motorG.gain.value = 0; s.connect(motorF); motorF.connect(motorG); motorG.connect(ana); s.start(); ornekler();
    } catch { c = null; }
  }
  // Kenney kayıtları. Yüklenene kadar alttaki yapay sesler çalar
  const orn = {}, GUC = { barut: .28, top: .4, lazer: .22, plazma: .26, ray: .4, patla: .6, nuk: 1, vur: .22, kalkan: .1, kaya: .35, carp: .7, yanas: .4, kalkis: .4, yol: .5, siyril: .35 };
  async function ornekler() { await Yukle.gelince('sesler.js'); for (const [ad, L] of Object.entries(SESLER)) L.forEach(async b => { try { const h = Uint8Array.from(atob(b), q => q.charCodeAt(0)), d = await c.decodeAudioData(h.buffer); (orn[ad] ||= []).push(d); if (ad == 'motor') motorKur(d); } catch {} }); }
  function motorKur(d) { const s = motorS = c.createBufferSource(), q = c.createGain(); s.buffer = d; s.loop = true; s.loopStart = .3; s.loopEnd = 5.3; q.gain.value = .32; motorF.disconnect(); s.connect(q); q.connect(motorG); s.start(); }
  function kayit(ad, v, hiz = 1) { const L = orn[ad]; if (!L) return false; const s = c.createBufferSource(), q = c.createGain(); s.buffer = L[Math.random() * L.length | 0]; s.playbackRate.value = hiz * (.94 + Math.random() * .12); q.gain.value = v; s.connect(q); q.connect(ana); s.start(); return true; }
  function g(v, sure, t = c.currentTime) { const q = c.createGain(); q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(.0008, t + sure); q.connect(ana); return q; }
  function patir(v, sure, f0, f1, tip = 'lowpass') { const s = c.createBufferSource(), f = c.createBiquadFilter(), t = c.currentTime; s.buffer = gur; f.type = tip; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sure); s.connect(f); f.connect(g(v, sure)); s.start(t, Math.random()); s.stop(t + sure); }
  function ton(v, sure, f0, f1, tip = 'square', bek = 0) { const o = c.createOscillator(), t = c.currentTime + bek; o.type = tip; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sure); o.connect(g(v, sure, t)); o.start(t); o.stop(t + sure); }
  const E = {
    barut: v => { patir(.42 * v, .09, 3200, 500); ton(.16 * v, .06, 170, 60); }, top: v => { patir(.5 * v, .16, 1900, 240); ton(.25 * v, .12, 130, 45); }, taret: v => patir(.14 * v, .08, 2600, 600),
    lazer: v => ton(.12 * v, .12, 1700, 320, 'sawtooth'), plazma: v => { ton(.2 * v, .22, 620, 90, 'sawtooth'); patir(.12 * v, .15, 1200, 200); }, ray: v => { ton(.26 * v, .32, 2400, 60, 'sawtooth'); patir(.4 * v, .3, 5000, 200); },
    patla: v => { patir(.95 * v, 1.2, 1100, 40); ton(.5 * v, .7, 95, 24, 'sine'); }, vur: v => patir(.22 * v, .07, 2400, 900, 'bandpass'), kalkan: v => ton(.1 * v, .16, 900, 420, 'sine'),
    al: () => { ton(.12, .1, 660, 880, 'sine'); ton(.12, .16, 990, 1320, 'sine', .07); }, tik: () => ton(.06, .05, 520, 440, 'triangle'), olmaz: () => ton(.1, .18, 190, 130, 'square'), alarm: () => { ton(.13, .22, 620, 480, 'square'); ton(.13, .22, 620, 480, 'square', .28); }, yanas: () => { patir(.3, .5, 500, 90); ton(.12, .5, 220, 330, 'sine'); }, yol: () => ton(.2, 1, 80, 420, 'sawtooth'),
  };
  E.isin = E.lazer; E.kaya = E.carp = E.vur; E.kalkis = E.yanas; E.siyril = v => patir(.2 * v, .3, 500, 2400, 'bandpass');
  Object.assign(E, { alev: v => patir(.16 * v, .16, 900, 260), ark: v => { patir(.3 * v, .13, 6000, 1800, 'bandpass'); ton(.12 * v, .1, 1400, 200, 'sawtooth'); }, kilit: () => { ton(.08, .06, 880, 880, 'square'); ton(.08, .09, 1320, 1320, 'square', .08); }, nuk: v => { patir(1.2 * v, 2.6, 700, 30); ton(.7 * v, 2, 70, 18, 'sine'); }, siren: () => { for (let i = 0; i < 3; i++) ton(.12, .3, 200, 90, 'sawtooth', i * .34); } });
  // Müzik: yavaş akorlar ve tek tük tınlayan notalar, savaşta altına vuruş girer
  const AKOR = [[55, 82.4, 130.8, 196], [43.7, 87.3, 130.8, 220], [65.4, 98, 164.8, 246.9], [49, 73.4, 146.8, 220]], NOTA = [440, 523.3, 587.3, 659.3, 784, 880];
  function nota(f, v, gir, sure, tip, t) { const o = c.createOscillator(), q = c.createGain(), l = c.createBiquadFilter(); o.type = tip; o.frequency.value = f; o.detune.value = Math.random() * 10 - 5; l.type = 'lowpass'; l.frequency.value = tip == 'sawtooth' ? 520 : 2600; q.gain.setValueAtTime(.0001, t); q.gain.linearRampToValueAtTime(v, t + gir); q.gain.setTargetAtTime(.0001, t + gir + sure * .3, sure * .28); o.connect(l); l.connect(q); q.connect(muz); o.start(t); o.stop(t + gir + sure * 1.7); }
  function muzik(savas, dt) {
    if (!c || c.state != 'running' || muzD < .01) return; gerilim += ((savas ? 1 : 0) - gerilim) * Math.min(1, dt * .8); if (c.currentTime < akT) return; const t = Math.max(akT, c.currentTime) + .05, A = AKOR[(akN >> 3) % 4], s = akN++ % 8; akT = t + (gerilim > .4 ? .42 : 1.05) - .05;
    if (s == 0) A.forEach((f, i) => nota(f, [.13, .075, .05, .035][i], gerilim > .4 ? .6 : 2.4, gerilim > .4 ? 3.6 : 8, i < 2 ? 'triangle' : 'sawtooth', t));
    if (Math.random() < (gerilim > .4 ? .3 : .38)) { const f = NOTA[Math.random() * 6 | 0]; nota(f, .035, .02, 2.6, 'sine', t); nota(f, .014, .02, 2.2, 'sine', t + .33); }
    if (gerilim > .4) { nota(A[0], .2 * gerilim, .01, .3, 'triangle', t); nota(A[0] * 2, .06 * gerilim, .01, .16, 'sawtooth', t + .21); }
  }
  return { basla, duraklat(d) { if (c) d ? c.suspend?.() : c.resume?.(); }, cal(ad, v = 1) { if (!c || sesD < .01 || v < .03) return; const t = c.currentTime; if (t - (son[ad] || 0) < .035) return; son[ad] = t; if (!(ad == 'siyril' ? kayit('yol', GUC.siyril * v, 1.7) : GUC[ad] && kayit(ad, GUC[ad] * v, ad == 'nuk' ? .7 : 1))) return E[ad]?.(v); if (ad == 'barut') patir(.2 * v, .07, 3200, 500); if (ad == 'nuk') kayit('patla', .8 * v, .55); }, motor(k) { if (c && motorG) { motorG.gain.setTargetAtTime(k * .16, c.currentTime, .1); motorF.frequency.setTargetAtTime(90 + k * 330, c.currentTime, .1); motorS?.playbackRate.setTargetAtTime(.75 + k * .4, c.currentTime, .15); } }, duzey(a, b) { sesD = a * .7; muzD = b * .8; if (c) { ana.gain.setTargetAtTime(sesD, c.currentTime, .05); muz.gain.setTargetAtTime(muzD, c.currentTime, .05); } }, muzik, get acik() { return acik; } };
})();
