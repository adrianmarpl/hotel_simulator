"""Test trybu Play: postać wchodzi z pasażu do obu restauracji, przechodzi przez salę i wychodzi od strony laguny. Nic nie zapisuje.

UnrealEditor-Cmd <projekt>.uproject /Game/Maps/Resort_Foto -RenderOffscreen -ExecCmds="py <repo>/Scripts/test_pasazu.py"
Trasy pochodzą z <projekt>/Import/scene.json (Scripts/pasaz.js).
"""
import json
import math
import os

import unreal

with open(os.path.join(os.path.abspath(unreal.Paths.project_dir()), 'Import', 'scene.json'), encoding='utf-8') as f:
    ROUTES = json.load(f)['routes']
# pierwsza trasa: sam pasaż od lobby do brzegu laguny, z boku mebli na placyku
ROUTES.insert(0, {'name': 'Pasaż', 'pts': [[3.4, -7], [3.4, -26], [0, -40], [0, -90]]})
levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
editor = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)
st = {'on': False, 'route': 0, 'pt': 0, 'since': 0.0, 'bad': [], 'hook': None, 'wait': 0, 't': 0.0}


def end():
    unreal.log('PASAZ WYNIK: ' + ('BŁĄD ' + '; '.join(st['bad']) if st['bad'] else 'OK'))
    unreal.unregister_slate_post_tick_callback(st['hook'])
    levels.editor_request_end_play()
    unreal.SystemLibrary.quit_editor()


def step_route(ok, text):
    unreal.log('PASAZ {}: {}'.format(ROUTES[st['route']]['name'], text))
    if not ok:
        st['bad'].append(ROUTES[st['route']]['name'] + ': ' + text)
    st['route'] += 1
    st['pt'] = 0


def tick(_):
    try:
        if not st['on']:
            if not unreal.AssetRegistryHelpers.get_asset_registry().is_loading_assets():
                levels.editor_request_begin_play()
                st['on'] = True
            return
        world = editor.get_game_world()
        pawn = unreal.GameplayStatics.get_player_pawn(world, 0) if world else None
        if pawn is None:
            st['wait'] += 1
            if st['wait'] > 3000:
                st['bad'].append('brak postaci gracza')
                end()
            return
        st['t'] += min(unreal.GameplayStatics.get_world_delta_seconds(world), 0.1)      # przerwa na uśpienie komputera się nie liczy
        t = st['t']
        if t < 1.5:
            return
        if st['route'] >= len(ROUTES):
            end()
            return
        pts = ROUTES[st['route']]['pts']
        x, y = pts[st['pt']]
        if st['pt'] == 0:
            pawn.set_actor_location(unreal.Vector(x * 100, -y * 100, 110), False, True)
            st['pt'], st['since'] = 1, t
            return
        p = pawn.get_actor_location()
        dx, dy = x * 100 - p.x, -y * 100 - p.y
        dist = math.hypot(dx, dy)
        if dist < 25:
            st['pt'] += 1
            st['since'] = t
            if st['pt'] == len(pts):
                step_route(True, 'przeszła całą trasę')
            return
        px, py = pts[st['pt'] - 1]
        if t - st['since'] > 4 + math.hypot(x - px, y - py) / 1.5:
            step_route(False, 'zablokowana przy x={:.1f}, y={:.1f} w drodze do punktu {}'.format(p.x / 100, -p.y / 100, st['pt']))
            return
        pawn.add_movement_input(unreal.Vector(dx / dist, dy / dist, 0), 1.0, True)
    except Exception as e:
        st['bad'].append(str(e))
        end()


st['hook'] = unreal.register_slate_post_tick_callback(tick)
