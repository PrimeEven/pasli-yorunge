# Asteroit, hurda, sandık ve füze modelleri. Çalıştır: DOKU=doku python blender/parca.py kaya1 levha sandik ...
# Çıktı filo.py ile aynı biçimde. orm dokusunun kırmızı kanalı kayada parlama, diğerlerinde boya maskesi.
import sys, re, pathlib
ADLAR = sys.argv[1:]; _k = open(pathlib.Path(__file__).with_name('filo.py')).read(); _k = _k[:_k.index('def uret(ad)')].replace('veri = json.load(open(sys.argv[1]))', 'veri = {}'); exec(_k)
TAU = 2 * math.pi
# ---- numpy gürültüsü ----
def kar3(i): i = i.astype(np.int64); h = (i[..., 0] * 374761393 + i[..., 1] * 668265263 + i[..., 2] * 2147483647) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffff) / 65535
def n3(p):
    i = np.floor(p); f = p - i; f = f * f * (3 - 2 * f); s = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): s = s + kar3(i + [a, b, c]) * np.where(a, f[..., 0], 1 - f[..., 0]) * np.where(b, f[..., 1], 1 - f[..., 1]) * np.where(c, f[..., 2], 1 - f[..., 2])
    return s
def fbm(p, o=5): return sum(n3(p * 2.03 ** k + 17.1 * k) * .5 ** (k + 1) for k in range(o))
def kaya_bicim(d, t):
    """Yön -> yarıçap. Düzlem kesikleri, kraterler ve gürültü."""
    rs = np.random.default_rng(t['tohum']); N = rs.normal(size=(t['kesik'], 3)); N /= np.linalg.norm(N, axis=1, keepdims=True); D = rs.uniform(.72, 1.02, t['kesik']); q = np.maximum(d @ N.T, .02); r = 1 / (np.sum(np.exp(-0 + 26 * (q / D)), 1) ** (0)) if 0 else 1 / (np.log(np.sum(np.exp(20 * q / D), 1)) / 20)
    r = np.minimum(r, 1.25); r = r * (1 + t['yumru'] * (fbm(d * 1.6 + t['tohum'], 3) - .44))
    for _ in range(t['krater']):
        c = rs.normal(size=3); c /= np.linalg.norm(c); b = rs.uniform(.1, .46) ** 1.15; a = np.arccos(np.clip(d @ c, -1, 1)) / b; r = r + b * .34 * np.where(a < 1, (a ** 2 - 1) * .8 + .22 * a ** 6, .22 * np.exp(-(a - 1) * 5))
    w = fbm(d * 3.1 + 5, 5) - .47; s = np.abs(fbm(d * 2.4 + 9, 4) - .47); r = r + w * .2 * t['puruz'] - .09 * np.exp(-(s / .022) ** 2) * t['catlak'] + (fbm(d * 11 + 3, 4) - .47) * .06 * t['puruz']; return r
def ag_kur(ad, v, f, m, mi=None):
    e = bpy.data.meshes.new(ad); e.from_pydata([tuple(q) for q in v], [], [tuple(q) for q in f]); o = bpy.data.objects.new(ad, e); bpy.context.collection.objects.link(o); [e.materials.append(q) for q in m]; e.polygons.foreach_set('use_smooth', [True] * len(e.polygons))
    if mi is not None: e.polygons.foreach_set('material_index', mi)
    return o
