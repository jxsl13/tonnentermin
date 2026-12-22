// Telefonnummern der Abfallberatungen laut egst.de, Stand 22.12.2026
export const ORTE = [
  { name: "Altenberge", telefon: "02505 82-19" },
  { name: "Emsdetten", telefon: "02572 922-444" },
  { name: "Greven", telefon: "02571 9204-00" },
  { name: "Hopsten", telefon: "05458 9325-24" },
  { name: "Hörstel", telefon: "05454 911-134" },
  { name: "Horstmar", telefon: "02558 79-51" },
  { name: "Ibbenbüren", telefon: "05451 931-6800" },
  { name: "Ladbergen", telefon: "05485 81-415" },
  { name: "Laer", telefon: "02554 910-200" },
  { name: "Lengerich", telefon: "05481 33-508" },
  { name: "Lienen", telefon: "05483 7396-64" },
  { name: "Lotte", telefon: "05404 889-53" },
  { name: "Metelen", telefon: "02556 89-47" },
  { name: "Mettingen", telefon: "05452 52-30" },
  { name: "Neuenkirchen", telefon: "05973 926-370" },
  { name: "Nordwalde", telefon: "02573 929-137" },
  { name: "Ochtrup", telefon: "02553 73-313" },
  { name: "Recke", telefon: "05453 910-40" },
  { name: "Rheine", telefon: "05971 9548-712" },
  { name: "Saerbeck", telefon: "02574 89-404" },
  { name: "Steinfurt", telefon: "02552 925-253" },
  { name: "Tecklenburg", telefon: "05482 7039-24" },
  { name: "Westerkappeln", telefon: "05404 887-125" },
  { name: "Wettringen", telefon: "02557 78-33" },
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

/*
 * Kalender der Kommunen für 2027, abgelesen aus den Original-PDFs am 22.12.2026.
 *
 * touren:     woche ist der Montag der ersten Abfuhrwoche, tage sind die möglichen
 *             Wochentage (1 = Montag bis 5 = Freitag).
 * verschoben: regulärer Tag zu tatsächlichem Tag. Es gelten nur Tage, die der Kalender
 *             zeigt, nie eine angenommene Feiertagsregel: Ibbenbüren zieht zum Beispiel
 *             auch wegen eines Betriebsausflugs vor.
 */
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
    ],
    verschoben: { "2027-03-29": "2027-03-30" }, // Ostermontag, die Dienstagstour bleibt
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
];
