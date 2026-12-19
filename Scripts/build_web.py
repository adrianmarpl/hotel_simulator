"""Buduje Web/index.html – chodzony podgląd resortu w three.js.

Wkleja Reference/model/site_data.json do szablonu Web/src/resort.html,
dzięki czemu index.html działa po zwykłym dwukliku (bez serwera).

Użycie:  python3 Scripts/build_web.py
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((ROOT / 'Reference' / 'model' / 'site_data.json').read_text(encoding='utf-8'))
tpl = (ROOT / 'Web' / 'src' / 'resort.html').read_text(encoding='utf-8')
MARK = '/*SITE_DATA*/null'
assert MARK in tpl, 'Brak znacznika danych w szablonie'
out = tpl.replace(MARK, json.dumps(data, ensure_ascii=False, separators=(',', ':')))
dst = ROOT / 'Web' / 'index.html'
dst.write_text(out, encoding='utf-8')
print(f'Zapisano {dst} ({len(out) // 1024} KB)')