def ico(n): bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); bm.verts.ensure_lookup_table(); v = np.array([q.co[:] for q in bm.verts]); f = [[q.index for q in g.verts] for g in bm.faces]; bm.free(); return v / np.linalg.norm(v, axis=1, keepdims=True), f
def kaya_mat(tip, t):
    m = bpy.data.materials.new(tip); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; N.clear(); L = nt.links.new
    def n(ty, **k): o = N.new(ty); [setattr(o, a, b) for a, b in k.items()]; return o
    def mt(op, a, b=0.):
        o = n('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)): L(v, o.inputs[i]) if hasattr(v, 'node') else setattr(o.inputs[i], 'default_value', v)
        return o.outputs[0]
    def rm(v, a, b, c=0., d=1.): o = n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); [setattr(o.inputs[i + 1], 'default_value', q) for i, q in enumerate((a, b, c, d))]; L(v, o.inputs[0]); return o.outputs[0]
    def kar(f, a, b, ti='MIX'):
        o = n('ShaderNodeMix', data_type='RGBA', blend_type=ti)
        for i, v in ((0, f), (6, a), (7, b)): L(v, o.inputs[i]) if hasattr(v, 'node') else setattr(o.inputs[i], 'default_value', v)
        return o.outputs[2]
    tc = n('ShaderNodeTexCoord').outputs['Object']
    def gur(s, d=8, r=.62): o = n('ShaderNodeTexNoise'); o.inputs['Scale'].default_value = s; o.inputs['Detail'].default_value = d; o.inputs['Roughness'].default_value = r; L(tc, o.inputs['Vector']); return o.outputs[0]
    g = lambda v: (v, v, v, 1); c4 = lambda h: hexc(h); bump = n('ShaderNodeBump'); bs = n('ShaderNodeBsdfPrincipled', name='BS'); em = n('ShaderNodeEmission', name='EM'); n('ShaderNodeOutputMaterial', name='OUT'); orm = n('ShaderNodeCombineColor'); yer = n('ShaderNodeAttribute', attribute_name='oyuk'); oy = yer.outputs['Fac']
    ao = n('ShaderNodeAmbientOcclusion', samples=12); ao.inputs['Distance'].default_value = .5; a = ao.outputs['AO']
    if tip == 'kaya':
        k1, k2, k3 = gur(1.3), gur(6, 9, .7), gur(26, 5, .6); r = kar(rm(k1, .38, .62), g(.30), g(.46)); r = kar(rm(k2, .52, .68), r, g(.62)); r = kar(rm(k3, .56, .66, 0, .6), r, g(.16)); r = kar(rm(k3, .28, .4, .5, 0), r, g(.7)); q = mt('ADD', .25, mt('MULTIPLY', a, .8)); aoc = n('ShaderNodeCombineColor'); [L(q, aoc.inputs[i]) for i in range(3)]; r = kar(1., r, aoc.outputs[0], 'MULTIPLY'); r = kar(rm(oy, .25, .8, 0, .85), r, g(.045))
        gl = rm(oy, .5, .95) if t.get('parla', 1) else mt('ADD', 0., 0.); L(gl, orm.inputs[0]); L(rm(k2, .3, .7, .95, .72), orm.inputs[1]); L(mt('ADD', 0., .02), orm.inputs[2]); L(mt('ADD', mt('MULTIPLY', k2, .75), mt('MULTIPLY', k3, .45)), bump.inputs['Height']); bump.inputs['Strength'].default_value = .75; bump.inputs['Distance'].default_value = .07
    elif tip == 'buz':
        k1, k2, k3 = gur(1.6), gur(7, 8, .7), gur(3.2, 3); r = kar(rm(k1, .36, .64), c4('4f86a8'), c4('b9dbea')); r = kar(rm(k2, .5, .66), r, c4('f3fbff')); r = kar(rm(k3, .56, .62, 0, .75), r, c4('4a4f58')); r = kar(rm(oy, .2, .8, 0, .8), r, c4('2fa6e0')); q = mt('ADD', .45, mt('MULTIPLY', a, .55)); aoc = n('ShaderNodeCombineColor'); [L(q, aoc.inputs[i]) for i in range(3)]; r = kar(1., r, aoc.outputs[0], 'MULTIPLY')
        L(rm(oy, .4, .95), orm.inputs[0]); L(rm(k2, .35, .65, .18, .6), orm.inputs[1]); L(mt('ADD', 0., .0), orm.inputs[2]); L(mt('ADD', mt('MULTIPLY', k2, .5), k1), bump.inputs['Height']); bump.inputs['Strength'].default_value = .5; bump.inputs['Distance'].default_value = .06
    elif tip == 'altin':
        k2 = gur(5, 8, .7); r = kar(rm(k2, .4, .62), c4('a86a14'), c4('ffcf52')); L(mt('ADD', 0., .12), orm.inputs[0]); L(rm(k2, .35, .65, .22, .5), orm.inputs[1]); L(mt('ADD', 0., 1.), orm.inputs[2]); L(k2, bump.inputs['Height']); bump.inputs['Strength'].default_value = .8; bump.inputs['Distance'].default_value = .05
    else:  # kristal
        k2 = gur(3, 4); lw = n('ShaderNodeSeparateXYZ'); L(tc, lw.inputs[0]); r = kar(rm(k2, .35, .65), c4('3fb6e6'), c4('bff2ff')); L(rm(k2, .3, .7, .35, .8), orm.inputs[0]); L(mt('ADD', 0., .1), orm.inputs[1]); L(mt('ADD', 0., .0), orm.inputs[2]); L(k2, bump.inputs['Height']); bump.inputs['Strength'].default_value = .15; bump.inputs['Distance'].default_value = .03
    L(bump.outputs[0], bs.inputs['Normal']); m['renk'] = r.node.name; m['orm'] = orm.name; N.active = n('ShaderNodeTexImage', name='IMG'); return m
