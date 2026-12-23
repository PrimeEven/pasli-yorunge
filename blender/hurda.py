# Paslı Teneke. Çalıştır: python blender/hurda.py (pip install bpy pillow). Çıktı: src/model-hurda.js
import bpy, bmesh, math, random, os, sys, json, base64, io
from mathutils import Vector, Matrix, Euler
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); GECICI = os.environ.get('GECICI', '/tmp'); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
parca = []; mal = {}

def hexc(h): return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1,)
def malzeme(renk, pas=.45, metal=0., boya=1., puruz=.55):
    k = (renk, pas, metal, boya, puruz)
    if k in mal: return mal[k]
    m = bpy.data.materials.new(f'm{len(mal)}'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; N.clear(); L = nt.links.new
    def n(t, **kw):
        o = N.new(t)
        for a, v in kw.items(): setattr(o, a, v)
        return o
    def mat(op, a, b=None, c=None, clamp=False):
        o = n('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): o.inputs[i].default_value = v
            else: L(v, o.inputs[i])
        return o.outputs[0]
    def gurultu(sc_, det=6, rough=.6, uz=(1, 1, 1)):
        mp = n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = uz; L(tc.outputs['Object'], mp.inputs[0]); o = n('ShaderNodeTexNoise'); o.inputs['Scale'].default_value = sc_; o.inputs['Detail'].default_value = det; o.inputs['Roughness'].default_value = rough; L(mp.outputs[0], o.inputs['Vector']); return o.outputs[0]
    def rampa(v, a, b): 
        o = n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); o.inputs[1].default_value = a; o.inputs[2].default_value = b; L(v, o.inputs[0]); return o.outputs[0]
    def kar(f, a, b):
        o = n('ShaderNodeMix', data_type='RGBA'); L(f, o.inputs[0]) if not isinstance(f, (int, float)) else setattr(o.inputs[0], 'default_value', f)
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): o.inputs[i].default_value = v
            else: L(v, o.inputs[i])
        return o.outputs[2]
    tc = n('ShaderNodeTexCoord'); geo = n('ShaderNodeNewGeometry'); bev = n('ShaderNodeBevel', samples=8); bev.inputs[0].default_value = .07
    dot = n('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L(bev.outputs[0], dot.inputs[0]); L(geo.outputs['Normal'], dot.inputs[1]); kenar = mat('SUBTRACT', 1., dot.outputs['Value'])
    ao = n('ShaderNodeAmbientOcclusion', samples=12); ao.inputs['Distance'].default_value = .7; aov = ao.outputs['AO']
    g1 = gurultu(1.1); g2 = gurultu(5.5, 8, .68); g3 = gurultu(24, 4); iz = gurultu(3.2, 5, .6, (.25, 4, 4))
    # aşınma: önce kenarlarda çıplak metal, sonra çukurlarda ve lekelerde pas
    asin = rampa(mat('ADD', mat('MULTIPLY', kenar, 5.), mat('MULTIPLY', mat('SUBTRACT', g2, .5), 1.5)), .32, .5)
    leke = mat('ADD', mat('MULTIPLY', g1, .55), mat('MULTIPLY', g2, .45)); leke = mat('ADD', leke, mat('MULTIPLY', mat('SUBTRACT', 1., aov), .2)); leke = mat('ADD', leke, mat('MULTIPLY', mat('SUBTRACT', iz, .5), .22))
    pasm = rampa(leke, .72 - pas * .36, .80 - pas * .36)
    pr = kar(g2, hexc('#3d1a0c'), hexc('#a8501c')); pr = kar(mat('MULTIPLY', g3, .5), pr, hexc('#c8722c'))
    taban = kar(rampa(g1, .3, .75), hexc(renk), tuple(c * .62 for c in hexc(renk)[:3]) + (1,)); taban = kar(mat('MULTIPLY', rampa(iz, .5, .72), .4), taban, hexc('#2a2019'))
    r = kar(asin, taban, hexc('#8f8a82')); r = kar(pasm, r, pr); aoc = mat('ADD', .3, mat('MULTIPLY', aov, .7)); r2 = n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); r2.inputs[0].default_value = 1; L(r, r2.inputs[6]); cmb = n('ShaderNodeCombineColor'); [L(aoc, cmb.inputs[i]) for i in range(3)]; L(cmb.outputs[0], r2.inputs[7])
    metalv = mat('MULTIPLY', mat('MAXIMUM', metal, mat('MULTIPLY', asin, .85)), mat('SUBTRACT', 1., mat('MULTIPLY', pasm, .85)))
    rough = mat('ADD', mat('ADD', puruz - .12, mat('MULTIPLY', g2, .24)), mat('MULTIPLY', pasm, .3), clamp=True); rough = mat('SUBTRACT', rough, mat('MULTIPLY', asin, .15), clamp=True)
    maske = mat('MULTIPLY', boya, mat('MULTIPLY', mat('SUBTRACT', 1., asin), mat('SUBTRACT', 1., pasm)))
    orm = n('ShaderNodeCombineColor'); L(maske, orm.inputs[0]); L(rough, orm.inputs[1]); L(metalv, orm.inputs[2])
    yuk = mat('ADD', mat('MULTIPLY', mat('SUBTRACT', 0., pasm), .35), mat('MULTIPLY', g3, mat('ADD', .06, mat('MULTIPLY', pasm, .3)))); yuk = mat('ADD', yuk, mat('MULTIPLY', g1, .8)); bump = n('ShaderNodeBump'); bump.inputs['Strength'].default_value = .55; bump.inputs['Distance'].default_value = .09; L(yuk, bump.inputs['Height']); L(bev.outputs[0], bump.inputs['Normal'])
    em = n('ShaderNodeEmission', name='EM'); bs = n('ShaderNodeBsdfPrincipled', name='BS'); L(r2.outputs[2], bs.inputs['Base Color']); L(rough, bs.inputs['Roughness']); L(metalv, bs.inputs['Metallic']); L(bump.outputs[0], bs.inputs['Normal'])
    out = n('ShaderNodeOutputMaterial', name='OUT'); L(bs.outputs[0], out.inputs[0]); m['r'] = r2.outputs[2].node.name; m['orm'] = orm.name; img = n('ShaderNodeTexImage', name='IMG'); N.active = img; mal[k] = m; return m

