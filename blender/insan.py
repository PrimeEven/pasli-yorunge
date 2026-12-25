# Gerçek insan oranlarıyla büst. MakeHuman'ın ücretsiz (CC0) temel gövdesini karaktere göre biçimlendirir.
# INSAN ortam değişkeni MPFB eklentisinin açılmış data klasörünü gösterir. portre2.py içinden çalışır.
import os, json, gzip
from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree
INSAN = pathlib.Path(os.environ.get('INSAN', 'insan/data'))


def _oku():
    V, UV, F, FU, G, g = [], [], [], [], {}, ''
    for s in open(INSAN / '3dobjs/base.obj'):
        p = s.split()
        if not p:
            continue
        if p[0] == 'v':
            V.append([float(q) for q in p[1:4]])
        elif p[0] == 'vt':
            UV.append([float(q) for q in p[1:3]])
        elif p[0] == 'g':
            g = p[1]
        elif p[0] == 'f':
            q = [c.split('/') for c in p[1:]]
            G.setdefault(g, []).append(len(F))
            F.append([int(c[0]) - 1 for c in q])
            FU.append([int(c[1]) - 1 for c in q])
    return A(V), A(UV), F, FU, G


HV, HUV, HF, HFU, HG = _oku()
nokta_ = lambda g: sorted({i for f in HG[g] for i in HF[f]})
UVN = np.zeros((len(HV), 2))
for f_, u_ in zip(HF, HFU):
    UVN[f_] = HUV[u_]
_AG = json.load(open(INSAN / 'rigs/standard/weights.default.json'))['weights']


def hedef(yol):
    """Bir biçim hedefini okur, bütün köşeler için kayma döndürür."""
    d = np.zeros_like(HV)
    for s in gzip.open(INSAN / 'targets' / (yol + '.target.gz'), 'rt'):
        p = s.split()
        if len(p) == 4 and p[0][0] != '#':
            d[int(p[0])] = [float(q) for q in p[1:]]
    return d


def maske(ad):
    """Dudak, kulak gibi bölgelerin maskesi, köşe başına."""
    from PIL import Image
    m = np.asarray(Image.open(INSAN / 'textures' / f'mpfb_{ad}.jpg').convert('L'), np.float32) / 255
    h, w = m.shape
    return m[np.clip(((1 - UVN[:, 1]) * h).astype(int), 0, h - 1), np.clip((UVN[:, 0] * w).astype(int), 0, w - 1)]


ERKEKSI = {'chin/chin-width-incr': .45, 'chin/chin-bones-incr': .5, 'chin/chin-prominent-incr': .4, 'chin/chin-height-incr': .2, 'head/head-square': .4,
           'eyebrows/eyebrows-trans-forward': .55, 'eyebrows/eyebrows-trans-down': .5, 'eyes/eye-scale-decr': .3, 'eyes/eye-eyefold-down': .4,
           'nose/nose-scale-horiz-incr': .3, 'nose/nose-scale-vert-incr': .15, 'nose/nose-width1-incr': .3, 'neck/neck-scale-horiz-incr': .5, 'neck/neck-scale-depth-incr': .4,
           'mouth/mouth-upperlip-volume-decr': .45, 'mouth/mouth-lowerlip-volume-decr': .35, 'mouth/mouth-scale-horiz-incr': .2, 'cheek/cheek-volume-decr': .3}


def erkeksi(k):
    """Erkek yüzü: geniş çene, öne çıkan alçak kaş, kalın boyun, ince dudak, belirsiz kirpik. sert bunun ne kadar belirgin olacağıdır."""
    g = k.get('sert', 1. if k.get('erkek', .5) >= .8 else 0.)
    if not g or 'sert_' in k:
        return k
    k = dict(k, sert_=1)
    a = dict(k.get('ayar', {}))
    for ad, w in ERKEKSI.items():
        a[ad] = max(a.get(ad, 0), 0) + w * g * (.5 if ad in a else 1)
    k.update(ayar=a, kasli=max(k.get('kasli', .5), .7), kirpik=.25, kirpikB=.45, kasK=max(k.get('kasK', 1), .9) * 1.25, kasE=k.get('kasE', 1) * .55, kasY=k.get('kasY', .165) - .03,
             dudakG=min(k.get('dudakG', .8), .38), sakalG=max(k.get('sakalG', 0), .26), alG=.55)
    return k


