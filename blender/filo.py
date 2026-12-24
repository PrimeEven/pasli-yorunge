# Oyundaki gemi ve istasyonları pahlı kenar, ek parça ve pişmiş dokuyla yeniden üretir.
# node blender/parcalar.js parca.json && DOKU=klasor python blender/filo.py parca.json serce katir ...
# DOKU klasöründe Poly Haven'dan (CC0) rusty_metal_02 ve metal_plate_02 dokularının 1k jpg dosyaları durmalı.
import bpy, bmesh, math, random, os, sys, json, base64, io, time
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from PIL import Image
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DOKU = os.environ['DOKU']; veri = json.load(open(sys.argv[1]))
# ad: pas miktarı, doku boyu, düzensizlik (0 temiz, 1 hurda)
AYAR = dict(serce=(.3, 768, .3), katir=(.45, 768, .4), atmaca=(.3, 768, .2), kervan=(.45, 768, .5), engerek=(.12, 768, 0), kartal=(.12, 768, 0), muhafiz=(.2, 768, .1), firtina=(.15, 768, 0), hukumdar=(.05, 1024, 0),
  mekik=(.3, 512, .3), yolcu=(.2, 512, .1), yat=(.02, 512, 0), korsan=(.6, 512, .9), reis=(.55, 512, .8), haydut=(.7, 512, 1), asker=(.2, 512, 0), parali=(.25, 512, .1), birlik=(.4, 512, .2), konsor=(.05, 512, 0), kruvaziyer=(.08, 768, 0), kalyon=(.6, 768, .9), dretnot=(.45, 768, .5),
  ist_eski=(.6, 1024, .8), ist_halka=(.3, 1024, .2), ist_kule=(.4, 1024, .4), ist_asker=(.25, 1024, .1), ist_altin=(.03, 1024, 0), ist_kara=(.6, 1024, .8), siginak=(.5, 1024, .7),
  uzayli=(0, 512, 0), uzayli_ana=(0, 768, 0), mafya=(.03, 512, 0), dron_tamir=(.2, 384, .1), dron_savas=(.2, 384, .1), ist_uzayli=(0, 1024, 0), ist_korsan=(.6, 1024, .8), ist_kacak=(.5, 1024, .7),
  kama=(.15, 640, .1), akrep=(.35, 640, .2), boran=(.2, 640, .1), tunc=(.4, 768, .3), hakan=(.08, 768, 0), korvet_vaelis=(0, 512, 0),
  gorzan=(.12, 512, .1), gorzan_ana=(.12, 768, .1), ist_gorzan=(.15, 1024, .1))

