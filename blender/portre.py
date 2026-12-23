# Hikâye karakterlerinin büstleri. Çalıştır: python blender/portre.py <çıktı klasörü> <boy> <örnek> [ad...]
import bpy, sys, math, numpy as np, pathlib
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter
from mathutils import Vector
CIK, BOY, ORN = pathlib.Path(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); CIK.mkdir(exist_ok=True)
A = np.array
# ---- Uzaklık alanı araçları. Yüz -y yönüne bakar, z yukarı ----
def elip(P, c, r): q = (P - A(c)) / A(r); k = np.linalg.norm(q, axis=-1); g = np.linalg.norm(q / A(r), axis=-1) + 1e-6; return k * (k - 1) / g
def kure(P, c, r): return np.linalg.norm(P - A(c), axis=-1) - r
def kaps(P, a, b, r, r2=None):
    a, b = A(a, float), A(b, float); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (r + ((r2 if r2 is not None else r) - r) * t)
def bir(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def oy(a, b, k): h = np.clip(.5 - .5 * (a + b) / k, 0, 1); return a + (-b - a) * h + k * h * (1 - h)
ayna = lambda P: np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)

LO, HI, VX = A([-1.25, -1.45, -2.3]), A([1.25, 1.35, 1.5]), .017
N = np.ceil((HI - LO) / VX).astype(int); eks = [LO[i] + np.arange(N[i]) * VX for i in range(3)]
GOZ = (.285, -.665, .03)
def kafa(k, kapali):
    P = np.stack(np.meshgrid(*eks, indexing='ij'), -1).astype(np.float32); M = ayna(P); g, ce, ka, bu, du, el = k['en'], k['cene'], k['kas'], k['burun'], k['dudak'], k['elmacik']
    d = elip(P, (0, .14, .38), (.76 * g, .93, .84)); d = bir(d, elip(P, (0, -.17, -.32), (.56 * g, .62, .78)), .28)
    d = bir(d, elip(M, (.4 * g * ce, -.12, -.62), (.17, .3, .22)), .24); d = bir(d, elip(P, (0, -.57, -.96 + k.get('kisa', 0)), (.2 * ce, .2, .16)), .2); d = bir(d, elip(M, (.33 * g, -.4, -.47), (.17, .22 + .05 * k.get('dolgun', 0), .24)), .2)       # çene
    d = bir(d, elip(M, (.43 * g, -.5, -.17), (.17, .2, .12 + .02 * el)), .16 + .04 * el); d = bir(d, elip(P, (0, -.6, -.56), (.23, .22, .23)), .27)   # elmacık, ağız çevresi
    d = bir(d, kaps(M, (.1, -.735, .185), (.42 * g, -.62, .21), .075 * ka, .06 * ka), .13)                                            # kaş kemeri
    d = oy(d, elip(M, (.285, -.9, .045), (.17, .2, .115)), .13)                                                                         # göz çukuru
    d = bir(d, kaps(P, (0, -.77, .13), (0, -.985 - .05 * (bu - 1), -.235), .052, .075 * bu), .09); d = bir(d, elip(P, (0, -.985 - .05 * (bu - 1), -.255), (.082 * bu, .09, .075)), .05)
    d = bir(d, elip(M, (.088 * bu, -.9, -.275), (.052 * bu, .075, .055)), .035); d = oy(d, elip(M, (.047 * bu, -.945, -.325), (.026, .042, .03)), .025)  # burun, kanat, delik
    d = bir(d, elip(M, (.065, -.815, -.522), (.12, .07, .036 * du)), .035); d = bir(d, elip(M, (.03, -.808, -.618), (.12, .075, .048 * du)), .04)          # dudaklar
    y = .012 * k['tebessum'] * (M[..., 0] / .2) ** 2 * 3; Q = P.copy(); Q[..., 2] -= y; d = oy(d, elip(Q, (0, -.9, -.567), (.205, .12, .0085)), .018); d = oy(d, elip(P, (0, -.93, -.44), (.022, .05, .06)), .05)
    # göz kapakları
    E = GOZ; kabuk = np.abs(kure(M, E, .178)) - .014; Mr = M - A(E); ac = 0. if kapali else k['goz']
    ust = .088 * ac - .055 * (1 - ac) - .55 * Mr[..., 0] ** 2 * 3 + .04 * Mr[..., 0]; alt = -.062 * (ac * .5 + .5) + 1.1 * Mr[..., 0] ** 2
    kapak = np.maximum(kabuk, -np.maximum(alt - Mr[..., 2], Mr[..., 2] - ust)); kapak = np.maximum(kapak, Mr[..., 1] - .02)
    d = oy(d, kure(M, E, .165), .012); d = bir(d, kapak, .028)
    ku = oy(elip(M, (.75 * g, .06, -.03), (.055, .17, .25)), elip(M, (.815 * g, .0, .0), (.045, .1, .16)), .03); d = bir(d, ku, .05)                      # kulak
    b = k['boyun']; d = bir(d, kaps(P, (0, .2, -.7), (0, .32, -2.2), .36 * b, .43 * b), .16); d = bir(d, kaps(M, (.38, .2, -.75), (.1, -.1, -1.75), .07 * b, .07 * b), .14)
    # yaş çizgileri
    if k['yas']:
        s = k['yas']; r = lambda a, b_, w, h: h * s * np.exp(-(np.maximum(kaps(P if a[0] <= 0 and b_[0] <= 0 else M, a, b_, 0), 0) / w) ** 2)
        d = d + r((.13, -.87, -.27), (.25, -.74, -.52), .022, .022) + r((.2, -.86, -.12), (.37, -.72, -.1), .02, .012) + r((.05, -.82, .19), (.055, -.79, .33), .016, .012)
        for z in (.42, .52, .62): d = d + .008 * s * np.exp(-((P[..., 2] - z - .03 * np.cos(P[..., 0] * 5)) / .014) ** 2) * (np.abs(P[..., 0]) < .4) * (P[..., 1] < 0)
        for a in (-.05, .04, .12): d = d + r((.47, -.6, .03 + a * .4), (.56, -.5, .03 + a), .012, .01)
    if k.get('yara'): d = d + .016 * np.exp(-(np.maximum(kaps(P, (.22, -.85, .33), (.38, -.72, -.32), 0), 0) / .018) ** 2)
    rs = np.random.default_rng(3); d = d + gaussian_filter(rs.normal(size=N), 1.1).astype(np.float32) * .0035 * (.5 + k['yas']) + gaussian_filter(rs.normal(size=N), 5).astype(np.float32) * .05
    return d.astype(np.float32)