def bicim(k):
    """Cinsiyet, yaş, köken, kas ve kilo karışımı, ardından yüz ayarları."""
    v = HV.copy()
    er, yas, kas, kilo = k.get('erkek', .5), k.get('yasli', 0.), k.get('kasli', .5), k.get('kilo', .5)
    cins = [('male', er), ('female', 1 - er)]
    yaslar = [('young', 1 - yas), ('old', yas)]
    uc = lambda x, a: [(f'min{a}', max(0, 1 - 2 * x)), (f'average{a}', 1 - abs(2 * x - 1)), (f'max{a}', max(0, 2 * x - 1))]
    for c, wc in cins:
        for y, wy in yaslar:
            for kk, wk in k.get('koken', {'caucasian': 1}).items():
                if wc * wy * wk:
                    v += wc * wy * wk * hedef(f'macrodetails/{kk}-{c}-{y}')
            for m, wm in uc(kas, 'muscle'):
                for t, wt in uc(kilo, 'weight'):
                    if wc * wy * wm * wt:
                        v += wc * wy * wm * wt * hedef(f'macrodetails/universal-{c}-{y}-{m}-{t}')
    for ad, w in k.get('ayar', {}).items():
        kl, t = ad.split('/')
        for a in (['l-' + t, 'r-' + t] if not (INSAN / 'targets' / kl / f'{t}.target.gz').exists() else [t]):
            v += w * hedef(f'{kl}/{a}')
    for ad, w in k.get('ifade', {}).items():
        for a in ([ad.replace('*', 'left'), ad.replace('*', 'right')] if '*' in ad else [ad]):
            v += w * hedef(f'expression/units/caucasian/{a}')
    return v


def kol_indir(v, derece):
    """Kollar gövdeye iner, omuz ağırlıklarla yumuşar."""
    v = v.copy()
    for yan, s in (('L', 1), ('R', -1)):
        w = np.zeros(len(v))
        for ad, L in _AG.items():
            if ad.endswith('.' + yan) and ad.startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal')):
                for i, q in L:
                    w[i] += q
        o = v[nokta_(f'joint-{yan.lower()}-shoulder')].mean(0)
        a = np.radians(derece) * s * np.clip(w, 0, 1)
        x, y = v[:, 0] - o[0], v[:, 1] - o[1]
        v[:, 0], v[:, 1] = o[0] + x * np.cos(a) + y * np.sin(a), o[1] - x * np.sin(a) + y * np.cos(a)
    return v


def don_(a, b):
    """a yönünü b yönüne götüren en kısa dönüş."""
    return A(Vector(a).rotation_difference(Vector(b)).to_matrix())