def nesne(bm, m, yer=(0, 0, 0), don=(0, 0, 0), pah=0., seg=2, duz=False):
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = yer; o.rotation_euler = don; me.materials.append(m)
    if pah: b = o.modifiers.new('b', 'BEVEL'); b.width = pah; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .6; b.harden_normals = False
    for p in me.polygons: p.use_smooth = duz or pah > 0
    o['aci'] = 1; parca.append(o); return o
def kutu(x, y, z, a, b, c, m, don=(0, 0, 0), pah=.05, seg=2, ince=1.):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: k = ince if v.co.x > 0 else 1; v.co = Vector((v.co.x * a, v.co.y * b * k, v.co.z * c * (k + 1) / 2))
    return nesne(bm, m, (x, y, z), don, pah, seg)
def kesit(L, m, yer=(0, 0, 0), don=(0, 0, 0), pah=.06): # gövde kesitleri: x, yarı en, alt, üst, köşe, y kayması
    bm = bmesh.new(); H = []
    for x, w, a, u, k, dy in L: H.append([bm.verts.new((x, y + dy, z)) for y, z in ((-w, a + k), (-w, u - k), (-w + k, u), (w - k, u), (w, u - k), (w, a + k), (w - k, a), (-w + k, a))])
    for A, B in zip(H, H[1:]):
        for i in range(8): bm.faces.new((A[i], A[(i + 1) % 8], B[(i + 1) % 8], B[i]))
    bm.faces.new(H[0]); bm.faces.new(H[-1][::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return nesne(bm, m, yer, don, pah)
def donel(P, m, yer, don=(0, 0, 0), seg=20, duz=True): # x ekseni çevresinde döndürülmüş kesit, P: (x, yarıçap)
    bm = bmesh.new(); H = [[bm.verts.new((x, math.cos(i / seg * math.tau) * r, math.sin(i / seg * math.tau) * r)) for i in range(seg)] for x, r in P]
    for A, B in zip(H, H[1:]):
        for i in range(seg): bm.faces.new((A[i], A[(i + 1) % seg], B[(i + 1) % seg], B[i]))
    for h in (H[0], H[-1]):
        if (h[0].co - h[1].co).length > .02: bm.faces.new(h)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return nesne(bm, m, yer, don, 0, 1, duz)
def boru(N_, r, m, seg=8): # noktalardan geçen kıvrık boru
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = max(1, seg // 4); c.resolution_u = 5; s = c.splines.new('BEZIER'); s.bezier_points.add(len(N_) - 1)
    for p, q in zip(s.bezier_points, N_): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); q = bpy.data.objects.new('p', me); sc.collection.objects.link(q); me.materials.clear(); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    parca.append(q)
def levha(N_, z, kal, m, don=(0, 0, 0), yer=(0, 0, 0), pah=.035):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, -kal / 2)) for x, y in N_]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); [setattr(v.co, 'z', kal / 2) for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return nesne(bm, m, (yer[0], yer[1], yer[2] + z), don, pah)
def percin(P, r=.055, m=None):
    for x, y, z in P:
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r * .55, depth=r * .9); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.9], context='FACES_ONLY'); nesne(bm, m or CELIK, (x, y, z + r * .35), duz=True)
def yama(x, y, z, a, b, m, aci=0, eg=(0, 0), per=1): # perçinli saç yama
    kutu(x, y, z, a, b, .07, m, (eg[0], eg[1], aci), .025, 1)
    if per:
        n = max(2, round(a / .42)); k = max(2, round(b / .42)); R = Euler((eg[0], eg[1], aci)).to_matrix(); Q = [(-a / 2 + .1 + (a - .2) * i / (n - 1), s * (b / 2 - .1)) for i in range(n) for s in (1, -1)] + [(s * (a / 2 - .1), -b / 2 + .1 + (b - .2) * i / (k - 1)) for i in range(1, k - 1) for s in (1, -1)]
        percin([tuple(Vector((x, y, z)) + R @ Vector((u, v, .035))) for u, v in Q])

