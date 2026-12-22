import test from "node:test";
import assert from "node:assert/strict";
import { KALENDER, ORTE } from "../docs/daten.js";
import { berechne, erkenneSerie, feiertag, heute, plaeneAus, plus, schreibeICS, trigger, werktage, wochentag } from "../docs/logik.js";

const PLAENE = plaeneAus(KALENDER);
const plan = (ort, art, wochentag, wochen, bezirk) => PLAENE.find((p) => p.ort === ort && p.art === art && p.wochentag === wochentag && p.wochen === wochen && p.bezirk === bezirk);
const GELB = "Gelber Sack oder Gelbe Tonne";
/** "4 18 | 1 15 | ..." ist je Monat eine Liste von Tagen, so wie sie im PDF markiert sind. */
const abgelesen = (text) => text.split("|").flatMap((tage, m) => tage.trim().split(/\s+/).filter(Boolean).map((t) => `2027-${String(m + 1).padStart(2, "0")}-${t.padStart(2, "0")}`));
const vergleiche = (p, text) => assert.deepEqual(p.termine, abgelesen(text), `${p.ort} ${p.id}`);

test("Daten sind stimmig", () => {
  assert.equal(ORTE.length, 24);
  for (const o of ORTE) assert.match(o.telefon, /^0\d+ [\d-]+$/);
  assert.equal(new Set(PLAENE.map((p) => p.ort + p.id)).size, PLAENE.length);
  for (const k of KALENDER) {
    assert.ok(ORTE.some((o) => o.name === k.ort), k.ort);
    for (const t of k.touren) assert.equal(wochentag(t.woche), 1, `${k.ort} ${t.art}: woche ist kein Montag`);
    for (const [von, nach] of Object.entries(k.verschoben)) {
      assert.ok(wochentag(von) <= 5 && wochentag(nach) <= 6 && !feiertag(nach), `${k.ort} ${von}`);
      assert.ok(PLAENE.some((p) => p.ort === k.ort && p.verschoben[nach] === von), `${k.ort}: ${von} trifft keine Tour`);
    }
  }
  for (const p of PLAENE) {
    assert.deepEqual(p.termine, [...new Set(p.termine)].sort(), p.id);
    assert.ok(!p.termine.some(feiertag), `${p.ort} ${p.id}: Abfuhr an einem Feiertag`);
  }
});

test("Ladbergen entspricht dem PDF", () => {
  vergleiche(plan("Ladbergen", "Restmüll", 5, 4), "2 29 | 26 | 25 | 23 | 22 | 18 | 16 | 13 | 10 | 8 | 6 | 3 31");
  vergleiche(plan("Ladbergen", "Biotonne", 5, 2), "8 22 | 5 19 | 5 19 | 3 16 30 | 14 29 | 11 25 | 9 23 | 6 20 | 3 17 | 1 15 29 | 12 26 | 10 24");
  vergleiche(plan("Ladbergen", "Papiertonne", 5, 4), "15 | 12 | 12 | 9 | 8 | 4 | 2 30 | 27 | 24 | 22 | 19 | 17");
  vergleiche(plan("Ladbergen", GELB, 1, 2), "4 18 | 1 15 | 1 15 30 | 12 26 | 10 24 | 7 21 | 5 19 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20");
});

test("Hopsten entspricht dem PDF", () => {
  vergleiche(plan("Hopsten", "Restmüll", 3, 4), "6 | 3 | 3 | 1 28 | 26 | 23 | 21 | 18 | 15 | 13 | 10 | 8");
  vergleiche(plan("Hopsten", "Biotonne", 1, 2), "11 25 | 8 22 | 8 20 | 5 19 | 3 18 31 | 14 28 | 12 26 | 9 23 | 6 20 | 4 18 | 2 15 29 | 13 27");
  vergleiche(plan("Hopsten", "Papiertonne", 3, 4), "20 | 17 | 17 | 14 | 12 | 9 | 7 | 4 | 1 29 | 27 | 24 | 22");
  vergleiche(plan("Hopsten", GELB, 2, 4, "Bezirk 1"), "26 | 23 | 22 | 20 | 19 | 15 | 13 | 10 | 7 | 5 | 3 30 | 28");
  vergleiche(plan("Hopsten", GELB, 2, 4, "Bezirk 2"), "12 | 9 | 9 | 6 | 4 | 1 29 | 27 | 24 | 21 | 19 | 16 | 14");
});

