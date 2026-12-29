"""Odświeżenie lokalnych danych na podstawie CSV. Uruchom przez python3 przygotuj.py."""
import csv
import json
from pathlib import Path
from collections import Counter

folder = Path(__file__).parent
if (folder / 'dist').is_dir():
    folder = folder / 'dist'
with (folder / 'Sejm_2015_2019_2023.csv').open(encoding='utf-8-sig', newline='') as src:
    header, *rows = csv.reader(src, delimiter=';')
assert header[7:] == ['Mandaty PKW','D’Hondt z progami','D’Hondt bez progów','Sainte-Laguë z progami','Sainte-Laguë bez progów']
assert len(rows) == 924
# Wykazy list dopuszczonych w obwieszczeniach PKW (Dz.U. 2015 poz. 1731,
# 2019 poz. 1955 i 2023 poz. 2234). Klucz: rok, okręg, numer listy.
national = {2015: (1, 2, 5, 7, 8), 2019: (1, 2, 3, 4, 5), 2023: (2, 3, 4, 5, 6)}
eligible = {(year, district, number) for year, numbers in national.items()
            for district in range(1, 42) for number in numbers}
eligible.update({
    (2015, 21, 16), (2019, 21, 10), (2023, 21, 11),  # Mniejszość Niemiecka
    (2015, 30, 12), (2015, 31, 12),  # Zjednoczeni dla Śląska
})
seen = set()
errors = []
for line, row in enumerate(rows, start=2):
    key = int(row[0]), int(row[1]), int(row[3])
    if key in seen:
        errors.append(f'Wiersz {line}: powtórzona lista {key}')
    seen.add(key)
    expected = '1' if key in eligible else '0'
    if row[6] != expected:
        errors.append(f'Wiersz {line}, lista {key}: udział w podziale PKW = {row[6]}, oczekiwano {expected}')
if eligible - seen:
    errors.append(f'Brak list dopuszczonych przez PKW: {sorted(eligible - seen)}')
if errors:
    raise ValueError('\n'.join(errors))

parties = {}
data = []
for year in (2015, 2019, 2023):
    places = 0
    for district in range(1,42):
        group = [r for r in rows if int(r[0]) == year and int(r[1]) == district]
        seats = int(group[0][2])
        places += seats
        assert all(int(r[2]) == seats and r[7] == r[8] for r in group)
        # Niezależnie odtwórz wszystkie cztery warianty, z uwzględnieniem
        # dopuszczenia przez PKW. Remis na granicy wymaga odrębnej kontroli.
        for col in range(8,12):
            quotients = sorted(((int(r[5]) / (1 + j*(1 if col < 10 else 2)),r[4])
                                for r in group if col % 2 or int(r[6])
                                for j in range(seats)), reverse=True)
            assert quotients[seats-1][0] != quotients[seats][0]
            counted = Counter(name for _, name in quotients[:seats])
            assert all(counted[r[4]] == int(r[col]) for r in group), (year,district,col)
        for r in group:
            # Numery list powtarzają się dla niektórych komitetów lokalnych.
            key = parties.setdefault(r[4], len(parties))
            data.append([year,district,key,int(r[5]),*map(int,r[8:])])
    assert places == 460
(folder / 'dane.js').write_text('// Plik generowany przez przygotuj.py. Rok, okręg, komitet, głosy, D+, D−, SL+, SL−.\n'
    'const committees = '+json.dumps(list(parties),ensure_ascii=False,indent=2)+';\n'
    'const results = [\n'+',\n'.join(json.dumps(r,separators=(',',':')) for r in data)+'\n];\n', encoding='utf-8')
print('Sprawdzono 924 listy, 123 wyniki PKW i 492 podziały mandatów.')
for name,num in parties.items(): print(num,name)
