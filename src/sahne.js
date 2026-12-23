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
  const comp = new T.EffectComposer(ren, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: mobil ? 2 : 4 }));
  comp.addPass(new T.RenderPass(sc, cam)); const bloom = new T.UnrealBloomPass(new T.Vector2(4, 4), .62, .55, .92); comp.addPass(bloom);
  { const m = bloom.materialHighPassFilter, a = 'vec4 texel = texture2D( tDiffuse, vUv );'; if (!m.fragmentShader.includes(a)) console.error('parlama sınırı takılamadı'); m.fragmentShader = m.fragmentShader.replace(a, a + ' texel.rgb = vec3( texel.r >= 0. ? min( texel.r, 3. ) : 0., texel.g >= 0. ? min( texel.g, 3. ) : 0., texel.b >= 0. ? min( texel.b, 3. ) : 0. );'); m.needsUpdate = true; } comp.addPass(new T.OutputPass());
  // Son renk işlemi: kontrast, kenar kararması, hafif renk saçılması ve gren
  const son = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, hiz: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D tDiffuse;uniform float t,hiz;varying vec2 u;
void main(){vec2 d=u-.5;float r=dot(d,d);vec2 k=d*r*(.003+hiz*.045);vec3 c=vec3(texture2D(tDiffuse,u+k).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-k).b);
c=vec3(c.r>=0.?min(c.r,1.):0.,c.g>=0.?min(c.g,1.):0.,c.b>=0.?min(c.b,1.):0.);c=mix(c,c*c*(3.-2.*c),.28);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c+=(1.-l)*vec3(-.004,.002,.012);c*=1.-r*.62;c+=(fract(sin(dot(u*vec2(1920.,1080.)+t,vec2(12.9898,78.233)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}` }); comp.addPass(son);
  let W = 1, H = 1, oran = Math.min(devicePixelRatio || 1, mobil ? 1.6 : 2);
  function boyut() { W = innerWidth; H = innerHeight; ren.setPixelRatio(oran); ren.setSize(W, H, false); comp.setPixelRatio(oran); comp.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); olc.value = H * oran / (2 * Math.tan(cam.fov * Math.PI / 360)); }
  const olc = { value: 500 };

  // --- Doku pişirme (GPU'da bir kez) ---
  const pisCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), pisSc = new T.Scene(), pisQ = new T.Mesh(new T.PlaneGeometry(2, 2)); pisSc.add(pisQ); pisQ.frustumCulled = false;
  function pisir(fs, w, h, un = {}, sar = T.RepeatWrapping, dose = 0) {
    const rt = new T.WebGLRenderTarget(w, h, { wrapS: sar, wrapT: dose ? sar : T.ClampToEdgeWrapping, depthBuffer: false });
    pisQ.material = new T.ShaderMaterial({ uniforms: un, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0,1);}', fragmentShader: 'varying vec2 u;' + GURULTU + fs, depthTest: false, toneMapped: false, blending: T.NoBlending });
    ren.setRenderTarget(rt); ren.render(pisSc, pisCam); ren.setRenderTarget(null); pisQ.material.dispose(); return rt.texture;
  }
  function kitaDoku() {
    const kw = mobil ? 1024 : 2048, kh = kw / 2, c = document.createElement('canvas'); c.width = kw; c.height = kh; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, kw, kh); x.fillStyle = '#fff'; x.beginPath();
    for (const s of KITALAR.split('\n')) { const a = s.split(' '); // 180. boylamı aşan kıtalar kesilmesin diye boylamı açıp iki kez çiz
      const X = []; let kay = 0; for (let i = 0; i < a.length; i += 2) { if (i) { const d = a[i] - a[i - 2]; if (d > 400) kay -= 720; if (d < -400) kay += 720; } X.push(+a[i] + kay); } const kutup = kay != 0, tasan = Math.max(...X) > 360 ? -720 : Math.min(...X) < -360 ? 720 : 0;
      for (const o of tasan && !kutup ? [0, tasan] : [0]) { X.forEach((b, i) => x[i ? 'lineTo' : 'moveTo']((b + o + 360) / 720 * kw, (180 - a[i * 2 + 1]) / 360 * kh)); x.closePath(); } } x.fill('evenodd');
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
  }
  const GEZ_FS = `uniform int tur;uniform sampler2D kita;
void main(){float lo=(u.x-.5)*6.28318,la=(u.y-.5)*3.14159;vec3 p=vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la));vec3 c=vec3(0);float a=0.;
float n=fbm(p*3.),m=fbm(p*9.+4.),ince=fbm(p*26.);
if(tur==0){float k=texture2D(kita,u+(vec2(ince,fbm(p*26.+9.))-.5)*.006).r;
 vec3 deniz=mix(vec3(.09,.15,.18),vec3(.21,.22,.15),smoothstep(.4,.65,m));deniz=mix(deniz,vec3(.34,.27,.13),smoothstep(.56,.72,fbm(p*6.+21.))*.75);
 vec3 kara=mix(vec3(.50,.37,.22),vec3(.33,.25,.19),smoothstep(.35,.62,m));kara=mix(kara,vec3(.24,.23,.20),smoothstep(.5,.7,ince));kara=mix(kara,vec3(.38,.36,.18),smoothstep(.55,.7,n)*.6);
 kara=mix(kara,vec3(.62,.58,.52),smoothstep(1.12,1.3,abs(la)+m*.2));float kiyi=smoothstep(.1,.5,k)*(1.-smoothstep(.5,.9,k));
 c=mix(deniz,kara,smoothstep(.35,.65,k))+kiyi*vec3(.13,.11,.05);a=smoothstep(.5,.8,k)*smoothstep(.56,.70,fbm(p*14.+2.))*smoothstep(.45,.7,fbm(p*60.));}
else if(tur==1){c=vec3(.52,.51,.49)*(.72+.5*m);c=mix(c,vec3(.27,.27,.28),smoothstep(.5,.6,n));for(int i=0;i<3;i++){float s=i==0?5.:i==1?11.:23.;vec3 g=p*s,id=floor(g);float d=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 q=id+vec3(x,y,z);vec3 o=vec3(h3(q),h3(q+7.),h3(q+13.));float r=.15+.4*h3(q+3.);d=min(d,length(g-q-o)/r);}c*=1.-.35*(1.-smoothstep(.6,.95,d));c+=.12*smoothstep(.85,1.,d)*(1.-smoothstep(1.,1.25,d));}}
else if(tur==2){c=mix(vec3(.62,.30,.16),vec3(.80,.49,.29),smoothstep(.35,.65,n));c=mix(c,vec3(.33,.17,.12),smoothstep(.52,.68,fbm(p*4.+8.))*.8);c*=.8+.4*ince;float v=abs(p.y+.12+.12*(n-.5)*3.);c*=1.-.5*(1.-smoothstep(.0,.05,v))*smoothstep(.2,.5,p.x+.5);c=mix(c,vec3(.93,.90,.86),smoothstep(1.27,1.36,abs(la)+m*.18));}
else if(tur==3){float w=fbm(p*vec3(2.,5.,2.)+vec3(0,fbm(p*3.)*2.,0));c=mix(vec3(.72,.50,.22),vec3(.95,.84,.56),smoothstep(.3,.7,w));c*=.86+.3*fbm(p*vec3(5.,12.,5.));}
else if(tur==4){float y=p.y*7.+(fbm(p*vec3(3.,9.,3.))-.5)*1.3;float b=.5+.5*sin(y*3.1+sin(y*1.3)*2.);c=mix(vec3(.60,.38,.24),vec3(.92,.83,.70),b);c=mix(c,vec3(.72,.55,.42),fbm(p*vec3(6.,30.,6.)));vec2 g=vec2((lo-.35)*1.,(la+.36)*2.1);float d=length(g);float ang=atan(g.y,g.x)+d*9.;c=mix(c,mix(vec3(.72,.24,.12),vec3(.88,.45,.28),.5+.5*sin(ang*2.+d*20.)),1.-smoothstep(.20,.30,d));}
else if(tur==5){float y=p.y*9.+(fbm(p*vec3(2.,8.,2.))-.5)*.7;c=mix(vec3(.78,.65,.42),vec3(.95,.87,.66),.5+.5*sin(y*2.3+sin(y)));c*=.92+.16*fbm(p*vec3(4.,24.,4.));}
else if(tur==6){float k=fbm(p*1.9+3.3)+.22*(m-.5);float ks=smoothstep(.505,.52,k);vec3 deniz=mix(vec3(.02,.13,.36),vec3(.04,.48,.62),smoothstep(.41,.51,k));vec3 kara=mix(vec3(.13,.42,.16),vec3(.36,.55,.22),smoothstep(.4,.65,m));kara=mix(kara,vec3(.72,.66,.44),smoothstep(.6,.72,fbm(p*5.+11.)));kara=mix(kara,vec3(.92,.94,.96),smoothstep(.66,.74,k+ince*.1));
 c=mix(deniz,kara,ks);c=mix(c,vec3(.93,.88,.7),(1.-smoothstep(.0,.012,abs(k-.512)))*.8);c=mix(c,vec3(.95,.97,1.),smoothstep(1.25,1.36,abs(la)+m*.2));a=ks*smoothstep(.5,.62,fbm(p*16.))*smoothstep(.45,.65,fbm(p*70.));}
else if(tur==9){float y=p.y*5.+(fbm(p*vec3(2.,7.,2.))-.5)*1.1;c=mix(vec3(.10,.22,.62),vec3(.28,.52,.90),.5+.5*sin(y*2.1));c=mix(c,vec3(.80,.90,1.),smoothstep(.62,.78,fbm(p*vec3(3.,22.,3.)+5.))*.7);vec2 g=vec2(lo-.3,(la-.3)*1.9);c=mix(c,vec3(.05,.10,.36),(1.-smoothstep(.14,.24,length(g)))*.85);}
else if(tur==10){c=vec3(.80,.68,.30);c=mix(c,vec3(.58,.38,.16),smoothstep(.35,.65,m));c=mix(c,vec3(.16,.12,.10),smoothstep(.55,.66,n));float v=abs(fbm(p*5.+2.)-.5);a=(1.-smoothstep(.0,.035,v))*smoothstep(.45,.6,n);c=mix(c,vec3(.9,.25,.05),a);}
else if(tur==11){float k=texture2D(kita,u+(vec2(ince,fbm(p*26.+9.))-.5)*.006).r,e=abs(la);
 vec3 deniz=mix(vec3(.02,.10,.30),vec3(.04,.26,.48),smoothstep(.35,.7,m));vec3 kara=mix(vec3(.16,.36,.13),vec3(.34,.46,.20),smoothstep(.35,.65,m));kara=mix(kara,vec3(.76,.62,.38),(1.-smoothstep(.12,.22,abs(e-.42)))*smoothstep(.36,.56,n));
 kara=mix(kara,vec3(.93,.95,.97),smoothstep(1.08,1.2,e+m*.2));c=mix(deniz,kara,smoothstep(.35,.65,k))+smoothstep(.1,.5,k)*(1.-smoothstep(.5,.9,k))*vec3(.0,.12,.12);a=smoothstep(.5,.8,k)*smoothstep(.56,.70,fbm(p*14.+2.))*smoothstep(.45,.7,fbm(p*60.));}
else if(tur==7){float w=fbm(p*vec3(2.6,4.2,2.6)+fbm(p*4.)*1.6);a=smoothstep(.50,.80,w)*.85;c=mix(vec3(.55,.42,.24),vec3(.78,.68,.48),smoothstep(.5,.8,w));}
else {float w=fbm(p*vec3(3.,5.,3.)+fbm(p*5.)*1.4);a=smoothstep(.52,.74,w)*.9;c=vec3(1.);}
gl_FragColor=vec4(c,a);}`;
  let kita; const gezDoku = tur => pisir(GEZ_FS, mobil ? 1024 : 2048, mobil ? 512 : 1024, { tur: { value: tur }, kita: { value: kita } });

  const gezegenler = [], zaman = { value: 0 };
  function gezegenYap(g) {
    const grup = new T.Group(); grup.position.set(g.x, g.y, -g.r - 78);
    const bos = new T.DataTexture(new Uint8Array(4), 1, 1); bos.needsUpdate = true;
    const mat = new T.ShaderMaterial({
      uniforms: { d: { value: gezDoku(g.tur) }, b: { value: g.bulut ? gezDoku(g.bulut) : bos }, L: { value: GUNES }, t: zaman, w: { value: g.donus }, o: { value: g.bas }, hava: { value: new T.Vector3(...(g.hava || [0, 0, 0])) }, kaba: { value: { 0: 2.2, 1: 2.6, 2: 2.4, 6: 1.6, 10: 2.2 }[g.tur] || .5 }, sehir: { value: g.tur == 0 || g.tur == 10 ? new T.Vector3(3.2, .9, .18) : new T.Vector3(2.4, 1.9, 1) }, kirli: { value: g.tur == 0 || g.tur == 10 ? 1 : 0 }, su: { value: { 6: 1 }[g.tur] || 0 } },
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
      vertexShader: `attribute vec4 r;uniform float t,dp;varying vec3 c;void main(){vec3 p=position;p.xy=mod(p.xy-cameraPosition.xy,${B}.)-${B / 2}.+cameraPosition.xy;c=r.rgb*(.8+.35*sin(t*1.7+position.x));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=r.a*dp*1.25;}`,
      fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*pow(max(0.,1.-d),1.6),1.);}' })); y.frustumCulled = false; sc.add(y);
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
    const gm = new T.Mesh(new T.SphereGeometry(g.r, 80, 56), new T.ShaderMaterial({ uniforms: { t: zaman }, vertexShader: 'varying vec3 n,v,p;void main(){p=normalize(position);n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GURULTU + 'uniform float t;varying vec3 n,v,p;void main(){float a=fbm(p*5.+vec3(t*.05,0.,t*.03)),b=fbm(p*14.+a*3.-t*.06);float m=clamp(dot(n,v),0.,1.);vec3 c=mix(vec3(.62,.10,.01),vec3(1.5,.62,.13),smoothstep(.3,.62,a*.5+b*.55));c=mix(c,vec3(.16,.02,.004),smoothstep(.6,.72,fbm(p*3.+4.)));c*=.55+.75*m;gl_FragColor=vec4(c,1.);}' })); gm.position.set(g.x, g.y, -g.r - 90); sc.add(gm); ozelYer.push({ m: gm, uz: 1700 });
    duzlem(g.x, g.y, -g.r - 100, g.r * 5.4, g.r * 5.4, 'void main(){float d=length(u),a=atan(u.y,u.x);float i=fbm(vec3(cos(a)*3.,sin(a)*3.,d*3.-t*.12));float k=smoothstep(1.,.36,d);gl_FragColor=vec4(vec3(.62,.21,.04)*k*k*(.2+i*1.1),1.);}', {}, 1900);
    duzlem(k.x, k.y, -70, k.r * 4.6, k.r * 4.6, `void main(){vec2 p=vec2(u.x,u.y*1.12);float d=length(p),a=atan(p.y,p.x);float don=a+3.2/(d+.12)-t*.55;float n=fbm(vec3(cos(don)*2.4,sin(don)*2.4,d*9.));float disk=smoothstep(.21,.27,d)*smoothstep(.96,.3,d);float hiz=1.+.75*sin(a-.6);vec3 c=mix(vec3(.75,.24,.05),vec3(.3,.16,.55),smoothstep(.25,.75,d));vec3 r=c*disk*pow(n,1.7)*3.*hiz;float h=exp(-pow((d-.205)*70.,2.));r+=vec3(1.5,1.,.6)*h*hiz;float al=max(smoothstep(.225,.195,d),clamp(disk*n*1.6,0.,.9)*(1.-smoothstep(.55,.95,d)));gl_FragColor=vec4(r*(1.-smoothstep(.195,.19,d)),clamp(al+h,0.,1.)); if(d>.23)gl_FragColor.a=clamp(dot(r,vec3(.5)),0.,1.);}`, { kari: { value: 1 } }, 1500);
    kuyrukM = new T.Group(); const c = new T.Mesh(new T.IcosahedronGeometry(26, 3), new T.MeshStandardMaterial({ color: '#9fc6d8', emissive: '#3f7fa0', emissiveIntensity: .8, roughness: .5, flatShading: true })); c.castShadow = true; { const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); V.multiplyScalar(.85 + .22 * Math.sin(V.x * .21 + V.y * .3) * Math.cos(V.z * .27)); p.setXYZ(i, V.x, V.y, V.z); } } kuyrukM.add(c); kuyrukM.cek = c; sc.add(kuyrukM);
    kuyrukT = duzlem(0, 0, -40, 900, 260, 'void main(){float x=.5+.5*u.x;float en=.1+.85*(1.-x);float y=abs(u.y)/en;float n=fbm(vec3(u.x*3.+t*.9,u.y*6.,t*.1));float k=smoothstep(1.,0.,y)*pow(clamp(x,0.,1.),1.6)*smoothstep(1.,.96,x);gl_FragColor=vec4(mix(vec3(.18,.5,1.),vec3(.8,1.1,1.2),x*x)*k*(.35+n*1.1),1.);}', {}, 1600);
    // Kara Bulutsu: içinden geçilen gaz katmanları
    const b = BOLGELER[2], f = 'uniform vec3 c;uniform float s;void main(){float d=length(u);float n=fbm(vec3(u*1.7+s,t*.02+s));gl_FragColor=vec4(c*smoothstep(1.,.15,d)*smoothstep(.34,.78,n)*1.3,1.);}'; for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * b.r, w = 260 + Math.random() * 380; duzlem(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, -170 + Math.random() * 150, w, w, f, { s: { value: i * 7.7 }, c: { value: [new T.Vector3(.34, .08, .5), new T.Vector3(.1, .14, .5), new T.Vector3(.5, .07, .28)][i % 3] } }, 900); }
    const m = MADENLER[2]; for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, r = Math.random() * m.r; duzlem(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, -150, 420, 420, f, { s: { value: i * 3.3 }, c: { value: new T.Vector3(.05, .2, .18) } }, 1000); }
    // Kızıl Kuşak kristalleri
    serpinti(BOLGELER[0].x, BOLGELER[0].y, BOLGELER[0].r, 120, 1.5, 9, '#ff3a3a', -70, -10, 0, new T.OctahedronGeometry(1), '#a01014');
  }
  // --- Parçacıklar ---
  function havuz(N, ekle) {
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 4), siz = new Float32Array(N), P = Array.from({ length: N }, () => ({ o: 0 })); let i = 0;
    const g = new T.BufferGeometry(), a = new T.BufferAttribute(pos, 3), b = new T.BufferAttribute(col, 4), s = new T.BufferAttribute(siz, 1); for (const q of [a, b, s]) q.setUsage(T.DynamicDrawUsage); g.setAttribute('position', a); g.setAttribute('c', b); g.setAttribute('s', s);
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: ekle ? T.AdditiveBlending : T.NormalBlending, uniforms: { olc }, vertexShader: 'attribute vec4 c;attribute float s;uniform float olc;varying vec4 v;void main(){v=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=s*olc/-m.z;}',
      fragmentShader: ekle ? 'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.8);gl_FragColor=vec4(v.rgb*a*v.a,1.);}' : 'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(v.rgb,v.a*pow(max(0.,1.-d),1.1));}' }));
    m.frustumCulled = false; m.renderOrder = ekle ? 6 : 5; sc.add(m);
    return {
      at(x, y, z, vx, vy, vz, omur, s0, s1, r, gg, bb, al = 1, sur = 1) { const p = P[i = (i + 1) % N]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.o = p.m = omur; p.s0 = s0; p.s1 = s1; p.r = r; p.g = gg; p.b = bb; p.a = al; p.d = sur; },
      gun(dt) { for (let j = 0; j < N; j++) { const p = P[j]; if (p.o <= 0) { siz[j] = 0; continue; } p.o -= dt; const k = Math.max(0, p.o / p.m), e = Math.exp(-p.d * dt); p.vx *= e; p.vy *= e; p.vz *= e; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const q = j * 3, w = j * 4; pos[q] = p.x; pos[q + 1] = p.y; pos[q + 2] = p.z; col[w] = p.r; col[w + 1] = p.g; col[w + 2] = p.b; col[w + 3] = p.a * k; siz[j] = k > 0 ? p.s1 + (p.s0 - p.s1) * k : 0; } a.needsUpdate = b.needsUpdate = s.needsUpdate = true; },
      sil() { for (const p of P) p.o = 0; }
    };
  }
  const ates = havuz(3600, 1), duman = havuz(700, 0);
  const halkalar = Array.from({ length: 12 }, () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, c: { value: new T.Vector3(1, 1, 1) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;uniform vec3 c;varying vec2 u;void main(){float d=length(u);float a=smoothstep(.72,.94,d)*(1.-smoothstep(.94,1.,d))+.18*smoothstep(.2,.9,d)*(1.-smoothstep(.9,1.,d));gl_FragColor=vec4(c*a*k*k*2.,1.);}' })); m.visible = false; m.o = 0; sc.add(m); return m; });
  const kabuk = Array.from({ length: 14 }, () => { const m = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, d: { value: 0 }, b: { value: 5 }, h: { value: new T.Vector3(1, 0, 0) } }, vertexShader: 'varying vec3 n,v,q;void main(){q=normalize(position);n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float k,d,b;uniform vec3 h;varying vec3 n,v,q;float alti(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.866)),p.x);}void main(){float f=pow(1.-min(abs(dot(n,v)),1.),2.2),c=clamp(dot(q,h),-1.,1.),y=pow(max(c,0.),5.),u=acos(c);vec2 p=q.xy*b,r=vec2(1.,1.732),A=mod(p,r)-r*.5,B=mod(p-r*.5,r)-r*.5;float t=alti(dot(A,A)<dot(B,B)?A:B),w=fwidth(p.x)+.02,cizgi=smoothstep(.42-w,.5,t)*(1.-smoothstep(.35,.8,w));float dalga=exp(-pow((u-d*3.2)*5.,2.))*(1.-d);gl_FragColor=vec4(vec3(.35,.85,1.25)*(f*.2+y*.3+cizgi*(y*.7+dalga*.75)+dalga*.16)*k*.8,1.);}' })); m.visible = false; m.o = 0; sc.add(m); return m; });
  const cop = new T.InstancedMesh(new T.TetrahedronGeometry(1), Modeller.govdeMat.clone(), 160); cop.material.vertexColors = false; cop.material.color.set('#6a625a'); cop.frustumCulled = false; sc.add(cop); const copP = Array.from({ length: 160 }, () => ({ o: 0 })); let copI = 0;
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
  const MERMI = 700, mer = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false }), MERMI); mer.frustumCulled = false; mer.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MERMI * 3), 3); mer.renderOrder = 7; sc.add(mer);
  const simsekler = []; function simsek(x1, y1, x2, y2, c) { const n = Math.max(2, Math.hypot(x2 - x1, y2 - y1) / 9 | 0); let px = x1, py = y1; for (let i = 1; i <= n; i++) { const f = i / n, s = i == n ? 0 : 5, x = x1 + (x2 - x1) * f + R(s), y = y1 + (y2 - y1) * f + R(s); simsekler.push({ px, py, x, y, c, o: .13 }); px = x; py = y; } }
  function mermiCiz(L, dt = .016) { let n = 0; for (let i = simsekler.length - 1; i >= 0; i--) { const s = simsekler[i]; if ((s.o -= dt) <= 0 || n >= MERMI) { simsekler.splice(i, 1); continue; } const l = Math.hypot(s.x - s.px, s.y - s.py) + .4; Q.setFromAxisAngle(V.set(0, 0, 1), Math.atan2(s.y - s.py, s.x - s.px)); M.compose(V.set((s.x + s.px) / 2, (s.y + s.py) / 2, 1), Q, S.set(l, .4, .4)); mer.setMatrixAt(n, M); mer.instanceColor.setXYZ(n, ...s.c); n++; } for (const b of L) { if (n >= MERMI) break; if (b.w.alev) continue; Q.setFromAxisAngle(V.set(0, 0, 1), b.a); M.compose(V.set(b.x - Math.cos(b.a) * b.w.boy * .5, b.y - Math.sin(b.a) * b.w.boy * .5, 0), Q, S.set(b.w.boy, b.w.en, b.w.en)); mer.setMatrixAt(n, M); mer.instanceColor.setXYZ(n, ...b.w.renk.map(q => q * q * .32)); n++; } mer.count = n; mer.instanceMatrix.needsUpdate = mer.instanceColor.needsUpdate = true; }

  // --- Işın lazeri ---
  const isinM = [[.8, [.95, .06, .16]], [.26, [1.1, .7, .7]]].map(([en, c]) => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.material.color.setRGB(...c); m.en = en; m.visible = false; m.frustumCulled = false; m.renderOrder = 7; sc.add(m); return m; });
  function isinCiz(x, y, a, boy) { for (const m of isinM) { m.visible = boy > 0; if (boy > 0) { m.position.set(x + Math.cos(a) * boy / 2, y + Math.sin(a) * boy / 2, .3); m.rotation.z = a; m.scale.set(boy, m.en * (.8 + Math.random() * .5), m.en); } } }
  // --- Asteroit ve Dünya çöpü ---
  const sabit = [];
  function serpinti(cx, cy, R, n, r0, r1, renk, z0, z1, ic = 0, geo, isi) {
    if (!geo) { geo = new T.IcosahedronGeometry(1, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); V.multiplyScalar(.82 + .3 * Math.abs(Math.sin(V.x * 4.1 + V.y * 6.3 + V.z * 5.2))); p.setXYZ(i, V.x, V.y, V.z); } }
    const mat = Modeller.govdeMat.clone(); mat.onBeforeCompile = Modeller.govdeMat.onBeforeCompile; mat.vertexColors = false; mat.color.set(renk); mat.metalness = isi ? .2 : .04; mat.roughness = isi ? .2 : .95; if (isi) { mat.emissive.set(isi); mat.emissiveIntensity = .9; }
    const m = new T.InstancedMesh(geo, mat, n), P = []; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = ic + (R - ic) * Math.sqrt(Math.random()), s = r0 + (r1 - r0) * Math.pow(Math.random(), 3); P.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, z: z0 + (z1 - z0) * Math.random() - s, s, e: 1 + Math.random() * .7, a: Math.random() * 6, h: (Math.random() - .5) * .5 }); }
    m.frustumCulled = false; m.castShadow = n < 200; m.receiveShadow = true; sc.add(m); sabit.push({ m, P, cx, cy, R: R + 400 });
  }

  function kur() {
    kita = kitaDoku(); arkaplan(); toz(); for (const g of GEZEGENLER) gezegenYap(g);
    ozelKur(); serpinti(0, 0, 330, 260, .3, 2.4, '#77695c', -50, -8, 60, new T.BoxGeometry(1.6, .8, .3)); serpinti(0, 0, 300, 90, .5, 2.6, '#8a4a2c', -55, -9, 60, new T.CylinderGeometry(.5, .5, 1.6, 7));
    const [k, e, b] = BOLGELER; serpinti(k.x, k.y, k.r, 420, 2, 26, '#7a4434', -130, -14); serpinti(e.x, e.y, e.r, 340, 2, 22, '#8a8070', -130, -14); serpinti(b.x, b.y, b.r, 380, 2, 24, '#4c3f58', -130, -14); for (const m of MADENLER) serpinti(m.x, m.y, m.r, m.enkaz ? 150 : 240, 1, m.enkaz ? 5 : 15, m.enkaz ? '#5a6468' : m.zengin ? '#9fc0d0' : '#7d766c', -120, -16, 0, m.enkaz && new T.BoxGeometry(1.8, 1, .4)); serpinti(SIGINAK.x, SIGINAK.y, 260, 130, 2, 16, '#625a52', -110, -14, 22);
  }

  // --- Efekt kısayolları ---
  const R = (a = 1) => (Math.random() - .5) * 2 * a;
  let sarsinti = 0;
  function halka(x, y, r, c, sure = .7) { const m = halkalar.reduce((a, b) => a.o < b.o ? a : b); m.position.set(x, y, 1); m.o = m.m0 = sure; m.r = r; m.material.uniforms.c.value.set(...c); m.visible = true; }
  const sirada = [];
  function patla(x, y, b, renk = [3, 1.5, .5]) {
    if (b > 7) for (let i = 0; i < Math.min(9, b * .5); i++) sirada.push({ o: .08 + i * .09 + Math.random() * .1, x: x + R(b * .9), y: y + R(b * .9), b: b * (.2 + Math.random() * .25), renk });
    for (let i = 0; i < 5 + b; i++) { const a = Math.random() * TAU, v = Math.random() * b * 2.2; ates.at(x + R(b * .3), y + R(b * .3), R(3), Math.cos(a) * v, Math.sin(a) * v, R(5), .5 + Math.random() * .7, b * (.5 + Math.random() * .7), b * 1.5, renk[0] * .42, renk[1] * .26, renk[2] * .2, 1, 2.4); }
    const n = Math.min(150, 26 + b * 8);
    ates.at(x, y, 3, 0, 0, 0, .28, b * 9, b * 4, 5, 3.6, 2.2); ates.at(x, y, 2, 0, 0, 0, .8, b * 7, b * 2, renk[0] * .8, renk[1] * .6, renk[2] * .6);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = Math.pow(Math.random(), 1.5) * (18 + b * 7); ates.at(x + R(b * .3), y + R(b * .3), R(2), Math.cos(a) * v, Math.sin(a) * v, R(14), .4 + Math.random() * 1.1, .7 + Math.random() * b * .5, .1, renk[0] * 1.4, renk[1] * (.6 + Math.random() * .7), renk[2], 1, 1.8); }
    for (let i = 0; i < 12 + b; i++) duman.at(x + R(b * .6), y + R(b * .6), R(2), R(b * 1.4), R(b * 1.4), R(3), 1.2 + Math.random() * 1.6, b * .7, b * 2.4, .09, .075, .07, .55, .9);
    for (let i = 0; i < Math.min(26, 5 + b * 1.4); i++) { const p = copP[copI = (copI + 1) % 160], a = Math.random() * TAU, v = 6 + Math.random() * 26; Object.assign(p, { x, y, z: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: R(8), o: 2 + Math.random() * 2.5, s: .25 + Math.random() * b * .09, a: R(3), h: R(6) }); }
    halka(x, y, b * 5.5, [renk[0] * .5, renk[1] * .5, renk[2] * .5], .55 + b * .03); patIsik.position.set(x, y, 14); patIsik.intensity = 900 + b * 500; patIsik.color.setRGB(renk[0] / 3, renk[1] / 3, renk[2] / 3);
  }
  function kivilcim(x, y, a, c, n = 6) { ates.at(x, y, 1.5, 0, 0, 0, .1, 4.5, 2, c[0], c[1], c[2]); for (let i = 0; i < n; i++) { const b = a + Math.PI + R(1.1), v = 14 + Math.random() * 40; ates.at(x, y, 1, Math.cos(b) * v, Math.sin(b) * v, R(10), .15 + Math.random() * .35, .8, .1, c[0], c[1], c[2], 1, 3); } }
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
    for (const s of sabit) { s.m.visible = Math.hypot(s.cx - kx, s.cy - ky) < s.R + 250; if (!s.m.visible) continue; s.P.forEach((p, i) => { p.a += p.h * dt; E.set(p.a, p.a * .7, p.h * 9); M.compose(V.set(p.x, p.y, p.z), Q.setFromEuler(E), S.set(p.s * p.e, p.s, p.s)); s.m.setMatrixAt(i, M); }); s.m.instanceMatrix.needsUpdate = true; }
    ates.gun(dt); duman.gun(dt); patIsik.intensity *= Math.exp(-dt * 7);
    for (const m of halkalar) if (m.o > 0) { m.o -= dt; const k = Math.max(0, m.o / m.m0); m.scale.setScalar(m.r * (1 - k * k) + .1); m.material.uniforms.k.value = k; m.visible = m.o > 0; }
    for (const m of kabuk) if (m.o > 0) { m.o -= dt; m.visible = m.o > 0; m.position.set(m.g.x, m.g.y, 0); m.scale.setScalar(m.g.R * 1.25 + .8); m.d = Math.min(1, m.d + dt / .5); m.material.uniforms.d.value = m.d; m.material.uniforms.k.value = Math.max(0, m.o / .55); }
    copP.forEach((p, i) => { if (p.o > 0) { p.o -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.h * dt; } const s = p.o > 0 ? p.s * Math.min(1, p.o) : 0; E.set(p.a, p.a * 1.3, 0); M.compose(V.set(p.x || 0, p.y || 0, p.z || 0), Q.setFromEuler(E), S.set(s, s * .6, s)); cop.setMatrixAt(i, M); }); cop.instanceMatrix.needsUpdate = true;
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
      resimK.position.set(0, -d * 3, d * 3.3); resimK.up.set(0, 0, 1); resimK.lookAt(0, 0, 0);
      const cc = new T.Color(), ca = ren.getClearAlpha(); ren.getClearColor(cc); ren.setClearColor(0, 0);
      ren.setRenderTarget(rt); ren.clear(); ren.render(resimS, resimK);
      resimMat.uniforms.t.value = rt.texture; pisQ.material = resimMat; ren.setRenderTarget(out); ren.clear(); ren.render(pisSc, pisCam);
      const b = new Uint8Array(rw * rh * 4); ren.readRenderTargetPixels(out, 0, 0, rw, rh, b); ren.setRenderTarget(null); ren.setClearColor(cc, ca);
      resimS.remove(o.g); o.alev?.material.dispose(); rt.dispose(); out.dispose();
      const c = document.createElement('canvas'); c.width = rw; c.height = rh; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.buffer), rw, rh), 0, 0); return c.toDataURL('image/png');
    })();
  }
  function kucukResimler() { return GEMILER.map(q => gemiResim(q.m)); }

  // Haritadaki küçük gezegen resimleri: gezegeni tek başına çizip resme çevirir
  function resimle(nesne, r, N = 176) {
    const ad = nesne.parent, s = new T.Scene(), z = nesne.position.clone(), v = nesne.visible, rt = new T.WebGLRenderTarget(N, N), k = new T.PerspectiveCamera(20, 1, 1, 40000), q = r * 7.4; nesne.position.set(0, 0, 0); nesne.visible = true; s.add(nesne); k.position.set(0, -q * .12, q); k.lookAt(0, 0, 0); const cc = new T.Color(), ca = ren.getClearAlpha(); ren.getClearColor(cc);
    ren.setClearColor(0, 0); ren.setRenderTarget(rt); ren.clear(); ren.render(s, k); const b = new Uint8Array(N * N * 4); ren.readRenderTargetPixels(rt, 0, 0, N, N, b); ren.setRenderTarget(null); ren.setClearColor(cc, ca); rt.dispose(); nesne.position.copy(z); nesne.visible = v; ad.add(nesne);
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = ((N - 1 - j) * N + i) * 4, o = (j * N + i) * 4; let m = 0; for (let e = 0; e < 3; e++) { const g = Math.pow(b[a + e] / 255, 1 / 2.2) * 255; d.data[o + e] = g; m = Math.max(m, g); } const ic = Math.hypot(i - N / 2, j - N / 2) < N / 2 * .76; d.data[o + 3] = ic && b[a + 3] ? 255 : Math.min(255, m * 1.3); } x.putImageData(d, 0, 0); return c;
  }
  // --- Yavaş makinede kaliteyi kendiliğinden düşür ---
  let yavas = 0, kademe = 0;
  let temizD = null; const eskiD = {};
  function dunyaRengi(temiz) { // oyunun sonunda Dünya yeniden mavi olur
    const g = gezegenler.find(q => q.id == 'dunya'), u = g.mat.uniforms, h = g.grup.children.map(m => m.material?.uniforms?.h?.value).find(Boolean); if (!eskiD.d) Object.assign(eskiD, { d: u.d.value, b: u.b.value, hava: u.hava.value.clone(), sehir: u.sehir.value.clone() });
    if (temiz) temizD ||= { d: gezDoku(11), b: gezDoku(8), hava: new T.Vector3(.35, .65, 1.3), sehir: new T.Vector3(2.4, 1.9, 1) }; const k = temiz ? temizD : eskiD; u.d.value = k.d; u.b.value = k.b; u.hava.value.copy(k.hava); h?.copy(k.hava); u.sehir.value.copy(k.sehir); u.kirli.value = temiz ? 0 : 1; u.su.value = temiz ? 1 : 0;
  }
  // oto: yavaşlarsa kendisi düşürür, hizli: baştan hafif, yuksek: hiç düşürmez
  let mod = 'oto'; const ORAN = Math.min(devicePixelRatio || 1, mobil ? 1.6 : 2);
  function ornekAyar(n) { for (const rt of [comp.renderTarget1, comp.renderTarget2]) if (rt && rt.samples !== n) { rt.samples = n; rt.dispose(); } }
  function kalite(m) { if (m == mod && m != 'hizli') return; mod = m; kademe = yavas = 0; gun.castShadow = m != 'hizli'; bloom.enabled = true; ornekAyar(m == 'hizli' ? 0 : mobil ? 2 : 4); oran = m == 'hizli' ? Math.min(1, ORAN) : ORAN; boyut(); }
  function performans(dt) { if (mod != 'oto') return; yavas = dt > .026 ? yavas + dt : Math.max(0, yavas - dt * 2); if (yavas > 2.5 && kademe < 4) { yavas = 0; kademe++; if (kademe == 1) { gun.castShadow = false; oran = Math.min(oran, 1.25); } if (kademe == 2) { ornekAyar(0); oran = 1; } if (kademe == 3) bloom.enabled = false; if (kademe == 4) oran = .7; boyut(); } }
  return { ren, sc, cam, kur, boyut, guncelle, ciz: () => comp.render(), ates, duman, patla, halka, kivilcim, kalkanVur, mermiCiz, isinCiz, izCiz, simsek, fener, gezegenler, resimle, dunyaya, ekrana, kucukResimler, gemiResim, performans, kalite, dunyaRengi, sars: v => sarsinti = Math.min(1.6, sarsinti + v), get W() { return W; }, get H() { return H; } };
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
  function ornekler() { for (const [ad, L] of Object.entries(SESLER)) L.forEach(async b => { try { const h = Uint8Array.from(atob(b), q => q.charCodeAt(0)), d = await c.decodeAudioData(h.buffer); (orn[ad] ||= []).push(d); if (ad == 'motor') motorKur(d); } catch {} }); }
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
