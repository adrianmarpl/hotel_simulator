"""Robi zrzuty poziomu Resort_Foto z miejsc odpowiadających zdjęciom referencyjnym i zamyka edytor.

UnrealEditor <projekt>.uproject /Game/Maps/Resort_Foto -RenderOffscreen -ExecCmds="py <repo>/Scripts/zrzuty.py"
Wynik: <projekt>/Saved/Zrzuty/*.png. Nic nie zapisuje w poziomie.
Położenia kamer są dobrane do zdjęć na oko, w metrach (x = wschód, y = północ, wysokość nad terenem).
"""
import os
import time

import unreal

OUT = os.path.join(os.path.abspath(unreal.Paths.project_dir()), 'Saved', 'Zrzuty')
os.makedirs(OUT, exist_ok=True)
# nazwa: (x, y, wysokość, azymut od północy w prawo, pochylenie, kąt widzenia, szerokość, wysokość obrazu)
VIEWS = {
    '12_wyspa_pomost': (19.5, -127.0, 1.6, -30, 6, 82, 1600, 738),
    '12_fasada': (22.0, -121.0, 1.6, -9, 9, 38, 1600, 1020),
    '06_fasada_wzdluz': (90.0, -125.0, 1.6, -8, 8, 80, 1600, 900),
    'parter_wschod': (97.0, -70.0, 1.6, 270, 6, 80, 1600, 900),
    'ogrod_MP': (-45.0, -62.0, 9.0, 0, 0, 80, 1600, 900),
    'aleja': (0.0, -84.0, 1.6, 0, 8, 80, 1600, 900),
    'dachy': (-20.0, 60.0, 55.0, 170, -35, 70, 1600, 900),
    'konce_z_gory': (0.0, -118.0, 32.0, 0, -28, 70, 1600, 900),
    '08_plaza': (2.0, -112.5, 1.6, 180, 3, 66, 1600, 900),
    '09_pawilon_E': (41.0, -100.0, 1.6, 217, 4, 72, 1600, 738),
    'z_gory': (0.0, -190.0, 62.0, 0, -35, 70, 1600, 900),
    # pasaż i restauracje (Reference/nowe)
    'pasaz_od_laguny': (0.0, -90.6, 1.9, 0, -9, 78, 1400, 1130),
    'dolny_schody': (0.0, -88.5, 1.7, 180, -16, 80, 1400, 850),
    'dolny_od_laguny': (5.0, -101.0, 1.7, -8, 5, 80, 1400, 850),
    'dolny_zejscie': (32.2, -88.9, 1.55, 272, -9, 66, 1200, 1200),
    'sala_glowna': (19.0, -87.7, 1.7, 285, 0, 85, 1400, 850),
    'sala_fm_wejscie': (0.0, -84.4, 1.7, 0, -4, 85, 1400, 850),
    'sala_fm_stol': (6.3, -84.6, 1.25, 0, -3, 80, 1400, 850),
    'sala_fm_bufet': (-1.2, -75.2, 1.7, 78, -6, 80, 1400, 850),
    'sala_fm_kanapy': (-14.0, -73.2, 1.7, 250, -5, 85, 1400, 850),
    'sala_fm_z_dziedzinca': (10.0, -89.2, 1.7, -15, 0, 80, 1400, 850),
    'dolny_ogrod': (-45.0, -40.0, 1.7, 0, 6, 80, 1400, 850),
    'dolny_aquapark': (-104.0, -52.0, 1.7, 20, 4, 80, 1400, 850),
    'pasaz_z_gory': (0.0, -38.0, 7.0, 180, -12, 72, 1280, 720),
    'pasaz_sklepy': (0.0, -10.0, 1.6, 180, 9, 78, 1000, 1000),
    'wloska_z_pasazu': (3.0, -53.5, 1.7, 155, 3, 78, 1478, 830),
    'azjatycka_z_pasazu': (-2.6, -47.0, 1.7, 200, 6, 72, 1245, 930),
    'wloska_wnetrze': (9.0, -77.5, 1.7, 20, -3, 85, 1400, 850),
    'azjatycka_wnetrze': (-9.0, -77.0, 1.7, -20, -3, 85, 1400, 850),
    'brzeg_N_start': (0.0, -91.5, 1.6, 180, 0, 80, 1600, 900),
}
# widoki lobby i poziomu −1 liczone w eksporcie (recViews w recepcja.js): (x, y, wysokość, azymut, pochylenie, kąt)
try:
    import json
    with open(os.path.join(os.path.abspath(unreal.Paths.project_dir()), 'Import', 'scene.json'), encoding='utf-8') as f:
        for k, v in json.load(f).get('views', {}).items():
            VIEWS[k] = tuple(v) + (1400, 850)