def kristal_ag(c, y, boy, r, donus):  # altıgen, sivri uçlu
    y = Vector(y).normalized(); u = y.orthogonal().normalized(); w = y.cross(u); c = Vector(c); V = []; F = []
    for h, k in ((-.25, .8), (.7, 1.)): V += [c + y * boy * h + (u * math.cos(i * TAU / 6 + donus) + w * math.sin(i * TAU / 6 + donus)) * r * k for i in range(6)]
    V.append(c + y * boy); F = [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)] + [(6 + i, 6 + (i + 1) % 6, 12) for i in range(6)]; return V, F
KAYA = dict(kaya1=dict(tohum=3, kesik=9, yumru=.55, krater=9, puruz=1, catlak=.4), kaya2=dict(tohum=11, kesik=7, yumru=.35, krater=3, puruz=1.2, catlak=1.2), kaya3=dict(tohum=23, kesik=14, yumru=.9, krater=14, puruz=.8, catlak=.7),
  buz=dict(tohum=31, kesik=8, yumru=.4, krater=2, puruz=.7, catlak=1.3, mat='buz'), altin=dict(tohum=5, kesik=9, yumru=.4, krater=3, puruz=1.1, catlak=1, parla=0, ek='altin'), kristal=dict(tohum=8, kesik=8, yumru=.4, krater=2, puruz=1.1, catlak=.8, parla=0, ek='kristal'))
def oyuk(d, t): s = np.abs(fbm(d * 2.4 + 9, 4) - .47); return np.exp(-(s / .017) ** 2) * np.clip((fbm(d * 1.7 + 40, 3) - .36) * 9, 0, 1) * min(1, t['catlak'])
def kaya_yap(ad):
    t = KAYA[ad]; M = [kaya_mat(t.get('mat', 'kaya'), t)] + ([kaya_mat(t['ek'], t)] if 'ek' in t else []); rs = np.random.default_rng(t['tohum'] + 1); EV, EF, son = [], [], []
    for duzey in (7, 4):
        d, f = ico(duzey); v = d * kaya_bicim(d, t)[:, None]; mi = [0] * len(f); o_ = oyuk(d, t)
        if 'ek' in t:
            if not EV:
                for _ in range(9 if t['ek'] == 'kristal' else 26):
                    c = rs.normal(size=3); c /= np.linalg.norm(c); R = kaya_bicim(c[None], t)[0]
                    if t['ek'] == 'kristal':
                        for j in range(4): y = c + rs.normal(size=3) * .42; V, F = kristal_ag(c * R * .93 + rs.normal(size=3) * .07, y, rs.uniform(.45, 1.05), rs.uniform(.09, .19), rs.uniform(0, 1)); EF += [tuple(i + len(EV) for i in q) for q in F]; EV += V
                    else:
                        g, gf = ico(2); s = rs.uniform(.08, .2); g = g * (1 + .5 * (n3(g * 2.6 + rs.uniform(0, 50))[:, None] - .5)) * s * [1, rs.uniform(.6, 1), rs.uniform(.6, 1)] + c * R * .97; EF += [tuple(i + len(EV) for i in q) for q in gf]; EV += g.tolist()
            n0 = len(v); v = np.vstack([v, np.array([list(q) for q in EV])]); f = f + [[i + n0 for i in q] for q in EF]; mi += [1] * len(EF); o_ = np.r_[o_, np.zeros(len(EV))]
        o = ag_kur(ad, v, f, M, mi); a = o.data.attributes.new('oyuk', 'FLOAT', 'POINT'); a.data.foreach_set('value', o_.astype(np.float32)); son.append(o)
        if 'ek' in t and t['ek'] == 'kristal':
            for p in o.data.polygons:
                if p.material_index: p.use_smooth = False
    dus = son[1]; w = dus.modifiers.new('d', 'DECIMATE'); w.ratio = .5 if 'ek' not in t else .62; bpy.context.view_layer.objects.active = dus; bpy.ops.object.modifier_apply(modifier='d'); return son[0], dus
