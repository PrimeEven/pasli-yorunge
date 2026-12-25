# Hikâyenin sonradan eklenen karakterleri: aracı Dask, Baron Ozrik, uzaylı dost Sael ve Bilge Oune.
# Araçlar portre2.py ile ortaktır. Çalıştır: python blender/portre3.py <çıktı klasörü> <boy> <örnek> [ad...]
import pathlib
_ben, _ad = __file__, __name__
__file__, __name__ = str(pathlib.Path(__file__).with_name('portre2.py')), 'portre2'
exec(open(__file__).read())
__file__, __name__ = _ben, _ad

# ---- Uzaylılar: insan gövdesi, geriye ve yukarı uzayan kafatası, kulaksız baş, iri gözler ----
_bicim = bicim
def s_goz(v):   # göz küresinin yarıçapı
    y = v[nokta_('helper-l-eye')]
    return (y[:, 1].max() - y[:, 1].min()) / 2
def bicim(k):
    v = _bicim(k)
    if k.get('uzayli'):
        E = v[nokta_('helper-l-eye')].mean(0)
        h = np.clip((v[:, 1] - E[1] - .12) / 1., 0, 1.4) * (v[:, 1] > E[1] - 1)
        ark = np.clip((E[2] - v[:, 2]) / 1.6, 0, 1)
        v[:, 1] += k['uzayli'] * h ** 1.2 * (.35 + .75 * ark)
        v[:, 2] -= k['uzayli'] * h ** 1.2 * (.25 + .8 * ark)
        # gözler büyür, çevresi yumuşakça uyar
        for q in (1, -1):
            c = E * A([q, 1, 1])
            w = (1 - yum(.2, .75, np.linalg.norm(v - c, axis=1)))[:, None]
            v += ((v - c) * k['gozK'] - A([0, 0, .32 * k['gozK'] * s_goz(v)])) * w
        # kulaklar başa gömülür
        w = np.clip(maske('ears') * 1.6, 0, 1) * (np.abs(v[:, 1] - E[1]) < 1.2)
        v[:, 0] -= np.sign(v[:, 0]) * w * np.clip(np.abs(v[:, 0]) - .60, 0, 1) * .97
    return v


def deri_uzay(k):
    t, d, u = (A(lin(k[a])[:3]) for a in ('ten', 'desen', 'uc'))
    def f(s, V, w):
        m = ayna(V)
        ust = yum(.25, 1.5, V[:, 2] + .5 * V[:, 1])[:, None]
        c = np.tile(t, (len(V), 1)) * (1 - ust) + d * ust
        # başın arkasına doğru akan çizgiler
        a = np.sin(m[:, 0] * 15 + 2.2 * np.sin(V[:, 2] * 3 + V[:, 1] * 2)) * .5 + .5
        c = c * (1 - .38 * (yum(.62, .95, a) * yum(.32, .9, V[:, 2]))[:, None])
        n = np.sin(V[:, 0] * 47 + 3 * np.sin(V[:, 2] * 21)) * np.sin(V[:, 2] * 43 + 2 * np.sin(V[:, 0] * 27))
        c = c * (1 + .1 * n[:, None])
        q = np.exp(-(np.linalg.norm((m - A(s.on(s.goz[0], s.goz[2]))) / A([.3, .3, .22]), axis=1)) ** 2)[:, None]
        c = c * (1 - .45 * q)
        q = np.exp(-(np.linalg.norm((m - A(s.on(.46, -.22))) / A([.2, .3, .12]), axis=1)) ** 2)[:, None] * .4
        c = c * (1 - q) + u * q
        q = yum(.25, .8, w['dudak'])[:, None] * .55
        return np.clip(c * (1 - q) + u * .7 * q, 0, 1)
    return f