CELIK = malzeme('#77736c', .3, .8, 0, .42); KOYU = malzeme('#2c2b2c', .2, .6, 0, .5); PAS = malzeme('#8a4526', .85, .1, 1); TURUNCU = malzeme('#c4622a', .42); KREM = malzeme('#c2b79c', .4); YESIL = malzeme('#5f7358', .4); MAVI = malzeme('#4d6a7a', .4); SARI = malzeme('#cf9a2c', .35); KIRMIZI = malzeme('#96301f', .45); LASTIK = malzeme('#1b1a1a', 0, 0, 0, .8); BAKIR = malzeme('#b06a35', .2, .85, 0, .35)

# gövde
kesit([(-2.55, .85, -.55, .62, .2, -.05), (-2.2, 1.1, -.72, .78, .25, 0), (.9, 1.12, -.74, .8, .26, 0), (1.7, 1.0, -.68, .72, .28, .02), (2.7, .8, -.55, .5, .24, .06), (3.55, .52, -.4, .22, .18, .1), (3.75, .4, -.3, .1, .12, .1)], TURUNCU, pah=.05)
kutu(-.5, 0, .82, 3.2, .62, .16, KOYU, pah=.04); [kutu(-1.8 + i * .33, 0, .92, .1, .72, .16, CELIK, pah=.02, seg=1) for i in range(9)]  # sırt omurgası
yama(-.55, .72, .84, 1.5, .62, YESIL, .04); yama(.55, -.68, .84, 1.15, .66, KREM, -.07); yama(-1.55, -.66, .83, 1.05, .6, PAS, .05); yama(2.35, .42, .60, .95, .5, KIRMIZI, -.12, (0, .2)); yama(2.55, -.3, .55, .8, .5, MAVI, .1, (0, .22)); yama(-1.75, .7, .82, .7, .55, KREM, -.1)
kutu(3.5, .1, -.05, .5, 1.25, .16, CELIK, (0, .12, 0), .04); kutu(3.62, .1, -.28, .4, 1.0, .12, KOYU, pah=.03)  # tampon
[kutu(3.05, .1 + s * .72, .0, .7, .16, .3, SARI, (0, .1, -s * .18), .04) for s in (1, -1)]
# kokpit
donel([(-1.0, .06), (-.9, .34), (-.6, .55), (-.1, .66), (.4, .6), (.8, .4), (1.02, .08)], malzeme('#18242c', 0, .1, 0, .12), (1.45, 0, .62), seg=20)
for x, r in ((-.55, .59), (.0, .68), (.52, .56)): donel([(-.045, r - .03), (-.045, r + .035), (.045, r + .035), (.045, r - .03)], SARI, (1.45 + x, 0, .62), seg=20, duz=False)
kutu(1.45, 0, 1.28, 1.25, .1, .07, SARI, pah=.02); kutu(1.45, 0, .66, 2.2, 1.42, .2, KREM, pah=.07)
# motorlar
def motor(x, y, z, r, m):
    donel([(1.5 * r, .5 * r), (1.45 * r, .85 * r), (.8 * r, 1.02 * r), (.1 * r, 1.05 * r), (.05 * r, 1.16 * r), (-.08 * r, 1.16 * r), (-.1 * r, 1.0 * r), (-.5 * r, .92 * r), (-1.0 * r, 1.12 * r), (-1.02 * r, 1.02 * r), (-.6 * r, .78 * r), (-.35 * r, .7 * r)], m, (x, y, z), seg=22, duz=False)
    donel([(.62 * r, 1.0 * r), (.62 * r, 1.12 * r), (.42 * r, 1.12 * r), (.42 * r, 1.0 * r)], CELIK, (x, y, z), seg=22, duz=False)
    for i in range(7): a = (i - 3) * .42; kutu(x - .72 * r, y + math.sin(a) * 1.05 * r, z + math.cos(a) * 1.05 * r, .55 * r, .1 * r, .1 * r, KOYU, (-a, 0, 0), .012, 1)
