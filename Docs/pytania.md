# Pytania do użytkownika

Status: [ ] otwarte, [x] odpowiedziane (odpowiedź dopisana pod pytaniem).

## Środowisko
- [ ] **P0a.** Unreal Engine nie jest zainstalowany (Epic Launcher: pusta lista instalacji). Zainstalujesz UE 5.8?
- [ ] **P0b.** Brak pliku `.uproject`. Gdzie ma być projekt? Na dysku DANE zostało tylko 8,9 GB (99% zajęte),
  a na dysku systemowym 73 GB. Projekt z Megascans + DDC potrzebuje 30–60 GB.
- [ ] **P0c.** Cel 60 fps na MacBooku Air M5 / 16 GB (bez wentylatora) z Lumenem i Nanite dla roślin –
  realnie ~30–45 fps w 1080p z TSR. Akceptujesz 60 fps przy niższej rozdzielczości renderu / profilu „Medium” Lumena?

## Z listy „Czego jeszcze brakuje” (CLAUDE.md)
- [ ] **P1.** Gdzie jest grota z wodospadami i kaskada (zdj. 01–04)? Który ogród, przy której restauracji?
- [ ] **P2.** Gdzie jest ogród ze ścieżką i białą ławką (zdj. 06)? Wygląda na obrzeże działki (kute ogrodzenie).
- [ ] **P3.** Ogrody wewnątrz podków: co jest poza małymi basenami? Mały basen SE – jaki kształt/głębokość?
- [ ] **P4.** Liczba pięter poszczególnych części budynków (łuki, ramiona, końce ramion przy lagunie).
  Na zdjęciach widać parter + 4 piętra na ramionach; końce przy lagunie wyglądają na niższe, tarasowe.
  **Przyjęte w modelu 2026-12-19 (do potwierdzenia):** łuki i ramiona parter + 4 piętra; ostatnie ~19 m każdego
  z czterech ramion parter + 3 piętra, schodkowo. Zdj. 12 potwierdza to tylko dla dwóch końców przy alei.

## Nowe – wynikające ze zdjęć
- [ ] **P5.** Zdjęcie 07 (bar na wysepce z mostkiem) – czy to „Altana przy basenie W” (północny koniec basenu zachodniego)?
- [ ] **P6.** Zdjęcie 05 (kręty basen, budka z toaletami) – gdzie to jest? Basen zachodni czy inny?
- [ ] **P7.** (Propozycja czeka na akceptację: `Reference/model/pomosty_propozycja.json`, 5 pomostów.)
  Pomosty przez lagunę (zdj. 09, 10, 12) – nie ma ich w site_data. Mogę je odrysować z satelity
  (g07, tylko jako podgląd) i dopisać do site_data.json do Twojej akceptacji?
- [ ] **P8.** Mały okrągły kiosk pod strzechą na plaży (zdj. 08) – gdzie stoi? Nie ma go w site_data.
- [ ] **P9.** Altana na kamiennym cokole przy kaskadzie (zdj. 03–04) – czy to „Altana TP”, czy osobna altana przy grocie?
- [ ] **P10.** Głębokość laguny i basenów (np. laguna 0–1,4 m z plażowym wejściem od południa?).
  Odpowiedź częściowa (2026-12-19): laguna jest na początku łagodna, a potem głęboka. Maksymalna głębokość
  nadal nieznana, w modelu przyjęto zastępczo 1,5 m. Głębokość pozostałych basenów bez odpowiedzi.
- [ ] **P11.** Czy rekonstruujemy stan 2026 wszędzie (np. woda jaśniejsza jak na 12, nie szmaragdowa jak na 05 z 2019)?

## Wnętrza (dodane przy wersji three.js)
- [ ] **P12.** Pokoje: brak zdjęć pokoi. Obecnie typowy pokój ZASTĘPCZY (łóżko, TV, fotel, łazienka przy korytarzu,
  wyjście na balkon). Proszę o zdjęcia pokoju (sypialnia, łazienka, balkon) i typ pokoju (standard / junior suite?).
- [ ] **P13.** Wejścia do budynków: przyjąłem po dwa na budynek – zadaszone przejście z lobby i wejście od ogrodu
  na szczycie łuku. Gdzie naprawdę są wejścia, windy i klatki schodowe?
- [ ] **P14.** Układ pięter: przyjąłem korytarz środkiem skrzydła z pokojami po obu stronach. Czy tak jest?
- [ ] **P15.** Bufet (g05) – w którym budynku i na którym końcu skrzydła?

## Pasaż i restauracje (2026-12-28)
- [ ] **P16.** O ile metrów poniżej pasażu leży laguna z ogrodami i którędy się tam schodzi? Pod pasażem jest dolna sala – co to za restauracja?
  Odpowiedź (2026-12-29): nisko leży tylko restauracja główna (obniżony dziedziniec, zdj. zejscie_poziomdolny_restauracjaglowna).
  Laguna jest kilka stopni poniżej kładki. Wysokości z perspektywy zdjęcia: laguna −0,75 m, restauracja −3,4 m.
  Nadal otwarte: liczba stopni w obu miejscach, czy na zachodnim końcu dziedzińca też są schody.
- [ ] **P18.** Food Market (poziom −1): jaki jest układ sali? Gdzie stoją bufety, regały i kanapy, gdzie są wejścia ze szklanej ściany?
  Czy sala ciągnie się pod oboma budynkami? Na razie układ zastępczy (Scripts/foodmarket.js), wygląd elementów ze zdjęć.
  Częściowa odpowiedź (2026-12-30): sala ciągnie się korytarzami do schodów i wind pod obiema recepcjami (P20).
  Użytkownik (2026-12-30): sala jest co najmniej 3× większa niż w pierwszym modelu – powiększona w głąb pod budynki; układ w głębi nadal zastępczy.
- [ ] **P17.** Wnętrze Kokoro i sala Il Peccato: proszę o zdjęcia ze środka. Gdzie dokładnie są drzwi?

## Lobby, windy i poziom −1 (2026-12-30)
- [ ] **P19.** Lobby: jak daleko wzdłuż łuku sięga atrium? Gdzie dokładnie stoją lada recepcji, windy, schody na poziom −1 i bar?
  Na razie: lada i windy przy granitowej ścianie na końcu atrium, bar po stronie ogrodu, schody między słupami (ZASTĘPCZE).
- [ ] **P20.** Poziom −1: jak długie są korytarze od salonu pod recepcją do Food Marketu i jak duże są sklepy (apteka, mini market,
  salon gier)? Czy salon pod recepcją ma szklaną ścianę do ogrodu wewnątrz podkowy?
- [ ] **P21.** Salon gier (Maspalomas) i bary na parterze: proszę o zdjęcia. Teraz wyposażenie zastępcze (automaty, bilard, cymbergaj).