def goz_uzay(s, ana):
    """Akı olmayan, içinden ışıyan göz."""
    k = s.k
    ir = A(lin(k['iris'])[:3])
    m = mat('goz', puruz=.04, kat=1, renkA='renk')
    n, mm = 160, 110
    U, W = np.meshgrid(np.linspace(0, 2 * math.pi, n, endpoint=False), np.linspace(0, math.pi, mm))
    yer = np.stack([np.sin(W) * np.cos(U), -np.cos(W), np.sin(W) * np.sin(U)], -1).reshape(-1, 3)
    a, th = W.ravel(), U.ravel()
    f = [((j * n + i), (j * n + (i + 1) % n), ((j + 1) * n + (i + 1) % n), ((j + 1) * n + i)) for j in range(mm - 1) for i in range(n)]
    for y in (1, -1):
        o = s.goz * A([y, 1, 1])
        b = A(k.get('hedef', (.5, -6., .1)), float) - o
        R = A(Vector((0, -1, 0)).rotation_difference(Vector(b / np.linalg.norm(b))).to_matrix())
        g = np.clip((a - .2) / .62, 0, 1)[:, None]
        te = (.75 + .4 * np.sin(th * 41) * np.sin(th * 17 + 1))[:, None]
        c = ir * te * (1.5 * (1 - g) ** 1.5 + .015)
        c = np.where((np.hypot(np.sin(a) * np.cos(th) * 1.25, np.sin(a) * np.sin(th)) < .3)[:, None] & (a < 1)[:, None], .002, c)
        ag('goz', (yer * s.gr * 1.015) @ R.T + o, f, m, c, ana)


def bas_uzayli(k, kp):
    s = Insan(k, kp)
    b = bos()
    b['insan'] = 1
    m = mat('deri', puruz=.36, sss=.25, kat=.25, renkA='renk')
    s.deri(b, m, deri_uzay(k))
    goz_uzay(s, b)
    pr = mat('pirilti', k['isik'], isik=5)
    # alından geriye giden ışıklı noktalar
    for i in range(7):
        z = .34 + i * .15
        for q in (1, -1):
            top(tuple(s.on(q * (.09 + i * .034), z, -.004)), .026 - i * .0021, pr, b, (1, .5, 1.25))
    for i in range(4):
        for q in (1, -1):
            top(tuple(s.on(q * (.47 + i * .035), .12 - i * .105, -.002)), .018 - i * .002, pr, b, (1, .5, 1.2))
    return s, b


def sael(kp):
    k = dict(uzayli=.4, gozK=.42, erkek=.42, yasli=0., kasli=.4, kilo=.32, ten='#7f9fd0', desen='#4b4f9e', uc='#a77fd6', iris='#8ff4e4', isik='#8dfbe6', kol=43,
             koken=dict(asian=.6, african=.4), ayar={'eyes/eye-scale-incr': 1., 'nose/nose-scale-horiz-decr': .7, 'nose/nose-scale-depth-decr': .8, 'nose/nose-volume-decr': .6, 'chin/chin-width-decr': .5, 'chin/chin-triangle': .4, 'mouth/mouth-scale-horiz-decr': .3, 'cheek/cheek-bones-incr': .5},
             ifade={'mouth-corner-puller': .45, 'eyebrows-*-inner-up': .3})
    s, b = bas_uzayli(k, kp)
    ke, ip, is_ = mat('keten', '#d6cdb8', puruz=.85, cizik=60), mat('ipek', '#2f6f80', puruz=.5, cizik=40), mat('isilti', '#8dfbe6', isik=4)
    sekil('ic', ust_(s, .04, .5), ip, **GK)
    sekil('govde', ust_(s, .11, .62, .08, acik=.42, derin=.1), ke, **GK)
    sekil('yaka', yaka_(s, -2.0, -1.42, .68, .86, .045, .2), ke, **YK)
    halka('boyun', (0, .2, -1.62), .6, .026, mat('gumus', '#b8c4cc', 1, .25), None, (.28, 0, 0), (1, 1, 1))
    c = cep(s, 0, -2.2, .1)
    top(tuple(c), .085, is_, None, (.8, .5, 1.3))
    halka('tas', tuple(c), .11, .016, mat('gumus2', '#b8c4cc', 1, .25), None, (1.57, 0, 0), (.85, 1.3, 1))
    return b, '#bfe6ff', '#8f7bff', '#16183a'


