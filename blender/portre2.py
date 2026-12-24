exec(open(__file__.replace('portre2.py', 'portre.py')).read()); sys.path.insert(0, str(pathlib.Path(__file__).parent)); import cizim
on = lambda p: p[:, 1] < -.1
def govde_kumas(P, gen=1., yuk=0):  # omuz ve göğüs
    M = ayna(P); d = kaps(M, (.25, .32, -2.0 + yuk), (1.25 * gen, .3, -2.35 + yuk), .5, .42); return bir(d, elip(P, (0, .1, -2.75 + yuk), (1.25 * gen, .75, .95)), .3)
KG = dict(lo=(-2.1, -1.2, -3.4), hi=(2.1, 1.3, -1.0), vx=.026)
def yaka(P, z0, z1, r0, r1, k=.05, ac=0, y=.24):
    q = P - A([0, y, 0]); t = np.clip((P[..., 2] - z0) / (z1 - z0), 0, 1); R = np.hypot(q[..., 0], q[..., 1] * .95) - (r0 + (r1 - r0) * t); d = np.maximum(np.abs(R) - k, np.maximum(z0 - P[..., 2], P[..., 2] - z1 - .18 * q[..., 1]))
    return np.maximum(d, -(q[..., 1] + (np.abs(q[..., 0]) - ac) * 1.6 + .02)) * .8 if ac else d * .8
exec(open(pathlib.Path(__file__).with_name('insan.py')).read())
def bas(k, kp):
    """Karakterin derisi, gözleri ve kaşları. Kalan her şey bunun üstüne giyilir."""
    s = Insan(k, kp)
    b = bos()
    b['insan'] = 1
    s.deri(b, mat('deri', puruz=k.get('puruz', .46), sss=.2, renkA='renk'), deri_renk(k))
    gozler(s, b, k.get('gozsuz', ()))
    kas_kirpikler(s, b, k.get('gozsuz', ()))
    return s, b
GK = dict(lo=(-2.9, -1.7, -3.6), hi=(2.9, 1.7, -1.0), vx=.026)
def boyunR(P): return np.hypot(P[..., 0], P[..., 1] - .22 + .22 * (P[..., 2] + 1.4))     # boyun eksenine uzaklık, boyun öne eğik
def ust_(s, pay, boyun=.62, yum_=.05, acik=0., derin=.0):
    """Gövdeyi saran kumaş. boyun yaka deliğinin yarıçapı, acik öndeki V açıklığı."""
    G = s.govde(pay, yum_)
    def f(P):
        kiv = .012 * np.sin(P[..., 0] * 9 + P[..., 2] * 13 + 2 * np.sin(P[..., 1] * 6 + P[..., 2] * 4))
        d = np.maximum(G(P) + kiv, np.maximum(boyun - boyunR(P), P[..., 2] + 1.3 - .35 * P[..., 1]))
        if acik:
            d = np.maximum(d, np.where(P[..., 1] < .1, (acik * np.clip((P[..., 2] + 3.2 - derin) / 1.6, 0, 1.5) - np.abs(P[..., 0])) * .7, -9))
        return d
    return f
def yaka_(s, z0, z1, r0, r1, k=.04, ac=0., egim_=.28):
    """Boynun çevresinde dik yaka. r0 ve r1 alt ve üst yarıçap, ac öndeki açıklık."""
    G = s.govde(.02, .06)
    def f(P):
        z = P[..., 2] - egim_ * P[..., 1]
        t = np.clip((z - z0) / (z1 - z0), 0, 1)
        d = np.maximum(np.abs(boyunR(P) - r0 - (r1 - r0) * t) - k, np.maximum(z0 - z, z - z1))
        if ac:
            d = np.maximum(d, np.where(P[..., 1] < .2, (ac * (.35 + t) - np.abs(P[..., 0])) * .8, -9))
        return np.maximum(d, -G(P) - .12) * .8
    return f
YK = dict(lo=(-1.15, -1.3, -2.35), hi=(1.15, 1.3, -.7), vx=.015)
def cep(s, x, z, ic=0.): # göğsün önündeki nokta
    return s.on(x, z, -ic)
