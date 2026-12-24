# Oyunun açılış çizimleri. Çalıştır: python blender/giris.py <klasör> <en> <örnek> <gemi klasörü> [1 2 ...]
# Gemi klasörü oyundaki modellerin json ve png halidir. Sonra: python blender/giris_paket.py <klasör>
import json
__file__ = __file__.replace('giris.py', 'portre2.py'); exec(open(__file__).read().split("if __name__ ==")[0])
import bmesh
from mathutils import Matrix
EN, MDL = BOY, pathlib.Path(sys.argv[4]); YB = EN * 9 // 16; rs = np.random.default_rng(11); M = {}
def m_(renk, **k):
    a = (renk, tuple(sorted(k.items())))
    if a not in M: M[a] = mat('m', renk, **k)
    return M[a]
KUTU = None
def kutu(c, s, m, rot=(0, 0, 0)):
    global KUTU
    if KUTU is None: bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; w = o.modifiers.new('b', 'BEVEL'); w.width = .03; w.segments = 1; bpy.ops.object.modifier_apply(modifier='b'); KUTU = o.data; bpy.data.objects.remove(o)
    e = KUTU.copy(); e.materials.append(m); o = bpy.data.objects.new('k', e); o.location, o.scale, o.rotation_euler = c, s, rot; bpy.context.collection.objects.link(o); return o
def gemi(ad, c, rot, s=1.):
    d = json.load(open(MDL / f'{ad}.json')); v = A(d['v']).reshape(-1, 3); uv = A(d['u']).reshape(-1, 2); f = A(d['f'] or list(range(len(v)))).reshape(-1, 3); o = ag(ad, v, f, bpy.data.materials.new(ad)); e = o.data
    u = e.uv_layers.new(name='uv'); i = np.zeros(len(e.loops), int); e.loops.foreach_get('vertex_index', i); u.data.foreach_set('uv', uv[i].ravel().astype(np.float32)); m = e.materials[0]; m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .5; b.inputs['Metallic'].default_value = .25
    r = t.nodes.new('ShaderNodeTexImage'); r.image = bpy.data.images.load(str(MDL / f'{ad}.png')); t.links.new(r.outputs[0], b.inputs['Base Color']); e.polygons.foreach_set('use_smooth', [False] * len(e.polygons)); o.location, o.rotation_euler, o.scale = c, rot, (s, s, s); return o
def alev(uclar):
    """Boyanmış roket alevi. uclar: (ağız, uç, ağız yarıçapı) dünya koordinatında"""
    from bpy_extras.object_utils import world_to_camera_view as wk
    sc, k = bpy.context.scene, bpy.context.scene.camera; bpy.context.view_layer.update(); O = lambda p: (lambda q: A((q.x * EN / YB, 1 - q.y)))(wk(sc, k, Vector(p)))
    sag = k.matrix_world.to_3x3() @ Vector((1, 0, 0)); Q = [(O(a), O(b), np.linalg.norm(O(Vector(a) + sag * r) - O(a))) for a, b, r in uclar]
    def boya(C):
        y, x = np.mgrid[:YB, :EN] / YB; n = cizim.doku(YB, EN, 9 * YB / 960, 71) * .5 + cizim.doku(YB, EN, 24 * YB / 960, 72) * .6
        for a, b, r in Q:
            d = b - a; L = np.linalg.norm(d); d = d / L; u = ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / L; v = ((x - a[0]) * -d[1] + (y - a[1]) * d[0]); u2 = u + n * .12 * np.clip(u * 2, 0, 1); w = r * (.86 + 1.05 * np.clip(u2, 0, 1) ** .55) * np.sqrt(np.clip(1 - np.clip(u2, 0, 1) ** 2.2, 0, 1)) + 1e-6
            k = np.where((u > -.02) & (u2 < 1), 1 - np.abs(v + n * r * .3 * np.clip(u * 3, 0, 1)) / w, -1)
            for e, renk in ((0., '#c8321a'), (.17, '#f0641e'), (.36, '#ffa030'), (.58, '#ffd868'), (.78, '#fff6d0')): m = cizim.yumusak(e, e + .05, k - np.clip(u, 0, 1) * e * .55)[..., None]; C = C * (1 - m) + R_(renk) * m
            C = 1 - (1 - C) * (1 - np.exp(-np.maximum(np.abs(v) - r, 0) / (r * 1.6))[..., None] * np.clip(1 - np.abs(u - .35) * 1.3, 0, 1)[..., None] * R_('#ff7a2a') * .33)
        return C
    return boya
