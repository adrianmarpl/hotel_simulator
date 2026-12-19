"""Importuje blockout resortu do projektu Unreal Engine 5.9 i buduje poziom /Game/Maps/Resort.

Uruchamianie (projekt leży poza repo, skrypt sam znajduje repo po swoim położeniu):
  UnrealEditor-Cmd <projekt>.uproject -ExecutePythonScript="<repo>/Scripts/import_blockout.py"
albo w edytorze: File > Execute Python Script.

Skrypt można uruchamiać wielokrotnie: podmienia assety i aktorów "BO_*" oraz "ENV_*",
innych aktorów na poziomie nie rusza.
Układ: X = wschód, Y = południe (Unreal jest lewoskrętny), Z = góra, centymetry.
"""
import json
import os
import re
import struct

import unreal

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GLB = os.path.join(REPO, 'Reference', 'model', 'Maspalomas_Tabaiba_blockout.glb')
DEST = '/Game/Blockout'
MAT_DEST = '/Game/Blockout/Materials'
LEVEL = '/Game/Maps/Resort'
TOLERANCE_CM = 2.0

# Kolory robocze, tylko żeby bryły dało się odróżnić (liniowe RGB, szorstkość).
COLORS = {
    'Teren': ((0.12, 0.22, 0.06), 0.95),
    'Budynek': ((0.80, 0.77, 0.70), 0.80),
    'Woda': ((0.05, 0.45, 0.45), 0.08),
    'Wyspa': ((0.45, 0.38, 0.25), 0.90),
    'Strzecha': ((0.28, 0.18, 0.08), 0.95),
    'Plac': ((0.60, 0.50, 0.36), 0.90),
}


def normalize(name):
    return re.sub(r'[^a-z0-9]+', '', name.lower())


def category(name):
    n = name.lower()
    if n.startswith('teren'):
        return 'Teren'
    if n.startswith(('pawilon', 'altana')):
        return 'Strzecha'
    if n.startswith(('laguna', 'basen', 'aquapark')):
        return 'Woda'
    if n.startswith('wyspa'):
        return 'Wyspa'
    if n.startswith(('scena', 'pla')):
        return 'Plac'
    return 'Budynek'


def expected_bounds():
    """Zwraca {nazwa: (min, max)} w cm Unreala, policzone wprost z pliku GLB."""
    with open(GLB, 'rb') as f:
        data = f.read()
    length = struct.unpack('<I', data[12:16])[0]
    gltf = json.loads(data[20:20 + length])
    result = {}
    for node in gltf['nodes']:
        prim = gltf['meshes'][node['mesh']]['primitives'][0]
        acc = gltf['accessors'][prim['attributes']['POSITION']]
        lo, hi = acc['min'], acc['max']  # x = wschód, y = północ, z = góra, metry
        result[node['name']] = (
            (lo[0] * 100, -hi[1] * 100, lo[2] * 100),
            (hi[0] * 100, -lo[1] * 100, hi[2] * 100),
        )
    return result


def make_materials():
    lib = unreal.MaterialEditingLibrary
    tools = unreal.AssetToolsHelpers.get_asset_tools()
    result = {}
    for name, (rgb, roughness) in COLORS.items():
        path = '{}/M_BO_{}'.format(MAT_DEST, name)
        if unreal.EditorAssetLibrary.does_asset_exist(path):
            result[name] = unreal.load_asset(path)
            continue
        mat = tools.create_asset('M_BO_' + name, MAT_DEST, unreal.Material, unreal.MaterialFactoryNew())
        color = lib.create_material_expression(mat, unreal.MaterialExpressionConstant3Vector, -350, 0)
        color.set_editor_property('constant', unreal.LinearColor(rgb[0], rgb[1], rgb[2], 1.0))
        lib.connect_material_property(color, '', unreal.MaterialProperty.MP_BASE_COLOR)
        rough = lib.create_material_expression(mat, unreal.MaterialExpressionConstant, -350, 200)
        rough.set_editor_property('r', roughness)
        lib.connect_material_property(rough, '', unreal.MaterialProperty.MP_ROUGHNESS)
        lib.recompile_material(mat)
        unreal.EditorAssetLibrary.save_loaded_asset(mat)
        result[name] = mat
    return result