# ---- Metal parçalar ----
class Kur:
    def __init__(s): s.P = []; s.rs = random.Random(7)
    def ekle(s, bm, renk, pah=0): 
        if pah: E = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .7]; E and bmesh.ops.bevel(bm, geom=E, offset=pah, segments=1, affect='EDGES', clamp_overlap=True)
        s.P.append((bm, renk))
    def kutu(s, x, y, z, a, b, c, renk, rot=(0, 0, 0), pah=None): from mathutils import Euler; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((x, y, z)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((a, b, c, 1))); s.ekle(bm, renk, min(a, b, c) * .14 if pah is None else pah)
    def boru(s, P, r, renk, n=8, kap=True):
        P = [Vector(p) for p in P]; bm = bmesh.new(); H = []; u = (P[1] - P[0]).orthogonal().normalized(); r = r if isinstance(r, (list, tuple)) else [r] * len(P)
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = (u - t * u.dot(t)).normalized(); w = t.cross(u); H.append([bm.verts.new(p + (u * math.cos(k * TAU / n) + w * math.sin(k * TAU / n)) * r[i]) for k in range(n)])
        for a, b in zip(H, H[1:]): [bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k])) for k in range(n)]
        if kap: bm.faces.new(H[0][::-1]); bm.faces.new(H[-1])
        s.ekle(bm, renk)
    def levha(s, a, b, nx, ny, egri, kal, renk, tohum, yirt=.3, sil=.0):
        rs = random.Random(tohum); bm = bmesh.new(); G = {}
        for i in range(nx + 1):
            for j in range(ny + 1):
                x, y = (i / nx - .5) * a, (j / ny - .5) * b; k = i in (0, nx) or j in (0, ny); x += rs.uniform(-1, 1) * yirt * a / nx * k; y += rs.uniform(-1, 1) * yirt * b / ny * k; G[i, j] = bm.verts.new((x, y, egri * (1 - (2 * y / b) ** 2) + rs.uniform(-1, 1) * .05 * k))
        for i in range(nx):
            for j in range(ny):
                kenar = i in (0, nx - 1) or j in (0, ny - 1)
                if not (kenar and rs.random() < sil): bm.faces.new((G[i, j], G[i + 1, j], G[i + 1, j + 1], G[i, j + 1]))
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=kal); s.ekle(bm, renk)
def p_levha(k): # gövdeden kopmuş kavisli plaka
    k.levha(4.2, 2.8, 7, 5, .55, .14, '9a5a3c', 4, .35, .45); [k.boru([(x, -1.2, -.05), (x, -.6, .3), (x, .6, .3), (x, 1.2, -.05)], .09, '4a4c50', 6) for x in (-1.2, 0, 1.2)]; k.kutu(.55, .2, .62, .9, .6, .12, '5f7358'); k.kutu(-.8, -.3, .6, .5, .8, .16, '3a3c40'); k.boru([(-1.9, .5, .3), (-2.5, .7, .2), (-2.7, 1.1, .5)], .05, '2a2a2c', 5); k.boru([(1.8, -.3, .3), (2.5, -.5, .1), (2.8, -.2, -.3)], .06, 'b89a4a', 5)