def aski_(s, x, ic): # önden omza çıkan askının yolu, yüzeye dik uzaklıkta
    L = [s.bvh.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0))) for z in (-3.1, -2.7, -2.4, -2.15)] + [s.bvh.ray_cast(Vector((x, y, -.9)), Vector((0, 0, -1))) for y in (-.35, -.15, .05, .25, .45)]
    return [tuple(A(h) + A(n) * ic) for h, n, *_ in L]
def orla(kp):
    k = dict(erkek=.0, yasli=.85, kasli=.5, kilo=.42, ten='#b98060', dudakR='#93503f', dudakG=.6, iris='#5d7f6a', kasR='#8d877c', kasK=.7, kisik=.04, halkaG=.9, kirisik=1., kol=42,
             koken=dict(caucasian=.75, asian=.25), ayar={'nose/nose-hump-incr': .45, 'nose/nose-scale-vert-incr': .15, 'cheek/cheek-bones-incr': .5, 'head/head-oval': .3, 'chin/chin-prominent-incr': .25},
             ifade={'mouth-corner-puller': .5}, leke=[(-.5, -.5, (.16, .3, .08), .5), (.3, .5, (.18, .3, .05), .35)])
    s, b = bas(k, kp); F = s.F; m = sac_mat('#aaa59b', .38, .45)
    sart = lambda v: (v[:, 2] > .46 + np.clip(-v[:, 1], 0, 1) * .4 - .8 * np.clip(v[:, 1] + .3, 0, .9)) & (np.abs(v[:, 0]) < .78) & (v[:, 2] > -.35)
    T = A((0, .62, 1.12)); teller('sac', tara(F, s.yuzey(5600, sart), lambda p, t: (T - p), 1.1, 20, .06, dag=.09), .0062, m, b)
    # topuz ve kaçan teller
    rs = np.random.default_rng(2); L = []
    for i in range(1500): a, e, ph = rs.uniform(0, 6.28), rs.uniform(-1.2, 1.2), rs.uniform(0, 6.28); u = np.linspace(0, 2.6, 14); R = .27 * rs.uniform(.86, 1.03); q = np.c_[np.cos(a + u) * np.cos(e * np.cos(u + ph)), np.sin(a + u) * np.cos(e * np.cos(u + ph)), np.sin(e * np.cos(u + ph)) * .85] * R; L.append(q + A((0, .6, 1.24)))
    teller('topuz', L, .0068, m, b)
    teller('kacak', tara(F, s.yuzey(60, lambda v: (np.abs(v[:, 0]) > .5) & (v[:, 2] > .25) & (v[:, 2] < .6) & (v[:, 1] < -.2) & sart(v), 4), lambda p, t: np.c_[p[:, 0] * .25, -.1 + 0 * p[:, 0], -1 + 0 * p[:, 0]], .7, 16, .06, .5, dag=.2, tohum=4, tut=.4), .0042, m, b); halka('bag', (0, .58, 1.06), .14, .032, mat('bag', '#b8431c', puruz=.7), b)
    pr, dm, cam = mat('pirinc', '#b08040', 1, .3, kir=.6), mat('deri2', '#33211a', puruz=.6, cizik=30), mat('cam', '#ff9a3c', puruz=.08, kat=1, isik=.55)
    for q in (1, -1):
        c = Vector(s.on(q * .25, .62)) + Vector((0, -.05, 0)); d = Vector((q * .2, -1, .5)).normalized(); silindir('g', c - d * .14, c + d * .08, .205, dm, b); silindir('g2', c + d * .06, c + d * .14, .195, pr, b, .02); silindir('c', c + d * .13, c + d * .148, .15, cam, b, .008)
        for j in range(6): a = j * 1.047; u = d.orthogonal().normalized(); w = d.cross(u); top(c + d * .142 + (u * math.cos(a) + w * math.sin(a)) * .172, .012, pr, b)
    k0 = s.on(0, .64); silindir('kopru', (-.08, k0[1] - .06, .66), (.08, k0[1] - .06, .66), .03, pr, b)
    kemer(s, b, dm, .52, .1, .07)
    tu = mat('tulum', '#a8481c', puruz=.8, kir=.6, cizik=40); sekil('atlet', ust_(s, .035, .6), mat('atlet', '#4c4a45', puruz=.9, cizik=60), **GK); sekil('govde', ust_(s, .1, .66, .09, acik=.34, derin=.3), tu, **GK); sekil('yaka', yaka_(s, -2.05, -1.32, .7, .84, .045, .24), tu, **YK)
    gr = mat('gri', '#4b4f52', .8, .4, kir=.5)
    for q in (1, -1): boru(aski_(s, q * .84, .17), .05, gr if q > 0 else dm)
    c = cep(s, .77, -2.45, .16); silindir('toka', tuple(c + A([0, .03, 0])), tuple(c - A([0, .08, 0])), .095, pr); return b, '#ff9a50', '#3c6fa0', '#2a1710'