def hexc(h): return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)
def malzeme(renk, pas, R, d):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; N.clear(); L = nt.links.new; h = hexc(renk); lum = h[0] * .3 + h[1] * .6 + h[2] * .1
    cam = renk == '101820'; metal = max(h[:3]) - min(h[:3]) < .06 and lum < .3
    def n(t, **kw):
        o = N.new(t); [setattr(o, a, v) for a, v in kw.items()]; return o
    def mat(op, a, b=None, clamp=False):
        o = n('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): o.inputs[i].default_value = v
            else: L(v, o.inputs[i])
        return o.outputs[0]
    def rampa(v, a, b):
        o = n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); o.inputs[1].default_value = a; o.inputs[2].default_value = b; L(v, o.inputs[0]); return o.outputs[0]
    def kar(f, a, b, tip='MIX'):
        o = n('ShaderNodeMix', data_type='RGBA', blend_type=tip)
        if isinstance(f, (int, float)): o.inputs[0].default_value = f
        else: L(f, o.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): o.inputs[i].default_value = v
            else: L(v, o.inputs[i])
        return o.outputs[2]
    tc = n('ShaderNodeTexCoord').outputs['Object']
    def olcek(s):
        o = n('ShaderNodeMapping'); o.inputs['Scale'].default_value = s if isinstance(s, tuple) else (s, s, s); L(tc, o.inputs[0]); return o.outputs[0]
    def gur(s, det=6, r=.62):
        o = n('ShaderNodeTexNoise'); o.inputs['Scale'].default_value = 1; o.inputs['Detail'].default_value = det; o.inputs['Roughness'].default_value = r; L(olcek(s), o.inputs['Vector']); return o.outputs[0]
    def foto(ad, s, renkli=0):
        o = n('ShaderNodeTexImage', projection='BOX', projection_blend=.25); o.image = bpy.data.images.load(f'{DOKU}/{ad}_1k.jpg', check_existing=True); o.image.colorspace_settings.name = 'sRGB' if renkli else 'Non-Color'; L(olcek(s), o.inputs[0]); return o.outputs[0]
    k = 9 / R * (2.2 if R > 14 else 1); geo = n('ShaderNodeNewGeometry'); bev = n('ShaderNodeBevel', samples=6); bev.inputs[0].default_value = .012 * R
    dot = n('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L(bev.outputs[0], dot.inputs[0]); L(geo.outputs['Normal'], dot.inputs[1]); kenar = mat('SUBTRACT', 1., dot.outputs['Value'])
    ao = n('ShaderNodeAmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .09 * R; aov = ao.outputs['AO']; g1 = gur(.55 * k); g2 = gur(2.6 * k, 8, .68); iz = gur((.2 * k, 2.6 * k, 2.6 * k), 5)
    # paneller: her biri biraz farklı tonda, aralarında ince derz
    def panel(s, der):
        o = n('ShaderNodeTexBrick', offset=.37); o.inputs['Scale'].default_value = 1; o.inputs['Color1'].default_value = (0, 0, 0, 1); o.inputs['Color2'].default_value = (1, 1, 1, 1); o.inputs['Mortar'].default_value = (.5, .5, .5, 1); o.inputs['Mortar Size'].default_value = der; o.inputs['Mortar Smooth'].default_value = .2; o.inputs['Brick Width'].default_value = 1.7; o.inputs['Row Height'].default_value = .8; L(olcek(s), o.inputs[0]); return o.outputs[0], o.outputs[1]
    p1, d1 = panel(.3 * k, .007); p2, d2 = panel((.83 * k, .62 * k, .7 * k), .01); derz = mat('MAXIMUM', d1, mat('MULTIPLY', mat('MULTIPLY', d2, .7), rampa(g1, .48, .56)))
    pmet = foto('metal_plate_02_disp', .3 * k); pasr = foto('rusty_metal_02_diff', .28 * k, 1); pasd = foto('rusty_metal_02_disp', .28 * k)
    asin = rampa(mat('ADD', mat('MULTIPLY', kenar, 4.), mat('MULTIPLY', mat('SUBTRACT', g2, .5), 1.6)), .42 - pas * .15, .62 - pas * .12)
    leke = mat('ADD', mat('ADD', mat('MULTIPLY', g1, .5), mat('MULTIPLY', g2, .4)), mat('ADD', mat('MULTIPLY', mat('SUBTRACT', 1., aov), .22), mat('MULTIPLY', mat('SUBTRACT', iz, .5), .3))); leke = mat('ADD', leke, mat('MULTIPLY', mat('SUBTRACT', pasd, .5), .16)); pasm = rampa(leke, .74 - pas * .34, .84 - pas * .34)
    taban = kar(mat('ADD', mat('MULTIPLY', p1, .3), mat('MULTIPLY', mat('MULTIPLY', p2, .3), rampa(g1, .48, .56))), h, tuple(min(1, c * (.5 if lum > .05 else 1.9)) for c in h[:3]) + (1,)); taban = kar(mat('MULTIPLY', rampa(iz, .5, .75), .15 + pas * .5), taban, (.03, .022, .016, 1)); taban = kar(mat('MULTIPLY', derz, .6), taban, (.012, .012, .014, 1))
    r = kar(asin, taban, (.36, .35, .33, 1)); r = kar(pasm, r, kar(1., pasr, (1., .72, .55, 1), 'MULTIPLY')); aoc = n('ShaderNodeCombineColor'); q = mat('ADD', .28, mat('MULTIPLY', aov, .72)); [L(q, aoc.inputs[i]) for i in range(3)]; r = kar(1., r, aoc.outputs[0], 'MULTIPLY')
    metalv = mat('MULTIPLY', mat('MAXIMUM', .75 if metal else .12, mat('MULTIPLY', asin, .85)), mat('SUBTRACT', 1., mat('MULTIPLY', pasm, .85))); rough = mat('ADD', mat('ADD', .34 + pas * .15, mat('MULTIPLY', mat('ADD', g2, mat('MULTIPLY', p2, .3)), .22)), mat('MULTIPLY', pasm, .32), True); maske = mat('MULTIPLY', 0. if metal else 1., mat('MULTIPLY', mat('SUBTRACT', 1., asin), mat('SUBTRACT', 1., pasm)))
    if cam: r = kar(1., (.01, .02, .03, 1), (.01, .02, .03, 1)); metalv = mat('ADD', .1, 0.); rough = mat('ADD', .12, 0.); maske = mat('ADD', 0., 0.)
    orm = n('ShaderNodeCombineColor'); L(maske, orm.inputs[0]); L(rough, orm.inputs[1]); L(metalv, orm.inputs[2])
    yuk = mat('ADD', mat('MULTIPLY', derz, -.9), mat('MULTIPLY', pmet, .16)); yuk = mat('ADD', yuk, mat('MULTIPLY', pasm, mat('SUBTRACT', mat('MULTIPLY', pasd, .7), .5))); yuk = mat('ADD', yuk, mat('MULTIPLY', g1, .4 + d)); bump = n('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0. if cam else .6; bump.inputs['Distance'].default_value = .009 * R; L(yuk, bump.inputs['Height']); L(bev.outputs[0], bump.inputs['Normal'])
    em = n('ShaderNodeEmission', name='EM'); bs = n('ShaderNodeBsdfPrincipled', name='BS'); L(bump.outputs[0], bs.inputs['Normal']); n('ShaderNodeOutputMaterial', name='OUT'); m['renk'] = r.node.name; m['orm'] = orm.name; N.active = n('ShaderNodeTexImage', name='IMG'); return m

def uret(ad):
    t0 = time.time(); pas, boy, d = AYAR[ad]; random.seed(ad); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('CEKIRDEK', 4))
    P = veri[ad]; tum = np.concatenate([np.array(p[1]) for p in P]).reshape(-1, 3); R = float(np.abs(tum[:, :2]).max()); renkler = []; son = bmesh.new()
    def rn(h):
        if h not in renkler: renkler.append(h)
        return renkler.index(h)
    def kat(bm, renk, pah):
        if pah:
            E = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .7]
            if E: bmesh.ops.bevel(bm, geom=E, offset=pah, segments=1, affect='EDGES', clamp_overlap=True)
        i = rn(renk)
        for f in bm.faces: f.material_index = i; f.smooth = True
        me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); son.from_mesh(me); bpy.data.meshes.remove(me)
    for h, p in P:
        a = np.array(p).reshape(-1, 3); bm = bmesh.new()
        for i in range(0, len(a), 3):
            try: bm.faces.new([bm.verts.new(a[i + j]) for j in range(3)])
            except ValueError: pass
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0015); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.0005); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.dissolve_limit(bm, angle_limit=.03, verts=bm.verts, edges=bm.edges)
        b = np.sort(a.max(0) - a.min(0)); kat(bm, h, min(max(b[0], .02) * .16, .011 * R))
    # ek parçalar: üstteki düz yüzeylere kapak, ızgara, boru, sandık
    son.faces.ensure_lookup_table(); bvh = BVHTree.FromBMesh(son); mats = [f.material_index for f in son.faces]; dolu = []; adet = 0; hedef = 0 if ad.startswith('uzayli') or ad in ('ist_uzayli', 'korvet_vaelis') else 6 if ad.startswith('dron') else 44 if ad.startswith('ist') or R > 14 else 15; iz = .05 * R
    def isin(x, y):
        h = bvh.ray_cast(Vector((x, y, 99)), Vector((0, 0, -1))); return h if h[0] is not None and h[1].z > .97 else None
    def kut(x, y, z, a, b, c, renk, aci):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((x, y, z + c / 2)) @ Matrix.Rotation(aci, 4, 'Z') @ Matrix.Diagonal((a, b, c, 1))); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -.9], context='FACES_ONLY'); kat(bm, renk, min(a, b, c) * .22)
    def ton(h, k): return ''.join('%02x' % max(8, min(250, round(int(h[i:i+2], 16) * k))) for i in (0, 2, 4))
    HUR = ['8f3f24', '5f7358', '4d6a7a', 'b89a4a', '9a978c', '6b5a3a']
    for _ in range(2500):
        if adet >= hedef: break
        x, y = round(random.uniform(-R, R) / iz) * iz, round(random.uniform(0, R) / iz) * iz; h = isin(x, y)
        if not h: continue
        a, b = random.uniform(.07, .22) * R, random.uniform(.045, .11) * R; r = math.hypot(a, b) / 2; aci = random.gauss(0, .12) * d; cx = [isin(x + s * a / 2, y + t * b / 2) for s in (1, -1) for t in (1, -1)]
        if any(c is None or abs(c[0].z - h[0].z) > .004 * R for c in cx) or any(math.hypot(x - q[0], y - q[1]) < r + q[2] for q in dolu) or y < b / 2 and y > .02 * R: continue
        dolu.append((x, y, r)); adet += 1; tip = random.random(); taban = renkler[mats[h[2]]]
        if taban == '101820': continue
        kac = [1] if y < .02 * R else [1, -1]
        for s in kac:
            g = isin(x, y * s)
            if not g or abs(g[0].z - h[0].z) > .01 * R: continue
            z = h[0].z; Y = y * s; u = .012 * R
            if tip < .4: kut(x, Y, z, a, b, u * .7, random.choice(HUR) if random.random() < d * .7 else ton(taban, random.choice((.72, .85, 1.22))), aci)
            elif tip < .6:
                kut(x, Y, z, a, b, u * .7, '2c2d30', aci); n_ = 5
                for i in range(n_): kut(x + (i - (n_ - 1) / 2) * a / n_ * .85, Y, z + u * .6, a / n_ * .35, b * .8, u * .7, '6a6c70', aci)
            elif tip < .75: kut(x, Y, z, a, b * .16, u * 1.6, '55585c', aci); kut(x, Y + b * .28, z, a * .8, b * .12, u * 1.3, '8a5a34' if d > .3 else '6a6c70', aci)
            elif tip < .9: kut(x, Y, z, a * .6, b * .7, u * 2.4, ton(taban, .7), aci); kut(x, Y, z + u * 2.3, a * .4, b * .45, u * .8, '3a3c40', aci)
            else:
                bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=b * .5, radius2=b * .42, depth=u * 1.6, matrix=Matrix.Translation((x, Y, z + u * .8))); kat(bm, ton(taban, .8), 0)
    bmesh.ops.triangulate(son, faces=son.faces); son.normal_update(); bmesh.ops.delete(son, geom=[f for f in son.faces if f.normal.z < -.8 or f.calc_area() < 1e-7 * R * R], context='FACES')
    me = bpy.data.meshes.new('gemi'); son.to_mesh(me); son.free(); G = bpy.data.objects.new('gemi', me); sc.collection.objects.link(G); M = [malzeme(h, pas, R, d) for h in renkler]; [me.materials.append(m) for m in M]; bpy.context.view_layer.objects.active = G; G.select_set(True); me.set_sharp_from_angle(angle=.95)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.002, area_weight=.2); bpy.ops.object.mode_set(mode='OBJECT'); sc.render.bake.margin = 5; dok = {}; kb = 0
    for tur, b, orn, kal in (('renk', boy, 6, 80), ('orm', boy // 2, 6, 78), ('normal', boy, 5, 82)):
        img = bpy.data.images.new(tur, b, b, float_buffer=True, is_data=True); sc.cycles.samples = orn
        for m in M:
            nt = m.node_tree; nt.nodes['IMG'].image = img; nt.nodes.active = nt.nodes['IMG']; em = nt.nodes['EM']
            if tur != 'normal': q = nt.nodes[m[tur]]; nt.links.new(q.outputs[2] if q.type == 'MIX' else q.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], nt.nodes['OUT'].inputs[0])
            else: nt.links.new(nt.nodes['BS'].outputs[0], nt.nodes['OUT'].inputs[0])
        bpy.ops.object.bake(type='NORMAL' if tur == 'normal' else 'EMIT'); a = np.array(img.pixels[:], dtype=np.float32).reshape(b, b, 4)[::-1, :, :3]
        if tur == 'renk': a = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055)
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im = im.resize((b * 3 // 4,) * 2, Image.LANCZOS) if tur == 'normal' else im; q = io.BytesIO(); im.save(q, 'WEBP', quality=kal, method=6); dok[tur] = base64.b64encode(q.getvalue()).decode(); kb += len(q.getvalue()) // 1024
    uv = me.uv_layers.active.data; kose = {}; V, NN, U, I = [], [], [], []; nor = me.corner_normals; ol = max(abs(c) for v in me.vertices for c in v.co)
    for l in me.loops:
        k = tuple(round(c / ol * 32767) for c in me.vertices[l.vertex_index].co) + tuple(round(c * 127) for c in nor[l.index].vector) + tuple(round(max(0, min(1, c)) * 65535) for c in uv[l.index].uv)
        if k not in kose: kose[k] = len(V) // 3; V += k[:3]; NN += k[3:6]; U += k[6:]
        I.append(kose[k])
    assert len(V) // 3 < 65536; b64 = lambda a, t: base64.b64encode(np.array(a, dtype=t).tobytes()).decode()
    with open(f'{KOK}/src/model-{ad}.js', 'w') as f: f.write('// Blender çıktısı, elle değiştirme. Kaynağı blender/filo.py\n(globalThis.MODEL3D ||= {}).' + ad + ' = ' + json.dumps(dict(olcek=ol, p=b64(V, '<i2'), n=b64(NN, 'i1'), u=b64(U, '<u2'), i=b64(I, '<u2'), **dok)) + ';\n')
    print(f'{ad} R {R:.1f} ek {adet} üçgen {len(me.polygons)} köşe {len(V)//3} doku {kb}KB süre {time.time()-t0:.0f}sn', flush=True)
for ad in sys.argv[2:]:
    try: uret(ad)
    except Exception as e: print('HATA', ad, repr(e), flush=True)