def p_kiris(k): # bükülmüş kafes kiriş
    f = lambda u, a: (u * 2.7, .5 * math.cos(a) + .35 * u * u, .5 * math.sin(a) + .2 * u); U = [-1, -.6, -.2, .2, .6, 1]; A = [.5, .5 + TAU / 3, .5 + 2 * TAU / 3]
    for a in A: k.boru([f(u, a) for u in U], .085, '8a8f94', 6)
    for i, u in enumerate(U):
        for j in range(3):
            k.boru([f(u, A[j]), f(u, A[(j + 1) % 3])], .055, '6a6c70', 5)
            if i < 5: k.boru([f(u, A[j]), f(U[i + 1], A[(j + 1) % 3])], .045, '8f3f24' if (i + j) % 3 else '6a6c70', 5)
    k.kutu(.7, .1, .1, .8, .7, .5, 'b08a3a'); k.boru([(2.6, .6, .5), (3.1, .9, .7), (3.2, 1.2, .3)], .05, '2a2a2c', 5)
def p_tank(k): # ezik yakıt tankı
    k.boru([(-1.75, 0, 0), (-1.65, 0, 0), (-1.4, 0, 0), (-1, 0, 0), (0, .06, -.08), (.9, 0, 0), (1.4, 0, 0), (1.65, 0, 0), (1.75, 0, 0)], [.2, .5, .74, .86, .78, .86, .74, .5, .2], 'c9c2b0', 16)
    for x in (-.95, .85): k.boru([(x - .09, 0, 0), (x + .09, 0, 0)], .92, '4a4c50', 16)
    k.kutu(0, 0, .8, 1.5, .3, .16, '8f3f24'); k.boru([(-1.75, 0, 0), (-2.2, 0, 0)], .13, '6a6c70', 8); k.boru([(1.7, 0, 0), (2.1, .1, .1), (2.3, .5, .3)], .08, 'b89a4a', 6); k.boru([(-.8, .8, .3), (0, .9, .35), (.8, .8, .3)], .06, '2c2d30', 6)
def p_gunes(k): # kırık güneş paneli
    for i in range(4):
        for j in range(2):
            if (i, j) == (3, 1): continue
            k.kutu(-1.8 + i * 1.12, -.6 + j * 1.2, .02 * i, 1.02, 1.1, .07, '1d3f7a', (0, .03 * i, 0)); [k.kutu(-1.8 + i * 1.12, -.6 + j * 1.2 + q, .02 * i + .045, 1., .03, .02, 'b9bcc0', (0, .03 * i, 0), 0) for q in (-.27, .27)]
    [k.kutu(-.15, y, .0, 4.6 if y < 1 else 3.4, .09, .16, 'a8aaac') for y in (-1.22, 0)]; k.kutu(-.7, 1.22, 0, 3.5, .09, .16, 'a8aaac'); k.boru([(-2.4, 0, 0), (-3, .05, .05), (-3.4, .3, .25)], .12, '6a6c70', 7); k.boru([(2, .6, .1), (2.4, .9, .3), (2.3, 1.3, .5)], .04, 'b8432a', 5)
def p_nozul(k): # sökülmüş motor
    U = [i / 6 for i in range(7)]; D = [(-.3 - 1.7 * u, 0, 0) for u in U]; R = [.38 + .72 * u ** .7 for u in U]; k.boru(D + [(D[-1][0] + .02, 0, 0)] + [(-.45 - 1.5 * u, 0, 0) for u in U[::-1]], R + [1.02] + [.3 + .66 * u ** .7 for u in U[::-1]], '5b5049', 18, False)
    k.boru([(-.35, 0, 0), (.3, 0, 0), (.35, 0, 0), (1.2, 0, 0), (1.25, 0, 0), (1.55, 0, 0)], [.45, .45, .62, .62, .4, .4], '8b8d90', 14); [k.boru([(1.1, .6 * math.cos(a), .6 * math.sin(a)), (.4, .8 * math.cos(a), .8 * math.sin(a)), (-.6, .72 * math.cos(a), .72 * math.sin(a)), (-1.1, .86 * math.cos(a), .86 * math.sin(a))], .07, c, 6) for a, c in ((.4, 'b89a4a'), (1.7, '8f3f24'), (3.1, 'b89a4a'), (4.6, '6a6c70'))]; k.kutu(.75, .62, .1, .7, .3, .5, '3a3c40'); k.kutu(1.5, 0, 0, .25, 1.1, .3, '8f3f24')
