"""Buduje poziom /Game/Maps/Resort_Foto z eksportu sceny (UE 5.9).

1. python Scripts/eksport_do_unreala.py C:/UnrealProjects/HotelSimulator/Import
2. UnrealEditor-Cmd <projekt>.uproject -ExecutePythonScript="<repo>/Scripts/buduj_resort.py"

Skrypt można powtarzać: podmienia assety w /Game/Resort i aktorów "RS_*" na tym poziomie.
Układ: X = wschód, Y = południe, Z = góra, centymetry.
"""
import json
import os

import unreal

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.abspath(unreal.Paths.project_dir()), 'Import')
TEX_SRC = os.path.join(REPO, 'Web', 'assets', 'tex')
ROOT = '/Game/Resort'
LEVEL = '/Game/Maps/Resort_Foto'
lib = unreal.MaterialEditingLibrary
ealib = unreal.EditorAssetLibrary
tools = unreal.AssetToolsHelpers.get_asset_tools()
MP = unreal.MaterialProperty
problems = []
MOVER_ACTORS = {}      # id ruchomej części windy -> aktorzy (po jednym na materiał)
FPS = 30

with open(os.path.join(SRC, 'scene.json'), encoding='utf-8') as f:
    SCENE = json.load(f)
# przezroczyste i drobne rzeczy, przez które gracz ma przechodzić
NO_COLLISION = {'leafGeo', 'bushGeo', 'deadLeaf', 'frond', 'paddle', 'fan', 'leaves', 'skirt', 'nut', 'fabric', 'curtain',
                'panelCream', 'lamp', 'woda_laguna', 'woda_basen', 'woda_aquapark'}
# kolory skorygowane do zdjęć 05, 08 i 12
TINT = {'oakClad': (2.3, 1.85, 1.35), 'beam': (1.8, 1.35, 0.95), 'hallWood': (2.0, 1.65, 1.25), 'crownshaft': (0.12, 0.2, 0.07), 'thatchDark': (0.27, 0.21, 0.15), 'lagoonFloor': (1.7, 1.75, 1.7), 'paddle': (0.85, 0.62, 0.6), 'fan': (0.8, 0.8, 0.7), 'beach': (1.5, 1.45, 1.3), 'terracotta': (1.75, 2.3, 2.3), 'roof': (0.30, 0.25, 0.22), 'royalTrunk': (1.15, 1.15, 1.12), 'plaster': (1, 1, 1), 'plasterDS': (1, 1, 1)}
# rozległe płaszczyzny: ich pole odległości jest zbyt grube i zasłania niebo w Lumenie
FLAT = {'grassOut', 'terracotta', 'lawn', 'plaza', 'beach', 'ground', 'lagoonFloor', 'crazy', 'terraceTile', 'hallWood'}
TRANSLUCENT = {'glass', 'railGlass', 'curtain', 'panelCream'}


def import_files(files, dest):
    tasks = []
    for path, name in files:
        t = unreal.AssetImportTask()
        t.filename, t.destination_path, t.destination_name = path, dest, name
        t.automated = t.replace_existing = True
        t.save = False
        tasks.append(t)
    tools.import_asset_tasks(tasks)


def import_textures():
    files, dest = [], ROOT + '/Textures'
    used = sorted({m['tex'] for m in SCENE['materials'].values() if m['tex']})
    for tex in used:
        for kind in ('diff', 'nor', 'rough', 'ao'):
            files.append((os.path.join(TEX_SRC, tex, kind + '.jpg'), 'T_{}_{}'.format(tex, kind)))
    for fn in sorted(os.listdir(SRC)):
        if fn.endswith('.png') and not fn.startswith('podglad_'):
            files.append((os.path.join(SRC, fn), fn[:-4]))
    import_files(files, dest)
    result = {}
    for _, name in files:
        t = unreal.load_asset('{}/{}'.format(dest, name))
        if t is None:
            problems.append('brak tekstury ' + name)
            continue
        if name.endswith('_nor') or name == 'T_water_n':
            t.set_editor_property('srgb', False)
            t.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_NORMALMAP)
            t.set_editor_property('flip_green_channel', True)   # źródła w układzie OpenGL
        elif name.endswith(('_rough', '_ao', '_a')) or name == 'T_caustics':
            t.set_editor_property('srgb', False)
            t.set_editor_property('compression_settings', unreal.TextureCompressionSettings.TC_MASKS)
        ealib.save_loaded_asset(t)
        result[name] = t
    return result


