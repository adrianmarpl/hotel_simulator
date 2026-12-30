"""Test trybu Play: postać wsiada do windy na parterze, jedzie na 4. piętro i wychodzi na galerię. Nic nie zapisuje.

UnrealEditor-Cmd <projekt>.uproject /Game/Maps/Resort_Foto -RenderOffscreen -ExecCmds="py <repo>/Scripts/test_windy.py"
Rozkład jazdy pochodzi z <projekt>/Import/scene.json ('movers', Scripts/recepcja.js), ruch z sekwencji LS_Windy.
"""
import json
import math
import os

import unreal

with open(os.path.join(os.path.abspath(unreal.Paths.project_dir()), 'Import', 'scene.json'), encoding='utf-8') as f:
    SCENE = json.load(f)
MOV = {m['id']: m for m in SCENE.get('movers', [])}
PIVOT = {p['mover']: p['instances'][0][:3] for p in SCENE['meshes'] if p.get('mover')}
CABS = [k for k in ('MP_A_kabina', 'TP_A_kabina') if k in MOV]
levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
editor = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)
st = {'on': False, 'i': 0, 'phase': 'szukaj', 'cab': None, 'since': 0.0, 'bad': [], 'hook': None, 'wait': 0, 't': 0.0, 'lastz': None, 'still': 0.0}


def log(text):
    unreal.log('WINDY {}: {}'.format(CABS[st['i']] if st['i'] < len(CABS) else '-', text))


def end():
    unreal.log('WINDY WYNIK: ' + ('BŁĄD ' + '; '.join(st['bad']) if st['bad'] else 'OK') + ' ({} kabin)'.format(len(CABS)))
    unreal.unregister_slate_post_tick_callback(st['hook'])
    levels.editor_request_end_play()
    unreal.SystemLibrary.quit_editor()


def next_cab(ok, text):
    log(text)
    if not ok:
        st['bad'].append(CABS[st['i']] + ': ' + text)
    st['i'] += 1
    st['phase'], st['cab'], st['lastz'] = 'szukaj', None, None


def find_cab(world, key):
    x, y, z = (v * 100 for v in PIVOT[key])
    best = None
    for a in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.StaticMeshActor):
        p = a.get_actor_location()
        if abs(p.x - x) < 3 and abs(p.y - y) < 3 and a.static_mesh_component.mobility == unreal.ComponentMobility.MOVABLE:
            mesh = a.static_mesh_component.static_mesh
            if mesh and mesh.get_name().endswith('_steelHood'):
                best = a
    return best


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
        dt = min(unreal.GameplayStatics.get_world_delta_seconds(world), 0.1)
        st['t'] += dt
        t = st['t']
        if t < 1.5:
            return
        if not CABS:
            st['bad'].append('brak wind w scene.json')
            end()
            return
        if st['i'] >= len(CABS):
            end()
            return
        key = CABS[st['i']]
        m = MOV[key]
        base_z = PIVOT[key][2] * 100
        top = max(k[3] for k in m['keys']) * 100
        fx, fy = m['fwd'][0], -m['fwd'][1]
        if st['cab'] is None:
            st['cab'] = find_cab(world, key)
            st['since'] = t
            if st['cab'] is None:
                next_cab(False, 'nie znaleziono kabiny w grze')
            return
        cab = st['cab'].get_actor_location()
        moving = st['lastz'] is not None and abs(cab.z - st['lastz']) > 0.05
        st['still'] = 0.0 if moving else st['still'] + dt
        st['lastz'] = cab.z
        p = pawn.get_actor_location()
        if st['phase'] == 'szukaj':          # czekaj, aż kabina stoi na parterze
            if abs(cab.z - base_z) < 3 and st['still'] > 0.3:
                pawn.set_actor_location(unreal.Vector(cab.x - fx * 20, cab.y - fy * 20, cab.z + 100), False, True)
                st['phase'], st['since'] = 'jazda', t
                log('wsiada na parterze')
            elif t - st['since'] > m['period'] + 10:
                next_cab(False, 'kabina nie stanęła na parterze (z={:.0f})'.format(cab.z))
            return
        if st['phase'] == 'jazda':
            if not (cab.z + 40 < p.z < cab.z + 160) or math.hypot(p.x - cab.x, p.y - cab.y) > 80:
                next_cab(False, 'postać wypadła z kabiny: kabina z={:.0f}, postać ({:.0f}, {:.0f}, {:.0f})'.format(cab.z, p.x - cab.x, p.y - cab.y, p.z - cab.z))
                return
            if abs(cab.z - (base_z + top)) < 3 and st['still'] > 1.7:    # drzwi otwierają się 0,4–1,4 s po przyjeździe
                log('dojechała na 4. piętro po {:.0f} s'.format(t - st['since']))
                st['phase'], st['since'] = 'wyjscie', t
            elif t - st['since'] > m['period']:
                next_cab(False, 'nie dojechała na 4. piętro (z={:.0f})'.format(cab.z))
            return
        if st['phase'] == 'wyjscie':
            out = (p.x - cab.x) * fx + (p.y - cab.y) * fy
            if out > 230:
                if abs(p.z - (base_z + top + 95)) < 30:
                    next_cab(True, 'wyszła na galerię 4. piętra ({:.1f} m od osi szybu, z={:.2f} m)'.format(out / 100, p.z / 100))
                else:
                    next_cab(False, 'po wyjściu z={:.2f} m zamiast piętra {:.2f} m'.format(p.z / 100, (base_z + top) / 100))
                return
            if t - st['since'] > 5:
                next_cab(False, 'nie wyszła z kabiny, zablokowana {:.1f} m od osi szybu'.format(out / 100))
                return
            pawn.add_movement_input(unreal.Vector(fx, fy, 0), 1.0, True)
    except Exception as e:
        st['bad'].append(str(e))
        end()


st['hook'] = unreal.register_slate_post_tick_callback(tick)
