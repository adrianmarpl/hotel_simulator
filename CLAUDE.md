# Symulacja 3D: Maspalomas Princess + Tabaiba Princess (Gran Canaria)

## Cel
Fotorealistyczna, chodzona (pierwsza osoba) replika resortu w Unreal Engine 5.9:
teren zewnętrzny (baseny, laguna z wyspami, palmy, mostki, pawilony pod strzechą),
lobby i restauracje. Docelowo 1:1 z rzeczywistością.

## Stan obecny
- `Reference/model/Maspalomas_Tabaiba_blockout.glb` — model bryłowy w skali 1:1 (metry),
  każdy element to osobna, nazwana bryła. Punkt 0,0,0 = wejście między budynkami.
- `Reference/model/site_data.json` — te same elementy jako wielokąty w metrach
  (x = wschód, y = północ, widok z góry) z wysokościami. To jest źródło prawdy dla układu terenu.
- `Reference/model/Plan_resortu_w_skali.png` — plan z siatką 10 m.
- Wymiary zmierzone przez użytkownika w Google Maps: długość podkowy 140,3 m,
  szerokość skrzydła 21 m, odstęp między budynkami 11 m, szerokość laguny 101 m.
  Budynki mają 4–5 pięter (w modelu na razie 15 m wszędzie).

## Zdjęcia referencyjne
- `Reference/zdjecia_wlasne/` — zdjęcia użytkownika. Rok w nazwie pliku.
  Zdjęcia z 2026 = stan aktualny i mają pierwszeństwo przed zdjęciami z 2019
  (resort był odnawiany). Ze starszych bierz detale, które się nie zmieniły
  (grota, wodospady, sztuczna skała, mostki z linami).
- `Reference/google_maps/` — zrzuty z Google Maps. Tylko jako podgląd do modelowania.
  NIE używaj ich jako tekstur ani nie wklejaj do projektu (prawa autorskie).
- `Reference/nowe/` — zdjęcia pasażu między budynkami i restauracji (od użytkownika, 2026-12-28).
  Patrząc na lagunę: po lewej włoska Il Peccato (Tabaiba), po prawej azjatycka Kokoro (Maspalomas).
- Przed modelowaniem danej strefy obejrzyj wszystkie zdjęcia tej strefy
  i wypisz, co z nich wynika (materiały, kolory, wymiary względne, liczba elementów).

## Czego jeszcze brakuje (nie zgaduj, zapytaj użytkownika)
- Położenie groty z wodospadami (przy restauracji, prawdopodobnie ogród wewnątrz jednej podkowy).
- Położenie ogrodu ze ścieżką i białą ławką (zdjęcie 06).
- Ogrody wewnątrz podków, wnętrza restauracji (poza bufetem), mały basen SE.
- Dokładna liczba pięter poszczególnych części budynków.

## Zasady pracy w Unrealu
- Silnik: Unreal Engine 5.9, szablon First Person, Lumen + Nanite włączone.
- Projekt Unreala leży poza repo (na I: brak miejsca): `C:/UnrealProjects/HotelSimulator/HotelSimulator.uproject`.
  Poziom resortu: `/Game/Maps/Resort`, tworzony przez `Scripts/import_blockout.py`.
  Poziom ze zdjęciową grafiką: `/Game/Maps/Resort_Foto`. Kolejność: `python Scripts/eksport_do_unreala.py <projekt>/Import`,
  potem `Scripts/buduj_resort.py` w Unrealu, na koniec `Scripts/zrzuty.py`, `Scripts/test_chodzenia.py`, `Scripts/test_pasazu.py` i `Scripts/test_windy.py`.
  Poziomy: pasaż, lobby i scena 0; laguna, ogrody i aquapark −0,75 m (`LOWH` w eksporcie); restauracja główna −3,4 m (`HL` w `Scripts/dolny.js`).
  Lobby z recepcjami, windami (parter–4. piętro, w dół na −1) i poziom −1 (korytarze do Food Marketu, sklepy): `Scripts/recepcja.js`.
  Na parterze nie ma pokoi (lobby i bar). Windy jeżdżą na przyciski (E przy drzwiach i w kabinie, w kabinie też 0–4 i '-'):
  klasa C++ `AWindyResort` w `Unreal/Source`, kompilowana przez `python Scripts/kompiluj_kod.py <projekt>` przed `buduj_resort.py`
  (wymaga Visual Studio 2022 17.14 / MSVC 14.44; bez skompilowanej klasy windy jeżdżą w kółko według sekwencji `LS_Windy`).
  Szybki podgląd geometrii bez Unreala: `eksport_do_unreala.py <folder> --podglad`.
- Zmiany w edytorze rób skryptami Pythona (plugin Python Editor Script Plugin) w `Scripts/`,
  żeby każdy krok dało się powtórzyć. Uruchamianie:
  `UnrealEditor-Cmd <projekt>.uproject -ExecutePythonScript="<ścieżka do skryptu>"`
  albo w edytorze: File > Execute Python Script.
- Jednostki: Unreal liczy w centymetrach, dane referencyjne są w metrach (x100).
- Pracuj strefami w tej kolejności: 1) laguna z wyspami i pawilonami,
  2) budynki (fasady, balkony, pergole), 3) aquapark i scena, 4) lobby, 5) restauracje.
- Każdą bryłę z blockoutu podmieniaj na dokładny model zachowując jej położenie.
- Roślinność (palmy kokosowe, królewskie, ravenala, strelicje) przez Foliage/PVE,
  rozmieszczenie zgodne ze zdjęciami.
- Po każdej strefie: zrzut ekranu z widoku gracza z tego samego miejsca co zdjęcie
  referencyjne i porównanie obok siebie.