def p_modul(k): # elektronik modül
    k.kutu(0, 0, 0, 2.2, 1.6, 1.1, '7d8587'); k.kutu(0, 0, .58, 1.9, 1.3, .1, '3a3c40'); [k.kutu(-.7 + i * .35, .1, .66, .2, .9, .14, '9a978c') for i in range(4)]; k.kutu(.75, .3, .7, .34, .5, .24, 'b8432a'); k.kutu(.75, -.35, .68, .34, .34, .18, '2f6f5f'); [k.kutu(x, y, 0, .16, .16, 1.25, '5a4a3a') for x in (-1.08, 1.08) for y in (-.78, .78)]
    k.boru([(1.1, 0, .2), (1.6, .2, .4), (1.9, -.2, .1)], .07, '2a2a2c', 6); k.boru([(1.1, -.3, 0), (1.5, -.6, .1), (1.7, -.9, .5)], .06, 'b89a4a', 6); k.boru([(-1.1, .3, .1), (-1.6, .5, 0), (-1.8, 1., .2)], .06, '8f3f24', 6); k.boru([(-.4, .8, 0), (-.4, 1.3, .1)], .12, '6a6c70', 8)
def p_sandik(k): # yük konteyneri
    k.kutu(0, 0, 0, 2.3, 1.7, 1.5, 'd8d4c8', pah=.08); [k.kutu(x, y, 0, .24, .24, 1.62, '3a3c40', pah=.04) for x in (-1.08, 1.08) for y in (-.78, .78)]
    for z in (.76, -.76): [k.kutu(0, y, z, 2.3, .16, .12, '4a4c50', pah=.02) for y in (-.78, .78)]; [k.kutu(x, 0, z, .16, 1.5, .12, '4a4c50', pah=.02) for x in (-1.08, 1.08)]; k.kutu(0, 0, z * 1.02, 1.3, .9, .1, 'd8d4c8', pah=.03); k.kutu(0, 0, z * 1.1, .7, .16, .08, 'ffffff', pah=0); k.kutu(0, 0, z * 1.1, .16, .5, .08, 'ffffff', pah=0)
    for y in (.88, -.88): [k.kutu(x, y, 0, .5, .1, 1.05, 'bcb8ac', pah=.03) for x in (-.55, .0, .55)]; k.kutu(0, y * 1.05, .3, .3, .12, .26, '2c2d30', pah=.02)
    [k.kutu(x, 0, .1, .1, .9, .7, '55585c', pah=.03) for x in (-1.2, 1.2)]
def p_varil(k): # kafesli iki tank
    for y in (-.5, .5):
        k.boru([(-1.15, y, 0), (-1.1, y, 0), (-.9, y, 0), (.9, y, 0), (1.1, y, 0), (1.15, y, 0)], [.12, .32, .46, .46, .32, .12], 'd8d4c8', 16); [k.boru([(x - .05, y, 0), (x + .05, y, 0)], .5, '4a4c50', 16) for x in (-.55, .55)]; k.boru([(1.1, y, 0), (1.4, y, 0)], .1, 'b89a4a', 8); k.kutu(0, y, .45, .55, .3, .06, 'ffffff', pah=0)
    for z in (-.58, .58): [k.kutu(x, 0, z, .12, 2.1, .1, '3a3c40', pah=.02) for x in (-1, 1)]; [k.kutu(0, y, z, 2.1, .1, .1, '3a3c40', pah=.02) for y in (-1.02, 0, 1.02)]
    [k.kutu(x, y, 0, .12, .12, 1.2, '3a3c40', pah=.02) for x in (-1, 1) for y in (-1.02, 1.02)]; k.boru([(1.4, -.5, 0), (1.5, 0, .05), (1.4, .5, 0)], .06, '8f3f24', 6)