test("Ibbenbüren entspricht dem PDF", () => {
  const alle = (art, text) => assert.deepEqual([1, 2, 3, 4, 5].flatMap((t) => plan("Ibbenbüren", art, t, art === "Restmüll" || art === "Papiertonne" ? 4 : 2).termine).sort(), abgelesen(text), art);
  alle("Restmüll", "18 19 20 21 22 | 15 16 17 18 19 | 15 16 17 18 19 | 12 13 14 15 16 | 10 11 12 13 14 | 5 7 8 9 10 | 5 6 7 8 9 | 2 3 4 5 6 30 31 | 1 2 3 27 28 29 30 | 1 25 26 27 28 29 | 22 23 24 25 26 | 20 21 22 23 24");
  alle("Papiertonne", "4 5 6 7 8 | 1 2 3 4 5 | 1 2 3 4 5 30 31 | 1 2 3 26 27 28 29 30 | 24 25 26 28 29 | 21 22 23 24 25 | 19 20 21 22 23 | 16 17 18 19 20 | 13 14 15 16 17 | 11 12 13 14 15 | 8 9 10 11 12 | 6 7 8 9 10");
  const bio = "2 11 12 13 14 15 25 26 27 28 29 | 8 9 10 11 12 22 23 24 25 26 | 8 9 10 11 12 20 22 23 24 25 | 5 6 7 8 9 19 20 21 22 23 | 3 4 5 7 8 18 19 20 21 22 31 | 1 2 3 4 14 15 16 17 18 28 29 30 | 1 2 12 13 14 15 16 26 27 28 29 30 | 9 10 11 12 13 23 24 25 26 27 | 6 7 8 9 10 20 21 22 23 24 | 4 5 6 7 8 18 19 20 21 22 | 2 3 4 5 6 15 16 17 18 19 29 30 | 1 2 3 13 14 15 16 17 27 28 29 30 31";
  alle("Biotonne", bio);
  alle(GELB, bio);
  vergleiche(plan("Ibbenbüren", "Papiercontainer", 1, 2), "4 18 | 1 15 | 1 15 30 | 12 26 | 10 24 | 7 21 | 5 19 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20");
  vergleiche(plan("Ibbenbüren", "Papiercontainer", 2, 2), "5 19 | 2 16 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20 | 3 17 31 | 14 28 | 12 26 | 9 23 | 7 21");
  vergleiche(plan("Ibbenbüren", "Papiercontainer", 1, 4), "4 | 1 | 1 30 | 26 | 24 | 21 | 19 | 16 | 13 | 11 | 8 | 6");
  vergleiche(plan("Ibbenbüren", "Papiercontainer", 2, 4), "5 | 2 | 2 30 | 27 | 25 | 22 | 20 | 17 | 14 | 12 | 9 | 7");
});

