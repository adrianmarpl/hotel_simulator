"""Importuje blockout resortu do otwartego poziomu Unreal Engine 5.8.

Uruchom w edytorze: File > Execute Python Script
(wymaga pluginu Python Editor Script Plugin).
Skrypt nie był testowany w edytorze. Jeśli Twoja wersja Unreala zachowa się inaczej
(np. inaczej nazwie zaimportowane assety), poproś Claude Code o poprawkę.
"""
import os
import unreal

PROJECT_DIR = unreal.Paths.project_dir()
GLB = os.path.abspath(os.path.join(PROJECT_DIR, 'Reference', 'model', 'Maspalomas_Tabaiba_blockout.glb'))
DEST = '/Game/Blockout'

task = unreal.AssetImportTask()
task.filename = GLB
task.destination_path = DEST
task.automated = True
task.replace_existing = True
task.save = True
unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
unreal.log('Zaimportowano: {}'.format(list(task.imported_object_paths)))

actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
registry = unreal.AssetRegistryHelpers.get_asset_registry()
assets = registry.get_assets_by_path(DEST, recursive=True)
placed = 0
for a in assets:
    obj = a.get_asset()
    if isinstance(obj, unreal.StaticMesh):
        act = actors.spawn_actor_from_object(obj, unreal.Vector(0, 0, 0))
        act.set_actor_label('BO_' + str(a.asset_name))
        act.set_folder_path('Blockout')
        placed += 1
unreal.log('Wstawiono {} brył blockoutu w punkcie 0,0,0'.format(placed))
