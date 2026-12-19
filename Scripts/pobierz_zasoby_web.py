"""Pobiera darmowe (CC0) tekstury PBR i niebo HDRI z Poly Haven do Web/assets/.

Licencja CC0 – można używać bez ograniczeń (https://polyhaven.com/license).
Użycie:  python3 Scripts/pobierz_zasoby_web.py
"""
import json
import pathlib
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'Web' / 'assets'
UA = {'User-Agent': 'resort-preview-asset-fetch/1.0'}

TEXTURES = [
    'granite_tile_04',             # nawierzchnia przy basenach (jasny gres, g01)
    'terracotta_floor_tiles',      # terakota 30x30 (zdj. 05, 06)
    'painted_plaster_wall',        # białe tynki fasad
    'roof_tiles',                  # dachówka ramion budynków
    'thatch_roof_angled',          # ciemna strzecha pawilonów (zdj. 09)
    'reed_roof_04',                # jasna strzecha altan i parasoli (zdj. 07, 08)
    'rock_wall_08',                # kamień łamany ścian wysp (zdj. 12)
    'rounded_square_tiled_wall',   # płytki niecek basenów
    'sand_03',                     # dno laguny
    'patio_tiles',                 # beżowa nawierzchnia plaży (zdj. 08)
    'leafy_grass',                 # trawniki
    'marble_01',                   # kremowe obrzeża, marmur lobby
    'weathered_planks',            # pomosty, podłogi pawilonów
    'palm_bark',                   # pnie palm kokosowych
    'palm_tree_bark',              # pnie palm królewskich / Washingtonii
]
MAPS = {'Diffuse': 'diff', 'nor_gl': 'nor', 'Rough': 'rough', 'AO': 'ao'}
HDRIS = {
    'kloofendal_48d_partly_cloudy_puresky': 'dzien',
    'qwantani_sunset_puresky': 'zachod',
    'qwantani_night_puresky': 'noc',
}


def get_json(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA)) as r:
        return json.load(r)


def download(url, dst):
    if dst.exists() and dst.stat().st_size > 0:
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA)) as r:
        dst.write_bytes(r.read())
    print('  ', dst.relative_to(ROOT), dst.stat().st_size // 1024, 'KB')


for tid in TEXTURES:
    files = get_json(f'https://api.polyhaven.com/files/{tid}')
    print(tid)
    for key, short in MAPS.items():
        if key in files and '1k' in files[key]:
            download(files[key]['1k']['jpg']['url'], OUT / 'tex' / tid / f'{short}.jpg')

for hid, short in HDRIS.items():
    files = get_json(f'https://api.polyhaven.com/files/{hid}')
    print(hid)
    download(files['hdri']['2k']['hdr']['url'], OUT / 'hdri' / f'{short}.hdr')

(OUT / 'LICENCJE.md').write_text(
    '# Zasoby\n\nWszystkie pliki w tym folderze pochodzą z Poly Haven (https://polyhaven.com) '
    'na licencji CC0.\n\n' + '\n'.join(f'- tex/{t}' for t in TEXTURES) + '\n' +
    '\n'.join(f'- hdri/{s}.hdr = {h}' for h, s in HDRIS.items()) + '\n', encoding='utf-8')
print('Gotowe.')
