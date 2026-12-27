// Telefonnummern der Abfallberatungen laut egst.de, Stand 22.12.2026.
// mail: nur Sammelpostfächer, nie Adressen einzelner Mitarbeiter. Am besten das der
// Abfallberatung, sonst das des Rathauses. Geteilt, damit Adresssammler sie nicht finden.
// seite: wo der Kalender steht, wenn er unter KALENDER noch fehlt.
export const ORTE = [
  { name: "Altenberge", telefon: "02505 82-19", mail: ["gemeinde", "altenberge.de"] },
  { name: "Emsdetten", telefon: "02572 922-444", mail: ["abfall", "emsdetten.de"] },
  { name: "Greven", telefon: "02571 9204-00", mail: ["info", "stadt-greven.de"] },
  { name: "Hopsten", telefon: "05458 9325-24", mail: ["info", "hopsten.de"] },
  { name: "Hörstel", telefon: "05454 911-134", mail: ["stadt", "hoerstel.de"] },
  { name: "Horstmar", telefon: "02558 79-51", mail: ["abfall", "horstmar.de"] },
  { name: "Ibbenbüren", telefon: "05451 931-6800", mail: ["abfallberatung", "ibbenbueren.de"] },
  { name: "Ladbergen", telefon: "05485 81-415", mail: ["info", "ladbergen.de"] },
  { name: "Laer", telefon: "02554 910-200", mail: ["rathaus", "laer.de"] },
  { name: "Lengerich", telefon: "05481 33-508", mail: ["abfallberatung", "lengerich.de"] },
  { name: "Lienen", telefon: "05483 7396-64", mail: ["info", "lienen.de"] },
  { name: "Lotte", telefon: "05404 889-53", mail: ["info", "lotte.de"] },
  { name: "Metelen", telefon: "02556 89-47", mail: ["info", "metelen.de"] },
  { name: "Mettingen", telefon: "05452 52-30", mail: ["info", "mettingen.de"] },
  { name: "Neuenkirchen", telefon: "05973 926-370", mail: ["abfallberatung", "neuenkirchen.de"] },
  { name: "Nordwalde", telefon: "02573 929-137", mail: ["gemeinde", "nordwalde.de"] },
  { name: "Ochtrup", telefon: "02553 73-313", mail: ["post", "ochtrup.de"] },
  { name: "Recke", telefon: "05453 910-40", mail: ["info", "recke.de"] },
  { name: "Rheine", telefon: "05971 9548-712", mail: ["kontakt", "tbrheine.de"] },
  { name: "Saerbeck", telefon: "02574 89-404", mail: ["info", "saerbeck.de"] },
  { name: "Steinfurt", telefon: "02552 925-253", mail: ["info", "stadt-steinfurt.de"] },
  { name: "Tecklenburg", telefon: "05482 7039-24", mail: ["info", "tecklenburg.de"] },
  { name: "Westerkappeln", telefon: "05404 887-125", mail: ["info", "westerkappeln.de"] },
  { name: "Wettringen", telefon: "02557 78-33", mail: ["info", "wettringen.de"] },
];

// Emsdetten leert je Bezirk alles am selben Wochentag. Restmüll gibt es alle zwei Wochen
// oder, mit pinkem Deckel, alle vier Wochen.
const emsdetten = (bezirk, tag, woche, papier) => [
  { art: "Restmüll", bezirk, wochen: 2, woche, tage: [tag] },
  { art: "Restmüll", bezirk, wochen: 4, woche, tage: [tag] },
  { art: "Biotonne", bezirk, wochen: 2, woche, tage: [tag] },
  { art: "Papiertonne", bezirk, wochen: 4, woche: papier, tage: [tag] },
  { art: "Gelber Sack oder Gelbe Tonne", bezirk, wochen: 2, woche, tage: [tag] },
];

// Hörstel nennt je Bezirk einzelne Tage, der Wochentag wechselt.
const hoerstel = (art, bezirke) => Object.entries(bezirke).map(([bezirk, termine]) => ({ art, bezirk: `Bezirk ${bezirk}`, termine }));

// Terminabfrage der Entsorgungsgesellschaft Steinfurt: Stadt oder Gemeinde und Straße wählen, dann 2027.
const EGST = { titel: "Abfuhrtermine 2027 bei der EGST", url: "https://www.egst.de/de/abfallabholung/" };

/*
 * Bekannte Fehler in der Terminabfrage der EGST, Stand 23.12.2026. Die Seite fragt live dort ab und
 * berichtigt diese Tage nach dem Original der Kommune. weg: falsche Tage, dazu: richtige Tage,
 * bei: ein Tag, an dem man die betroffene Tour erkennt. Ist der Fehler behoben, bleibt alles, wie es ist.
 */