test("Lengerich entspricht dem PDF", () => {
  const L = (...a) => plan("Lengerich", ...a);
  // Abfuhrgebiete 1 und 2 haben denselben Kalender
  vergleiche(L("Restmüll", 4, 4, "Abfuhrgebiet 1 oder 2"), "14 | 11 | 11 | 8 | 7 | 3 | 1 29 | 26 | 23 | 21 | 18 | 16");
  vergleiche(L("Biotonne", 3, 2), "13 27 | 10 24 | 10 23 | 7 21 | 5 20 | 2 16 30 | 14 28 | 11 25 | 8 22 | 6 20 | 4 17 | 1 15 29");
  vergleiche(L("Papiertonne", 4, 4), "28 | 25 | 24 | 22 | 21 | 17 | 15 | 12 | 9 | 7 | 5 | 2 30");
  vergleiche(L(GELB, 2, 4), "5 | 2 | 2 31 | 27 | 25 | 22 | 20 | 17 | 14 | 12 | 9 | 7");
  // Abfuhrgebiet 3
  vergleiche(L("Restmüll", 4, 4, "Abfuhrgebiet 3"), "7 | 4 | 4 | 2 29 | 28 | 24 | 22 | 19 | 16 | 14 | 11 | 9");
  vergleiche(L("Biotonne", 1, 2), "4 18 | 1 15 | 1 15 30 | 12 26 | 10 24 | 7 21 | 5 19 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20");
  vergleiche(L("Papiertonne", 1, 4), "25 | 22 | 20 | 19 | 18 | 14 | 12 | 9 | 6 | 4 | 2 29 | 27");
  vergleiche(L(GELB, 5, 4), "8 | 5 | 5 | 3 30 | 29 | 25 | 23 | 20 | 17 | 15 | 12 | 10");
  // Restmüll in den Abfuhrgebieten 4, 5 und 6
  vergleiche(L("Restmüll", 1, 4), "11 | 8 | 8 | 5 | 3 31 | 28 | 26 | 23 | 20 | 18 | 15 | 13");
  vergleiche(L("Restmüll", 5, 4), "2 29 | 26 | 25 | 23 | 22 | 18 | 16 | 13 | 10 | 8 | 6 | 3 31");
  vergleiche(L("Restmüll", 3, 4), "27 | 24 | 23 | 21 | 20 | 16 | 14 | 11 | 8 | 6 | 4 | 1 29");
});

test("Emsdetten entspricht dem PDF", () => {
  // Je Bezirk: Tage mit pinkem Punkt (Restmüll alle 4 Wochen) und mit blauem Punkt (Papier).
  const gelesen = {
    "Bezirk 1": [1, "4 | 1 | 1 30 | 26 | 24 | 21 | 19 | 16 | 13 | 11 | 8 | 6", "18 | 15 | 15 | 12 | 10 | 7 | 5 | 2 30 | 27 | 25 | 22 | 20"],
    "Bezirk 2": [2, "5 | 2 | 2 31 | 27 | 25 | 22 | 20 | 17 | 14 | 12 | 9 | 7", "19 | 16 | 16 | 13 | 11 | 8 | 6 | 3 31 | 28 | 26 | 23 | 21"],
    "Bezirk 3": [3, "6 | 3 | 3 | 1 28 | 26 | 23 | 21 | 18 | 15 | 13 | 10 | 8", "20 | 17 | 17 | 14 | 12 | 9 | 7 | 4 | 1 29 | 27 | 24 | 22"],
    "Bezirk 4": [4, "7 | 4 | 4 | 2 29 | 28 | 24 | 22 | 19 | 16 | 14 | 11 | 9", "21 | 18 | 18 | 15 | 13 | 10 | 8 | 5 | 2 30 | 28 | 25 | 23"],
    "Bezirk 5": [1, "11 | 9 | 8 | 5 | 3 31 | 28 | 26 | 23 | 20 | 18 | 15 | 13", "25 | 22 | 22 | 19 | 18 | 14 | 12 | 9 | 6 | 4 | 2 29 | 27"],
    "Bezirk 6": [2, "12 | 10 | 9 | 6 | 4 | 1 29 | 27 | 24 | 21 | 19 | 16 | 14", "26 | 23 | 23 | 20 | 19 | 15 | 13 | 10 | 7 | 5 | 3 30 | 28"],
    "Bezirk 7 oder 9": [3, "13 | 11 | 10 | 7 | 5 | 2 30 | 28 | 25 | 22 | 20 | 17 | 15", "27 | 24 | 24 | 21 | 20 | 16 | 14 | 11 | 8 | 6 | 4 | 1 29"],
    "Bezirk 8": [4, "14 | 12 | 11 | 8 | 7 | 3 | 1 29 | 26 | 23 | 21 | 18 | 16", "28 | 25 | 25 | 22 | 21 | 17 | 15 | 12 | 9 | 7 | 5 | 2 30"],
  };
  for (const [bezirk, [tag, pink, blau]] of Object.entries(gelesen)) {
    vergleiche(plan("Emsdetten", "Restmüll", tag, 4, bezirk), pink);
    vergleiche(plan("Emsdetten", "Papiertonne", tag, 4, bezirk), blau);
    // Grau/braun und gelb stehen an jedem Tag mit pinkem oder blauem Punkt.
    const alle = [...abgelesen(pink), ...abgelesen(blau)].sort();
    for (const art of ["Restmüll", "Biotonne", GELB]) assert.deepEqual(plan("Emsdetten", art, tag, 2, bezirk).termine, alle, `${bezirk} ${art}`);
  }
});

