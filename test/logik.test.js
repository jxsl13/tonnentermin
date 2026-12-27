import test from "node:test";
import assert from "node:assert/strict";
import { KALENDER, KORREKTUREN, ORTE } from "../docs/daten.js";
import { beschreibe, gebiete, liste, sucheStrassen, termine, terminliste, tonnenAus } from "../docs/live.js";
import { angaben, ausListe, berechne, feiertag, heute, naechsterBesuch, plaeneAus, plus, schreibeICS, schreibeMail, serienAus, trigger, werktage, wochentag } from "../docs/logik.js";

const PLAENE = plaeneAus(KALENDER);
const plan = (ort, art, wochentag, wochen, bezirk) => PLAENE.find((p) => p.ort === ort && p.art === art && p.wochentag === wochentag && p.wochen === wochen && p.bezirk === bezirk);
const GELB = "Gelber Sack oder Gelbe Tonne";
/** "4 18 | 1 15 | ..." ist je Monat eine Liste von Tagen, so wie sie im PDF markiert sind. */
const abgelesen = (text) => text.split("|").flatMap((tage, m) => tage.trim().split(/\s+/).filter(Boolean).map((t) => `2027-${String(m + 1).padStart(2, "0")}-${t.padStart(2, "0")}`));
const vergleiche = (p, text) => assert.deepEqual(p.termine, abgelesen(text), `${p.ort} ${p.id}`);