def oune(kp):
    k = dict(uzayli=.55, gozK=.34, erkek=.15, yasli=.9, kasli=.3, kilo=.3, ten='#b9b0d8', desen='#7d6bb4', uc='#d79ac8', iris='#ffd98a', isik='#ffe2a0', kisik=.22, kirisik=.8, kol=42,
             koken=dict(asian=.5, caucasian=.5), ayar={'eyes/eye-scale-incr': .8, 'nose/nose-scale-horiz-decr': .7, 'nose/nose-scale-depth-decr': .7, 'nose/nose-volume-decr': .5, 'chin/chin-width-decr': .4, 'cheek/cheek-bones-incr': .7, 'mouth/mouth-scale-horiz-decr': .25},
             ifade={'mouth-corner-puller': .25})
    s, b = bas_uzayli(k, kp)
    al, be, mo = mat('altin', '#d9b565', 1, .25), mat('kumas', '#ece4d2', puruz=.8, cizik=60), mat('mor', '#5b3f86', puruz=.6, cizik=45)
    P = [tuple(s.on(x, .3 + .13 * math.cos(x * 3.4), -.018)) for x in np.linspace(-.66, .66, 15)]
    boru(P, .02, al, b)
    c = s.on(0, .43)
    top((c[0], c[1] - .03, c[2]), .055, mat('tas', '#ffe2a0', isik=3), b, (.8, .6, 1.3))
    sekil('ic', ust_(s, .05, .56), be, **GK)
    sekil('govde', ust_(s, .13, .74, .1, acik=.5, derin=.25), mo, **GK)
    def yk(P):   # omuzdan başın arkasına yükselen yaka
        q = P - A((0, .34, 0)); t = np.clip((P[..., 2] + 1.85) / 1.5, 0, 1)
        R = np.hypot(q[..., 0], q[..., 1]) - (.78 + .4 * t ** 1.2)
        d = np.maximum(np.abs(R) - .03, np.maximum(-1.95 - P[..., 2], P[..., 2] + .62 - .5 * np.clip(q[..., 1] + .2, -1, 1)))
        return np.maximum(d, -(q[..., 1] - .05 + np.abs(q[..., 0]) * .3)) * .8
    sekil('yaka', yk, be, lo=(-1.4, -1.1, -2.2), hi=(1.4, 1.7, .4))
    for i in range(3):
        L = [tuple(cep(s, x, -2.1 - i * .2 - .22 * (1 - (x / .62) ** 2), .15)) for x in np.linspace(-.62, .62, 9)]
        boru(L, .017, al)
    return b, '#ffe9c8', '#a78bff', '#241a3c'