test("Tecklenburg entspricht dem PDF", () => {
  vergleiche(plan("Tecklenburg", "Restmüll", 5, 4), "8 | 5 | 5 | 3 30 | 29 | 25 | 23 | 20 | 17 | 15 | 12 | 10");
  vergleiche(plan("Tecklenburg", "Biotonne", 5, 2), "2 15 29 | 12 26 | 12 25 | 9 23 | 8 22 | 4 18 | 2 16 30 | 13 27 | 10 24 | 8 22 | 6 19 | 3 17 31");
  vergleiche(plan("Tecklenburg", "Papiertonne", 5, 4), "22 | 19 | 19 | 16 | 14 | 11 | 9 | 6 | 3 | 1 29 | 26 | 24");
  vergleiche(plan("Tecklenburg", GELB, 5, 2), "8 22 | 5 19 | 5 19 | 3 16 30 | 14 29 | 11 25 | 9 23 | 6 20 | 3 17 | 1 15 29 | 12 26 | 10 24");
});

test("Lotte entspricht dem PDF", () => {
  const L = (...a) => plan("Lotte", ...a);
  vergleiche(L("Restmüll", 2, 4), "5 | 2 | 2 31 | 27 | 25 | 22 | 20 | 17 | 14 | 12 | 9 | 7");
  vergleiche(L("Biotonne", 2, 2), "12 26 | 9 23 | 9 22 | 6 20 | 4 19 | 1 15 29 | 13 27 | 10 24 | 7 21 | 5 19 | 3 16 30 | 14 28");
  vergleiche(L("Papiertonne", 2, 4), "19 | 16 | 16 | 13 | 11 | 8 | 6 | 3 31 | 28 | 26 | 23 | 21");
  vergleiche(L(GELB, 1, 2, "Wersen, Halen oder Büren (nördlich der L595)"), "4 18 | 1 15 | 1 15 30 | 12 26 | 10 24 | 7 21 | 5 19 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20");
  vergleiche(L(GELB, 1, 2, "Lotte (südlich der L595)"), "11 25 | 8 22 | 8 20 | 5 19 | 3 18 31 | 14 28 | 12 26 | 9 23 | 6 20 | 4 18 | 2 15 29 | 13 27");
});