export const KORREKTUREN = [
  { ort: "Greven", art: "Restmüll", bei: "2027-01-25", weg: ["2027-01-12"], dazu: ["2027-01-11"] },
  { ort: "Greven", art: "Gelber Sack oder Gelbe Tonne", weg: ["2027-01-13"], dazu: ["2027-01-12"] },
  { ort: "Greven", art: "Gelber Sack oder Gelbe Tonne", weg: ["2027-08-25"], dazu: ["2027-08-24"] },
  { ort: "Greven", art: "Papiertonne", bei: "2027-05-07", dazu: ["2027-04-30"] },
  { ort: "Hörstel", art: "Restmüll", bei: "2027-02-23", dazu: ["2027-01-26"] },
  { ort: "Ladbergen", art: "Restmüll", dazu: ["2027-12-31"] },
  { ort: "Ladbergen", art: "Biotonne", weg: ["2027-03-16", "2027-03-30"], dazu: ["2027-04-16", "2027-04-30"] },
  { ort: "Lengerich", art: "Biotonne", bei: "2027-11-08", dazu: ["2027-10-25"] },
  { ort: "Lotte", art: "Gelber Sack oder Gelbe Tonne", bei: "2027-04-12", weg: ["2027-03-31"], dazu: ["2027-03-30"] },
  { ort: "Nordwalde", art: "Gelber Sack oder Gelbe Tonne", dazu: ["2027-11-06"] },
  { ort: "Wettringen", art: "Papiertonne", weg: ["2027-11-14"], dazu: ["2027-10-14"] },
  // Für Rheine liegt kein Original vor. Der Tag folgt aus dem Rhythmus, deshalb der Hinweis.
  { ort: "Rheine", art: "Papiertonne", bei: "2027-02-01", weg: ["2027-01-07"], dazu: ["2027-01-04"], hinweis: "Bei der EGST steht stattdessen Donnerstag, 7. Januar, vermutlich ein Tippfehler" },
];

/*
 * Kalender der Kommunen für 2027, abgelesen am 22. und 23.12.2026 aus den Original-PDFs oder aus der
 * Terminabfrage der EGST. Die Seite braucht sie für große Container und dann, wenn die
 * Live-Abfrage ausfällt oder eine Straße dort fehlt.
 *
 * touren:     woche ist der Montag der ersten Abfuhrwoche, tage sind die möglichen
 *             Wochentage (1 = Montag bis 5 = Freitag).
 * verschoben: regulärer Tag zu tatsächlichem Tag. Es gelten nur Tage, die der Kalender
 *             zeigt, nie eine angenommene Feiertagsregel: Ibbenbüren zieht zum Beispiel
 *             auch wegen eines Betriebsausflugs vor.
 *             Weicht eine Tour davon ab, steht verschoben zusätzlich an der Tour.
 * termine:    statt woche, wenn die Wochentage wechseln: alle Tage von Januar bis Dezember,
 *             je Monat durch | getrennt. wochen und tage nur, wenn sie der Auswahl helfen.
 * text:       erklärt eine Tour, wenn Wochentag und Rhythmus es nicht können.
 * hinweise:   Zusatz zu einem einzelnen Abfuhrtag.
 */
// Gemeindekalender Wettringen: Nur der 2. Januar ist ausdrücklich als Außentour markiert.
const wettringenRest = "21|18|18|15|13|10|8|5|2 30|28|25|23";