def kol_poz(v, yan, bilek, dirsek, yon, avuc, kivir=.35, bitisik=.7):
    """Kolu omuzdan ele kadar yerleştirir. bilek hedef nokta, dirsek bükülme tarafı, yon parmakların, avuc avucun baktığı yön.
    kivir parmakların gevşek kıvrımı, serçeye doğru artar. bitisik parmakların ne kadar yan yana durduğu."""
    y = yan.lower()
    j = lambda ad: v[nokta_(f'joint-{y}-{ad}')].mean(0)
    S, D, W = j('shoulder'), j('elbow'), j('hand')
    l1, l2 = np.linalg.norm(D - S), np.linalg.norm(W - D)
    b = A(bilek, float) - S
    m = min(np.linalg.norm(b), (l1 + l2) * .985)
    b /= np.linalg.norm(b)
    W1 = S + b * m
    p = A(dirsek, float) - S
    p -= b * (p @ b)
    p /= np.linalg.norm(p)
    c = np.clip((l1 * l1 + m * m - l2 * l2) / (2 * l1 * m), -1, 1)
    D1 = S + b * l1 * c + p * l1 * math.sqrt(1 - c * c)
    R1 = don_(D - S, D1 - S)
    R2 = don_(R1 @ (W - D), W1 - D1) @ R1

    def cerceve(f, n):
        f = A(f, float) / np.linalg.norm(f)
        n = n - f * (n @ f)
        n /= np.linalg.norm(n)
        return np.stack([f, n, np.cross(f, n)], 1)
    f0 = j('finger-3-1') - W
    yn = j('finger-2-1') - j('finger-5-1')
    n0 = np.cross(f0, yn) * (1 if yan == 'L' else -1)
    R3 = cerceve(yon, A(avuc, float)) @ cerceve(f0, n0).T
    from mathutils import Matrix
    q2, q3 = Matrix(R2.tolist()).to_quaternion(), Matrix(R3.tolist()).to_quaternion()
    Ry = A(q2.slerp(q3, .5).to_matrix())
    K = {'upperarm01': (R1, S, S), 'upperarm02': (R1, S, S), 'lowerarm01': (R2, D, D1), 'lowerarm02': (Ry, W, W1), 'wrist': (R3, W, W1)}
    for i in range(1, 5):
        K[f'metacarpal{i}'] = K['wrist']
    n0 = n0 / np.linalg.norm(n0)
    duz = lambda q: (q - n0 * (q @ n0)) / np.linalg.norm(q - n0 * (q @ n0))
    don = lambda a, e: A(Matrix.Rotation(a, 3, Vector(e)))
    orta = duz(j('finger-3-4') - j('finger-3-1'))
    for i in range(1, 6):
        R, o, o1 = K['wrist']
        d = duz(j(f'finger-{i}-4') - j(f'finger-{i}-1'))
        aci = math.atan2(np.cross(d, orta) @ n0, d @ orta)          # orta parmağa olan açıklık
        yana = don(aci * (bitisik * .45 if i == 1 else bitisik), n0)
        eks_ = np.cross(d, n0)
        for t in range(1, 4):
            h = j(f'finger-{i}-{t}')
            h1 = R @ (h - o) + o1
            a = kivir * ((0, .15, .3)[t - 1] if i == 1 else (.55, 1., .6)[t - 1] * (.7, .95, 1.1, 1.2)[i - 2])
            R = R @ yana @ don(a, eks_) if t == 1 else R @ don(a, eks_)
            o, o1 = h, h1
            K[f'finger{i}-{t}'] = (R, o, o1)
    s, t = np.zeros_like(v), np.zeros(len(v))
    for ad, L in _AG.items():
        if ad.endswith('.' + yan) and ad[:-2] in K:
            R, o, o1 = K[ad[:-2]]
            i, w = A([q[0] for q in L]), A([q[1] for q in L])[:, None]
            np.add.at(s, i, w * ((v[i] - o) @ R.T + o1))
            np.add.at(t, i, w[:, 0])
    kal = np.clip(1 - t, 0, 1)[:, None]
    return np.where(t[:, None] > 0, (s + kal * v) / (t[:, None] + kal), v), (W1, R3 @ (f0 / np.linalg.norm(f0)))


