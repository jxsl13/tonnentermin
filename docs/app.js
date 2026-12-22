import { KALENDER, KORREKTUREN, ORTE } from "./daten.js";
import { QUELLE, gebiete, hausnummern, strassen, sucheStrassen, termine, tonnenAus } from "./live.js";
import { angaben, berechne, ende, feiertag, heute, naechsterBesuch, plaeneAus, plus, schreibeICS, schreibeMail, werktage, wochentag } from "./logik.js";

const PLAENE = plaeneAus(KALENDER);
const $ = (id) => document.getElementById(id);
const WOCHENTAGE = ["", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"];
const MONATE = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const RHYTHMEN = { 1: "Jede Woche", 2: "Alle 2 Wochen", 3: "Alle 3 Wochen", 4: "Alle 4 Wochen", 8: "Alle 8 Wochen" };
const ARTEN = [
  { name: "Restmüll", farbe: "grau", form: "tonne" },
  { name: "Biotonne", farbe: "braun", form: "tonne" },
  { name: "Papiertonne", farbe: "blau", form: "tonne" },
  { name: "Gelber Sack oder Gelbe Tonne", farbe: "gelb", form: "sack" },
  { name: "Papiercontainer", farbe: "blau", form: "container", hinweis: "groß, mit 4 Rollen" },
  { name: "Restmüllcontainer", farbe: "grau", form: "container", hinweis: "groß, mit 4 Rollen" },
];
// Was es in manchen Orten zusätzlich gibt, etwa Schadstoffmobil, Grünabfall oder Sperrmüll
const extra = (name) => ({ name, farbe: /Schadstoff/.test(name) ? "rot" : /Grün|Strauch|Tannen/.test(name) ? "gruen" : "lila", form: "wagen" });
const FORMEN = {
  tonne: "M9 6h14l1-2h4v3h1v4H5V7zM7 13h20l-2 15H9zM22 29a3 3 0 1 0 6 0 3 3 0 0 0-6 0z",
  sack: "M13 3h6l2 4-2 2c6 3 9 8 9 13 0 5-4 8-12 8S4 27 4 22c0-5 3-10 9-13l-2-2z",
  container: "M3 6h26l1 6H2zM4 14h24l-2 11H6zM6 28a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM22 28a2 2 0 1 0 4 0 2 2 0 0 0-4 0z",
  wagen: "M1 7h18v15H1zM21 12h6l4 5v5H21zM5 25a3 3 0 1 0 6 0zM22 25a3 3 0 1 0 6 0z",
};
const ERINNERUNGEN = [
  { vorher: 1, uhr: "18:00", text: "Am Abend vorher", klein: "um 18 Uhr" },
  { vorher: 1, uhr: "12:00", text: "Am Mittag vorher", klein: "um 12 Uhr" },
  { vorher: 1, uhr: "08:00", text: "Am Morgen vorher", klein: "um 8 Uhr" },
  { vorher: 0, uhr: "", text: "Keine Erinnerung", klein: "nur der Termin" },
];

const HEUTE = heute();
// Der Link im Auffrischtermin endet zum Beispiel auf #ab=2027-12-31. Dann kommen nur Termine ab diesem
// Tag in die Datei, denn die davor stehen schon im Kalender.
const LINK = location.hash.match(/^#ab=(\d{4}-\d\d-\d\d)$/)?.[1];
const NEU = LINK && !Number.isNaN(Date.parse(LINK)) ? LINK : "";
const AB = NEU > HEUTE ? NEU : HEUTE;
addEventListener("hashchange", () => location.reload());
let ort = null;
let tonnen = [];              // fertig beantwortete Tonnen
let neu = {};                 // die Tonne, nach der gerade gefragt wird
let erinnerung = ERINNERUNGEN[0];
let adr = {};                 // { gebiet, strasse, nummer, wahl, fertig }
let angebot = [];             // alles, was die Live-Abfrage zur Adresse kennt
let selbst = "";              // Grund, warum ohne Live-Abfrage gefragt wird
let auffrischen = false;      // zusätzlicher Termin, um neue Termine zu holen, wenn diese enden
let geladen = false;

function el(tag, eigenschaften = {}, ...kinder) {
  const e = Object.assign(document.createElement(tag), eigenschaften);
  e.append(...kinder.filter((k) => k !== null && k !== undefined));
  return e;
}
const farbvar = (f) => `var(--${f})`;
const art = (name) => ARTEN.find((a) => a.name === name) ?? extra(name);
const datum = (iso, form) => new Date(iso + "T12:00:00Z").toLocaleDateString("de-DE", { timeZone: "UTC", ...form });
const lang = (iso) => datum(iso, { weekday: "long", day: "numeric", month: "long" });

function bild(a) {
  const ns = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
  s.setAttribute("viewBox", "0 0 32 32");
  s.setAttribute("aria-hidden", "true");
  s.style.setProperty("--farbe", farbvar(a.farbe));
  p.setAttribute("d", FORMEN[a.form]);
  s.append(p);
  return s;
}
function knopf(text, klein, tun, { icon, still, gewaehlt } = {}) {
  const k = el("button", { type: "button", className: "knopf" + (still ? " still" : ""), onclick: tun },
    icon ?? null, el("span", {}, text, klein ? el("small", {}, klein) : null));
  if (gewaehlt !== undefined) k.setAttribute("aria-pressed", gewaehlt);
  return k;
}

/* Welche Pläne der Stadt passen noch zu den bisherigen Antworten? */
const naechste = (p) => p.termine.find((t) => t > HEUTE);
const stadtplaene = () => PLAENE.filter((p) => p.ort === ort.name && p.art === neu.art
  && p.termine.at(-1) > HEUTE
  && (!neu.tag || p.wochentag === neu.tag) && (!neu.wochen || p.wochen === neu.wochen) && (!neu.bezirk || p.bezirk === neu.bezirk)
  && (!neu.start || naechste(p) === neu.start));

function antworte(aenderung) {
  Object.assign(neu, aenderung);
  weiter(true);
}

/* Ändern verwirft diese Antwort und alle folgenden, denn die hängen davon ab. */
function zurueck(feld) {
  if (["ort", "gebiet", "strasse", "nummer"].includes(feld)) {
    const { gebiet, strasse } = adr;
    adr = feld === "ort" || feld === "gebiet" ? {} : feld === "nummer" ? { gebiet, strasse } : { gebiet };
    if (feld === "ort") ort = null;
    tonnen = ort ? tonnen.filter((t) => !t.live) : [];
    angebot = [];
    selbst = "";
    neu = {};
    vergissFehler();
    return weiter(true);
  }
  const folge = ["art", "tag", "wochen", "bezirk", "start"];
  for (const f of folge.slice(Math.max(0, folge.indexOf(feld)))) delete neu[f];
  delete neu.ergebnis;
  delete neu.text;
  delete neu.andererTag;
  neu.wahl = {};
  neu.fertig = false;
  weiter(true);
}

function weiter(fokus = false) {
  geladen = false;
  wartetAuf = "";
  $("schritt").replaceChildren(...naechsterSchritt());
  zeigeAntworten();
  zeichne();
  if (!fokus) return;
  const suche = $("schritt").querySelector("input[type=search]");
  const h = suche ?? $("schritt").querySelector("h2");
  if (!suche) h.tabIndex = -1;
  h.focus({ preventScroll: true });
  const oben = $("antworten").childElementCount ? $("antworten") : $("schritt");
  if (oben.getBoundingClientRect().top < 0 || h.getBoundingClientRect().bottom > innerHeight) oben.scrollIntoView({ block: "start" });
}

/* ---------- Adresse und Termine live abfragen ---------- */

// Jede Antwort wird für den Besuch gemerkt, damit "Ändern" den Dienst nicht noch einmal fragt.
const vorrat = new Map();
let wartetAuf = "";
const vergissFehler = () => { for (const [k, v] of vorrat) if (v.fehler) vorrat.delete(k); };

/** Liefert { wert }, { fehler } oder, solange die Antwort fehlt, { was }. Danach geht es von selbst weiter. */
function hole(was, laden) {
  if (!vorrat.has(was)) {
    vorrat.set(was, { was });
    laden().then((wert) => ({ wert }), (fehler) => { console.warn(fehler); return { fehler }; })
      .then((ergebnis) => { vorrat.set(was, ergebnis); if (wartetAuf === was) weiter(true); });
  }
  return vorrat.get(was);
}

function warte({ was, fehler }, text) {
  if (!fehler) {
    wartetAuf = was;
    return [el("h2", {}, text), el("p", { className: "laedt" }, "Das dauert meist nur ein paar Sekunden.")];
  }
  return frage("Die Straßensuche antwortet gerade nicht", "Du kommst auch ohne sie zu deinen Terminen.", [
    knopf("Noch einmal versuchen", "", () => { vergissFehler(); weiter(true); }),
    knopf("Ohne Straße weitermachen", "Du beantwortest dafür ein paar Fragen zu deinen Tonnen.", () => ohneStrasse("übersprungen")),
  ], true);
}
function ohneStrasse(grund) { selbst = grund; neu = {}; weiter(true); }
const setze = (aenderung) => () => { Object.assign(adr, aenderung); weiter(true); };

function frageAdresse() {
  const g = hole(`gebiete ${ort.name}`, () => gebiete(ort.name));
  if (!g.wert) return warte(g, `Wir holen die Straßen in ${ort.name}`);
  const { kommune, bezirke } = g.wert;
  let alle = g.wert.strassen;
  if (bezirke) {
    if (bezirke.length === 1) adr.gebiet = bezirke[0];
    if (!adr.gebiet) return frage(`Wo in ${ort.name} wohnst du?`, "", bezirke.map((b) => knopf(b.name, "", setze({ gebiet: b }))));
    const s = hole(`strassen ${kommune} ${adr.gebiet.id}`, () => strassen(kommune, adr.gebiet.id));
    if (!s.wert) return warte(s, `Wir holen die Straßen in ${ort.name}`);
    alle = s.wert;
  }
  if (alle.length === 1) adr.strasse = alle[0];
  if (!adr.strasse) return frageStrasse(alle);

  const adresse = { kommune, bezirk: adr.gebiet?.id, strasse: adr.strasse.id };
  const n = hole(`nummern ${Object.values(adresse)}`, () => hausnummern(adresse));
  if (!n.wert) return warte(n, "Wir holen deine Termine");
  if (n.wert.length === 1) adr.nummer = n.wert[0];
  if (!adr.nummer) return frage("Welche Hausnummer hast du?", adr.strasse.name, n.wert.map((x) => knopf(x.name, "", setze({ nummer: x }))));

  adresse.nummer = adr.nummer.id;
  const t = hole(`termine ${Object.values(adresse)}`, () => termine(adresse, HEUTE, `${+HEUTE.slice(0, 4) + 1}-12-31`)); // so weit die Daten reichen
  if (!t.wert) return warte(t, "Wir holen deine Termine");
  if (!t.wert.length) return frage("Für deine Straße gibt es noch keine neuen Termine", "Sie sind noch nicht veröffentlicht. Versuch es in ein paar Tagen noch einmal.", [
    knopf("Erinnere mich in einer Woche", "Du bekommst einen Kalendereintrag mit Link zu dieser Seite.", (e) => {
      speichere([auffrischtermin()]);
      e.currentTarget.querySelector("small").textContent = "Heruntergeladen. Öffne die Datei und bestätige den Eintrag.";
    }),
    knopf("Termine selbst eingeben", "Du beantwortest dafür ein paar Fragen zu deinen Tonnen.", () => ohneStrasse("übersprungen"), { still: true }),
  ], true);
  angebot = tonnenAus(ort.name, t.wert, KORREKTUREN, HEUTE).map(({ art: a, name, haus, termine: tage, verschoben, hinweise, ...takt }) => ({
    art: a, haus, ...takt, live: true, ergebnis: { termine: tage, verschoben, konflikte: [] },
    plan: { id: `${adr.gebiet?.name ?? ""} ${adr.strasse.name} ${name}`, quelle: QUELLE, termine: tage, verschoben, hinweise },
  }));

  // Restmüll gibt es mancherorts alle 2 oder alle 4 Wochen, die Abfrage nennt dann beides.
  const haus = angebot.filter((x) => x.haus);
  const doppelt = haus.find((x) => !adr.wahl?.[x.art] && haus.filter((y) => y.art === x.art).length > 1);
  if (doppelt) return frage(`Wie oft wird ${dein(doppelt.art)} geleert?`, "", haus.filter((x) => x.art === doppelt.art)
    .sort((x, y) => (x.wochen ?? 9) - (y.wochen ?? 9)).map((x) => knopf(RHYTHMEN[x.wochen] ?? angaben(x),
      ort.name === "Emsdetten" && x.wochen === 4 ? "Tonne mit pinkem Deckel" : `nächste Abfuhr: ${lang(x.plan.termine[0])}`, setze({ wahl: { ...adr.wahl, [x.art]: x.plan.id } }))));

  const reihe = (x) => ARTEN.findIndex((a) => a.name === x.art);
  tonnen = [...haus.filter((x) => (adr.wahl?.[x.art] ?? x.plan.id) === x.plan.id).sort((x, y) => reihe(x) - reihe(y)), ...tonnen];
  adr.fertig = true;
  neu = { fertig: true };
  return ergebnis();
}

const VORSCHLAEGE = 8;
/* Textfeld mit Vorschlägen. Gesucht wird nur in der geladenen Liste, die Eingabe verlässt die Seite nicht. */
function frageStrasse(alle) {
  const fehlt = knopf("Meine Straße ist nicht dabei", "", () => ohneStrasse("nicht dabei"), { still: true });
  if (alle.length <= VORSCHLAEGE) return frage("Welche ist deine Straße?", "", [...alle.map((s) => knopf(s.name, "", setze({ strasse: s }))), fehlt]);

  const titel = el("h2", { id: "suchtitel" }, "Wie heißt deine Straße?");
  const feld = el("input", { type: "search", className: "suche", placeholder: "Straße eintippen", autocomplete: "off", spellcheck: false, enterKeyHint: "search" });
  const status = el("p", { className: "status" }), vorschlaege = el("div", { className: "knoepfe" });
  feld.setAttribute("aria-labelledby", titel.id);
  feld.setAttribute("autocorrect", "off");
  status.setAttribute("role", "status");
  let treffer = [];
  feld.oninput = () => {
    treffer = sucheStrassen(alle, feld.value);
    const mehr = treffer.length - VORSCHLAEGE;
    status.textContent = !feld.value.trim() ? "" : !treffer.length ? "Keine Straße gefunden. Prüfe die Schreibweise oder tippe nur den Anfang."
      : mehr > 0 ? `${treffer.length} Straßen passen. Tippe weiter, um die Auswahl einzugrenzen.` : treffer.length === 1 ? "Diese Straße passt. Tippe sie an." : "Tippe deine Straße an.";
    vorschlaege.replaceChildren(...treffer.slice(0, VORSCHLAEGE).map((s) => knopf(s.name, "", setze({ strasse: s }))));
    // Am Handy verdeckt die Tastatur den unteren Teil: Feld nach oben, damit die Vorschläge zu sehen sind.
    if (feld.value && matchMedia("(max-width:58rem)").matches && titel.getBoundingClientRect().top > 20) titel.scrollIntoView({ block: "start" });
  };
  const schritt = el("div", { className: "strassensuche", onkeydown: (e) => {
    const ziele = [feld, ...vorschlaege.children], i = ziele.indexOf(document.activeElement);
    const richtung = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (richtung && i >= 0) { e.preventDefault(); ziele[Math.min(ziele.length - 1, Math.max(0, i + richtung))].focus(); }
    // Eingabetaste: bei einem einzigen Treffer übernehmen, sonst zum ersten Vorschlag springen.
    if (e.key === "Enter" && document.activeElement === feld && treffer.length) {
      e.preventDefault();
      const gleich = treffer.filter((s) => s.name.toLowerCase() === feld.value.trim().toLowerCase());
      if (treffer.length === 1 || gleich.length === 1) setze({ strasse: gleich[0] ?? treffer[0] })();
      else ziele[1].focus();
    }
  } }, titel, feld, status, vorschlaege, el("div", { className: "knoepfe" }, fehlt));
  return [schritt];
}

function naechsterSchritt() {
  if (!ort) return frageOrt();
  if (!selbst && !adr.fertig) return frageAdresse();
  if (neu.fertig) return ergebnis();
  if (!neu.art) return frageArt();
  const plan = stadtplaene();
  // Manche Kommunen nennen einzelne Tage mit wechselndem Wochentag. Dann entscheidet nur der Bezirk.
  const einzeltage = plan.some((p) => !p.wochentag);
  if (!neu.tag && !einzeltage) {
    const tage = plan.length ? [...new Set(plan.map((p) => p.wochentag))].sort() : [1, 2, 3, 4, 5];
    const gebiet = (t) => [...new Set(plan.filter((p) => p.wochentag === t).map((p) => p.bezirk))].join(" oder ");
    const hilft = plan.length && plan.every((p) => p.bezirk) && new Set(tage.map(gebiet)).size > 1;
    if (tage.length > 1) return frage(`An welchem Tag wird ${dein()} geleert?`, "", tage.map((t) => knopf(WOCHENTAGE[t], hilft ? gebiet(t) : "", () => antworte({ tag: t }))), true);
    neu.tag = tage[0];
  }
  // Hängt der Rhythmus nur vom Bezirk ab, reicht die Frage nach dem Bezirk.
  const moeglich = stadtplaene();
  const jeBezirk = moeglich.length > 1 && new Set(moeglich.map((p) => p.bezirk)).size === moeglich.length;
  if (!neu.wochen && !einzeltage && !jeBezirk) {
    const w = plan.length ? [...new Set(stadtplaene().map((p) => p.wochen))].sort() : [1, 2, 3, 4];
    if (w.length > 1) return frage("Wie oft kommt die Müllabfuhr?", "", w.map((n) => knopf(RHYTHMEN[n], stadtplaene().find((p) => p.wochen === n)?.text ?? "", () => antworte({ wochen: n }))), true);
    neu.wochen = w[0];
  }
  if (plan.length) {
    const passend = stadtplaene();
    // Ohne Bezirksnamen unterscheiden sich die Pläne nur darin, wann sie beginnen.
    if (passend.length > 1 && !passend.every((p) => p.bezirk)) return frage(`Wann wird ${dein()} das nächste Mal geleert?`, "",
      passend.sort((x, y) => naechste(x).localeCompare(naechste(y))).map((p) => knopf(lang(naechste(p)), p.text ?? "", () => antworte({ start: naechste(p) }))), true);
    if (passend.length > 1) return frage("In welchem Bezirk oder Ortsteil wohnst du?", "", passend.map((p) =>
      knopf(p.bezirk, `nächste Abfuhr: ${lang(naechste(p))}`, () => antworte({ bezirk: p.bezirk, wochen: p.wochen }))), true);
    const p = passend[0];
    neu.ergebnis = { ...p, konflikte: [] };
    neu.plan = p;
    neu.bezirk = p.bezirk;
    neu.text = p.text;
    return uebernehmen();
  }
  if (!neu.start) {
    let erster = plus(HEUTE, 1);
    while (wochentag(erster) !== neu.tag) erster = plus(erster, 1);
    const montag = plus(HEUTE, 1 - wochentag(HEUTE));
    const auswahl = Array.from({ length: neu.wochen }, (_, i) => plus(erster, 7 * i));
    if (auswahl.length === 1) neu.start = auswahl[0];
    else return frage("Wann kommt die Müllabfuhr das nächste Mal?", "", auswahl.map((t) => {
      const n = Math.floor((new Date(t) - new Date(montag)) / 6048e5);
      const f = feiertag(t);
      return knopf(n === 0 ? "Diese Woche" : n === 1 ? "Nächste Woche" : `In ${n} Wochen`, lang(t) + (f ? ` (${f}, die Abfuhr kann einen Tag abweichen)` : ""), () => antworte({ start: t }));
    }), true);
  }
  neu.wahl ??= {};
  const p = berechne(neu);
  neu.ergebnis = p;
  const offen = p.konflikte.find((k) => !k.wahl);
  if (offen) return frageFeiertag(offen, p.konflikte.filter((k) => !k.wahl).length);
  return uebernehmen();
}

const dein = (a = neu.art) => /sack/i.test(a) ? "dein Gelber Sack oder deine Gelbe Tonne" : /container/.test(a) ? `dein ${a}` : /Restmüll/.test(a) ? "deine Restmülltonne" : `deine ${a}`;

function frage(titel, text, knoepfe, mitHilfe, zwei) {
  return [el("h2", {}, titel), text ? el("p", {}, text) : null, el("div", { className: "knoepfe" + (zwei ? " zwei" : "") }, ...knoepfe), mitHilfe ? hilfe() : null].filter(Boolean);
}
/* Wege zur Antwort: Kalender, Telefon und eine E-Mail, in der nur noch die Adresse fehlt */
const mailadresse = () => ort.mail.join("@");
const strasse = () => (adr.strasse && adr.strasse.name !== "alle Straßen" ? adr.strasse.name : "");
function hilfe(fertig) {
  const plaene = fertig ? tonnen.filter((t) => t.plan).map((t) => t.plan) : neu.art ? stadtplaene() : PLAENE.filter((p) => p.ort === ort.name);
  let kalender = plaene.map((p) => (!fertig && neu.art && p.bezirke) || p.quelle);
  if (!kalender.length && !fertig && !/container/i.test(neu.art ?? "")) kalender = [ort.seite ?? { titel: "Abfuhrkalender bei der EGST", url: "https://www.egst.de/de/abfallabholung/" }];
  if (!neu.art && !fertig) kalender = kalender.slice(0, 1);
  const mail = schreibeMail({
    ort: ort.name, strasse: strasse(), adresse: mailadresse(), jahr: ende(HEUTE).slice(0, 4), fertig,
    tonnen: fertig ? tonnen.map((t) => ({ ...t, plaene: t.plan ? [t.plan] : [], offen: t.ergebnis.konflikte.filter((k) => k.wahl === "unklar" && k.tag >= HEUTE).map((k) => k.tag) }))
      : neu.art ? [{ ...neu, plaene, offen: (neu.ergebnis?.konflikte ?? []).filter((k) => !k.wahl).map((k) => k.tag) }] : [],
  });
  const zeile = (was, wert, klein, eigenschaften) => el("li", {}, el("a", eigenschaften, el("span", {}, was), el("strong", {}, wert), klein ? el("small", {}, klein) : null));
  return el("section", { className: "hilfe" },
    el("h3", {}, fertig ? "Stimmt etwas nicht?" : "Du weißt es nicht?"),
    el("ul", {},
      ...[...new Map(kalender.map((l) => [l.url, l])).values()].map((l) => zeile("Nachschauen", l.titel, "", { href: l.url, target: "_blank", rel: "noopener" })),
      zeile(`Abfallberatung ${ort.name} anrufen`, ort.telefon, "", { href: "tel:" + ort.telefon.replace(/\D/g, "") }),
      zeile("E-Mail schreiben", mailadresse(), `Der Text ist fertig, du ergänzt nur deine ${strasse() ? "Hausnummer" : "Straße"}.`, { href: mail.url })));
}

const frageOrt = () => frage("Wo wohnst du?", "", ORTE.map((o) => knopf(o.name, "", () => { ort = o; weiter(true); })), false, true);

/* Was fehlt noch? live: aus der Abfrage, fertig mit Terminen. uebrig: danach fragt die Seite. */
const nochMoeglich = () => ({
  live: angebot.filter((t) => !tonnen.some((x) => x.art === t.art)),
  uebrig: ARTEN.filter((a) => !tonnen.some((t) => t.art === a.name) && !angebot.some((t) => t.art === a.name)),
});
function beschreibung(t) {
  const text = angaben(t) + (t.tag || t.text ? "" : ", wechselnde Wochentage");
  return t.live && !t.wochen ? `${t.text}, ${t.plan.termine.length > 1 ? "der nächste " : ""}am ${lang(t.plan.termine[0])}` : text;
}

function frageArt() {
  const { live, uebrig } = nochMoeglich();
  const schritt = frage(tonnen.length ? "Was kommt dazu?" : "Was soll geleert werden?", tonnen.length ? "" : "Fang mit einer an. Weitere fügst du danach hinzu.",
    [...live.map((t) => knopf(t.art, beschreibung(t), () => { tonnen.push(t); neu = { fertig: true }; weiter(true); }, { icon: bild(art(t.art)) })),
      ...uebrig.map((a) => knopf(a.name, a.hinweis, () => antworte({ art: a.name }), { icon: bild(a) }))]);
  if (tonnen.length) schritt.push(el("div", { className: "knoepfe" }, knopf("Zurück, es kommt nichts dazu", "", () => { neu = { fertig: true }; weiter(true); }, { still: true })));
  schritt.push(hilfe());
  return schritt;
}

function frageFeiertag(k, anzahl) {
  const w = (wert) => () => { neu.wahl[k.tag] = wert; neu.andererTag = false; weiter(true); };
  if (neu.andererTag) return frage(`An welchem Tag kommt die Müllabfuhr statt am ${lang(k.tag)}?`, "", [
    ...werktage(plus(k.tag, -7), plus(k.tag, 7)).filter((t) => t !== k.tag).map((t) => knopf(lang(t), "", w(t))),
    knopf("Zurück", "", () => { neu.andererTag = false; weiter(true); }, { still: true }),
  ], true);
  // Rosenmontag ist kein Feiertag, dort kann die Abfuhr wie immer kommen.
  const selbst = k.tag === k.feiertagAm && Boolean(feiertag(k.tag));
  const knoepfe = [
    selbst ? null : knopf(lang(k.tag), "wie immer", w("bleibt")),
    knopf(lang(k.frueher), "früher", w("frueher")),
    knopf(lang(k.spaeter), "später", w("spaeter")),
    knopf("An einem anderen Tag", "", () => { neu.andererTag = true; weiter(true); }),
    knopf("Sie fällt aus", "", w("entfaellt")),
    knopf("Weiß ich nicht", "Dann erinnern wir dich früh genug, den Tag zu prüfen.", w("unklar"), { still: true }),
    anzahl > 1 ? knopf("Weiß ich bei keinem Feiertag", `Die übrigen ${anzahl - 1} Fragen überspringen.`, () => {
      for (const o of neu.ergebnis.konflikte) if (!o.wahl) neu.wahl[o.tag] = "unklar";
      weiter(true);
    }, { still: true }) : null,
  ].filter(Boolean);
  return frage(selbst ? `${lang(k.tag)}, ist ${k.feiertag}. Wann kommt die Müllabfuhr stattdessen?` : `${k.feiertag} ist am ${lang(k.feiertagAm)}. Wann kommt die Müllabfuhr in dieser Woche?`,
    anzahl > 1 ? `Noch ${anzahl} Fragen zu Feiertagen. Die Tage stehen im Kalender deiner Stadt oder Gemeinde.` : "Das ist die letzte Frage zu Feiertagen.", knoepfe, true);
}

function uebernehmen() {
  tonnen.push({ ...neu, wahl: { ...neu.wahl } });
  neu = { fertig: true };
  return ergebnis();
}

function ergebnis() {
  if (!tonnen.length) { neu = {}; return frageArt(); }
  const liste = el("ul", { className: "tonnen" }, ...tonnen.map((t) => {
    const li = el("li", {}, el("span", {}, t.art, el("small", {}, beschreibung(t)),
      // Das Schadstoffmobil hat zu jedem Termin Ort und Uhrzeit. Hier reicht der nächste, der Rest steht im Kalendereintrag.
      ...Object.entries(t.plan?.hinweise ?? {}).filter(([d]) => d >= HEUTE).sort().slice(0, t.live && !t.haus ? 1 : 9).map(([d, h]) => el("small", {}, `Am ${lang(d)}: ${h.replaceAll("\n", "; ")}`))),
      el("button", { type: "button", onclick: () => { tonnen = tonnen.filter((x) => x !== t); weiter(true); }, ariaLabel: `${t.art} entfernen` }, "Entfernen"));
    li.style.setProperty("--farbe", farbvar(art(t.art).farbe));
    return li;
  }));
  const offen = tonnen.flatMap((t) => (t.ergebnis.pruefen ?? []).filter((d) => d >= HEUTE)).length;
  const teile = [el("h2", {}, geladen ? "Heruntergeladen" : "Fertig, das sind deine Tonnen"),
    geladen ? el("p", {}, "Öffne die Datei und bestätige, dass die Termine in deinen Kalender sollen.") : null, liste];
  const mehr = nochMoeglich(), namen = [...new Set(mehr.live.map((t) => t.art)), ...mehr.uebrig.map((a) => a.name)];
  if (namen.length) teile.push(el("div", { className: "knoepfe" }, knopf(tonnen.some((t) => t.live) ? "Noch etwas hinzufügen" : "Noch eine Tonne hinzufügen", namen.slice(0, 5).join(", "), () => { neu = {}; weiter(true); }, { still: true })));
  const besuch = naechster(), voll = (t) => datum(t, { day: "numeric", month: "long", year: "numeric" });
  const leer = !tonnen.some((t) => t.ergebnis.termine.some((d) => d >= AB));
  if (leer) teile.push(el("p", { className: "hinweis" }, `Ab dem ${voll(AB)} sind noch keine Termine veröffentlicht. Versuch es in ein paar Tagen noch einmal.`));
  else if (AB > HEUTE) teile.push(el("p", { className: "hinweis" }, `In die Datei kommen nur Termine ab dem ${voll(AB)}. Die davor hast du schon.`));
  teile.push(el("h3", {}, "Wann sollen wir dich erinnern?"),
    el("div", { className: "knoepfe zwei" }, ...ERINNERUNGEN.map((e) => knopf(e.text, e.klein, () => { erinnerung = e; weiter(); }, { gewaehlt: e === erinnerung }))));
  const haken = el("input", { type: "checkbox", id: "auffrischen", checked: auffrischen, onchange: () => { auffrischen = haken.checked; weiter(); $("auffrischen").focus({ preventScroll: true }); } });
  teile.push(el("label", { className: "haken" }, haken, el("span", {}, leer ? "Erinnere mich, es noch einmal zu versuchen" : "Erinnere mich, neue Termine zu holen, wenn diese enden",
    el("small", {}, `${leer ? "" : `Bisher gibt es Termine bis zum ${voll(besuch.bis)}. `}Du bekommst am ${voll(besuch.tag)} einen eigenen Kalendereintrag mit Link zu dieser Seite.`))));
  if (offen) teile.push(el("p", { className: "hinweis" }, `${offen === 1 ? "Bei einer Abfuhr" : `Bei ${offen} Abfuhren`} in Feiertagswochen steht der Tag noch nicht fest. ${offen === 1 ? "Sie ist" : "Sie sind"} im Jahresplan gestrichelt umrandet, und du bekommst rechtzeitig einen Hinweis.`));
  const laden = knopf(geladen ? "Noch einmal herunterladen" : leer ? "Erinnerung in meinen Kalender übernehmen" : "In meinen Kalender übernehmen", "", herunterladen);
  laden.classList.add("haupt");
  if (!leer || auffrischen) teile.push(laden);
  teile.push(hilfe(true));
  return teile.filter(Boolean);
}

const naechster = () => naechsterBesuch(tonnen.map((t) => ({ termine: t.ergebnis.termine, wochen: t.wochen, extra: t.live && !t.haus })), HEUTE, AB);
/* Ein eigener Termin, der zurück auf diese Seite führt, sobald die Daten enden. Er erinnert immer. */
function auffrischtermin() {
  const { tag, bis } = naechster();
  const url = `${location.href.split(/[?#]/)[0]}#ab=${bis ? tag : AB}`;
  return { id: "auffrischen", titel: "Neue Abfuhrtermine holen", url, termine: [tag], erinnerung: erinnerung.vorher ? erinnerung : ERINNERUNGEN[0],
    notiz: `Öffne ${url} und übernimm die neuen Termine in deinen Kalender. Deine bisherigen Termine bleiben, wie sie sind.` };
}

function eintraege() {
  return tonnen.flatMap((t) => {
    if (t.plan) return [{ id: t.plan.id, titel: t.art, notiz: "Angaben ohne Gewähr. Es gilt der Kalender der Stadt oder Gemeinde.", termine: t.plan.termine, verschoben: t.plan.verschoben, hinweise: t.plan.hinweise }];
    const { termine, verschoben, pruefen } = t.ergebnis;
    const id = `${t.art} ${t.start} ${t.wochen}`;
    return [
      { id, titel: t.art, notiz: `Selbst eingetragen, ${t.wochen === 1 ? "jede Woche" : `alle ${t.wochen} Wochen`}.`, termine: termine.filter((d) => !pruefen.includes(d)), verschoben },
      { id: `${id} pruefen`, titel: `${t.art}: Feiertag, Abfuhrtag prüfen`, notiz: `Wegen eines Feiertags kommt die Abfuhr wahrscheinlich an einem anderen Tag. Abfallberatung: ${ort.telefon}, ${mailadresse()}`, termine: pruefen },
    ];
  });
}

function speichere(liste) {
  const text = schreibeICS({ ort: ort.name, eintraege: liste, erinnerung, ab: AB, fortsetzung: Boolean(NEU) });
  const adresse = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const a = el("a", { href: adresse, download: "muellabfuhr.ics" });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(adresse), 60000);
}
function herunterladen() {
  speichere([...eintraege(), ...(auffrischen ? [auffrischtermin()] : [])]);
  geladen = true;
  $("schritt").replaceChildren(...ergebnis());
  $("schritt").scrollIntoView({ block: "start" });
}

function zeigeAntworten() {
  const zeilen = [];
  $("einleitung").hidden = Boolean(ort);
  if (ort) zeilen.push(["ort", "Ort", ort.name]);
  if (adr.gebiet) zeilen.push(["gebiet", "Ortsteil", adr.gebiet.name]);
  if (selbst) zeilen.push(["strasse", "Straße", selbst]);
  else if (strasse()) zeilen.push(["strasse", "Straße", strasse()]);
  if (strasse() && adr.nummer && !/^alle /i.test(adr.nummer.name)) zeilen.push(["nummer", "Nummer", adr.nummer.name]);
  if (!neu.fertig) {
    if (neu.art) zeilen.push(["art", "Tonne", neu.art]);
    if (neu.tag) zeilen.push(["tag", "Tag", WOCHENTAGE[neu.tag]]);
    if (neu.wochen) zeilen.push(["wochen", "Rhythmus", RHYTHMEN[neu.wochen]]);
    if (neu.bezirk) zeilen.push(["bezirk", "Bezirk", neu.bezirk]);
    if (neu.start && neu.wochen > 1) zeilen.push(["start", "Nächste", datum(neu.start, { day: "numeric", month: "long" })]);
  }
  $("antworten").replaceChildren(...zeilen.map(([feld, was, wert]) => el("div", {}, el("button", { type: "button", onclick: () => zurueck(feld) },
    el("span", { className: "was" }, was), el("span", { className: "wert" }, wert), el("span", { className: "aendern" }, "Ändern")))));
}

/* Jahresplan */
function zeichne() {
  const alle = [...tonnen, ...(neu.ergebnis && !neu.fertig ? [neu] : [])];
  const tage = new Map(), unsicher = new Set(), verschoben = new Map();
  for (const t of alle) {
    for (const d of t.ergebnis.termine) if (d >= HEUTE) tage.set(d, [...(tage.get(d) ?? []), t]);
    for (const d of t.ergebnis.pruefen ?? []) unsicher.add(d);
    for (const [d, alt] of Object.entries(t.ergebnis.verschoben ?? {})) verschoben.set(d, alt);
  }
  const folge = [...tage.keys()].sort();
  const letztes = +(folge.at(-1) ?? plus(HEUTE, 31)).slice(0, 4);
  $("kalender").classList.toggle("leer", !folge.length);
  $("kaltitel").textContent = letztes;
  $("naechster").textContent = folge.length ? `Nächste Abfuhr: ${lang(folge[0])}, ${tage.get(folge[0]).map((t) => t.art).join(" und ")}` : "Hier erscheinen gleich deine Abfuhrtage.";

  // Reichen die Termine ins nächste Jahr, stehen die restlichen Monate dieses Jahres davor.
  const davor = +HEUTE.slice(0, 4) < letztes ? MONATE.map((_, m) => [+HEUTE.slice(0, 4), m]).slice(+HEUTE.slice(5, 7) - 1) : [];
  $("monate").replaceChildren(...[...davor, ...MONATE.map((_, m) => [letztes, m])].map(([jahr, m]) => {
    const name = davor.length ? `${MONATE[m]} ${jahr}` : MONATE[m];
    const gitter = el("div", { className: "tage" }, ...["Mo","Di","Mi","Do","Fr","Sa","So"].map((w) => el("span", { className: "wt" }, w)));
    const versatz = (new Date(Date.UTC(jahr, m, 1)).getUTCDay() + 6) % 7;
    for (let d = 1; d <= new Date(Date.UTC(jahr, m + 1, 0)).getUTCDate(); d++) {
      const iso = `${jahr}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const z = el("span", {}, String(d));
      if (d === 1) z.style.gridColumnStart = versatz + 1;
      if ((versatz + d) % 7 === 0) z.classList.add("so");
      if (iso < HEUTE) z.classList.add("vorbei");
      const hier = tage.get(iso);
      if (hier) {
        const farben = [...new Set(hier.map((t) => art(t.art).farbe))];
        z.classList.add("abfuhr");
        if (farben.length === 1) {
          if (farben[0] !== "gelb") z.classList.add("hell");
          z.style.setProperty("--farben", farbvar(farben[0]));
        } else { // mehrere Tonnen: farbiger Ring um die Zahl
          const teil = 100 / farben.length;
          z.style.setProperty("--farben", `radial-gradient(circle, var(--blatt) 52%, transparent 55%), conic-gradient(${farben.map((f, i) => `${farbvar(f)} ${i * teil}% ${(i + 1) * teil}%`).join(", ")})`);
        }
        let text = hier.map((t) => t.art).join(", ");
        if (verschoben.has(iso)) text += `, verschoben vom ${datum(verschoben.get(iso), { day: "numeric", month: "long" })}`;
        if (unsicher.has(iso)) { text += ", Feiertagswoche: Tag prüfen"; z.classList.add("verschoben"); }
        z.title = text;
        z.setAttribute("role", "img");
        z.setAttribute("aria-label", `${datum(iso, { day: "numeric", month: "long" })}: ${text}`);
      }
      gitter.append(z);
    }
    return el("div", { className: "monat" }, el("h3", {}, name), gitter);
  }));
  const legende = alle.map((t) => {
    const p = el("span", { className: "punkt" });
    p.style.setProperty("--farbe", farbvar(art(t.art).farbe));
    return el("li", {}, p, t.art);
  });
  if (folge.some((d) => unsicher.has(d))) legende.push(el("li", {}, el("span", { className: "ring" }), "Feiertagswoche: Tag prüfen"));
  $("legende").replaceChildren(...legende);
  const quellen = new Map(tonnen.filter((t) => t.plan).map((t) => [t.plan.quelle.url, t.plan.quelle]));
  $("quelle").replaceChildren(...(quellen.size ? ["Quelle: ", ...[...quellen.values()].flatMap((q, i) => [i ? " und " : "", el("a", { href: q.url, rel: "noopener" }, q.titel)]), "."] : []));
}

if (NEU) $("einleitung").textContent = "Hier holst du dir neue Abfuhrtermine. Tippe wieder an, was auf dich zutrifft.";
weiter();
