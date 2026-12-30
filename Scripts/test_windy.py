"""Test trybu Play: postać wzywa windę przyciskiem przy drzwiach, wchodzi, wybiera piętro przyciskiem w kabinie,
jedzie i wychodzi na przystanku docelowym. Nic nie zapisuje.

UnrealEditor-Cmd <projekt>.uproject /Game/Maps/Resort_Foto -RenderOffscreen -ExecCmds="py <repo>/Scripts/test_windy.py"
Windy: aktor AWindyResort (Unreal/Source), dane z <projekt>/Import/scene.json ('lifts', Scripts/recepcja.js).
Przycisk jest naciskany tą samą drogą co klawisz E: promień z kamery gracza (AWindyResort.Interakcja).
"""
import json
import math
import os

import unreal

with open(os.path.join(os.path.abspath(unreal.Paths.project_dir()), 'Import', 'scene.json'), encoding='utf-8') as f:
    LIFTS = {L['id']: L for L in json.load(f).get('lifts', [])}
# (winda, przystanek startowy, przystanek docelowy)
PLAN = [(w, a, b) for w, a, b in (('MP_A', '0', '4'), ('TP_B', '0', '-1'), ('MP_B', '-1', '0')) if w in LIFTS]
levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
editor = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)
st = {'on': False, 'i': 0, 'phase': 'ustaw', 'since': 0.0, 'bad': [], 'hook': None, 'wait': 0, 't': 0.0, 'mgr': None}


def name():
    return PLAN[st['i']][0] if st['i'] < len(PLAN) else '-'


def log(text):
    unreal.log('WINDY {}: {}'.format(name(), text))


def end():
    unreal.log('WINDY WYNIK: ' + ('BŁĄD ' + '; '.join(st['bad']) if st['bad'] else 'OK') + ' ({} przejazdów)'.format(len(PLAN)))
    unreal.unregister_slate_post_tick_callback(st['hook'])
    levels.editor_request_end_play()
    unreal.SystemLibrary.quit_editor()


def phase(p, t):
    st['phase'], st['since'] = p, t


def done(ok, text):
    log(text)
    if not ok:
        st['bad'].append(name() + ': ' + text)
    st['i'] += 1
    st['phase'] = 'ustaw'


def aim(pc, pawn, target):
    st['target'] = target
    eye, _ = pc.get_player_view_point()          # prawdziwa kamera gracza, nie środek kapsuły
    pc.set_control_rotation(unreal.MathLibrary.find_look_at_rotation(eye, target))


def miss(pc):
    """Odchylenie promienia kamery od przycisku [cm]; kamera dogania obrót i teleport z opóźnieniem kilku klatek."""
    loc, rot = pc.get_player_view_point()
    d = unreal.MathLibrary.get_forward_vector(rot)
    v = st['target'] - loc
    return (v - d * (v.x * d.x + v.y * d.y + v.z * d.z)).length(), loc, d