def uzaklik(p, n, lo, hi, vx, kat=2):
    """Nokta ve normallerden işaretli uzaklık ızgarası. Seyrek hesaplanır, ara değerle sıklaşır."""
    from scipy.ndimage import zoom
    N_ = np.ceil((A(hi) - A(lo)) / vx).astype(int)
    e = [lo[i] + np.linspace(0, (N_[i] - 1) * vx, N_[i] // kat + 1) for i in range(3)]
    P = np.stack(np.meshgrid(*e, indexing='ij'), -1).reshape(-1, 3)
    d, i = cKDTree(p).query(P, k=4, workers=-1)
    s = np.sign(np.einsum('ijk,ijk->ij', P[:, None] - p[i], n[i]).sum(1))
    F = (s * d[:, 0]).reshape([len(q) for q in e])
    ix = np.meshgrid(*[np.linspace(0, len(q) - 1, m) for q, m in zip(e, N_)], indexing='ij', sparse=False)
    return map_coordinates(F, ix, order=1).astype(np.float32)


class Insan:
    """Biçimlenmiş gövde: ağ, göz yerleri, yüzdeki işaret noktaları ve saç ile kıyafet için uzaklık alanı."""

    def __init__(s, k, kapali):
        k = erkeksi(k)
        s.k, s.kapali = k, kapali
        v = kol_indir(bicim(k), k.get('kol', 40))
        # gözün açıklığı ve kapanışı
        goz_y = v[nokta_('helper-l-eye')]
        kapan = sum(hedef(f'expression/units/caucasian/eye-{y}-closure') for y in ('left', 'right'))
        v += kapan * k.get('kisik', 0.)
        E = (goz_y.min(0) + goz_y.max(0)) / 2
        s.gr = (goz_y[:, 1].max() - goz_y[:, 1].min()) / 2
        B = lambda q: np.stack([q[:, 0], -q[:, 2], q[:, 1]], -1)      # y yukarıdan z yukarıya
        kay = A([0, -.665 + E[2], .03 - E[1]])
        s.v = B(v) + kay
        s.goz = B(E[None])[0] + kay
        s.izg = k.get('izgara', dict(lo=(-2.9, -1.7, -3.6), hi=(2.9, 1.7, -1.0), vx=.026))      # kıyafetlerin çözüldüğü kutu
        s.el = []
        for yan, a in k.get('poz', {}).items():
            s.v, e = kol_poz(s.v, yan, *a)
            s.el.append(e)
        s.boyun = B(v[nokta_('joint-neck')].mean(0)[None])[0] + kay if 'joint-neck' in HG else A([0, .3, -1.4])
        s.f = [HF[i] for i in HG['body']]
        # çizilecek parça: dirsekten yukarısı
        z = s.v[:, 2]
        s.f = [f for f in s.f if z[f].min() > -5.2]
        n = np.zeros_like(s.v)
        q = A(s.f)
        fn = np.cross(s.v[q[:, 2]] - s.v[q[:, 0]], s.v[q[:, 3]] - s.v[q[:, 1]])
        for i in range(4):
            np.add.at(n, q[:, i], fn)
        s.n = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
        s.dudak, s.kulak, s.tirnak = maske('lips'), maske('ears'), maske('fingernails')
        s._dis(q, fn)
        b = np.zeros(len(s.v), bool)
        b[np.unique(q)] = True
        d = s.v[b & (s.dudak > .5)]
        s.agiz = A([0, d[:, 1].min(), (d[:, 2].min() + d[:, 2].max()) / 2])
        s.agiz_en = d[:, 0].max()
        s.kulak_yer = s.v[b & (s.kulak > .5) & (s.v[:, 0] > 0)].mean(0)
        orta = s.v[b & (np.abs(s.v[:, 0]) < .03) & (s.v[:, 2] < .0) & (s.v[:, 2] > s.agiz[2] + .1)]
        s.burun = orta[orta[:, 1].argmin()]
        on_ = s.v[b & (np.abs(s.v[:, 0]) < .05) & (s.v[:, 1] < s.agiz[1] + .25) & (s.v[:, 2] < s.agiz[2] - .15) & (s.v[:, 2] > s.agiz[2] - .75)]
        s.cene = on_[on_[:, 2].argmin()]
        # Göz kapakları en son kapanır. Saç ve kıyafet açık hâle göre kurulur, iki resim arasında yalnızca gözler değişir.
        if kapali:
            s.v = s.v + B(kapan) * (1 - k.get('kisik', 0.))

    def _dis(s, q, fn):
        """Yalnızca dış yüzeyden örnek alır: ağız içi ve göz çukuru saçı ve kumaşı yanıltmasın."""
        s.bvh = BVHTree.FromPolygons(s.v.tolist(), s.f)
        c = s.v[q].mean(1)
        m = fn / (np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9)
        dis = A([s.bvh.ray_cast(Vector(a + b * .004), Vector(b), .45)[0] is None for a, b in zip(c, m)])
        q = q[dis]
        t = [(a, b) for a in np.linspace(.08, .92, 6) for b in np.linspace(.08, .92, 6)]
        P, N_ = [], []
        for a, b in t:
            w = [(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b]
            P.append(sum(w[i] * s.v[q[:, i]] for i in range(4)))
            N_.append(sum(w[i] * s.n[q[:, i]] for i in range(4)))
        s.dp, s.dn = np.concatenate(P), np.concatenate(N_)
        s.F = uzaklik(s.dp, s.dn, LO, HI, VX)

    def on(s, x, z, ic=0.):
        """Yüzün önünde (x, z) noktasındaki yüzey."""
        h = s.bvh.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0)))[0]
        return A(h) + A([0, ic, 0]) if h else A([x, -.6, z])

    def yuzey(s, n, sart, tohum=1):
        i = np.where(sart(s.dp))[0]
        r = np.random.default_rng(tohum)
        return s.dp[r.choice(i, n, replace=len(i) < n)] + r.normal(size=(n, 3)) * .008

    def govde(s, pay=0., yumusak_=0.):
        """Kıyafetler için gövde alanı, pay kadar dışarıda."""
        lo, hi, vx = s.izg['lo'], s.izg['hi'], s.izg['vx']
        if not hasattr(s, 'G'):
            s.G = uzaklik(s.dp, s.dn, lo, hi, vx, 2)
        F = gaussian_filter(s.G, yumusak_ / vx) if yumusak_ else s.G
        return lambda P: map_coordinates(F, np.moveaxis((P - A(lo)) / vx, -1, 0), order=1, mode='nearest') - pay

    def elde(s, P, pay=0.):
        """Bileğin ötesinde artı, kolda eksi. Kol ağzını keser."""
        d = np.full(P.shape[:-1], -9.)
        for W, f in s.el:
            q = P - W
            b = q @ f
            yan = np.linalg.norm(q - b[..., None] * f, axis=-1)          # elin ekseninden uzaklık, gövdeye değmesin
            d = np.maximum(d, np.where(np.linalg.norm(q, axis=-1) < 2.6, np.minimum(b + pay, .95 - yan), -9.))
        return d

    def deri(s, ana, m, renk, ust=99, alt=None):
        """Deriyi çizilecek ağ olarak kurar, alt bölmeyle yumuşatır."""
        alt = s.izg['lo'][2] if alt is None else alt
        f = [q for q in s.f if s.v[q][:, 2].max() < ust and s.v[q][:, 2].min() > alt]
        ix = np.unique(np.concatenate([A(q) for q in f]))
        y = np.full(len(s.v), -1)
        y[ix] = np.arange(len(ix))
        import bmesh
        e = bpy.data.meshes.new('deri')
        e.from_pydata(s.v[ix].tolist(), [], [[int(y[i]) for i in q] for q in f])
        for ad, w in (('dudak', s.dudak), ('kulak', s.kulak), ('tirnak', s.tirnak)):
            e.attributes.new(ad, 'FLOAT', 'POINT').data.foreach_set('value', w[ix].astype(np.float32))
        o = bpy.data.objects.new('deri', e)
        bpy.context.collection.objects.link(o)
        d = o.modifiers.new('alt', 'SUBSURF')
        d.levels = d.render_levels = 3
        t = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(o)
        n = len(t.vertices)
        V = np.empty(n * 3, np.float32)
        t.vertices.foreach_get('co', V)
        V = V.reshape(-1, 3).astype(float)
        w = {}
        for ad in ('dudak', 'kulak', 'tirnak'):
            w[ad] = np.empty(n, np.float32)
            t.attributes[ad].data.foreach_get('value', w[ad])
        if s.k.get('kirisik'):
            N_ = np.empty(n * 3, np.float32)
            t.vertices.foreach_get('normal', N_)
            V = V + N_.reshape(-1, 3) * s.kirisik(V)[:, None]
            t.vertices.foreach_set('co', V.astype(np.float32).ravel())
        t.polygons.foreach_set('use_smooth', [True] * len(t.polygons))
        t.materials.clear()
        t.materials.append(m)
        a = t.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.c_[renk(s, V, w), np.ones(n)].astype(np.float32).ravel())
        o = bpy.data.objects.new('deri', t)
        bpy.context.collection.objects.link(o)
        o.parent = ana
        return o

    def kirisik(s, V):
        """Alın çizgileri, göz kenarı ve kaş arası. Ağız çevresindeki kıvrım modelin kendisinden gelir."""
        m, g, E = ayna(V), s.k['kirisik'], s.goz
        iz = lambda a, b, w, h: -h * np.exp(-(np.maximum(kaps(m, a, b, 0), 0) / w) ** 2)
        d = iz(s.on(.05, E[2] + .17), s.on(.045, E[2] + .29), .014, .014)
        for z in (.42, .52, .62):
            d = d - .009 * np.exp(-((V[:, 2] - z - .03 * np.cos(V[:, 0] * 5)) / .016) ** 2) * (np.abs(V[:, 0]) < .42) * (V[:, 1] < 0)
        for a in (-.05, .03, .1):
            d = d + iz(s.on(E[0] + .2, E[2] + a * .4), s.on(E[0] + .29, E[2] + a), .012, .005)
        return d * g