def isin(L, k_=1.):
    from bpy_extras.object_utils import world_to_camera_view as wk
    k = bpy.context.scene.camera; bpy.context.view_layer.update(); O = lambda p: (lambda q: A((q.x * EN / YB, 1 - q.y)))(wk(bpy.context.scene, k, Vector(p))); Q = [(O(a), O(b), R_(c)) for a, b, c in L]
    def boya(C):
        y, x = np.mgrid[:YB, :EN] / YB
        for a, b, c in Q: d = b - a; t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d @ d + 1e-9), 0, 1); u = np.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t) / k_; C = 1 - (1 - C) * (1 - (np.exp(-u / .016) * .75)[..., None] * c); m = (1 - cizim.yumusak(.0038, .0058, u))[..., None]; C = C * (1 - m) + c * m; m = (1 - cizim.yumusak(.0014, .0028, u))[..., None]; C = C * (1 - m) + m * (c * .25 + .75)
        return C
    return boya
def insan(c, yon=0, s=1., ceket='#5a4634', pan='#2c2a2a', bas='#3a2c22', kukul=0, kol=(.1, .1), canta=0, uzun=0):
    """Arkadan görünen kişi, boyu 1.8. kol: iki kolun açılma miktarı"""
    P0 = dict(lo=(-.75, -.6, -.05), hi=(.75, .6, 1.95), vx=.02); L = []
    bac = lambda P: bir(kaps(P, (-.11, 0, .06), (-.09, 0, .9), .075, .1), kaps(P, (.12, 0, .06), (.09, 0, .9), .075, .1), .03); L.append(sekil('bacak', lambda P: bir(bac(P), bir(kaps(P, (-.12, -.1, .05), (-.11, .05, .06), .06), kaps(P, (.13, -.1, .05), (.12, .05, .06), .06), .01), .03), m_(pan, puruz=.8), **P0))
    def gov(P):
        d = bir(kaps(P, (0, 0, .92), (0, 0, 1.3), .17 + .06 * uzun, .19), kaps(P, (-.15, 0, 1.4), (.15, 0, 1.4), .1), .1); d = bir(d, kaps(P, (0, 0, .78 - .62 * uzun), (0, 0, 1.1), .2 + .12 * uzun, .17), .08)
        for i, x in ((0, -1), (1, 1)): a = kol[i]; e = (x * (.27 + a * .25), -.05 - a * .2, 1.12 + a * .22); d = bir(d, kaps(P, (x * .2, 0, 1.4), e, .075, .062), .05); d = bir(d, kaps(P, e, (x * (.27 + a * .3), -.12 - a * .75, .88 + a * .5), .062, .05), .02)
        if kukul: d = bir(d, elip(P, (0, .03, 1.64), (.155, .17, .19)), .06)
        return d + .006 * np.sin(P[..., 2] * 40 + 6 * P[..., 0])
    L.append(sekil('ceket', gov, m_(ceket, puruz=.8, kir=.4), **P0)); L.append(sekil('bas', lambda P: bir(elip(P, (0, -.02, 1.63), (.1, .12, .14)), kaps(P, (0, 0, 1.42), (0, 0, 1.55), .055), .03), m_('#a87456', puruz=.6), **P0)); 
    if not kukul: L.append(sekil('sac', lambda P: np.maximum(elip(P, (0, .01, 1.66), (.122, .14, .145)), -(P[..., 1] + .06 + (P[..., 2] - 1.66) * .5)), m_(bas, puruz=.7), **P0))
    if canta: L.append(sekil('canta', lambda P: np.maximum(np.maximum(np.abs(P[..., 0]) - .16, np.abs(P[..., 1] - .24) - .09), np.abs(P[..., 2] - 1.2) - .2) - .03, m_('#4a5038', puruz=.9, kir=.4), **P0))
    for o in L: o.location, o.rotation_euler, o.scale = c, (0, 0, yon), (s, s, s)
def agac(c, s):
    silindir('g', c, Vector(c) + Vector((0, 0, s * .9)), s * .09, m_('#6a4c34'))
    for i in range(6): kalip('ico', lambda q: bmesh.ops.create_icosphere(q, subdivisions=2, radius=1), m_('#3f8a4c', puruz=.8, kir=.3), Matrix.LocRotScale(Vector(c) + Vector((rs.uniform(-.4, .4) * s, rs.uniform(-.4, .4) * s, s * rs.uniform(.9, 1.5))), None, Vector((1, 1, 1)) * s * rs.uniform(.3, .5)))
