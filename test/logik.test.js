import test from "node:test";
import assert from "node:assert/strict";
import { ORTE, PLAENE } from "../docs/daten.js";
import { berechne, erkenneSerie, feiertag, heute, schreibeICS, trigger, wochentag } from "../docs/logik.js";

const plan = (id) => PLAENE.find((p) => p.id === id);

test("Daten sind vollständig und stimmig", () => {
  assert.equal(ORTE.length, 24);
  for (const o of ORTE) assert.match(o.telefon, /^0\d+ [\d-]+$/);
  for (const p of PLAENE) {
    assert.ok(ORTE.some((o) => o.name === p.ort), p.id);
    assert.deepEqual(p.termine, [...new Set(p.termine)].sort(), p.id);
    assert.equal(p.termine.length, 52 / p.wochen, p.id);
    for (const t of p.termine) assert.equal(wochentag(p.verschoben[t] ?? t), p.wochentag, `${p.id} ${t}`);
    for (const t of Object.keys(p.verschoben)) assert.ok(p.termine.includes(t));
  }
});

test("Feiertage in NRW", () => {
  for (const [tag, name] of Object.entries({
    "2027-03-26": "Karfreitag", "2027-03-29": "Ostermontag", "2027-05-06": "Christi Himmelfahrt", "2027-05-17": "Pfingstmontag",
    "2027-05-27": "Fronleichnam", "2027-11-01": "Allerheiligen", "2026-04-06": "Ostermontag", "2028-04-17": "Ostermontag", "2027-03-28": "", "2027-01-06": "",
  })) assert.equal(feiertag(tag), name, tag);
});

test("Eigene Angaben ergeben genau den Plan der Stadt", () => {
  const ostern = { "2027-03-29": "spaeter" };
  assert.deepEqual(berechne({ start: "2027-01-04", wochen: 2, wahl: ostern }).termine, plan("papiercontainer-mo-14").termine);
  assert.deepEqual(berechne({ start: "2027-01-04", wochen: 4, wahl: ostern }).termine, plan("papiercontainer-mo-28").termine);
  assert.deepEqual(berechne({ start: "2027-01-05", wochen: 2 }).termine, plan("papiercontainer-di-14").termine);
  assert.deepEqual(berechne({ start: "2027-01-05", wochen: 4 }).termine, plan("papiercontainer-di-28").termine);
});

test("Feiertage: fragen statt raten", () => {
  const offen = (wahl) => berechne({ start: "2027-01-04", wochen: 2, wahl });
  assert.deepEqual(offen({}).konflikte.filter((k) => !k.wahl).map((k) => k.tag), ["2027-03-29"]);
  assert.ok(!offen({ "2027-03-29": "entfaellt" }).termine.some((t) => t >= "2027-03-27" && t <= "2027-03-30"));
  assert.deepEqual(offen({ "2027-03-29": "unklar" }).pruefen, ["2027-03-27"]);
});

test("Serie mit verschobenem Tag", () => {
  const s = erkenneSerie(plan("papiercontainer-mo-14").termine);
  assert.deepEqual([s.takt, s.anzahl, s.ausfall, s.einzeln], [14, 26, ["2027-03-29"], ["2027-03-30"]]);
  assert.equal(erkenneSerie(["2027-01-04", "2027-01-13", "2027-02-20"]).start, undefined);
});

test("Erinnerung und Datum", () => {
  assert.equal(trigger({ vorher: 1, uhr: "12:00" }), "-PT12H");
  assert.equal(trigger({ vorher: 1, uhr: "18:00" }), "-PT6H");
  assert.equal(trigger({ vorher: 1, uhr: "08:00" }), "-PT16H");
  assert.equal(heute(new Date("2026-12-31T23:30:00Z")), "2027-01-01");
  assert.equal(heute(new Date("2027-07-01T21:30:00Z")), "2027-07-01");
});

test("Kalenderdatei ist normgerecht", () => {
  const p = plan("papiercontainer-mo-14");
  const ics = (ab, vorher = 1) => schreibeICS({ ort: "Ibbenbüren", ab, erinnerung: { vorher, uhr: "18:00" }, eintraege: [{ id: p.id, titel: p.art, notiz: "Grüße, " + "ä".repeat(80), termine: p.termine, verschoben: p.verschoben }] });
  const text = ics("2026-12-22");
  for (const z of text.split("\r\n")) assert.ok(Buffer.byteLength(z) <= 75 && !z.includes("\n"), z);
  assert.match(text, /RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=26\r\nEXDATE;VALUE=DATE:20270329/);
  assert.equal(new Set(text.match(/UID:.*/g)).size, 2);
  const spaet = ics("2027-06-09", 0);
  assert.ok(spaet.includes("DTSTART;VALUE=DATE:20270621") && !spaet.includes("VALARM"));
});