def fuze_(k, g, u, bas, bant, kn=4, son='4a4c50'): # g yarıçap, u yarım boy
    k.boru([(-u, 0, 0), (-u + .1, 0, 0), (u * .45, 0, 0)], [g * .8, g, g], g_ := 'd6d3ca', 14); k.boru([(u * .45, 0, 0), (u * .7, 0, 0), (u * .9, 0, 0), (u, 0, 0)], [g, g * .84, g * .45, g * .1], bas, 14); [k.boru([(x, 0, 0), (x + .16, 0, 0)], g * 1.05, bant, 14) for x in (-u * .55, u * .2)]; k.boru([(-u, 0, 0), (-u - .3, 0, 0)], [g * .5, g * .75], son, 12)
    for i in range(kn): a = i * TAU / kn + .785; c, s_ = math.cos(a), math.sin(a); k.kutu(-u * .72, c * g * 1.75, s_ * g * 1.75, u * .42, g * 1.6, .07, bas, (a, 0, 0), .02); k.kutu(u * .28, c * g * 1.3, s_ * g * 1.3, u * .2, g * .8, .05, '6a6c70', (a, 0, 0), .01)
def p_fuze(k): fuze_(k, .34, 1.7, 'c2401f', '2c2d30')
def p_torpido(k): fuze_(k, .62, 1.9, '7e1f1c', 'd8a53a'); k.boru([(-1.2, .5, .5), (1, .5, .5)], .08, '4a4c50', 6)
def p_nukleer(k): fuze_(k, .8, 1.6, 'e0b52c', '1c1c1e', 4)
def p_tekillik(k):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=.72); k.ekle(bm, '16101f'); 
    for r in ((0, 0), (1.05, 0), (-1.05, 0)): c, s_ = math.cos(r[0]), math.sin(r[0]); k.boru([(math.cos(a) * 1.05, math.sin(a) * 1.05 * c, math.sin(a) * 1.05 * s_) for a in [i * TAU / 20 for i in range(21)]], .11, '8b7fa8', 6, False)
    k.boru([(-1.05, 0, 0), (-1.6, 0, 0)], [.35, .45], '4a4c50', 10); k.boru([(1.0, 0, 0), (1.4, 0, 0)], [.3, .12], '7a3fc0', 10)
METAL = dict(levha=(.65, 384, 1), kiris=(.55, 384, .8), tank=(.55, 384, .7), gunes=(.25, 384, .3), nozul=(.6, 384, .8), modul=(.45, 384, .7), sandik=(.3, 384, .3), varil=(.35, 384, .3), fuze=(.12, 256, 0), torpido=(.15, 256, 0), nukleer=(.12, 256, 0), tekillik=(.05, 256, 0))
def metal_yap(ad):
    pas, boy, d = METAL[ad]; k = Kur(); globals()['p_' + ad](k); V, F, mi, renk = [], [], [], []
    for bm, r in k.P:
        r in renk or renk.append(r); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.verts.ensure_lookup_table(); bm.verts.index_update(); n = len(V); V += [tuple(v.co) for v in bm.verts]
        for f in bm.faces: F.append([v.index + n for v in f.verts]); mi.append(renk.index(r))
        bm.free()
    R = max(abs(c) for v in V for c in v); o = ag_kur(ad, V, F, [malzeme(r, pas, R * 1.3, d) for r in renk], mi); w = o.modifiers.new('t', 'TRIANGULATE'); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='t'); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.shade_auto_smooth(angle=.6); [bpy.ops.object.modifier_apply(modifier=m.name) for m in list(o.modifiers)]; return None, o