def press(pc, want, el):
    """None = jeszcze celuje, '' = pudło, inaczej wynik Interakcja."""
    m, loc, d = miss(pc)
    if m > 2.5:
        if el < 5:
            return None
        log('pudło: kamera {}, przycisk {}, odchylenie {:.1f} cm'.format(loc, st['target'], m))
        return ''
    res = st['mgr'].interakcja(loc, d)
    if want not in res:
        log('promień trafia (odchylenie {:.1f} cm), ale Interakcja zwróciła "{}"'.format(m, res))
        return ''
    return res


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
        st['t'] += min(unreal.GameplayStatics.get_world_delta_seconds(world), 0.1)
        t = st['t']
        if t < 1.5:
            return
        if st['mgr'] is None:
            found = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WindyResort) if hasattr(unreal, 'WindyResort') else []
            if not found or not PLAN:
                st['bad'].append('brak aktora AWindyResort albo wind w scene.json')
                end()
                return
            st['mgr'] = found[0]
        if st['i'] >= len(PLAN):
            end()
            return
        mgr, pc = st['mgr'], unreal.GameplayStatics.get_player_controller(world, 0)
        wid, a_name, b_name = PLAN[st['i']]
        L = LIFTS[wid]
        idx = mgr.indeks_windy(wid)
        a, b = L['names'].index(a_name), L['names'].index(b_name)
        ox, oy = L['axis'][0] * 100, -L['axis'][1] * 100
        fx, fy = L['fwd'][0], -L['fwd'][1]
        p = pawn.get_actor_location()
        el = t - st['since']
        ph = st['phase']
        if ph == 'ustaw':                      # przed drzwiami na przystanku startowym, twarzą do przycisku
            if idx < 0:
                done(False, 'AWindyResort nie zna tej windy')
                return
            pawn.set_actor_location(unreal.Vector(ox + fx * 230, oy + fy * 230, L['levels'][a] * 100 + 100), False, True)
            phase('celuj_wezwanie', t)
        elif ph == 'celuj_wezwanie' and el > 1.0:
            want = unreal.Vector(ox + fx * 230, oy + fy * 230, L['levels'][a] * 100 + 100)
            if math.hypot(p.x - want.x, p.y - want.y) > 50:
                log('postać nie stoi przed windą: {} zamiast {} (t={:.2f})'.format(p, want, t))
                pawn.set_actor_location(want, False, True)
                if el > 5:
                    done(False, 'nie da się przenieść postaci przed windę')
                return
            aim(pc, pawn, mgr.pozycja_przycisku(idx, False, a))
            phase('wezwij', t)
        elif ph == 'wezwij':
            aim(pc, pawn, mgr.pozycja_przycisku(idx, False, a))
            res = press(pc, 'wezwanie', el)
            if res is None:
                return
            if not res:
                done(False, 'promień z kamery nie trafił w przycisk przywołania')
                return
            log(res)
            phase('czekaj_drzwi', t)
        elif ph == 'czekaj_drzwi':
            if mgr.przystanek(idx) == a and mgr.otwarcie_drzwi(idx) > 0.95:
                log('kabina na przystanku {}, drzwi otwarte po {:.0f} s'.format(a_name, el))
                phase('wejdz', t)
            elif el > 90:
                done(False, 'winda nie przyjechała (przystanek {}, z={:.0f})'.format(mgr.przystanek(idx), mgr.kabina_z(idx)))
        elif ph == 'wejdz':
            dx, dy = ox - p.x, oy - p.y
            d = math.hypot(dx, dy)
            if d < 25:
                phase('celuj_pietro', t)
            elif el > 6:
                done(False, 'nie weszła do kabiny, utknęła {:.2f} m od osi szybu'.format(d / 100))
            else:
                pawn.add_movement_input(unreal.Vector(dx / d, dy / d, 0), 1.0, True)
        elif ph == 'celuj_pietro' and el > 0.3:
            aim(pc, pawn, mgr.pozycja_przycisku(idx, True, b))
            phase('wybierz', t)
        elif ph == 'wybierz':
            aim(pc, pawn, mgr.pozycja_przycisku(idx, True, b))
            res = press(pc, 'jazda', el)
            if res is None:
                return
            if not res:
                done(False, 'promień z kamery nie trafił w przycisk piętra w kabinie')
                return
            log(res)
            phase('jazda', t)
        elif ph == 'jazda':
            z = mgr.kabina_z(idx)
            if math.hypot(p.x - ox, p.y - oy) > 80 or not (z + 40 < p.z < z + 160):
                done(False, 'postać wypadła z kabiny (kabina z={:.0f}, postać z={:.0f})'.format(z, p.z))
            elif mgr.przystanek(idx) == b and mgr.otwarcie_drzwi(idx) > 0.95:
                log('dojechała na {} po {:.0f} s'.format(b_name, el))
                phase('wyjdz', t)
            elif el > 90:
                done(False, 'nie dojechała na {} (z={:.0f})'.format(b_name, z))
        elif ph == 'wyjdz':
            out = (p.x - ox) * fx + (p.y - oy) * fy
            if out > 230:
                want = L['levels'][b] * 100 + 95
                ok = abs(p.z - want) < 30
                done(ok, 'wyszła na przystanku {} ({:.1f} m od szybu, z={:.2f} m)'.format(b_name, out / 100, p.z / 100) if ok
                     else 'po wyjściu z={:.2f} m zamiast {:.2f} m'.format(p.z / 100, want / 100))
            elif el > 6:
                done(False, 'nie wyszła z kabiny, zablokowana {:.1f} m od osi szybu'.format(out / 100))
            else:
                pawn.add_movement_input(unreal.Vector(fx, fy, 0), 1.0, True)
    except Exception as e:
        st['bad'].append(str(e))
        end()


st['hook'] = unreal.register_slate_post_tick_callback(tick)