test("Steinfurt entspricht dem PDF", () => {
  const S = (...a) => plan("Steinfurt", ...a);
  // R1 bis R10, grau: Tage je Bezirkspaar 1/2, 3/4, 5/6, 7/8, 9/10
  ["11 25 | 8 22 | 8 22 | 5 19 | 3 18 31 | 14 28 | 12 26 | 9 23 | 6 20 | 4 18 | 2 15 29 | 13 27",
    "12 26 | 9 23 | 9 23 | 6 20 | 4 19 | 1 15 29 | 13 27 | 10 24 | 7 21 | 5 19 | 3 16 30 | 14 28",
    "13 27 | 10 24 | 10 24 | 7 21 | 5 20 | 2 16 30 | 14 28 | 11 25 | 8 22 | 6 20 | 4 17 | 1 15 29",
    "14 28 | 11 25 | 11 25 | 8 22 | 7 21 | 3 17 | 1 15 29 | 12 26 | 9 23 | 7 21 | 5 18 | 2 16 30",
    "2 15 29 | 12 26 | 12 19 | 9 23 | 8 22 | 4 18 | 2 16 30 | 13 27 | 10 24 | 8 22 | 6 19 | 3 17 31",
  ].forEach((t, i) => vergleiche(S("Restmüll", i + 1, 2), t));
  // R1 bis R10, pink
  ["25 | 22 | 22 | 19 | 18 | 14 | 12 | 9 | 6 | 4 | 2 29 | 27", "26 | 23 | 23 | 20 | 19 | 15 | 13 | 10 | 7 | 5 | 3 30 | 28",
    "27 | 24 | 24 | 21 | 20 | 16 | 14 | 11 | 8 | 6 | 4 | 1 29", "28 | 25 | 25 | 22 | 21 | 17 | 15 | 12 | 9 | 7 | 5 | 2 30",
    "2 29 | 26 | 19 | 23 | 22 | 18 | 16 | 13 | 10 | 8 | 6 | 3 31",
  ].forEach((t, i) => vergleiche(S("Restmüll", i + 1, 4), t));
  // W1 bis W10 und B1 bis B8, Bezirke 9 und 10 haben Bio am Donnerstag
  ["4 18 | 1 15 | 1 15 30 | 12 26 | 10 24 | 7 21 | 5 19 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20",
    "5 19 | 2 16 | 2 16 31 | 13 27 | 11 25 | 8 22 | 6 20 | 3 17 31 | 14 28 | 12 26 | 9 23 | 7 21",
    "6 20 | 3 17 | 3 17 | 1 14 28 | 12 26 | 9 23 | 7 21 | 4 18 | 1 15 29 | 13 27 | 10 24 | 8 22",
    "7 21 | 4 18 | 4 18 | 2 15 29 | 13 28 | 10 24 | 8 22 | 5 19 | 2 16 30 | 14 28 | 11 25 | 9 23",
    "8 22 | 5 19 | 5 19 | 3 16 30 | 14 29 | 11 25 | 9 23 | 6 20 | 3 17 | 1 15 29 | 12 26 | 10 24",
  ].forEach((t, i) => { vergleiche(S(GELB, i + 1, 2), t); if (i < 4) vergleiche(S("Biotonne", i + 1, 2), t); });
  assert.equal(S("Biotonne", 5, 2), undefined);
  // P1, P3, P5, P7, P9
  ["4 | 1 | 1 30 | 26 | 24 | 21 | 19 | 16 | 13 | 11 | 8 | 6", "5 | 2 | 2 31 | 27 | 25 | 22 | 20 | 17 | 14 | 12 | 9 | 7",
    "6 | 3 | 3 | 1 28 | 26 | 23 | 21 | 18 | 15 | 13 | 10 | 8", "7 | 4 | 4 | 2 29 | 28 | 24 | 22 | 19 | 16 | 14 | 11 | 9",
    "8 | 5 | 5 | 3 30 | 29 | 25 | 23 | 20 | 17 | 15 | 12 | 10",
  ].forEach((t, i) => vergleiche(S("Papiertonne", i + 1, 4, "Borghorst"), t));
  // P2, P4, P6, P8, P10
  ["11 | 8 | 8 | 5 | 3 31 | 28 | 26 | 23 | 20 | 18 | 15 | 13", "12 | 9 | 9 | 6 | 4 | 1 29 | 27 | 24 | 21 | 19 | 16 | 14",
    "13 | 10 | 10 | 7 | 5 | 2 30 | 28 | 25 | 22 | 20 | 17 | 15", "14 | 11 | 11 | 8 | 7 | 3 | 1 29 | 26 | 23 | 21 | 18 | 16",
    "15 | 12 | 12 | 9 | 8 | 4 | 2 30 | 27 | 24 | 22 | 19 | 17",
  ].forEach((t, i) => vergleiche(S("Papiertonne", i + 1, 4, "Burgsteinfurt"), t));
});