class Graph:
    def __init__(self, name):
        path = '{}/Materials/M_{}'.format(ROOT, name)
        self.mat = unreal.load_asset(path) if ealib.does_asset_exist(path) else \
            tools.create_asset('M_' + name, ROOT + '/Materials', unreal.Material, unreal.MaterialFactoryNew())
        lib.delete_all_material_expressions(self.mat)
        self.y = 0

    def node(self, cls, **props):
        self.y += 120
        n = lib.create_material_expression(self.mat, getattr(unreal, 'MaterialExpression' + cls), -600, self.y)
        for k, v in props.items():
            n.set_editor_property(k, v)
        return n

    def link(self, a, b, pin='', out=''):
        if not lib.connect_material_expressions(a, out, b, pin):
            problems.append('{}: nie połączono {} -> {}.{}'.format(self.mat.get_name(), a.get_name(), b.get_name(), pin))
        return b

    def out(self, a, prop, out=''):
        if not lib.connect_material_property(a, out, prop):
            problems.append('{}: nie połączono {}'.format(self.mat.get_name(), prop))

    def num(self, v):
        return self.node('Constant', r=float(v))

    def rgb(self, c):
        return self.node('Constant3Vector', constant=unreal.LinearColor(c[0], c[1], c[2], 1))

    def op(self, cls, a, b):
        n = self.node(cls)
        self.link(a, n, 'A')
        self.link(b, n, 'B')
        return n

    def tex(self, t, uv=None, kind='COLOR'):
        n = self.node('TextureSample', texture=t, sampler_type=getattr(unreal.MaterialSamplerType, 'SAMPLERTYPE_' + kind))
        if uv:
            self.link(uv, n, 'UVs')
        return n

    def world_uv(self, meters, speed=(0, 0)):
        mask = self.node('ComponentMask', r=True, g=True, b=False, a=False)
        self.link(self.node('WorldPosition'), mask)
        uv = self.op('Multiply', mask, self.num(0.01 / meters))
        if speed != (0, 0):
            pan = self.node('Panner', speed_x=speed[0], speed_y=speed[1])
            self.link(uv, pan, 'Coordinate')
            return pan
        return uv

    def finish(self):
        lib.recompile_material(self.mat)
        ealib.save_loaded_asset(self.mat)
        return self.mat


def make_water(name, T):
    g = Graph(name)
    g.mat.set_editor_property('blend_mode', unreal.BlendMode.BLEND_OPAQUE)
    n1 = g.tex(T['T_water_n'], g.world_uv(2.3, (0.020, 0.013)), 'NORMAL')
    n2 = g.tex(T['T_water_n'], g.world_uv(0.85, (-0.035, 0.028)), 'NORMAL')
    flat = g.node('LinearInterpolate', const_alpha=0.018)
    g.link(g.rgb((0, 0, 1)), flat, 'A')
    g.link(g.op('Add', n1, n2), flat, 'B')
    norm = g.node('Normalize')
    g.link(flat, norm)
    g.out(norm, MP.MP_NORMAL)
    g.out(g.rgb((0, 0, 0)), MP.MP_BASE_COLOR)
    g.out(g.num(0.03), MP.MP_ROUGHNESS)
    g.out(g.num(0.255), MP.MP_SPECULAR)
    g.out(g.num(0.0), MP.MP_OPACITY)      # 0 = woda, 1 (domyślne) = nieprzezroczysta powierzchnia
    # współczynniki na metr; zielonkawy turkus ze zdjęć 08 i 12
    scatter, absorb = {'woda_aquapark': ((0.02, 0.10, 0.20), (0.5, 0.10, 0.03))}.get(
        name, ((0.06, 0.125, 0.10), (0.34, 0.06, 0.10)))
    w = g.node('SingleLayerWaterMaterialOutput')
    pins = [str(p) for p in lib.get_material_expression_input_names(w)]
    for want, value in (('scattering', scatter), ('absorption', absorb)):
        pin = next((p for p in pins if p.lower().startswith(want)), None)
        if pin is None:
            problems.append('woda: brak wejścia {} w {}'.format(want, pins))
            continue
        g.link(g.rgb([v / 100 for v in value]), w, pin)
    # dopiero teraz: bez węzła wyjściowego wody ten model cieniowania się nie kompiluje
    g.mat.set_editor_property('shading_model', unreal.MaterialShadingModel.MSM_SINGLE_LAYER_WATER)
    return g.finish()


