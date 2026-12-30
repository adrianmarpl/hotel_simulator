# Strefy resortu – analiza zdjęć referencyjnych (KROK 0)

Współrzędne w metrach wg `Reference/model/site_data.json` (x = wschód, y = północ, 0,0 = wejście).
„Zgodność z site_data” = jak element ze zdjęcia odnosi się do brył z blockoutu.
Zdjęcia z 2026 mają pierwszeństwo przed 2019. Zrzuty Google Maps (g0x) służą wyłącznie jako podgląd.

## Elementy site_data.json (19 obrysów + teren)

| Element | Typ | Środek ~ (x, y) | Rozmiar ~ | Uwagi |
|---|---|---|---|---|
| Maspalomas Princess | budynek, 15 m | podkowa x −86…−5, y −129…+11 | skrzydło 21 m | łuk na północy, ramiona na południe |
| Tabaiba Princess | budynek, 15 m | x +5…+85, y −131…+2 | skrzydło 21 m | jw. |
| Lobby / wejście | budynek, 15 m | (2, 2) | 17,7 × 12,3 | między łukami obu podków |
| Laguna | basen | x −52…+46, y −138…−95 | 97 × 43 | główny zbiornik |
| Basen zachodni | basen | (−44, −84) | 20 × 22 | „nerka” łącząca się z laguną od północy |
| Basen ogród MP / TP | basen | (−44, −54) / (46, −67) | 13,6 × 8 / 12 × 8 | wewnątrz podków |
| Aquapark – basen 1 / 2 | basen | (−109, −56) / (−111, −90) | 16 × 27 / 14 × 33 | na zachód od MP |
| Basen SE | basen | (71, −136) | 5,5 × 8 | mały basen przy końcu skrzydła TP |
| Wyspa centralna (łóżka balijskie) | wyspa, 0,4 m | (−25, −106) | 19 × 16 | |
| Wyspa mała | wyspa | (−13, −124) | 11 × 11 | |
| Wyspa wschodnia | wyspa | (10, −113) | 13,6 × 11 | |
| Pawilon pod strzechą W / E | strzecha, 7 m | (−46, −126) / (34, −129) | Ø ~18 / Ø ~19 | na południowym brzegu laguny |
| Altana przy basenie W | strzecha | (−40, −69) | Ø ~11 | północny koniec basenu zachodniego |
| Altana TP | strzecha | (43, −86) | Ø ~8 | w ogrodzie TP |
| Scena + amfiteatr | plac | (−99, −12) | 21 × 41 | na zachód od łuku MP |
| Plaża z leżakami | plac | (−3, −144) | 101 × 9,5 | na południe od laguny |

### Rozbieżności i braki zauważone w danych
- **GLB ma oś Z w górę** (x = wschód, y = północ, z = wysokość), a glTF zakłada Y w górę. Import w UE
  bez korekty położy model „na boku”. Dodatkowo UE ma układ lewoskrętny: x→X, y→Y da lustrzane odbicie.
  Mapowanie do UE: `X = x·100`, `Y = −y·100`, `Z = z·100` (cm).
  **Sprawdzone 2026-12-19:** obecny GLB ma w węzłach obrót do Y w górę i importuje się do UE 5.9 poprawnie
  (20/20 brył zgodnych z danymi do 2 cm, bez lustrzanego odbicia).
- Baseny w blockoucie mają **0,05 m nad terenem**, bez głębokości. Do wody trzeba wyciąć niecki.
- Brakuje w site_data: **pomostów/mostków** (zdj. 07, 09, 10, 12 – długi pomost ze szklaną balustradą
  przez lagunę, mostek na wyspę z barem), **ścieżek**, **żywopłotów**, **małego okrągłego kiosku pod strzechą
  na plaży** (zdj. 08), **budki z toaletą** (zdj. 05), **drugiego basenu SE** widocznego na satelicie
  dalej na SE, **schodkowych (tarasowych) końców skrzydeł** – na satelicie końce ramion są niższe.
- Na satelicie budynki mają różną wysokość: łuki północne mają płaskie białe dachy, ramiona – brązową
  dachówkę, końce ramion przy lagunie – niższe, tarasowe bloki z pomarańczowymi dachami.