def kemer(s, b, m, z, eg_, kal):
    """Başı saran kayış, kafanın gerçek çevresini izler."""
    P = []
    for a in np.linspace(0, 2 * math.pi, 72, endpoint=False):
        d = A([math.sin(a), -math.cos(a), 0]); o = A([0, .1, z - eg_ * math.cos(a) * -1]); r = 0.
        t = np.linspace(.3, 1.6, 90); u = ornek(s.F, o + t[:, None] * d); P.append(o + d * (t[np.argmax(u > .035)]))
    P = A(P); n = len(P); d = P - P.mean(0); d[:, 2] = 0; d /= np.linalg.norm(d, axis=1, keepdims=True)
    K_ = [(-.012, -kal), (.022, -kal), (.022, kal), (-.012, kal)]; V = np.concatenate([P + d * r + A([0, 0, h]) for r, h in K_]); f = [[i + n * j, (i + 1) % n + n * j, (i + 1) % n + n * ((j + 1) % 4), i + n * ((j + 1) % 4)] for i in range(n) for j in range(4)]
    o = ag('kayis', V, f, m, None, b); w = o.modifiers.new('b', 'BEVEL'); w.width = .01; w.segments = 2; return o
def kaeli(kp):
    k = dict(erkek=.12, yasli=.0, kasli=.45, kilo=.42, ten='#c98f70', dudakR='#b06a5c', dudakG=.75, iris='#2fa7b0', kasR='#1c1a22', kasK=.55, cil=1, kirpik=1.3, halkaG=.3, kol=42,
             koken=dict(caucasian=.6, asian=.4), ayar={'eyes/eye-scale-incr': .25, 'chin/chin-width-decr': .25, 'nose/nose-scale-horiz-decr': .15, 'head/head-oval': .4, 'mouth/mouth-lowerlip-volume-incr': .2}, ifade={'mouth-corner-puller': .3})
    s, b = bas(k, kp); F = s.F; m = sac_mat('#16323c', .28, .5)
    sart = lambda v: (v[:, 2] > .5 + np.clip(-v[:, 1], 0, 1) * .36 - .95 * np.clip(v[:, 1] + .3, 0, .85)) & (v[:, 2] > -.4) & (np.abs(v[:, 0]) < .76)
    def yon(p, t): q = np.where(p[:, 0] > -.2 + .012 * np.sin(p[:, 1] * 31 + p[:, 2] * 57), 1., -1.); return np.c_[q * (1.0 if t < .35 else .02), np.where(p[:, 1] < -.2, .05 + .3 * t, .15), np.full(len(p), .1 - 1.6 * t)]
    teller('sac', tara(F, s.yuzey(9500, sart), yon, 1.45, 24, .12, .8, dag=.09, tut=.85), .0062, m, b)
    be, ca, me = mat('beyaz', '#d9dcd8', 0, .35, kir=.18), mat('cizgi', '#39e0d8', isik=5), mat('metal', '#59636b', .9, .3); e = s.kulak_yer; X = e[0] + .1
    for q in (1, -1): silindir('kulak', (q * (X - .08), e[1], e[2]), (q * (X + .06), e[1], e[2]), .2, be, b, .03); silindir('k2', (q * (X + .055), e[1], e[2]), (q * (X + .075), e[1], e[2]), .12, me, b); halka('k3', (q * (X + .075), e[1], e[2]), .095, .01, ca, b, (0, 1.57, 0))
    a_ = s.on(s.agiz_en + .1, s.agiz[2] - .02); boru([(X, e[1] - .1, e[2] - .08), (X - .1, -.45, -.35), (a_[0] + .2, a_[1] + .02, a_[2] + .06), (a_[0], a_[1] - .1, a_[2])], .016, me, b); top((a_[0] - .01, a_[1] - .11, a_[2]), .032, mat('mik', '#15181b', puruz=.7), b)
    tz = 1.11 + .13; boru([(q * (X + .0), e[1], e[2] + .1) if i == 0 else p for q in (1,) for i, p in enumerate([None, (X - .02, e[1], .45), (.62, e[1], .98), (0, e[1], tz + .05), (-.62, e[1], .98), (-X + .02, e[1], .45), (-X, e[1], e[2] + .1)])], .032, be, b)
    sekil('ic', ust_(s, .035, .5), mat('ic', '#15262b', puruz=.7), **GK); sekil('govde', ust_(s, .075, .58, .06), mat('takim', '#1d5560', puruz=.62, cizik=55, kir=.3), **GK)
    U = ust_(s, .13, .62, .09); sekil('omuz', lambda P: np.maximum(U(P), .46 - np.abs(P[..., 0]) + .3 * (P[..., 2] + 2)), be, **GK); sekil('yaka', yaka_(s, -2.05, -1.22, .64, .74, .045, .13), be, **YK)
    for q in (1, -1): boru([tuple(cep(s, q * x, z, .1)) for x, z in ((.16, -3.1), (.18, -2.4), (.22, -1.95), (.25, -1.78))], .014, ca)
    c = cep(s, .72, -2.45, .14); silindir('rozet', tuple(c + A([0, .04, 0])), tuple(c - A([0, .03, 0])), .07, ca); return b, '#8fe8ff', '#ff8a5c', '#0c2329'