def make_material(name, d, T):
    if name.startswith('woda_'):
        return make_water(name, T)
    g = Graph(name)
    m = g.mat
    foliage = d['canvas'] and d['wind'] > 0
    m.set_editor_property('two_sided', bool(d['twoSided']))
    m.set_editor_property('used_with_instanced_static_meshes', True)
    if name not in TRANSLUCENT:
        m.set_editor_property('used_with_nanite', True)
    color = g.rgb(TINT.get(name, d['color']))
    rough = g.num(d['rough'])
    if d['tex']:
        uv = g.node('TextureCoordinate', u_tiling=1 / d['meters'], v_tiling=1 / d['meters'])
        ao = g.tex(T['T_{}_ao'.format(d['tex'])], uv, 'MASKS')
        g.out(ao, MP.MP_AMBIENT_OCCLUSION, 'R')
        diff = g.tex(T['T_{}_diff'.format(d['tex'])], uv)
        if name.startswith('plaster'):      # gładki, ciepło biały tynk ze zdj. 12; tekstura tylko delikatnie
            paint = g.node('LinearInterpolate', const_alpha=0.88)
            g.link(diff, paint, 'A')
            g.link(g.rgb((0.70, 0.665, 0.60)), paint, 'B')
            diff = paint
        color = g.op('Multiply', diff, color)
        # delikatna zmienność w dużej skali, żeby nie było widać powtarzania tekstury
        big = g.tex(T['T_sand_03_rough'], g.world_uv(23.0), 'MASKS')
        var = g.node('LinearInterpolate', const_a=0.88, const_b=1.1)
        g.link(big, var, 'Alpha', 'R')
        color = g.op('Multiply', color, var)
        r = g.node('Multiply')
        g.link(g.tex(T['T_{}_rough'.format(d['tex'])], uv, 'MASKS'), r, 'A', 'R')
        g.link(rough, r, 'B')
        rough = r
        g.out(g.tex(T['T_{}_nor'.format(d['tex'])], uv, 'NORMAL'), MP.MP_NORMAL)
    elif d['canvas']:
        color = g.op('Multiply', g.tex(T['T_{}_c'.format(name)]), color)
        if d['masked']:
            m.set_editor_property('blend_mode', unreal.BlendMode.BLEND_MASKED)
            m.set_editor_property('opacity_mask_clip_value', 0.4)
            g.out(g.tex(T['T_{}_a'.format(name)], None, 'MASKS'), MP.MP_OPACITY_MASK, 'R')
    if foliage:
        g.out(g.num(0.08), MP.MP_SPECULAR)
        rough = g.num(0.85)
        vary = g.node('LinearInterpolate', const_a=0.45, const_b=0.85)
        g.link(g.node('PerInstanceRandom'), vary, 'Alpha')
        color = g.op('Multiply', color, vary)
        m.set_editor_property('shading_model', unreal.MaterialShadingModel.MSM_TWO_SIDED_FOLIAGE)
        g.out(g.op('Multiply', color, g.rgb((0.35, 0.45, 0.12))), MP.MP_SUBSURFACE_COLOR)
    if d['caustics']:
        c1 = g.tex(T['T_caustics'], g.world_uv(2.4, (0.030, 0.014)), 'MASKS')
        c2 = g.tex(T['T_caustics'], g.world_uv(1.9, (-0.022, 0.027)), 'MASKS')
        low = g.node('Add')      # suma: widać całe linie, nie tylko ich przecięcia
        g.link(c1, low, 'A', 'R')
        g.link(c2, low, 'B', 'R')
        boost = g.op('Add', g.op('Multiply', low, g.num(2.0)), g.num(0.2))
        color = g.op('Multiply', color, boost)
    if name in TRANSLUCENT:
        m.set_editor_property('blend_mode', unreal.BlendMode.BLEND_TRANSLUCENT)
        m.set_editor_property('translucency_lighting_mode', unreal.TranslucencyLightingMode.TLM_SURFACE_PER_PIXEL_LIGHTING)
        g.out(g.num(d['opacity']), MP.MP_OPACITY)
    g.out(color, MP.MP_BASE_COLOR)
    g.out(rough, MP.MP_ROUGHNESS)
    if d['metal']:
        g.out(g.num(d['metal']), MP.MP_METALLIC)
    if d['emissive'] and max(d['emissive']) > 0:
        g.out(g.rgb([v * (3 if max(d['emissive']) > 1 else 0.6) for v in d['emissive']]), MP.MP_EMISSIVE_COLOR)
    return g.finish()