def dask(kp):
    k = dict(erkek=1., yasli=.22, kasli=.4, kilo=.25, ten='#b98a6c', dudakR='#8d594b', dudakG=.6, iris='#9fb0a0', kasR='#15110f', kasK=.9, kasE=.5, sakalG=.55, kisik=.16, kirpik=.7, kirisik=.35, halkaG=1.1, kol=42, hedef=(1.6, -6., .1),
             koken=dict(caucasian=.8, asian=.2), ayar={'cheek/cheek-volume-decr': .6, 'cheek/cheek-bones-incr': .5, 'nose/nose-hump-incr': .35, 'nose/nose-point-down': .3, 'chin/chin-triangle': .5, 'head/head-oval': .3},
             ifade={'mouth-corner-puller': .3, 'eyebrows-left-up': .4, 'eyebrows-right-down': .2})
    s, b = bas(k, kp); F = s.F; m = sac_mat('#0f0d10', .22, .5)
    sart = lambda v: (v[:, 2] > .47 + np.clip(-v[:, 1], 0, 1) * .4 - .95 * np.clip(v[:, 1] + .3, 0, .85)) & (v[:, 2] > -.42) & (np.abs(v[:, 0]) < .78)
    teller('sac', tara(F, s.yuzey(9000, sart), lambda p, t: np.c_[p[:, 0] * .15, 1 + 0 * p[:, 0], np.where(p[:, 1] < .2, .16, -.9) - .7 * t], 1.0, 18, .045, .4, dag=.035, tut=1), .0058, m, b)
    biyik(s, b, m, 380, .07, .012)
    al, me = mat('altin', '#d9a441', 1, .2), mat('metal', '#5c6066', 1, .3)
    e = s.kulak_yer
    halka('kupe', (e[0] + .02, e[1] - .05, e[2] - .3), .055, .011, al, b, (1.57, .2, 0))
    silindir('alici', (-e[0] - .02, e[1], e[2]), (-e[0] - .1, e[1] - .02, e[2]), .1, me, b, .02)
    top((-e[0] - .1, e[1] - .06, e[2] + .02), .02, mat('led', '#ff3a6a', isik=8), b)
    boru([(-e[0] - .06, e[1] - .06, e[2] - .04), (-e[0] + .02, -.42, -.36), tuple(s.on(-.48, -.4, -.05))], .012, me, b)
    sekil('ic', ust_(s, .045, .62), mat('gomlek', '#5a1f3a', puruz=.35, cizik=50), **GK)
    sekil('icy', yaka_(s, -2.0, -1.3, .7, .74, .035, .2), mat('gomlek2', '#5a1f3a', puruz=.35, cizik=50), **YK)
    pa = mat('palto', '#1b1d24', puruz=.45, cizik=26, kir=.3)
    sekil('govde', ust_(s, .14, .84, .09, acik=.5, derin=.3), pa, **GK)
    def yk(P):   # kalkık palto yakası
        q = P - A((0, .3, 0)); t = np.clip((P[..., 2] + 1.95) / 1.2, 0, 1)
        R = np.hypot(q[..., 0], q[..., 1]) - (.86 + .22 * t)
        d = np.maximum(np.abs(R) - .045, np.maximum(-2.05 - P[..., 2], P[..., 2] + 1.0 - .22 * q[..., 1]))
        return np.maximum(d, -(q[..., 1] + .42 + np.abs(q[..., 0]) * .1)) * .8
    sekil('yaka', yk, pa, lo=(-1.4, -1.2, -2.3), hi=(1.4, 1.7, -.3))
    boru([tuple(cep(s, x, z, .09)) for x, z in ((-.3, -2.05), (-.15, -2.4), (0, -2.52), (.15, -2.4), (.3, -2.05))], .014, al)
    return b, '#b8d8e8', '#ff4a7a', '#1d1220'


