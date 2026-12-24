# Açılış çizimlerinin ortak araçları: toplu geometri, insanlar, boyanan gökyüzü ve kareyi resme çeviren son işlem.
# giris.py bunu portre2.py'den sonra aynı ad alanında çalıştırır.
import json
from mathutils import Matrix, Euler
from scipy.ndimage import zoom, map_coordinates as mc, maximum_filter, minimum_filter
from bpy_extras.object_utils import world_to_camera_view

MDL = pathlib.Path(sys.argv[4])
EN, YB = BOY, BOY * 9 // 16
gf, yumusak = cizim.gf, cizim.yumusak
rs = np.random.default_rng(11)
R_ = lambda h: A([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
sec = lambda L: L[int(rs.integers(len(L)))]


# ---- Malzemeler ----
MLZ = {}


def yuzey_mat(ad, puruz=.8, metal=0., kir=.5, pas=0., oluk=0., tugla=0., isik=0., olcek=1.):
    """Rengi 'renk' özniteliğinden alan, kirli ve akıntılı yüzey. isik verilirse kendi ışır."""
    if ad in MLZ:
        return MLZ[ad]
    m = MLZ[ad] = bpy.data.materials.new(ad)
    m.use_nodes = True
    t, L = m.node_tree, m.node_tree.links
    b = t.nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = puruz
    a = t.nodes.new('ShaderNodeAttribute')
    a.attribute_name = 'renk'
    if isik:
        L.new(a.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = isik
        b.inputs['Base Color'].default_value = (.02, .02, .02, 1)
        return m
    g = t.nodes.new('ShaderNodeNewGeometry')

    def gurultu(s, detay, esik, uc):
        e = t.nodes.new('ShaderNodeVectorMath')
        e.operation = 'MULTIPLY'
        e.inputs[1].default_value = [v * olcek for v in s]
        L.new(g.outputs['Position'], e.inputs[0])
        n = t.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = 1
        n.inputs['Detail'].default_value = detay
        n.inputs['Roughness'].default_value = .65
        L.new(e.outputs[0], n.inputs['Vector'])
        r = t.nodes.new('ShaderNodeMapRange')
        r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = esik
        r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = uc
        L.new(n.outputs['Fac'], r.inputs['Value'])
        return r.outputs['Result']

    def karis(tip, k, x, y):
        q = t.nodes.new('ShaderNodeMix')
        q.data_type, q.blend_type = 'RGBA', tip
        for ad_, v in ((0, k), (6, x), (7, y)):
            if isinstance(v, bpy.types.NodeSocket):
                L.new(v, q.inputs[ad_])
            else:
                q.inputs[ad_].default_value = v
        return q.outputs[2]
    c = a.outputs['Color']
    leke = gurultu((.7, .7, .7), 8, (.35, .65), (1 - kir * .75, 1 + kir * .2))
    akinti = gurultu((3.2, 3.2, .22), 5, (.38, .62), (1 - kir * .6, 1.05))
    c = karis('MULTIPLY', 1, karis('MULTIPLY', 1, c, leke), akinti)
    if pas:
        c = karis('MIX', gurultu((1.3, 1.3, .8), 9, (.62 - pas * .25, .7 - pas * .2), (0, .9)), c, lin('#7a3c1c'))
    yuk = None
    if tugla:
        u = t.nodes.new('ShaderNodeTexBrick')
        u.inputs['Scale'].default_value = tugla
        u.inputs['Mortar Size'].default_value = .03
        x = t.nodes.new('ShaderNodeSeparateXYZ')
        L.new(g.outputs['Position'], x.inputs[0])
        s = t.nodes.new('ShaderNodeMath')
        L.new(x.outputs[0], s.inputs[0])
        L.new(x.outputs[1], s.inputs[1])
        w = t.nodes.new('ShaderNodeCombineXYZ')
        L.new(s.outputs[0], w.inputs[0])
        L.new(x.outputs[2], w.inputs[1])
        L.new(w.outputs[0], u.inputs['Vector'])
        u.inputs['Color1'].default_value = (1, 1, 1, 1)
        u.inputs['Color2'].default_value = (.6, .6, .6, 1)
        u.inputs['Mortar'].default_value = (.35, .35, .35, 1)
        c = karis('MULTIPLY', .8, c, u.outputs['Color'])
    if oluk:
        w = t.nodes.new('ShaderNodeTexWave')
        w.bands_direction = 'DIAGONAL'
        w.inputs['Scale'].default_value = oluk
        e = t.nodes.new('ShaderNodeVectorMath')
        e.operation = 'MULTIPLY'
        e.inputs[1].default_value = (1, 1, 0)
        L.new(g.outputs['Position'], e.inputs[0])
        L.new(e.outputs[0], w.inputs['Vector'])
        yuk = w.outputs['Fac']
        c = karis('MULTIPLY', .45, c, w.outputs['Color'])
    L.new(c, b.inputs['Base Color'])
    if yuk is None:
        n = t.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = 9 * olcek
        n.inputs['Detail'].default_value = 6
        L.new(g.outputs['Position'], n.inputs['Vector'])
        yuk = n.outputs['Fac']
    u = t.nodes.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = .5 if oluk else .25
    u.inputs['Distance'].default_value = .08 / olcek if oluk else .03 / olcek
    L.new(yuk, u.inputs['Height'])
    L.new(u.outputs['Normal'], b.inputs['Normal'])
    return m


def cam_mat(renk='#cfe8e4', alfa=.12, puruz=.03):
    m = mat('cam', renk, puruz=puruz)
    m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = alfa
    return m


# ---- Toplu geometri: binlerce parça tek ağda birleşir ----
_K = A([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float)


def _kutu_yuz():
    """Kenarı pahlı kutu: her köşede eksen başına bir nokta."""
    i = lambda s, a: int(np.where((_K == s).all(1))[0][0]) * 3 + a
    F = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3
        for s in (-1, 1):
            q = []
            for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                k = [0, 0, 0]
                k[a], k[b], k[c] = s, u, v
                q.append(i(k, a))
            F.append(q if s > 0 else q[::-1])
        for u in (-1, 1):
            for v in (-1, 1):
                k, l = [0, 0, 0], [0, 0, 0]
                k[b] = l[b] = u
                k[c] = l[c] = v
                k[a], l[a] = -1, 1
                q = [i(k, b), i(l, b), i(l, c), i(k, c)]
                F.append(q if u * v > 0 else q[::-1])
    for k in _K:
        q = [i(k, 0), i(k, 1), i(k, 2)]
        F.append(q if k.prod() > 0 else q[::-1])
    return F


KY = _kutu_yuz()


class Toplu:
    def __init__(s):
        s.d = {}

    def _koy(s, m, v, f, renk, duz):
        q = s.d.setdefault(m, [[], [], [], [], 0])
        q[0].append(v)
        q[1].extend([[i + q[4] for i in y] for y in f])
        q[2].append(np.tile(A(lin(renk)[:3]), (len(v), 1)) if isinstance(renk, str) else A(renk))
        q[3].extend(duz)
        q[4] += len(v)

    def kutu(s, c, b, renk, m='siva', rot=0., pah=.03):
        """c orta nokta, b üç boyut. rot tek sayıysa z ekseninde döner."""
        h = A(b, float) / 2
        p = min(pah, h.min() * .6)
        v = (_K * h)[:, None].repeat(3, 1) - _K[:, None] * p * (1 - np.eye(3))[None]
        v = v.reshape(-1, 3) @ A(Euler(rot if hasattr(rot, '__len__') else (0, 0, rot)).to_matrix()).T + A(c, float)
        s._koy(m, v, KY, renk, [False] * len(KY))

    def boru(s, a, b, r, renk, m='siva', r2=None, n=12):
        a, b = A(a, float), A(b, float)
        d = b - a
        l = np.linalg.norm(d) + 1e-9
        d /= l
        u = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0))
        u /= np.linalg.norm(u)
        w = np.cross(d, u)
        t = np.arange(n) * 2 * math.pi / n
        h = np.cos(t)[:, None] * u + np.sin(t)[:, None] * w
        r2 = r if r2 is None else r2
        f = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        s._koy(m, np.r_[a + h * r, b + h * r2, a + h * r, b + h * r2], f + [list(range(3 * n - 1, 2 * n - 1, -1)), list(range(3 * n, 4 * n))], renk, [True] * n + [False] * 2)

    def tel(s, P, r, renk, m='siva', n=6):
        for a, b in zip(P[:-1], P[1:]):
            s.boru(a, b, r, renk, m, n=n)

    def torna(s, c, prof, renk, m='siva', n=36, yiv=0., yivn=12):
        """Profili kendi ekseninde döndürür. prof: (yarıçap, yükseklik). yiv: gövdedeki dikey dilimler."""
        p = A(prof, float)
        t = np.arange(n) * 2 * math.pi / n
        k = 1 + yiv * np.abs(np.cos(t * yivn / 2)) - yiv
        v = np.stack([p[:, None, 0] * np.cos(t) * k, p[:, None, 0] * np.sin(t) * k, np.repeat(p[:, None, 1], n, 1)], -1).reshape(-1, 3) + A(c)
        f = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(len(p) - 1) for j in range(n)]
        s._koy(m, v, f, renk, [True] * len(f))

    def top(s, c, r, renk, m='siva', olc=(1, 1, 1), n=20, alt=-1.):
        t = np.linspace(math.asin(max(-1, alt)), math.pi / 2, n // 2)
        s.torna((0, 0, 0), [(max(1e-4, math.cos(a)), math.sin(a)) for a in t], renk, m, n)
        q = s.d[m][0]
        q[-1] = q[-1] * A(olc) * r + A(c)

    def yaprak(s, c, r, n, renk, boy, m='yaprak'):
        """Küre yüzeyine dağılmış küçük yapraklar"""
        d = rs.normal(size=(n, 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        p = A(c, float) + d * r * rs.uniform(.55, 1.08, (n, 1))
        k = d + rs.normal(size=(n, 3)) * .5
        k /= np.linalg.norm(k, axis=1, keepdims=True)
        u = np.cross(k, rs.normal(size=(n, 3)))
        u /= np.linalg.norm(u, axis=1, keepdims=True)
        w = np.cross(k, u)
        b = boy * rs.uniform(.6, 1.3, (n, 1))
        v = np.stack([p - u * b, p - w * b * .55, p + u * b, p + w * b * .55], 1).reshape(-1, 3)
        C = A([lin(q)[:3] for q in renk])[rs.integers(len(renk), size=n)] * rs.uniform(.75, 1.2, (n, 1))
        s._koy(m, v, [[4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3] for i in range(n)], np.clip(C, 0, 1).repeat(4, 0), [False] * n)

    def bitir(s):
        for m, (V, F, C, D, _) in s.d.items():
            o = ag(m, np.concatenate(V), F, MLZ[m] if m in MLZ else yuzey_mat(m), np.concatenate(C))
            o.data.polygons.foreach_set('use_smooth', D)
        s.d = {}


def sark(a, b, sarkma, n=14):
    """İki nokta arasında sarkan tel"""
    a, b = A(a, float), A(b, float)
    t = np.linspace(0, 1, n)[:, None]
    P = a + (b - a) * t
    P[:, 2] -= (4 * sarkma * t * (1 - t))[:, 0]
    return P


def model(ad, c, rot=(0, 0, 0), s=1., puruz=.5, metal=.35, boya=None):
    """Oyundaki modeli dokusuyla sahneye koyar. İkinci kullanımda aynı ağı paylaşır."""
    e = bpy.data.meshes.get('M_' + ad)
    if not e:
        d = json.load(open(MDL / f'{ad}.json'))
        v, uv, f = A(d['v']).reshape(-1, 3), A(d['u']).reshape(-1, 2), A(d['f'] or list(range(len(d['v']) // 3))).reshape(-1, 3)
        o = ag('M_' + ad, v, f, bpy.data.materials.new(ad))
        e = o.data
        i = np.zeros(len(e.loops), int)
        e.loops.foreach_get('vertex_index', i)
        e.uv_layers.new(name='uv').data.foreach_set('uv', uv[i].ravel().astype(np.float32))
        m = e.materials[0]
        m.use_nodes = True
        t = m.node_tree
        b = t.nodes['Principled BSDF']
        b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = puruz, metal
        r = t.nodes.new('ShaderNodeTexImage')
        r.image = bpy.data.images.load(str((MDL / f'{ad}.png').resolve()))
        q = t.nodes.new('ShaderNodeMix')
        q.data_type, q.blend_type = 'RGBA', 'MULTIPLY'
        q.inputs[0].default_value = 1
        q.inputs[7].default_value = boya or (1, 1, 1, 1)
        t.links.new(r.outputs[0], q.inputs[6])
        t.links.new(q.outputs[2], b.inputs['Base Color'])
        e.polygons.foreach_set('use_smooth', [False] * len(e.polygons))
    else:
        o = bpy.data.objects.new(ad, e)
        bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = c, rot, (s, s, s)
    return o


# ---- Işık ve kamera ----
def gunes(yon, g, renk, aci=.03):
    l = bpy.data.lights.new('s', 'SUN')
    l.energy, l.color, l.angle = g, lin(renk)[:3], aci
    o = bpy.data.objects.new('s', l)
    o.rotation_euler = Vector(yon).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)


def nokta(c, g, renk, r=.1):
    l = bpy.data.lights.new('n', 'POINT')
    l.energy, l.color, l.shadow_soft_size = g, lin(renk)[:3], r
    o = bpy.data.objects.new('n', l)
    o.location = c
    bpy.context.collection.objects.link(o)


def spot(c, h, g, renk, aci=.9, r=.1):
    l = bpy.data.lights.new('p', 'SPOT')
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = g, lin(renk)[:3], aci, .6, r
    o = bpy.data.objects.new('p', l)
    o.location = c
    o.rotation_euler = (Vector(h) - Vector(c)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)


def ortam(renk, g):
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    b = w.node_tree.nodes['Background']
    b.inputs[0].default_value, b.inputs[1].default_value = lin(renk), g


def kamera(c, h, lens, yat=0.):
    k = bpy.data.cameras.new('c')
    o = bpy.data.objects.new('c', k)
    o.location = c
    o.rotation_euler = ((Vector(h) - Vector(c)).to_track_quat('-Z', 'Y') @ Euler((0, 0, yat)).to_quaternion()).to_euler()
    k.lens, k.clip_start, k.clip_end = lens, .02, 9000
    bpy.context.collection.objects.link(o)
    s = bpy.context.scene
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = EN, YB
    bpy.context.view_layer.update()


def ekran(p):
    """Dünya noktasını resim koordinatına çevirir. x 0-1.78, y 0-1 yukarıdan aşağı."""
    q = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, Vector(p))
    return A((q.x * EN / YB, 1 - q.y))


# ---- İnsanlar ----
DUR = dict(kalca=(0, 0, .94), gogus=(0, .02, 1.36), bas=(0, -.03, 1.64), omuzG=.19, dirsekL=(-.3, .05, 1.12), elL=(-.29, -.1, .88), dirsekR=(.3, .05, 1.12), elR=(.29, -.1, .88), dizL=(-.12, -.03, .5), ayakL=(-.13, .03, .06), dizR=(.12, -.03, .5), ayakR=(.14, .03, .06))


def insan(c, yon=0., s=1., poz=None, ceket='#5a4634', pan='#2c2a2a', sac='#2a1c16', ten='#a87456', bas='sac', bot='#1c1816', eldiven=None, canta=None, uzun=0., kemer=None, atki=None, maske=False, gozluk=None, vx=.012, kat=.007):
    """Boyu 1.8 olan kişi, yüzü -y yönüne bakar. poz eklemleri değiştirir. bas: sac, kukuleta, kask, topuz, uzunsac"""
    e = {k: A(v, float) if hasattr(v, '__len__') else v for k, v in {**DUR, **(poz or {})}.items()}
    P_ = np.stack([v for v in e.values() if hasattr(v, '__len__')])
    lo, hi = P_.min(0) - .32, P_.max(0) + .32
    gd = e['gogus'] - e['kalca']
    gd /= np.linalg.norm(gd)
    om = e['gogus'] + gd * .06
    X = A((1., 0, 0))
    if 'yan' in e:
        X = e['yan'] / np.linalg.norm(e['yan'])
    on = np.cross(gd, X)      # sırt yönü
    kirisik = lambda P, k=1.: kat * k * (np.sin(P[..., 2] * 55 + 9 * np.sin(P[..., 0] * 13 + P[..., 1] * 9)) * .6 + np.sin(P[..., 0] * 31 + P[..., 2] * 23 + P[..., 1] * 37) * .6)
    ana = bos()
    SK = dict(ana=ana, lo=tuple(lo), hi=tuple(hi), vx=vx)
    km = lambda r, p=.85: mat('k', r, puruz=p, kir=.45, cizik=45)

    def bacaklar(P):
        d = 9.
        for y in 'LR':
            i = -1 if y == 'L' else 1
            k = e['kalca'] + X * .09 * i
            b = bir(kaps(P, k, e['diz' + y], .1, .075), kaps(P, e['diz' + y], e['ayak' + y] + A((0, 0, .1)), .073, .062), .03)
            d = np.minimum(d, b) if y == 'R' else b
        return bir(d, kure(P, e['kalca'], .14), .08) + kirisik(P)
    sekil('pan', bacaklar, km(pan), **SK)

    def botlar(P):
        d = 9.
        for y in 'LR':
            a = e['ayak' + y]
            u = a + e.get('ayakYon', A((0, -.17, -.015)))
            b = bir(kaps(P, a + A((0, .02, .0)), u, .056, .05), kaps(P, a, a + (e['diz' + y] - a) * .38, .066, .076), .03)
            d = np.minimum(d, b)
        return d
    sekil('bot', botlar, mat('b', bot, puruz=.5, kir=.4), **SK)

    def govde(P):
        alt = e['kalca'] - gd * (.06 + .7 * uzun)
        q = P - e['kalca']
        t = np.einsum('...i,i->...', q, on)
        P2 = P + t[..., None] * on * .32          # yandan daha ince
        d = kaps(P2, alt, e['gogus'], .165 + .15 * uzun, .175)
        d = bir(d, kaps(P, om - X * e['omuzG'] * .8, om + X * e['omuzG'] * .8, .078), .09)
        for y in 'LR':
            i = -1 if y == 'L' else 1
            a = om + X * e['omuzG'] * i
            b = bir(kaps(P, a, e['dirsek' + y], .072, .058), kaps(P, e['dirsek' + y], e['el' + y], .06, .048), .025)
            d = bir(d, b, .035)
        if bas == 'kukuleta':
            d = bir(d, elip(P, e['bas'] + on * .02, (.142, .16, .175)), .07)
        else:
            d = np.minimum(d, np.maximum(np.abs(kaps(P, om, om + gd * .11, .088, .1)) - .014, np.einsum('...i,i->...', P - om, gd) - .115))   # yaka
        return d + kirisik(P)
    sekil('ceket', govde, km(ceket), **SK)

    def eller(P):
        d = 9.
        for y in 'LR':
            h, dr = e['el' + y], e['el' + y] - e['dirsek' + y]
            dr = dr / np.linalg.norm(dr)
            d = np.minimum(d, bir(kaps(P, h, h + dr * .07, .036, .033), kaps(P, h + dr * .07, h + dr * .14, .026, .016), .02))
        return d
    sekil('el', eller, mat('t', eldiven or ten, puruz=.6), **SK)
    b_ = e['bas']
    sekil('bas', lambda P: bir(elip(P, b_, (.088, .108, .125)), bir(kaps(P, om, b_, .052), bir(elip(P, b_ + A((.088, .01, -.01)), (.018, .03, .038)), elip(P, b_ + A((-.088, .01, -.01)), (.018, .03, .038)), .005), .01), .025), mat('t', ten, puruz=.6), **SK)
    if bas in ('sac', 'topuz', 'uzunsac'):
        def sacF(P):
            q = P - b_
            tel = .006 * np.sin(np.arctan2(q[..., 0], q[..., 1]) * 34 + q[..., 2] * 16) + .004 * np.sin(q[..., 0] * 160 + q[..., 2] * 40)
            d = np.maximum(elip(P, b_ + A((0, .018, .022)), (.105, .122, .13)), -(q[..., 1] + .055 + (q[..., 2] - .03) * .75))
            if bas == 'topuz':
                d = bir(d, kure(P, b_ + A((0, .1, .12)), .058), .02)
            if bas == 'uzunsac':
                d = bir(d, np.maximum(elip(P, b_ + A((0, .035, -.07)), (.118, .1, .17)), -(q[..., 1] - .0)), .03)
            return d + tel
        sekil('sac', sacF, mat('s', sac, puruz=.42), **{**SK, 'vx': vx * .75})
    if bas == 'kask':
        sekil('kask', lambda P: np.maximum(np.abs(elip(P, b_ + A((0, .01, .01)), (.128, .145, .16))) - .012, -(P[..., 2] - b_[2] + .13)), mat('kask', sac, puruz=.35, metal=.3, kir=.6), **SK)
        sr = mat('serit', '#c8502a', puruz=.4, kir=.5)
        sekil('ibik', lambda P: np.maximum(np.abs(elip(P, b_ + A((0, .01, .01)), (.128, .145, .16)) - .012) - .008, np.maximum(np.abs(P[..., 0] - b_[0]) - .026, -(P[..., 2] - b_[2] + .07))), sr, **{**SK, 'vx': vx * .7})
        halka('kenar', tuple(b_ + A((0, .012, -.075))), .124, .011, mat('kenar', '#2a2624', puruz=.6), ana, (0, 0, 0), (1, 1.13, 1.7))
        for i in (1, -1):
            silindir('kulak', b_ + A((i * .118, .005, -.03)), b_ + A((i * .152, .005, -.03)), .05, mat('kulak', '#3a3c3e', puruz=.5, metal=.4), ana, .008)
            silindir('kulak2', b_ + A((i * .15, .005, -.03)), b_ + A((i * .158, .005, -.03)), .03, sr, ana, .003)
    if gozluk:      # yüzü görünen kişi: göz, kaş, burun ve alnında gözlük
        ko, sc_ = mat('gz', '#1a1210', puruz=.4), mat('ks', sac, puruz=.7)
        top(tuple(b_ + A((0, -.112, -.02))), .017, mat('t', ten, puruz=.6), ana, (.8, 1, 1.5))
        for i in (1, -1):
            top(tuple(b_ + A((i * .034, -.098, .012))), .0085, ko, ana, (1.3, .6, .8))
            silindir('ks', b_ + A((i * .018, -.106, .032)), b_ + A((i * .054, -.094, .034)), .005, sc_, ana, .001)
            silindir('gzl', b_ + A((i * .04, -.08, .072)), b_ + A((i * .042, -.122, .084)), .032, mat('gzl', gozluk, metal=1, puruz=.3), ana, .003)
            silindir('gzc', b_ + A((i * .042, -.12, .084)), b_ + A((i * .042, -.126, .086)), .025, mat('gzc', '#ff9a3c', puruz=.1, isik=.5), ana, .001)
        silindir('agz', b_ + A((-.022, -.1, -.062)), b_ + A((.022, -.1, -.062)), .0035, mat('agz', '#6a3428', puruz=.7), ana, .001)
    if maske:       # gaz maskesi: kayışlar ve iki yandaki süzgeç
        dk = mat('kayis', '#14110f', puruz=.6)
        for z in (.0, .055):
            halka('ky', tuple(b_ + A((0, .015, z))), .111, .009, dk, ana, (.22, 0, 0), (1, 1.12, 1.6))
        for i in (1, -1):
            q = Vector(b_ + A((i * .038, -.128, -.05)))
            u = Vector((i * .75, -.5, -.3)).normalized()
            silindir('sz', q, q + u * .075, .043, mat('sz', '#8c8674', puruz=.5, kir=.5), ana, .006)
            silindir('sz2', q + u * .07, q + u * .084, .036, mat('sz2', '#c8562a', puruz=.5), ana, .003)
        top(tuple(b_ + A((0, -.1, -.03))), .072, dk, ana, (1, .8, 1.1))
    if atki:
        sekil('atki', lambda P: np.maximum(np.abs(kaps(P, om + gd * .015, om + gd * .1, .115, .1)) - .024, -9) + kirisik(P, 1.5), km(atki, .95), **SK)
    if kemer:
        o = halka('kemer', tuple(e['kalca'] + gd * .07), .165, .016, mat('kemer', kemer, puruz=.55), ana, tuple(Vector(gd).to_track_quat('Z', 'Y').to_euler()), (1.02, .8, 1.9))
    if canta:
        m = mat('canta', canta, puruz=.9, kir=.5, cizik=50)
        n_ = e['gogus'] - gd * .1 + on * .2
        R = Matrix((Vector(X), Vector(on), Vector(gd))).transposed()
        Ri = A(R.inverted())
        yk = lambda P, k, b, y: np.linalg.norm(np.maximum(np.abs((P - k) @ Ri.T) - A(b), 0), axis=-1) - y
        sekil('canta', lambda P: bir(yk(P, n_, (.11, .04, .15), .035), np.minimum(yk(P, n_ + on * .08 - gd * .07, (.07, .015, .05), .025), kaps(P, n_ + gd * .22 - X * .13, n_ + gd * .22 + X * .13, .055)), .015) + kirisik(P, .6), m, **{**SK, 'hi': tuple(hi + .1)})
        for i in (1, -1):
            boru([tuple(n_ + X * .1 * i + gd * .16), tuple(om + X * .11 * i + gd * .07), tuple(om + X * .12 * i - on * .17), tuple(e['gogus'] + X * .13 * i - on * .17 - gd * .2)], .013, mat('kys', '#1c1612', puruz=.7), ana)
    ana.location, ana.rotation_euler, ana.scale = c, (0, 0, yon), (s, s, s)
    return ana


# ---- Boyanan gökyüzü ----
def _gurultu(n, t, us=1.75):
    """Kenarları birbirine uyan bulutsu gürültü"""
    r = np.random.default_rng(t)
    f = np.hypot(*np.meshgrid(np.fft.fftfreq(n) * n, np.fft.rfftfreq(n) * n, indexing='ij'))
    f[0, 0] = 1
    g = np.fft.irfft2(np.fft.rfft2(r.normal(size=(n, n))) / f ** us, s=(n, n))
    g = (g - g.mean()) / g.std()
    return g.astype(np.float32)


_G = {}


def gur(u, v, t=1):
    """Gürültüyü istenen koordinatta okur, bir birim bir karo eder."""
    if t not in _G:
        _G[t] = _gurultu(1024, t)
    return mc(_G[t], [np.mod(v * 1024, 1024), np.mod(u * 1024, 1024)], order=1, mode='wrap')


def izgara():
    y, x = np.mgrid[:YB, :EN].astype(np.float32) / YB
    return x, y


def gecis(dur):
    """Yukarıdan aşağı renk geçişi"""
    y = (np.arange(YB) + .5) / YB
    return np.stack([np.interp(y, [d[0] for d in dur], [R_(d[1])[i] for d in dur]) for i in range(3)], -1)[:, None].repeat(EN, 1).astype(np.float32)


def bulut_tavan(G, ufuk, gx, gy, koyu, acik, kenar, yog=.0, olcek=.09, t=3, ters=1, guc=1., yayvan=1.):
    """Ufka doğru küçülen bulut tabakası. ters=-1 ise ufkun altındaki bulut denizi. gx, gy güneşin yeri."""
    x, y = izgara()
    h = (ufuk - y) * ters
    m = h > .002
    d = 1 / np.maximum(h + .035, .037)
    u, v = (x - EN / YB / 2) * d * olcek * yayvan, d * olcek
    ek = gur(u * .6 + .3, v * .6, t + 1) * .035
    oku_ = lambda a, b: gur(u + ek + a, v + ek * .7 + b, t) * .75 + gur(u * 3.1 + a * 3.1, v * 3.1 + b * 3.1, t + 2) * .3
    n = oku_(0, 0)
    yx = (gx - x) * .02
    n2 = oku_(np.clip(yx, -.012, .012), .012 * ters)
    al = yumusak(-.45 - yog, .75 - yog, n) * yumusak(.0, .05, h) * guc
    isikli = np.clip(.45 + (n - n2) * 1.1, 0, 1)
    yak = np.exp(-np.hypot((x - gx) * .8, (y - gy) * 1.5) * 2.4)
    C = R_(koyu) * (1 - isikli[..., None]) + R_(acik) * isikli[..., None]
    C = C + R_(kenar) * (yak * (.25 + isikli * .9) * (1 - al * .35))[..., None]
    al = np.where(m, al, 0)[..., None]
    return np.clip(G * (1 - al) + C * al, 0, 1.4).astype(np.float32)


def kumulus(G, L, isik, golge, orta, acik, t=5, kabar=1., cozunur=1., yumus=0.):
    """Kabarık bulutlar. L: (x, y, yarıçap, taban) kümeleri. Her küme küçük kürelerden oluşur."""
    x, y = izgara()
    r = np.random.default_rng(t)
    nx = gur(x * .55, y * .55, t) * .016 + gur(x * 1.7, y * 1.7, t + 1) * .009
    ny = gur(x * .55 + .4, y * .55, t + 2) * .016 + gur(x * 1.7 + .3, y * 1.7, t + 1) * .009
    X, Y = x + nx * kabar, y + ny * kabar
    for cx, cy, R, tb in L:
        H = np.full((YB, EN), -1., np.float32)
        for i in range(70):
            a = r.uniform(-1, 1)
            q = R * r.uniform(.14 + .1 * yumus, .42 + .16 * yumus) * (1 - abs(a) * .55)
            px, py = cx + a * R * 1.7, cy - r.uniform(0, 1) ** 1.2 * R * (1 - abs(a) ** 1.6) * 1.1
            i0, i1, j0, j1 = [int(np.clip(v, 0, n)) for v, n in (((py - q - .06) * YB, YB), ((py + q + .06) * YB, YB), ((px - q - .06) * YB, EN), ((px + q + .06) * YB, EN))]
            if i1 <= i0 or j1 <= j0:
                continue
            w = q * q - (X[i0:i1, j0:j1] - px) ** 2 - (Y[i0:i1, j0:j1] - py) ** 2
            H[i0:i1, j0:j1] = np.maximum(H[i0:i1, j0:j1], np.where(w > 0, np.sqrt(np.maximum(w, 0)) + (cy - py) * .12, -1))
        ic = H > 0
        ke = gf(ic.astype(np.float32), YB * .004)
        if yumus:       # kenarı dağılan buhar
            n_ = gur(x * 1.3, y * 1.3, t + 3) * .5 + gur(x * 3.6, y * 3.6, t + 4) * .3
            ke = ke * yumusak(.0, .62 * yumus, np.maximum(H, 0) / R * 1.5 + n_ * .16)
        al = ke * (1 - yumusak(cy + tb, cy + tb + R * .28, Y)) * cozunur
        Hs = gf(np.maximum(H, 0), YB * (.0062 + .009 * yumus))
        gy, gx = np.gradient(Hs * YB)
        n = 1 / np.sqrt(1 + gx * gx + gy * gy)
        g = np.clip((-gx * isik[0] - gy * isik[1]) * n * .75 + n * .32 + .12, 0, 1)
        if yumus:
            g = np.clip(g + n_ * .09, 0, 1)
        g = g * (1 - .5 * yumusak(cy - R * .35, cy + tb + R * .1, Y))
        C = np.where(g[..., None] < .45, R_(golge) + (R_(orta) - R_(golge)) * (g / .45)[..., None], R_(orta) + (R_(acik) - R_(orta)) * ((g - .45) / .55)[..., None])
        G = G * (1 - al[..., None]) + C * al[..., None]
    return G.astype(np.float32)


def hale(G, gx, gy, L):
    """Güneş ve çevresindeki parıltı. L: (yarıçap, renk, güç)"""
    x, y = izgara()
    d = np.hypot(x - gx, y - gy)
    for r, c, g in L:
        G = 1 - (1 - np.clip(G, 0, 1)) * (1 - np.clip(np.exp(-(d / r) ** 1.3)[..., None] * R_(c) * g, 0, 1))
    return G.astype(np.float32)


def kursun(G, gx, gy, r, renk, yum=.004):
    x, y = izgara()
    m = 1 - yumusak(r - yum, r + yum, np.hypot(x - gx, y - gy))
    return G * (1 - m[..., None]) + R_(renk) * m[..., None]


def dumanlar(G, L, koyu, acik, gx, t=9):
    """Bacalardan çıkan duman. L: (x, y, genişlik, savrulma, güç)"""
    x, y = izgara()
    for i, (cx, cy, w, sv, k) in enumerate(L):
        h = np.maximum(cy - y, 0)
        e = w * (1 + 5.5 * h ** .8)
        ox = cx + sv * h ** 1.35 + gur(y * .35 + i * .37, x * 0 + i * .21, t) * .02 * (h * 6).clip(0, 1)
        q = (x - ox) / e
        n = gur(x * .9 + i * .3, y * .9 - h * .3, t + 1) * .5 + gur(x * 2.6, y * 2.6 + i * .17, t + 2) * .25
        al = np.clip(1 - np.abs(q) ** 2.2 + n * .55 * (h * 9).clip(0, 1), 0, 1) ** .7 * (y < cy) * np.clip(1.15 - h * 1.05, 0, 1) * k
        g = np.clip(.5 + q * np.sign(gx - cx) * .45 + n * .3, 0, 1)[..., None]
        G = G * (1 - al[..., None]) + (R_(koyu) * (1 - g) + R_(acik) * g) * al[..., None]
    return G.astype(np.float32)


def yildizlar(G, n, t=4, ust=1., alt=0.):
    r = np.random.default_rng(t)
    S = np.zeros((YB, EN, 3), np.float32)
    for i in range(n):
        k = r.uniform(.12, 1) ** 4
        c = A([1, 1, 1]) + A(sec([(0, -.1, -.3), (-.25, -.08, .1), (0, 0, 0)]))
        S[int(r.uniform(alt, ust) * (YB - 1)), int(r.uniform(0, EN))] += k * 34 * c
    s = YB / 900
    P = sum(gf(S, (q * s, q * s, 0)) * s * s * w for q, w in ((.75, .8), (2.2, .7), (7, .5)))
    lo = 1 - yumusak(.1, .5, cizim.lum(G))[..., None]
    return np.clip(G + P * lo, 0, 1).astype(np.float32)


def alevler(uclar, guc=1., t=71):
    """Boyanmış roket alevi. uclar: (ağız, uç, ağız yarıçapı) dünya koordinatında"""
    sag = bpy.context.scene.camera.matrix_world.to_3x3() @ Vector((1, 0, 0))
    Q = [(ekran(a), ekran(b), np.linalg.norm(ekran(Vector(a) + sag * r) - ekran(a))) for a, b, r in uclar]

    def boya(C):
        x, y = izgara()
        for i, (a, b, r) in enumerate(Q):
            d = b - a
            L = np.linalg.norm(d)
            d = d / L
            u, v = ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / L, (x - a[0]) * -d[1] + (y - a[1]) * d[0]
            n = gur(u * .35 * L - .3 * i, v * 1.1, t) * .5 + gur(u * .9 * L, v * 3.2, t + 1) * .28
            uc = np.clip(u, 0, 1)
            w = r * (.82 + .75 * uc ** .6) * np.sqrt(np.clip(1 - uc ** 2.4, 0, 1)) + 1e-6
            k = np.where((u > -.01) & (u < 1.02), 1 - np.abs(v + n * r * .32 * np.clip(u * 4, 0, 1)) / w - n * .13 * np.clip(u * 5, 0, 1), -1)
            ha = np.exp(-np.maximum(np.abs(v) - r * .6, 0) / (r * 1.5)) * np.clip(1 - np.abs(u - .3) * 1.15, 0, 1) ** 1.5
            C = 1 - (1 - C) * (1 - ha[..., None] * R_('#ff7a2a') * .5 * guc)
            for e, renk, al in ((0., '#d8481c', .55), (.16, '#f4701e', .8), (.36, '#ffa53a', .9), (.58, '#ffdc7c', 1), (.78, '#fffbe6', 1)):
                m = yumusak(e, e + .16, k - uc * (.14 + e * .5))[..., None] * al * np.clip(1.25 - uc * .7, 0, 1)[..., None]
                C = C * (1 - m) + R_(renk) * m
        return C.astype(np.float32)
    return boya


def isinlar(L, kal=1., parilti=1.):
    """Lazer ve kıvılcım çizgileri. L: (baş, son, renk)"""
    Q = [(ekran(a), ekran(b), R_(c)) for a, b, c in L]

    def boya(C):
        x, y = izgara()
        for a, b, c in Q:
            p = .1 * kal + .02
            j0, j1 = [int(np.clip(v * YB, 0, EN)) for v in (min(a[0], b[0]) - p, max(a[0], b[0]) + p)]
            i0, i1 = [int(np.clip(v * YB, 0, YB)) for v in (min(a[1], b[1]) - p, max(a[1], b[1]) + p)]
            if j1 <= j0 or i1 <= i0:
                continue
            X, Y, K = x[i0:i1, j0:j1], y[i0:i1, j0:j1], C[i0:i1, j0:j1]
            d = b - a
            t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / (d @ d + 1e-9), 0, 1)
            u = np.hypot(X - a[0] - d[0] * t, Y - a[1] - d[1] * t) / kal
            K = 1 - (1 - K) * (1 - np.clip((np.exp(-u / .013) * .7 * parilti)[..., None] * c, 0, 1))
            for r, renk in ((.0036, c), (.0018, c * .2 + .8)):
                m = (1 - yumusak(r * .5, r, u))[..., None]
                K = K * (1 - m) + renk * m
            C[i0:i1, j0:j1] = K
        return C
    return boya


def patlama(G, cx, cy, r, t=1, duman=1., guc=1.):
    """Boyanmış patlama: duman, ateş topu ve savrulan parçalar"""
    x, y = izgara()
    X, Y = (x - cx) / r, (y - cy) / r
    d, a = np.hypot(X, Y), np.arctan2(Y, X)
    n = gur(X * .16 + t * .37, Y * .16 + t * .11, 21) * .55 + gur(X * .5 + t * .2, Y * .5, 22) * .3
    m = yumusak(.0, .5, 1.05 - d + n * .32)[..., None] * .8 * duman
    G = G * (1 - m) + (R_('#2c1d24') + R_('#8a4a34') * np.clip(.4 + n * .5 - Y * .3, 0, 1)[..., None]) * m
    k = 1 - d * 1.35 + n * .36
    G = 1 - (1 - np.clip(G, 0, 1)) * (1 - np.clip(np.exp(-d * 1.5)[..., None] * R_('#ff7a30') * .75 * guc, 0, 1))
    for e, c in ((.12, '#c83c18'), (.28, '#f27a22'), (.46, '#ffb84a'), (.66, '#ffe9a8'), (.84, '#fffdf0')):
        q = yumusak(e, e + .16, k)[..., None]
        G = G * (1 - q) + R_(c) * q
    R = np.random.default_rng(t)
    for i in range(26):
        b, l = R.uniform(0, 6.28), R.uniform(.9, 2.3)
        u = np.abs(np.angle(np.exp(1j * (a - b)))) * d
        s = np.exp(-(u / .016) ** 2) * yumusak(l * .5, l * .6, d) * (1 - yumusak(l * .9, l, d))
        G = 1 - (1 - np.clip(G, 0, 1)) * (1 - np.clip(s[..., None] * R_('#ffc060'), 0, 1))
    return G.astype(np.float32)


# ---- Son işlem ----
def konum(z):
    """Derinlikten dünya koordinatı"""
    k = bpy.context.scene.camera
    x, y = izgara()
    f = k.data.lens / k.data.sensor_width * EN / YB
    yon = np.stack([(x - EN / YB / 2) / f, -(y - .5) / f, -np.ones_like(x)], -1) @ A(k.matrix_world.to_3x3()).T
    return A(k.matrix_world.translation) + yon * np.minimum(z, 8000)[..., None]


def isik_huzmesi(I, gx, gy, guc, uz=.55, renk='#ffffff', esik=.7):
    """Parlak yerlerden dışarı yayılan ışık huzmesi, dörtte bir boyutta hesaplanır"""
    K = np.clip(I[::4, ::4] - esik, 0, 1)
    H, W = K.shape[:2]
    y, x = np.mgrid[:H, :W].astype(np.float32)
    T = np.zeros_like(K)
    for i in range(36):
        s = 1 - uz * i / 36
        q = [gy * H + (y - gy * H) * s, gx * H + (x - gx * H) * s]
        T += np.stack([mc(K[..., c], q, order=1, mode='nearest') for c in range(3)], -1) * (1 - i / 36)
    T = gf(T / 18, (1.2, 1.2, 0))
    T = zoom(T, (I.shape[0] / H, I.shape[1] / W, 1), order=1)[:I.shape[0], :I.shape[1]]
    return 1 - (1 - np.clip(I, 0, 1)) * (1 - np.clip(T * R_(renk) * guc, 0, 1))


def parilti(I, guc, esik=.72):
    b = YB / 960
    K = np.clip(I[::4, ::4] - esik, 0, 1)
    P = sum(gf(K, (k * b / 4, k * b / 4, 0)) * w for k, w in ((7, .7), (24, .7), (80, .8)))
    P = zoom(P, (YB / K.shape[0], EN / K.shape[1], 1), order=1)[:YB, :EN]
    return 1 - (1 - np.clip(I, 0, 1)) * (1 - np.clip(P * guc, 0, 1))


def bitir(ad, arka, poz=0., sis=None, zemin_sis=None, huzme=None, parla=.6, once=None, sonra=None, firca=2.6, cizgi=1., doy=1.08, ton=None, derin=(2, 60), kenar=.45):
    """Kareyi çizer ve boyar.
    sis: (renk, başlangıç, yoğunluk uzaklığı, en çok). zemin_sis: (renk, yükseklik, kalınlık, uzaklık, güç).
    once: çizgilerden önce, sonra: en son eklenen boya. derin: hareketli derinlik için yakın ve uzak sınır."""
    s = bpy.context.scene
    s.view_settings.exposure = poz
    ham = CIK / f'g{ad}'
    I, z, n, al = cizim.cek(ham, EN, YB, ORN)
    b = YB / 960
    bosl = z > 1e6
    m = gf(bosl.astype(np.float32), .7 * b)[..., None]
    I = I * (1 - m) + arka * m
    S = np.zeros((YB, EN), np.float32)
    ZZ = np.where(bosl, 1e5, z)
    if sis:
        renk, bas, uz, enc = sis
        q = np.where(bosl, 0, np.clip(1 - np.exp(-np.clip(z - bas, 0, None) / uz), 0, 1) * enc)
        R = R_(renk) if isinstance(renk, str) else renk
        I = I * (1 - q[..., None]) + R * q[..., None]
        S = np.maximum(S, q)
    if zemin_sis:
        for renk, yk, kln, uz, guc in zemin_sis if isinstance(zemin_sis, list) else [zemin_sis]:
            K = konum(np.where(bosl, 3000, z))
            nn = gur(K[..., 0] / 420, K[..., 1] / 420 + K[..., 2] / 90, 31)
            q = np.clip((yk + nn * kln * .5 - K[..., 2]) / kln, 0, 1) * (1 - np.exp(-ZZ / uz)) * guc * ~bosl
            q = gf(q, 1.5 * b)
            I = I * (1 - q[..., None]) + R_(renk) * q[..., None]
            S = np.maximum(S, q)
    if once:
        I = once(np.clip(I, 0, 1).astype(np.float32))
    I = np.clip(I, 0, 1).astype(np.float32)
    # boya: küçük fırça ayrıntıyı korur, büyük fırça yalnızca uzak ve düz yerlerde görünür
    P1 = cizim.kuwahara(I, firca * b)
    P2 = cizim.kuwahara(P1, firca * 1.8 * b)
    ay = yumusak(.01, .05, gf(np.abs(cizim.lum(P1) - gf(cizim.lum(P1), 5 * b)), 4 * b))[..., None]
    P = P2 * (1 - ay) + P1 * ay
    P = P + (I - gf(I, (1.6 * b, 1.6 * b, 0))) * .35          # fırçanın yediği küçük ışıklar geri gelir
    L = cizim.lum(P)[..., None]
    P = np.clip(L + (P - L) * doy, 0, 1)
    # çizgi: yüzeyin kendi renginin koyusu, uzakta incelir ve sise karışır
    if cizgi:
        k = 1.05 * b * cizgi
        w = 1 / np.maximum(np.minimum(ZZ, 4000), .05)
        yer = 1 / np.maximum(gf(w, 1.5 * k), 1e-6)
        e = yumusak(.006, .03, np.abs(gf(w, 1.5 * k) - gf(w, .55 * k)) * yer)
        N = gf(n, (.8 * k, .8 * k, 0))
        gy, gx = np.gradient(N, axis=(0, 1))
        e = np.maximum(e, yumusak(.2, .62, np.sqrt((gx ** 2 + gy ** 2).sum(-1)) * k) * .7)
        aL = gf(cizim.lum(al), .7 * b)
        e = np.maximum(e, yumusak(.05, .16, (gf(aL, 1.6 * k) - aL) / (gf(aL, 8 * b) + .1)) * .45)
        ic = 1 - gf(minimum_filter(bosl.astype(np.float32), int(3 * b) | 1), .6 * b)
        e = gf(e, .45 * b) * ic * (1 - S) ** 1.4 * np.clip(1 + cizim.doku(YB, EN, 6 * b, 7) * .25, .45, 1.1) * .82
        P = P * (1 - e[..., None]) + P * (P * .35 + .06) * e[..., None]
    if parla:
        P = parilti(P, parla)
    if huzme:
        P = isik_huzmesi(P, *huzme)
    if sonra:
        P = sonra(np.clip(P, 0, 1).astype(np.float32))
    # renk dengesi, kenar kararması, kâğıt ve fırça dokusu
    if ton:
        L = cizim.lum(P)[..., None]
        P = P + (R_(ton[0]) - .5) * (1 - yumusak(0, .55, L)) * ton[2] + (R_(ton[1]) - .5) * yumusak(.45, 1, L) * ton[2]
    x, y = izgara()
    P = P * (1 - kenar * np.clip(np.hypot((x / (EN / YB) - .5) * 1.15, y - .47) - .3, 0, 1) ** 1.25)[..., None]
    dk = cizim.doku(YB, EN, .7 * b, 1) * .011 + cizim.doku(YB, EN, 2.6 * b, 2) * .007 + zoom(cizim.doku(YB // 6 + 2, EN + 40, 1.4 * b, 3), (6.2, 1), order=1)[:YB, :EN] * .004
    P = np.clip(P * (1 + dk[..., None] * 1.4) + dk[..., None] * .2, 0, 1)
    cizim.yaz(P, f'{ham}.png')
    # hareket için derinlik: yakın 1, uzak 0
    yk, uz = derin
    D = np.clip((1 / np.maximum(ZZ, yk) - 1 / uz) / (1 / yk - 1 / uz), 0, 1) ** .6
    D = np.where(bosl, 0, .14 + .86 * D).astype(np.float32)      # gökyüzü 0, en uzak nesne bile ondan ayrı
    D = maximum_filter(D, int(5 * b) | 1)
    D = gf(D, 2 * b)
    Image.fromarray((D * 255).astype(np.uint8)).resize((480, 270), Image.BILINEAR).save(f'{ham}_d.png')
    for u in ('.exr', '_ham.png'):
        pathlib.Path(f'{ham}{u}').unlink()


from PIL import Image
