// Impressum und Datenschutzerklärung erscheinen in der Fußzeile, sobald hier eine Adresse steht.
export const RECHT = { impressum: "", datenschutz: "" };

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

// Pläne der Städte. Wo einer vorliegt, entfallen die Fragen nach nächster Abfuhr und Feiertagen.
// wochentag: 1 = Montag bis 5 = Freitag. verschoben: tatsächlicher Tag zu regulärem Tag.
export const PLAENE = [
  {
    id: "papiercontainer-mo-14", ort: "Ibbenbüren", art: "Papiercontainer", wochentag: 1, wochen: 2,
    quelle: { titel: "Abfallkalender Containerabfuhr 2027, Stadt Ibbenbüren", url: "https://www.ibbenbueren.de/media/custom/3030_10270_1.PDF?1795534979" },
    verschoben: {"2027-03-30": "2027-03-29"},
    termine: [
      "2027-01-04", "2027-01-18", "2027-02-01", "2027-02-15", "2027-03-01", "2027-03-15", "2027-03-30",
      "2027-04-12", "2027-04-26", "2027-05-10", "2027-05-24", "2027-06-07", "2027-06-21", "2027-07-05",
      "2027-07-19", "2027-08-02", "2027-08-16", "2027-08-30", "2027-09-13", "2027-09-27", "2027-10-11",
      "2027-10-25", "2027-11-08", "2027-11-22", "2027-12-06", "2027-12-20",
    ],
  },
  {
    id: "papiercontainer-mo-28", ort: "Ibbenbüren", art: "Papiercontainer", wochentag: 1, wochen: 4,
    quelle: { titel: "Abfallkalender Containerabfuhr 2027, Stadt Ibbenbüren", url: "https://www.ibbenbueren.de/media/custom/3030_10270_1.PDF?1795534979" },
    verschoben: {"2027-03-30": "2027-03-29"},
    termine: [
      "2027-01-04", "2027-02-01", "2027-03-01", "2027-03-30", "2027-04-26", "2027-05-24", "2027-06-21",
      "2027-07-19", "2027-08-16", "2027-09-13", "2027-10-11", "2027-11-08", "2027-12-06",
    ],
  },
  {
    id: "papiercontainer-di-14", ort: "Ibbenbüren", art: "Papiercontainer", wochentag: 2, wochen: 2,
    quelle: { titel: "Abfallkalender Containerabfuhr 2027, Stadt Ibbenbüren", url: "https://www.ibbenbueren.de/media/custom/3030_10270_1.PDF?1795534979" },
    verschoben: {},
    termine: [
      "2027-01-05", "2027-01-19", "2027-02-02", "2027-02-16", "2027-03-02", "2027-03-16", "2027-03-30",
      "2027-04-13", "2027-04-27", "2027-05-11", "2027-05-25", "2027-06-08", "2027-06-22", "2027-07-06",
      "2027-07-20", "2027-08-03", "2027-08-17", "2027-08-31", "2027-09-14", "2027-09-28", "2027-10-12",
      "2027-10-26", "2027-11-09", "2027-11-23", "2027-12-07", "2027-12-21",
    ],
  },
  {
    id: "papiercontainer-di-28", ort: "Ibbenbüren", art: "Papiercontainer", wochentag: 2, wochen: 4,
    quelle: { titel: "Abfallkalender Containerabfuhr 2027, Stadt Ibbenbüren", url: "https://www.ibbenbueren.de/media/custom/3030_10270_1.PDF?1795534979" },
    verschoben: {},
    termine: [
      "2027-01-05", "2027-02-02", "2027-03-02", "2027-03-30", "2027-04-27", "2027-05-25", "2027-06-22",
      "2027-07-20", "2027-08-17", "2027-09-14", "2027-10-12", "2027-11-09", "2027-12-07",
    ],
  },
];
