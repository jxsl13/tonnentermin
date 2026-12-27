# Tonnentermin

**Zur Webseite: <https://jxsl13.github.io/tonnentermin/>**

Ort und Straße wählen, fertig: Die Seite holt alle Abfuhrtermine und erzeugt eine Kalenderdatei (ICS) mit Erinnerung.
Für die 24 Orte im Kreis Steinfurt. Eine statische Seite ohne eigenen Server, Build und Abhängigkeiten.

## Woher die Termine kommen

1. **Live** aus der [Terminabfrage der EGST](https://www.egst.de/de/abfallabholung/) (`api.abfall.io`). Der Browser fragt sie direkt, ohne Anmeldung: Tonnen je Straße, dazu Schadstoffmobil, Grünabfall, Sperrmüll und anderes, was es im Ort gibt.
2. **Berichtigt** nach `KORREKTUREN` in `docs/daten.js`, wo die Abfrage nachweislich vom Original der Kommune abweicht. Behebt die EGST einen Fehler, greift die Korrektur nicht mehr.
3. **Aus diesem Repository** (`KALENDER` in `docs/daten.js`), was die Abfrage nicht kennt, etwa große Container. Diese Daten springen auch ein, wenn der Dienst ausfällt oder eine Straße fehlt. Dann fragt die Seite nach Wochentag, Rhythmus oder Bezirk.

Die Schnittstelle ist nicht dokumentiert und kann sich ändern. Dann bleibt die Seite mit den eigenen Daten benutzbar.

## Auf GitHub Pages veröffentlichen

Dieses Repository läuft unter <https://jxsl13.github.io/tonnentermin/>. Für eine eigene Kopie:

1. Repository anlegen (im kostenlosen Tarif muss es öffentlich sein) und diese Dateien pushen.
2. Settings, Pages, "Deploy from a branch": Branch `main`, Ordner `/docs`.
3. Nach kurzer Zeit läuft die Seite unter `https://<name>.github.io/<repository>/`.

## Lokal ausprobieren

```sh
npm start   # http://localhost:8080, braucht Python 3
npm test    # braucht Node 20 oder neuer
```

`docs/index.html` direkt zu öffnen reicht nicht: Browser laden JavaScript-Module nur über einen Webserver.

## Aufbau

| Datei | Inhalt |
|---|---|
| `docs/daten.js` | Orte, Telefonnummern, E-Mail-Adressen, Kalender der Kommunen mit allen Verschiebungen, Korrekturen |
| `docs/live.js` | Live-Abfrage: Straßen, Termine, Korrekturen |
| `docs/logik.js` | Feiertage in NRW, Abfuhrtage, Serien, E-Mail-Text, Kalenderdatei |
| `docs/app.js` | Abfrage und Jahresplan |
| `test/` | Tests für Daten und Logik |
| `werkzeuge/` | liest Termine aus der Abfrage der EGST und vergleicht sie mit den Daten |

## Regeln

- Jeder Schritt zeigt nur, was zu den bisherigen Antworten passt. Schritte mit nur einer Möglichkeit entfallen.
- Ohne Live-Abfrage gilt: Liegt der Kalender der Kommune vor, sind alle Verschiebungen enthalten, und es bleibt höchstens die Frage nach Wochentag, Rhythmus oder Bezirk.
- Sonst fragt die Seite in jeder Woche mit Feiertag und in der Woche von Rosenmontag nach. Sie rät nie, denn Kommunen verschieben unterschiedlich, auch Tage vor dem Feiertag. "Weiß ich nicht" legt einen Hinweis auf den frühesten möglichen Tag.
- Jeder Schritt zeigt Kalender, Telefon und E-Mail. Als Adresse dienen nur Sammelpostfächer, nie einzelne Mitarbeiter. Die E-Mail öffnet sich im Mailprogramm mit fertigem Text und fragt nur, was noch offen ist. Die Seite selbst verschickt nichts.
- Serien laufen bis Jahresende, bei Beginn im Dezember bis Ende des Folgejahres.
- In der Kalenderdatei hat jede Tonne je Jahr eine eigene Serie, die man im Ganzen löschen kann. Verschobene Tage und Tage mit Hinweis sind Ausnahmen darin (`RECURRENCE-ID`). Mit `EXDATE` und `RDATE` klappte der Import im Test nicht. Nur wenn eine Abfuhr ersatzlos ausfällt, beginnt danach eine zweite Serie.
- Die Straße wird eingetippt, die Seite schlägt passende vor. Die Suche läuft nur im Browser und verzeiht Abkürzungen, fehlende Umlaute, eine Hausnummer am Ende und kleine Tippfehler. Übernommen werden nur Straßen aus der Liste.
- Vergangene Tage kommen nicht in die Datei.
- Die Seite bietet Termine an, so weit die Daten reichen, auch wenn es kein ganzes Jahr ist.
- Auf Wunsch (Checkbox) enthält die Datei einen Eintrag am Tag nach dem letzten Termin. Er erinnert daran, neue Termine zu holen. Sein Link endet auf diesen Tag, etwa `#ab=2027-12-31`. Dann kommen nur Termine ab diesem Tag in die Datei, damit nichts doppelt im Kalender steht.

## Stand der Kalender 2027

| Kommune | Stand |
|---|---|
| Emsdetten | vollständig, 9 Bezirke, auch wegen Rosenmontag verschoben |
| Hopsten | vollständig, Gelbe Tonne nach Bezirk |
| Ibbenbüren | vollständig, dazu Papier- und Restmüllcontainer, auch wegen Betriebsausflug verschoben |
| Ladbergen | vollständig |
| Lengerich | vollständig, 6 Abfuhrgebiete |
| Lotte | vollständig, Gelber Sack nach Ortsteil |
| Steinfurt | vollständig, 10 Bezirke, Karfreitag eine Woche vorgezogen |
| Tecklenburg | vollständig |
| Horstmar | vollständig, Ostermontag auf Gründonnerstag vorgezogen |
| Hörstel | vollständig, einzelne Tage je Bezirk (8 beim Restmüll, sonst 4) |
| Metelen | vollständig, auch in der Woche nach Ostern verschoben |
| Neuenkirchen | vollständig, Gelber Sack nach Ortsteil |
| Ochtrup | vollständig, 7 Bezirke, der Wochentag reicht |
| Altenberge | vollständig (EGST), Papier nach Gebiet, im Außenbereich alle 8 Wochen |
| Laer | vollständig (EGST) |
| Lienen, Mettingen | vollständig, stimmt mit der EGST überein |
| Recke | vollständig (EGST), Januar bis Juni zusätzlich mit dem Kalender der Gemeinde verglichen |
| Nordwalde | vollständig (EGST), die Gelbe Tonne am 6. November fehlt dort und stammt aus dem Kalender der Gemeinde |
| Saerbeck | vollständig, Gelb im März auch ohne Feiertag vorgezogen, stimmt mit der EGST überein |
| Westerkappeln | vollständig (EGST), Gelber Sack nördlich und südlich der L599/L595 |
| Wettringen | [Umweltkalender 2027 der Gemeinde](https://www.wettringen.de/artikel/2026/quartal-4/umweltkalender-2027-online/), Restmüll am 2. Januar nur Außentour |
| Rheine | vollständig (EGST, alle 1.100 Adressen), Papier und Gelb nach dem nächsten Termin |
| Greven | vollständig (Grevenkalender, Straßen aus der EGST, alle 435 Adressen), Papier einmal im Monat |

"EGST" heißt: abgelesen aus der [Terminabfrage der EGST](https://www.egst.de/de/abfallabholung/), weil kein lesbarer Kalender der Gemeinde vorlag.

In Wettringen enthält der hinterlegte Plan für die Außentour den 2. Januar zusätzlich zu den nicht nach Tour getrennten Restmüllterminen im Gemeindekalender. Der Kalender nennt für Altpapier den 14. Oktober und den 11. November. Die Straßenabfrage bei der EGST bleibt für Restmüll unverändert.

Termine für große Container veröffentlicht nach bisherigem Stand nur Ibbenbüren. Überall sonst fragt die Seite danach, ebenso nach Ablauf eines Kalenders.

Der Abgleich mit der EGST (22.12.2026, 2.571 Adressen, in großen Orten außer Greven und Rheine Stichproben; 23.12.2026 die Originale von Greven, Lienen, Mettingen und Saerbeck) ergab diese Unterschiede. Es gilt jeweils das Original der Kommune, so steht es auch in `KORREKTUREN`:

| Kommune | EGST | Original, so eingetragen |
|---|---|---|
| Greven, Restmüll Bezirk 1 | 12. Januar | 11. Januar |
| Greven, Gelb Bezirk 4 | 13. Januar und 25. August | 12. Januar und 24. August |
| Greven, Papier Bezirk 1 | 30. April fehlt | 30. April und 7. Mai |
| Hörstel, Restmüll 1 B | 26. Januar fehlt | 26. Januar |
| Ladbergen | Restmüll am 31. Dezember fehlt, Bio 16. und 30. März | 31. Dezember, 16. und 30. April |
| Lengerich, Bio montags | 25. Oktober fehlt | 25. Oktober |
| Lotte-Büren, Gelb | 31. März | 30. März |
| Nordwalde, Gelb | 6. November fehlt | 6. November |
| Wettringen, Papier | 14. November statt 14. Oktober (Abgleich vom 22.12.) | 14. Oktober; regulärer Novembertermin ist der 11. November |

Der Grevenkalender druckt außerdem Abfuhren am Sonntag, 21. März. Eingetragen bleibt Samstag, der 20., wie bei der EGST.

Ohne Original, nur aus dem Rhythmus geschlossen und deshalb mit Hinweis im Kalender: Rheine, Ahseweg, Papier (4. statt 7. Januar).

## Kalender ergänzen

Alle 24 Orte lassen sich ohne Anmeldung aus der Abfrage der EGST lesen (Python 3, eine Anfrage je halbe Sekunde, Rheine dauert etwa 25 Minuten):

```sh
python3 werkzeuge/egst.py Rheine 2028   # nach abfrage/Rheine.json, mit 10 am Ende nur jede 10. Straße
node werkzeuge/vergleich.mjs            # zeigt Abweichungen von docs/daten.js
```

Danach von Hand:

1. In `docs/daten.js` einen Eintrag unter `KALENDER` anlegen: Touren mit Montag der ersten Woche, Rhythmus und Wochentagen, dazu jede Verschiebung als regulärer Tag zu tatsächlichem Tag. Wechseln die Wochentage, stattdessen alle Tage als `termine` (Beispiel: Hörstel).
2. In `test/logik.test.js` die Tage so abschreiben, wie sie im Original stehen. Der Test vergleicht beide Wege.
3. `npm test`

Ist ein Kalender abgelaufen, fragt die Seite von selbst wieder nach.

Schrift: Overpass, SIL Open Font License (`docs/fonts/OFL.txt`).