def ornek(F, p): return map_coordinates(F, ((p - LO) / VX).T, order=1, mode='nearest')
def egim(F, p): e = VX; g = np.stack([ornek(F, p + e * np.eye(3)[i]) - ornek(F, p - e * np.eye(3)[i]) for i in range(3)], -1); return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
# ---- Malzeme ve nesneler ----
def lin(h): h = h.lstrip('#'); return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)
def mat(ad, renk=None, metal=0, puruz=.5, isik=0, sss=0, kat=0, kir=0, cizik=0, renkA=None):
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = puruz; b.inputs['Coat Weight'].default_value = kat
    if renk: b.inputs['Base Color'].default_value = lin(renk)
    if renkA: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = renkA; t.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if isik: b.inputs['Emission Color'].default_value = lin(renk); b.inputs['Emission Strength'].default_value = isik
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .32, .16); b.inputs['Subsurface Scale'].default_value = .07
    if kir:  # kenarı aşınmış, lekeli yüzey
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 5; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .68; r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .66; c = lin(renk)
        r.color_ramp.elements[0].color = tuple(v * (1 - kir * .8) for v in c[:3]) + (1,); r.color_ramp.elements[1].color = tuple(min(1, v * (1 + kir * .35)) for v in c[:3]) + (1,); t.links.new(n.outputs['Fac'], r.inputs['Fac']); t.links.new(r.outputs['Color'], b.inputs['Base Color'])
        q = t.nodes.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value = min(1, puruz + .25); q.inputs['To Max'].default_value = max(.12, puruz - .15); t.links.new(n.outputs['Fac'], q.inputs['Value']); t.links.new(q.outputs['Result'], b.inputs['Roughness'])
    if cizik: n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = cizik; n.inputs['Detail'].default_value = 4; u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .22; u.inputs['Distance'].default_value = .02; t.links.new(n.outputs['Fac'], u.inputs['Height']); t.links.new(u.outputs['Normal'], b.inputs['Normal'])
    return m
