# Oyunun açılış çizimleri. Çalıştır: python blender/giris.py <klasör> <en> <örnek> <gemi klasörü> [cati aurea ...]
# Gemi klasörünü araclar/gemi_aktar.js çıkarır. Sonra: python blender/giris_paket.py <klasör>
import pathlib as _p
KOK = _p.Path(__file__).parent
__file__ = str(KOK / 'portre2.py')
exec(open(__file__).read().split("if __name__ ==")[0])
exec(open(KOK / 'giris_arac.py').read())

SAHNE = {}


def sahne(f):
    SAHNE[f.__name__] = f
    return f


# ---- Dünya: kaçak yapılar ----
DUVAR = ['#8a5a3c', '#6f6a5c', '#94703f', '#5c5a58', '#7c4838', '#56666c', '#8d8068', '#6a5a4a', '#7a6a58', '#4f5a50']
CATI = ['#6a5a50', '#7d4a34', '#59605f', '#8a6a48', '#4a4644']
ISIK = ['#ffb050', '#ffc878', '#ff9a40', '#ffd9a0', '#9adfe0']


def bina(D, x, y, z, w, d, kat, ay=1, aci=0., yuz=1, isikli=.45):
    """Üst üste eklenmiş katlar. ay ayrıntı düzeyi, yuz kameraya bakan yan yüz (1 sağ, -1 sol)."""
    ca, sa = math.cos(aci), math.sin(aci)
    q = lambda dx, dy, dz: (x + dx * ca - dy * sa, y + dx * sa + dy * ca, z + dz)
    h, dx0, dy0 = 0., 0., 0.
    for k in range(kat):
        fh, w_, d_ = rs.uniform(2.5, 3.1), w * rs.uniform(.84, 1.08), d * rs.uniform(.84, 1.05)
        dx0, dy0 = rs.uniform(-.06, .06) * w, rs.uniform(-.05, .05) * d
        t = rs.random()
        m = 'oluklu' if t < .3 else 'tugla' if t < .5 else 'siva'
        r = sec(DUVAR)
        D.kutu(q(dx0, dy0, h + fh / 2), (w_, d_, fh), r, m, aci)
        D.kutu(q(dx0, dy0, h + fh), (w_ + .3, d_ + .3, .16), sec(CATI), 'siva', aci)
        for yon in ('on', 'yan'):
            en = w_ if yon == 'on' else d_
            n = max(1, int(en / rs.uniform(1.4, 2.1)))
            for i in range(n):
                if rs.random() < .16:
                    continue
                u = ((i + .5) / n - .5) * en * .9
                pw, ph = rs.uniform(.6, 1.), rs.uniform(.8, 1.25)
                zz = h + fh * .5 + rs.uniform(-.1, .15)
                if yon == 'on':
                    yer = lambda ic, a=0., b_=0.: q(dx0 + u + a, dy0 - d_ / 2 - ic, zz + b_)
                    boy = lambda a, b_, c: (a, b_, c)
                else:
                    yer = lambda ic, a=0., b_=0.: q(dx0 + yuz * (w_ / 2 + ic), dy0 + u + a, zz + b_)
                    boy = lambda a, b_, c: (b_, a, c)
                yan_ = rs.random() < isikli
                D.kutu(yer(.0), boy(pw, .1, ph), sec(ISIK) if yan_ else '#17181a', 'pencere' if yan_ else 'koyucam', aci, .01)
                if ay > 1:
                    ce = sec(['#3a2c22', '#8a8070', '#4a5a5c'])
                    for a, b_, s1, s2 in ((0, ph / 2, pw + .16, .09), (0, -ph / 2, pw + .22, .1), (-pw / 2, 0, .08, ph), (pw / 2, 0, .08, ph), (0, 0, .05, ph)):
                        D.kutu(yer(.07, a, b_), boy(s1, .1, s2), ce, 'siva', aci, .01)
                    if yan_ and rs.random() < .5:
                        D.kutu(yer(.03, pw * rs.uniform(-.25, .25), rs.uniform(0, .2)), boy(pw * .4, .06, ph * .9), sec(['#7a3a2a', '#5a4a3a', '#36505a']), 'siva', aci, .01)
                if ay > 0:
                    t = rs.random()
                    if t < .22:      # tente
                        eg = (.38, 0, aci) if yon == 'on' else (0, .38 * yuz, aci)
                        D.kutu(yer(.55, 0, ph / 2 + .3), boy(pw + .7, 1.15, .05), sec(['#8a3c2a', '#4c6a68', '#94763e', '#66605a']), 'oluklu', eg, .01)
                    elif t < .42:    # klima
                        D.kutu(yer(.3, 0, -ph / 2 - .4), boy(.8, .45, .55), '#a09a8a', 'metal', aci, .04)
                        if ay > 1:
                            a_, b_ = yer(.52, 0, -ph / 2 - .4), yer(.55, 0, -ph / 2 - .4)
                            D.boru(a_, b_, .2, '#2a2a2a', 'metal', n=14)
                    elif t < .56:    # balkon
                        D.kutu(yer(.5, 0, -ph / 2 - .15), boy(pw + .8, 1., .1), '#5a5048', 'siva', aci)
                        for j in np.linspace(-.5, .5, 7 if ay > 1 else 4):
                            D.kutu(yer(.98, j * (pw + .75), .2 - ph / 2), boy(.035, .035, .75), '#2a2420', 'metal', aci, .002)
                        D.kutu(yer(.98, 0, .57 - ph / 2), boy(pw + .8, .05, .05), '#2a2420', 'metal', aci, .005)
                        if rs.random() < .6:
                            for j in np.arange(-.45, .45, .19):
                                D.kutu(yer(1.02, j * pw, .33 - ph / 2), boy(.16, .02, rs.uniform(.35, .6)), sec(['#b04a34', '#c8b48a', '#4a7480', '#7a8a5a', '#d8cbb0']), 'siva', aci, .003)
        if ay > 1:
            for _ in range(int(rs.integers(1, 4))):
                u = rs.uniform(-.48, .48) * w_
                D.boru(q(dx0 + u, dy0 - d_ / 2 - .08, h), q(dx0 + u, dy0 - d_ / 2 - .08, h + fh), rs.uniform(.03, .08), sec(['#6a4030', '#4a4a48']), 'metal', n=8)
        h += fh
    # çatının üstü
    for _ in range(int(rs.integers(1, 4 + ay))):
        u, v, t = rs.uniform(-.38, .38) * w + dx0, rs.uniform(-.4, .3) * d + dy0, rs.random()
        if t < .3:
            D.boru(q(u, v, h + .4), q(u, v, h + 1.9), .75, sec(['#6a5a4e', '#8a8478', '#3c5a66']), 'metal', n=18)
            D.boru(q(u, v, h + 1.9), q(u, v, h + 2.25), .8, '#4a423c', 'metal', .1, 18)
            for i in (-1, 1):
                for j in (-1, 1):
                    D.boru(q(u + i * .5, v + j * .5, h), q(u + i * .5, v + j * .5, h + .45), .05, '#2a2420', 'metal', n=6)
        elif t < .62:
            H = rs.uniform(2, 5.5)
            D.boru(q(u, v, h), q(u, v, h + H), .045, '#1f1b18', 'metal', n=6)
            for i in range(3):
                D.kutu(q(u, v, h + H * (.72 + .12 * i)), (1.3 - i * .3, .04, .04), '#1f1b18', 'metal', aci + .4, .002)
        elif t < .8:
            D.kutu(q(u, v, h + .9), (2.1, 1.9, 1.8), sec(DUVAR), 'oluklu', aci)
            D.kutu(q(u, v, h + 1.9), (2.5, 2.3, .1), sec(CATI), 'oluklu', (.12, 0, aci))
        else:
            D.boru(q(u, v, h), q(u, v, h + 1.), .05, '#4a4a48', 'metal', n=6)
            D.boru(q(u, v, h + 1.), q(u + .3, v - .45, h + 1.35), .1, '#b8b2a2', 'metal', .75, 20)
    return h


def sehir_mat():
    yuzey_mat('siva', .9, kir=.7)
    yuzey_mat('tugla', .9, kir=.6, tugla=1.4)
    yuzey_mat('oluklu', .6, .35, kir=.6, pas=.55, oluk=1.6)
    yuzey_mat('metal', .5, .6, kir=.6, pas=.45)
    yuzey_mat('pencere', isik=2.2)
    yuzey_mat('koyucam', .15, .2, kir=.2)
    yuzey_mat('uzakisik', isik=3.)