except (OSError, ValueError) as e:
    unreal.log_warning('ZRZUT: brak widoków z scene.json: {}'.format(e))
# ZRZUTY=pasaz,wloska – tylko widoki, których nazwa zaczyna się od podanych słów
if os.environ.get('ZRZUTY'):
    VIEWS = {k: v for k, v in VIEWS.items() if k.startswith(tuple(os.environ['ZRZUTY'].split(',')))}
# wysokość liczona od terenu laguny (LOWH w eksporcie) albo od podłogi restauracji głównej (HL w dolny.js)
LOW = ('12_', '06_', '08_', '09_', 'parter_', 'ogrod_', 'dolny_od', 'dolny_zejscie', 'dolny_ogrod', 'dolny_aqua')
auto = unreal.AutomationLibrary
actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
queue = list(VIEWS.items())
state = {'task': None, 'cam': None, 'ready': 0, 'path': None, 'hook': None, 'frames': 0}


def aim(v):
    x, y, h, az, pitch, fov, w, hh = v
    if queue[0][0].startswith(LOW):
        h -= 0.75
    elif queue[0][0].startswith('sala_'):
        h -= 3.4
    cam = state['cam'] or actors.spawn_actor_from_class(unreal.CameraActor, unreal.Vector(0, 0, 0))
    state['cam'] = cam
    cam.set_actor_location_and_rotation(unreal.Vector(x * 100, -y * 100, h * 100),
                                        unreal.Rotator(pitch=pitch, yaw=az - 90, roll=0), False, True)
    cc = cam.camera_component
    cc.set_editor_property('field_of_view', fov)
    cc.set_editor_property('aspect_ratio', w / hh)
    unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem).set_level_viewport_camera_info(
        cam.get_actor_location(), cam.get_actor_rotation())


def tick(_):
    try:
        if state['task'] is not None:
            if state['task'].is_task_done() and os.path.exists(state['path']):
                unreal.log('ZRZUT ' + state['path'])
                state['task'] = None
                queue.pop(0)
                state['frames'] = 0
            return
        if not queue:
            unreal.unregister_slate_post_tick_callback(state['hook'])
            unreal.log('ZRZUTY KONIEC')
            unreal.SystemLibrary.quit_editor()
            return
        if unreal.AssetRegistryHelpers.get_asset_registry().is_loading_assets():
            return
        name, v = queue[0]
        if state['frames'] == 0:
            aim(v)
            auto.finish_loading_before_screenshot()
        state['frames'] += 1
        if state['frames'] < 150:      # klatki na ustabilizowanie Lumena i ekspozycji
            return
        auto.finish_loading_before_screenshot()
        state['path'] = os.path.join(OUT, name + '.png')
        if os.path.exists(state['path']):
            os.remove(state['path'])
        state['task'] = auto.take_high_res_screenshot(v[6], v[7], state['path'], state['cam'])
    except Exception as e:
        unreal.log_error('ZRZUTY PROBLEM: {}'.format(e))
        unreal.unregister_slate_post_tick_callback(state['hook'])
        unreal.SystemLibrary.quit_editor()


state['hook'] = unreal.register_slate_post_tick_callback(tick)
