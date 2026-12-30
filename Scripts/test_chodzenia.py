"""Test trybu Play: postać startuje, idzie na południe przez lagunę i ma wyjść na plażę. Nic nie zapisuje.

UnrealEditor-Cmd <projekt>.uproject /Game/Maps/Resort_Foto -RenderOffscreen -ExecCmds="py <repo>/Scripts/test_chodzenia.py"
"""
import unreal

levels = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
editor = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)
LIMIT = 90.0          # sekundy czasu gry
st = {'on': False, 'next': 0.0, 'low': 1e9, 'start': None, 'hook': None, 'wait': 0,
      'best': -1e9, 'best_t': 0.0, 'side': 0.0, 'dir': 1}


def end(text):
    unreal.log('CHODZENIE WYNIK: ' + text)
    unreal.unregister_slate_post_tick_callback(st['hook'])
    levels.editor_request_end_play()
    unreal.SystemLibrary.quit_editor()


def tick(dt):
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
                end('BŁĄD: brak postaci gracza')
            return
        t = unreal.GameplayStatics.get_time_seconds(world)
        p = pawn.get_actor_location()
        if st['start'] is None:
            st['start'] = p
            unreal.log('CHODZENIE start: {} klasa {}'.format(p, pawn.get_class().get_name()))
        if t < 1.5:
            return
        st['low'] = min(st['low'], p.z)
        # idź na południe; po 0,7 s bez postępu obejdź przeszkodę bokiem, raz w jedną, raz w drugą stronę
        if p.y > st['best'] + 10:
            st['best'], st['best_t'] = p.y, t
        if t >= st['side'] and t - st['best_t'] > 0.7:
            st['side'], st['dir'] = t + 0.5, 1 if p.x < 0 else -1
            if t - st['best_t'] > 15:
                end('ZABLOKOWANA przy x={:.1f}, y={:.1f}, najniżej {:.2f} m'.format(p.x / 100, -p.y / 100, st['low'] / 100))
                return
        pawn.add_movement_input(unreal.Vector(st['dir'], 0, 0) if t < st['side'] else unreal.Vector(0, 1, 0), 1.0, True)
        if t >= st['next']:
            unreal.log('CHODZENIE t={:.0f}s x={:.1f} m, y={:.1f} m, wysokość środka postaci {:.2f} m'.format(t, p.x / 100, -p.y / 100, p.z / 100))
            st['next'] = t + 2
        if p.z < -1000:
            end('BŁĄD: postać spadła pod teren')
        elif p.y > 13950:
            # środek postaci jest ok. 1 m nad stopami; na dnie głębokiej części musi być poniżej terenu
            ok = st['low'] / 100 < -0.75      # laguna leży 0,75 m poniżej pasażu (LOWH)
            end(('OK: weszła do laguny i wyszła na plażę' if ok else 'BŁĄD: szła po powierzchni wody') + ', najniżej {:.2f} m'.format(st['low'] / 100))
        elif t > LIMIT:
            end('ZABLOKOWANA przy x={:.1f}, y={:.1f}, najniżej {:.2f} m'.format(p.x / 100, -p.y / 100, st['low'] / 100))
    except Exception as e:
        end('BŁĄD: {}'.format(e))


st['hook'] = unreal.register_slate_post_tick_callback(tick)