test("Die Antworten decken jede abgelesene Verschiebung ab", () => {
  for (const k of KALENDER) for (const [von, nach] of Object.entries(k.verschoben)) {
    const [konflikt] = berechne({ start: von, wochen: 4 }).konflikte.filter((x) => x.tag === von);
    if (!konflikt) { assert.ok(von >= "2027-06-07" && von <= "2027-06-11", von); continue; } // Betriebsausflug
    const tage = [konflikt.frueher, konflikt.spaeter, ...werktage(plus(von, -7), plus(von, 7))];
    assert.ok(tage.includes(nach), `${k.ort} ${von}`);
    assert.ok(berechne({ start: von, wochen: 4, wahl: { [von]: nach } }).termine.includes(nach));
  }
});

test("Feiertage in NRW", () => {
  for (const [tag, name] of Object.entries({
    "2027-03-26": "Karfreitag", "2027-03-29": "Ostermontag", "2027-05-06": "Christi Himmelfahrt", "2027-05-17": "Pfingstmontag",
    "2027-05-27": "Fronleichnam", "2027-11-01": "Allerheiligen", "2026-04-06": "Ostermontag", "2028-04-17": "Ostermontag", "2027-03-28": "", "2027-01-06": "",
  })) assert.equal(feiertag(tag), name, tag);
});

test("Eigene Angaben ergeben mit den richtigen Antworten den Plan der Stadt", () => {
  const wahl = { "2027-03-22": "frueher", "2027-05-17": "spaeter", "2027-05-03": "bleibt", "2027-11-01": "spaeter", "2027-05-31": "bleibt" };
  assert.deepEqual(berechne({ start: "2027-01-11", wochen: 2, wahl }).termine, plan("Hopsten", "Biotonne", 1, 2).termine);
});

test("Feiertagswochen: fragen statt raten", () => {
  const e = (wahl) => berechne({ start: "2027-01-05", wochen: 1, wahl });
  assert.deepEqual(e({}).konflikte.filter((k) => !k.wahl).map((k) => k.tag), ["2027-02-09", "2027-03-23", "2027-03-30", "2027-05-04", "2027-05-18", "2027-05-25", "2027-11-02"]);
  assert.ok(e({ "2027-03-23": "frueher" }).termine.includes("2027-03-22"));
  assert.ok(!e({ "2027-05-18": "entfaellt" }).termine.includes("2027-05-18"));
  assert.deepEqual(e({ "2027-03-30": "unklar" }).pruefen, ["2027-03-27"]);
  assert.ok(e({ "2027-03-23": "2027-03-19" }).termine.includes("2027-03-19"));
});

test("Serie mit verschobenem Tag", () => {
  const s = erkenneSerie(plan("Ibbenbüren", "Papiercontainer", 1, 2).termine);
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
  const p = plan("Ibbenbüren", "Papiercontainer", 1, 2);
  const ics = (ab, vorher = 1) => schreibeICS({ ort: "Ibbenbüren", ab, erinnerung: { vorher, uhr: "18:00" }, eintraege: [{ id: p.id, titel: p.art, notiz: "Grüße, " + "ä".repeat(80), termine: p.termine, verschoben: p.verschoben }] });
  const text = ics("2026-12-22");
  for (const z of text.split("\r\n")) assert.ok(Buffer.byteLength(z) <= 75 && !z.includes("\n"), z);
  assert.match(text, /RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=26\r\nEXDATE;VALUE=DATE:20270329/);
  assert.equal(new Set(text.match(/UID:.*/g)).size, 2);
  const spaet = ics("2027-06-09", 0);
  assert.ok(spaet.includes("DTSTART;VALUE=DATE:20270621") && !spaet.includes("VALARM"));
});