def import_glb():
    task = unreal.AssetImportTask()
    task.filename = GLB
    task.destination_path = DEST
    task.automated = True
    task.replace_existing = True
    task.save = True
    unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    registry = unreal.AssetRegistryHelpers.get_asset_registry()
    registry.scan_paths_synchronous([DEST], True)
    meshes = {}
    for data in registry.get_assets_by_path(DEST, recursive=True):
        obj = data.get_asset()
        if isinstance(obj, unreal.StaticMesh):
            meshes[normalize(str(data.asset_name))] = obj
    return meshes


def open_level():
    levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
    if unreal.EditorAssetLibrary.does_asset_exist(LEVEL):
        ok = levels.load_level(LEVEL)
    else:
        ok = levels.new_level(LEVEL)
    if not ok:
        raise RuntimeError('Nie udało się otworzyć poziomu ' + LEVEL)
    return levels


def add_environment(actors):
    def spawn(cls, label, loc=(0, 0, 0), rot=(0, 0, 0)):
        act = actors.spawn_actor_from_class(
            cls, unreal.Vector(*loc), unreal.Rotator(pitch=rot[0], yaw=rot[1], roll=rot[2]))
        act.set_actor_label('ENV_' + label)
        act.set_folder_path('Otoczenie')
        return act

    sun = spawn(unreal.DirectionalLight, 'Slonce', (0, 0, 3000), (-50, -60, 0))
    comp = sun.get_component_by_class(unreal.DirectionalLightComponent)
    comp.set_mobility(unreal.ComponentMobility.MOVABLE)
    comp.set_editor_property('atmosphere_sun_light', True)
    comp.set_intensity(10.0)
    spawn(unreal.SkyAtmosphere, 'Atmosfera')
    sky = spawn(unreal.SkyLight, 'Niebo', (0, 0, 3000))
    sky_comp = sky.get_component_by_class(unreal.SkyLightComponent)
    sky_comp.set_mobility(unreal.ComponentMobility.MOVABLE)
    sky_comp.set_editor_property('real_time_capture', True)
    spawn(unreal.VolumetricCloud, 'Chmury')
    # Start między budynkami, na północnym brzegu laguny, twarzą na południe.
    spawn(unreal.PlayerStart, 'Start', (0, 8800, 110), (0, 90, 0))


def main():
    expected = expected_bounds()
    meshes = import_glb()
    materials = make_materials()
    levels = open_level()
    actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    for act in actors.get_all_level_actors():
        if act.get_actor_label().startswith(('BO_', 'ENV_')):
            actors.destroy_actor(act)

    problems = []
    for name, (lo, hi) in expected.items():
        mesh = meshes.get(normalize(name))
        if mesh is None:
            problems.append('{}: brak zaimportowanej siatki'.format(name))
            continue
        # Kolizja po trójkątach: otoczka wypukła zamknęłaby wnętrza podków.
        mesh.get_editor_property('body_setup').set_editor_property(
            'collision_trace_flag', unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE)
        mesh.set_material(0, materials[category(name)])
        unreal.EditorAssetLibrary.save_loaded_asset(mesh)

        act = actors.spawn_actor_from_object(mesh, unreal.Vector(0, 0, 0))
        act.set_actor_label('BO_' + name)
        act.set_folder_path('Blockout')
        box = mesh.get_bounding_box()
        got = (box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z)
        error = max(abs(a - b) for a, b in zip(got, lo + hi))
        if error > TOLERANCE_CM:
            problems.append('{}: odchyłka {:.1f} cm, jest {}, ma być {}'.format(
                name, error, [round(v) for v in got], [round(v) for v in lo + hi]))

    add_environment(actors)
    if not levels.save_current_level():
        problems.append('nie udało się zapisać poziomu')

    unreal.log('BLOCKOUT: siatek {}, oczekiwanych {}'.format(len(meshes), len(expected)))
    for p in problems:
        unreal.log_error('BLOCKOUT PROBLEM: ' + p)
    unreal.log('BLOCKOUT WYNIK: ' + ('BŁĄD' if problems else 'OK'))


main()