def ag(ad, v, f, m, renk=None, ana=None):
    e = bpy.data.meshes.new(ad); e.from_pydata(v.tolist() if hasattr(v, 'tolist') else v, [], f.tolist() if hasattr(f, 'tolist') else f); e.polygons.foreach_set('use_smooth', [True] * len(e.polygons)); o = bpy.data.objects.new(ad, e); bpy.context.collection.objects.link(o); e.materials.append(m)
    if renk is not None: a = e.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[renk, np.ones(len(renk))].astype(np.float32).ravel())
    o.parent = ana; return o
def alan(ad, F, m, ana=None, renkF=None, lo=None, vx=None):
    lo = LO if lo is None else lo; vx = vx or VX; v, f, _, _ = marching_cubes(F, 0); v = v * vx + lo; return ag(ad, v, f[:, ::-1], m, renkF(v) if renkF else None, ana)
def sekil(ad, fn, m, ana=None, lo=(-1.3, -1.5, -2.4), hi=(1.3, 1.4, 1.6), vx=.02):
    lo, hi = A(lo), A(hi); n = np.ceil((hi - lo) / vx).astype(int); P = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * vx for i in range(3)], indexing='ij'), -1).astype(np.float32); return alan(ad, fn(P).astype(np.float32), m, ana, None, lo, vx)
def teller(ad, L, r, m, ana=None):
    c = bpy.data.curves.new(ad, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 1
    for p in L: s = c.splines.new('POLY'); n = len(p); s.points.add(n - 1); s.points.foreach_set('co', np.c_[p, np.ones(n)].astype(np.float32).ravel()); s.points.foreach_set('radius', (1 - np.linspace(0, 1, n) ** 3 * .85).astype(np.float32))
    o = bpy.data.objects.new(ad, c); bpy.context.collection.objects.link(o); c.materials.append(m); o.parent = ana; return o
def tara(F, kok, yon, boy, adim, kabarik, yercek=0, dag=.12, tohum=1, kivrim=0, tut=1):
    """Saç: kökten başlar, yön alanını izler, başın içine girmez."""
    rs = np.random.default_rng(tohum); p = kok.copy(); n = len(p); yol = [p.copy()]; h = boy / adim * rs.uniform(.75, 1.1, (n, 1)); v = egim(F, p) * .6; sp = rs.normal(size=(n, 3)) * dag; kb = kabarik * rs.uniform(.15, 1.15, n); faz = rs.uniform(0, 6.28, n)
    for i in range(adim):
        t = i / adim; y = yon(p, t) + sp; y[:, 2] -= yercek * t; y = y / (np.linalg.norm(y, axis=1, keepdims=True) + 1e-9); v = v * .55 + y * .45
        if kivrim: v[:, 0] += np.sin(faz + t * 14) * kivrim; v[:, 1] += np.cos(faz + t * 14) * kivrim
        p = p + v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-9) * h; s = ornek(F, p); g = egim(F, p); hedef = kb * min(1, t * 4 + .1) ; it = np.where(s < hedef, hedef - s, 0) + np.where(s > hedef, (hedef - s) * .5 * tut, 0); it = np.where(s > .5, 0, it); p = p + g * it[:, None]; yol.append(p.copy())
    return np.stack(yol, 1)
def yuzey(F, n, sart, tohum=1):
    v, f, _, _ = marching_cubes(F, 0); v = v * VX + LO; s = np.where(sart(v))[0]; rs = np.random.default_rng(tohum); return v[rs.choice(s, n, replace=len(s) < n)] + rs.normal(size=(n, 3)) * .006