export const KALENDER = [
  {
    ort: "Ibbenbüren", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Stadt Ibbenbüren", url: "https://www.ibbenbueren.de/media/custom/3030_10269_1.PDF?1795534936" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-18", tage: [1, 2, 3, 4, 5] },
      { art: "Biotonne", wochen: 2, woche: "2026-12-28", tage: [1, 2, 3, 4, 5] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2026-12-28", tage: [1, 2, 3, 4, 5] },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02", // Neujahr
      "2027-03-22": "2027-03-20", "2027-03-23": "2027-03-22", "2027-03-24": "2027-03-23", "2027-03-25": "2027-03-24", "2027-03-26": "2027-03-25", // Karfreitag
      "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-03-31": "2027-04-01", "2027-04-01": "2027-04-02", "2027-04-02": "2027-04-03", // Ostermontag
      "2027-05-06": "2027-05-07", "2027-05-07": "2027-05-08", // Christi Himmelfahrt
      "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21", "2027-05-21": "2027-05-22", // Pfingstmontag
      "2027-05-27": "2027-05-28", "2027-05-28": "2027-05-29", // Fronleichnam
      "2027-06-07": "2027-06-05", "2027-06-08": "2027-06-07", "2027-06-09": "2027-06-08", "2027-06-10": "2027-06-09", "2027-06-11": "2027-06-10", // Betriebsausflug
      "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05", "2027-11-05": "2027-11-06", // Allerheiligen
    },
  },
  {
    ort: "Ibbenbüren", jahr: 2027,
    quelle: { titel: "Abfallkalender Containerabfuhr 2027, Stadt Ibbenbüren", url: "https://www.ibbenbueren.de/media/custom/3030_10270_1.PDF?1795534979" },
    touren: [
      { art: "Papiercontainer", wochen: 2, woche: "2027-01-04", tage: [1, 2] },
      { art: "Papiercontainer", wochen: 4, woche: "2027-01-04", tage: [1, 2] },
      { art: "Restmüllcontainer", wochen: 2, woche: "2027-01-04", tage: [3, 4] },
      { art: "Restmüllcontainer", wochen: 4, woche: "2027-01-18", tage: [3, 4] },
      // Mittwochs wird nur jede zweite Woche gefahren. Wer wöchentlich dran ist, hat dazwischen den Donnerstag.
      { art: "Restmüllcontainer", wochen: 1, woche: "2027-01-04", tage: [4] },
      {
        art: "Restmüllcontainer", wochen: 1, tage: [3], text: "jede zweite Woche am Donnerstag",
        termine: "6 14 20 28|3 11 17 25|3 11 17 25 31|8 14 22 28|7 12 20 26|3 9 17 23|1 7 15 21 29|4 12 18 26|1 9 15 23 29|7 13 21 27|4 10 18 24|2 8 16 22 30",
      },
    ],
    verschoben: {
      "2027-03-29": "2027-03-30", // Ostermontag, die Dienstagstour bleibt
      "2027-05-06": "2027-05-07", "2027-05-27": "2027-05-28", // Christi Himmelfahrt, Fronleichnam
    },
  },
  {
    ort: "Ladbergen", jahr: 2027,
    quelle: { titel: "Entsorgungskalender 2027, Gemeinde Ladbergen", url: "https://www.ladbergen.de/rathaus/abfallkalender/ladbergen-2027.pdf" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2026-12-28", tage: [5] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [5] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-11", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-04", tage: [1] },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02", "2027-03-26": "2027-03-25", "2027-03-29": "2027-03-30", "2027-04-02": "2027-04-03",
      "2027-05-07": "2027-05-08", "2027-05-21": "2027-05-22", "2027-05-28": "2027-05-29", "2027-11-05": "2027-11-06",
    },
  },
  {
    ort: "Hopsten", jahr: 2027,
    quelle: { titel: "Entsorgungskalender 2027, Gemeinde Hopsten", url: "https://www.hopsten.de/aktuelles/entsorgungskalender-2027/entsorgungskalender-2027.pdf?cid=t9m" },
    bezirke: { titel: "Straßenverzeichnis von Hopsten", url: "https://www.hopsten.de/aktuelles/entsorgungskalender-2027/strassenverzeichnis-2027.pdf?cid=t9j" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-04", tage: [3] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [1] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-18", tage: [3] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "Bezirk 1", wochen: 4, woche: "2027-01-25", tage: [2] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "Bezirk 2", wochen: 4, woche: "2027-01-11", tage: [2] },
    ],
    verschoben: {
      "2027-03-22": "2027-03-20", "2027-03-23": "2027-03-22", "2027-03-31": "2027-04-01",
      "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03",
    },
  },
  {
    ort: "Lengerich", jahr: 2027,
    quelle: { titel: "Entsorgungskalender 2027, Stadt Lengerich", url: "https://www.lengerich.de/de-wAssets/docs/leben/umwelt-und-mobilitaet/entsorgungskalender/Entsorgungskalender-2027.pdf" },
    // Nur beim Restmüll am Donnerstag entscheidet das Gebiet, sonst reicht der Wochentag.
    touren: [
      { art: "Restmüll", bezirk: "Abfuhrgebiet 1 oder 2", wochen: 4, woche: "2027-01-11", tage: [4] },
      { art: "Restmüll", bezirk: "Abfuhrgebiet 3", wochen: 4, woche: "2027-01-04", tage: [4] },
      { art: "Restmüll", wochen: 4, woche: "2027-01-11", tage: [1] }, // Gebiet 4
      { art: "Restmüll", wochen: 4, woche: "2026-12-28", tage: [5] }, // Gebiet 5
      { art: "Restmüll", wochen: 4, woche: "2027-01-25", tage: [3] }, // Gebiet 6
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [3] }, // Gebiete 1, 2
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [1] }, // Gebiete 3 bis 6
      { art: "Papiertonne", wochen: 4, woche: "2027-01-25", tage: [1, 4] }, // Mo: 3, 4, 6; Do: 1, 2, 5
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-04", tage: [2, 5] }, // Di: 1, 2, 4, 5; Fr: 3, 6
    ],
    verschoben: {
      "2027-01-01": "2027-01-02",
      "2027-03-22": "2027-03-20", "2027-03-24": "2027-03-23", "2027-03-25": "2027-03-24", "2027-03-26": "2027-03-25",
      "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-04-01": "2027-04-02", "2027-04-02": "2027-04-03",
      "2027-05-06": "2027-05-07",
      "2027-05-17": "2027-05-18", "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21", "2027-05-21": "2027-05-22",
      "2027-05-27": "2027-05-28", "2027-05-28": "2027-05-29",
      "2027-11-01": "2027-11-02", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05", "2027-11-05": "2027-11-06",
    },
  },
  {
    ort: "Emsdetten", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Stadt Emsdetten", url: "https://www.emsdetten.de/pdfs/bauen-wohnen-umwelt-verkehr/umwelt-klimaschutz/abfall-abwasser/kalendarium-2027-web-version.pdf?cid=1z11" },
    touren: [
      ...["Bezirk 1", "Bezirk 2", "Bezirk 3", "Bezirk 4"].flatMap((bezirk, i) => emsdetten(bezirk, i + 1, "2027-01-04", "2027-01-18")),
      ...["Bezirk 5", "Bezirk 6", "Bezirk 7 oder 9", "Bezirk 8"].flatMap((bezirk, i) => emsdetten(bezirk, i + 1, "2027-01-11", "2027-01-25")),
    ],
    verschoben: {
      "2027-02-08": "2027-02-09", "2027-02-09": "2027-02-10", "2027-02-10": "2027-02-11", "2027-02-11": "2027-02-12", // Rosenmontag
      "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-03-31": "2027-04-01", "2027-04-01": "2027-04-02",
      "2027-05-06": "2027-05-07",
      "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21",
      "2027-05-27": "2027-05-28",
      "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Tecklenburg", jahr: 2027,
    quelle: { titel: "Entsorgungskalender 2027, Stadt Tecklenburg", url: "https://www.tecklenburg.de/de-wAssets/docs/rathaus/politik-und-verwaltung/satzungen/steuern-und-abgaben/41-Entsorgungskalender-2027.pdf" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-04", tage: [5] },
      { art: "Biotonne", wochen: 2, woche: "2026-12-28", tage: [5] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-18", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-04", tage: [5] },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02", "2027-03-26": "2027-03-25", "2027-04-02": "2027-04-03",
      "2027-05-07": "2027-05-08", "2027-05-21": "2027-05-22", "2027-05-28": "2027-05-29", "2027-11-05": "2027-11-06",
    },
  },
  {
    ort: "Lotte", jahr: 2027,
    quelle: { titel: "Entsorgungskalender 2027, Gemeinde Lotte", url: "https://www.lotte.de/fileadmin/gem-lotte/Entsorgungskalender/Entsorgungskalender_Lotte_2027.pdf" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-04", tage: [2] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [2] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-18", tage: [2] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "Wersen, Halen oder Büren (nördlich der L595)", wochen: 2, woche: "2027-01-04", tage: [1] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "Lotte (südlich der L595)", wochen: 2, woche: "2027-01-11", tage: [1] },
    ],
    verschoben: {
      "2027-03-22": "2027-03-20", "2027-03-23": "2027-03-22", "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31",
      "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03",
    },
  },
  {
    ort: "Steinfurt", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Kreisstadt Steinfurt", url: "https://formulare.kaaw.de/findform?shortname=kstst_0000000000092&formtecid=2&areashortname=Kreisstadt_Steinfurt" },
    // Bezirke 1, 3, 5, 7, 9 (Borghorst) und 2, 4, 6, 8, 10 (Burgsteinfurt) liegen auf Montag bis
    // Freitag. Die Stadtteile unterscheiden sich nur beim Papier.
    touren: [
      { art: "Restmüll", wochen: 2, woche: "2026-12-28", tage: [1, 2, 3, 4, 5] },
      { art: "Restmüll", wochen: 4, woche: "2026-12-28", tage: [1, 2, 3, 4, 5] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [1, 2, 3, 4] }, // Bezirke 9 und 10 am Donnerstag
      { art: "Papiertonne", bezirk: "Borghorst", wochen: 4, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
      { art: "Papiertonne", bezirk: "Burgsteinfurt", wochen: 4, woche: "2027-01-11", tage: [1, 2, 3, 4, 5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02",
      "2027-03-26": "2027-03-19", // Karfreitag: eine ganze Woche früher
      "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-03-31": "2027-04-01", "2027-04-01": "2027-04-02", "2027-04-02": "2027-04-03",
      "2027-05-06": "2027-05-07", "2027-05-07": "2027-05-08",
      "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21", "2027-05-21": "2027-05-22",
      "2027-05-27": "2027-05-28", "2027-05-28": "2027-05-29",
      "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05", "2027-11-05": "2027-11-06",
    },
  },
  {
    ort: "Neuenkirchen", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Gemeinde Neuenkirchen", url: "https://www.neuenkirchen.de/portal/meldungen/abfallkalender-2027-ist-erschienen-900001918-30480.html?rubrik=900000001" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2026-12-28", tage: [5] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [5] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-11", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "St. Arnold oder Außenbereich", wochen: 2, woche: "2027-01-11", tage: [1] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "Neuenkirchen-Ort (Innenbereich)", wochen: 2, woche: "2027-01-11", tage: [2] },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02", "2027-03-22": "2027-03-20", "2027-03-23": "2027-03-22", "2027-03-26": "2027-03-25", "2027-04-02": "2027-04-03",
      "2027-05-07": "2027-05-08", "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-05-21": "2027-05-22", "2027-05-28": "2027-05-29",
      "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03", "2027-11-05": "2027-11-06",
    },
    hinweise: { "2027-04-03": "Im Flohmarktbereich schon am Freitag, 2. April" },
  },
  {
    ort: "Metelen", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Gemeinde Metelen", url: "https://www.metelen.de/portal/meldungen/abfallkalender-2027-900000185-30460.html?rubrik=900000002" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-11", tage: [2] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [4] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-25", tage: [2] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-11", tage: [3] },
    ],
    verschoben: {
      "2027-03-23": "2027-03-22", "2027-03-25": "2027-03-24",
      "2027-04-06": "2027-04-07", "2027-04-07": "2027-04-08", "2027-04-08": "2027-04-09", // ohne Feiertag in der Woche, steht so im Kalender
      "2027-05-06": "2027-05-07", "2027-05-18": "2027-05-19", "2027-05-20": "2027-05-21", "2027-11-02": "2027-11-03", "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Horstmar", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Stadt Horstmar", url: "https://www.horstmar.de/bauen-wirtschaft/abfallentsorgung/abfallkalender/abfallkalender-2027.pdf?cid=5l4" },
    touren: [
      { art: "Restmüll", wochen: 2, woche: "2027-01-11", tage: [1] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [1] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-18", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-11", tage: [2] },
    ],
    verschoben: {
      "2027-03-23": "2027-03-22", "2027-03-29": "2027-03-25", // Ostermontag wird vorgezogen
      "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03",
    },
  },
  {
    ort: "Hörstel", jahr: 2027,
    quelle: { titel: "Abfuhrkalender 2027, Stadt Hörstel", url: "http://www.hoerstel.de/portal/seiten/muell-abfallbeseitigung-900000022-24251.html" },
    bezirke: { titel: "Abfuhrbezirke 2027, Stadt Hörstel", url: "http://www.hoerstel.de/portal/seiten/muell-abfallbeseitigung-900000022-24251.html" },
    // Biotonne und Gelbe Tonne kommen immer am selben Tag.
    touren: [
      ...hoerstel("Restmüll", {
        "1 A": "12 | 9 | 8 | 5 | 3 | 1 28 | 26 | 23 | 20 | 18 | 15 | 13",
        "1 B": "7 26 | 23 | 23 | 20 | 18 | 15 | 13 | 10 | 7 | 5 | 2 30 | 23",
        "1 C": "20 | 17 | 17 | 14 | 13 | 9 | 7 | 4 | 1 29 | 27 | 24 | 22",
        "1 D": "11 | 4 | 4 | 1 29 | 26 | 24 | 22 | 19 | 16 | 14 | 11 | 9",
        "2 A": "6 25 | 22 | 22 | 19 | 18 | 14 | 12 | 9 | 6 | 4 | 2 29 | 23",
        "2 B": "12 | 9 | 9 | 6 | 3 | 1 29 | 27 | 24 | 21 | 19 | 16 | 14",
        "2 C": "11 | 3 | 3 | 1 28 | 26 | 23 | 21 | 18 | 15 | 13 | 10 | 8",
        "2 D": "21 | 18 | 18 | 15 | 13 | 10 | 8 | 5 | 2 30 | 28 | 25 | 22",
      }),
      ...["Biotonne", "Gelber Sack oder Gelbe Tonne"].flatMap((art) => hoerstel(art, {
        A: "4 18 | 1 15 | 1 15 30 | 12 26 | 11 24 | 7 21 | 5 19 | 2 16 30 | 13 27 | 11 25 | 8 22 | 6 20",
        B: "5 19 | 2 16 | 2 16 31 | 13 27 | 12 25 | 8 22 | 6 20 | 3 17 31 | 14 28 | 12 26 | 9 23 | 7 21",
        C: "13 27 | 10 24 | 10 24 | 7 21 | 4 19 | 2 16 30 | 14 28 | 11 25 | 8 22 | 6 20 | 3 17 | 1 15",
        D: "14 28 | 11 25 | 11 25 | 8 22 | 5 20 | 3 17 | 1 15 29 | 12 26 | 9 23 | 7 21 | 4 18 | 2 16",
      })),
      ...hoerstel("Papiertonne", {
        A: "22 | 26 | | 2 30 | 31 | | 2 | 6 | 10 | 15 | 19 | 17",
        B: "29 | | 5 | 9 | 10 | 4 | 9 | 13 | 17 | 22 | 26 |",
        C: "8 | 5 | 12 | 16 | 14 | 11 | 16 | 20 | 24 | 29 | | 3",
        D: "15 | 12 | 19 | 23 | 21 | 18 | 23 | 27 | | 1 | 5 | 10",
      }),
    ],
    verschoben: {},
  },
  {
    ort: "Ochtrup", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Stadt Ochtrup", url: "https://www.ochtrup.de/dokumente/bauen-umwelt/abfallkalender-2027.pdf" },
    // Die Innenbereiche 1 bis 4 liegen auf Montag bis Donnerstag, 5, 6 und der Außenbereich auf Freitag.
    // Der Wochentag reicht deshalb. Die Biotonne kommt nur im Innenbereich.
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-18", tage: [1, 2, 3, 4, 5] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [1, 2, 3, 4] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
    ],
    verschoben: {
      "2027-03-22": "2027-03-20", "2027-03-23": "2027-03-22", "2027-03-24": "2027-03-23", "2027-03-25": "2027-03-24",
      "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-03-31": "2027-04-01", "2027-04-01": "2027-04-02", "2027-04-02": "2027-04-03",
      "2027-05-06": "2027-05-07",
      "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19", "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21",
      "2027-05-27": "2027-05-28", "2027-05-28": "2027-05-29",
      "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Altenberge", jahr: 2027, quelle: EGST,
    // Restmüll, Bio und Gelb sind überall gleich. Am 23. und 24. Februar ohne Feiertag, steht so in der Abfrage.
    touren: [
      { art: "Restmüll", wochen: 2, woche: "2027-01-04", tage: [3] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [3] },
      { art: "Papiertonne", bezirk: "Innenbereich", wochen: 4, woche: "2027-01-18", tage: [5] },
      { art: "Papiertonne", bezirk: "Außenbereich westlich der L 510", wochen: 8, woche: "2027-02-15", tage: [5] },
      { art: "Papiertonne", bezirk: "Außenbereich östlich der L 510", wochen: 8, woche: "2027-01-18", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-11", tage: [2] },
    ],
    verschoben: {
      "2027-02-23": "2027-02-22", "2027-02-24": "2027-02-23", "2027-03-23": "2027-03-22", "2027-03-24": "2027-03-23", "2027-03-31": "2027-04-01",
      "2027-05-18": "2027-05-19", "2027-05-19": "2027-05-20", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04",
    },
  },
  {
    ort: "Laer", jahr: 2027, quelle: EGST,
    touren: [
      { art: "Restmüll", wochen: 2, woche: "2027-01-04", tage: [2] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [1] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-25", tage: [1] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-11", tage: [4] },
    ],
    verschoben: {
      "2027-03-22": "2027-03-20", "2027-03-25": "2027-03-24", "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-05-06": "2027-05-07",
      "2027-05-17": "2027-05-18", "2027-05-20": "2027-05-21", "2027-11-01": "2027-11-02", "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Lienen", jahr: 2027,
    quelle: { titel: "Entsorgungskalender 2027, Gemeinde Lienen", url: "https://www.lienen.de/fileadmin/dateien/Dateien_nach_Jahren/2027/Entsorgungskalender_2027.pdf" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-25", tage: [4] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [4] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-11", tage: [4] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-04", tage: [3] },
    ],
    verschoben: {
      "2027-03-25": "2027-03-24", "2027-03-31": "2027-04-01", "2027-04-01": "2027-04-02", "2027-05-06": "2027-05-07", "2027-05-20": "2027-05-21",
      "2027-05-27": "2027-05-28", "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Mettingen", jahr: 2027,
    quelle: { titel: "Entsorgungskalender 2027, Gemeinde Mettingen", url: "https://www.mettingen.de/img/shop-produkte/dienst-2/pdf/dienst-2-entsorgungskalender-2027-186570.pdf" },
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-11", tage: [3] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [3] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-25", tage: [3] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-04", tage: [4] },
    ],
    verschoben: {
      "2027-03-24": "2027-03-23", "2027-03-31": "2027-04-01", "2027-04-01": "2027-04-02", "2027-05-19": "2027-05-20", "2027-05-27": "2027-05-28",
      "2027-11-03": "2027-11-04",
    },
  },
  {
    ort: "Nordwalde", jahr: 2027, quelle: EGST,
    // Der 6. November fehlt bei der EGST und stammt aus dem Kalender auf nordwalde.de.
    touren: [
      { art: "Restmüll", wochen: 2, woche: "2027-01-04", tage: [3] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [3] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-04", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2026-12-28", tage: [5] },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02", "2027-03-26": "2027-03-25", "2027-05-07": "2027-05-08", "2027-05-21": "2027-05-22", "2027-11-05": "2027-11-06",
    },
  },
  {
    ort: "Recke", jahr: 2027, quelle: EGST,
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-04", tage: [4] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [4] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-18", tage: [4] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-18", tage: [2] },
    ],
    verschoben: {
      "2027-03-25": "2027-03-24", "2027-04-01": "2027-04-02", "2027-05-06": "2027-05-07", "2027-05-20": "2027-05-21", "2027-05-27": "2027-05-28",
      "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Saerbeck", jahr: 2027,
    quelle: { titel: "Abfallkalender 2027, Gemeinde Saerbeck", url: "https://www.saerbeck.de/city_info/display/dokument/show.cfm?region_id=352&id=417667" },
    // 13. März ohne Feiertag in der Woche, steht so im Kalender.
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-18", tage: [4] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [2] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-04", tage: [4] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-04", tage: [1] },
    ],
    verschoben: {
      "2027-03-15": "2027-03-13", "2027-03-29": "2027-03-30", "2027-05-27": "2027-05-26",
    },
  },
  {
    ort: "Westerkappeln", jahr: 2027, quelle: EGST,
    touren: [
      { art: "Restmüll", wochen: 4, woche: "2027-01-11", tage: [2] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [2] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-25", tage: [2] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "nördlich von Mettinger und Osnabrücker Straße", wochen: 2, woche: "2027-01-11", tage: [3] },
      { art: "Gelber Sack oder Gelbe Tonne", bezirk: "südlich von Mettinger und Osnabrücker Straße", wochen: 2, woche: "2027-01-11", tage: [4] },
    ],
    verschoben: {
      "2027-03-23": "2027-03-22", "2027-03-24": "2027-03-23", "2027-03-25": "2027-03-24", "2027-03-30": "2027-03-31", "2027-05-06": "2027-05-07",
      "2027-05-18": "2027-05-19", "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04",
      "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Wettringen", jahr: 2027,
    quelle: { titel: "Umweltkalender 2027, Gemeinde Wettringen", url: "https://www.wettringen.de/artikel/2026/quartal-4/umweltkalender-2027-online/" },
    touren: [
      { art: "Restmüll", bezirk: "Übriges Gemeindegebiet", termine: wettringenRest },
      { art: "Restmüll", bezirk: "Außentour", termine: "2 " + wettringenRest },
      { art: "Biotonne", wochen: 2, woche: "2027-01-11", tage: [4] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-04", tage: [4] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-25", tage: [3] },
    ],
    verschoben: {
      "2027-03-24": "2027-03-23", "2027-03-25": "2027-03-24", "2027-04-01": "2027-04-02", "2027-05-06": "2027-05-07", "2027-05-19": "2027-05-20",
      "2027-05-20": "2027-05-21", "2027-05-27": "2027-05-28", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05",
    },
  },
  {
    ort: "Greven", jahr: 2027,
    quelle: { titel: "Grevenkalender 2027, Stadt Greven", url: "https://www.greven.net/rathaus_service/service/entsorgung/inhaltsseiten-entsorgung/abfallkalender.php" },
    // Der Wochentag reicht, nur Papier kommt einmal im Monat. Restmüll und Gelb weichen an einzelnen Tagen voneinander ab.
    // Der Kalender druckt am Sonntag, 21. März, Abfuhren. Hier gilt wie bei der EGST Samstag, der 20.
    touren: [
      { art: "Restmüll", wochen: 2, woche: "2027-01-11", tage: [1, 2, 3, 4] },
      { art: "Restmüll", wochen: 2, woche: "2026-12-28", tage: [5] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
      { art: "Papiertonne", termine: "2 | 5 | 5 | 3 30 | 7 | 4 | 2 | 6 | 3 | 1 | 5 | 3", text: "1. Freitag im Monat" },
      { art: "Papiertonne", termine: "15 | 19 | 19 | 16 | 21 | 18 | 16 | 20 | 17 | 15 | 19 | 17", text: "3. Freitag im Monat" },
      { art: "Papiertonne", termine: "22 | 26 | 27 | 23 | 29 | 25 | 23 | 27 | 24 | 22 | 26 | 24", text: "4. Freitag im Monat" },
      { art: "Papiertonne", termine: "8 | 12 | 12 | 9 | 14 | 11 | 9 | 13 | 10 | 8 | 12 | 10", text: "2. Freitag im Monat" },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2026-12-28", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 2, woche: "2027-01-11", tage: [1, 3, 4],
        verschoben: {
          "2027-01-13": "2027-01-12", "2027-06-02": "2027-06-01", "2027-06-03": "2027-06-02", "2027-08-25": "2027-08-24",
        } },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02", "2027-03-22": "2027-03-20", "2027-03-23": "2027-03-22", "2027-03-24": "2027-03-23",
      "2027-03-25": "2027-03-24", "2027-03-26": "2027-03-25", "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-03-31": "2027-04-01",
      "2027-04-01": "2027-04-02", "2027-04-02": "2027-04-03", "2027-05-06": "2027-05-07", "2027-05-07": "2027-05-08", "2027-05-17": "2027-05-18",
      "2027-05-18": "2027-05-19", "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21", "2027-05-21": "2027-05-22", "2027-05-27": "2027-05-28",
      "2027-05-28": "2027-05-29", "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05",
      "2027-11-05": "2027-11-06",
    },
  },
  {
    ort: "Rheine", jahr: 2027, quelle: EGST,
    // Bei Restmüll und Bio reicht der Wochentag. Papier und Gelb haben je Wochentag drei oder vier Startwochen.
    touren: [
      { art: "Restmüll", wochen: 2, woche: "2026-12-28", tage: [5] },
      { art: "Restmüll", wochen: 2, woche: "2027-01-11", tage: [1, 2, 3, 4] },
      { art: "Biotonne", wochen: 2, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-11", tage: [1, 2, 3, 5] },
      { art: "Papiertonne", wochen: 4, woche: "2027-01-25", tage: [1, 2, 3, 4] },
      { art: "Papiertonne", wochen: 4, woche: "2026-12-28", tage: [5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-25", tage: [1, 2, 3, 4] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-04", tage: [1, 2, 3, 4, 5] },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-18", tage: [1, 2, 3, 4, 5],
        verschoben: {
          "2027-12-24": "2027-12-24",
        } },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2027-01-11", tage: [1, 2, 3, 4, 5],
        verschoben: {
          "2027-05-07": "2027-05-08",
        } },
      { art: "Gelber Sack oder Gelbe Tonne", wochen: 4, woche: "2026-12-28", tage: [5] },
    ],
    verschoben: {
      "2027-01-01": "2027-01-02", "2027-03-26": "2027-03-27", "2027-03-29": "2027-03-30", "2027-03-30": "2027-03-31", "2027-03-31": "2027-04-01",
      "2027-04-01": "2027-04-02", "2027-04-02": "2027-04-03", "2027-05-06": "2027-05-07", "2027-05-17": "2027-05-18", "2027-05-18": "2027-05-19",
      "2027-05-19": "2027-05-20", "2027-05-20": "2027-05-21", "2027-05-21": "2027-05-22", "2027-05-27": "2027-05-28", "2027-05-28": "2027-05-29",
      "2027-11-01": "2027-11-02", "2027-11-02": "2027-11-03", "2027-11-03": "2027-11-04", "2027-11-04": "2027-11-05", "2027-11-05": "2027-11-06",
      "2027-12-24": "2027-12-23",
    },
  },
];