def import_meshes(materials):
    dest = ROOT + '/Meshes'
    import_files([(os.path.join(SRC, 'resort.glb'), '')], dest)
    reg = unreal.AssetRegistryHelpers.get_asset_registry()
    reg.scan_paths_synchronous([dest], True)
    editor = unreal.get_editor_subsystem(unreal.StaticMeshEditorSubsystem)
    meshes = {}
    for data in reg.get_assets_by_path(dest, recursive=True):
        obj = data.get_asset()
        if not isinstance(obj, unreal.StaticMesh):
            continue
        name = str(data.asset_name)
        mat = name.split('_', 1)[1]
        meshes[name] = obj
        if name not in {p['name'] for p in SCENE['meshes']}:
            continue
        obj.set_material(0, materials[mat])
        obj.get_editor_property('body_setup').set_editor_property(
            'collision_trace_flag', unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
        if mat not in TRANSLUCENT and not mat.startswith('woda_'):
            nan = obj.get_editor_property('nanite_settings')
            nan.set_editor_property('enabled', True)
            if mat in ('leafGeo', 'bushGeo', 'deadLeaf'):
                nan.set_editor_property('shape_preservation', unreal.NaniteShapePreservation.PRESERVE_AREA)
            if mat not in NO_COLLISION:      # kolizja liczy się z siatki zastępczej Nanite; uproszczona gubi krawędzie podłóg (dziura przy schodach)
                nan.set_editor_property('fallback_target', unreal.NaniteFallbackTarget.PERCENT_TRIANGLES)
                nan.set_editor_property('fallback_percent_triangles', 1.0)
            editor.set_nanite_settings(obj, nan, True)
        ealib.save_loaded_asset(obj)
    return meshes


def setup_component(comp, part):
    if part['mat'] in FLAT or part['mat'].startswith('woda_'):
        comp.set_editor_property('affect_distance_field_lighting', False)
    if part['mat'] in NO_COLLISION:
        comp.set_editor_property('use_default_collision', False) if isinstance(comp, unreal.StaticMeshComponent) else None
        comp.set_collision_profile_name('NoCollision')     # samo set_collision_enabled nie zapisuje się w poziomie
    if part['mat'] in TRANSLUCENT or part['mat'].startswith('woda_'):
        comp.set_editor_property('cast_shadow', False)


def place(meshes):
    actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    sds = unreal.get_engine_subsystem(unreal.SubobjectDataSubsystem)
    count = 0
    for i, part in enumerate(SCENE['meshes']):
        mesh = meshes.get(part['name'])
        if mesh is None:
            problems.append('brak siatki ' + part['name'])
            continue
        if part.get('mover'):        # kabina albo skrzydło drzwi windy: ruchomy aktor w punkcie obrotu, animuje go LS_Windy
            x, y, z = part['instances'][0][:3]
            act = actors.spawn_actor_from_class(unreal.StaticMeshActor, unreal.Vector(x * 100, y * 100, z * 100))
            act.set_actor_label('RS_LIFT_{}_{}'.format(part['mover'], part['mat']))
            act.set_folder_path('Resort/Windy')
            comp = act.static_mesh_component
            comp.set_mobility(unreal.ComponentMobility.MOVABLE)
            comp.set_static_mesh(mesh)
            setup_component(comp, part)
            MOVER_ACTORS.setdefault(part['mover'], []).append(act)
            count += 1
            continue
        act = actors.spawn_actor_from_class(unreal.StaticMeshActor, unreal.Vector(0, 0, 0))
        act.set_actor_label('RS_{:03d}_{}'.format(i, part['mat']))
        act.set_folder_path('Resort/' + part['mat'])
        if part['instances'] is None:
            act.static_mesh_component.set_static_mesh(mesh)
            setup_component(act.static_mesh_component, part)
            count += 1
            continue
        handles = sds.k2_gather_subobject_data_for_instance(act)
        params = unreal.AddNewSubobjectParams(parent_handle=handles[0], new_class=unreal.InstancedStaticMeshComponent)
        handle, reason = sds.add_new_subobject(params)
        comp = unreal.SubobjectDataBlueprintFunctionLibrary.get_associated_object(
            sds.k2_find_subobject_data_from_handle(handle))
        if comp is None:
            problems.append('{}: brak komponentu instancji: {}'.format(part['name'], reason))
            continue
        comp.set_static_mesh(mesh)
        xf = [unreal.Transform(unreal.Vector(x * 100, y * 100, z * 100), unreal.Rotator(pitch=0, yaw=yaw, roll=0),
                               unreal.Vector(sx, sz, sy)) for x, y, z, yaw, sx, sz, sy in part['instances']]
        comp.add_instances(xf, False, True)
        setup_component(comp, part)
        if comp.get_instance_count() != len(xf):
            problems.append('{}: instancji {} zamiast {}'.format(part['name'], comp.get_instance_count(), len(xf)))
        count += len(xf)
    return count


def channels_of(section):
    for get in (lambda s: s.get_all_channels(),
                lambda s: unreal.MovieSceneSectionExtensions.get_all_channels(s),
                lambda s: s.get_channels_by_type(unreal.MovieSceneScriptingDoubleChannel)):
        try:
            ch = list(get(section))
            if len(ch) >= 9:
                return ch
        except Exception:
            pass
    return []


def windy_na_przyciski():
    """Aktor RS_ENV_Windy klasy AWindyResort (Unreal/Source): windy jeżdżą na wezwanie i na wybrane piętro."""
    actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    mgr = actors.spawn_actor_from_class(unreal.WindyResort, unreal.Vector(0, 0, 0))
    mgr.set_actor_label('RS_ENV_Windy')
    mgr.set_folder_path('Otoczenie')
    V = lambda x, y, z: unreal.Vector(x * 100, -y * 100, z * 100)
    out = []
    for L in SCENE['lifts']:
        w = unreal.Winda()
        cab = MOVER_ACTORS.get(L['cab'], [])
        if not cab:
            problems.append('windy: brak kabiny ' + L['cab'])
            continue
        doors, lv, mv = [], [], []
        for d in L['doors']:
            for a in MOVER_ACTORS.get(d['id'], []):
                doors.append(a)
                lv.append(d['lv'])
                mv.append(V(d['open'][0], d['open'][1], 0))
        for k, v in (('nazwa', L['id']), ('kabina', cab), ('drzwi', doors), ('drzwi_przystanek', lv), ('drzwi_ruch', mv),
                     ('poziomy', [z * 100 for z in L['levels']]), ('nazwy', L['names']),
                     ('przyciski_kabiny', [V(*b) for b in L['cabButtons']]), ('przywolania', [V(*b) for b in L['callButtons']]),
                     ('os', V(L['axis'][0], L['axis'][1], 0)), ('przod', unreal.Vector(L['fwd'][0], -L['fwd'][1], 0))):
            w.set_editor_property(k, v)
        out.append(w)
    mgr.set_editor_property('windy', out)
    unreal.log('RESORT: windy na przyciski: {}'.format(len(out)))
    return len(out)


def windy():
    """Sekwencja LS_Windy: kabiny i drzwi przystanków jeżdżą liniowo według rozkładu z scene.json 'movers', w pętli."""
    movers = SCENE.get('movers', [])
    if not movers:
        return 0
    path = ROOT + '/LS_Windy'
    if ealib.does_asset_exist(path):
        ealib.delete_asset(path)
    if hasattr(unreal, 'WindyResort') and SCENE.get('lifts'):
        return windy_na_przyciski()
    unreal.log_warning('RESORT: brak klasy WindyResort (Scripts/kompiluj_kod.py) – windy jeżdżą w kółko według rozkładu')
    seq = tools.create_asset('LS_Windy', ROOT, unreal.LevelSequence, unreal.LevelSequenceFactoryNew())
    seq.set_display_rate(unreal.FrameRate(FPS, 1))
    per = max(m['period'] for m in movers)
    if any(abs(m['period'] - per) > 0.01 for m in movers):
        problems.append('windy: różne okresy rozkładu, sekwencja ma {} s'.format(per))
    end = int(round(per * FPS))
    seq.set_playback_start(0)
    seq.set_playback_end(end)
    lin = unreal.MovieSceneKeyInterpolation.LINEAR
    n = 0
    for m in movers:
        acts = MOVER_ACTORS.get(m['id'], [])
        if not acts:
            problems.append('windy: brak aktorów dla ' + m['id'])
            continue
        for act in acts:
            base = act.get_actor_location()
            binding = seq.add_possessable(act)
            track = binding.add_track(unreal.MovieScene3DTransformTrack)
            sec = track.add_section()
            sec.set_range(0, end)
            ch = channels_of(sec)
            if not ch:
                problems.append('windy: brak kanałów transformacji ' + m['id'])
                continue
            for c, v in zip(ch[:9], (base.x, base.y, base.z, 0, 0, 0, 1, 1, 1)):
                c.set_default(v)
            for t, dx, dy, dz in m['keys']:
                f = unreal.FrameNumber(int(round(t * FPS)))
                for c, v in zip(ch[:3], (base.x + dx * 100, base.y - dy * 100, base.z + dz * 100)):
                    c.add_key(f, v, 0.0, unreal.MovieSceneTimeUnit.DISPLAY_RATE, lin)
            n += 1
    ealib.save_loaded_asset(seq)
    actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    la = actors.spawn_actor_from_class(unreal.LevelSequenceActor, unreal.Vector(0, 0, 0))
    la.set_actor_label('RS_ENV_Windy')
    la.set_folder_path('Otoczenie')
    la.set_sequence(seq)
    ps = la.get_editor_property('playback_settings')
    ps.set_editor_property('auto_play', True)
    lc = ps.get_editor_property('loop_count')
    lc.set_editor_property('value', -1)
    ps.set_editor_property('loop_count', lc)
    la.set_editor_property('playback_settings', ps)
    unreal.log('RESORT: windy: {} ruchomych aktorów, okres {} s'.format(n, per))
    return n


def environment():
    actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)

    def spawn(cls, label, loc=(0, 0, 0), pitch=0, yaw=0):
        a = actors.spawn_actor_from_class(cls, unreal.Vector(*loc), unreal.Rotator(pitch=pitch, yaw=yaw, roll=0))
        a.set_actor_label('RS_ENV_' + label)
        a.set_folder_path('Otoczenie')
        return a

    # słońce z południowego zachodu jak na zdj. 12 (oświetlona południowa fasada)
    sun = spawn(unreal.DirectionalLight, 'Slonce', (0, 0, 3000), -44, -62).get_component_by_class(unreal.DirectionalLightComponent)
    sun.set_mobility(unreal.ComponentMobility.MOVABLE)
    sun.set_editor_property('atmosphere_sun_light', True)
    sun.set_intensity(9.0)
    sun.set_light_color(unreal.LinearColor(1.0, 0.95, 0.87, 1))
    spawn(unreal.SkyAtmosphere, 'Atmosfera')
    sky = spawn(unreal.SkyLight, 'Niebo', (0, 0, 3000)).get_component_by_class(unreal.SkyLightComponent)
    sky.set_mobility(unreal.ComponentMobility.MOVABLE)
    sky.set_editor_property('real_time_capture', True)
    sky.set_intensity(2.2)     # jaśniejsze cienie, jak na zdjęciach
    fog = spawn(unreal.ExponentialHeightFog, 'Mgielka').get_component_by_class(unreal.ExponentialHeightFogComponent)
    fog.set_fog_density(0.004)
    pp = spawn(unreal.PostProcessVolume, 'Obraz')
    pp.set_editor_property('unbound', True)
    s = pp.get_editor_property('settings')
    for k, v in (('auto_exposure_bias', 0.5), ('auto_exposure_min_brightness', -1.0), ('auto_exposure_max_brightness', 3.0),
                 ('bloom_intensity', 0.3), ('motion_blur_amount', 0.0), ('vignette_intensity', 0.2)):
        s.set_editor_property('override_' + k, True)
        s.set_editor_property(k, v)
    pp.set_editor_property('settings', s)
    # ciepłe światło w restauracjach i witrynach pasażu (bez cieni, żeby było tanie)
    for i, q in enumerate(SCENE.get('lights', [])):
        lamp = spawn(unreal.PointLight, 'Lampa_{:02d}'.format(i), (q['x'] * 100, -q['y'] * 100, q['z'] * 100)).point_light_component
        lamp.set_mobility(unreal.ComponentMobility.MOVABLE)
        lamp.set_editor_property('intensity_units', unreal.LightUnits.CANDELAS)
        lamp.set_intensity(q['cd'])
        lamp.set_light_color(unreal.LinearColor(q['color'][0], q['color'][1], q['color'][2], 1))
        lamp.set_attenuation_radius(700)
        lamp.set_cast_shadows(False)
    spawn(unreal.PlayerStart, 'Start', (0, 8850, 110), 0, 90)