def sac_mat(renk, puruz=.32, kir=.25):
    m = bpy.data.materials.new('sac'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); b = t.nodes.new('ShaderNodeBsdfPrincipled'); i = t.nodes.new('ShaderNodeTexNoise'); i.inputs['Scale'].default_value = 7; r = t.nodes.new('ShaderNodeValToRGB'); c = lin(renk)
    r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65; r.color_ramp.elements[0].color = tuple(v * (1 - kir) for v in c[:3]) + (1,); r.color_ramp.elements[1].color = tuple(min(1, v * (1 + kir)) for v in c[:3]) + (1,)
    t.links.new(i.outputs['Fac'], r.inputs['Fac']); t.links.new(r.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = puruz; b.inputs['Anisotropic'].default_value = .6; b.inputs['Specular IOR Level'].default_value = .65; t.links.new(b.outputs[0], o.inputs[0]); return m
def halka(ad, c, R, r, m, ana=None, rot=(0, 0, 0), olc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=14, location=c, rotation=rot); o = bpy.context.object; o.scale = olc; o.data.materials.append(m); o.parent = ana; bpy.ops.object.shade_smooth(); return o
def silindir(ad, a, b, r, m, ana=None, kenar=.012, dilim=40):
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=dilim, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler()); o = bpy.context.object; w = o.modifiers.new('b', 'BEVEL'); w.width = kenar; w.segments = 3; o.data.materials.append(m); o.parent = ana; bpy.ops.object.shade_auto_smooth(angle=.7); return o
def top(c, r, m, ana=None, olc=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24, location=c); o = bpy.context.object; o.scale = olc; o.data.materials.append(m); o.parent = ana; bpy.ops.object.shade_smooth(); return o
def boru(P, r, m, ana=None): c = bpy.data.curves.new('boru', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = True; s.order_u = 3; [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]; o = bpy.data.objects.new('boru', c); bpy.context.collection.objects.link(o); c.materials.append(m); o.parent = ana; return o

def deri(k):
    t = A(lin(k['ten'])[:3]); rs = np.random.default_rng(9); ben_ = rs.uniform([-.6, -1, -.5], [.6, -.4, .35], (260, 3)) if k.get('cil') else None
    def f(v):
        m = ayna(v); c = np.tile(t, (len(v), 1)); y = lambda a, s: np.exp(-(np.linalg.norm((m - A(a)) / A(s), axis=1)) ** 2)[:, None]
        c = c * (1 + A([.25, -.16, -.16]) * np.clip(y((.42, -.62, -.2), (.2, .3, .16)) * .9 + y((0, -1, -.27), (.13, .13, .1)) + y((.8, 0, 0), (.15, .3, .3)) * .8, 0, 1.2)); c = c * (1 - .3 * k.get('halkaG', .5) * y((.29, -.8, -.09), (.16, .2, .06)))
        d = np.minimum(np.linalg.norm((m - A((.065, -.86, -.522))) / A((.125, .12, .034 * k['dudak'])), axis=1), np.linalg.norm((m - A((.03, -.86, -.625))) / A((.135, .12, .047 * k['dudak'])), axis=1)); w = 1 / (1 + np.exp((d - 1.08) * 14))[:, None]; c = c * (1 - w) + A(lin(k['dudakR'])[:3]) * w
        if k.get('sakalG'): w = k['sakalG'] * (y((.25, -.5, -.85), (.38, .5, .27)) + y((.12, -.85, -.44), (.17, .2, .05)))[:, :1]; w = np.clip(w, 0, .6); c = c * (1 - w) + A([.05, .05, .055]) * w
        if k.get('kasR'): w = np.exp(-(np.maximum(kaps(m, (.12, -.83, .2), (.42, -.68, .24), 0), 0) / .045) ** 2)[:, None] * .55; c = c * (1 - w) + A(lin(k['kasR'])[:3]) * w
        if ben_ is not None:
            for q in ben_: w = np.exp(-(np.linalg.norm(v - q, axis=1) / .013) ** 2)[:, None] * .5; c = c * (1 - w * A([.35, .55, .6]))
        if k.get('yara'): w = np.exp(-(np.maximum(kaps(v, (.22, -.85, .33), (.38, -.72, -.32), 0), 0) / .022) ** 2)[:, None]; c = c * (1 - w * .5) + A([.6, .25, .2]) * w * .5
        for p, s, g in k.get('leke', []): n = np.sin(v[:, 0] * 40) * np.sin(v[:, 2] * 33 + v[:, 0] * 20) * .25; w = np.clip(1.15 - np.linalg.norm((v - A(p)) / A(s), axis=1) + n, 0, 1)[:, None] * g; c = c * (1 - w) + A([.03, .025, .02]) * w
        return np.clip(c, 0, 1)
    return f
def goz(k, ana, atla=()):
    ir, bak = A(lin(k['iris'])[:3]), A(k.get('bakis', (.08, -1, .02)), float); bak /= np.linalg.norm(bak); m = mat('goz', puruz=.06, kat=1, renkA='renk')
    for s in (1, -1):
        if s in atla: continue
        n, mm = 160, 100; u = np.linspace(0, 2 * math.pi, n, endpoint=False); w = np.linspace(.0, math.pi, mm); U, W = np.meshgrid(u, w); d = np.stack([np.sin(W) * np.cos(U), -np.cos(W), np.sin(W) * np.sin(U)], -1).reshape(-1, 3); a = np.arccos(np.clip(d @ bak, -1, 1)); th = np.arctan2(d[:, 2] - bak[2], d[:, 0] - bak[0])
        ak = A([.72, .68, .63]) * (1 - .25 * np.clip(a - .7, 0, 1))[:, None]; te = (.75 + .4 * np.sin(th * 37) * np.sin(th * 23 + 1))[:, None]; hal = np.clip((a - .2) / .32, 0, 1)[:, None]; c = np.where((a < .5)[:, None], ir * te * (1.6 - hal * .9) * np.where((a > .43)[:, None], .3, 1), ak); c = np.where((a < .2)[:, None], .003, c)
        r = .163 * (1 + .05 * np.exp(-(a / .36) ** 4)); f = [((j * n + i), (j * n + (i + 1) % n), ((j + 1) * n + (i + 1) % n), ((j + 1) * n + i)) for j in range(mm - 1) for i in range(n)]; ag('goz', d * r[:, None] + A([s * GOZ[0], GOZ[1], GOZ[2]]), f, m, c, ana)
def kas_kirpik(F, k, ana, atla=(), kapali=False):
    m = sac_mat(k.get('kasR', k.get('sacR', '#222')), .5); rs = np.random.default_rng(5); kl = k.get('kasK', 1)
    for s in (1, -1):
        n = int(330 * kl); t = rs.uniform(0, 1, n); a, b = A((.1, -.84, .175)), A((.44, -.68, .215)); p = a + (b - a) * t[:, None]; p[:, 2] += np.sin(t * 2.6) * .06 * k.get('kasE', 1) + rs.normal(size=n) * .021 * kl * (1 - t * .55); p[:, 0] *= s
        for _ in range(4): p = p - egim(F, p) * ornek(F, p)[:, None]
        y = lambda q, u: np.c_[np.full(len(q), s * 1.), np.full(len(q), .3), .75 - 1.0 * np.repeat(t[:, None], 1, 1)[:, 0]]; teller('kas', tara(F, p, y, .13, 5, .014, dag=.2, tohum=7 + s), .0042, m, ana)
        if s in atla: continue
        L = []; ac = 0 if kapali else k['goz']
        for x in np.linspace(-.13, .15, int(34 * k.get('kirpik', 1))): zz = .088 * ac - .055 * (1 - ac) - 1.65 * x * x + .04 * x; r = .195; yy = -math.sqrt(max(.001, r * r - x * x - zz * zz)); q = A([s * (GOZ[0] + x), GOZ[1] + yy, GOZ[2] + zz]); L.append(A([q + A([s * x * .55 * u, -.055 * u, (.055 if not kapali else -.03) * u * u]) for u in np.linspace(0, 1, 5)]))
        teller('kirpik', L, .0038, m, ana)
