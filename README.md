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
| `docs/daten.js` | Orte, Telefonnummern, Kalender der Kommunen mit allen Verschiebungen |
| `docs/logik.js` | Feiertage in NRW, Abfuhrtage, Serien, Kalenderdatei |
| `docs/app.js` | Abfrage und Jahresplan |
| `test/` | Tests für Daten und Logik |

## Regeln

- Jeder Schritt zeigt nur, was zu den bisherigen Antworten passt. Schritte mit nur einer Möglichkeit entfallen.
- Liegt der Kalender der Kommune vor, sind alle Verschiebungen enthalten, und es bleibt höchstens die Frage nach Wochentag, Rhythmus oder Bezirk.
- Sonst fragt die Seite in jeder Woche mit Feiertag nach. Sie rät nie, denn Kommunen verschieben unterschiedlich, auch Tage vor dem Feiertag. "Weiß ich nicht" legt einen Hinweis auf den frühesten möglichen Tag.
- Serien laufen bis Jahresende, bei Beginn im Dezember bis Ende des Folgejahres.
- Vergangene Tage kommen nicht in die Datei.

## Stand der Kalender 2027

| Kommune | Stand |
|---|---|
| Ibbenbüren | vollständig: vier Tonnen, Papiercontainer |
| Ladbergen | vollständig: vier Tonnen |
| Hopsten | vollständig: vier Tonnen, Gelbe Tonne nach Bezirk |
| alle anderen 21 | noch offen, die Seite fragt nach |

## Kalender ergänzen

1. In `docs/daten.js` einen Eintrag unter `KALENDER` anlegen: Touren mit Montag der ersten Woche, Rhythmus und Wochentagen, dazu jede Verschiebung als regulärer Tag zu tatsächlichem Tag.
2. In `test/logik.test.js` die Tage so abschreiben, wie sie im PDF markiert sind. Der Test vergleicht beide Wege.
3. `npm test`

Ist ein Kalender abgelaufen, fragt die Seite von selbst wieder nach.

Schrift: Overpass, SIL Open Font License (`docs/fonts/OFL.txt`).