def main():
    textures = import_textures()
    materials = {n: make_material(n, d, textures) for n, d in SCENE['materials'].items()}
    meshes = import_meshes(materials)
    levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    ok = levels.load_level(LEVEL) if ealib.does_asset_exist(LEVEL) else levels.new_level(LEVEL)
    if not ok:
        raise RuntimeError('nie otwarto ' + LEVEL)
    actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    for a in actors.get_all_level_actors():
        if a.get_actor_label().startswith('RS_'):
            actors.destroy_actor(a)
    count = place(meshes)
    environment()
    windy()
    # siatki z poprzednich eksportów, których scena już nie używa
    used = {p['name'] for p in SCENE['meshes']}
    stale = [m.get_path_name() for n, m in meshes.items() if n not in used]
    meshes = {n: m for n, m in meshes.items() if n in used}
    if not levels.save_current_level():
        problems.append('nie zapisano poziomu')
    for path in stale:
        ealib.delete_asset(path)
    unreal.log('RESORT: usunięto nieużywane siatki: {}'.format(len(stale)))
    want = sum(len(p['instances']) if p['instances'] is not None else 1 for p in SCENE['meshes'])
    if count != want:
        problems.append('rozstawiono {} z {}'.format(count, want))
    unreal.log('RESORT: siatek {}, materiałów {}, obiektów {}/{}'.format(len(meshes), len(materials), count, want))
    for p in problems:
        unreal.log_error('RESORT PROBLEM: ' + p)
    unreal.log('RESORT WYNIK: ' + ('BŁĄD' if problems else 'OK'))


main()
