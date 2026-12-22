# Tonnentermin

Fragt Schritt für Schritt ab, wann die Müllabfuhr kommt, und erzeugt daraus eine Kalenderdatei (ICS) mit Erinnerung.
Für die 24 Orte im Kreis Steinfurt. Eine statische Seite ohne Server, Build und Abhängigkeiten: Alles wird im Browser berechnet.

## Auf GitHub Pages veröffentlichen

1. Repository anlegen (im kostenlosen Tarif muss es öffentlich sein) und diese Dateien pushen.
2. Settings, Pages, "Deploy from a branch": Branch `main`, Ordner `/docs`.
3. Nach kurzer Zeit läuft die Seite unter `https://<name>.github.io/<repository>/`.

Vorher in `docs/daten.js` unter `RECHT` die Adressen von Impressum und Datenschutzerklärung eintragen.

## Lokal ausprobieren

```sh
npm start   # http://localhost:8080, braucht Python 3
npm test    # braucht Node 20 oder neuer
```

`docs/index.html` direkt zu öffnen reicht nicht: Browser laden JavaScript-Module nur über einen Webserver.

## Aufbau

| Datei | Inhalt |
|---|---|
| `docs/daten.js` | Orte, Telefonnummern, Pläne der Städte, rechtliche Links |
| `docs/logik.js` | Feiertage in NRW, Abfuhrtage, Serien, Kalenderdatei |
| `docs/app.js` | Abfrage und Jahresplan |
| `test/` | Tests für Daten und Logik |

## Regeln

- Jeder Schritt zeigt nur, was zu den bisherigen Antworten passt. Schritte mit nur einer Möglichkeit entfallen.
- Fällt die Abfuhr auf einen Feiertag, fragt die Seite nach. "Weiß ich nicht" legt einen Hinweis auf den frühesten möglichen Tag.
- Andere Abfuhren in Feiertagswochen bleiben am normalen Tag und sind im Jahresplan markiert.
- Serien laufen bis Jahresende, bei Beginn im Dezember bis Ende des Folgejahres.
- Vergangene Tage kommen nicht in die Datei.

## Jährliche Pflege

Neue Pläne in `docs/daten.js` unter `PLAENE` eintragen, danach `npm test`. Bisher enthalten: Papiercontainer Ibbenbüren 2027.
Ist ein Plan abgelaufen, fragt die Seite von selbst nach Tag, Rhythmus und nächster Abfuhr.

Schrift: Overpass, SIL Open Font License (`docs/fonts/OFL.txt`).