motor(-2.65, .55, 0, .75, KOYU); motor(-2.5, -.75, -.1, .47, BAKIR); kutu(-2.2, .55, .45, .9, 1.0, .5, MAVI, (0, -.15, .05), .08)
# sağlam kanat (sol)
levha([(1.25, .95), (1.0, 1.9), (.45, 3.75), (.15, 4.05), (-1.35, 4.05), (-1.55, 3.7), (-1.75, .95)], -.08, .2, PAS, (.03, 0, 0)); levha([(.75, 1.75), (.38, 3.05), (-.65, 3.1), (-.6, 1.7)], .06, .06, TURUNCU, (.03, 0, 0), pah=.02); levha([(-.75, 1.6), (-.8, 3.55), (-1.4, 3.55), (-1.55, 1.6)], .06, .06, KREM, (.03, 0, 0), pah=.02)
boru([(1.2, 1.0, .12), (.85, 2.2, .16), (.38, 3.9, .18)], .07, CELIK); kutu(-.55, 4.1, 0, 1.9, .16, .4, KIRMIZI, (0, 0, .02), .04); percin([(.62 - i * .2 * .55, 1.95 + i * .27, .21) for i in range(5)] + [(-.7, 1.8 + i * .4, .2) for i in range(5)])
[kutu(-1.7, 1.75 + i * .75, -.02, .34, .6, .1, YESIL, (0, .15, .02), .02) for i in range(3)]
# kırık, yamalı kanat (sağ): iskeleti görünür
R0 = -.16
for x in (.55, -.05, -.65, -1.25): kutu(x - .1, -2.15 - (x * .18), -.03, .09, 2.3 + x * .5, .13, CELIK, (.1, 0, R0), .02, 1)
kutu(.72, -1.95, -.02, .13, 2.05, .17, KOYU, (.1, 0, R0 - .1), .03); kutu(-1.55, -2.1, .0, .13, 2.2, .17, KOYU, (.1, 0, R0 + .05), .03); [kutu(-.45, y, -.03, 2.1, .08, .1, CELIK, (.1, 0, R0), .02, 1) for y in (-1.5, -2.4, -3.05)]
yama(.1, -1.62, .1, 1.35, 1.0, KIRMIZI, R0, (.1, 0)); yama(-1.05, -1.95, .06, .95, 1.35, MAVI, R0 - .06, (.1, 0)); yama(-.35, -2.75, -.02, .95, .8, KREM, .22, (.16, .03)); yama(-1.2, -3.0, -.08, .6, .55, PAS, -.3, (.2, 0))
# yakıt tankı
donel([(-1.38, .1), (-1.32, .34), (-1.15, .5), (-1.0, .54), (1.0, .54), (1.15, .5), (1.32, .34), (1.38, .1)], SARI, (-.95, 1.55, .58), seg=22); [donel([(-.06, .53), (-.06, .6), (.06, .6), (.06, .53)], KOYU, (-.95 + x, 1.55, .58), seg=22, duz=False) for x in (-.65, .65)]; donel([(-.17, .545), (-.17, .557), (.17, .557), (.17, .545)], KIRMIZI, (-.95, 1.55, .58), seg=22, duz=False)
kutu(-.95, 1.55, 1.16, .3, .3, .12, CELIK, pah=.04); [kutu(-.95 + x, 1.25, .3, .14, .8, .5, KOYU, pah=.03) for x in (-.65, .65)]
# borular ve kablolar
boru([(-2.2, -1.0, .5), (-1.2, -1.22, .55), (.2, -1.2, .52), (1.2, -1.05, .45), (1.8, -.85, .3)], .1, BAKIR, 10); boru([(-.2, 1.5, .75), (.35, 1.35, .8), (.55, .95, .72), (.4, .5, .86)], .065, LASTIK); boru([(-1.9, -.45, .8), (-1.4, -.2, 1.05), (-.9, -.35, .92), (-.3, -.42, .9)], .05, LASTIK); boru([(-1.9, -.55, .8), (-1.3, -.95, .95), (-.4, -.95, .86), (.2, -.9, .84)], .045, KIRMIZI); boru([(-2.3, .2, .75), (-1.9, .05, 1.0), (-1.3, .2, .95)], .06, BAKIR)
# silah
kutu(2.0, -1.0, .18, 1.45, .52, .5, KOYU, pah=.06); kutu(1.75, -1.0, .5, .8, .34, .16, CELIK, pah=.03); donel([(-.28, .42), (-.24, .46), (.24, .46), (.28, .42)], YESIL, (1.75, -1.42, .1), (0, 0, math.pi / 2), 16, False)
donel([(-.9, .2), (-.86, .24), (.55, .24), (.6, .2)], CELIK, (3.5, -.75, .1), seg=12, duz=False); [kutu(2.85 + i * .24, -.75, .34, .12, .1, .05, LASTIK, pah=0) for i in range(5)]
donel([(0, .13), (.62, .13), (.64, .2), (.95, .2), (.95, .1), (.8, .09)], KOYU, (3.95, -.75, .1), seg=12, duz=False); kutu(2.6, -.85, .1, .5, .35, .36, CELIK, (0, 0, .2), .05)
# anten, sandık, havalandırma
boru([(-1.95, .42, .8), (-2.0, .42, 1.6), (-2.12, .44, 2.15)], .035, CELIK, 4); donel([(0, .03), (.05, .2), (.16, .38), (.2, .42), (.17, .42), (.09, .22), (.04, .04)], KREM, (-1.3, -.72, 1.1), (0, -1.1, .5), 18); boru([(-1.3, -.72, .8), (-1.3, -.72, 1.12)], .06, KOYU, 4)
kutu(.35, .62, 1.0, .62, .5, .34, malzeme('#6b5a3a', .1), (0, 0, .15), .04); [kutu(.35 + x, .62, 1.0, .06, .54, .38, LASTIK, (0, 0, .15), .01, 1) for x in (-.16, .16)]; kutu(-2.05, -.68, .9, .5, .5, .22, KOYU, (0, 0, .1), .04); [kutu(-2.2 + i * .1, -.68, 1.02, .04, .4, .05, CELIK, (0, .5, .1), 0) for i in range(4)]