def ozrik(kp):
    k = dict(erkek=1., sert=.6, yasli=.62, kasli=.6, kilo=1., ten='#b27a5a', dudakR='#844a3c', dudakG=.6, iris='#5a4326', kasR='#2a2422', kasK=1.5, kasE=.4, sakalG=.35, kisik=.14, kirpik=.5, kirisik=1., halkaG=1., kol=38,
             ayar={'head/head-fat-incr': .8, 'head/head-square': .4, 'neck/neck-double-incr': .7, 'neck/neck-scale-horiz-incr': .5, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-volume-incr': .5, 'chin/chin-width-incr': .5}, ifade={'eyebrows-*-down': .35, 'mouth-depression': .3})
    s, b = bas(k, kp); F = s.F; m = sac_mat('#6f6a66', .3, .5)
    sart = lambda v: (v[:, 2] < .42) & (v[:, 2] > -.42) & (v[:, 1] > -.12) & (np.abs(v[:, 0]) < .84)
    teller('sac', tara(F, s.yuzey(5200, sart), lambda p, t: np.c_[p[:, 0] * .1, 1 + 0 * p[:, 0], -.5 + 0 * p[:, 0]], .22, 6, .025, dag=.12), .0055, m, b)
    biyik(s, b, m, 2300, .24, .05, .0, .1)
    al, si = mat('altin', '#e0a93c', 1, .18), mat('siyah', '#17161b', puruz=.55, cizik=60)
    a = s.on(s.agiz_en - .06, s.agiz[2])
    # puro
    c0, c1 = Vector(tuple(a)) + Vector((0, .08, -.01)), Vector(tuple(a)) + Vector((.2, -.5, -.1))
    silindir('puro', c0, c1, .05, mat('tutun', '#4a2a18', puruz=.9, kir=.5), b, .01); silindir('bant', c0.lerp(c1, .35), c0.lerp(c1, .45), .0525, al, b, .002)
    silindir('kor', c1, c1 + (c1 - c0).normalized() * .035, .047, mat('kor', '#ff5a1c', isik=5), b, .01)
    sekil('ic', ust_(s, .05, .74), mat('gomlek', '#e8e2d6', puruz=.7, cizik=60), **GK)
    sekil('icy', yaka_(s, -1.95, -1.22, .84, .86, .04, .1), mat('gomlek2', '#e8e2d6', puruz=.7, cizik=60), lo=(-1.4, -1.4, -2.35), hi=(1.4, 1.4, -.7), vx=.017)
    sekil('govde', ust_(s, .15, .92, .09, acik=.42, derin=.3), si, **GK)
    c = cep(s, 0, -2.0, .06)
    sekil('kravat', lambda P: np.maximum(np.abs(s.govde(.09, .05)(P)) - .035, np.abs(P[..., 0]) - np.clip(.09 + .1 * (-2.0 - P[..., 2]), .07, .2) + 9 * (P[..., 2] > -1.85) + 9 * (P[..., 1] > .1)), mat('kravat', '#8a1522', puruz=.4, cizik=50), **GK)
    c = cep(s, .78, -2.35, .17); top(tuple(c), .07, al, None, (1, .5, 1)); halka('rozet', tuple(c), .1, .015, al, None, (1.57, 0, 0))
    G = s.govde(.2, .1); L = []; rs = np.random.default_rng(5)   # paltonun kürk yakası
    for i in range(7000):
        g = rs.uniform(-2.35, 2.35); r = rs.uniform(.95, 1.32); q = A([math.sin(g) * r * 1.15, .25 + math.cos(g) * r * .9, 0.]); z = np.linspace(-2.8, -.9, 60)
        u = G(np.c_[np.full(60, q[0]), np.full(60, q[1]), z]); j = np.where(u < .02)[0]; q[2] = z[j[-1]] if len(j) else -2.2
        if q[2] > -1.: continue
        y = A([math.sin(g), math.cos(g), .6]) + rs.normal(size=3) * .5; y /= np.linalg.norm(y); L.append(A([q + y * w * .2 + A([0, 0, -.12 * w * w]) for w in np.linspace(0, 1, 5)]))
    teller('kurk', L, .0075, sac_mat('#241d1b', .5, .6))
    return b, '#ffd9a8', '#e0a83c', '#24160c'


UST.update(sael=.1, oune=.16)
FON.update(dask='#8a5a86', sael='#7fb0d8', oune='#c8a86a', ozrik='#b8863c')
KISI.update(dask=(dask, .38, .02, .05), sael=(sael, -.36, .02, -.03), oune=(oune, .34, .0, 0), ozrik=(ozrik, -.36, .03, 0))
if __name__ == '__main__':
    for a in sys.argv[4:] or [q + e for q in ('dask', 'sael', 'oune', 'ozrik') for e in ('', '+')]:
        ciz(a.rstrip('+'), a.endswith('+'))