---

## Zdjęcia własne

### 01_grota_wnetrze_2019 — Grota (wnętrze)
- **Strefa:** grota z wodospadami (położenie NIEZNANE – pytanie P1).
- **Widać:** widok z wnętrza sztucznej skały: łuki skalne, filar, kurtyna wody spadającej ze stropu,
  płytki strumień na skalnym dnie, wyjście na drewnianą kładkę wśród bambusów; w tle przeszklona
  ściana budynku (restauracja).
- **Materiały/kolory:** sztuczna skała (natrysk betonowy) w kolorze piaskowo-ochrowym (#C9A06A–#E0B985),
  ciemniejsze zacieki wilgoci, zielony nalot glonów na krawędziach; dno strumienia brązowo-oliwkowe;
  świetlik w stropie (zielonkawy szklany/poliwęglanowy panel); kładka z ciemnobrązowych desek.
- **Rośliny:** bambus (Bambusa / Phyllostachys), trawy ozdobne.
- **Detale:** reflektorek podwodny/gruntowy (czarny), ciemne bazaltowe głazy w wodzie.
- **Wymiary względne:** wysokość łuku ~2,2–2,5 m, szerokość przejścia ~2 m, kładka ~1,2 m.

### 02_grota_mostek_restauracja_2019 — Grota + kładka przy restauracji
- **Strefa:** ogród z grotą przy restauracji (położenie NIEZNANE – P1).
- **Widać:** kładka z desek z balustradą z lin i siatki, słupki drewniane okrągłe (Ø ~15 cm,
  ciemny mahoń), po prawej masywna sztuczna skała z łukami, wodospad do płytkiego stawu,
  po lewej przeszklona fasada restauracji (stoliki z białymi obrusami), nad kładką zadaszenie
  z maty trzcinowej na belkach.
- **Materiały/kolory:** skała piaskowa (#D9B07A), deski ciemnobrązowe (#4A3426), liny jasnokremowe,
  siatka sznurkowa biała; budynek biały tynk, zaokrąglone markizy/okapy białe; szkło bezramowe.
- **Rośliny:** palmy (kokosowe/areka), trawy ozdobne, bananowce/strelicje w tle.
- **Wymiary względne:** szerokość kładki ~1,3 m, słupki co ~1,8 m, wys. balustrady ~0,9 m,
  łuki skalne 3–4 m, staw głęb. ~0,3–0,5 m.

### 03_kaskada_wodospadow_2019 — Kaskada wodospadów
- **Strefa:** grota/kaskada (położenie NIEZNANE – P1).
- **Widać:** 3 strugi wodospadu spadające z progów sztucznej skały ~3 m wysokości, wielkie płaskie
  ciemne głazy (łupek/bazalt) wbudowane między piaskowe masy; drewniana altana na kamiennym cokole
  u góry po lewej; kładka linowa w dolnym lewym rogu.
- **Materiały/kolory:** skała piaskowa z rdzawobrązowymi zaciekami pod strugami (#8A5A3A),
  głazy ciemnoszare/oliwkowe z połyskiem; cokół altany z kamienia łamanego (żółto-szary).
- **Rośliny:** Dracaena/Pandanus (rozety liści), palmy kokosowe i Washingtonia w tle, krzewy.
- **Liczba elementów:** 3 wodospady (2 główne + 1 boczny), ~8 dużych głazów.

### 04_kaskada_wodospadow_altana_2019 — Kaskada + altana
- **Strefa:** jw.; altana = prawdopodobnie „Altana TP” lub inna altana w ogrodzie (P1/P4).
- **Widać:** ta sama kaskada z innego kąta; **altana drewniana podniesiona** na cokole z kamienia,
  balustrada drewniana (tralki pionowe), schody drewniane, dach drewniany (podbitka z desek)
  z frędzlem strzechy; druga altana dalej.
- **Rośliny:** **filodendron** (Thaumatophyllum bipinnatifidum) – duże wcinane liście, Dracaena,
  palma królewska (biały pień), krzewy o drobnych liściach.
- **Wymiary względne:** cokół ~1,5–2 m nad wodą, altana ~4–5 m szer., wys. do kalenicy ~5 m.

### 05_kretny_basen_pawilon_2019 — Kręty basen z pawilonem (toalety)
- **Strefa:** kręty basen – najpewniej basen zachodni lub inny ogrodowy (P3).
- **Widać:** wąski, kręty basen ze szmaragdową wodą, obrzeże z **zaokrąglonym kremowym kamieniem
  koronującym** (coping), za nim **rynna przelewowa z kratką ze stali nierdzewnej**, posadzka z
  **kwadratowych płytek terakoty ~30×30 cm** (#B5654A, fugi jasne); drabinka nierdzewna; białe leżaki;
  mały budynek pod strzechą o ciemnych drewnianych ścianach + druga budka z napisem „TOILETS”
  (ściany pomarańczowo-ochrowe); drewniany mostek z balustradą z kratownicą po prawej.
- **Kolory wody:** szmaragd/zielony turkus (#2EC4A0) – w 2019; zdjęcia 2026 pokazują jaśniejszy turkus.
- **Rośliny:** palmy królewskie (białe pnie), areka (Dypsis lutescens) po lewej, **jakaranda**
  (fioletowe kwiaty), ravenala (wachlarz), palmy kokosowe, krzewy czerwonolistne.
- **Wymiary względne:** szerokość koryta 6–9 m, strzecha budki ~5×5 m.

### 06_ogrod_sciezka_lawka_2019 — Ogród ze ścieżką i białą ławką
- **Strefa:** ogród na obrzeżu resortu (położenie NIEZNANE – P2).
- **Widać:** trawnik, kręta ścieżka z **płytek terakoty ~30×30** z obrzeżem, **biała ławka**
  (listwy drewniane, żeliwne/aluminiowe boki), niskie słupki oświetleniowe (granatowe/czarne, h ~0,8 m),
  amfory gliniane, głazy, białe drzewa o rozłożystych korzeniach (Ficus? malowane na biało pnie),
  kute ogrodzenie na murku z kamienia łamanego po prawej (granica działki).
- **Budynek:** fasada tarasowa, biały tynk, balustrady szklane, donice z zielenią na tarasach,
  parter + ≥2 kondygnacje w kadrze.
- **Rośliny:** Phoenix canariensis (palma kanaryjska), Washingtonia, żywopłot czerwonolistny
  (Photinia/Hibiscus), trawnik.

### 07_bar_na_wyspie_mostek_2019 — Bar pod strzechą na wysepce, mostek
- **Strefa:** basen z barem na wysepce – prawdopodobnie „Altana przy basenie W” (P4).
- **Widać:** okrągły/ośmioboczny bar pod **stożkową strzechą (trzcina/makuti, szaro-słomkowa)**,
  ściany z **kremowo-żółtych paneli płóciennych z przezroczystymi oknami PVC**; mostek drewniany
  z poręczą z mahoniowych słupków i przekątnych krzyżulców; dojście z **kamienia łamanego (płyty
  bazaltowe, szaro-niebieskie)** z kamiennym obrzeżem; jasny turkus wody.
- **Wymiary względne:** Ø baru ~10–11 m (zgodne z Altana W Ø ~11 m), okap ~2,2 m nad posadzką,
  szczyt strzechy ~6–7 m; mostek ~1,5 m szer., ~6–8 m dł.
- **Rośliny:** palmy kokosowe (zakrzywione pnie), Schefflera, juka.

### 08_laguna_plaza_lezaki_2019 — Laguna, plaża z leżakami
- **Strefa:** laguna → plaża z leżakami (południowy brzeg).
- **Widać:** płytkie **wejście „plażowe”** do laguny – dno i brzeg w kolorze **beżowego piasku**
  (żywica/mikrocement), woda bardzo jasna; plaża z dziesiątkami białych leżaków, białe parasole
  i **parasole ze strzechy**; mały **okrągły kiosk pod strzechą** pośrodku; żywopłot ~1,5 m;
  **szpaler palm kokosowych** (~20 szt. w kadrze, wys. 10–15 m).
- **Kolory:** woda #CFE6D5 → #9ED9CC, brzeg #E6D3AE.
- **Liczba elementów:** ~60–80 leżaków w kadrze, ~8 białych parasoli, ~12 strzechowych.

### 09_laguna_noc_pawilon_2026 — Laguna nocą, pawilon pod strzechą  ★ stan aktualny
- **Strefa:** laguna, południowo-zachodni brzeg – Pawilon pod strzechą W.
  **Do potwierdzenia:** układ kadru (pawilon po lewej, pomost, wyspa z palmami królewskimi po prawej) pasuje raczej
  do Pawilonu E widzianego z północno-wschodniej zatoki laguny.
- **Widać:** duży pawilon (restauracja/bar) pod **ciemną strzechą** (dach czterospadowy, wydłużony),
  ściany z **przezroczystych zasłon PVC** na drewnianych słupach, wnętrze oświetlone ciepło;
  **długi niski pomost** przez lagunę z balustradą szklaną; podświetlenie podwodne LED (biało-turkusowe);
  głazy bazaltowe na brzegu z prawej; leżaki.
- **Rośliny:** palmy królewskie (gęsta grupa), palmy kokosowe, ravenale.
- **Wymiary względne:** pawilon ~18–20 m dł., okap ~2,5 m, kalenica ~7 m (zgodne z site_data).

### 10_laguna_noc_wyspa_2026 — Laguna nocą, wyspa  ★
- **Strefa:** laguna – wyspa centralna (łóżka balijskie).
- **Widać:** wyspa z obrzeżem z kremowego kamienia, gęsto obsadzona; **białe parasole i łóżka
  balijskie z zasłonami**; pomost ze szklaną balustradą w tle łączący brzegi.
- **Rośliny:** **ravenala** (drzewo podróżnika – wachlarz), **Strelitzia nicolai**, palmy kokosowe
  i królewskie, Schefflera (po prawej).

### 11_laguna_noc_wyspa_budynek_2026 — Wyspa i fasada nocą  ★
- **Strefa:** laguna → wyspa centralna, w tle fasada wewnętrzna podkowy.
- **Widać:** wyspa z ~8–10 ravenalami/strelicjami, **pawilony balijskie z białymi zasłonami** (~6 szt.),
  fasada 5 kondygnacji (parter + 4) z ciepłym oświetleniem pod balkonami, balkony tarasowe.
- **Kolory:** podświetlenie wody chłodny turkus, budynek ciepła biel (2700–3000 K).

### 12_laguna_dzien_wyspa_pomost_2026 — Laguna w dzień, wyspa, pomost  ★ kluczowe do porównań
- **Strefa:** laguna – wyspa (z palmami królewskimi; prawdopodobnie wyspa wschodnia) + pomost.
- **Widać:** wyspa z **obrzeżem z kamienia łamanego (szary bazalt) z kremowym zwieńczeniem**;
  ~9 **palm królewskich o białych pniach** (Roystonea, wys. 15–20 m) + palmy kokosowe, krzewy;
  **pomost z desek (szaro-brązowe, zwietrzałe) z balustradą szklaną na stalowych słupkach co ~1,2 m**,
  pomost ~0,2 m nad wodą; budynek po odnowie: **biały, nowoczesny, 5 kondygnacji**, balkony
  z balustradami ze szkła mlecznego/zielonkawego, **pergole z ciemnych drewnianych lameli**
  na najwyższych tarasach, wyrzutnie wentylacji na dachu.
- **Kolory:** woda jasny turkus/miętowy (#A8DCCB → #6CC4B5), płytkie jasne dno.
- **Wymiary względne:** pomost szer. ~1,8 m, balustrada ~1,0 m.

---

## Zrzuty Google Maps (tylko podgląd!)

### g01_lozka_balijskie_2023 — Wyspa centralna z łóżkami balijskimi
- Posadzka z **dużych jasnoszarych płyt ~60×60** (gres), **łóżka balijskie**: rama z białego aluminium
  ~2,2×2,2 m, wys. ~2,4 m, dach z białej tkaniny, **białe zasłony** wiązane przy słupkach,
  materace i poduszki białe; białe parasole z frędzlami. Woda za wyspą.
- Rośliny: Strelitzia nicolai, ravenala, palmy, **Schefflera arboricola** (pierwszy plan), sagowiec.
- W tle fasada w kolorze ciepłej bieli/kremu, tarasowa.

### g02_lobby_recepcja_2020 — Lobby
- Wysokie atrium (~10–12 m), **sufit z belek drewnianych i paneli z trzciny/bambusa**, ściana
  kurtynowa ze szkła na stalowych słupach; posadzka **biało-szary marmur** + pas drewnianej podłogi;
  lady recepcji białe z drewnianym blatem, podświetlone od dołu; ściana z drewnianych lameli
  z łukowymi niszami z tapetą w liście; lampy-lampiony z rattanu, parawany z drewna i rattanu,
  fotele beżowe, krzesła rattanowe „pawie”.

### g03_scena_amfiteatr_aquapark_2025 — Scena, amfiteatr, aquapark z góry
- Fasada zewnętrzna MP: **parter + 4 piętra, tarasowo cofające się**, balkony z murowanymi
  balustradami, dach z **ciemnobrązowej dachówki** z kominkami wentylacyjnymi, napis „Princess”.
- Plac: jasna posadzka, **scena z kratownicą aluminiową** na końcu, **~10 rzędów foteli**
  (ciemnobrązowe, rattanowe), strefa lounge z fotelami przy fasadzie.
- Aquapark: basen z niebieską mozaiką, sztuczna skała ze zjeżdżalniami (pomarańczowe, zielone).

### g04_aquapark_slon_2020 — Aquapark
- Plac zabaw wodnych z wieżami z drewna i strzechy, **figura słonia**, zjeżdżalnie zielone, beczka
  wylewająca wodę; palmy Washingtonia (włókniste „spódnice”), biała fasada MP z tarasami.

### g05_bufet_restauracja_2020 — Bufet
- Lady z **szarego kamienia/gresu** z niszami na talerze, blaty białe, nad ladami **czarne
  stalowe ramy z szybami**, kolumny obłożone szarymi płytami, posadzka beżowo-szara wielkoformatowa,
  sufit biały z downlightami.

### g06_aquapark_z_gory — Aquapark z góry
- Basen dziecięcy w kształcie fasoli/rzeki, wykończenie **ciemnoniebieską mozaiką z białą krawędzią**,
  wieża z pomarańczową zjeżdżalnią, fontanny-kwiaty (zielone, żółte), **figury słonia i żyrafy**,
  drugi basen ze sztuczną skałą; ~120 białych leżaków; parter MP z trawiastymi tarasami.

### g07_satelita_plan — Satelita
- Potwierdza układ dwóch podków, lobby między łukami (ośmioboczne zadaszenie + czerwony
  podjazd, rondo od północy), aleję od lobby na południe do laguny, restaurację „Il Peccato”
  na wewnętrznym końcu zachodniego ramienia TP, 3 wyspy w lagunie, 2 duże pawilony
  pod strzechą na południowym brzegu, 2 okrągłe altany w ogrodach podków.

---

## Strefa 2 – budynki: ustalenia do modelu (2026-12-19)

Model: `Scripts/budynki.js`. Wymiary oznaczone „~” odczytane na oko ze zdjęć, do potwierdzenia przez użytkownika.

| Element | Ustalenie | Źródło |
|---|---|---|
| Końce skrzydeł | parter + 3 piętra, schodkowo cofnięte; cały odcinek ~19 m, stopień ~3,7 m | 12, g07 |
| Reszta skrzydeł | parter + 4 piętra | 11, g03 |
| Fasada końca | 3 przęsła: skrajne z pergolą i czteroskrzydłowym oknem, środkowe z białymi drzwiami żaluzjowymi | 12 |
| Pergole | ciemne brązowe drewno; 1. i 3. piętro na słupkach, 2. piętro podwieszona | 12 |
| Balustrady | 1. piętro: białe zaokrąglone donice z zielenią; wyżej mleczne, zielonkawe szkło | 06, 12 |
| Balkony wzdłuż skrzydeł | niższe piętra głębsze (w modelu 2,4 / 1,95 / 1,5 / 1,5 m) | 06, g03 |
| Dach | niska dachówka z kalenicą, kominki co ~7 m w dwóch rzędach, poprzeczne białe ściany | g03, g07 |
| Łuk północny | zewnętrzna połowa z białym płaskim dachem | g07 |

- Zdj. 12 pokazuje fasadę z południowego wschodu, z okolic Pawilonu E, w stronę końców skrzydeł przy alei.
- Wszystkie cztery końce mają ten sam układ; zdj. 12 potwierdza go tylko dla końców przy alei (założenie).
- Nie odwzorowano: napisu „Princess” na dachu, jacuzzi na tarasie wschodniego ramienia TP, wnętrz za oknami parteru.

---

## Pasaż i restauracje: ustalenia do modelu (2026-12-28)

Model: `Scripts/pasaz.js`. Źródła: 5 zdjęć w `Reference/nowe` (stan aktualny, od użytkownika).
Patrząc na lagunę: po lewej (Tabaiba) włoska „Il Peccato”, po prawej (Maspalomas) azjatycka „Kokoro”.

| Element | Ustalenie | Źródło |
|---|---|---|
| Nawierzchnia | jasny łamany kamień nieregularny, ciemnoszare fugi | widok ogólny, tbp-services |
| Ścieżka | ok. 3,5 m, po bokach żywopłot w grafitowych donicach, z przerwami na przejścia | widok ogólny, tabaiba |
| Ogródki | gładkie beżowe płytki, okrągłe ciemne stoliki, zwinięte jasne parasole, drewniane szafki kelnerskie | tabaiba, wloska |
| Krzesła | włoska: kremowy rattan; azjatycka: ciemne plecione | wloska, widok ogólny |
| Fasada parteru | składane szyby w czarnych ramach między słupami, belki pod donicami 1. piętra | wloska |
| Włoska – wnętrze | czarna ryflowana lada z podświetleniem od dołu, czarna rama nad ladą, okapy, sufit z drewnianych listew, szachownica przy wejściu | wloska, tabaiba |
| Azjatycka – szyld | jasna podświetlona tablica na pełnej ścianie od strony lobby | azjatycka |
| Plac przy lobby | sklepy z witrynami pod czarną markizą, ciemne sofy na drewnianych podestach, niskie stoliki | tbp-services |

- **ZASTĘPCZE (brak zdjęć):** wnętrze Kokoro (bar, regały, lampiony, układ stolików), sala włoskiej poza bufetem, dokładne miejsce
  drzwi, długość restauracji (przyjęte ok. 28 m), towar w witrynach (sklepy nie są otwarte do wejścia).

### Poziomy i restauracja główna (2026-12-29)

Model: `Scripts/dolny.js`. Wysokości w `site_data.json` są względem lokalnego terenu; eksport obniża teren laguny o `LOWH`.

| Element | Ustalenie | Źródło |
|---|---|---|
| Pasaż, tarasy Il Peccato i Kokoro | poziom 0 | |
| Taras basenowy, laguna | ok. **0,75 m** niżej; z kładki schodzi się kilkoma stopniami | zejscie (perspektywa), użytkownik |
| Restauracja główna (poziom −1) | obniżony dziedziniec ok. **3,4 m** poniżej pasażu, między budynkami a tarasem basenowym, otwarty na salę pod budynkami | zejscie, widok ogólny |
| Zejście | szerokie schody z terakoty z ciemnymi krawędziami na wschodnim końcu dziedzińca, w kierunku zachodnim; obok rabata | zejscie |
| Mur od strony basenu | kamień łamany, biała czapka, pas białego żwiru, szklana balustrada | zejscie |
| Wyposażenie | duże kwadratowe białe parasole w rzędzie przy budynku, długie białe stoły przy murze, szare krzesła, krzesełka dziecięce | zejscie |
| Kładka | szer. ok. 3,6 m, łamany kamień, szklane balustrady, przechodzi nad dziedzińcem | oba |

- **ZASTĘPCZE:** dokładne wysokości, granica poziomów na y = −36, stok poza działką, stopnie do ogrodów i boczne, wnętrze sali pod
  budynkami z bufetem, zachodni koniec dziedzińca (przyjęty mur bez schodów).

### Food Market – restauracja główna, poziom −1 (2026-12-30)

Model: `Scripts/foodmarket.js` (sala pod budynkami, za szklanym frontem od dziedzińca). Zdjęcia: `Reference/foodmarket/` (zdjęcia hotelu
z sieci i Google Maps – tylko jako wzór, nie jako tekstury).

| Element | Ustalenie | Zdjęcia |
|---|---|---|
| Front od dziedzińca | bezramowe szkło między słupami obłożonymi jasnym drewnem, kinkiety na słupach | 5, 6, 7, 9 |
| Sufit | biały z downlightami; przy szybie drewniane belki prostopadle do frontu | 1, 5, 6, 9 |
| Podłoga | jasna deska dębowa przy szybie, w głębi duże szare płyty | 2, 3, 6, 9 |
| Bufet | lady z szarobeżowych paneli z podświetlonymi niszami na talerze i listwą LED, biały blat, kamienny filar, czarne ramy z szybami nad ladą | 1 |
| Regały | biała rama na drewnianym murku, półki z ceramiką (ciemne dzbany, białe wazony, szare misy) | 2, 3, 4 |
| Słupy w sali | białe, ryflowane, podświetlone; przy osi z drewnianych listew z roślinami na górze | 3 |
| Meble | okrągłe stoły z grafitowymi krzesłami; kwadratowe dębowe z krzesłami ze szczebelkami; beżowe kanapy pod ścianą, stoły na czarnych nogach, żółte krzesła | 2, 3, 4, 6, 9 |
| Lampy | słomkowe „kapelusze”, szklane kule, duża podwójna rattanowa | 2, 3, 9 |
| Ściany | drewniane ramy z podświetlonymi białymi panelami | 8, 9 |
| Dziedziniec | mur od strony sali z białego kamienia, rośliny; promienniki ciepła przy szybie | 7, 9 |

- **ZASTĘPCZE:** układ stref (strefa przy szybie, linia regałów między słupami, bufety i kanapy w głębi), liczba stolików, położenie
  bufetów, wejścia w szklanej ścianie (na osi kładki i przy schodach). Nie odwzorowano napisu „Food Market” na szybie.


### Strefa 4 – lobby z recepcjami, windy i poziom −1 (2026-12-30)

Model: `Scripts/recepcja.js` (oba budynki, ten sam układ), windy animowane w Unrealu sekwencją `/Game/Resort/LS_Windy`
(`Scripts/buduj_resort.py`, krok `windy()`), test jazdy `Scripts/test_windy.py`. Zdjęcia: `Reference/recepcja/`, `Reference/budynek/`,
`Reference/poziom -1/` (zdjęcia z sieci i Google Maps – tylko jako wzór, nie jako tekstury).

| Element | Ustalenie | Zdjęcia |
|---|---|---|
| Położenie | lobby w białym sektorze płaskiego dachu łuku każdego budynku, od strony odstępu między budynkami; od ulicy Tabaiba po lewej, Maspalomas po prawej | budynek g07, 115726, 115354 |
| Fasada | wygięta przeszklona ściana na całą wysokość z żaluzjami, daszek nad wejściem z nazwą hotelu, kamienny portal | budynek 115338, 115651 |
| Atrium | na całą wysokość, sufit skośny z drewnianych belek i trzciny, zakrzywione galerie 4 pięter z marmurowymi donicami, betonowe słupy ze wspornikami | recepcja 115129, 115157 |
| Recepcja | ściana z dębowych listew, 3 kwiatowe łuki, kremowe lady | recepcja_3 |
| Windy | 2 panoramiczne przy granitowej ścianie: czarne szyby, kabiny-walce ze szkła i chromu; parter → 4. piętro i w dół na poziom −1 | recepcja 115115, 115157 |
| Meble | okrągła zielona kanapa z palmami, rattanowe lampy (słoma, biel, turkus), fotele „pawie”, drewniane parawany | recepcja |
| Bar | na parterze w obu budynkach (pokoje dopiero od 1. piętra) | – (opis użytkownika) |
| Poziom −1 | schody z kamienia lawowego i windy z lobby do salonu z marmurowymi kolumnami i szklaną ścianą do ogrodu; korytarz z szarymi ścianami do Food Marketu | poziom -1 115640 |
| Sklepy | Tabaiba: apteka „FARMA / HEALTH & BEAUTY” i „MINI MARKET / GIFT SHOP” z biało-czerwoną markizą; Maspalomas: salon gier | poziom -1 |

- Windy na przyciski: przycisk przywołania obok drzwi na każdym przystanku, słupek z 6 przyciskami (−1 … 4) w kabinie; E na przycisku,
  w kabinie też klawisze 0–4 i '-'. Jazda do 1,6 m/s, drzwi otwarte 5 s (dłużej, gdy gracz stoi w drzwiach).
- Food Market (2026-12-30): użytkownik – sala co najmniej 3× większa; teraz ok. 50 × 47 m (do y = −38), trzy rzędy bufetów, siatka słupów (ZASTĘPCZE).
- **ZASTĘPCZE:** długość sektora lobby, położenie lady, wind, schodów i baru w atrium, plan poziomu −1 (salon, długość korytarza,
  wielkość sklepów), wnętrze salonu gier (brak zdjęć), bar (brak zdjęć). Pytania P19–P21.

---

## Roślinność – zestawienie gatunków

| Gatunek | Zdjęcia | Gdzie | Uwagi do modelu |
|---|---|---|---|
| Palma kokosowa (Cocos nucifera) | 07, 08, 09, 10 | plaża, brzegi laguny | zakrzywione pnie, 8–15 m, szpaler na plaży |
| Palma królewska (Roystonea regia) | 05, 09, 12 | wyspy, brzegi | białe gładkie pnie, 15–20 m, grupy 5–10 |
| Ravenala madagascariensis | 05, 10, 11, g01 | wyspa centralna | płaski wachlarz liści |
| Strelitzia nicolai | 10, 11, g01 | wyspy, rabaty | liście jak banan, kępy |
| Washingtonia | 03, 06, g04 | aquapark, obrzeża | palma wachlarzowa, „spódnica” suchych liści |
| Phoenix canariensis | 06 | ogród peryferyjny | gruby pień |
| Dypsis lutescens (areka) | 05 | rabaty | kępy |
| Filodendron (Thaumatophyllum) | 04 | kaskada | |
| Schefflera | 07, 10, g01 | rabaty | |
| Bambus | 01 | grota | |
| Jakaranda | 05 | ogród | fioletowe kwiaty |
| Dracaena / Pandanus | 03, 04 | skały | |
| Trawnik | 06 | ogród peryferyjny | |

## Materiały – zestawienie

| Materiał | Źródło | Gdzie |
|---|---|---|
| Woda laguny – płytka, jasne dno | 08, 12 | laguna |
| Woda basenów ogrodowych – szmaragd | 05 | basen kręty |
| Obrzeże – kremowy zaokrąglony coping | 05, 10, 12 | wszystkie baseny i wyspy |
| Rynna przelewowa z kratką nierdzewną | 05 | baseny ogrodowe |
| Terakota 30×30 | 05, 06 | posadzki przy basenach, ścieżki |
| Gres jasnoszary 60×60 | g01 | wyspa centralna, tarasy 2026 |
| Kamień łamany (bazalt szary) | 07, 12 | ściany wysp, dojścia |
| Plaża – beżowy mikrocement/żywica | 08 | wejście do laguny |
| Sztuczna skała piaskowa | 01–04 | grota, kaskada |
| Strzecha (makuti/trzcina) | 05, 07, 08, 09 | pawilony, altany, parasole |
| Drewno mahoń (słupki, poręcze) | 02, 07 | mostki |
| Deski pomostu zwietrzałe szarobrązowe | 12 | pomost |
| Szkło balustrad (mleczne/zielonkawe) | 12 | balkony, pomost |
| Tynk biały | 06, 12 | fasady |
| Dachówka ciemnobrązowa | g03, g07 | dachy ramion |
| Pergola – ciemne lamele drewniane | 12 | najwyższe tarasy |