def deri_renk(k):
    t = A(lin(k['ten'])[:3])
    rs = np.random.default_rng(9)

    def f(s, V, w):
        m, E = ayna(V), s.goz
        y = lambda a, r: np.exp(-(np.linalg.norm((m - A(a)) / A(r), axis=1)) ** 2)[:, None]
        c = np.tile(t, (len(V), 1))
        al = y(s.on(E[0] + .1, E[2] - .3), (.2, .25, .15)) * .7 + y(s.burun, (.12, .13, .1)) * .8 + w['kulak'][:, None] * .5
        c = c * (1 + A([.2, -.13, -.13]) * np.clip(al, 0, 1.1) * k.get('alG', 1))
        c = c * (1 - .25 * k.get('halkaG', .5) * y(s.on(E[0], E[2] - .16), (.15, .2, .05)))
        q = yum(.25, .8, w['dudak'])[:, None] * k.get('dudakG', .8)
        c = c * (1 - q) + A(lin(k['dudakR'])[:3]) * q
        if k.get('sakalG'):      # yeni kesilmiş sakalın gölgesi
            q = k['sakalG'] * yum(s.agiz[2] + .25, s.agiz[2] + .05, V[:, 2] - .55 * np.clip(V[:, 1] + .6, 0, .6)) * yum(-1.35, -1.1, V[:, 2]) * yum(.1, -.1, V[:, 1]) * (1 - w['dudak'])
            c = c * (1 - q[:, None]) + A([.05, .05, .055]) * q[:, None]
        if k.get('cil'):
            for p in rs.uniform([-.5, -1, -.42], [.5, -.4, .15], (220, 3)):
                p = s.on(p[0], p[2])
                q = np.exp(-(np.linalg.norm(V - p, axis=1) / rs.uniform(.009, .014)) ** 2)[:, None] * .45
                c = c * (1 - q * A([.3, .5, .55]))
        if k.get('yara'):
            a, b, o = s.on(E[0] - .07, .36), s.on(E[0], E[2] + .14), s.on(E[0] + .07, -.4)
            q = np.exp(-(np.maximum(np.minimum(kaps(V, a, b, 0), kaps(V, s.on(E[0] + .03, E[2] - .17), o, 0)), 0) / .016) ** 2)[:, None]
            c = c * (1 - q * .75) + A(lin('#6e3428')[:3]) * q * .75
        for x, z, r, g in k.get('leke', []):
            n = np.sin(V[:, 0] * 40) * np.sin(V[:, 2] * 33 + V[:, 0] * 20) * .25
            q = np.clip(1.15 - np.linalg.norm((V - s.on(x, z)) / A(r), axis=1) + n, 0, 1)[:, None] * g
            c = c * (1 - q) + A([.03, .025, .02]) * q
        if s.el:
            q = yum(.35, .8, w['tirnak'])[:, None] * .55
            c = c * (1 - q) + np.clip(t * A([1.25, 1.12, 1.15]), 0, 1) * q
        return np.clip(c, 0, 1)
    return f


