"""Kopiuje kod C++ z Unreal/Source (windy: AWindyResort) do projektu Unreala i kompiluje moduł edytora.

python Scripts/kompiluj_kod.py C:/UnrealProjects/HotelSimulator
Edytor tego projektu musi być zamknięty (zablokowany plik DLL). Dopisuje moduł "HotelSimulator" do .uproject.
"""
import json
import os
import shutil
import subprocess
import sys

UE = r'E:\gry\Epic Games\UE_5.9'
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main(proj):
    upro = os.path.join(proj, 'HotelSimulator.uproject')
    src, dst = os.path.join(REPO, 'Unreal', 'Source'), os.path.join(proj, 'Source')
    if os.path.isdir(dst):
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    with open(upro, encoding='utf-8') as f:
        data = json.load(f)
    mods = data.setdefault('Modules', [])
    if not any(m.get('Name') == 'HotelSimulator' for m in mods):
        mods.append({'Name': 'HotelSimulator', 'Type': 'Runtime', 'LoadingPhase': 'Default'})
        with open(upro, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent='\t')
    cmd = [os.path.join(UE, 'Engine', 'Build', 'BatchFiles', 'Build.bat'), 'HotelSimulatorEditor', 'Win64', 'Development',
           '-Project=' + upro, '-WaitMutex', '-NoHotReload']
    r = subprocess.run(cmd)
    print('KOMPILACJA', 'OK' if r.returncode == 0 else 'BŁĄD {}'.format(r.returncode))
    return r.returncode


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