# birleştir
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); M = list(mal.values()); yeni = bpy.data.meshes.new('gemi')
for o in parca:
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); me.transform(o.matrix_world); idx = M.index(o.data.materials[0])
    for p in me.polygons: p.material_index = idx
    bm.from_mesh(me)
bmesh.ops.triangulate(bm, faces=bm.faces); bm.normal_update(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.8 or f.calc_area() < 1e-6], context='FACES'); bm.to_mesh(yeni); bm.free(); [bpy.data.objects.remove(o) for o in parca]
G = bpy.data.objects.new('gemi', yeni); sc.collection.objects.link(G); [yeni.materials.append(m) for m in M]; bpy.context.view_layer.objects.active = G; G.select_set(True); yeni.set_sharp_from_angle(angle=.7); print('üçgen', len(yeni.polygons), 'köşe', len(yeni.vertices), flush=True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0025, area_weight=.2); bpy.ops.object.mode_set(mode='OBJECT')
# dokuları pişir
sc.render.bake.margin = 6; sc.render.bake.use_selected_to_active = False; from PIL import Image; import numpy as np; dok = {}
for ad, kaynak, boy, ornek in (('renk', 'r', 1024, 12), ('orm', 'orm', 512, 12), ('normal', None, 1024, 8)):
    img = bpy.data.images.new(ad, boy, boy, float_buffer=True, is_data=True); sc.cycles.samples = ornek
    for m in M:
        nt = m.node_tree; nt.nodes['IMG'].image = img; nt.nodes.active = nt.nodes['IMG']; em = nt.nodes['EM']
        if kaynak: q = nt.nodes[m[kaynak]]; nt.links.new(q.outputs[2] if q.type == 'MIX' else q.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], nt.nodes['OUT'].inputs[0])
        else: nt.links.new(nt.nodes['BS'].outputs[0], nt.nodes['OUT'].inputs[0])
    bpy.ops.object.bake(type='EMIT' if kaynak else 'NORMAL'); a = np.array(img.pixels[:], dtype=np.float32).reshape(boy, boy, 4)[::-1, :, :3]
    if ad == 'renk': a = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055)
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im.save(f'{GECICI}/hurda-{ad}.png'); b = io.BytesIO(); (im if ad != 'normal' else im.resize((768, 768), Image.LANCZOS)).save(b, 'WEBP', quality=82 if ad != 'normal' else 86, method=6); dok[ad] = base64.b64encode(b.getvalue()).decode(); print(ad, len(b.getvalue()) // 1024, 'KB', flush=True)
# geometriyi sıkıştır: konum 16 bit, normal 8 bit, uv 16 bit
uv = yeni.uv_layers.active.data; kose = {}; P, NN, U, I = [], [], [], []; nor = yeni.corner_normals; ol = max(abs(c) for v in yeni.vertices for c in v.co)
for l in yeni.loops:
    v = yeni.vertices[l.vertex_index].co; q = tuple(round(c / ol * 32767) for c in v); w = tuple(round(c * 127) for c in nor[l.index].vector); t = tuple(round(max(0, min(1, c)) * 65535) for c in uv[l.index].uv); k = q + w + t
    if k not in kose: kose[k] = len(P) // 3; P += q; NN += w; U += t
    I.append(kose[k])
print('gönderilen köşe', len(P) // 3, flush=True); b64 = lambda a, t: base64.b64encode(np.array(a, dtype=t).tobytes()).decode()
with open(f'{KOK}/src/model-hurda.js', 'w') as f: f.write('// Blender çıktısı, elle değiştirme. Kaynağı blender/hurda.py\n(globalThis.MODEL3D ||= {}).hurda = ' + json.dumps(dict(olcek=ol, p=b64(P, '<i2'), n=b64(NN, 'i1'), u=b64(U, '<u2'), i=b64(I, '<u2'), **dok)) + ';\n')