def dravik(kp):
    k = dict(erkek=1., yasli=.42, kasli=.72, kilo=.55, ten='#8d5c40', dudakR='#6f4033', dudakG=.6, iris='#6e4a22', kasR='#17130f', kasK=1.25, kasE=.7, yara=1, sakalG=.45, kisik=.0, kirpik=.6, kirisik=.8, kol=40,
             koken=dict(caucasian=.7, african=.3), ayar={'head/head-square': .4, 'chin/chin-width-incr': .4, 'chin/chin-prominent-incr': .3, 'nose/nose-hump-incr': .4, }, ifade={'mouth-depression': .15, 'eyebrows-*-down': .2})
    s, b = bas(k, kp); F = s.F; m = sac_mat('#1b1815', .45, .5); ag_ = s.agiz[2]; by = s.burun[2]
    teller('sac', tara(F, s.yuzey(5200, lambda v: (v[:, 2] > .34 + np.clip(-v[:, 1], 0, 1) * .3 - .8 * np.clip(v[:, 1] + .3, 0, .9)) & (v[:, 2] < .5) & (v[:, 2] > -.5) & (v[:, 1] > -.55) & (np.abs(v[:, 0]) < .8)), lambda p, t: np.c_[p[:, 0] * .3, .5 + 0 * p[:, 0], -.7 + 0 * p[:, 0]], .1, 4, .02, dag=.3), .0052, m, b)
    biyik(s, b, m, 1500, .16, .03); sakal_(s, b, m, 3600, .035, .01, 0)
    ku, si, al = mat('kumas', '#4b5a34', puruz=.75, cizik=70), mat('siper', '#0d0e0c', puruz=.18, kat=1), mat('altin', '#d8a93e', 1, .25); e = bos(); e.parent = b; O_ = .95; e.scale = (O_, O_, O_); e.location = (0, -.05, .02)
    def sapka(P): q = P - A((0, .08, 1.02)); d = elip(q, (0, .02, .16), (1.12, 1.16, .26)); d = np.maximum(bir(d, elip(q, (0, -.35, .32), (.65, .5, .22)), .25), -(P[..., 2] - .88)); return d
    sekil('sapka', sapka, ku, e, (-1.3, -1.4, .6), (1.3, 1.45, 1.75)); sekil('serit', lambda P: np.maximum(np.abs(np.hypot(P[..., 0] / .98, (P[..., 1] - .1) / 1.09) - .86) - .04, np.abs(P[..., 2] - .75 - .1 * (P[..., 1] * -1) * .6) - .17), mat('serit', '#23291a', puruz=.8, cizik=80), e, (-1.2, -1.2, .4), (1.2, 1.3, 1.2)); sekil('siperlik', lambda P: np.maximum(np.maximum(np.abs(P[..., 2] - .66 - .42 * (P[..., 1] + .75) + .28 * P[..., 0] ** 2) - .022, np.hypot(P[..., 0] / .92, (P[..., 1] + .3) / 1.) - .92), P[..., 1] + .45 + .4 * (1 - P[..., 0] ** 2)), si, e, (-1.2, -1.5, .1), (1.2, 0, 1))
    top((0, -.93, .87), .085, al, e, (1, .4, 1.1)); [boru([(0, -.92, .87), (q * .12, -.93, .9), (q * .25, -.88, 1.0)], .02, al, e) for q in (1, -1)]; halka('kordon', (0, .1, .67), .87, .018, al, e, (.06, 0, 0), (1, 1.08, 1))
    zr = mat('zirh', '#5a6942', .35, .45, kir=.55); sekil('govde', ust_(s, .09, .74, .08), mat('uni', '#39452a', puruz=.8, cizik=60), **GK); sekil('yaka', yaka_(s, -2.0, -1.28, .8, .8, .05, .07), zr, **YK)
    U = s.govde(.15, .09); sekil('omuz', lambda P: np.maximum(np.abs(U(P)) - .05, 1.0 - np.abs(P[..., 0]) + .3 * (P[..., 2] + 2.1)), zr, **GK)
    for i in range(3): c = cep(s, .5 + i * .17, -2.75, .11); silindir('n', tuple(c + A([0, .04, 0])), tuple(c - A([0, .035, 0])), .06, al if i < 2 else mat('kir', '#a02818', puruz=.4))
    for q in (1, -1): boru([tuple(cep(s, q * x, z, .13)) for x, z in ((.3, -1.98), (.62, -2.12))], .02, al)
    return b, '#ffd9a0', '#7fd06a', '#141a0e'