def gunes(yon, g, renk, aci=.05): l = bpy.data.lights.new('s', 'SUN'); l.energy = g; l.color = lin(renk)[:3]; l.angle = aci; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector(yon).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
def nokta(c, g, renk, r=.1): l = bpy.data.lights.new('n', 'POINT'); l.energy = g; l.color = lin(renk)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('n', l); o.location = c; bpy.context.collection.objects.link(o)
def ortam(renk, g): w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = lin(renk); b.inputs[1].default_value = g
def kamera(c, h, lens): k = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', k); o.location = c; o.rotation_euler = (Vector(h) - Vector(c)).to_track_quat('-Z', 'Y').to_euler(); k.lens = lens; k.clip_end = 5000; bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
# ---- Boyanan gökyüzü ----
R_ = lambda h: A([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
def fbm(H, W, o, t): return sum(cizim.doku(H, W, o * W / 1600 / 2 ** i, t + i) / 2 ** i for i in range(5))
def gok(H, W, dur, bulut=None, bt=5, by=(0, 1), yog=.5):
    y = np.linspace(0, 1, H); G = np.stack([np.interp(y, [d[0] for d in dur], [R_(d[1])[i] for d in dur]) for i in range(3)], -1)[:, None].repeat(W, 1)
    if bulut: n = cizim.zoom(fbm(H, W // 3 + 1, 200, bt), (1, 3), order=1)[:, :W]; m = cizim.yumusak(1 - yog, 1.5 - yog, n + .5) * cizim.yumusak(by[0] - .12, by[0] + .1, y)[:, None] * (1 - cizim.yumusak(by[1] - .1, by[1] + .12, y))[:, None]; ust = np.roll(n, 9 * H // 900, 0); ay = cizim.yumusak(-.25, .35, n - ust)[..., None]; G = G * (1 - m[..., None]) + (R_(bulut[0]) * (1 - ay) + R_(bulut[1]) * ay) * m[..., None]
    return G.astype(np.float32)
def yildiz(G, n, t=4, alt=1.):
    H, W = G.shape[:2]; r = np.random.default_rng(t); S = np.zeros((H, W), np.float32)
    for _ in range(n): S[int(r.uniform(0, H * alt)), int(r.uniform(0, W))] = r.uniform(.3, 1) ** 2 * 30
    s = H / 900; return np.clip(G + (gf_(S, .9 * s) * s * s + gf_(S, 2.4 * s) * s * s * .8)[..., None], 0, 1)
gf_ = cizim.gf
def kure_(G, cx, cy, r, renk, isik, t=8, hava=None):
    """Boyanmış gezegen. renk: deniz, kara, bulut"""
    H, W = G.shape[:2]; y, x = np.mgrid[:H, :W] / H; X, Y = (x - cx) / r, (y - cy) / r; d = np.hypot(X, Y); Z = np.sqrt(np.clip(1 - d * d, 0, 1)); n = fbm(H, W, 150 * r * 1.6, t); q = fbm(H, W, 60 * r * 1.6, t + 9); c = R_(renk[0]) + (R_(renk[1]) - R_(renk[0])) * cizim.yumusak(-.05, .1, n)[..., None]; c = c + (R_(renk[2]) - c) * (cizim.yumusak(.1, .75, q) * .8)[..., None]
    L = A(isik, float) / np.linalg.norm(isik); g = np.clip(X * L[0] + Y * L[1] + Z * L[2], 0, 1) ** .7; c = c * (.07 + g * 1.05)[..., None]; h = R_(hava or renk[2])
    c = c + h * (np.clip(1 - Z, 0, 1) ** 3 * g * .8)[..., None]; m = 1 - cizim.yumusak(1 - .003 / r, 1 + .003 / r, d); hl = np.exp(-np.clip(d - 1, 0, 9) * 9) * np.clip(X * L[0] + Y * L[1] + .35, 0, 1) * .55; return np.clip((G + h * hl[..., None]) * (1 - m[..., None]) + c * m[..., None], 0, 1).astype(np.float32)
# binlerce parça için hazır kalıplar, her birini baştan kurmaktan çok daha hızlı
KALIP = {}
def kalip(ad, kur, m, M4):
    if ad not in KALIP: b_ = bmesh.new(); kur(b_); e = bpy.data.meshes.new(ad); b_.to_mesh(e); b_.free(); e.polygons.foreach_set('use_smooth', [ad[0] != 's' or len(p_.vertices) == 4 for p_ in e.polygons]); KALIP[ad] = e
    e = KALIP[ad].copy(); e.materials.append(m); o = bpy.data.objects.new(ad, e); o.matrix_world = M4; bpy.context.collection.objects.link(o); return o
SIL, TOP = silindir, top
def silindir_(ad, a, b, r, m, ana=None, kenar=0, dilim=20): a, b = Vector(a), Vector(b); d = b - a; return kalip(f's{dilim}', lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=dilim, radius1=1, radius2=1, depth=1), m, Matrix.LocRotScale((a + b) / 2, d.to_track_quat('Z', 'Y'), Vector((r, r, d.length))))
def top_(c, r, m, ana=None, olc=(1, 1, 1)): return kalip('t', lambda q: bmesh.ops.create_uvsphere(q, u_segments=28, v_segments=16, radius=1), m, Matrix.LocRotScale(Vector(c), None, Vector(olc) * r))
def bas(): global KUTU; KALIP.clear(); bpy.ops.wm.read_factory_settings(use_empty=True); KUTU = None; M.clear()
def bitir(no, arka, sis=None, poz=.4, kalin=1., firca=4.4, kat=6, doy=1.2, parla=0, son=None):
    bpy.context.scene.view_settings.exposure = poz; ham = CIK / f'g{no}'; I, z, n, al = cizim.cek(ham, EN, YB, ORN); b = YB / 960; s = None
    if sis: s = np.where(z < 1e6, np.clip(1 - np.exp(-np.clip(z - sis[1], 0, None) / sis[2]), 0, sis[3] if len(sis) > 3 else 1), 0)[..., None]; I = I * (1 - s) + (R_(sis[0]) if isinstance(sis[0], str) else sis[0]) * s; s = s[..., 0]
    if parla: P = np.clip(I - .75, 0, 1) * (z < 1e6)[..., None]; P = sum(gf_(P, (k * b, k * b, 0)) * w for k, w in ((6, .9), (20, .9), (55, .8))) * parla
    C = cizim.ciz_(np.clip(I, 0, 1), z, n, al, kalin=kalin, firca=firca, kat=kat, doy=doy, arka=(arka, 1e6), tohum=no * 10, sis=s)
    if parla: C = 1 - (1 - C) * (1 - np.clip(P, 0, 1))
    if son: C = son(C)
    y, x = np.mgrid[:YB, :EN]; v = 1 - .42 * np.clip(np.hypot((x / EN - .5) * 1.25, y / YB - .46) - .32, 0, 1) ** 1.2; cizim.yaz(np.clip(C * v[..., None], 0, 1), str(ham) + '.png'); [pathlib.Path(str(ham) + u).unlink() for u in ('.exr', '_ham.png')]
# ---- Sahneler ----
def s1():  # Dünya, gecekondular
    KR = ['#7a4a30', '#5d6a62', '#8a6a3c', '#54483f', '#6d3d33', '#4c5a66', '#807160']
    for iy in range(17):
        y = 9 + iy * 6.4 + iy * iy * .35
        for ix in range(-9 - iy, 10 + iy):
            x = ix * 5.2 + rs.uniform(-.8, .8)
            if abs(x + y * .05) < 2.4 + (iy < 2) * 1.5: continue
            z = -9.; n = int(rs.uniform(1.5, 4.6) + iy * .22 + (abs(ix) > 2) * 1.3)
            for k in range(n):
                w = A((rs.uniform(3.4, 5.2), rs.uniform(4, 5.6), rs.uniform(2.1, 2.9))); a = rs.uniform(-.09, .09); q = (x + rs.uniform(-.7, .7), y + rs.uniform(-.6, .6), z + w[2] / 2); kutu(q, w, m_(str(rs.choice(KR)), puruz=.85, kir=.8), (0, 0, a)); on = q[1] - w[1] / 2
                if rs.random() < .75:
                    for u in range(rs.integers(1, 4)): wx = q[0] + rs.uniform(-.38, .38) * w[0]; kutu((wx, on - .05, q[2] + rs.uniform(-.3, .5)), (.6, .1, .7), m_('#ffa040', isik=1.2) if rs.random() < .5 else m_('#1a1614'), (0, 0, a))
                if rs.random() < .4: kutu((q[0], on - .7, q[2] + .7), (w[0] * .8, 1.5, .08), m_('#4a4a46', puruz=.6, kir=.8), (.25, 0, a))
                z += w[2]
            if rs.random() < .4: silindir('d', (x, y, z), (x, y, z + 1.7), .9, m_('#5a5048', puruz=.6, kir=.8), dilim=14)
            if rs.random() < .5: silindir('a', (x + 1, y, z), (x + 1.1, y, z + rs.uniform(2, 5)), .05, m_('#1c1a18'), dilim=6)
    for i, (x, y, h, r) in enumerate(((-34, 92, 21, 2.6), (-23, 104, 27, 3), (27, 88, 19, 2.5), (43, 112, 31, 3.4), (4, 150, 36, 4))): silindir('b', (x, y, -9), (x, y, h), r, m_('#4a3c34', puruz=.9, kir=.6), dilim=24); silindir('b2', (x, y, h - 4), (x, y, h - 2.4), r * 1.08, m_('#a0452c'), dilim=24); [top((x - k ** 1.35 * .62 + rs.uniform(-.8, .8), y, h + 1 + k * 1.5), r * (.75 + k * .17) * rs.uniform(.85, 1.15), m_('#3a2a26' if k < 6 else '#4e3a34', puruz=1)) for k in range(17)]
    for i in range(12): y = rs.uniform(9, 40); a, b, h = rs.uniform(-13, -3), rs.uniform(3, 13), rs.uniform(1, 6); boru([(a, y, h + 1), ((a + b) / 2, y, h - 1.4), (b, y, h + rs.uniform(0, 1.6))], .035, m_('#14110f'))
    kutu((-1.6, 1.6, 1.5), (7.5, 3.4, .3), m_('#5a4a3e', puruz=.9, kir=.8)); [silindir('k', (x, 3.1, 1.6), (x, 3.1, 2.55), .035, m_('#2a2522'), dilim=8) for x in (-5, -3.6, -2.2, -.8, .6, 2)]; silindir('k', (-5.2, 3.1, 2.55), (2.1, 3.1, 2.55), .04, m_('#2a2522'), dilim=8)
    insan((-2.75, 2.2, 1.65), 3.05, 1., '#7a5230', '#2b2c30', kukul=1, canta=1); insan((-1.75, 2.35, 1.65), 3.4, .66, '#8a3a2a', '#33302c', '#1c1512')
    gunes((.35, -.75, -.5), 2.6, '#ffb878', .1); gunes((-.4, .8, -.5), .7, '#b08a78'); ortam('#a8744c', .55); kamera((-.6, -4.8, 4.4), (.9, 20, 3.2), 27)
    G = gok(YB, EN, [(0, '#5c3a2c'), (.3, '#a4623a'), (.55, '#e0a258'), (1, '#c98a50')], ('#5a3a30', '#a8683f'), 21, (0, .42), .56); y, x = np.mgrid[:YB, :EN] / YB; d = np.hypot(x - 1.18, y - .36); G = np.clip(G + (np.exp(-(d / .05) ** 6)[..., None] * .5 + np.exp(-d * 6)[..., None] * .35) * R_('#ffdc9a'), 0, 1); bitir(1, G, ('#d2955a', 14, 74, .9), .75, parla=.5)
def torna(c, prof, m, dilim=36):
    """Profili kendi ekseninde döndürür. prof: (yarıçap, yükseklik) dizisi"""
    p = A(prof, float); a = np.linspace(0, 2 * math.pi, dilim, endpoint=False); v = np.stack([p[:, None, 0] * np.cos(a), p[:, None, 0] * np.sin(a), np.repeat(p[:, None, 1], dilim, 1)], -1).reshape(-1, 3); n = len(p)
    ag('t', v, [(i * dilim + j, i * dilim + (j + 1) % dilim, (i + 1) * dilim + (j + 1) % dilim, (i + 1) * dilim + j) for i in range(n - 1) for j in range(dilim)], m).location = c
def kule(x, y, h, r, tip):
    be, al, ca = m_('#f3ecdf', puruz=.3), m_('#dda93c', metal=1, puruz=.25), m_('#5fb2d6', puruz=.08, metal=.55); t = np.linspace(0, 1, 26); c = (x, y, 0)
    if tip % 3 == 0:   # ince sivri kule
        f = lambda u: r * (.2 + .8 * (1 - u) ** 2.4); torna(c, [(f(u), u * h) for u in t], be); silindir('i', (x, y, h), (x, y, h * 1.3), r * .07, al); top((x, y, h), r * .34, al); L = (.3, .52, .74)
    elif tip % 3 == 1: # tepesi tabaklı
        f = lambda u: r * (.3 + .7 * (1 - u) ** 3); torna(c, [(f(u), u * h) for u in t] + [(r * 1.9, h * 1.04), (r * 2.05, h * 1.07), (r * 1.7, h * 1.1), (r * .9, h * 1.12)], be); top((x, y, h * 1.11), r * 1.05, ca, None, (1, 1, .75)); silindir('b', (x, y, h * 1.055), (x, y, h * 1.075), r * 2.1, al, dilim=36); silindir('i', (x, y, h * 1.1), (x, y, h * 1.35), r * .06, al); L = (.35, .62)
    else:              # soğan gövdeli
        f = lambda u: r * (.42 + .62 * math.sin(min(1, u * 1.15) * math.pi) ** 1.4 * (1 - u * .45) + .5 * (1 - u) ** 6) * (1 - .55 * u ** 5); torna(c, [(f(u), u * h) for u in t] + [(0.01, h * 1.06)], be); silindir('i', (x, y, h), (x, y, h * 1.25), r * .07, al); L = (.2, .45, .8)
    for u in L: torna(c, [(f(u) * 1.03, u * h - h * .035), (f(u) * 1.05, u * h), (f(u + .035) * 1.03, u * h + h * .035)], ca); silindir('h', (x, y, u * h + h * .037), (x, y, u * h + h * .045), f(u + .04) * 1.14, al, dilim=36)
def s2():  # Aurea
    for i in range(46):
        y = rs.uniform(44, 210); x = rs.uniform(-1, 1) * (12 + y * .72)
        if abs(x - 2) < 6 + y * .06: continue
        kule(x, y, rs.uniform(12, 30) + y * .1, rs.uniform(1.7, 3.4), i)
    kule(23, 96, 46, 4.6, 1); kule(-14, 120, 58, 5.4, 0); kule(-31, 74, 26, 4.2, 2)
    for i in range(90): y = rs.uniform(12, 90); x = rs.uniform(-1, 1) * (8 + y * .8); (abs(x - 1.5) > 6.2) and agac((x, y, -.2), rs.uniform(1, 2.4))
    kutu((0, 100, -.7), (600, 200, 1), m_('#6fa860', puruz=.9, kir=.2)); kutu((1.5, 100, -.62), (9, 200, 1), m_('#4fa3c8', puruz=.05, metal=.3)); kutu((-1.6, -.2, 1.5), (9, 6.4, .3), m_('#efe6d4', puruz=.3))
    [silindir('s', (x, 2.9, 1.65), (x, 2.9, 2.5), .07, m_('#f4eee0'), dilim=16) for x in np.arange(-6, 3, .5)]; kutu((-1.6, 2.9, 2.55), (9, .28, .12), m_('#d8a83e', metal=1, puruz=.25))
    insan((-3.1, 2.1, 1.65), 3.3, 1., '#5a3a8a', '#1c1a2a', '#d8c89a', uzun=1, kol=(.1, .5)); insan((-2.2, 2.15, 1.65), 2.9, .95, '#c8a050', '#2a2420', '#3a2418', uzun=1); agac((3.4, 2.2, 1.6), .9)
    gemi('yat', (9.5, 34, 15), (.12, -.12, 2.75), .95); gemi('mekik', (-12, 46, 21), (.1, 0, .3), .8); gunes((.5, .75, -.75), 4.2, '#fff0d0'); ortam('#9ac8f0', .95); kamera((-.6, -4.8, 4.4), (.9, 20, 4.6), 27)
    bitir(2, gok(YB, EN, [(0, '#2a78cc'), (.4, '#74bdec'), (.62, '#cfecf4'), (1, '#cfecf4')], ('#c4dcec', '#ffffff'), 33, (.06, .55), .47), ('#cfeaf4', 40, 200, .75), -.05, parla=.2, kalin=.85)
def s3():  # ordu ve iki fraksiyon
    gemi('ist_eski', (1, 46, 5), (.5, .25, .5), .62); gemi('asker', (0, 13.5, 1.5), (.25, .1, -1.45), .62); gemi('asker', (3.6, 20, 3.2), (.25, .1, -1.4), .55); gemi('birlik', (-8.2, 11, -1.7), (.3, .1, .28), .82); gemi('birlik', (-11.5, 17, 1.8), (.3, .1, .2), .7); gemi('konsor', (8.6, 11, -1.9), (.3, -.1, 2.85), .8); gemi('konsor', (12, 17.5, 2.2), (.3, -.1, 2.9), .7)
    L = [(Vector(a).lerp(Vector(b), t), Vector(a).lerp(Vector(b), t + .13), r) for a, b, r in (((-4.2, 11.5, -1.1), (4.6, 11.5, -1.5), '#ff4a2a'), ((-8, 17.2, 2.2), (7.8, 17.8, 2.6), '#3affe0')) for t in (.06, .36, .74)]
    gunes((.6, .5, -.55), 4, '#fff0dc'); gunes((-.7, -.3, .2), 1.3, '#6a90ff'); ortam('#2a3048', .7); kamera((0, -9, 2.6), (0, 14, .3), 30); G = yildiz(gok(YB, EN, [(0, '#0a0d1e'), (1, '#1c1626')], ('#1c1a38', '#33284a'), 41, (0, 1), .5), 420); bitir(3, kure_(G, 1.0, 1.02, .78, ('#4a5a52', '#8a6238', '#c9a06a'), (-.5, -.62, .5), 8, '#e8a860'), poz=.75, parla=.6, son=isin(L))
def s4():  # Kaeli ve filtre
    b, *_ = kaeli(False); b.rotation_euler = (.12, -.05, -.62)
    kk = bpy.data.objects.new('kk', None); bpy.context.collection.objects.link(kk)
    for o in list(bpy.context.collection.objects):
        if o is not kk and o.parent is None: o.parent = kk
    kk.location = (1.7, .3, -.02)
    ah, me, te = m_('#5a4030', puruz=.7, kir=.6), m_('#6d747a', metal=.9, puruz=.35, kir=.5), m_('#b8763a', metal=1, puruz=.3); kutu((0, -1.6, -2.35), (12, 2.2, .3), ah); x, y = -1.75, -1.7
    silindir('t', (x, y, -2.2), (x, y, -1.55), .95, me, kenar=.06); silindir('t2', (x, y, -1.55), (x, y, -1.42), .8, te, kenar=.04); [silindir('v', (x + .85 * math.sin(a), y - .85 * math.cos(a), -1.9), (x + 1.02 * math.sin(a), y - 1.02 * math.cos(a), -1.9), .11, m_('#5affc0', isik=1.6)) for a in (-.75, -.25, .25, .75)]
    [boru([(x + s * .9, y, -1.75), (x + s * 1.5, y + .1, -1.4), (x + s * 1.25, y + .4, -.2), (x + s * .5, y + .3, .62)], .08, te) for s in (1, -1)]; silindir('kp', (x, y, .5), (x, y, .85), .62, me, kenar=.06); [silindir('kn', (x, y, .53 + i * .1), (x, y, .57 + i * .1), .68, te) for i in range(3)]
    [silindir('ck', (x + .72 * math.cos(a), y + .72 * math.sin(a), -1.45), (x + .72 * math.cos(a), y + .72 * math.sin(a), .55), .035, te, dilim=10) for a in np.arange(.3, 6.4, 1.05)]
    top((x, y, -1.4), .5, m_('#4a3424', puruz=1, kir=.6), None, (1, 1, .35)); ye = m_('#5fc04a', puruz=.5); boru([(x, y, -1.3), (x + .05, y, -.8), (x - .06, y, -.25)], .035, ye)
    for i in range(9): a = i * 2.4; h = -1.05 + i * .1; u = A((math.cos(a), math.sin(a) * .7, .35)); o = top(tuple(A((x, y, h)) + u * .24), .24, ye, None, (1, .36, .09)); o.rotation_euler = (0, -.5, a)
    nokta((x, y - .1, .3), 46, '#a0ffd0', .3); nokta((x + .2, y - 1.3, -1.), 14, '#7affc8', .2)
    for i in range(13): c = (rs.choice([-3.6, -3.1, .2, .5, 3.4, 3.8]) + rs.uniform(-.2, .2), rs.uniform(-1.9, -.9), -2.2); h = rs.uniform(.3, 1.); silindir('si', c, (c[0], c[1], c[2] + h), rs.uniform(.1, .22), m_(str(rs.choice(['#3f8a94', '#a8662c', '#7a8288', '#8a3a30'])), puruz=.3, metal=.2), dilim=20)
    for z in (-.9, .8, 2.3): kutu((-1, 3.6, z), (13, .9, .1), ah)
    for i in range(46): z = float(rs.choice([-.85, .85])); h = rs.uniform(.4, 1.3); kutu((rs.uniform(-7, 6), 3.5, z + h / 2), (rs.uniform(.2, .8), .6, h), m_(str(rs.choice(['#6a4a34', '#3a5a60', '#7a6a48', '#8a4030', '#4a4a50'])), puruz=.8, kir=.5), (0, 0, rs.uniform(-.1, .1)))
    kutu((0, 4.6, 0), (20, .2, 12), m_('#2c3a40', puruz=.9, kir=.5)); H = (1.2, -.3, -.2); isik((-3.4, -4.2, 2.2), H, 400, 1.6, '#ffe6c8'); isik((4.6, 1.2, 2), H, 380, 1.4, '#ff9a5c'); isik((0, -5, 2), (0, 3, 0), 160, 3, '#8ab8d0'); ortam('#31505a', .5); kamera((0, -8.6, .25), (0, 0, -.42), 38); bitir(4, np.zeros((YB, EN, 3), np.float32) + .1, poz=.45, parla=.7)
def yigin(cx, cy, r, h, n):
    KR = ['#7a4426', '#5a5a5c', '#8a6a48', '#9a4a24', '#4a5058', '#a8905a', '#3d3a38', '#5a7078']
    for i in range(n):
        a, q = rs.uniform(0, 6.28), rs.uniform(0, 1) ** .6; x, y = cx + math.cos(a) * q * r, cy + math.sin(a) * q * r * .7; z = h * (1 - q) ** .8 * rs.uniform(.75, 1.05); m = m_(str(rs.choice(KR)), puruz=.6, metal=.4, kir=.8); t = rs.random(); ro = tuple(rs.uniform(-.8, .8, 3)); s = rs.uniform(.3, 1.25)
        if t < .55: kutu((x, y, z), (s * rs.uniform(.6, 2), s * rs.uniform(.4, 1.4), s * rs.uniform(.12, .9)), m, ro)
        elif t < .85: d = Vector(rs.normal(size=3)).normalized() * s; silindir('y', Vector((x, y, z)) - d, Vector((x, y, z)) + d, rs.uniform(.08, .42) * s, m, dilim=14)
        else: silindir('h', Vector((x, y, z)) - Vector((ro[0], ro[1], .8)) * .1 * s, Vector((x, y, z)) + Vector((ro[0], ro[1], .8)) * .1 * s, s * .6, m, dilim=18)
def s5():  # hurdalık
    ag('yer', A([(-90, -30, 0), (90, -30, 0), (90, 120, 0), (-90, 120, 0)], float), [(0, 1, 2, 3)], m_('#7a5a42', puruz=1, kir=.5)); gemi('hurda', (2.1, 5.2, 2.5), (.1, -.16, 2.62), 1.05); [silindir('a', (x, y, 0), (x + d, y, 1.75), .12, m_('#3a3a3c', puruz=.5), dilim=10) for x, y, d in ((-1.2, 4.6, .5), (.2, 4.6, -.5), (3.4, 6.4, .5), (4.6, 6.4, -.5))]; kutu((-.4, 4.6, 1.75), (2, .3, .2), m_('#8a6a3c')); kutu((4, 6.4, 1.75), (2, .3, .2), m_('#8a6a3c'))
    yigin(-10, 11, 6, 5, 230); yigin(12, 14, 7, 6.5, 260); yigin(-1, 24, 12, 7, 230); yigin(8.5, 3.4, 2.2, 1.2, 46); yigin(-7.5, 1.6, 2.2, 1.1, 46)
    kr = m_('#b8862c', puruz=.6, kir=.8); silindir('v', (-9, 19, 0), (-9, 19, 15), .35, kr, dilim=8); kutu((-3.5, 19, 15), (16, .5, .6), kr); [boru([(1.6, 19, 15), (1.6, 19, 10)], .05, m_('#1c1a18'))]; kutu((1.6, 19, 9.5), (1.1, 1.1, .9), m_('#3a3a3c'))
    insan((-2.55, 1.2, 0), 2.62, 1.3, '#8a5a2c', '#2c3038', '#241a14', kol=(.15, .95), canta=0); c = A((-1.35, 2.75, 1.7)); nokta(tuple(c + A((-.1, -.35, .1))), 330, '#ffd08a', .1); 
    K = [(c, c + A((.01, 0, 0)), '#fff0c0')] * 3
    for i in range(46): v = rs.normal(size=3) * A((1, .7, .8)) + A((-.2, -.3, .5)); t = rs.uniform(.15, 1.) ; q = c + v * t * .75 - A((0, 0, .9 * t * t)); d = (v - A((0, 0, 1.8 * t))) * .055; K.append((q, q + d * 1.5, '#ffb040'))
    kutu((-4.3, 2., .5), (1.4, .8, 1), m_('#a03a28', puruz=.6, kir=.7)); [silindir('al', (-4.4 + i * .3, 1.9, 1), (-4.3 + i * .32, 1.9, 1.35), .05, m_('#8a8f94', metal=1)) for i in range(4)]; isik((-6, -6.5, 6), (0, 4, 1.5), 1500, 5, '#ffb888')
    gunes((-.45, -.8, -.38), 2.4, '#ff9a6a', .08); gunes((.5, .8, -.6), .8, '#8a88b8'); ortam('#7a6278', 1.1); kamera((-1.6, -6.8, 1.75), (.35, 6, 2.5), 28)
    bitir(5, gok(YB, EN, [(0, '#2c2438'), (.3, '#6d3f48'), (.5, '#d07a48'), (.62, '#f0b468'), (1, '#c07a48')], ('#4a2e3c', '#c0654a'), 52, (.05, .5), .52), ('#b87050', 14, 48, .85), .5, parla=.8, son=isin(K, .62))
def s6():  # kalkış
    g = gemi('hurda', (0, 0, 0), (0, 0, 0), 1.); g.rotation_euler = (.75, -.62, .95); bpy.context.view_layer.update(); D = lambda p: tuple(g.matrix_world @ Vector(p)); U = [(D((-2.75, .55, 0)), D((-9, .55, 0)), .6), (D((-2.6, -.75, -.1)), D((-6.6, -.75, -.1)), .38)]; nokta(D((-4, 0, -.4)), 260, '#ff9a4a', .5)
    gunes((-.35, .75, -.45), 3.4, '#fff0dc'); gunes((.6, -.2, .8), 1.5, '#ff9a5a'); ortam('#34406a', .6); kamera((-4.2, -12.5, -2.2), (-1.1, 0, .1), 34)
    G = gok(YB, EN, [(0, '#070a1c'), (.42, '#1a2148'), (.66, '#7a4a58'), (.8, '#e08a4c'), (1, '#8a5434')], ('#6a3c30', '#d08a54'), 63, (.76, 1.1), .72); G = yildiz(G, 380, 6, .55); G = kure_(G, 1.45, .2, .062, ('#2f7fd0', '#4fae7a', '#ffffff'), (-.5, .4, .7), 9, '#a8dcff'); y_, x_ = np.mgrid[:YB, :EN] / YB; d = np.hypot(x_ - 1.45, y_ - .2); bitir(6, np.clip(G + np.exp(-d * 11)[..., None] * R_('#8ac8ff') * .4, 0, 1), poz=.55, parla=.7, son=alev(U))
for a in sys.argv[5:] or '123456': bas(); silindir, top = (SIL, TOP) if a == '4' else (silindir_, top_); globals()['s' + a](); print(a, flush=True)
