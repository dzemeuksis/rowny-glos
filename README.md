# Równy Głos

[Otwórz symulację wyborów do Sejmu](https://dzemeuksis.github.io/rowny-glos/)

Jak wyglądałby Sejm, gdyby znieść krajowe progi wyborcze i zastąpić metodę d’Hondta klasyczną metodą Sainte-Laguë? Projekt pozwala porównać obie zmiany razem i każdą z osobna dla wyborów z lat 2015, 2019 i 2023.

Wybierz rok i jeden z 41 okręgów lub całą Polskę. Zaznacz komitety, by zsumować ich mandaty. Każdy punkt na wykresie odpowiada jednemu mandatowi.

## Materiały

- [Projekt zmiany Kodeksu wyborczego z uzasadnieniem (DOCX)](Projekt_Kodeks_wyborczy.docx)
- [Głosy i mandaty wszystkich 924 list okręgowych (CSV)](Sejm_2015_2019_2023.csv)
- [Skrypt weryfikujący wyniki](przygotuj.py)

Dane pochodzą z obwieszczeń PKW z lat [2015](https://eli.gov.pl/api/acts/DU/2015/1731/text.html), [2019](https://eli.gov.pl/api/acts/DU/2019/1955/text.html) i [2023](https://eli.gov.pl/api/acts/DU/2023/2234/text.html). Symulacje zachowują faktyczne głosy i liczbę mandatów w każdym okręgu. Przy innych zasadach komitety mogłyby tworzyć inne koalicje, a wyborcy inaczej głosować.

## Jak sprawdzić wyniki

Po pobraniu repozytorium uruchom w jego katalogu `python3 przygotuj.py`. Skrypt korzysta z biblioteki standardowej Pythona 3. Najpierw sprawdza udział każdej listy w podziale mandatów według wykazów z obwieszczeń PKW zapisanych w skrypcie, w tym list zwolnionych z progów. Odtwarza wszystkie cztery warianty w każdym okręgu, porównuje je z CSV, sprawdza zgodność wariantu historycznego z wynikiem PKW i generuje plik `dane.js`. W przypadku remisu na granicy ostatniego mandatu skrypt zatrzyma się do osobnej weryfikacji. W tych danych taki remis nie wystąpił.

Stronę można też otworzyć lokalnie w przeglądarce z pliku `index.html`. Nie wymaga instalowania żadnych zależności.

## Grafika i fonty

Krój DM Sans na licencji [SIL Open Font License 1.1](OFL.txt). Ilustrację karty wyborczej i flagi wygenerowano na potrzeby projektu.