def biyik(s, b, m, n, boy, kab, kivrim=0., don=0.):
    a, u = s.agiz[2] + .055, s.burun[2] - .045
    teller('biyik', tara(s.F, s.yuzey(n, lambda v: (np.abs(v[:, 0]) < .27) & (v[:, 2] > a - np.abs(v[:, 0]) * .45) & (v[:, 2] < u - .03 - np.abs(v[:, 0]) * .45) & (v[:, 1] < -.7), 3), lambda p, t: np.c_[np.sign(p[:, 0]) * .9, -.2 + 0 * p[:, 0], -.75 + don * t + 0 * p[:, 0]], boy, 7, kab, dag=.2, kivrim=kivrim), .0052, m, b)
def sakal_(s, b, m, n, boy, kab, uzun, kivrim=0.):
    a = s.agiz[2]
    def sart(v):
        x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
        yanak = z < a + .06 + .75 * np.clip(y + .75, 0, .7)              # favoriye doğru yükselen çizgi
        return yanak & (y < -.02) & (z > a - .72 + .55 * np.clip(y + .7, 0, .7)) & ~((x < s.agiz_en + .03) & (z > a - .13) & (y < -.6))
    teller('sakal' if uzun else 'kirli', tara(s.F, s.yuzey(n, sart, 6), (lambda p, t: np.c_[p[:, 0] * -.35 * t, -.4 + .3 * t + 0 * p[:, 0], -1 + 0 * p[:, 0]]) if uzun else (lambda p, t: np.c_[0 * p[:, 0], -.3 + 0 * p[:, 0], -.8 + 0 * p[:, 0]]), boy, 16 if uzun else 2, kab, .3 if uzun else 0, dag=.2 if uzun else .4, kivrim=kivrim, tut=.35 if uzun else 1), .0068 if uzun else .0042, m, b)
