// Vergleicht abfrage/*.json (aus werkzeuge/egst.py) mit den Plänen in docs/daten.js.
import fs from "node:fs";
import { KALENDER } from "../docs/daten.js";
import { plaeneAus } from "../docs/logik.js";

const PLAENE = plaeneAus(KALENDER);
const ARTEN = [[/^Rest/, "Restmüll"], [/^Bio/, "Biotonne"], [/^Papier/, "Papiertonne"], [/^(Gelb|Wertstoffsack)/, "Gelber Sack oder Gelbe Tonne"]];
const ohne = (a, b) => a.filter((t) => !b.includes(t));

for (const datei of fs.readdirSync("abfrage").filter((d) => d.endsWith(".json"))) {
  const ort = datei.slice(0, -5);
  const adressen = Object.entries(JSON.parse(fs.readFileSync(`abfrage/${datei}`, "utf8")));
  const abweichend = new Map();
  let gleich = 0;
  for (const [adresse, plan] of adressen) for (const [name, liste] of Object.entries(plan)) {
    const art = ARTEN.find(([muster]) => muster.test(name))?.[1];
    if (!art) continue;
    const tage = [...new Set(liste)].sort();
    const [naechster] = PLAENE.filter((p) => p.ort === ort && p.art === art && p.termine[0].slice(0, 4) === tage[0].slice(0, 4))
      .map((p) => ({ id: p.id, neu: ohne(tage, p.termine), fehlt: ohne(p.termine, tage) }))
      .sort((a, b) => a.neu.length + a.fehlt.length - b.neu.length - b.fehlt.length);
    if (naechster && !naechster.neu.length && !naechster.fehlt.length) { gleich++; continue; }
    const text = naechster ? `${naechster.id}: nur EGST [${naechster.neu}], nur wir [${naechster.fehlt}]` : `${name}: kein Plan`;
    abweichend.set(text, [...(abweichend.get(text) ?? []), adresse]);
  }
  console.log(`${ort}: ${adressen.length} Adressen, ${gleich} Pläne gleich, ${abweichend.size} Abweichungen`);
  for (const [text, wo] of abweichend) console.log(`  ${text} | ${wo.length}x, z. B. ${wo[0]}`);
}
