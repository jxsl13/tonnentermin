# Tonnentermin

Fragt Schritt für Schritt ab, wann die Müllabfuhr kommt, und erzeugt daraus eine Kalenderdatei (ICS) mit Erinnerung.
Für die 24 Orte im Kreis Steinfurt. Eine statische Seite ohne Server, Build und Abhängigkeiten: Alles wird im Browser berechnet.

## Auf GitHub Pages veröffentlichen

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
| `docs/daten.js` | Orte, Telefonnummern, E-Mail-Adressen, Kalender der Kommunen mit allen Verschiebungen |
| `docs/logik.js` | Feiertage in NRW, Abfuhrtage, Serien, E-Mail-Text, Kalenderdatei |
| `docs/app.js` | Abfrage und Jahresplan |
| `test/` | Tests für Daten und Logik |

## Regeln

- Jeder Schritt zeigt nur, was zu den bisherigen Antworten passt. Schritte mit nur einer Möglichkeit entfallen.
- Liegt der Kalender der Kommune vor, sind alle Verschiebungen enthalten, und es bleibt höchstens die Frage nach Wochentag, Rhythmus oder Bezirk.
- Sonst fragt die Seite in jeder Woche mit Feiertag und in der Woche von Rosenmontag nach. Sie rät nie, denn Kommunen verschieben unterschiedlich, auch Tage vor dem Feiertag. "Weiß ich nicht" legt einen Hinweis auf den frühesten möglichen Tag.
- Jeder Schritt zeigt Kalender, Telefon und E-Mail. Als Adresse dienen nur Sammelpostfächer, nie einzelne Mitarbeiter. Die E-Mail öffnet sich im Mailprogramm mit fertigem Text und fragt nur, was noch offen ist. Die Seite selbst verschickt nichts.
- Serien laufen bis Jahresende, bei Beginn im Dezember bis Ende des Folgejahres.
- Vergangene Tage kommen nicht in die Datei.

## Stand der Kalender 2027

| Kommune | Stand |
|---|---|
| Emsdetten | vollständig, 9 Bezirke, auch wegen Rosenmontag verschoben |
| Hopsten | vollständig, Gelbe Tonne nach Bezirk |
| Ibbenbüren | vollständig, dazu Papiercontainer, auch wegen Betriebsausflug verschoben |
| Ladbergen | vollständig |
| Lengerich | vollständig, 6 Abfuhrgebiete |
| Lotte | vollständig, Gelber Sack nach Ortsteil |
| Steinfurt | vollständig, 10 Bezirke, Karfreitag eine Woche vorgezogen |
| Tecklenburg | vollständig |
| Horstmar | vollständig, Ostermontag auf Gründonnerstag vorgezogen |
| Hörstel | vollständig, einzelne Tage je Bezirk (8 beim Restmüll, sonst 4) |
| Metelen | vollständig, auch in der Woche nach Ostern verschoben |
| Neuenkirchen | vollständig, Gelber Sack nach Ortsteil |
| Laer, Recke | Kalender steht nur hinter einem Download-Knopf, noch nicht übertragen |
| Saerbeck | Kalender 2027 veröffentlicht, automatisches Auslesen nicht erlaubt, noch nicht übertragen |
| Mettingen | Kalender 2027 nur gedruckt, liegt im Rathaus aus |
| Ochtrup | Abfallplaner 2027 nennt Bezirke und Rhythmus, aber keine Termine |
| Lienen, Westerkappeln, Wettringen | nur 2026 gefunden (22.12.2026) |
| Altenberge, Nordwalde | kein Kalender 2027 gefunden (22.12.2026) |
| Greven | Termine 2027 laut EGST noch nicht geliefert |
| Rheine | kein gedruckter Kalender, Termine nur je Straße |

Für Orte ohne übertragenen Kalender fragt die Seite nach.

## Kalender ergänzen

1. In `docs/daten.js` einen Eintrag unter `KALENDER` anlegen: Touren mit Montag der ersten Woche, Rhythmus und Wochentagen, dazu jede Verschiebung als regulärer Tag zu tatsächlichem Tag. Wechseln die Wochentage, stattdessen alle Tage als `termine` (Beispiel: Hörstel).
2. In `test/logik.test.js` die Tage so abschreiben, wie sie im PDF markiert sind. Der Test vergleicht beide Wege.
3. `npm test`

Ist ein Kalender abgelaufen, fragt die Seite von selbst wieder nach.

Schrift: Overpass, SIL Open Font License (`docs/fonts/OFL.txt`).
