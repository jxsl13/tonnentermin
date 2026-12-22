#!/usr/bin/env python3
"""Liest Abfuhrtermine aus der Terminabfrage der EGST, ohne Anmeldung und ohne Zusatzpakete.

    python3 werkzeuge/egst.py Rheine 2027        alle Adressen, nach abfrage/Rheine.json
    python3 werkzeuge/egst.py Ochtrup 2027 15    nur jede 15. Straße als Stichprobe
    node werkzeuge/vergleich.mjs                 vergleicht abfrage/*.json mit docs/daten.js

Es ist dieselbe Schnittstelle wie im Formular auf https://www.egst.de/de/abfallabholung/.
Jede Auswahl dort ist hier eine POST-Anfrage; GET beantwortet der Server mit 403. Der Export als
PDF, ICS und CSV liefert 404 (Stand 22.12.2026), deshalb wird die angezeigte Terminliste gelesen.
Die Pause zwischen den Anfragen bitte lassen: Der Dienst gehört anderen.
"""
import json, os, re, sys, time, urllib.parse, urllib.request
from html.parser import HTMLParser

KEY = "e21758b9c711463552fb9c70ac7d4273"  # steht offen im Quelltext von egst.de
URL = f"https://api.abfall.io/?key={KEY}&modus=d6c5855a62cf32a4dadbc2831f0f295f&waction="
KENNUNG = "Tonnentermin (+https://github.com/jxsl13/tonnentermin)"
PAUSE = 0.5
MONATE = {m: i + 1 for i, m in enumerate("Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split())}


class Formular(HTMLParser):
    """Versteckte Felder und Auswahllisten einer Antwort."""

    def __init__(self, html):
        super().__init__()
        self.felder, self.listen, self.name, self.wert = [], {}, None, None
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "input" and a.get("type") == "hidden" and a.get("name"):
            self.felder.append((a["name"], a.get("value") or ""))
        if tag == "select":
            self.name = a.get("name")
            self.listen[self.name] = {}
        if tag == "option":
            self.wert = a.get("value")

    def handle_data(self, text):
        if self.name and self.wert not in (None, "0") and text.strip():
            self.listen[self.name][text.strip()] = self.wert
        self.wert = None

    def handle_endtag(self, tag):
        if tag == "select":
            self.name = None


def rufe(aktion, felder=()):
    for versuch in range(4):
        time.sleep(PAUSE if not versuch else 10)
        try:
            anfrage = urllib.request.Request(URL + aktion, urllib.parse.urlencode(list(felder)).encode(), {"User-Agent": KENNUNG})
            with urllib.request.urlopen(anfrage, timeout=40) as antwort:
                return antwort.read().decode("utf-8")
        except OSError as fehler:
            if versuch == 3:
                raise
            print("neuer Versuch:", fehler, file=sys.stderr)


def terminliste(html):
    """{Abfallart: [Tage]} aus der angezeigten Liste"""
    plan, monat, tag = {}, None, None
    for m in re.finditer(r'html-monat">([^<]+)<|html-termin-tag">\s*(\d+)\.|html-termin-bez">([^<]*)<', html):
        if m[1]:
            name, jahr = m[1].split()
            monat = f"{jahr}-{MONATE[name]:02d}"
        elif m[2]:
            tag = f"{monat}-{int(m[2]):02d}"
        else:
            plan.setdefault(m[3].strip(), []).append(tag)
    return plan


def lies(ort, jahr, jede=1):
    f = Formular(rufe("init"))
    orte = f.listen["f_id_kommune"]
    if ort not in orte:
        sys.exit("Ort unbekannt. Möglich: " + ", ".join(orte))
    basis = f.felder + [("f_id_kommune", orte[ort])]
    g = Formular(rufe("auswahl_kommune_set", basis)).listen
    if "f_id_bezirk" in g:
        gebiete = [(name, basis + [("f_id_bezirk", b)]) for name, b in g["f_id_bezirk"].items()]
        gebiete = [(name, felder, Formular(rufe("auswahl_bezirk_set", felder)).listen["f_id_strasse"]) for name, felder in gebiete]
    else:
        gebiete = [("", basis, g["f_id_strasse"])]
    arten, plaene = None, {}
    for gebiet, felder, strassen in gebiete:
        for strasse, s in list(strassen.items())[::jede]:
            nummern = {"": s}
            while nummern:
                nummer, h = nummern.popitem()
                x = felder + [("f_id_strasse", s), ("f_id_strasse_hnr", h)]
                if not arten:
                    arten = re.search(r'name="f_abfallarten" value="([\d,]+)"', rufe("auswahl_hnr_set", x))[1].split(",")
                x += [(f"f_id_abfalltyp_{i}", a) for i, a in enumerate(arten)]
                x += [("f_abfallarten_index_max", len(arten)), ("f_abfallarten", ",".join(arten)), ("f_zeitraum", f"{jahr}0101-{jahr}1231")]
                plan = terminliste(rufe("auswahl_fraktionen_set", x))
                if plan or nummer:
                    plaene[" ".join(t for t in (gebiet, strasse, nummer) if t)] = plan
                else:  # Straße mit einzelnen Hausnummern
                    nummern = Formular(rufe("auswahl_strasse_set", felder + [("f_id_strasse", s)])).listen.get("f_id_strasse_hnr", {})
            print(f"\r{ort}: {len(plaene)} Adressen", end="", file=sys.stderr)
    print(file=sys.stderr)
    return plaene


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    ort, jahr = sys.argv[1], int(sys.argv[2])
    os.makedirs("abfrage", exist_ok=True)
    plaene = lies(ort, jahr, int(sys.argv[3]) if len(sys.argv) > 3 else 1)
    with open(f"abfrage/{ort}.json", "w", encoding="utf-8") as datei:
        json.dump(plaene, datei, ensure_ascii=False)
