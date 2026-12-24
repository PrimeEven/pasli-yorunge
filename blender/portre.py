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