test("Daten sind stimmig", () => {
  assert.equal(ORTE.length, 24);
  for (const o of ORTE) {
    assert.match(o.telefon, /^0\d+ [\d-]+$/);
    // Nur Sammelpostfächer, keine Adressen einzelner Mitarbeiter
    assert.match(o.mail.join("@"), /^(abfall|abfallberatung|info|gemeinde|stadt|rathaus|post|kontakt)@[a-z-]+\.de$/);
  }
  assert.equal(new Set(ORTE.map((o) => o.mail.join("@"))).size, 24);
  assert.equal(new Set(PLAENE.map((p) => p.ort + p.id)).size, PLAENE.length);
  for (const k of KALENDER) {
    assert.ok(ORTE.some((o) => o.name === k.ort), k.ort);
    for (const t of k.touren) if (!t.termine) assert.equal(wochentag(t.woche), 1, `${k.ort} ${t.art}: woche ist kein Montag`);
    for (const [von, nach] of Object.entries(k.verschoben)) {
      assert.ok(wochentag(von) <= 5 && wochentag(nach) <= 6 && !feiertag(nach), `${k.ort} ${von}`);
      assert.ok(PLAENE.some((p) => p.ort === k.ort && p.verschoben[nach] === von), `${k.ort}: ${von} trifft keine Tour`);
    }
    for (const tag of Object.keys(k.hinweise ?? {})) assert.ok(PLAENE.some((p) => p.ort === k.ort && p.hinweise[tag]), `${k.ort}: Hinweis ${tag}`);
  }
  for (const p of PLAENE) {
    assert.deepEqual(p.termine, [...new Set(p.termine)].sort(), p.id);
    assert.ok(!p.termine.some((t) => feiertag(t) || wochentag(t) === 7), `${p.ort} ${p.id}: Abfuhr an einem Feiertag oder Sonntag`);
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
  // Restmüllcontainer: grün alle 2 Wochen, rot alle 4 Wochen, schwarz jede Woche
  vergleiche(plan("Ibbenbüren", "Restmüllcontainer", 3, 2), "6 20 | 3 17 | 3 17 31 | 14 28 | 12 26 | 9 23 | 7 21 | 4 18 | 1 15 29 | 13 27 | 10 24 | 8 22");
  vergleiche(plan("Ibbenbüren", "Restmüllcontainer", 4, 2), "7 21 | 4 18 | 4 18 | 1 15 29 | 13 28 | 10 24 | 8 22 | 5 19 | 2 16 30 | 14 28 | 11 25 | 9 23");
  vergleiche(plan("Ibbenbüren", "Restmüllcontainer", 3, 4), "20 | 17 | 17 | 14 | 12 | 9 | 7 | 4 | 1 29 | 27 | 24 | 22");
  vergleiche(plan("Ibbenbüren", "Restmüllcontainer", 4, 4), "21 | 18 | 18 | 15 | 13 | 10 | 8 | 5 | 2 30 | 28 | 25 | 23");
  const donnerstags = plan("Ibbenbüren", "Restmüllcontainer", 4, 1), gemischt = plan("Ibbenbüren", "Restmüllcontainer", 3, 1);
  vergleiche(donnerstags, "7 14 21 28 | 4 11 18 25 | 4 11 18 25 | 1 8 15 22 29 | 7 13 20 28 | 3 10 17 24 | 1 8 15 22 29 | 5 12 19 26 | 2 9 16 23 30 | 7 14 21 28 | 4 11 18 25 | 2 9 16 23 30");
  // Ist in der Woche ein Mittwoch schwarz, gilt der, sonst der Donnerstag.
  const mittwochs = plan("Ibbenbüren", "Restmüllcontainer", 3, 2).termine;
  assert.deepEqual(gemischt.termine, donnerstags.termine.map((t) => mittwochs.find((m) => m < t && plus(m, 3) > t) ?? t));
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

test("Neuenkirchen entspricht dem PDF", () => {
  const N = (...a) => plan("Neuenkirchen", ...a);
  vergleiche(N("Restmüll", 5, 4), "2 29 | 26 | 25 | 23 | 22 | 18 | 16 | 13 | 10 | 8 | 6 | 3 31");
  vergleiche(N("Biotonne", 5, 2), "8 22 | 5 19 | 5 19 | 3 16 30 | 14 29 | 11 25 | 9 23 | 6 20 | 3 17 | 1 15 29 | 12 26 | 10 24");
  vergleiche(N("Papiertonne", 5, 4), "15 | 12 | 12 | 9 | 8 | 4 | 2 30 | 27 | 24 | 22 | 19 | 17");
  vergleiche(N(GELB, 1, 2, "St. Arnold oder Außenbereich"), "11 25 | 8 22 | 8 20 | 5 19 | 3 18 31 | 14 28 | 12 26 | 9 23 | 6 20 | 4 18 | 2 15 29 | 13 27");
  vergleiche(N(GELB, 2, 2, "Neuenkirchen-Ort (Innenbereich)"), "12 26 | 9 23 | 9 22 | 6 20 | 4 19 | 1 15 29 | 13 27 | 10 24 | 7 21 | 5 19 | 3 16 30 | 14 28");
  assert.deepEqual(PLAENE.filter((p) => Object.keys(p.hinweise).length).map((p) => p.ort + " " + p.art), ["Neuenkirchen Biotonne"]);
});

test("Metelen entspricht dem PDF", () => {
  vergleiche(plan("Metelen", "Restmüll", 2, 4), "12 | 9 | 9 | 7 | 4 | 1 29 | 27 | 24 | 21 | 19 | 16 | 14");
  vergleiche(plan("Metelen", GELB, 3, 4), "13 | 10 | 10 | 8 | 5 | 2 30 | 28 | 25 | 22 | 20 | 17 | 15");
  vergleiche(plan("Metelen", "Biotonne", 4, 2), "14 28 | 11 25 | 11 24 | 9 22 | 7 21 | 3 17 | 1 15 29 | 12 26 | 9 23 | 7 21 | 5 18 | 2 16 30");
  vergleiche(plan("Metelen", "Papiertonne", 2, 4), "26 | 23 | 22 | 20 | 19 | 15 | 13 | 10 | 7 | 5 | 3 30 | 28");
});

test("Horstmar entspricht dem PDF", () => {
  vergleiche(plan("Horstmar", "Restmüll", 1, 2), "11 25 | 8 22 | 8 22 | 5 19 | 3 18 31 | 14 28 | 12 26 | 9 23 | 6 20 | 4 18 | 2 15 29 | 13 27");
  vergleiche(plan("Horstmar", GELB, 2, 2), "12 26 | 9 23 | 9 22 | 6 20 | 4 19 | 1 15 29 | 13 27 | 10 24 | 7 21 | 5 19 | 3 16 30 | 14 28");
  vergleiche(plan("Horstmar", "Biotonne", 1, 2), "4 18 | 1 15 | 1 15 25 | 12 26 | 10 24 | 7 21 | 5 19 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20");
  vergleiche(plan("Horstmar", "Papiertonne", 5, 4), "22 | 19 | 19 | 16 | 14 | 11 | 9 | 6 | 3 | 1 29 | 26 | 24");
});

test("Hörstel entspricht dem PDF", () => {
  // Hier je Tag statt je Bezirk: R Restmüll, B Biotonne und Gelbe Tonne, P Papier
  const gelesen = [
    "4:BA 5:BB 6:R2A 7:R1B 8:PC 11:R1D+R2C 12:R1A+R2B 13:BC 14:BD 15:PD 18:BA 19:BB 20:R1C 21:R2D 22:PA 25:R2A 26:R1B 27:BC 28:BD 29:PB",
    "1:BA 2:BB 3:R2C 4:R1D 5:PC 9:R1A+R2B 10:BC 11:BD 12:PD 15:BA 16:BB 17:R1C 18:R2D 22:R2A 23:R1B 24:BC 25:BD 26:PA",
    "1:BA 2:BB 3:R2C 4:R1D 5:PB 8:R1A 9:R2B 10:BC 11:BD 12:PC 15:BA 16:BB 17:R1C 18:R2D 19:PD 22:R2A 23:R1B 24:BC 25:BD 30:BA 31:BB",
    "1:R1D+R2C 2:PA 5:R1A 6:R2B 7:BC 8:BD 9:PB 12:BA 13:BB 14:R1C 15:R2D 16:PC 19:R2A 20:R1B 21:BC 22:BD 23:PD 26:BA 27:BB 28:R2C 29:R1D 30:PA",
    "3:R1A+R2B 4:BC 5:BD 10:PB 11:BA 12:BB 13:R1C+R2D 14:PC 18:R1B+R2A 19:BC 20:BD 21:PD 24:BA 25:BB 26:R1D+R2C 31:PA",
    "1:R1A+R2B 2:BC 3:BD 4:PB 7:BA 8:BB 9:R1C 10:R2D 11:PC 14:R2A 15:R1B 16:BC 17:BD 18:PD 21:BA 22:BB 23:R2C 24:R1D 28:R1A 29:R2B 30:BC",
    "1:BD 2:PA 5:BA 6:BB 7:R1C 8:R2D 9:PB 12:R2A 13:R1B 14:BC 15:BD 16:PC 19:BA 20:BB 21:R2C 22:R1D 23:PD 26:R1A 27:R2B 28:BC 29:BD",
    "2:BA 3:BB 4:R1C 5:R2D 6:PA 9:R2A 10:R1B 11:BC 12:BD 13:PB 16:BA 17:BB 18:R2C 19:R1D 20:PC 23:R1A 24:R2B 25:BC 26:BD 27:PD 30:BA 31:BB",
    "1:R1C 2:R2D 6:R2A 7:R1B 8:BC 9:BD 10:PA 13:BA 14:BB 15:R2C 16:R1D 17:PB 20:R1A 21:R2B 22:BC 23:BD 24:PC 27:BA 28:BB 29:R1C 30:R2D",
    "1:PD 4:R2A 5:R1B 6:BC 7:BD 11:BA 12:BB 13:R2C 14:R1D 15:PA 18:R1A 19:R2B 20:BC 21:BD 22:PB 25:BA 26:BB 27:R1C 28:R2D 29:PC",
    "2:R1B+R2A 3:BC 4:BD 5:PD 8:BA 9:BB 10:R2C 11:R1D 15:R1A 16:R2B 17:BC 18:BD 19:PA 22:BA 23:BB 24:R1C 25:R2D 26:PB 29:R2A 30:R1B",
    "1:BC 2:BD 3:PC 6:BA 7:BB 8:R2C 9:R1D 10:PD 13:R1A 14:R2B 15:BC 16:BD 17:PA 20:BA 21:BB 22:R1C+R2D 23:R1B+R2A",
  ];
  const kuerzel = { Restmüll: "R", Biotonne: "B", [GELB]: "B", Papiertonne: "P" };
  const tage = {};
  for (const p of PLAENE.filter((x) => x.ort === "Hörstel")) for (const t of p.termine) (tage[t] ??= new Set()).add(kuerzel[p.art] + p.bezirk.replace("Bezirk ", "").replace(" ", ""));
  assert.equal(PLAENE.filter((p) => p.ort === "Hörstel").length, 20);
  const daten = gelesen.map((_, m) => Object.keys(tage).filter((t) => +t.slice(5, 7) === m + 1).sort().map((t) => `${+t.slice(8)}:${[...tage[t]].sort().join("+")}`).join(" "));
  assert.deepEqual(daten, gelesen);
});

// Je Tonne alle Tage von Januar bis Dezember, so wie die Terminabfrage der EGST sie nennt.
const EGST = {
  Altenberge: [
    ["Restmüll", undefined, "6 20|3 17|3 17|1 14 28|12 26|9 23|7 21|4 18|1 15 29|13 27|10 24|8 22"],
    ["Biotonne", undefined, "13 27|10 23|10 23|7 21|5 20|2 16 30|14 28|11 25|8 22|6 20|4 17|1 15 29"],
    ["Papiertonne", "Innenbereich", "22|19|19|16|14|11|9|6|3|1 29|26|24"],
    ["Papiertonne", "Außenbereich westlich der L 510", "|19||16||11||6||1|26|"],
    ["Papiertonne", "Außenbereich östlich der L 510", "22||19||14||9||3|29||24"],
    ["Gelber Sack oder Gelbe Tonne", undefined, "12 26|9 22|9 22|6 20|4 19|1 15 29|13 27|10 24|7 21|5 19|3 16 30|14 28"],
  ],
  Laer: [
    ["Restmüll", undefined, "5 19|2 16|2 16 31|13 27|11 25|8 22|6 20|3 17 31|14 28|12 26|9 23|7 21"],
    ["Biotonne", undefined, "4 18|1 15|1 15 30|12 26|10 24|7 21|5 19|2 16 30|13 27|11 25|8 22|6 20"],
    ["Papiertonne", undefined, "25|22|20|19|18|14|12|9|6|4|2 29|27"],
    ["Gelber Sack oder Gelbe Tonne", undefined, "14 28|11 25|11 24|8 22|7 21|3 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30"],
  ],
  Lienen: [
    ["Restmüll", undefined, "28|25|24|22|21|17|15|12|9|7|5|2 30"],
    ["Biotonne", undefined, "7 21|4 18|4 18|2 15 29|13 28|10 24|8 22|5 19|2 16 30|14 28|11 25|9 23"],
    ["Papiertonne", undefined, "14|11|11|8|7|3|1 29|26|23|21|18|16"],
    ["Gelber Sack oder Gelbe Tonne", undefined, "6 20|3 17|3 17|1 14 28|12 26|9 23|7 21|4 18|1 15 29|13 27|10 24|8 22"],
  ],
  Mettingen: [
    ["Restmüll", undefined, "13|10|10|7|5|2 30|28|25|22|20|17|15"],
    ["Biotonne", undefined, "6 20|3 17|3 17|1 14 28|12 26|9 23|7 21|4 18|1 15 29|13 27|10 24|8 22"],
    ["Papiertonne", undefined, "27|24|23|21|20|16|14|11|8|6|4|1 29"],
    ["Gelber Sack oder Gelbe Tonne", undefined, "7 21|4 18|4 18|2 15 29|13 28|10 24|8 22|5 19|2 16 30|14 28|11 25|9 23"],
  ],
  Nordwalde: [
    ["Restmüll", undefined, "6 20|3 17|3 17 31|14 28|12 26|9 23|7 21|4 18|1 15 29|13 27|10 24|8 22"],
    ["Biotonne", undefined, "13 27|10 24|10 24|7 21|5 19|2 16 30|14 28|11 25|8 22|6 20|3 17|1 15 29"],
    ["Papiertonne", undefined, "8|5|5|2 30|28|25|23|20|17|15|12|10"],
    ["Gelber Sack oder Gelbe Tonne", undefined, "2 15 29|12 26|12 25|9 23|8 22|4 18|2 16 30|13 27|10 24|8 22|6 19|3 17 31"],
  ],
  Recke: [
    ["Restmüll", undefined, "7|4|4|2 29|28|24|22|19|16|14|11|9"],
    ["Biotonne", undefined, "14 28|11 25|11 24|8 22|7 21|3 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30"],
    ["Papiertonne", undefined, "21|18|18|15|13|10|8|5|2 30|28|25|23"],
    ["Gelber Sack oder Gelbe Tonne", undefined, "19|16|16|13|11|8|6|3 31|28|26|23|21"],
  ],
  Saerbeck: [
    ["Restmüll", undefined, "21|18|18|15|13|10|8|5|2 30|28|25|23"],
    ["Biotonne", undefined, "5 19|2 16|2 16 30|13 27|11 25|8 22|6 20|3 17 31|14 28|12 26|9 23|7 21"],
    ["Papiertonne", undefined, "7|4|4|1 29|26|24|22|19|16|14|11|9"],
    ["Gelber Sack oder Gelbe Tonne", undefined, "4 18|1 15|1 13 30|12 26|10 24|7 21|5 19|2 16 30|13 27|11 25|8 22|6 20"],
  ],
  Westerkappeln: [
    ["Restmüll", undefined, "12|9|9|6|4|1 29|27|24|21|19|16|14"],
    ["Biotonne", undefined, "5 19|2 16|2 16 31|13 27|11 25|8 22|6 20|3 17 31|14 28|12 26|9 23|7 21"],
    ["Papiertonne", undefined, "26|23|22|20|19|15|13|10|7|5|3 30|28"],
    ["Gelber Sack oder Gelbe Tonne", "nördlich von Mettinger und Osnabrücker Straße", "13 27|10 24|10 23|7 21|5 20|2 16 30|14 28|11 25|8 22|6 20|4 17|1 15 29"],
    ["Gelber Sack oder Gelbe Tonne", "südlich von Mettinger und Osnabrücker Straße", "14 28|11 25|11 24|8 22|7 21|3 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30"],
  ],
};

test("Orte aus der EGST-Abfrage entsprechen dem Original", () => {
  for (const [ort, tonnen] of Object.entries(EGST)) {
    assert.equal(PLAENE.filter((p) => p.ort === ort).length, tonnen.length, ort);
    for (const [art, bezirk, tage] of tonnen) {
      const p = PLAENE.filter((x) => x.ort === ort && x.art === art && x.bezirk === bezirk);
      assert.equal(p.length, 1, `${ort} ${art} ${bezirk}`);
      assert.deepEqual(p[0].termine, ausListe(2027, tage), `${ort} ${art} ${bezirk}`);
    }
  }
});

test("Wettringen entspricht dem Umweltkalender 2027 der Gemeinde", () => {
  const W = (art, bezirk) => PLAENE.find((p) => p.ort === "Wettringen" && p.art === art && p.bezirk === bezirk);
  const rest = "21|18|18|15|13|10|8|5|2 30|28|25|23";
  assert.equal(PLAENE.filter((p) => p.ort === "Wettringen").length, 5);
  vergleiche(W("Restmüll", "Übriges Gemeindegebiet"), rest);
  vergleiche(W("Restmüll", "Außentour"), "2 " + rest);
  vergleiche(W("Biotonne"), "14 28|11 25|11 24|8 22|7 21|3 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30");
  vergleiche(W("Papiertonne"), "7|4|4|2 29|28|24|22|19|16|14|11|9");
  vergleiche(W("Gelber Sack oder Gelbe Tonne"), "27|24|23|21|20|16|14|11|8|6|4|1 29");
  for (const [bezirk, ersteAbfuhr] of [["Außentour", "2027-01-02"], ["Übriges Gemeindegebiet", "2027-01-21"]]) {
    const p = W("Restmüll", bezirk);
    for (const [ab, ersterTag] of [["2027-01-01", ersteAbfuhr], ["2027-01-03", "2027-01-21"]]) {
      const text = schreibeICS({ ort: p.ort, ab, erinnerung: { vorher: 0 },
        eintraege: [{ id: p.id, titel: p.art, notiz: "", termine: p.termine }] });
      const tage = lies(text).flat().map((x) => x.tag);
      assert.equal(tage[0], ersterTag, bezirk);
      assert.deepEqual(tage, p.termine.filter((t) => t >= ab), bezirk);
    }
  }
});

// Alle verschiedenen Pläne aus 435 Adressen in Greven und 1.100 in Rheine.
// Greven ist an vier Tagen nach dem Grevenkalender berichtigt.
const STRASSENWEISE = {
  Greven: [
    ["Restmüll", "11 25|8 22|8 20|5 19|3 18 31|14 28|12 26|9 23|6 20|4 18|2 15 29|13 27"],
    ["Restmüll", "2 15 29|12 26|12 25|9 23|8 22|4 18|2 16 30|13 27|10 24|8 22|6 19|3 17 31"],
    ["Restmüll", "13 27|10 24|10 23|7 21|5 20|2 16 30|14 28|11 25|8 22|6 20|4 17|1 15 29"],
    ["Restmüll", "12 26|9 23|9 22|6 20|4 19|1 15 29|13 27|10 24|7 21|5 19|3 16 30|14 28"],
    ["Restmüll", "14 28|11 25|11 24|8 22|7 21|3 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30"],
    ["Biotonne", "4 18|1 15|1 15 30|12 26|10 24|7 21|5 19|2 16 30|13 27|11 25|8 22|6 20"],
    ["Biotonne", "8 22|5 19|5 19|3 16 30|14 29|11 25|9 23|6 20|3 17|1 15 29|12 26|10 24"],
    ["Biotonne", "6 20|3 17|3 17|1 14 28|12 26|9 23|7 21|4 18|1 15 29|13 27|10 24|8 22"],
    ["Biotonne", "5 19|2 16|2 16 31|13 27|11 25|8 22|6 20|3 17 31|14 28|12 26|9 23|7 21"],
    ["Biotonne", "7 21|4 18|4 18|2 15 29|13 28|10 24|8 22|5 19|2 16 30|14 28|11 25|9 23"],
    ["Papiertonne", "2|5|5|3 30|7|4|2|6|3|1|5|3"],
    ["Papiertonne", "15|19|19|16|21|18|16|20|17|15|19|17"],
    ["Papiertonne", "22|26|27|23|29|25|23|27|24|22|26|24"],
    ["Papiertonne", "8|12|12|9|14|11|9|13|10|8|12|10"],
    ["Gelber Sack oder Gelbe Tonne", "2 15 29|12 26|12 25|9 23|8 22|4 18|2 16 30|13 27|10 24|8 22|6 19|3 17 31"],
    ["Gelber Sack oder Gelbe Tonne", "11 25|8 22|8 20|5 19|3 18 31|14 28|12 26|9 23|6 20|4 18|2 15 29|13 27"],
    ["Gelber Sack oder Gelbe Tonne", "14 28|11 25|11 24|8 22|7 21|2 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30"],
    ["Gelber Sack oder Gelbe Tonne", "12 27|10 24|10 23|7 21|5 20|1 16 30|14 28|11 24|8 22|6 20|4 17|1 15 29"],
  ],
  Rheine: [
    ["Restmüll", "2 15 29|12 26|12 27|9 23|7 22|4 18|2 16 30|13 27|10 24|8 22|6 19|3 17 31"],
    ["Restmüll", "13 27|10 24|10 24|7 21|5 20|2 16 30|14 28|11 25|8 22|6 20|4 17|1 15 29"],
    ["Restmüll", "11 25|8 22|8 22|5 19|3 18 31|14 28|12 26|9 23|6 20|4 18|2 15 29|13 27"],
    ["Restmüll", "14 28|11 25|11 25|8 22|7 21|3 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30"],
    ["Restmüll", "12 26|9 23|9 23|6 20|4 19|1 15 29|13 27|10 24|7 21|5 19|3 16 30|14 28"],
    ["Biotonne", "8 22|5 19|5 19|3 16 30|14 29|11 25|9 23|6 20|3 17|1 15 29|12 26|10 23"],
    ["Biotonne", "6 20|3 17|3 17|1 14 28|12 26|9 23|7 21|4 18|1 15 29|13 27|10 24|8 22"],
    ["Biotonne", "4 18|1 15|1 15 30|12 26|10 24|7 21|5 19|2 16 30|13 27|11 25|8 22|6 20"],
    ["Biotonne", "7 21|4 18|4 18|2 15 29|13 28|10 24|8 22|5 19|2 16 30|14 28|11 25|9 23"],
    ["Biotonne", "5 19|2 16|2 16 31|13 27|11 25|8 22|6 20|3 17 31|14 28|12 26|9 23|7 21"],
    ["Papiertonne", "8|5|5|3 30|29|25|23|20|17|15|12|10"],
    ["Papiertonne", "13|10|10|7|5|2 30|28|25|22|20|17|15"],
    ["Papiertonne", "25|22|22|19|18|14|12|9|6|4|2 29|27"],
    ["Papiertonne", "27|24|24|21|20|16|14|11|8|6|4|1 29"],
    ["Papiertonne", "28|25|25|22|21|17|15|12|9|7|5|2 30"],
    ["Papiertonne", "26|23|23|20|19|15|13|10|7|5|3 30|28"],
    ["Papiertonne", "4|1|1 30|26|24|21|19|16|13|11|8|6"],
    ["Papiertonne", "12|9|9|6|4|1 29|27|24|21|19|16|14"],
    ["Papiertonne", "6|3|3|1 28|26|23|21|18|15|13|10|8"],
    ["Papiertonne", "5|2|2 31|27|25|22|20|17|14|12|9|7"],
    ["Papiertonne", "7|4|4|2 29|28|24|22|19|16|14|11|9"],
    ["Papiertonne", "2 29|26|27|23|22|18|16|13|10|8|6|3 31"],
    ["Papiertonne", "11|8|8|5|3 31|28|26|23|20|18|15|13"],
    ["Papiertonne", "15|12|12|9|7|4|2 30|27|24|22|19|17"],
    ["Gelber Sack oder Gelbe Tonne", "27|24|24|21|20|16|14|11|8|6|4|1 29"],
    ["Gelber Sack oder Gelbe Tonne", "8|5|5|3 30|29|25|23|20|17|15|12|10"],
    ["Gelber Sack oder Gelbe Tonne", "19|16|16|13|11|8|6|3 31|28|26|23|21"],
    ["Gelber Sack oder Gelbe Tonne", "12|9|9|6|4|1 29|27|24|21|19|16|14"],
    ["Gelber Sack oder Gelbe Tonne", "26|23|23|20|19|15|13|10|7|5|3 30|28"],
    ["Gelber Sack oder Gelbe Tonne", "22|19|19|16|14|11|9|6|3|1 29|26|24"],
    ["Gelber Sack oder Gelbe Tonne", "20|17|17|14|12|9|7|4|1 29|27|24|22"],
    ["Gelber Sack oder Gelbe Tonne", "4|1|1 30|26|24|21|19|16|13|11|8|6"],
    ["Gelber Sack oder Gelbe Tonne", "6|3|3|1 28|26|23|21|18|15|13|10|8"],
    ["Gelber Sack oder Gelbe Tonne", "28|25|25|22|21|17|15|12|9|7|5|2 30"],
    ["Gelber Sack oder Gelbe Tonne", "7|4|4|2 29|28|24|22|19|16|14|11|9"],
    ["Gelber Sack oder Gelbe Tonne", "5|2|2 31|27|25|22|20|17|14|12|9|7"],
    ["Gelber Sack oder Gelbe Tonne", "25|22|22|19|18|14|12|9|6|4|2 29|27"],
    ["Gelber Sack oder Gelbe Tonne", "13|10|10|7|5|2 30|28|25|22|20|17|15"],
    ["Gelber Sack oder Gelbe Tonne", "18|15|15|12|10|7|5|2 30|27|25|22|20"],
    ["Gelber Sack oder Gelbe Tonne", "14|11|11|8|7|3|1 29|26|23|21|18|16"],
    ["Gelber Sack oder Gelbe Tonne", "11|8|8|5|3 31|28|26|23|20|18|15|13"],
    ["Gelber Sack oder Gelbe Tonne", "15|12|12|9|8|4|2 30|27|24|22|19|17"],
    ["Gelber Sack oder Gelbe Tonne", "2 29|26|27|23|22|18|16|13|10|8|6|3 31"],
    ["Gelber Sack oder Gelbe Tonne", "21|18|18|15|13|10|8|5|2 30|28|25|23"],
  ],
};

test("Greven und Rheine entsprechen der Abfrage aller Straßen, Greven berichtigt nach dem Original", () => {
  for (const [ort, plaene] of Object.entries(STRASSENWEISE)) {
    const unsere = PLAENE.filter((p) => p.ort === ort);
    assert.equal(unsere.length, plaene.length, ort);
    assert.equal(new Set(unsere.map((p) => p.id)).size, unsere.length);
    for (const [art, tage] of plaene) assert.equal(unsere.filter((p) => p.art === art && p.termine.join() === ausListe(2027, tage).join()).length, 1, `${ort} ${art} ${tage}`);
    // Die Seite fragt nach dem nächsten Termin, deshalb darf er nie mehrdeutig sein.
    for (let d = "2026-12-22"; d < "2027-11-30"; d = plus(d, 1)) {
      const wahl = unsere.map((p) => [p.art, p.wochentag, p.termine.find((t) => t > d)].join());
      assert.equal(new Set(wahl).size, wahl.length, `${ort} ${d}`);
    }
  }
});

test("Ochtrup entspricht dem PDF", () => {
  const tage = (art) => [1, 2, 3, 4, 5].map((tag) => PLAENE.find((p) => p.ort === "Ochtrup" && p.art === art && p.wochentag === tag)?.termine);
  const liste = (...z) => z.map((x) => ausListe(2027, x));
  assert.deepEqual(tage("Restmüll"), liste(
    "18|15|15|12|10|7|5|2 30|27|25|22|20", "19|16|16|13|11|8|6|3 31|28|26|23|21", "20|17|17|14|12|9|7|4|1 29|27|24|22",
    "21|18|18|15|13|10|8|5|2 30|28|25|23", "22|19|19|16|14|11|9|6|3|1 29|26|24"));
  assert.deepEqual(tage("Papiertonne"), liste(
    "4|1|1 30|26|24|21|19|16|13|11|8|6", "5|2|2 31|27|25|22|20|17|14|12|9|7", "6|3|3|1 28|26|23|21|18|15|13|10|8",
    "7|4|4|2 29|28|24|22|19|16|14|11|9", "8|5|5|3 30|29|25|23|20|17|15|12|10"));
  assert.deepEqual(tage("Gelber Sack oder Gelbe Tonne"), liste(
    "4 18|1 15|1 15 30|12 26|10 24|7 21|5 19|2 16 30|13 27|11 25|8 22|6 20", "5 19|2 16|2 16 31|13 27|11 25|8 22|6 20|3 17 31|14 28|12 26|9 23|7 21",
    "6 20|3 17|3 17|1 14 28|12 26|9 23|7 21|4 18|1 15 29|13 27|10 24|8 22", "7 21|4 18|4 18|2 15 29|13 28|10 24|8 22|5 19|2 16 30|14 28|11 25|9 23",
    "8 22|5 19|5 19|3 16 30|14 29|11 25|9 23|6 20|3 17|1 15 29|12 26|10 24"));
  assert.deepEqual(tage("Biotonne"), [...liste(
    "11 25|8 22|8 20|5 19|3 18 31|14 28|12 26|9 23|6 20|4 18|2 15 29|13 27", "12 26|9 23|9 22|6 20|4 19|1 15 29|13 27|10 24|7 21|5 19|3 16 30|14 28",
    "13 27|10 24|10 23|7 21|5 20|2 16 30|14 28|11 25|8 22|6 20|4 17|1 15 29", "14 28|11 25|11 24|8 22|7 21|3 17|1 15 29|12 26|9 23|7 21|5 18|2 16 30"), undefined]);
});

test("Die Antworten decken jede abgelesene Verschiebung ab", () => {
  for (const k of KALENDER) for (const [von, nach] of Object.entries(k.verschoben)) {
    const [konflikt] = berechne({ start: von, wochen: 4 }).konflikte.filter((x) => x.tag === von);
    if (!konflikt) { // Wochen ohne Feiertag, zum Beispiel wegen eines Betriebsausflugs in Ibbenbüren
      const [ab, bis] = { Ibbenbüren: ["06-07", "06-11"], Metelen: ["04-06", "04-08"], Altenberge: ["02-23", "02-24"], Saerbeck: ["03-15", "03-15"], Rheine: ["12-24", "12-24"] }[k.ort] ?? [];
      assert.ok(von >= `2027-${ab}` && von <= `2027-${bis}`, `${k.ort} ${von}`);
      continue;
    }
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
  const { termine } = plan("Ibbenbüren", "Papiercontainer", 1, 2);
  const [s, ...rest] = serienAus(termine);
  assert.deepEqual([s.takt, s.tage, rest], [14, termine, []]);
  assert.deepEqual(termine.filter((t, i) => t !== plus(s.start, i * 14)), ["2027-03-30"]);
  // Fällt eine Abfuhr aus, beginnt danach eine zweite Serie.
  const luecke = Array.from({ length: 12 }, (_, i) => plus("2027-01-04", 7 * i)).filter((t) => t !== "2027-02-15");
  assert.deepEqual(serienAus(luecke).map((x) => [x.start, x.takt, x.tage.length]), [["2027-01-04", 7, 6], ["2027-02-22", 7, 5]]);
  assert.deepEqual(serienAus(["2027-01-04"]), [{ start: "2027-01-04", tage: ["2027-01-04"] }]);
  assert.deepEqual(serienAus([]), []);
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
  assert.match(text, /RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=26\r\n/);
  assert.match(text, /DTSTART;VALUE=DATE:20270330\r\nDTEND;VALUE=DATE:20270331\r\nRECURRENCE-ID;VALUE=DATE:20270329\r\n/);
  assert.equal(text.match(/BEGIN:VEVENT/g).length, 2);
  assert.equal(new Set(text.match(/UID:.*/g)).size, 1);
  const spaet = ics("2027-06-09", 0);
  assert.ok(spaet.includes("DTSTART;VALUE=DATE:20270621") && !spaet.includes("VALARM"));
});

/** Liest die Kalenderdatei wie ein Kalender: Serie ausrollen, dann die Ausnahmen einsetzen. */
function lies(text) {
  const tag = (m) => m?.replace(/(\d{4})(\d\d)(\d\d)/, "$1-$2-$3");
  const serien = new Map();
  for (const e of text.replaceAll("\r\n ", "").split("BEGIN:VEVENT").slice(1)) {
    const uid = e.match(/UID:(.*)/)[1], start = tag(e.match(/DTSTART;VALUE=DATE:(\d+)/)[1]), titel = e.match(/SUMMARY:(.*)/)[1];
    const platz = tag(e.match(/RECURRENCE-ID;VALUE=DATE:(\d+)/)?.[1]);
    const [, wochen = 1, anzahl = 1] = e.match(/INTERVAL=(\d+);COUNT=(\d+)/) ?? [];
    if (platz) {
      const s = serien.get(uid), i = s.findIndex((x) => x.platz === platz);
      assert.ok(i >= 0, `${uid} ${platz}`);
      // Regel von Outlook: nicht auf oder über den Platz davor oder danach
      assert.ok((!s[i - 1] || start > s[i - 1].platz) && (!s[i + 1] || start < s[i + 1].platz), `${uid} ${start}`);
      s[i] = { platz, tag: start, titel };
    } else {
      assert.ok(!serien.has(uid), uid);
      serien.set(uid, Array.from({ length: +anzahl }, (_, i) => plus(start, 7 * wochen * i)).map((t) => ({ platz: t, tag: t, titel })));
    }
  }
  return [...serien.values()];
}

test("Die Kalenderdatei enthält für jeden Plan eine Serie mit genau den abgelesenen Tagen", () => {
  for (const p of PLAENE) for (const ab of ["2027-01-01", "2027-05-10"]) {
    const text = schreibeICS({ ort: p.ort, ab, erinnerung: { vorher: 1, uhr: "18:00" }, eintraege: [{ id: p.id, titel: p.art, notiz: "", termine: p.termine, verschoben: p.verschoben, hinweise: p.hinweise }] });
    const serien = lies(text);
    assert.equal(serien.length, 1, `${p.ort} ${p.id}`);
    assert.deepEqual(serien[0].map((x) => x.tag), p.termine.filter((t) => t >= ab), `${p.ort} ${p.id}`);
    assert.ok(!/EXDATE|RDATE/.test(text));
    if (ab > "2027-01-01") continue;
    const flach = text.replaceAll("\r\n ", "");
    assert.equal(flach.includes("Flohmarktbereich"), p.ort === "Neuenkirchen" && p.art === "Biotonne");
  }
});

test("Offene Feiertage stehen mit eigenem Titel in der Serie der Tonne", () => {
  const { termine, verschoben, pruefen } = berechne({ start: "2027-01-05", wochen: 1, wahl: { "2027-03-30": "unklar", "2027-05-18": "unklar" } });
  assert.equal(pruefen.length, 2);
  const abweichend = Object.fromEntries(pruefen.map((d) => [d, { titel: "Prüfen", notiz: "" }]));
  const serien = lies(schreibeICS({ ort: "Laer", ab: "2027-01-01", erinnerung: { vorher: 0 }, eintraege: [{ id: "x", titel: "Biotonne", notiz: "", termine, verschoben, abweichend }] }));
  assert.equal(serien.length, 1);
  assert.deepEqual(serien[0].map((x) => x.tag), termine);
  assert.deepEqual(serien[0].filter((x) => x.titel === "Prüfen").map((x) => x.tag), pruefen.toSorted());
});

test("E-Mail nennt Bekanntes und fragt nur nach dem Rest", () => {
  const mail = (tonnen, fertig) => schreibeMail({ ort: "Rheine", adresse: "a@b.de", jahr: "2027", tonnen, fertig });
  const t = { art: "Biotonne", plaene: [], offen: [] };
  const fragen = (m) => m.text.split("\r\n").filter((z) => z.startsWith("- "));
  assert.equal(fragen(mail([])).length, 2);
  assert.equal(fragen(mail([t])).length, 4);
  assert.deepEqual(fragen(mail([{ ...t, tag: 2, wochen: 2, start: "2027-01-05", offen: ["2027-03-23", "2027-11-02"] }])), ["- Auf welchen Tag fällt die Abfuhr in diesen Feiertagswochen: Di 23.03.2027, Di 02.11.2027?"]);
  assert.deepEqual(fragen(mail([{ ...t, plaene: PLAENE.filter((p) => p.ort === "Hörstel" && p.art === "Biotonne") }])), ["- In welchem Bezirk oder Ortsteil liegt meine Adresse?"]);
  assert.deepEqual(fragen(mail([{ ...t, tag: 5, wochen: 2 }], true)), ["- Stimmen diese Angaben für meine Adresse?"]);
  assert.equal(angaben({ bezirk: "Bezirk 1", tag: 1, wochen: 2 }), "Bezirk 1, Montag, alle 2 Wochen");

  const anfang = (adresse) => schreibeMail({ ort: "Rheine", adresse, jahr: "2027", tonnen: [] }).text;
  assert.ok(anfang("info@b.de").includes("an die Abfallberatung weiter") && !anfang("abfall@b.de").includes("weiter."));

  const m = mail([{ ...t, tag: 2, wochen: 2 }]);
  const u = new URL(m.url);
  assert.equal(u.protocol + u.pathname, "mailto:a@b.de");
  assert.ok(!m.url.includes("+") && m.url.includes("%0D%0A"));
  assert.equal(u.searchParams.get("subject"), "Abfuhrtermine 2027 in Rheine: Biotonne");
  assert.equal(u.searchParams.get("body"), m.text);

  // Längster Fall: jede Woche, alle Feiertage offen. Windows kürzt Adressen ab etwa 2.000 Zeichen.
  const offen = berechne({ start: "2026-12-23", wochen: 1 }).konflikte.map((k) => k.tag);
  const lang = mail([{ ...t, art: GELB, tag: 3, wochen: 1, start: "2026-12-23", offen }]);
  assert.ok(lang.url.length < 2000, String(lang.url.length));
});

/* ---------- Live-Abfrage ---------- */

const auswahl = (name, ...o) => `<select size="1" id="${name}_e2" name="${name}" class="awk">\n<option value="0">Bitte auswählen...</option>\n${o.map(([w, t]) => `<option value="${w}">${t}</option>`).join("\n")}</select>`;
const zeile = (tag, bez) => `<div class="awk-ui-widget-html-termin"><div class="awk-ui-widget-html-termin-wtag">Mo.</div>    <div class="awk-ui-widget-html-termin-tag">${tag}.</div><div class="awk-ui-widget-html-termin-farbe awk-ui-widget-html-termin-farbe-50"><span>&nbsp;</span></div><div class="awk-ui-widget-html-termin-bez">${bez}</div></div>`;
const monat = (name) => `<div class="awk-ui-widget-html-monat">${name}</div>`;

test("Live: Antworten der Abfrage lesen", () => {
  assert.deepEqual(liste(auswahl("f_id_strasse", [7, "Aldruper Brink  (ab HNr. 108)"], [8, "M&uuml;hlen &amp; Co"]), "f_id_strasse"), [{ id: "7", name: "Aldruper Brink (ab HNr. 108)" }, { id: "8", name: "Mühlen & Co" }]);
  assert.equal(liste(auswahl("f_id_strasse"), "f_id_bezirk"), null);
  const html = monat("März 2027") + zeile("01", "Biomüll") + zeile("06", "Schadstoffmobil (09:00 bis 11:30 Uhr, Sportplatz (Nord) Sportallee)") + monat("April 2027") + zeile("02", "Restmüll 4-Wo");
  assert.deepEqual(terminliste(html), [
    { tag: "2027-03-01", name: "Biomüll", hinweis: "" },
    { tag: "2027-03-06", name: "Schadstoffmobil", hinweis: "09:00 bis 11:30 Uhr, Sportplatz (Nord) Sportallee" },
    { tag: "2027-04-02", name: "Restmüll 4-Wo", hinweis: "" },
  ]);
  assert.throws(() => terminliste(monat("Marz 2027") + zeile("01", "Biomüll")));
});

test("Live: Fehler des Dienstes kommen als Fehler an", async (t) => {
  const antworte = (status, text) => t.mock.method(globalThis, "fetch", async () => new Response(text, { status }));
  antworte(500, "");
  await assert.rejects(gebiete("Laer"));
  antworte(200, "<p>Wartung</p>");
  await assert.rejects(gebiete("Laer"));
  const gesendet = [];
  t.mock.method(globalThis, "fetch", async (url, { method, body, credentials }) => {
    gesendet.push([method, credentials, new URL(url).searchParams.get("waction"), String(body)]);
    return new Response(url.endsWith("init") ? auswahl("f_id_kommune", [2594, "Laer"]) : auswahl("f_id_strasse", [1071, "alle Straßen"]));
  });
  assert.deepEqual(await gebiete("Laer"), { kommune: "2594", strassen: [{ id: "1071", name: "alle Straßen" }] });
  assert.deepEqual(gesendet, [["POST", "omit", "init", ""], ["POST", "omit", "auswahl_kommune_set", "f_id_kommune=2594"]]);
});

test("Live: noch keine Termine ist kein Ausfall", async (t) => {
  let antwort = auswahl("f_zeitraum", ["20270101-20271231", "2027"]);
  t.mock.method(globalThis, "fetch", async (url) => new Response(url.endsWith("auswahl_hnr_set") ? '<input type="hidden" name="f_abfallarten" value="50,161" />' : antwort));
  const frage = () => termine({ kommune: "1", strasse: "2", nummer: "2" }, "2027-12-31", "2028-12-31");
  assert.deepEqual(await frage(), []);
  antwort = "<p>Wartung</p>";
  await assert.rejects(frage());
});

test("Live: Rhythmus und Verschiebungen stimmen mit unseren Plänen überein", () => {
  for (const p of PLAENE.filter((x) => x.wochentag && x.wochen && !x.text)) {
    const b = beschreibe(p.termine);
    assert.deepEqual([b.tag, b.wochen], [p.wochentag, p.wochen], `${p.ort} ${p.id}`);
    for (const [ist, soll] of Object.entries(b.verschoben)) assert.equal(p.verschoben[ist], soll, `${p.ort} ${p.id} ${ist}`);
  }
  assert.deepEqual(beschreibe(["2027-01-15", "2027-02-19", "2027-03-19", "2027-04-16", "2027-05-21", "2027-06-18"]), { tag: 5, text: "etwa einmal im Monat", verschoben: {} });
  assert.equal(beschreibe(["2027-03-03", "2027-11-03"]).text, "2 Termine");
});

test("Live: bekannte Fehler werden berichtigt, behobene nicht angefasst", () => {
  const HEUTE = "2026-12-22";
  const namen = { Restmüll: "Restmüll 4-Wo", Biotonne: "Biomüll", Papiertonne: "Papier", [GELB]: "Gelber Sack/Gelbe Tonne" };
  const lies = (ort, art, tage) => tonnenAus(ort, tage.map((tag) => ({ tag, name: namen[art], hinweis: "" })), KORREKTUREN, HEUTE)[0];
  for (const k of KORREKTUREN) {
    const plaene = PLAENE.filter((p) => p.ort === k.ort && p.art === k.art);
    const betroffen = plaene.filter((p) => k.dazu.every((t) => p.termine.includes(t)) && (!k.bei || p.termine.includes(k.bei)));
    assert.equal(betroffen.length, 1, `${k.ort} ${k.art}`);
    const falsch = [...betroffen[0].termine.filter((t) => !k.dazu.includes(t)), ...(k.weg ?? [])].sort();
    assert.deepEqual(lies(k.ort, k.art, falsch).termine, betroffen[0].termine, `${k.ort} ${k.art}`);
    // Alle richtigen Pläne des Ortes bleiben, auch der berichtigte, sobald die EGST den Fehler behebt.
    for (const p of plaene) assert.deepEqual(lies(k.ort, k.art, p.termine).termine, p.termine, `${k.ort} ${p.id}`);
  }
});

test("Live: Tonnen und Extras trennen", () => {
  const t = tonnenAus("Steinfurt", [
    ["2027-01-05", "Wertstoffsack"], ["2027-01-05", "Restmüll"], ["2027-01-05", "Restmüll 4-Wo"], ["2027-01-09", "Tannenbaumaktion"],
    ["2027-01-26", "Schadstoffmobil", "8 Uhr, A"], ["2027-01-26", "Schadstoffmobil", "9 Uhr, B"],
  ].map(([tag, name, hinweis = ""]) => ({ tag, name, hinweis })), KORREKTUREN, "2026-12-22");
  assert.deepEqual(t.map((x) => [x.art, x.haus]), [[GELB, true], ["Restmüll", true], ["Restmüll", true], ["Tannenbaumaktion", false], ["Schadstoffmobil", false]]);
  assert.deepEqual([t[4].termine, t[4].hinweise], [["2027-01-26"], { "2027-01-26": "8 Uhr, A\n9 Uhr, B" }]);
});

test("Straßensuche verzeiht Schreibweisen und Tippfehler", () => {
  const namen = ["Berliner Straße", "Bergstraße", "Ackerstr.", "Alte Bergstraße", "Mühlenweg", "Musterweg", "Max-Reger-Weg", "Am Markt", "Marktstraße", "Strontianitweg", "Neue Straße", "Aldruper Brink (ab HNr. 108)", "Aldruper Brink (bis HNr. 91)", "Straße 12"];
  const alle = namen.map((name, i) => ({ id: String(i), name }));
  const suche = (t) => sucheStrassen(alle, t).map((s) => s.name);
  for (const t of ["Berliner Straße", "berliner strasse", "Berliner Str.", "berlinerstr", "  BERLINER  ", "Berliner Straße 55", "Berliner Str. 55 a", "Berlinr Straße", "Berilner", "berliner strase"]) assert.deepEqual(suche(t), ["Berliner Straße"], t);
  for (const t of ["Mühlen", "Muehlen", "Muhlen", "MÜHLENWEG 3", "Mühlenweg".normalize("NFD")]) assert.deepEqual(suche(t), ["Mühlenweg"], t);
  assert.deepEqual(suche("max reger"), ["Max-Reger-Weg"]);
  assert.deepEqual(suche("ackerstraße"), ["Ackerstr."]);
  assert.deepEqual(suche("stront"), ["Strontianitweg"]);
  assert.deepEqual(suche("Neue"), ["Neue Straße"]);
  assert.deepEqual(suche("Straße 12"), ["Straße 12"]);
  assert.deepEqual(suche("berg"), ["Bergstraße", "Alte Bergstraße"]); // Name vor Wort
  assert.deepEqual(suche("markt"), ["Marktstraße", "Am Markt"]);
  assert.equal(suche("Aldruper Brink 5").length, 2);
  for (const t of ["", "  ", "-", "xyz", "Hamburger Allee"]) assert.deepEqual(suche(t), [], t);
});

test("Termin zum Auffrischen: am Tag nach dem letzten Termin", () => {
  const H = "2026-12-22", t = (wochen, ...termine) => ({ wochen, termine });
  assert.deepEqual(naechsterBesuch([t(2, "2026-12-24", "2027-12-30"), t(4, "2027-12-07")], H), { bis: "2027-12-30", tag: "2027-12-31" });
  // Nur ein halbes Jahr veröffentlicht
  assert.deepEqual(naechsterBesuch([t(2, "2027-06-17"), t(2, "2027-06-29")], H), { bis: "2027-06-29", tag: "2027-06-30" });
  // Der Container reicht weiter als die Daten der übrigen Tonnen, die Tannenbaumaktion zählt nicht.
  assert.deepEqual(naechsterBesuch([t(2, "2027-06-29"), t(1, "2027-12-28"), { termine: ["2027-01-09"], extra: true }], H), { bis: "2027-06-29", tag: "2027-06-30" });
  assert.deepEqual(naechsterBesuch([t(2, "2027-12-30")], "2027-12-29", "2027-12-31"), { tag: "2028-01-05" });
  // Mit den echten Plänen: nie vor dem letzten Termin des Ortes
  for (const o of ORTE) {
    const plaene = PLAENE.filter((p) => p.ort === o.name), letzter = plaene.map((p) => p.termine.at(-1)).sort().at(-1);
    assert.deepEqual(naechsterBesuch(plaene, H), { bis: letzter, tag: plus(letzter, 1) }, o.name);
  }
  const tonne = { id: "x", titel: "Biotonne", notiz: "", termine: ["2026-12-29", "2027-01-05"] };
  const extra = { id: "auffrischen", titel: "Holen", notiz: "", termine: ["2027-12-28"], url: "https://a.b/c/#ab=2027-12-28", erinnerung: { vorher: 1, uhr: "18:00" } };
  const text = schreibeICS({ ort: "Laer", ab: "2027-01-01", erinnerung: { vorher: 0, uhr: "" }, eintraege: [tonne, extra] });
  assert.ok(!text.includes("20261229") && text.includes("DTSTART;VALUE=DATE:20270105"));
  assert.equal(text.match(/BEGIN:VALARM/g).length, 1); // ohne Erinnerung an die Tonnen bleibt die für diesen Termin
  assert.match(text, /URL:https:\/\/a\.b\/c\/#ab=2027-12-28\r\n/);
  assert.ok(text.indexOf("TRIGGER:-PT6H") > text.indexOf("DTSTART;VALUE=DATE:20271228"));
  // Eine Fortsetzung im selben Jahr darf die erste Serie nicht ersetzen.
  const serie = (fortsetzung) => schreibeICS({ ort: "Laer", ab: "2027-07-01", fortsetzung, erinnerung: { vorher: 0 }, eintraege: [{ ...tonne, termine: ["2027-07-06", "2027-07-20", "2027-08-03"] }] }).match(/UID:(.*)@/)[1];
  assert.deepEqual([serie(false), serie(true)], ["laer-x-serie-2027", "laer-x-serie-2027-ab-2027-07-01"]);
});