def uret(ad):
    t0 = time.time(); random.seed(ad); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.render.threads_mode = 'FIXED'; sc.render.threads = 1; w = bpy.data.worlds.new('w'); sc.world = w
    kaya = ad in KAYA; yuk, G = (kaya_yap if kaya else metal_yap)(ad); boy = 512 if kaya else METAL[ad][1]; me = G.data; bpy.ops.object.select_all(action='DESELECT'); G.select_set(True); bpy.context.view_layer.objects.active = G
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.004, area_weight=.2); bpy.ops.object.mode_set(mode='OBJECT'); sc.render.bake.margin = 5; dok = {}; kb = 0
    M = list(me.materials)
    if kaya: # düşük çokgenin kendi resim malzemesi olur, yüksek olandan pişer
        yer = bpy.data.materials.new('yer'); yer.use_nodes = True; I = yer.node_tree.nodes.new('ShaderNodeTexImage'); yer.node_tree.nodes.active = I; me.materials.clear(); me.materials.append(yer); me.polygons.foreach_set('material_index', [0] * len(me.polygons)); yuk.select_set(True); sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = .06; sc.render.bake.max_ray_distance = .16
    for tur, b, orn, kal in (('renk', boy, 8, 80), ('orm', boy // 2, 6, 76), ('normal', boy, 4, 80)):
        img = bpy.data.images.new(tur, b, b, float_buffer=True, is_data=True); sc.cycles.samples = orn
        if kaya: I.image = img
        for m in M:
            nt = m.node_tree; em = nt.nodes['EM']
            if not kaya: nt.nodes['IMG'].image = img; nt.nodes.active = nt.nodes['IMG']
            if tur != 'normal': q = nt.nodes[m[tur]]; nt.links.new(q.outputs[2] if q.type == 'MIX' else q.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], nt.nodes['OUT'].inputs[0])
            else: nt.links.new(nt.nodes['BS'].outputs[0], nt.nodes['OUT'].inputs[0])
        bpy.ops.object.bake(type='NORMAL' if tur == 'normal' else 'EMIT'); a = np.array(img.pixels[:], dtype=np.float32).reshape(b, b, 4)[::-1, :, :3]
        if tur == 'renk': a = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055)
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im = im.resize((b * 3 // 4,) * 2, Image.LANCZOS) if tur == 'normal' else im; q = io.BytesIO(); im.save(q, 'WEBP', quality=kal, method=6); dok[tur] = base64.b64encode(q.getvalue()).decode(); kb += len(q.getvalue()) // 1024
    uv = me.uv_layers.active.data; kose = {}; V, NN, U, I_ = [], [], [], []; nor = me.corner_normals; ol = max(abs(c) for v in me.vertices for c in v.co); me.calc_loop_triangles()
    for tri in me.loop_triangles:
        for li in tri.loops:
            k = tuple(round(c / ol * 32767) for c in me.vertices[me.loops[li].vertex_index].co) + tuple(round(c * 127) for c in nor[li].vector) + tuple(round(max(0, min(1, c)) * 65535) for c in uv[li].uv)
            if k not in kose: kose[k] = len(V) // 3; V += k[:3]; NN += k[3:6]; U += k[6:]
            I_.append(kose[k])
    b64 = lambda a, t: base64.b64encode(np.array(a, dtype=t).tobytes()).decode()
    with open(f'{KOK}/src/model-p_{ad}.js', 'w') as f: f.write('// Blender çıktısı, elle değiştirme. Kaynağı blender/parca.py\n(globalThis.MODEL3D ||= {}).p_' + ad + ' = ' + json.dumps(dict(olcek=ol, p=b64(V, '<i2'), n=b64(NN, 'i1'), u=b64(U, '<u2'), i=b64(I_, '<u2'), **dok)) + ';\n')
    print(f'{ad} üçgen {len(I_)//3} köşe {len(V)//3} doku {kb}KB süre {time.time()-t0:.0f}sn', flush=True)
for ad in ADLAR or [*KAYA, *METAL]:
    try: uret(ad)
    except Exception as e: import traceback; print('HATA', ad, traceback.format_exc()[-700:], flush=True)