def morrok(kp):
    k = dict(erkek=1., yasli=.45, kasli=.95, kilo=.78, ten='#a06a4c', dudakR='#7d4336', dudakG=.6, iris='#a8641c', kasR='#20130c', kasK=1.4, kasE=.5, kirisik=.8, puruz=.4, kisik=.0, kirpik=.6, gozsuz=(-1,), kol=38,
             ayar={'head/head-square': .4, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-volume-incr': .4, 'chin/chin-width-incr': .4, 'forehead/forehead-nubian-incr': .2}, ifade={'eyebrows-*-down': .25, 'mouth-corner-puller': .2}, leke=[(-.35, .6, (.12, .3, .14), .3)])
    s, b = bas(k, kp); F = s.F; m = sac_mat('#5a2410', .4, .6); E = s.goz
    sakal_(s, b, m, 7500, .8, .1, 1, .12); biyik(s, b, m, 2000, .34, .05, .05, .5)
    pas, ce, kz = mat('pas', '#8a4a26', .85, .42, kir=.75), mat('celik', '#6d6a66', 1, .33, kir=.55), mat('kizil', '#ff2a14', isik=9)
    FD = lambda P: ornek(F, P.reshape(-1, 3)).reshape(P.shape[:-1]); sekil('plaka', lambda P: np.maximum(np.abs(FD(P) - .028) - .03, np.maximum(elip(P, (-.42, -.62, .15), (.38, .6, .42)), .055 + P[..., 0])), pas, b, (-1.1, -1.4, -.6), (.1, .5, .8), .015)
    c, d = Vector((-E[0], E[1] - .13, E[2])), Vector((-.05, -1, 0)).normalized(); silindir('y', c - d * .1, c + d * .1, .165, ce, b, .02); silindir('y2', c + d * .09, c + d * .16, .12, pas, b, .015); silindir('y3', c + d * .15, c + d * .175, .075, kz, b, .01)
    [top(tuple(s.on(x, z, -.055)), .022, ce, b) for x, z in ((-.13, .37), (-.36, .48), (-.6, .33), (-.66, .05), (-.52, -.18))]; e = s.kulak_yer
    boru([(-E[0] - .13, E[1] - .1, .08), tuple(s.on(-.6, .18, -.07)), (-.84, -.25, .22), (-.82, .15, .12)], .028, ce, b); [halka('kupe', (e[0] + .03, e[1] - .06, e[2] - .32 + i * .05), .07, .013, mat('altin', '#d8a03a', 1, .2), b, (1.57, .2, 0)) for i in range(2)]
    dk = mat('kaban', '#3a1512', puruz=.55, cizik=22, kir=.6); sekil('ic', ust_(s, .04, .72), mat('ic', '#2a2522', puruz=.85, cizik=50), **GK); sekil('govde', ust_(s, .15, .8, .1, acik=.4, derin=.1), dk, **GK); rs = np.random.default_rng(8); L = []; G = s.govde(.17, .1)
    for i in range(7500):   # kürk yaka omuza oturur
        a = rs.uniform(-2.55, 2.55); r = rs.uniform(.72, 1.08); q = A([math.sin(a) * r * 1.12, .22 + math.cos(a) * r * .95, 0.]); z = np.linspace(-2.6, -.9, 60); u = G(np.c_[np.full(60, q[0]), np.full(60, q[1]), z]); j = np.where(u < .02)[0]; q[2] = z[j[-1]] if len(j) else -2.2
        if q[2] > -1.: continue
        y = A([math.sin(a), math.cos(a), .6]) + rs.normal(size=3) * .5; y /= np.linalg.norm(y); L.append(A([q + y * w * .24 + A([0, 0, -.14 * w * w]) for w in np.linspace(0, 1, 5)]))
    teller('kurk', L, .0075, sac_mat('#4a3a2e', .6, .6)); U = s.govde(.24, .1); sekil('omuz', lambda P: np.maximum(np.abs(U(P)) - .06, 1.15 - P[..., 0] + .3 * (P[..., 2] + 2.1)), pas, **GK)
    for i in range(3):
        x = 1.3 + i * .24; z = np.linspace(-3, -1.1, 80); u = U(np.c_[np.full(80, x), np.full(80, .1), z]); j = np.where(u < .03)[0]; z0 = z[j[-1]] if len(j) else -2; silindir('diken', (x, .1, z0), (x + .1 + i * .06, .05, z0 + .32), .05, ce)
    return b, '#ff7a4a', '#4a8aff', '#240c08'
def vale(kp):
    k = dict(erkek=1., yasli=.5, kasli=.45, kilo=.28, ten='#e0bda6', dudakR='#b27a72', dudakG=.6, iris='#8f7fe0', kasR='#a8966a', kasK=.75, kasE=1.3, halkaG=.7, kisik=.05, kirpik=.6, puruz=.4, kirisik=.35, kol=42,
             ayar={'cheek/cheek-bones-incr': .7, 'cheek/cheek-volume-decr': .35, 'head/head-oval': .3, 'chin/chin-prominent-incr': .2, 'nose/nose-scale-vert-incr': .2, 'nose/nose-point-width-decr': .3}, ifade={'mouth-corner-puller': .22, 'eyebrows-right-up': .35})
    s, b = bas(k, kp); F = s.F; m = sac_mat('#e9dfc4', .25, .25); E = s.goz
    sart = lambda v: (v[:, 2] > .52 + np.clip(-v[:, 1], 0, 1) * .36 - .95 * np.clip(v[:, 1] + .3, 0, .85)) & (v[:, 2] > -.45) & (np.abs(v[:, 0]) < .78)
    teller('sac', tara(F, s.yuzey(8800, sart), lambda p, t: np.c_[p[:, 0] * .25, 1 + 0 * p[:, 0], np.where(p[:, 1] < .3, .22, -1.) - .9 * t], 1.3, 22, .08, .5, dag=.045, tut=1), .0058, m, b)
    al, mo, ka = mat('altin', '#e0b04c', 1, .18), mat('mor', '#a58aff', isik=4), mat('kadife', '#2c1a4a', puruz=.7, cizik=60); e = s.kulak_yer; y0 = E[1] - .25
    halka('monokl', (E[0], y0, E[2]), .175, .015, al, b, (1.57 + .05, 0, .16)); c = silindir('mc', (E[0], y0, E[2]), (E[0], y0 - .007, E[2]), .168, mat('mcam', '#cbb8ff', puruz=.03), b, .001); q = c.data.materials[0].node_tree.nodes['Principled BSDF']; q.inputs['Alpha'].default_value = .14
    boru([(e[0] - .04, e[1] - .15, e[2] + .2), tuple(s.on(.62, .13, -.07)), tuple(s.on(.55, .1, -.08)), (E[0] + .175, y0 + .03, E[2] + .03)], .012, al, b); boru([(E[0] + .16, y0, E[2] - .06), tuple(s.on(.5, -.5, -.05)), (.5, -.55, -1.25)], .006, al, b); [halka('c', (e[0] + .05, e[1] + .02, e[2] + .2 - i * .12), .045, .011, al, b, (0, 1.57, 0)) for i in range(3)]
    sekil('ic', ust_(s, .045, .62), mat('ic', '#f0e8d8', puruz=.6, cizik=60), **GK); sekil('icy', yaka_(s, -2.0, -1.2, .66, .64, .04), mat('icy', '#f0e8d8', puruz=.6, cizik=60), **YK); sekil('govde', ust_(s, .1, .8, .08, acik=.3, derin=.35), ka, **GK)
    def yk(P): q = P - A((0, .34, 0)); t = np.clip((P[..., 2] + 1.85) / 1.35, 0, 1); R = np.hypot(q[..., 0], q[..., 1]) - (.74 + .42 * t ** 1.3); d = np.maximum(np.abs(R) - .03, np.maximum(-1.95 - P[..., 2], P[..., 2] + .72 - .42 * np.clip(q[..., 1] + .2, -1, 1))); return np.maximum(d, -(q[..., 1] - .12 + np.abs(q[..., 0]) * .3)) * .8
    sekil('yaka', yk, mat('fildis', '#e9dfc8', puruz=.5, cizik=50), lo=(-1.4, -1.1, -2.2), hi=(1.4, 1.7, .2)); sekil('yakaK', lambda P: np.maximum(np.abs(yk(P)), np.abs(P[..., 2] + .72 - .42 * np.clip(P[..., 1] - .14, -1, 1)) - .03) - .022, al, lo=(-1.4, -1.1, -2.2), hi=(1.4, 1.7, .2))
    c = A([0, .22 - .22 * (-1.9 + 1.4) - .66 - .1, -1.9]); top(tuple(c), .085, mo, None, (1, .5, 1.2)); halka('bros', tuple(c), .1, .02, al, None, (1.57, 0, 0), (1, 1.2, 1))
    for q in (1, -1): boru([tuple(cep(s, q * x, z, .11)) for x, z in ((.12, -3.0), (.24, -2.4), (.36, -2.0))], .025, al)
    return b, '#e8d6ff', '#ffb84a', '#1c1230'
UST = dict(arikan=.26, riza=-.02, nazli=.06)
FON = dict(nazli='#7fa6b8', selin='#6cc3c0', arikan='#b9b068', riza='#d08a4a', vale='#a893d8')
KISI = dict(nazli=(orla, -.42, .03, 0), selin=(kaeli, .4, -.02, .05), arikan=(dravik, -.34, .0, 0), riza=(morrok, .36, .04, -.05), vale=(vale, -.44, -.07, .04))
def bos(): o = bpy.data.objects.new('kafa', None); bpy.context.collection.objects.link(o); return o
def isik(c, h, g, boy, r): l = bpy.data.lights.new('i', 'AREA'); l.energy = g; l.size = boy; l.color = lin(r)[:3]; o = bpy.data.objects.new('i', l); o.location = c; o.rotation_euler = (Vector(h) - Vector(c)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
def ciz(ad, kp):
    bpy.ops.wm.read_factory_settings(use_empty=True); f, don, eg, yat = KISI[ad]; b, ana, kenar, zemin = f(kp); s = bpy.context.scene
    if 'insan' in b: cevir(b, eg, yat, don)
    else:
        b.rotation_euler = (eg, yat, don)
        for o in list(bpy.context.collection.objects):
            if o.parent is None and o is not b: o.location.z += .24
    H = (0, -.3, -.28)
    yon = 1 if don < 0 else -1; isik((-2.6 * yon, -4.2, 2.6), H, 290, 1.9, '#fff0e0'); isik((3.4 * yon, -2.4, .2), H, 38, 3, ana); isik((2.6 * yon, 2.4, 1.6), H, 330, 1.2, kenar); isik((-3 * yon, 2.2, .6), H, 150, 1.4, ana); isik((0, -3, -3), H, 14, 2, '#9ab0d0')
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#39424f'); w.node_tree.nodes['Background'].inputs[1].default_value = .22
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = (0, -9.2, .12 + UST.get(ad, 0)); o.rotation_euler = (Vector((0, 0, -.42 + UST.get(ad, 0))) - o.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = 96 if 'insan' in b else 102; bpy.context.collection.objects.link(o); s.camera = o
    s.view_settings.exposure = .55; ham = CIK / f'{ad}{"_k" if kp else ""}'; I, z, n, al = cizim.cek(ham, BOY * 2, BOY * 2, ORN)
    # resim çizime döner, arkasına karakterin kendi renginde boyanmış bir ışık gelir
    k = A(lin(zemin)[:3]) ** .45; ac = A(lin(FON.get(ad, kenar))[:3]) ** .45; g = ac @ A([.3, .59, .11]); ac = np.clip((g + (ac - g) * .72) * .8, 0, 1)
    cizim.yaz(cizim.ciz_(I, z, n, al, arka=(cizim.fon(BOY * 2, BOY * 2, k * .9, ac), 1e6)), f'{ham}.png', BOY); [pathlib.Path(f'{ham}{u}').unlink() for u in ('.exr', '_ham.png')]
if __name__ == '__main__':
    L = sys.argv[4:] or list(KISI)
    for a in L: ciz(a.rstrip('+'), a.endswith('+'))