def fotograf(c, rot, s=.34):
    """Eski mavi gökyüzü fotoğrafı. Her sahnede aynı kare."""
    n = 512
    y, x = np.mgrid[:n * 3 // 4, :n].astype(np.float32) / n
    h = y.shape[0] / n
    C = np.stack([np.interp(y, [0, .42, .6], [R_('#1f6fd0')[i], R_('#6fc0f2')[i], R_('#c6ebf8')[i]]) for i in range(3)], -1)
    for cx, cy, r in ((.3, .27, .15), (.42, .25, .11), (.2, .31, .1), (.76, .16, .07), (.83, .18, .05)):
        d = np.hypot(x - cx, (y - cy) * 1.5) + gur(x * .5, y * .5, 6) * .018
        C = C * (1 - yumusak(r + .012, r - .03, d)[..., None] * -1 * -1) + R_('#ffffff') * yumusak(r + .012, r - .03, d)[..., None]
    t = .47 + .035 * np.sin(x * 9) + .012 * np.sin(x * 31)
    m = yumusak(t - .004, t + .004, y)[..., None]
    C = C * (1 - m) + (R_('#3f8a3c') + R_('#a8b040') * (.35 * np.clip((.75 - y) * 2 + gur(x, y, 6) * .1, 0, 1))[..., None]) * m
    m = ((x < .045) | (x > .955) | (y < .045) | (y > h - .045))[..., None]
    C = np.where(m, R_('#efe6cf'), C)
    k = np.exp(-(np.abs(x - .7 - .05 * np.sin(y * 20)) / .003) ** 2)[..., None] * .35      # kırışık
    C = np.clip(C * (1 - k) + R_('#f4ead2') * k, 0, 1)
    yol = str((CIK / 'foto.png').resolve())
    Image.fromarray((C * 255).astype(np.uint8)).save(yol)
    e = bpy.data.meshes.new('foto')
    nx, ny = 12, 9
    V = [((i / nx - .5) * s, 0.02 * s * math.sin(i / nx * 3.1 * 1.3), (j / ny - .5) * s * .75) for j in range(ny + 1) for i in range(nx + 1)]
    F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    e.from_pydata(V, [], F)
    u = e.uv_layers.new(name='uv')
    for l in e.loops:
        i, j = l.vertex_index % (nx + 1), l.vertex_index // (nx + 1)
        u.data[l.index].uv = (i / nx, j / ny)
    m = bpy.data.materials.new('foto')
    m.use_nodes = True
    t, b = m.node_tree, m.node_tree.nodes['Principled BSDF']
    r = t.nodes.new('ShaderNodeTexImage')
    r.image = bpy.data.images.load(yol)
    t.links.new(r.outputs[0], b.inputs['Base Color'])
    t.links.new(r.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = .5
    b.inputs['Roughness'].default_value = .4
    e.materials.append(m)
    o = bpy.data.objects.new('foto', e)
    o.location, o.rotation_euler = c, rot
    bpy.context.collection.objects.link(o)
    return o


OTUR = dict(kalca=(0, .1, .1), gogus=(0, .02, .53), bas=(0, -.05, .82), omuzG=.16, dirsekL=(-.27, .1, .3), elL=(-.3, .05, .06), dirsekR=(.27, .1, .3), elR=(.3, .05, .06), dizL=(-.12, -.34, .08), ayakL=(-.13, -.36, -.32), dizR=(.12, -.34, .08), ayakR=(.12, -.33, -.32))


@sahne
def cati():
    """Çocukken Kaeli ile çatıda. Kirli şehrin önünde tek mavi şey fotoğraf."""
    sehir_mat()
    kamera((.62, .55, .82), (.5, 10, 1.42), 27)
    D = Toplu()
    # vadinin iki yanı ve dip
    yol = lambda y: 5 + 7 * math.sin(y * .022)
    y = 12.
    while y < 330:
        s = 5.2 + y * .012
        ay = 2 if y < 42 else 1 if y < 110 else 0
        for ix in range(-int(4 + y * .115), int(5 + y * .115)):
            x = yol(y) + ix * s * 1.12 + rs.uniform(-.8, .8)
            u = abs(x - yol(y))
            if u < 4.6:
                continue
            taban = -34 + min(30, max(0, u - 6) ** 1.12 * .36) + y * .035
            kat = int(rs.integers(3, 7)) + (rs.random() < .12) * 4
            yuks = taban + kat * 2.8
            if y < 40 and abs(x - .5) < 14 and yuks > -4.5:
                kat = max(1, int((-4.5 - taban) / 2.8))
            bina(D, x, y + rs.uniform(-1.5, 1.5), taban, s * rs.uniform(.82, 1.05), s * rs.uniform(.8, 1.), kat, ay, rs.uniform(-.1, .1), 1 if x < yol(y) else -1, .5 if y < 120 else .36)
        y += s * 1.18
    # iki yanda çerçeve olan yakın binalar
    bina(D, -15.5, 14, -12, 9, 9, 8, 2, .1, 1, .5)
    bina(D, 19.5, 17, -14, 9, 10, 7, 2, -.12, -1, .5)
    bina(D, -23, 27, -12, 9, 9, 10, 2, .1, 1, .5)
    bina(D, 28, 34, -14, 10, 10, 10, 1, -.1, -1, .5)
    # yol üstünde sarkan teller ve çamaşırlar
    for i in range(15):
        yy = 16 + i * 6.5
        h = rs.uniform(-7, 0)
        a, b = (yol(yy) - rs.uniform(9, 16), yy, h), (yol(yy) + rs.uniform(9, 16), yy + rs.uniform(-3, 3), h + rs.uniform(-2, 2))
        P = sark(a, b, rs.uniform(.8, 1.8))
        D.tel(P, .03 + yy * .0004, '#14100e', 'metal', 5)
        if i % 3 == 0:
            for p in P[2:-2]:
                D.kutu(p - A((0, 0, .45)), (.7, .03, rs.uniform(.6, 1.)), sec(['#b04a34', '#d8c8a0', '#5a8088', '#8a9060', '#cfc6b4']), 'siva', 0, .01)
    # uzaktaki dev kuleler
    for x, y, w, h in ((-150, 520, 46, 190), (-85, 640, 40, 260), (-20, 760, 44, 215), (120, 600, 50, 240), (215, 700, 60, 300), (300, 640, 50, 180), (-260, 660, 60, 230), (62, 900, 40, 330)):
        z = -40
        for k in range(6):
            q = 1 - k * .11
            D.kutu((x + rs.uniform(-3, 3), y, z + h / 12), (w * q, w * .8 * q, h / 6), '#5a4a42', 'siva', 0, .5)
            for _ in range(16):
                D.kutu((x + rs.uniform(-.45, .45) * w * q, y - w * .4 * q, z + rs.uniform(.05, .95) * h / 6), (rs.uniform(1, 5), .6, .9), sec(ISIK), 'uzakisik', 0, .01)
            z += h / 6
        D.boru((x, y, z), (x, y, z + h * .16), 1., '#2a2220', 'metal', n=6)
        D.kutu((x, y - 1, z + h * .16), (2.6, 2.6, 2.6), '#ff3020', 'uzakisik', 0, .01)
    D.boru((-150, 520, 95), (-85, 640, 120), 4, '#4a3c36', 'siva')
    D.boru((120, 600, 120), (215, 700, 140), 4, '#4a3c36', 'siva')
    BC = ((-118, 330, 62, 7), (-92, 350, 74, 8), (86, 300, 56, 7), (112, 330, 80, 9), (24, 420, 84, 9))
    for x, y, h, r in BC:
        D.torna((x, y, -20), [(r * 1.35, 0), (r, h * .5), (r * .8, h), (r * .86, h + 1), (r * .86, h + 20)], '#6a5044', 'siva', 28)
        for k in (.72, .86):
            D.torna((x, y, 0), [(r * .87, h * k), (r * .87, h * k + 5)], '#a8482c', 'siva', 28)
    # oturdukları çatı
    D.kutu((0, 2.2, -.32), (13, 4.4, .6), '#6a5c50', 'siva', 0, .04)
    D.kutu((0, 4.36, -.04), (13, .42, .16), '#7a6a5a', 'siva', 0, .03)
    for x in np.arange(-6, 6.4, .62):
        D.kutu((x + rs.uniform(-.1, .1), rs.uniform(1, 3.4), -.015), (.6, rs.uniform(.8, 1.6), .012), sec(['#5c5048', '#6e6054', '#54483e']), 'siva', rs.uniform(-.1, .1), .004)
    # çatıdaki eşyalar
    D.boru((-4.3, 3.6, .35), (-4.3, 3.6, 2.5), 1.05, '#7c5a44', 'metal', n=30)
    for z in (.7, 1.45, 2.2):
        D.boru((-4.3, 3.6, z), (-4.3, 3.6, z + .07), 1.08, '#4a3830', 'metal', n=30)
    for i, j in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        D.boru((-4.3 + i * .7, 3.6 + j * .7, -.1), (-4.3 + i * .7, 3.6 + j * .7, .4), .06, '#2e2622', 'metal', n=8)
    D.tel([(-2.5, 3.2, .5), (-2.35, 2.9, .3), (-2.3, 2.7, .03), (-1.6, 2.5, .03), (-1.2, 3.9, .03)], .035, '#5a3a2a', 'metal', 8)
    for x, y, H in ((3.55, 4.1, 3.3), (4.2, 3.9, 2.2)):
        D.boru((x, y, 0), (x, y, H), .03, '#1c1814', 'metal', n=8)
        for i in range(5):
            D.kutu((x, y, H * (.55 + .1 * i)), (1.15 - i * .16, .02, .02), '#1c1814', 'metal', .5, .001)
    D.kutu((3.0, 3.35, .3), (1., .7, .62), '#8f8a7a', 'metal', .15, .03)
    D.boru((3.0 - .055, 2.98, .32), (3.0 - .06, 2.95, .32), .24, '#1e1e1c', 'metal', n=26)
    for i in range(5):
        D.kutu((2.94, 2.93, .16 + i * .08), (.5, .015, .012), '#6a665a', 'metal', .15, .001)
    D.tel(sark((-2.6, 4, 2.4), (3.55, 4.1, 3.15), .55), .012, '#15110e', 'metal', 5)
    for x, y in ((-1.62, 3.55), (-1.45, 3.7)):
        D.boru((x, y, -.02), (x, y, .13), .05, '#b0482e', 'metal', n=16)
    D.kutu((1.62, 3.62, .12), (.42, .28, .26), '#4a6a62', 'metal', -.3, .02)
    D.kutu((1.62, 3.62, .27), (.44, .3, .03), '#36504a', 'metal', -.3, .01)
    D.bitir()
    # Sen, solda, elinde fotoğraf. Kaeli sağda.
    insan((-.33, 4.15, .06), math.pi, .88, {**OTUR, 'dirsekL': (-.29, -.22, .56), 'elL': (-.33, -.42, .82), 'bas': (-.02, -.06, .83)}, '#8a4a2a', '#34373c', '#3a2418', canta='#59603c', kemer='#1c1612', atki='#b08a4a', vx=.009)
    insan((.62, 4.15, .06), math.pi - .16, .84, {**OTUR, 'bas': (.05, -.06, .82), 'gogus': (.02, .02, .53)}, '#2f6a70', '#4a4038', '#16323c', bas='uzunsac', canta=None, atki='#8c3f30', vx=.009)
    fotograf((-.02, 4.62, .955), (.05, .1, .05), .4)
    gunes((-.55, -.95, -.32), 3.6, '#ffb46a', .05)
    gunes((.3, .9, -.75), .5, '#9a8a98', .5)
    ortam('#a87a5c', .8)
    isik((1.6, -.4, 2.6), (.2, 4.2, .6), 55, 1.2, '#ffc89a')
    gx, gy = 1.12, .36
    G = gecis([(0, '#3c2a2c'), (.2, '#7a4a36'), (.38, '#d08a4c'), (.5, '#eab56e'), (1, '#c08850')])
    G = bulut_tavan(G, .47, gx, gy, '#4a3230', '#a8694a', '#ffc070', .35, .1, 41)
    G = kursun(hale(G, gx, gy, [(.55, '#ff9a48', .55), (.2, '#ffc070', .6)]), gx, gy, .052, '#fff0c4', .006)
    uc = [ekran((x, y, h - 1)) for x, y, h, r in BC]
    G = dumanlar(G, [(u[0], u[1], .013 + r * .0006, -.5, .92) for u, (x, y, h, r) in zip(uc, BC)], '#3e2c2c', '#c08658', gx)
    bitir('cati', G, .55, ('#d9995a', 30, 250, .93), ('#c98850', -14, 26, 90, .75), (gx, gy, .5, .6, '#ffc98a', .62), .5, ton=('#5a4a78', '#a8864a', .22), derin=(3.6, 90))



# ---- Aurea ----
def agac(D, c, r, n=260, renk=('#3f8a3a', '#5aa648', '#2f7038', '#7abb52'), govde=True, yp=.13):
    """Yaprakları tek tek duran ağaç"""
    c = A(c, float)
    if govde:
        for i in range(4):
            u = rs.uniform(-.35, .35, 2) * r
            D.boru(c, c + A((u[0], u[1], r * 1.1)), r * .07, '#5c4230', 'agacg', r * .03, 7)
        c = c + A((0, 0, r * 1.35))
    K = rs.normal(size=(9, 3))
    K = K / np.linalg.norm(K, axis=1, keepdims=True) * rs.uniform(.3, .72, (9, 1)) * r * A((1, 1, .7))
    for k in K:
        D.yaprak(c + k, r * rs.uniform(.34, .52), n // 9, renk, r * yp)


def kule(D, x, y, z, h, r, tip):
    """Aurea kulesi: yivli gövde, altın kuşaklar, sıra sıra pencereler"""
    be = sec(['#f6efe2', '#ece4da', '#f2e6d2'])
    t = np.linspace(0, 1, 30)
    if tip == 0:
        f = lambda u: r * (.16 + .84 * (1 - u) ** 1.7)
    elif tip == 1:
        f = lambda u: r * (.42 + .58 * (1 - u) ** 3)
    elif tip == 2:
        f = lambda u: r * (.4 + .6 * math.sin(min(1, .25 + u * .85) * math.pi) ** .9) * (1 - .35 * u)
    else:
        f = lambda u: r * (1 - .16 * int(u * 5))
    D.torna((x, y, z), [(f(u), u * h) for u in t], be, 'mermer', 40, .09 if tip != 3 else 0, 14)
    for u in (.18, .36, .54, .72, .88):
        a = f(u) * 1.05
        D.torna((x, y, z), [(a * .9, u * h - .012 * h), (a * 1.05, u * h - .006 * h), (a * 1.05, u * h + .006 * h), (a * .9, u * h + .012 * h)], '#e0ab48', 'altin', 32)
    sr = int(h * .52)
    for i in range(sr):
        u = .05 + .9 * (i + .5) / sr
        if min(abs(u - q) for q in (.18, .36, .54, .72, .88)) < .02:
            continue
        a = f(u)
        ns = max(5, int(a * 3.4))
        for k in range(ns):
            b = -math.pi / 2 + ((k + .5) / ns - .5) * 3.
            if rs.random() < .93:
                D.kutu((x + math.cos(b) * a * .975, y + math.sin(b) * a * .975, z + u * h), (a * .1, .3, 1.15), sec(['#3a7ea8', '#4a90b8', '#2f6a92', '#6ab4d0']), 'camk', b, .005)
    T = z + h
    a = f(1)
    if tip in (0, 3):
        D.top((x, y, T), a * 1.5, '#e6b450', 'altin')
        D.boru((x, y, T), (x, y, T + h * .3), a * .35, '#e6b450', 'altin', a * .04)
    elif tip == 1:
        D.torna((x, y, T), [(a, 0), (r * 1.55, h * .035), (r * 1.7, h * .05), (r * 1.6, h * .065), (r * .7, h * .08)], be, 'mermer', 44)
        D.torna((x, y, T), [(r * 1.66, h * .043), (r * 1.74, h * .05), (r * 1.66, h * .057)], '#e0ab48', 'altin', 44)
        D.top((x, y, T + h * .075), r * .95, '#8ccce4', 'camk', (1, 1, .8), 28, 0)
        D.boru((x, y, T + h * .1), (x, y, T + h * .32), r * .08, '#e6b450', 'altin', .02)
    else:
        D.top((x, y, T), a * 1.02, '#8ccce4', 'camk', (1, 1, 1.25), 28, 0)
        D.boru((x, y, T + a), (x, y, T + a * 3.4), a * .1, '#e6b450', 'altin', .02)


@sahne
def aurea():
    """Zenginlerin gezegeni. Mavi gök, su, altın ve satılan hava."""
    yuzey_mat('mermer', .35, kir=.1)
    yuzey_mat('altin', .22, 1., kir=.1)
    yuzey_mat('camk', .06, .5, kir=.08)
    yuzey_mat('yaprak', .6, kir=.25)
    yuzey_mat('agacg', .9)
    yuzey_mat('cim', .95, kir=.35)
    su = mat('su', '#2f8fb8', puruz=.07, metal=.45)
    t = su.node_tree
    n = t.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = .55
    n.inputs['Detail'].default_value = 5
    p = t.nodes.new('ShaderNodeNewGeometry')
    t.links.new(p.outputs['Position'], n.inputs['Vector'])
    u = t.nodes.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = .35
    u.inputs['Distance'].default_value = .5
    t.links.new(n.outputs['Fac'], u.inputs['Height'])
    t.links.new(u.outputs['Normal'], t.nodes['Principled BSDF'].inputs['Normal'])
    kamera((-.1, -5.4, 3.0), (.9, 20, 2.9), 24)
    D = Toplu()
    ag('su', A([(-2000, 20, -14), (2000, 20, -14), (2000, 5000, -14), (-2000, 5000, -14)], float), [(0, 1, 2, 3)], su)
    # basamaklı bahçeler ve kanal
    kx = lambda y: 6 + (y - 30) * .02
    for i, (y, z, g) in enumerate(((26, -9, 11), (44, -10, 13), (66, -11, 16), (92, -12, 20), (126, -13, 26))):
        for s in (-1, 1):
            w = 90 + y
            x = kx(y) + s * (w / 2 + 5 + i * 1.2)
            D.kutu((x, y + g / 2, z - 4), (w, g, 8), '#f0e8da', 'mermer', 0, .1)
            D.kutu((x, y + g / 2 + .3, z + .05), (w - .8, g - .8, .2), '#5da24a', 'cim', 0, .02)
            D.kutu((x, y, z + .3), (w, .5, .7), '#f6efe2', 'mermer', 0, .05)
            D.kutu((x, y - .26, z + .1), (w, .08, .16), '#e0ab48', 'altin', 0, .01)
            for q in np.arange(-w / 2 + 2, w / 2, 4.4):      # duvardaki kemerler
                D.kutu((x + q, y - .05, z - 2.6), (2.1, .3, 3.2), '#7a8f9a', 'camk', 0, .02)
                D.torna((0, 0, 0), [(.001, 0), (1.05, 0), (1.05, .3)], '#7a8f9a', 'camk', 20)
                V = D.d['camk'][0]
                V[-1] = V[-1][:, [0, 2, 1]] * A((1, -1, 1)) + A((x + q, y - .02, z - 1.))
            for _ in range(int(16 + i * 5)):
                q = rs.uniform(-.5, .5) * min(w, 60 + y) + kx(y) + s * (min(w, 60 + y) / 2 + 7)
                agac(D, (q, y + rs.uniform(1.5, g - 1), z), rs.uniform(1.1, 2.3), 200 if y < 60 else 110)
        # şelale
        D.kutu((kx(y), y + .4, z - 1.6), (9.5 + i * 2, .5, 3.4), '#d8f2fa', 'mermer', 0, .2)
        D.kutu((kx(y), y + g / 2, z - .3), (9.5 + i * 2, g, .4), '#6cc4dc', 'camk', 0, .05)
    for y, zz in ((60, -4), (104, -5)):              # köprüler
        t = np.linspace(-1, 1, 25)
        for a, b in zip(t[:-1], t[1:]):
            m = (a + b) / 2
            D.kutu((kx(y) + m * 15, y, zz + 3.2 * (1 - m * m)), (1.35, 3, .7), '#f4ecde', 'mermer', (0, 6.4 * m / 15 * 1., 0), .05)
            D.kutu((kx(y) + m * 15, y - 1.5, zz + 4 * (1 - m * m) - .0), (.14, .14, 1.1), '#e0ab48', 'altin', 0, .01)
    # kuleler
    for x, y, h, r, tp in ((-31, 72, 41, 4.2, 1), (-15, 118, 64, 5.4, 0), (-60, 100, 52, 6, 2), (34, 104, 50, 5, 2), (58, 84, 36, 4.4, 1), (62, 150, 88, 7, 0), (-44, 170, 92, 7.6, 3), (20, 215, 80, 6.4, 1), (-92, 170, 74, 7, 0), (98, 160, 60, 7, 3), (-6, 260, 112, 8, 2)):
        kule(D, x, y, -12, h, r, tp)
    for i in range(34):
        y = rs.uniform(260, 620)
        x = rs.uniform(-1, 1) * (30 + y * .75)
        if abs(x - 22) > 14:
            kule(D, x, y, -14, rs.uniform(30, 80), rs.uniform(3.5, 7), int(rs.integers(4)))
    # teras
    for x in np.arange(-8, 8, 1.15):
        for y in np.arange(-5, 2.2, 1.15):
            D.kutu((x, y, -.03), (1.13, 1.13, .1), sec(['#efe6d6', '#e6dccb', '#f4eddf', '#d9d6d0']), 'mermer', 0, .012)
    D.kutu((0, 2.35, .06), (17, .5, .14), '#f4ecde', 'mermer', 0, .03)
    D.kutu((0, 2.35, 1.02), (17, .42, .13), '#f4ecde', 'mermer', 0, .04)
    D.kutu((0, 2.35, 1.1), (17, .16, .04), '#e0ab48', 'altin', 0, .01)
    pr = [(.07, 0), (.075, .06), (.045, .1), (.085, .28), (.1, .4), (.06, .6), (.04, .72), (.075, .78), (.07, .84)]
    for x in np.arange(-8, 8, .27):
        D.torna((x, 2.35, .13), pr, '#f7f0e4', 'mermer', 14)
    for x in (-5.4, -1.35, 2.7, 6.75):
        D.kutu((x, 2.35, .58), (.36, .46, 1.05), '#f4ecde', 'mermer', 0, .03)
        D.top((x, 2.35, 1.28), .16, '#e6b450', 'altin')
    # sağdaki sütun, sarmaşık ve üstteki kemer
    for x, y in ((4.9, 1.1), (-6.6, 1.1)):
        D.torna((x, y, 0), [(.52, 0), (.52, .2), (.42, .28), (.36, .5), (.34, 4.6), (.44, 4.8), (.55, 5)], '#f4ecde', 'mermer', 48, .07, 20)
        D.torna((x, y, 0), [(.4, .42), (.44, .46), (.4, .5)], '#e0ab48', 'altin', 40)
    D.kutu((0, 1.1, 5.75), (18, 1.1, 1.05), '#fff3dc', 'mermer', 0, .06)
    CI = ('#d8589a', '#f08ab8', '#f6c0d8', '#ffffff')
    for i in range(46):
        x = rs.uniform(1.6, 7) if i < 34 else rs.uniform(-7.5, -4.4)
        l = rs.uniform(.5, 2.1) * (.4 + .6 * min(1, abs(x - 1) / 3.4))
        P = A([(x + .1 * math.sin(k * 1.3 + i), .5 + rs.uniform(-.04, .04), 5.35 - l * k / 9) for k in range(10)])
        D.tel(P, .01, '#3a5a2a', 'agacg', 4)
        for p in P:
            D.yaprak(p, .13, 9, ('#3f8a3a', '#5aa648', '#2f7038'), .045)
            D.yaprak(p, .1, 9, ('#4a9a42', '#6ab450', '#2f7038'), .04)
        if rs.random() < .8:
            D.yaprak(P[-1], .15, 44, CI, .034)
            D.yaprak(P[6], .14, 24, CI, .032)
    for x, y, r in ((3.7, 1.55, .55), (-4.3, 1.7, .5)):
        D.torna((x, y, .02), [(.22, 0), (.34, .1), (.42, .42), (.36, .55), (.45, .62)], '#e8dcc6', 'mermer', 32)
        agac(D, (x, y, .75), r, 1100, govde=False, yp=.075)
        D.yaprak((x, y, .95), r * .95, 190, CI, .036)
    # satılan hava: mavi kuşaklı kutular
    D.kutu((2.05, 1.35, .38), (1.15, .62, .7), '#e9dfcc', 'mermer', .12, .03)
    D.kutu((2.05, 1.35, .75), (1.25, .72, .05), '#e0ab48', 'altin', .12, .01)
    for i in range(9):
        c = (1.68 + (i % 5) * .19 + (i > 4) * .09, 1.22 + (i > 4) * .24, .78)
        D.boru(c, A(c) + A((0, 0, .27)), .075, '#eef4f6', 'altin' if i == 9 else 'camk', n=20)
        D.boru(A(c) + A((0, 0, .07)), A(c) + A((0, 0, .19)), .078, '#2f8ad8', 'camk', n=20)
        D.boru(A(c) + A((0, 0, .27)), A(c) + A((0, 0, .32)), .045, '#e0ab48', 'altin', n=16)
    D.bitir()
    insan((-2.35, 1.72, .03), math.pi - .25, 1.04, dict(elL=(-.2, -.3, 1.06), dirsekL=(-.33, .02, 1.12), elR=(.17, .2, 1.02), dirsekR=(.33, .12, 1.12)), '#3c2468', '#1c1a2a', '#e6dcc0', '#e0bda6', uzun=1, atki='#5a3f96', bot='#1a1420', vx=.0095)
    insan((-1.35, 1.8, .03), math.pi + .3, .98, dict(elR=(.24, -.34, 1.2), dirsekR=(.31, -.02, 1.12)), '#c99a48', '#2a2420', '#4a2418', '#9a6a4c', bas='topuz', uzun=1, bot='#3a2418', vx=.0095)
    model('yolcu', (-13, 84, 34), (.1, -.06, 2.9), 1.3)
    model('yat', (15.5, 50, 15.5), (.16, -.1, 2.7), 1.)
    model('mekik', (33, 120, 48), (.1, 0, .4), 1.3)
    gunes((.62, .5, -.62), 4.6, '#fff0d4', .02)
    gunes((-.4, .9, -.3), .5, '#bfe0ff', .5)
    ortam('#a8d0f2', 1.)
    G = gecis([(0, '#1a62bc'), (.28, '#3f9ae0'), (.5, '#93d2f2'), (.6, '#d8f0f6'), (1, '#d8f0f6')])
    x, y = izgara()
    for r, w, al in ((1.62, .016, .5), (1.66, .005, .35), (1.575, .004, .3)):         # yörüngedeki halka
        q = np.abs(np.hypot(x - 1.95, (y - 1.42) * 1.12) - r)
        G = G + (1 - G) * (yumusak(w, w * .35, q) * al * yumusak(.62, .3, y))[..., None]
    G = kumulus(G, [(.12, .5, .2, .03), (.62, .54, .15, .02), (1.62, .47, .26, .03), (1.2, .55, .12, .02), (.36, .55, .1, .02), (.95, .23, .06, .01), (.2, .17, .05, .01)], (-.75, -.65), '#7fa8d0', '#d4e6f4', '#ffffff', 5)
    bitir('aurea', G, .0, ('#cfe9f6', 40, 330, .82), None, (.35, .0, .35, .5, '#fff4dc', .8), .35, cizgi=.8, ton=('#4a6a90', '#a89a70', .14), derin=(4.2, 130), kenar=.3)


# ---- Uzay ----
def kita_haritasi():
    """src/kitalar.js içindeki kıyılardan kara maskesi"""
    from PIL import ImageDraw
    s = (KOK.parent / 'src/kitalar.js').read_text().split('`')[1]
    W, H = 4096, 2048
    im = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(im)
    for l in s.split('\n'):
        q = A([int(v) for v in l.split()], float).reshape(-1, 2)
        for i in range(1, len(q)):
            q[i:, 0] -= 720 * round((q[i, 0] - q[i - 1, 0]) / 720)
        for k in (-720, 0, 720):
            d.polygon([((a + 360 + k) / 720 * W, (180 - b) / 360 * H) for a, b in q], fill=255)
    return np.asarray(im, np.float32) / 255


def dunya(G, c, R, gun, bakan=(30, 40), yukari=.35, kirli=1., hava='#e8a860', isiklar=1., bulut=1.):
    """Dünya'yı ışın izleyerek boyar: kıtalar, kirli bulutlar, gece ışıkları, hava kuşağı"""
    k = bpy.context.scene.camera
    x, y = izgara()
    f = k.data.lens / k.data.sensor_width * EN / YB
    d = np.stack([(x - EN / YB / 2) / f, -(y - .5) / f, -np.ones_like(x)], -1)
    d = (d / np.linalg.norm(d, axis=-1, keepdims=True)) @ A(k.matrix_world.to_3x3()).T
    o = A(c, float) - A(k.matrix_world.translation)
    b = d @ o
    p = np.sqrt(np.maximum((o @ o) - b * b, 0))
    gun = -A(gun, float) / np.linalg.norm(gun)
    t = b - np.sqrt(np.maximum(R * R - p * p, 0))
    N = (d * t[..., None] - o) / R
    N /= np.linalg.norm(N, axis=-1, keepdims=True)
    # kameraya dönük noktaya istenen enlem ve boylam gelsin, kuzey yukarı baksın
    def cati_(a, k_):
        k_ = k_ - a * (a @ k_)
        k_ /= np.linalg.norm(k_)
        return np.stack([a, k_, np.cross(a, k_)], 1)
    up = A(k.matrix_world.to_3x3()) @ A((0, 1, 0))
    n0 = -o / np.linalg.norm(o) + up * yukari
    lo_, la_ = math.radians(bakan[0]), math.radians(bakan[1])
    M = cati_(n0 / np.linalg.norm(n0), up) @ cati_(A((math.cos(la_) * math.cos(lo_), math.cos(la_) * math.sin(lo_), math.sin(la_))), A((0, 0, 1.))).T
    q = N @ M
    lon, lat = np.arctan2(q[..., 1], q[..., 0]) / (2 * math.pi) + .5, np.arcsin(np.clip(q[..., 2], -1, 1)) / math.pi + .5
    K = gf(kita_haritasi(), 1.)
    u_ = lon + gur(lon * 9, lat * 5, 51) * .0011
    v_ = lat + gur(lon * 9 + .4, lat * 5, 52) * .0018
    ka = mc(K, [(1 - v_) * 2047, np.mod(u_, 1) * 4095], order=1, mode='nearest')
    ka = yumusak(.35, .65, ka)
    n1, n2 = gur(lon * 4, lat * 2.2, 53), gur(lon * 13, lat * 7, 54)
    den = R_('#2c5058') * (1 + n1[..., None] * .1) if kirli else R_('#1c5a9c')
    kar = R_('#8a6440') + (R_('#5c4a34') - R_('#8a6440')) * yumusak(-.6, .9, n1 * .7 + n2 * .5)[..., None]
    C = den * (1 - ka[..., None]) + kar * ka[..., None]
    lo = gur(lon * 2.4 + gur(lon * 5, lat * 3, 55) * .03, lat * 3.6 + gur(lon * 5, lat * 3, 56) * .03, 57)
    lo = lo * .75 + gur(lon * 9 + lo * .02, lat * 11, 58) * .38
    bl = yumusak(.05, 1.35, lo) * .92 * bulut
    is_ = np.clip(N @ gun, -1, 1)
    gl = yumusak(-.06, .42, is_)
    C = C * (1 - bl[..., None]) + (R_('#dcb684') if kirli else R_('#ffffff')) * (.82 + np.clip(lo, -1, 1) * .12)[..., None] * bl[..., None]
    C = C * (.02 + gl * 1.08)[..., None]
    par = np.clip(gur(lon * 26, lat * 14, 59), 0, 3) * np.clip(gur(lon * 110, lat * 60, 60, ) - .3, 0, 3) ** 2 * 1.6 * yumusak(.2, 1.1, n1 + n2 * .6) * ka * (1 - bl) * yumusak(.12, -.1, is_)
    C = C + R_('#ffb050') * np.clip(par * 1.4 * isiklar, 0, 1)[..., None]
    fr = np.clip(1 - np.abs((N * d).sum(-1)), 0, 1)
    ha = R_(hava)
    C = 1 - (1 - np.clip(C, 0, 1)) * (1 - np.clip(ha * (fr ** 2.6 * yumusak(-.25, .5, is_) * .95)[..., None], 0, 1))
    al = yumusak(R * 1.0004, R * .9992, p)
    dis = np.exp(-np.maximum(p - R, 0) / (R * .013)) * .95 + np.exp(-np.maximum(p - R, 0) / (R * .05)) * .3
    Nk = (d * b[..., None] - o)
    Nk /= np.linalg.norm(Nk, axis=-1, keepdims=True)
    dis = dis * yumusak(-.3, .55, Nk @ gun)
    G = 1 - (1 - np.clip(G, 0, 1)) * (1 - np.clip(ha * dis[..., None], 0, 1))
    al = np.where(b > 0, al, 0)[..., None]
    return (G * (1 - al) + np.clip(C, 0, 1) * al).astype(np.float32)


def bulutsu(G, L, t=61):
    """Uzaydaki renkli gaz. L: (x, y, yarıçap, renk, güç)"""
    x, y = izgara()
    n = gur(x * .4 + gur(x * .6, y * .6, t + 1) * .04, y * .4 + gur(x * .6 + .5, y * .6, t + 1) * .04, t)
    for cx, cy, r, c, g in L:
        d = np.hypot(x - cx, y - cy) / r
        G = 1 - (1 - np.clip(G, 0, 1)) * (1 - R_(c) * (np.clip(1 - d, 0, 1) ** 1.2 * np.clip(.45 + n * .42, 0, 1.3) * g)[..., None])
    return G.astype(np.float32)


@sahne
def savas():
    """Ordu ve iki fraksiyon, Dünya'nın önünde"""
    yuzey_mat('metal', .45, .7, kir=.6, pas=.4)
    kamera((0, -20, 3), (0, 20, 1.2), 26, -.1)
    model('ist_asker', (2, 92, 19), (.5, .2, .5), .72)
    model('birlik', (-9.5, -3.2, -1.9), (.38, -.08, .5), 1.15)
    model('birlik', (-14, 14, 4.5), (.3, .1, .32), 1.)
    model('birlik', (-22, 34, 1), (.3, .1, .25), 1.)
    model('dretnot', (-30, 62, 9), (.25, .05, .12), 1.)
    model('konsor', (11.5, 1.5, 1.6), (.34, -.1, 2.72), 1.05)
    model('konsor', (17, 15, 6.6), (.3, -.1, 2.9), 1.)
    model('konsor', (21, 30, -1.2), (.3, -.1, 3.), 1.1)
    model('kalyon', (43, 78, 22), (.2, .05, 2.95), .95)
    model('asker', (-1.4, 9, -2.2), (.6, .25, 1.2), .62)
    model('asker', (3.4, 26, 5.6), (.3, .5, 1.9), .8)
    D = Toplu()
    D.bitir()
    for i in range(26):          # ortada dağılan gemiden savrulanlar
        a, u = rs.uniform(0, 6.28), rs.uniform(1.5, 9) ** 1
        model(sec(['p_levha', 'p_modul', 'p_levha', 'p_nozul']), (3.4 + math.cos(a) * u, 26 + rs.uniform(-6, 6), 5.6 + math.sin(a) * u * .7), tuple(rs.uniform(0, 6.28, 3)), rs.uniform(.12, .4))
    model('p_levha', (4.6, -11, -2.6), (.8, .5, .4), .5)
    gun = (.75, .55, -.42)
    gunes(gun, 5.2, '#fff0dc', .01)
    gunes((-.2, -.7, .8), 1.3, '#d8945a', .4)
    gunes((-.8, .1, .1), 1., '#5a7ae0', .4)
    nokta((1.5, 24, 2), 9000, '#ff9a4a', 1)
    ortam('#1c2440', .7)
    G = gecis([(0, '#05070f'), (1, '#0b0d1c')])
    G = bulutsu(G, [(.35, .25, .75, '#3a2a78', .75), (1.45, .12, .7, '#7a2f4a', .55), (.9, .1, .5, '#24508a', .5)])
    G = yildizlar(G, 1100, 4)
    G = dunya(G, (46, 330, -232), 232, gun, (34, 36), .75, bulut=.72)
    p1, p2, p3 = ekran((3.4, 26, 5.6)), ekran((-24, 52, 8.5)), ekran((17.5, 29, -1))
    L = []
    for a, b, r, m in (((-6.5, -2, -1.3), (9.5, 3, 1.2), '#ff4a36', 3), ((-6.3, -1.6, -1.7), (15, 14, 5.6), '#ff4a36', 3), ((-11, 14, 4.8), (15, 16, 6.4), '#ff4a36', 5), ((8, 1, 1.3), (-10, 13, 4.3), '#4affe4', 3), ((13.4, 14.5, 6.2), (-20, 34, 1), '#4affe4', 5), ((18, 29, -1), (-8, 0, -1.6), '#4affe4', 4)):
        a, b = A(a), A(b)
        for q in np.linspace(.06, .9, m) + rs.uniform(-.04, .04, m):
            L.append((a + (b - a) * q, a + (b - a) * (q + .085), r))
    isn = isinlar(L, 1.05)

    def once(I):
        for p, r, t in ((p1, .085, 1), (p2, .05, 5), (p3, .055, 9)):
            I = patlama(I, p[0], p[1], r, t)
        return I
    uc = []
    for (c, r, s), renk in zip((((-9.5, -3.2, -1.9), (.38, -.08, .5), 1.15), ((-14, 14, 4.5), (.3, .1, .32), 1.), ((11.5, 1.5, 1.6), (.34, -.1, 2.72), 1.05), ((17, 15, 6.6), (.3, -.1, 2.9), 1.)), '....'):
        R = Euler(r).to_matrix()
        g = 'birlik' if c[0] < 0 else 'konsor'
        x0 = min(json.load(open(MDL / f'{g}.json'))['v'][0::3])
        uc.append((A(c) + A(R @ Vector((x0 * s * .96, 0, 0))), A(c) + A(R @ Vector((x0 * s - 5., 0, 0))), .42 * s))
    al = alevler(uc, .8)
    bitir('savas', G, .35, None, None, None, .7, once=once, sonra=lambda C: isn(al(C)), ton=('#3a4a88', '#b08a5a', .2), derin=(13, 110), cizgi=.9)



# ---- Laboratuvar ----
def yaprakli(D, c, boy, n=9, renk='#5cc048', tohum=1):
    """Filtrenin içindeki fide: kıvrık gövde, ortası oluklu yapraklar"""
    r = np.random.default_rng(tohum)
    c = A(c, float)
    t = np.linspace(0, 1, 16)
    P = c + np.stack([.05 * boy * np.sin(t * 5), .04 * boy * np.cos(t * 4), t * boy], 1)
    D.tel(P, boy * .017, '#4a9a3a', 'bitki', 7)
    for i in range(n):
        k = .22 + .78 * i / (n - 1)
        p = P[int(k * 15)]
        a = i * 2.4
        l, w = boy * (.46 - .24 * k) * r.uniform(.85, 1.15), boy * (.15 - .06 * k)
        y, z = A((math.cos(a), math.sin(a), 0)), A((0, 0, 1.))
        ya = np.cross(y, z)
        U, V = np.linspace(0, 1, 9), np.linspace(-1, 1, 5)
        v = [p + y * l * u + z * l * (.75 * u - .75 * u * u - .1 * u) + ya * w * q * math.sin(math.pi * min(1, u ** .75)) + z * w * .3 * abs(q) for u in U for q in V]
        D._koy('bitki', A(v), [[j * 5 + h, j * 5 + h + 1, j * 5 + h + 6, j * 5 + h + 5] for j in range(8) for h in range(4)], sec(['#5cc048', '#78d058', '#48a83e']) if renk is None else renk, [True] * 32)


def kagit(ad, tohum, renk='#e4d8bc'):
    """Üstünde filtre eskizi ya da not olan kâğıt"""
    from PIL import ImageDraw
    r = np.random.default_rng(tohum)
    im = Image.new('RGB', (300, 400), renk)
    d = ImageDraw.Draw(im)
    ko = (52, 66, 92)
    if tohum % 3 == 0:
        d.rounded_rectangle((85, 70, 215, 230), 40, outline=ko, width=5)
        d.rectangle((70, 230, 230, 275), outline=ko, width=5)
        d.line([(150, 225), (148, 170), (155, 120)], fill=(60, 120, 60), width=5)
        for i in range(4):
            d.ellipse((150 + (i % 2) * 6 - (1 - i % 2) * 40, 120 + i * 20, 190 + (i % 2) * 6 - (1 - i % 2) * 40, 136 + i * 20), outline=(60, 120, 60), width=4)
        d.line([(215, 110), (270, 90)], fill=(170, 60, 40), width=4)
    elif tohum % 3 == 1:
        q = [(30 + i * 24, 250 - 170 * (1 - math.exp(-i / 4)) + r.uniform(-10, 10)) for i in range(11)]
        d.line([(30, 50), (30, 260), (275, 260)], fill=ko, width=4)
        d.line(q, fill=(170, 60, 40), width=6)
    else:
        for i in range(5):
            a = i * 1.2566
            d.ellipse((135 + 70 * math.cos(a), 145 + 70 * math.sin(a), 165 + 70 * math.cos(a), 175 + 70 * math.sin(a)), outline=ko, width=5)
            d.line([(150 + 55 * math.cos(a), 160 + 55 * math.sin(a)), (150 + 55 * math.cos(a + 1.2566), 160 + 55 * math.sin(a + 1.2566))], fill=ko, width=4)
    for i in range(5):
        d.line([(30, 300 + i * 18), (30 + r.uniform(120, 240), 300 + i * 18)], fill=(90, 90, 100), width=3)
    yol = str((CIK / f'kagit{tohum}.png').resolve())
    im.save(yol)
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    t = m.node_tree
    x = t.nodes.new('ShaderNodeTexImage')
    x.image = bpy.data.images.load(yol)
    t.links.new(x.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color'])
    t.nodes['Principled BSDF'].inputs['Roughness'].default_value = .9
    return m


def kagit_koy(m, c, rot, w=.15):
    e = bpy.data.meshes.new('kg')
    h = w * 4 / 3
    V, F = [], []
    for j in range(5):
        for i in range(4):
            V.append(((i / 3 - .5) * w, -.012 * (j / 4) ** 2 * (1 - j / 4) * 4 - .004 * math.sin(i * 1.5), (j / 4 - .5) * h))
    F = [(j * 4 + i, j * 4 + i + 1, j * 4 + i + 5, j * 4 + i + 4) for j in range(4) for i in range(3)]
    e.from_pydata(V, [], F)
    u = e.uv_layers.new(name='uv')
    for l in e.loops:
        u.data[l.index].uv = (l.vertex_index % 4 / 3, l.vertex_index // 4 / 4)
    e.materials.append(m)
    o = bpy.data.objects.new('kg', e)
    o.location, o.rotation_euler = c, rot
    bpy.context.collection.objects.link(o)


def filtre(D, x, y, z):
    """Kaeli'nin filtresi. Solda kirli hava, ortada fide, sağda temiz hava."""
    D.torna((x, y, z), [(.19, 0), (.2, .02), (.2, .09), (.175, .115), (.165, .13)], '#5c646a', 'cihaz', 48)
    D.torna((x, y, z), [(.202, .045), (.206, .05), (.206, .062), (.202, .067)], '#c8823c', 'bakir', 48)
    for i in range(18):
        a = -math.pi / 2 + (i - 8.5) * .17
        D.kutu((x + math.cos(a) * .2, y + math.sin(a) * .2, z + .028), (.008, .02, .02), '#1a1c1e', 'cihaz', a, .002)
    for i, r in ((-2, '#ff7a3a'), (-1, '#5affb0'), (0, '#5affb0'), (1, '#5affb0'), (2, '#ffd060')):
        a = -math.pi / 2 + i * .15
        D.top((x + math.cos(a) * .2, y + math.sin(a) * .2, z + .088), .0085, r, 'isikli', n=12)
    for i in range(7):       # bakır sarmal
        D.torna((x, y, z + .13 + i * .0125), [(.158, 0), (.166, .0045), (.158, .009)], '#d08a44', 'bakir', 40)
    D.top((x, y, z + .2), .135, '#3a2a1e', 'toprak', (1, 1, .32), 26, 0)
    for i in range(60):
        a, q = rs.uniform(0, 6.28), rs.uniform(0, .115)
        D.top((x + math.cos(a) * q, y + math.sin(a) * q, z + .238 - q * .16), rs.uniform(.005, .012), sec(['#4a3628', '#2c2018', '#5a4432']), 'toprak', n=8)
    yaprakli(D, (x, y, z + .225), .3, 11, None, 3)
    D.torna((x, y, z + .215), [(.156, 0), (.156, .008)], '#7affd0', 'isikli', 48)
    for a in np.arange(.35, 6.3, math.pi / 3):
        D.boru((x + .163 * math.cos(a), y + .163 * math.sin(a), z + .2), (x + .163 * math.cos(a), y + .163 * math.sin(a), z + .62), .006, '#d08a44', 'bakir', n=10)
    D.torna((x, y, z + .62), [(.15, 0), (.175, .008), (.178, .045), (.14, .07), (.09, .085), (.05, .09), (.05, .13)], '#5c646a', 'cihaz', 48)
    D.torna((x, y, z + .62), [(.179, .02), (.183, .026), (.179, .032)], '#c8823c', 'bakir', 48)
    b = lambda P, r, m: boru([tuple(p) for p in P], r, m)
    ba, gr = mat('bk', '#d08a44', metal=1, puruz=.28), mat('hr', '#23282a', puruz=.6, cizik=60)
    for s, dolu in ((-1, '#8a5a34'), (1, '#c8f4ff')):
        c = A((x + s * .33, y + .02, z))
        D.torna(c, [(.075, 0), (.08, .01), (.08, .04), (.06, .05)], '#5c646a', 'cihaz', 32)
        D.torna(c, [(.03, .235), (.042, .24), (.042, .27), (.02, .28)], '#c8823c', 'bakir', 28)
        top(tuple(c + A((0, 0, .145))), .082, mat('duman' + str(s), dolu, puruz=.9, kir=.7) if s < 0 else mat('temiz', '#4aa8d0', puruz=.08, isik=.12), None, (1, 1, 1.05))
        b([c + A((0, 0, .275)), c + A((0, 0, .42)), c + A((-s * .05, 0, .52)), A((x + s * .16, y, z + .655))], .011, ba)
    b([(x + .19, y + .06, z + .06), (x + .3, y + .2, z + .01), (x + .7, y + .3, z + .012), (x + 1.2, y + .28, z + .012)], .012, gr)


def lab(dolu=True):
    """Aynı oda iki kez çizilir: Kaeli çalışırken ve o gittikten sonra."""
    yuzey_mat('duvar', .9, kir=.55, olcek=2.2)
    yuzey_mat('ahsap', .6, kir=.5, olcek=5)
    yuzey_mat('cihaz', .38, .75, kir=.4, olcek=8)
    yuzey_mat('bakir', .28, 1., kir=.3, olcek=8)
    yuzey_mat('esya', .55, kir=.4, olcek=7)
    yuzey_mat('toprak', 1., kir=.3, olcek=9)
    yuzey_mat('bitki', .45, kir=.15, olcek=6)
    yuzey_mat('isikli', isik=5. if dolu else .25)
    yuzey_mat('disari', isik=1.5 if dolu else 2.6)
    kamera((-.0, -1.5, 1.49), (.0, 1., 1.3), 34)
    D = Toplu()
    r_ = lambda a, b: rs.uniform(a, b)
    # oda: dökülmüş sıvalı duvar, tavanda borular
    D.kutu((-1.2, 2.1, 1.4), (3.9, .1, 3.4), '#4f6462', 'duvar', 0, .01)
    D.kutu((1.95, 2.1, 1.4), (.9, .1, 3.4), '#4f6462', 'duvar', 0, .01)
    D.kutu((1.13, 2.1, 2.6), (.8, .1, 1.), '#4f6462', 'duvar', 0, .01)
    for s in (-1, 1):
        D.kutu((s * 2.25, 0, 1.4), (.1, 5, 3.4), '#46585a', 'duvar', 0, .01)
    D.kutu((0, 0, -.05), (6, 6, .1), '#4a4038', 'duvar', 0, .01)
    D.kutu((-.45, 2.04, 1.02), (2.4, .03, .05), '#8a5a3a', 'esya', 0, .005)
    for i, (z, q) in enumerate(((2.42, .045), (2.33, .025), (2.27, .025))):
        D.boru((-2.2, 1.95, z), (2.2, 1.95, z), q, sec(['#8a5236', '#6a6f70', '#a07a44']), 'cihaz', n=14)
        for x in np.arange(-2, 2.1, .8):
            D.boru((x, 1.95, z), (x + .05, 1.95, z), q * 1.35, '#3a3c3c', 'cihaz', n=14)
    # pencere, arkasında turuncu şehir
    D.kutu((-1.38, 2.045, 1.72), (.86, .02, .8), '#e8904a' if dolu else '#3f5f8c', 'disari', 0, .001)
    for i in range(9):
        w, h = r_(.06, .13), r_(.12, .5)
        x = -1.76 + i * .093
        D.kutu((x, 2.032, 1.32 + h / 2), (w, .01, h), '#7a4630' if dolu else '#141c2c', 'disari' if dolu else 'esya', 0, .001)
        for _ in range(5):
            D.kutu((x + r_(-.04, .04), 2.025, 1.34 + r_(0, h - .03)), (.009, .006, .014), '#ffd080', 'isikli' if dolu else 'disari', 0, .0005)
    for x in (-1.82, -1.38, -.94):
        D.kutu((x, 2.02, 1.72), (.045, .06, .86), '#3c4442', 'esya', 0, .008)
    for z in (1.3, 1.72, 2.14):
        D.kutu((-1.38, 2.02, z), (.92, .06, .045), '#3c4442', 'esya', 0, .008)
    # kapı
    if dolu:
        D.kutu((1.13, 2.09, 1.05), (.78, .06, 2.1), '#7c5a3c', 'ahsap', 0, .01)
        for z in (.6, 1.5):
            D.kutu((1.13, 2.05, z), (.56, .03, .72), '#6a4a30', 'ahsap', 0, .02)
        D.top((.84, 2.03, 1.05), .028, '#c89a50', 'bakir')
    else:
        a = 1.25
        D.kutu((1.52 - .39 * math.cos(a), 2.08 - .39 * math.sin(a), 1.05), (.78, .05, 2.1), '#7c5a3c', 'ahsap', a, .01)
    for x in (.7, 1.56):
        D.kutu((x, 2.04, 1.08), (.08, .1, 2.2), '#3a4240', 'esya', 0, .008)
    D.kutu((1.13, 2.04, 2.17), (.94, .1, .08), '#3a4240', 'esya', 0, .008)
    # raflar
    RAF = [(-.43, 1.26, .94), (-.43, 1.62, .94), (-.43, 1.98, .94)]
    for k, (cx, z, w) in enumerate(RAF):
        eg = 0 if dolu or k != 1 else .16
        D.kutu((cx, 1.9, z), (w, .26, .03), '#7a5638', 'ahsap', (0, eg, 0), .004)
        for s in (-1, 1):
            D.kutu((cx + s * w * .42, 1.98, z - .07), (.025, .1, .12), '#3a3c3c', 'cihaz', 0, .004)
        x = cx - w / 2 + .05
        while x < cx + w / 2 - .06:
            t, b = rs.random(), r_(.045, .09)
            zz = z + .015 - math.tan(eg) * (x - cx)
            if not dolu and rs.random() < .6:
                x += b * 1.3
                continue
            if t < .3:                      # saksıda fide
                D.torna((x, 1.86, zz), [(.028, 0), (.042, .07), (.046, .07), (.046, .082), (.036, .08)], sec(['#a85a38', '#c0704a', '#6a7a7c']), 'esya', 20)
                yaprakli(D, (x, 1.86, zz + .07), r_(.1, .17), 7, None if dolu else '#6a6a3a', int(r_(0, 999)))
                b = .1
            elif t < .55:                   # kavanoz
                h = r_(.09, .16)
                D.boru((x, 1.86, zz), (x, 1.86, zz + h * r_(.4, .8)), b * .44, sec(['#4a9a90', '#b8743a', '#7a9a4a', '#a84a3a', '#c8b060']), 'esya', n=18)
                D.boru((x, 1.86, zz + h * .5), (x, 1.86, zz + h), b * .43, '#8fa6a2', 'cihaz', n=18)
                D.boru((x, 1.86, zz + h), (x, 1.86, zz + h + .018), b * .5, '#8a8c88', 'cihaz', n=18)
            elif t < .85:                   # defterler
                for _ in range(int(rs.integers(2, 5))):
                    q, h = r_(.016, .032), r_(.13, .2)
                    D.kutu((x, 1.87, zz + h / 2), (q, .14, h), sec(['#8a3c30', '#3a5a6a', '#c0a060', '#4a6a4a', '#d0c4a8', '#5a4468']), 'esya', (0, r_(-.06, .06), 0), .003)
                    x += q + .003
                b = .03
            else:                           # alet kutusu
                D.kutu((x + .03, 1.86, zz + .06), (.14, .16, .12), sec(['#5a6a70', '#8a7a50', '#6a4a3a']), 'cihaz', r_(-.1, .1), .008)
                D.kutu((x + .03, 1.775, zz + .07), (.07, .004, .035), '#e4d8bc', 'esya', r_(-.05, .05), .001)
                b = .16
            x += b * 1.15
    # duvardaki eskizler
    KG = [kagit(f'k{i}', i) for i in range(6)]
    for i, (x, z, a) in enumerate(((.4, 1.88, .06), (.58, 1.85, -.05), (.41, 1.64, -.08), (.6, 1.6, .07))):
        kagit_koy(KG[i], (x, 2.035, z), (0, a if dolu or i != 1 else 1.9, 0), .15)
        D.top((x, 2.02, z + .085), .007, '#d8482c', 'esya', n=10)
    # tezgâh
    D.kutu((0, .02, .965), (3.6, .82, .05), '#8a6244', 'ahsap', 0, .006)
    for i in range(6):
        D.kutu((0, -.36 + i * .152, .991), (3.6, .003, .002), '#4a3222', 'ahsap', 0, .0005)
    D.kutu((0, -.375, .93), (3.58, .02, .07), '#5c5e5c', 'cihaz', 0, .004)
    Z = .99
    # sol monitör ve ölçüm eğrisi
    mx, my = -1.06, .2
    D.kutu((mx, my, Z + .21), (.44, .05, .32), '#3a4042', 'cihaz', .35, .02)
    D.kutu((mx, my + .02, Z + .03), (.16, .14, .05), '#3a4042', 'cihaz', .35, .01)
    ca, sa = math.cos(.35), math.sin(.35)
    e_ = lambda u, v, ic=.03: (mx + u * ca + ic * sa, my + u * sa - ic * ca, Z + .21 + v)
    D.kutu(e_(0, 0, .024), (.39, .006, .27), '#0c2a28' if dolu else '#0a0e10', 'isikli' if dolu else 'esya', .35, .002)
    if dolu:
        for i in range(5):
            D.kutu(e_(0, -.11 + i * .055, .029), (.37, .002, .0012), '#1c5a50', 'isikli', .35, .0002)
        P = [e_(-.17 + i * .017, .09 - .17 * (1 - math.exp(-i / 6)) + .008 * math.sin(i * 2.1), .031) for i in range(21)]
        D.tel(P, .0032, '#ff8a4a', 'isikli', 6)
        P = [e_(-.17 + i * .017, -.09 + .15 * (1 - math.exp(-i / 7)) + .006 * math.sin(i * 1.7), .031) for i in range(21)]
        D.tel(P, .0032, '#7affc8', 'isikli', 6)
    # masadaki ufak tefek
    fx = -.36
    if dolu:
        filtre(D, fx, .04, Z)
    else:
        D.torna((fx, .04, Z), [(.17, .0005), (.17, .0022), (.205, .0022), (.205, .0005)], '#2c1e16', 'esya', 48)   # filtrenin izi
        for i in range(70):
            q = A((fx + rs.normal() * .2, .0 + rs.normal() * .14, Z + .004))
            D.kutu(q, (r_(.006, .035), r_(.006, .028), .003), sec(['#cfeee8', '#a8d4d0', '#e8fffa']), 'cihaz', (r_(-.3, .3), r_(-.3, .3), r_(0, 6)), .0006)
        gr, ba = mat('hr', '#23282a', puruz=.6, cizik=60), mat('bk', '#d08a44', metal=1, puruz=.28)
        boru([(fx + 1.2, .3, Z + .012), (fx + .7, .3, Z + .012), (fx + .36, .18, Z + .012), (fx + .24, .0, Z + .05), (fx + .2, -.12, Z + .015)], .012, gr)
        boru([(fx - .32, .1, Z + .02), (fx - .3, .06, Z + .16), (fx - .2, -.04, Z + .2), (fx - .16, -.16, Z + .1)], .011, ba)
        D.torna((fx - .32, .1, Z), [(.075, 0), (.08, .01), (.08, .04), (.06, .05), (.02, .05)], '#5c646a', 'cihaz', 32)
        D.torna((0, 0, 0), [(.028, 0), (.042, .07), (.046, .07), (.046, .082), (.036, .08)], '#a85a38', 'esya', 22)       # devrilen saksı
        v = D.d['esya'][0]
        v[-1] = v[-1][:, [2, 1, 0]] * 1.5 + A((.16, -.12, Z + .068))
        for i in range(90):
            D.top((.3 + abs(rs.normal()) * .09, -.13 + rs.normal() * .05, Z + .004), r_(.003, .011), sec(['#4a3628', '#2c2018']), 'toprak', n=8)
        P = A([(.28, -.12, Z + .02), (.34, -.13, Z + .025), (.4, -.15, Z + .03), (.45, -.18, Z + .025)])
        D.tel(P, .004, '#5a9a3a', 'bitki', 6)
        for i, p in enumerate(P[1:]):
            for s in (-1, 1):
                D.top(p + A((.015, s * .028, .006)), .03, sec(['#6ac04a', '#58a840']), 'bitki', (.55, 1, .12), 14)
    for x, y, h, c in ((-.98, -.2, .085, '#c0523a'), (1.18, -.12, .09, '#4a7a80')) if dolu else ((-.98, -.2, .085, '#c0523a'),):
        D.torna((x, y, Z), [(.034, 0), (.038, .01), (.038, h), (.034, h), (.032, .02)], c, 'esya', 26)
        halka('kulp', (x + .043, y, Z + h * .5), .022, .005, mat('kulp' + c, c, puruz=.5), None, (1.57, 0, 0))
    for i in range(7 if dolu else 4):
        x, y = r_(.55, 1.4), r_(-.28, .2)
        D.kutu((x, y, Z + .006 + i * .003), (.17, .23, .003), sec(['#e4d8bc', '#d8ccb0', '#c8d0c8']), 'esya', r_(-.8, .8), .0008)
    for i in range(6):
        x, y, a = r_(-1.3, -.75) if i < 3 else r_(.5, 1.3), r_(-.3, -.1), r_(0, 3)
        D.boru((x, y, Z + .02), (x + .15 * math.cos(a), y + .15 * math.sin(a), Z + .02), .005, sec(['#d8a040', '#8a8f94', '#a84030']), 'esya', n=8)
    D.kutu((1.38, .16, Z + .1), (.3, .2, .2), '#55665e', 'cihaz', -.25, .015)
    for i in range(3):
        a = -.25
        p = A((1.38 + (-.09 + i * .09) * math.cos(a) + .1 * math.sin(a), .16 + (-.09 + i * .09) * math.sin(a) - .1 * math.cos(a), Z + .13))
        D.top(p, .027, '#e8e0c8', 'esya', (1, .3, 1), 18)
        D.kutu(p + A((0, -.009, .006)), (.003, .002, .02), '#b02a1a', 'esya', (0, r_(-.8, .8), 0), .0005)
    # masa lambası
    lx = .98
    D.boru((lx, .2, Z), (lx, .2, Z + .02), .07, '#a8482c', 'esya', n=28)
    if dolu:
        P = [(lx, .2, Z), (lx + .1, .22, Z + .34), (lx - .1, .14, Z + .56)]
    else:
        P = [(lx, .2, Z), (lx + .08, .1, Z + .24), (lx + .22, -.1, Z + .1)]
    D.tel(P, .008, '#8a8f94', 'cihaz', 10)
    p = A(P[-1])
    u = A((-.75, -.2, -.65)) if dolu else A((.3, -.6, -.7))
    D.boru(p - u * .02, p + u * .1, .03, '#a8482c', 'esya', .075, 28)
    if dolu:
        D.top(p + u * .09, .035, '#ffe2a8', 'isikli')
    else:                                      # devrilmiş sandalye ve saçılan kâğıtlar
        for i in range(9):
            kagit_koy(KG[i % 6], (r_(-1.2, .9), r_(-.3, .15), Z + .012 + i * .001), (-1.57 + r_(-.05, .05), 0, r_(0, 6)), .15)
        kagit_koy(KG[2], (.72, -.5, 1.13), (.6, .4, .5), .15)
        for i in range(4):
            D.boru((.25 + (i % 2) * .34, 1.2 + (i // 2) * .1, .2 + (i // 2) * .5), (.25 + (i % 2) * .34, .8 + (i // 2) * .1, .26 + (i // 2) * .5), .014, '#7a5638', 'ahsap', n=8)
    D.bitir()
    return KG


@sahne
def kaeli_lab():
    """Kaeli filtresinin başında"""
    b, *_ = kaeli(False)
    kk = bpy.data.objects.new('kk', None)
    bpy.context.collection.objects.link(kk)
    b.rotation_euler = (.13, -.04, -.5)
    for o in list(bpy.context.collection.objects):
        if o is not kk and o.parent is None:
            o.parent = kk
    s = .112
    kk.location, kk.scale, kk.rotation_euler = (.37, .53, 1.46), (s, s, s), (0, 0, -.3)
    lab(True)
    # kolları ve eldivenli elleri
    be, el = mat('kol', '#b4bcb6', puruz=.75, kir=.2, cizik=70), mat('eld', '#a9c4c2', puruz=.5, kir=.2)
    KOL = [((.235, .53, 1.175), (.17, .34, 1.045), (-.095, .06, 1.115), (-.85, -.25, .4)), ((.52, .56, 1.175), (.63, .33, 1.05), (.42, .06, 1.03), (-.9, -.5, -.03))]
    for a, d_, h, yo in KOL:
        a, d_, h = A(a), A(d_), A(h)
        P0 = np.stack([a, d_, h])
        kr = lambda P: .0035 * np.sin(P[..., 0] * 90 + P[..., 2] * 60 + 3 * np.sin(P[..., 1] * 50))
        sekil('kol', lambda P: bir(kaps(P, a, d_, .052, .042), kaps(P, d_, d_ + (h - d_) * .8, .042, .032), .018) + kr(P), be, lo=tuple(P0.min(0) - .09), hi=tuple(P0.max(0) + .09), vx=.0045)
        yo = A(yo) / np.linalg.norm(yo)
        k_ = d_ + (h - d_) * .78
        yan = np.cross(yo, (0, 0, 1.) if abs(yo[2]) < .5 else (0, 1., 0))
        yan /= np.linalg.norm(yan)

        def elF(P):
            d = bir(kaps(P, k_, h, .024, .027), kaps(P, h - yan * .014, h + yan * .014 + yo * .03, .02), .02)
            for i in range(4):
                f0 = h + yo * .04 + yan * (i - 1.5) * .0165
                f1 = f0 + yo * .038 + A((0, 0, .004))
                d = bir(d, bir(kaps(P, f0 - yo * .02, f1, .0098, .009), kaps(P, f1, f1 + yo * .024 + A((0, 0, -.012)), .009, .0072), .004), .005)
            b0 = h - yan * .024
            return bir(d, bir(kaps(P, b0, b0 - yan * .02 + yo * .03, .0115, .0105), kaps(P, b0 - yan * .02 + yo * .03, b0 - yan * .014 + yo * .056, .0105, .0085), .004), .008)
        sekil('eld', elF, el, lo=tuple(h - .13), hi=tuple(h + .13), vx=.0024)
    sekil('onluk', lambda P: kaps(P * A((1, 1.35, 1)), (.375, .57 * 1.35, .7), (.375, .57 * 1.35, 1.02), .148, .135) + .004 * np.sin(P[..., 0] * 70 + P[..., 2] * 25) * np.sin(P[..., 2] * 40), be, lo=(.15, .38, .75), hi=(.6, .76, 1.2), vx=.006)
    on_, yn_ = A((-.295, -.955, 0)), A((.955, -.295, 0))      # önlüğün önü: iç gömlek, düğmeler, cepte kalemler
    m0 = A((.375, .57, 0))
    sekil('gomlek', lambda P: kaps(P, m0 + on_ * .068 + A((0, 0, .7)), m0 + on_ * .076 + A((0, 0, 1.13)), .036, .05), mat('gml', '#1d5560', puruz=.7, cizik=60), lo=(.2, .38, .7), hi=(.5, .62, 1.2), vx=.005)
    for q in (-1, 1):
        boru([tuple(m0 + on_ * .108 + yn_ * q * .036 + A((0, 0, z))) for z in (.8, .95, 1.09)], .0035, mat('dikis', '#6a7472', puruz=.8))
    for z in (.88, .97, 1.06):
        silindir('dg', tuple(m0 + on_ * .1 + yn_ * .056 + A((0, 0, z))), tuple(m0 + on_ * .114 + yn_ * .056 + A((0, 0, z))), .006, mat('dgm', '#c8823c', metal=1, puruz=.3), None, .001)
    for q, c in ((.082, '#d8482c'), (.094, '#d8a040'), (.106, '#3a6a9a')):
        silindir('klm', tuple(m0 + on_ * .088 + yn_ * q + A((0, 0, 1.03))), tuple(m0 + on_ * .088 + yn_ * q + A((0, 0, 1.12))), .0042, mat('k' + c, c, puruz=.4), None, .001)
    fotograf((.17, 2.0, 1.78), (.04, .05, 0), .27)
    isik((-.36, -.25, 1.42), (.3, .2, 1.5), 5, .22, '#9affd4')
    nokta((-.36, .04, 1.55), 4.2, '#a8ffd8', .05)
    nokta((-.36, .04, 1.225), 1.3, '#7affc8', .05)
    spot((.87, .1, 1.62), (.25, -.1, 1.1), 26, '#ffc88a', 1.9, .04)
    isik((1.5, -.7, 2.2), (.3, .2, 1.4), 26, .5, '#ffcf9c')
    isik((-1.35, 1.7, 1.9), (-.1, .2, 1.2), 34, .7, '#ff9a5a')
    isik((.9, 1.6, 2.25), (.3, .3, 1.5), 22, .4, '#7ac8ff')
    nokta((-1.0, -.08, 1.25), .8, '#6affd0', .1)
    ortam('#5a7a86', .4)
    a, b_, c = ekran((-.512, .04, 1.2)), ekran((-.208, .04, 1.2)), ekran((-.36, .04, 1.605))

    def cam(C):          # fanusun camı: iki kenarda ince parıltı, içeride hafif ışık
        x, y = izgara()
        u = (x - a[0]) / (b_[0] - a[0])
        ic = yumusak(0, .01, u) * yumusak(1, .99, u) * yumusak(c[1], c[1] + .01, y) * yumusak(a[1] + .012, a[1], y)
        p = np.exp(-((u - .1) / .022) ** 2) * .5 + np.exp(-((u - .17) / .008) ** 2) * .35 + np.exp(-((u - .93) / .015) ** 2) * .4 + np.exp(-((u - .5) / .35) ** 2) * .1
        return (1 - (1 - C) * (1 - (ic * p)[..., None] * R_('#c8fff0'))).astype(np.float32)
    bitir('kaeli_lab', np.zeros((YB, EN, 3), np.float32) + .05, .35, sonra=cam, parla=.75, firca=2.1, cizgi=.9, ton=('#2f5a70', '#b0905a', .24), derin=(1.15, 4.2), kenar=.5)


@sahne
def bos_lab():
    """Aynı oda, üç hafta sonra. Kapıda sen, duvarda yalnızca fotoğraf."""
    lab(False)
    fotograf((.17, 2.0, 1.78), (.04, .16, 0), .27)
    insan((1.1, 2.75, 0), .22, 1.02, dict(elL=(-.34, -.1, .95), dirsekL=(-.33, .06, 1.16), elR=(.36, .02, .86)), '#8a4a2a', '#34373c', '#3a2418', canta='#59603c', maske=True, atki='#b08a4a', vx=.0065, kat=.0025)
    spot((1.02, 1.98, 1.95), (-.15, -.05, .95), 95, '#ffb070', .95, .05)
    spot((1.2, 1.98, 1.9), (.5, -.2, .95), 40, '#ffb070', .9, .05)
    isik((1.13, 3.3, 1.5), (1., 0, 1.1), 22, .7, '#ffa868')
    isik((-1.36, 1.98, 1.75), (-.3, .1, 1.), 60, .75, '#7aa8f0')
    isik((.4, -1.4, 2.6), (-.2, 1.4, 1.3), 34, 1.4, '#6a90c8')
    spot((.5, .6, 2.2), (.12, 2.0, 1.76), 5, '#ffe0b8', .35, .05)
    ortam('#3a5276', 1.1)
    G = gecis([(0, '#c87a48'), (.5, '#ffc888'), (1, '#a85a34')])
    bitir('bos_lab', G, .5, parla=.7, huzme=(1.37, .3, .55, .7, '#ffc48a', .6), firca=2.1, cizgi=.9, ton=('#24406e', '#b8854a', .3), derin=(1.15, 4.2), kenar=.5)


# ---- Hurdalık ----
@sahne
def hurdalik():
    """Gece, hurdalıkta kendi gemini yaparken. Nezra uzaktan bakıyor."""
    sehir_mat()
    yuzey_mat('toprak', 1., kir=.6, olcek=.8)
    yuzey_mat('isikli', isik=7.)
    yuzey_mat('esya', .55, .3, kir=.5, pas=.3, olcek=3)
    kamera((-1.2, -7.6, 1.55), (.5, 4, 2.15), 27)
    D = Toplu()
    # dalgalı yer
    n = 90
    gx_, gy_ = np.meshgrid(np.linspace(-45, 45, n), np.linspace(-9, 60, n))
    gz = gur(gx_ * .02, gy_ * .02, 81) * .1 + np.clip(gy_ - 12, 0, 60) * .03
    ag('yer', np.stack([gx_, gy_, gz], -1).reshape(-1, 3), [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], MLZ['toprak'], np.tile(A(lin('#5a4232')[:3]), (n * n, 1)))
    # gemi, sehpaların üstünde
    g = model('hurda', (1.7, 3.4, 2.35), (.1, -.05, 3.72), 1.02, .5, .45)
    for x, y in ((-.6, 2.2), (.7, 1.4), (2.6, 5.2), (4.0, 4.3)):
        for s in (-1, 1):
            D.boru((x + s * .5, y, 0), (x + s * .12, y, 1.6), .06, '#8a5a34', 'esya', n=8)
        D.kutu((x, y, 1.62), (.9, .22, .14), '#9a6a40', 'esya', 0, .02)
    # hurda yığınları: oyundaki gerçek parçalar
    PR = ['p_levha', 'p_kiris', 'p_modul', 'p_nozul', 'p_tank', 'p_varil', 'p_gunes', 'p_levha', 'p_modul', 'p_sandik']
    for cx, cy, r, h, k in ((-10.5, 10, 6, 5.4, 95), (12.5, 12, 7, 6.4, 110), (0, 23, 12, 6.6, 120), (-20, 20, 8, 8, 70), (22, 24, 9, 9, 70), (9.5, 1.8, 2.4, 1.5, 22), (-7.6, .8, 2., 1.2, 16)):
        for i in range(k):
            a, q = rs.uniform(0, 6.28), rs.uniform(0, 1) ** .55
            model(sec(PR), (cx + math.cos(a) * q * r, cy + math.sin(a) * q * r * .7, h * (1 - q) ** .85 * rs.uniform(.8, 1.05) + .15), tuple(rs.uniform(-1.2, 1.2, 2)) + (rs.uniform(0, 6.28),), rs.uniform(.35, .9) * (.62 if r < 3 else 1.))
        for i in range(k):
            a, q = rs.uniform(0, 6.28), rs.uniform(0, 1.15) ** .6
            c = A((cx + math.cos(a) * q * r, cy + math.sin(a) * q * r * .7, max(.06, h * max(0, 1 - q) ** .85 * rs.uniform(.8, 1.1))))
            if rs.random() < .6:
                D.kutu(c, tuple(rs.uniform(.15, 1.1, 3) * A((1, .7, .25))), sec(['#7a4426', '#5a5a5c', '#8a6a48', '#9a4a24', '#4a5058', '#a8905a', '#5a7078']), 'esya', tuple(rs.uniform(-1, 1, 3)), .02)
            else:
                d = rs.normal(size=3)
                d *= rs.uniform(.4, 1.1) / np.linalg.norm(d)
                D.boru(c - d, c + d, rs.uniform(.03, .1), sec(['#7a4426', '#6a6a6c', '#8a5a34']), 'esya', n=8)
    # vinç
    K = A((-9., 15, 0))
    for s1 in (-1, 1):
        for s2 in (-1, 1):
            D.boru(K + A((s1 * .7, s2 * .7, 0)), K + A((s1 * .5, s2 * .5, 14)), .09, '#b8862c', 'esya', n=8)
    for i in range(11):
        z = i * 1.27
        for a, b in (((-.7, -.7), (.7, -.7)), ((.7, -.7), (-.7, -.7))):
            D.boru(K + A((*a, z)), K + A((*b, z + 1.27)), .045, '#b8862c', 'esya', n=6)
    D.kutu(K + A((.2, 0, 14.4)), (1.8, 1.7, 1.3), '#b8862c', 'esya', 0, .06)
    for q in (.0, 1.):
        D.boru(K + A((-4, 0, 14.6 + q)), K + A((15, 0, 14.6 + q * .5)), .08, '#b8862c', 'esya', n=8)
    for i in range(18):
        a = -4 + i * 1.05
        D.boru(K + A((a, 0, 14.6)), K + A((a + .52, 0, 15.5 - (a + 4) * .026)), .04, '#b8862c', 'esya', n=6)
        D.boru(K + A((a + .52, 0, 15.5 - (a + 4) * .026)), K + A((a + 1.05, 0, 14.6)), .04, '#b8862c', 'esya', n=6)
    H = K + A((11.5, 0, 14.5))
    D.boru(H, H - A((0, 0, 5.8)), .03, '#1a1614', 'esya', n=6)
    D.boru(H - A((0, 0, 5.8)), H - A((0, 0, 6.3)), 1., '#4a4a4c', 'esya', n=24)
    model('p_nozul', tuple(H - A((0, 0, 7.2))), (.3, 1.4, .4), .9)
    # Nezra'nın barakası
    bx, by = 8.6, 7.4
    D.kutu((bx, by, 1.45), (4.6, 3.4, 2.9), '#5c6a62', 'oluklu', -.28, .04)
    D.kutu((bx, by - .1, 3.0), (5.3, 4.2, .12), '#7a4a34', 'oluklu', (.08, 0, -.28), .02)
    ca, sa = math.cos(-.28), math.sin(-.28)
    b_ = lambda u, z, ic=0.: (bx + u * ca + (1.7 + ic) * sa, by + u * sa - (1.7 + ic) * ca, z)
    D.kutu(b_(-1.3, 1.7), (1.2, .06, .85), '#ffb050', 'pencere', -.28, .01)
    for u in (-1.9, -1.3, -.7):
        D.kutu(b_(u, 1.7, .04), (.07, .06, .95), '#3a2c22', 'siva', -.28, .01)
    for z in (1.25, 1.7, 2.15):
        D.kutu(b_(-1.3, z, .04), (1.3, .06, .07), '#3a2c22', 'siva', -.28, .01)
    D.kutu(b_(.55, 1.05, .01), (.95, .06, 2.05), '#ffc070', 'pencere', -.28, .01)
    D.kutu(b_(1.35, 1.05, .35), (.08, .9, 2.05), '#6a4a34', 'siva', -.28, .02)
    D.kutu(b_(-.3, 2.65, .1), (2.3, .06, .42), '#c8a04a', 'siva', -.28, .02)
    # asılı ampuller
    AS = []
    for a, b in (((-9.4, 9, 6.2), (-1.4, 9.4, 6.6)), ((-1.4, 9.4, 6.6), (6.4, 6.3, 4.5)), ((-9.4, 9, 6.2), (-7.8, 1.6, 4.2))):
        P = sark(a, b, .9, 17)
        D.tel(P, .015, '#14100e', 'esya', 5)
        for q in P[1:-1:2]:
            D.top(q - A((0, 0, .13)), .075, '#ffbe6a', 'isikli', n=14)
            AS.append(q)
    D.boru((-1.4, 9.4, 0), (-1.4, 9.4, 6.7), .08, '#3a2a20', 'esya', n=8)
    D.boru((-7.8, 1.6, 0), (-7.8, 1.6, 4.3), .07, '#3a2a20', 'esya', n=8)
    # alet sandığı ve üstündeki fotoğraf
    D.kutu((-2.62, -2.9, .42), (.95, .5, .8), '#a83a28', 'esya', .22, .03)
    for z in (.22, .46, .68):
        D.kutu((-2.57, -3.165, z), (.84, .02, .19), '#8a2e20', 'esya', .22, .01)
        D.kutu((-2.57, -3.18, z + .04), (.3, .03, .025), '#c8c0b0', 'metal', .22, .005)
    D.kutu((-2.82, -2.75, 1.05), (.6, .04, .46), '#a83a28', 'esya', (-.2, 0, .22), .02)
    fotograf((-2.76, -2.8, 1.05), (-.22, 0, .22), .36)
    for i in range(6):
        D.boru((-2.92 + i * .13, -2.98 + i * .02, .8), (-2.94 + i * .14, -2.9 + i * .02, (.88 + .025 * (i % 3))), .018, sec(['#c8c8c4', '#d8a040', '#7a7e82']), 'metal', n=8)
    D.boru((-3.62, -2.1, 0), (-3.62, -2.1, 1.35), .2, '#4a7a6a', 'esya', n=20)
    D.boru((-3.62, -2.1, 1.35), (-3.62, -2.1, 1.55), .08, '#c8a04a', 'metal', n=14)
    D.boru((-4.1, -1.9, 0), (-4.1, -1.9, 1.35), .2, '#a84a30', 'esya', n=20)
    D.boru((-4.1, -1.9, 1.35), (-4.1, -1.9, 1.55), .08, '#c8a04a', 'metal', n=14)
    KY_ = A((-1.02, .66, 1.72))                # kaynak noktası
    boru([(-3.62, -2.1, 1.5), (-3.3, -1.2, .1), (-2.8, -1.3, .03), (-2.2, -.6, .04), (-1.75, -.25, .9)], .025, mat('hr', '#1c1c1e', puruz=.6))
    D.bitir()
    insan((-1.75, -.35, 0), math.pi - .75, 1.06, dict(kalca=(0, .1, .84), gogus=(0, -.02, 1.27), bas=(0, -.12, 1.53), dirsekR=(.28, -.3, 1.2), elR=(.14, -.56, 1.34), dirsekL=(-.3, -.22, 1.12), elL=(-.1, -.5, 1.24), dizL=(-.16, -.2, .46), ayakL=(-.16, -.02, .06), dizR=(.15, .02, .44), ayakR=(.17, .28, .06)), '#8a4a2a', '#34373c', '#4a5258', bas='kask', eldiven='#6a4a2c', kemer='#1c1612', canta=None, vx=.0095)
    insan((6.0, 3.0, .02), -.5, 1., dict(dirsekL=(-.3, .02, 1.14), elL=(.08, -.2, 1.17), dirsekR=(.3, .02, 1.14), elR=(-.08, -.22, 1.12)), '#a8481c', '#8a3c1a', '#aaa59b', '#b98060', bas='topuz', gozluk='#b08040', kemer='#2a1d14', bot='#2a1d14', atki='#5a5a54', vx=.0095)
    nokta(tuple(KY_ + A((-.12, -.22, .06))), 520, '#bfe0ff', .04)
    nokta(tuple(KY_ + A((-.2, -.3, -.3))), 130, '#ffb060', .1)
    for q in AS[::2]:
        nokta(tuple(q - A((0, -.1, .3))), 75, '#ffa850', .08)
    isik((-4.6, 1.2, 3.2), (-1.7, -.3, 1.1), 260, 1., '#ff9a4a')
    nokta(b_(.4, 1.5, .8), 150, '#ffb060', .3)
    spot((-6.2, -5.6, 4.4), (-2.6, -2.7, .7), 520, '#ffc890', .75, .2)
    isik((6.5, -6, 6), (2, 3.5, 2), 520, 3, '#ff9a58')
    isik((-6, 9, 9), (1.5, 3.5, 2.5), 1300, 4, '#5a88e0')
    gunes((.4, -.7, -.55), .55, '#7a9ae8', .2)
    ortam('#2c4468', .5)
    G = gecis([(0, '#0b1428'), (.25, '#182e4c'), (.44, '#3e5468'), (.56, '#a8704c'), (.64, '#d08a50'), (1, '#6a4838')])
    G = yildizlar(G, 240, 8, .3)
    G = hale(G, 1.36, .2, [(.35, '#8ab0d8', .4)])
    G = kursun(G, 1.36, .2, .062, '#dfe6e0', .004)
    x, y = izgara()
    q = gur(x * .8, y * .8, 82)
    m = (1 - yumusak(.057, .062, np.hypot(x - 1.36, y - .2)))[..., None] * yumusak(-.2, .9, q)[..., None] * .35
    G = G * (1 - m) + R_('#8a9aa4') * m
    G = bulut_tavan(G, .66, .8, .62, '#141c30', '#33425c', '#8a5a44', -.3, .11, 47)
    for i, h in enumerate(gur(np.arange(60) * .137, np.arange(60) * .31, 83)):      # uzaktaki şehir
        a, w, u = i * .031 - .02, .012 + .006 * (h > 0), .6 - .05 - .035 * abs(h) - .06 * (i % 11 == 4)
        m = ((np.abs(x - a) < w) & (y > u))[..., None]
        G = np.where(m, R_('#5a4a50') * .8 + G * .2, G)
        k = m[..., 0] & (gur(x * 9 + i, y * 9, 84) > 1.9)
        G = np.where(k[..., None], R_('#ffc070'), G)
    L = []
    for i in range(130):
        v = rs.normal(size=3) * A((1.1, .7, .8)) + A((-.7, -.6, .9))
        t = rs.uniform(.05, 1.) ** 1.2
        q = KY_ + v * t * .85 - A((0, 0, 1.6 * t * t))
        if q[2] < .02:
            q[2] = .02
        d = (v - A((0, 0, 3. * t))) * rs.uniform(.02, .05)
        L.append((q, q + d, sec(['#ffb040', '#ffd890', '#ff8a30'])))
    kv, kn = isinlar(L, .5, .8), ekran(KY_ + A((-.03, -.06, .02)))

    def sonra(C):
        C = hale(kv(C), kn[0], kn[1], [(.3, '#6a9ae0', .32), (.09, '#a8d0ff', .75), (.024, '#ffffff', 1.)])
        for a in (0, math.pi / 2, .6, -.7):       # kaynak ışığının kolları
            u, v = (x - kn[0]) * math.cos(a) + (y - kn[1]) * math.sin(a), -(x - kn[0]) * math.sin(a) + (y - kn[1]) * math.cos(a)
            C = 1 - (1 - C) * (1 - (np.exp(-np.abs(v) / .0022) * np.exp(-np.abs(u) / (.07 if abs(a) in (0, math.pi / 2) else .035)) * .8)[..., None] * R_('#d8ecff'))
        return C.astype(np.float32)
    bitir('hurdalik', G, .3, ('#4a5468', 9, 46, .72), ('#7a5a50', 1.2, 2.6, 26, .3), None, .7, sonra=sonra, ton=('#1f3a70', '#c08a4a', .26), derin=(4.6, 40), kenar=.5)


# ---- Kalkış ----
@sahne
def kalkis():
    """Paslı Teneke bulutları delip çıkıyor"""
    kamera((-3.4, -11.6, -1.5), (.9, 0, .35), 29, .05)
    g = model('hurda', (.4, 0, .9), (0, 0, 0), 1.08, .45, .5)
    g.rotation_euler = (.95, -.72, .42)
    bpy.context.view_layer.update()
    W = lambda p: tuple(g.matrix_world @ Vector(p))
    uc = [(W((-2.75, .55, 0)), W((-8.6, .55, 0)), .72), (W((-2.6, -.75, -.1)), W((-6.4, -.75, -.1)), .46)]
    nokta(W((-3.6, 0, -.6)), 420, '#ff9a4a', .5)
    nokta(W((-3.2, .3, .9)), 160, '#ffb060', .4)
    for i in range(9):                    # kopup düşen parçalar
        p = A(W((-3, 0, 0))) + rs.normal(size=3) * A((1.7, 1.2, 1.7)) + A((-.9, 0, -1.6))
        model(sec(['p_levha', 'p_levha', 'p_kiris']), tuple(p), tuple(rs.uniform(0, 6.28, 3)), rs.uniform(.035, .09))
    gunes((-.75, .42, -.18), 5., '#ffd8a0', .02)
    gunes((.6, -.2, .75), 1.5, '#ff8a4a', .5)
    gunes((.5, .8, -.8), .8, '#6a9af0', .5)
    ortam('#3a4c80', .75)
    gx, gy = 1.52, .615
    G = gecis([(0, '#04081a'), (.3, '#0c2352'), (.5, '#2a5f9c'), (.585, '#8ab8cc'), (.625, '#f6d8a0'), (.66, '#f0a860'), (1, '#7a4a3a')])
    G = yildizlar(G, 900, 6, .46)
    G = hale(G, gx, gy, [(.7, '#ff9a50', .5), (.22, '#ffcf80', .8)])
    G = kursun(G, gx, gy, .036, '#fffbe8', .005)
    G = bulut_tavan(G, .64, gx, gy, '#5c3c40', '#c4845c', '#ffc070', .75, .12, 63, -1)
    KM = [(gx - 1.62 + i * .23 + .05 * math.sin(i * 2), .735 + .016 * math.sin(i * 1.7), .035 + .02 * (i % 3), .02) for i in range(9)]
    G = kumulus(G, KM, (.75, -.35), '#5a3c48', '#b87a5c', '#ffdca4', 12, yumus=1.)
    G = kumulus(G, [(.12, .93, .13, .05), (1.62, .95, .15, .05), (.95, 1.03, .13, .05)], (.75, -.4), '#46303e', '#94604e', '#ffcf96', 14, yumus=1.)
    # arkada bırakılan duman sütunu
    a0, a1 = ekran(uc[0][1]), A((.34, 1.03))
    a0 = ekran(W((-7.4, .2, 0)))
    x, y = izgara()
    DS = []
    for i in range(20):
        t = i / 19
        p = a0 + (a1 - a0) * t + A((.045 * math.sin(t * 3.1), 0))
        DS.append((p[0], p[1] + .03, .024 + .062 * t ** .8, .03))
    al = alevler(uc, 1.)

    def sonra(C):
        C = al(C)
        return C
    G = kumulus(G, DS[::-1], (.7, -.55), '#5c4450', '#c08a70', '#ffe4bc', 16, 1.2, .94, 1.)
    G = hale(G, a0[0], a0[1], [(.2, '#ff8a3a', .5)])
    bitir('kalkis', G, .25, None, None, (gx, gy, .35, .5, '#ffcf90', .82), .6, sonra=sonra, ton=('#24408a', '#c89a5a', .22), derin=(8.5, 26), kenar=.42)


@sahne
def kokpit():
    """Kokpitten bakış. Fotoğraf panelde, önünde uzay."""
    yuzey_mat('govde', .5, .6, kir=.6, pas=.5, olcek=4)
    yuzey_mat('siyah', .55, .2, kir=.5, olcek=6)
    yuzey_mat('esya', .5, .2, kir=.4, olcek=6)
    yuzey_mat('isikli', isik=3.2)
    yuzey_mat('ekran', isik=1.5)
    yuzey_mat('bakir', .3, 1., kir=.3, olcek=8)
    kamera((.02, -1.72, 1.5), (.02, 1, 1.36), 27)
    D = Toplu()
    # ön cam çerçevesi, yan duvarlar ve tavan
    cr = [(-1.42, .95, 1.02), (-1.12, .78, 1.92), (-.42, .74, 2.12), (.42, .74, 2.12), (1.12, .78, 1.92), (1.42, .95, 1.02)]
    al = [(-1.42, .95, 1.02), (-.5, 1.12, .98), (.5, 1.12, .98), (1.42, .95, 1.02)]
    for a, b in list(zip(cr[:-1], cr[1:])) + list(zip(al[:-1], al[1:])) + [(cr[2], al[1]), (cr[3], al[2])]:
        a, b = A(a), A(b)
        D.boru(a, b, .038, '#8a4a2a', 'govde', n=10)
        L = np.linalg.norm(b - a)
        for q in np.arange(.08, L, .13):
            D.top(a + (b - a) * q / L + A((0, -.036, 0)), .009, '#b8a890', 'esya', n=8)
    for s in (-1, 1):
        P = [A((s * 1.42, .95, 1.02)), A((s * 1.12, .78, 1.92)), A((s * 1.3, -1.6, 2.0)), A((s * 1.62, -1.6, 1.0))]
        f = [0, 1, 2, 3] if s > 0 else [3, 2, 1, 0]
        D._koy('govde', np.stack([p + A((s * .04, 0, 0)) for p in P]), [f], '#5a4a40', [False])
        D._koy('govde', A([(s * 1.42, .95, 1.02), (s * 1.62, -1.6, 1.0), (s * 1.62, -1.6, 0), (s * 1.42, .95, 0)]), [f], '#4c4640', [False])
        for i in range(6):                  # yan borular ve kablolar
            z = 1.08 + i * .12
            D.tel(A([(s * (1.4 - i * .045), .8 - .2 * k, z + .02 * math.sin(k * 1.3 + i)) for k in range(12)]), .012 + .008 * (i % 2), sec(['#a8482c', '#3a3c3c', '#c8963a', '#4a7a70', '#8a8478']), 'esya', 8)
        for i in range(5):
            D.kutu((s * 1.28, .35 - i * .26, 1.5 + .03 * (i % 2)), (.08, .17, .15), sec(['#5a6a62', '#8a5a34', '#4c5054']), 'esya', 0, .012)
            D.top((s * 1.235, .35 - i * .26, 1.53), .012, sec(['#ff5a3a', '#5affa0', '#ffc850']), 'isikli', n=10)
    D._koy('govde', A([(-1.12, .78, 1.95), (-.42, .74, 2.15), (-.5, -1.7, 2.35), (-1.3, -1.6, 2.02)]), [[0, 1, 2, 3]], '#5a4a40', [False])
    D._koy('govde', A([(1.12, .78, 1.95), (.42, .74, 2.15), (.5, -1.7, 2.35), (1.3, -1.6, 2.02)]), [[3, 2, 1, 0]], '#5a4a40', [False])
    D._koy('govde', A([(-.42, .74, 2.15), (.42, .74, 2.15), (.5, -1.7, 2.35), (-.5, -1.7, 2.35)]), [[0, 1, 2, 3]], '#54463c', [False])
    # tepe paneli
    D.kutu((0, .42, 2.07), (.62, .36, .08), '#4c5054', 'esya', (-.25, 0, 0), .015)
    for i in range(6):
        for j in range(2):
            D.boru((-.24 + i * .096, .33 + j * .13, 2.02), (-.24 + i * .096, .31 + j * .13, 1.985), .008, '#d8d0bc', 'esya', n=8)
            D.top((-.2 + i * .096, .33 + j * .13, 2.018), .0075, sec(['#ff5a3a', '#5affa0', '#ffc850']), 'isikli', n=8)
    # gösterge paneli, eğik
    eg = .62
    D.kutu((0, .72, .84), (2.7, .62, .06), '#4a4e50', 'govde', (eg, 0, 0), .02)
    D.kutu((0, .98, 1.02), (2.7, .2, .05), '#7a4428', 'govde', (.1, 0, 0), .02)
    D.kutu((0, .5, .45), (2.6, .1, .8), '#3c3e40', 'govde', 0, .02)
    ce, se = math.cos(eg), math.sin(eg)
    p_ = lambda u, v, h=0.: (u, .72 + v * ce - (h + .03) * se, .84 + v * se + (h + .03) * ce)
    R3 = (eg, 0, 0)
    for u, v, w, h, c in ((-.62, .02, .44, .34, '#0c3a34'), (.72, .06, .36, .26, '#3a2410')):
        D.kutu(p_(u, v, .01), (w + .05, h + .05, .05), '#2a2c2e', 'siyah', R3, .012)
        D.kutu(p_(u, v, .036), (w, h, .004), c, 'ekran', R3, .001)
    # radar
    for r in (.05, .1, .15):
        t = np.linspace(0, 6.2832, 40)
        D.tel(A([p_(-.62 + math.cos(a) * r, .02 + math.sin(a) * r, .041) for a in t]), .0016, '#4affc8', 'isikli', 5)
    for a in (0, math.pi / 2):
        D.tel(A([p_(-.62 - math.cos(a) * .16, .02 - math.sin(a) * .16, .041), p_(-.62 + math.cos(a) * .16, .02 + math.sin(a) * .16, .041)]), .0012, '#2a9a80', 'isikli', 4)
    D.tel(A([p_(-.62, .02, .042), p_(-.52, .13, .042)]), .003, '#aaffe8', 'isikli', 5)
    for u, v, c in ((-.55, .09, '#ffd060'), (-.7, -.05, '#4affc8'), (-.66, .1, '#4affc8')):
        D.top(p_(u, v, .042), .008, c, 'isikli', n=10)
    for i in range(9):
        D.kutu(p_(.58 + i * .035, -.03 + .02 * i % .07, .041), (.02, .03 + .09 * abs(math.sin(i * 1.4)), .003), '#ffa040', 'isikli', R3, .0005)
    # ibreli göstergeler
    ib = mat('kadran', '#e8dfc8', puruz=.5, isik=.18)
    for i, (u, v, r) in enumerate(((-.27, .14, .075), (-.27, -.05, .06), (.42, .15, .07), (.4, -.03, .055), (1.03, .1, .08), (-1.02, .12, .08), (-1.0, -.07, .055), (1.0, -.09, .055))):
        c, d = Vector(p_(u, v, .0)), Vector(p_(u, v, 1.)) - Vector(p_(u, v, 0.))
        silindir('kd', c, c + d * .03, r, mat('cr', '#b8823c', metal=1, puruz=.3, kir=.4), None, .006)
        silindir('kd2', c + d * .028, c + d * .032, r * .85, ib, None, .001)
        for k in range(9):
            a = -2.2 + k * .55
            D.boru(p_(u + math.sin(a) * r * .66, v + math.cos(a) * r * .66, .034), p_(u + math.sin(a) * r * .79, v + math.cos(a) * r * .79, .034), .0018, '#2a2420', 'siyah', n=5)
        a = -1.3 + (i * 1.7) % 2.8
        D.boru(p_(u, v, .036), p_(u + math.sin(a) * r * .7, v + math.cos(a) * r * .7, .036), .003, '#d8321c', 'esya', n=6)
    a_ = lambda u, v, h=0.: (u, .447 - h, .74 - v)
    for i in range(66):                     # alt panoda düğmeler, anahtarlar
        u, v = -.42 + (i % 22) * .078, (i // 22) * .085
        if i % 3:
            D.boru(a_(u, v), a_(u, v, .01), .017, '#2a2c2e', 'siyah', n=12)
            D.boru(a_(u, v, .008), a_(u, v + rs.choice([-.014, .014]), .036), .006, '#d8d0bc', 'esya', n=8)
        else:
            D.boru(a_(u, v), a_(u, v, .014), .018, sec(['#ff5a30', '#ffc040', '#5affa0', '#ff5a30']), 'isikli' if rs.random() < .6 else 'esya', n=14)
        if i % 5 == 0:
            D.kutu(a_(u + .02, v + .04), (.06, .004, .014), '#e4d8bc', 'esya', 0, .0005)
    for i in range(7):                      # altından geçen kablolar
        D.tel(A([(-.5 + k * .19, .43 - .012 * i, .5 - i * .018 + .03 * math.sin(k * .8 + i)) for k in range(12)]), .009, sec(['#a8482c', '#3a3c3c', '#c8963a', '#4a7a70']), 'esya', 8)
    # bantla tutturulmuş panel ve yazılı etiketler
    for u, v, w, a in ((.13, -.09, .2, .05), (-.98, .02, .14, -.08), (.72, -.12, .2, .03)):
        D.kutu(p_(u, v, .003), (w, .035, .003), '#e4d8bc', 'esya', (eg, 0, a), .0005)
    # fotoğraf, ortada
    f = fotograf((.05, .93, 1.215), (-.16, .03, -.04), .36)
    for s in (-1, 1):
        D.kutu((.05 + s * .165, .905, 1.335 - s * .007), (.09, .003, .034), '#d8c890', 'esya', (-.16, s * .6, -.04), .0005)
    # tavandan sarkan somun
    D.boru((.52, .7, 2.1), (.535, .69, 1.72), .0025, '#c8b890', 'esya', n=5)
    D.torna((.535, .69, 1.67), [(.018, 0), (.036, 0), (.036, .022), (.018, .022), (.018, 0)], '#d0a050', 'bakir', 6)
    # kumanda kolu
    D.tel(A([(.42, .28, .75), (.42, .16, .86), (.42, .08, 1.0)]), .02, '#2a2c2e', 'siyah', 12)
    D.boru((.42, .085, .98), (.42, .06, 1.13), .03, '#1c1c1e', 'siyah', .026, 16)
    D.top((.42, .045, 1.135), .012, '#ff4a2a', 'isikli', n=10)
    D.bitir()
    # koltuk ve pilot
    ko = mat('koltuk', '#5a3422', puruz=.6, kir=.5, cizik=30)
    sekil('koltuk', lambda P: np.linalg.norm(np.maximum(np.abs(P - A((-.52, -.62, .98))) - A((.19, .03, .3)), 0), axis=-1) - .055 + .006 * np.sin(P[..., 0] * 60) * (np.abs(P[..., 0] + .52) < .17), ko, lo=(-.85, -.8, .5), hi=(-.2, -.45, 1.4), vx=.008)
    insan((-.52, -.34, .5), math.pi, 1., dict(kalca=(0, 0, .16), gogus=(0, .02, .62), bas=(-.0, -.02, .93), dirsekL=(-.33, -.2, .42), elL=(-.36, -.5, .47), dirsekR=(.36, -.22, .4), elR=(.62, -.38, .53), dizL=(-.14, -.45, .2), ayakL=(-.14, -.5, -.2), dizR=(.14, -.45, .2), ayakR=(.14, -.5, -.2)), '#8a4a2a', '#34373c', '#d2cab4', bas='kask', eldiven='#5a4028', atki='#b08a4a', vx=.0065)
    gun = (-.55, -.62, -.28)
    gunes(gun, 4.6, '#ffdcae', .01)
    isik((-.62, .5, 1.2), (-.55, -.3, 1.4), 5, .4, '#5affd0')
    isik((.7, .5, 1.2), (.3, -.3, 1.2), 4, .35, '#ffa050')
    isik((.6, -1.4, 2.2), (0, .8, 1.1), 40, .5, '#ffb080')
    spot((.05, .1, 1.95), (.05, .93, 1.2), 16, '#fff0d8', .5, .04)
    isik((-1.1, .3, 1.95), (.3, .6, .9), 16, .5, '#7aa8ff')
    isik((0, .2, 2.1), (0, .72, .8), 14, .7, '#ffd0a0')
    ortam('#3a4c7a', 1.3)
    G = gecis([(0, '#03050d'), (1, '#070b18')])
    G = bulutsu(G, [(.4, .15, .8, '#2c3a88', .7), (1.4, .3, .7, '#6a2f58', .5), (1., .0, .5, '#1f5a90', .45)], 65)
    G = yildizlar(G, 1300, 12)
    G = dunya(G, (-20, 330, -226), 250, (-.8, -.3, -.46), (30, 38), .78, bulut=.8, isiklar=2.2)
    x, y = izgara()
    G = hale(G, 1.24, .335, [(.42, '#ffb060', .35), (.11, '#ffe0a8', .8)])
    G = kursun(G, 1.24, .335, .017, '#ffffff', .006)
    bitir('kokpit', G, .35, None, None, (1.24, .335, .4, .5, '#ffd8a0', .8), .65, ton=('#22407e', '#c0905a', .24), derin=(1.0, 6), firca=2.2, cizgi=.9, kenar=.5)


# ---- Çalıştır ----
if __name__ == '__main__':
    for ad in sys.argv[5:] or list(SAHNE):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        MLZ.clear()
        rs = np.random.default_rng(11)
        SAHNE[ad]()
        print(ad, flush=True)