def yum(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def gozler(s, ana, atla=()):
    """Gerçek boyda göz küresi. İris doğru oranda, bakış iki gözde de aynı yere gider."""
    k = s.k
    ir, hed = A(lin(k['iris'])[:3]), A(k.get('hedef', (.6, -6., .1)), float)
    m = mat('goz', puruz=.06, kat=1, renkA='renk')
    n, mm = 160, 110
    u, w = np.linspace(0, 2 * math.pi, n, endpoint=False), np.linspace(0, math.pi, mm)
    U, W = np.meshgrid(u, w)
    yer = np.stack([np.sin(W) * np.cos(U), -np.cos(W), np.sin(W) * np.sin(U)], -1).reshape(-1, 3)
    for y in (1, -1):
        if y in atla:
            continue
        o = s.goz * A([y, 1, 1])
        b = hed - o
        b /= np.linalg.norm(b)
        R = A(Vector((0, -1, 0)).rotation_difference(Vector(b)).to_matrix())
        a, th = W.ravel(), U.ravel()
        ak = A([.68, .64, .6]) * (1 - .3 * np.clip(a - .75, 0, 1))[:, None]
        te = (.8 + .35 * np.sin(th * 37) * np.sin(th * 23 + 1))[:, None]
        I = .49      # iris yarıçapı, açı olarak
        g = np.clip((a - .2) / (I - .2), 0, 1)[:, None]
        c = np.where((a < I)[:, None], ir * te * (1.5 - g * .8) * np.where((a > I - .07)[:, None], .3, 1), ak)
        c = np.where((a < .19)[:, None], .003, c)
        r = s.gr * (1.0 + .06 * np.exp(-(a / .38) ** 4))
        f = [((j * n + i), (j * n + (i + 1) % n), ((j + 1) * n + (i + 1) % n), ((j + 1) * n + i)) for j in range(mm - 1) for i in range(n)]
        ag('goz', (yer * r[:, None]) @ R.T + o, f, m, c, ana)


def kas_kirpikler(s, ana, atla=()):
    k = s.k
    m = sac_mat(k.get('kasR', '#222'), .5)
    rs = np.random.default_rng(5)
    kl, E = k.get('kasK', 1), s.goz
    yuk = k.get('kasY', .165)
    for y in (1, -1):
        n = int(420 * kl ** .5)
        t = rs.uniform(0, 1, n)
        x = E[0] - .17 + t * .37
        z = E[2] + yuk + np.sin(t * 2.5) * .05 * k.get('kasE', 1) - .01 * t + rs.normal(size=n) * .017 * kl * (1 - t * .6)
        p = A([s.on(y * a, b) for a, b in zip(x, z)])
        yon = lambda q, u: np.c_[np.full(len(q), y * 1.), np.full(len(q), .3), .8 - 1.15 * t]
        teller('kas', tara(s.F, p, yon, .1, 5, .01, dag=.2, tohum=7 + y), .0036, m, ana)
        if y in atla:
            continue
        # kirpik kökleri modelin göz kapağı çizgisinden
        L = []
        o = s.goz * A([y, 1, 1])
        for g, bo, sk, yk in (('2', .1, 30, .55), ('1', .035, 12 * (k.get('kirpik', 1) >= 1), -.35)):
            q = s.v[nokta_(f'helper-{"l" if y > 0 else "r"}-eyelashes-{g}')]
            q = q[np.linalg.norm(q - o, axis=1).argsort()[:9]]
            q = q[q[:, 0].argsort()]
            if s.kapali:
                yk = -.3
            bo *= k.get('kirpikB', 1)
            for u in np.linspace(.3, 7.8, int(sk * k.get('kirpik', 1))):
                j = int(u)
                a = q[j] + (q[j + 1] - q[j]) * (u - j)
                d = (a - o) / np.linalg.norm(a - o) + A([(a - o)[0] * 1.3, 0, 0])
                L.append(A([a + d * bo * t_ + A([0, 0, yk * bo * t_ * t_]) for t_ in np.linspace(0, 1, 5)]))
        teller('kirpik', L, .0036, sac_mat('#14100e', .5), ana)


def cevir(b, eg, yat, don, o=(0, .28, -.45)):
    """Başı boyundan döndürür. Boyun derisi aşağı indikçe gövdede kalır, omuz dönmez."""
    from mathutils import Euler
    o = Vector(o)
    R = Euler((eg, yat, don)).to_matrix()
    b.rotation_euler = (eg, yat, don)
    b.location = o - R @ o
    for d in b.children:
        if d.name.startswith('deri'):
            n = len(d.data.vertices)
            V = np.empty(n * 3, np.float32)
            d.data.vertices.foreach_get('co', V)
            V = V.reshape(-1, 3) - A(o)
            w = yum(-1.75, -.85, V[:, 2] + o[2] - .35 * np.clip(V[:, 1] + .3, 0, 1))
            dn = np.empty_like(V)
            kat = 40
            j = np.round(w * kat).astype(int)
            for i in range(kat + 1):
                m = j == i
                if m.any():
                    dn[m] = V[m] @ A(R.transposed() @ Euler((eg * i / kat, yat * i / kat, don * i / kat)).to_matrix()).T
            d.data.vertices.foreach_set('co', (dn + A(o)).astype(np.float32).ravel())
            d.data.update()
