// Fragt die Termine einer Adresse live bei der Terminabfrage ab, die auch hinter dem Formular auf
// https://www.egst.de/de/abfallabholung/ steckt. Der Dienst erlaubt Anfragen von fremden Seiten
// und braucht keine Anmeldung. Er antwortet mit HTML, daher das Lesen mit regulären Ausdrücken:
// So laufen die Tests ohne Browser. Schlägt etwas fehl, wirft jede Funktion einen Fehler.

import { abstand, plus, wochentag } from "./logik.js";

export const DIENST = "https://api.abfall.io";
const KEY = "e21758b9c711463552fb9c70ac7d4273"; // steht offen im Quelltext von egst.de
const ADRESSE = `${DIENST}/?key=${KEY}&modus=d6c5855a62cf32a4dadbc2831f0f295f&waction=`;
const GEDULD = 12000;
const MONATE = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];

export const QUELLE = { titel: "Terminabfrage der EGST", url: "https://www.egst.de/de/abfallabholung/" };

async function rufe(aktion, felder = {}) {
  const antwort = await fetch(ADRESSE + aktion, {
    method: "POST", body: new URLSearchParams(felder), credentials: "omit", signal: AbortSignal.timeout(GEDULD),
  });
  if (!antwort.ok) throw new Error(`Abfrage ${aktion}: ${antwort.status}`);
  return antwort.text();
}

/* ---------- Antworten lesen ---------- */

const ZEICHEN = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß" };
const klar = (s) => s.replace(/&(?:#(\d+)|(\w+));/g, (g, n, w) => (n ? String.fromCodePoint(+n) : ZEICHEN[w] ?? g)).replace(/\s+/g, " ").trim();

/** [{ id, name }] einer Auswahlliste, null wenn sie fehlt */
export function liste(html, name) {
  const inhalt = html.match(new RegExp(`<select[^>]*name="${name}"[^>]*>([\\s\\S]*?)</select>`))?.[1];
  if (inhalt === undefined) return null;
  return [...inhalt.matchAll(/<option[^>]*value="([^"]*)"[^>]*>([^<]*)/g)]
    .map(([, id, text]) => ({ id, name: klar(text) })).filter((o) => o.id && o.id !== "0");
}

/** [{ tag, name, hinweis }]: Zeit und Ort stehen beim Schadstoffmobil in Klammern hinter dem Namen. */
export function terminliste(html) {
  const termine = [];
  let monat, tag;
  for (const m of html.matchAll(/html-monat">([^<]+)<|html-termin-tag">\s*(\d+)\.|html-termin-bez">([^<]*)</g)) {
    if (m[1]) {
      const [name, jahr] = klar(m[1]).split(" ");
      monat = `${jahr}-${String(MONATE.indexOf(name) + 1).padStart(2, "0")}`;
    } else if (m[2]) tag = `${monat}-${m[2].padStart(2, "0")}`;
    else {
      const [, name, hinweis] = klar(m[3]).match(/^(Schadstoffmobil) \((.*)\)$/) ?? [null, klar(m[3]), ""];
      if (!/^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(tag)) throw new Error(`Datum nicht lesbar: ${tag}`);
      termine.push({ tag, name, hinweis });
    }
  }
  return termine;
}

/* ---------- Anfragen in der Reihenfolge des Formulars ---------- */

let orte;
const pflicht = (wert, was) => { if (!wert?.length) throw new Error(`${was} fehlt in der Antwort`); return wert; };

/** { bezirke } oder { strassen } eines Ortes */
export async function gebiete(ort) {
  orte ??= pflicht(liste(await rufe("init"), "f_id_kommune"), "Ortsliste");
  const kommune = pflicht(orte.find((o) => o.name === ort)?.id, ort);
  const html = await rufe("auswahl_kommune_set", { f_id_kommune: kommune });
  const bezirke = liste(html, "f_id_bezirk");
  return bezirke?.length ? { kommune, bezirke } : { kommune, strassen: pflicht(liste(html, "f_id_strasse"), "Straßenliste") };
}

export const strassen = async (kommune, bezirk) =>
  pflicht(liste(await rufe("auswahl_bezirk_set", { f_id_kommune: kommune, f_id_bezirk: bezirk }), "f_id_strasse"), "Straßenliste");

const adressfelder = ({ kommune, bezirk, strasse }) => ({ f_id_kommune: kommune, ...(bezirk && { f_id_bezirk: bezirk }), f_id_strasse: strasse });

export const hausnummern = async (adresse) =>
  pflicht(liste(await rufe("auswahl_strasse_set", adressfelder(adresse)), "f_id_strasse_hnr"), "Hausnummern")
    .map((n) => ({ ...n, name: n.name.replace(/,(?=\S)/g, ", ") })); // "40,40a,42" ließe sich sonst nicht umbrechen

/** Alle Termine der Adresse von einem Tag bis zu einem anderen, leer, wenn noch keine veröffentlicht sind */
export async function termine(adresse, von, bis) {
  const felder = { ...adressfelder(adresse), f_id_strasse_hnr: adresse.nummer };
  const arten = pflicht((await rufe("auswahl_hnr_set", felder)).match(/name="f_abfallarten" value="([\d,]+)"/)?.[1].split(","), "Abfallarten");
  arten.forEach((a, i) => { felder[`f_id_abfalltyp_${i}`] = a; });
  const html = await rufe("auswahl_fraktionen_set", {
    ...felder, f_abfallarten_index_max: arten.length, f_abfallarten: arten.join(), f_zeitraum: `${von}-${bis}`.replace(/(\d{4})-(\d\d)-(\d\d)/g, "$1$2$3"),
  });
  const gefunden = terminliste(html);
  // Eine leere Liste ist nur glaubhaft, wenn das Formular selbst vollständig zurückkommt.
  if (!gefunden.length) pflicht(liste(html, "f_zeitraum"), "Terminliste");
  return gefunden;
}

/* ---------- Aus Terminen werden Tonnen ---------- */

const GELB = "Gelber Sack oder Gelbe Tonne";
const ARTNAMEN = [[/^Restmüll/, "Restmüll"], [/^Bio/, "Biotonne"], [/^Papier/, "Papiertonne"], [/^(Gelb|Wertstoffsack)/, GELB]];

/**
 * Wochentag, Rhythmus und Verschiebungen, soweit sie sich an den Terminen ablesen lassen. Das Raster
 * muss die meisten Tage genau treffen, und die übrigen müssen nah an einem Rastertag liegen.
 */
export function beschreibe(tage) {
  const verschoben = {};
  let ergebnis = null, meiste = 2;
  for (const jahr of new Set(tage.map((t) => t.slice(0, 4)))) {
    const imJahr = tage.filter((t) => t.startsWith(jahr));
    let beste = null;
    for (const wochen of [1, 2, 3, 4, 8]) for (const anker of new Set(imJahr.slice(0, 8))) {
      const takt = 7 * wochen, nahe = Math.min(7, Math.floor(takt / 2)); // Steinfurt zieht Karfreitag eine ganze Woche vor
      const raster = [];
      for (let t = plus(anker, -takt * Math.ceil((abstand(anker, imJahr[0]) + nahe) / takt)); abstand(t, imJahr.at(-1)) <= nahe; t = plus(t, takt)) if (abstand(imJahr[0], t) <= nahe) raster.push(t);
      const treffer = raster.filter((t) => imJahr.includes(t)).length;
      const paare = imJahr.filter((t) => !raster.includes(t)).map((t) => [t, raster.find((x) => Math.abs(abstand(t, x)) <= nahe && !imJahr.includes(x))]);
      const passt = paare.every(([, x]) => x) && new Set(paare.map(([, x]) => x)).size === paare.length;
      if (treffer < 3 || treffer < imJahr.length * 0.6 || !passt || raster.length > imJahr.length + 1) continue;
      if (!beste || treffer > beste.treffer) beste = { treffer, tag: wochentag(anker), wochen, paare };
    }
    if (!beste) continue;
    for (const [t, x] of beste.paare) verschoben[t] = x;
    if (imJahr.length > meiste) { meiste = imJahr.length; ergebnis = { tag: beste.tag, wochen: beste.wochen }; }
  }
  if (ergebnis) return { ...ergebnis, verschoben };
  const wt = new Set(tage.map(wochentag));
  const monatlich = tage.length > 5 && tage.slice(1).every((t, i) => abstand(t, tage[i]) > 20 && abstand(t, tage[i]) < 42);
  return { ...(monatlich && wt.size === 1 && !wt.has(6) && { tag: [...wt][0] }), text: monatlich ? "etwa einmal im Monat" : tage.length === 1 ? "1 Termin" : `${tage.length} Termine`, verschoben };
}

/**
 * Berichtigt bekannte Fehler der Abfrage. weg und dazu sind Tage, bei ist ein Tag, an dem man die
 * betroffene Tour erkennt. Steht der Fehler nicht mehr in der Antwort, passiert nichts.
 */
export function berichtige(ort, tonne, korrekturen, heute) {
  const tage = new Set(tonne.termine);
  for (const k of korrekturen) {
    if (k.ort !== ort || k.art !== tonne.art || (k.bei && !tage.has(k.bei))) continue;
    const weg = (k.weg ?? []).filter((t) => t >= heute), dazu = k.dazu.filter((t) => t >= heute && !tage.has(t));
    if (!dazu.length || weg.some((t) => !tage.has(t))) continue;
    weg.forEach((t) => tage.delete(t));
    dazu.forEach((t) => { tage.add(t); if (k.hinweis) tonne.hinweise[t] = k.hinweis; });
  }
  return { ...tonne, termine: [...tage].sort() };
}

/**
 * Fasst die Termine je Abfallart zusammen. haus: gehört in jeden Haushalt und ist vorausgewählt.
 * Gibt es Restmüll mit zwei Rhythmen, bleiben beide stehen, und die Seite fragt nach.
 */
export function tonnenAus(ort, liste, korrekturen, heute) {
  const gruppen = new Map();
  for (const { tag, name, hinweis } of liste) {
    const g = gruppen.get(name) ?? { name, art: ARTNAMEN.find(([m]) => m.test(name))?.[1], tage: new Set(), hinweise: {} };
    gruppen.set(name, g);
    g.tage.add(tag);
    // Das Schadstoffmobil hält am selben Tag manchmal an mehreren Plätzen.
    if (hinweis) g.hinweise[tag] = [g.hinweise[tag], hinweis].filter(Boolean).join("\n");
  }
  return [...gruppen.values()].map((g) => {
    const tonne = berichtige(ort, { name: g.name, art: g.art ?? g.name, haus: Boolean(g.art), termine: [...g.tage].sort(), hinweise: g.hinweise }, korrekturen, heute);
    return { ...tonne, ...beschreibe(tonne.termine) };
  });
}

/* ---------- Straße suchen ---------- */

// Zwei Schreibweisen je Wort, damit "Mü", "Mu" und "Mue" dieselbe Straße finden.
const falte = (s) => s.toLowerCase().replace(/ß/g, "ss");
const kurz = (s) => falte(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const lang = (s) => kurz(falte(s).normalize("NFC").replace(/[äöü]/g, (z) => ({ ä: "ae", ö: "oe", ü: "ue" })[z]));
const woerter = (s) => s.replace(/str(?:\.|(?=[^a-z]|$))/g, "strasse ").match(/[a-z0-9]+/g) ?? [];
const dicht = (s) => s.replace(/[^a-z0-9]/g, "");

const schluessel = new WeakMap();
function schluesselVon(strasse) {
  if (!schluessel.has(strasse)) schluessel.set(strasse, [kurz, lang].map((f) => {
    const w = woerter(f(strasse.name));
    return w.map((_, i) => w.slice(i).join("")); // ab jedem Wort bis zum Ende: "berlinerstrasse", "strasse"
  }));
  return schluessel.get(strasse);
}

/** Wie viele Zeichen trennen die Eingabe vom besten Wortanfang? Vertauschte Nachbarn zählen als ein Fehler. */
function fehler(eingabe, name) {
  let vorvor, vor = Array.from({ length: name.length + 1 }, (_, j) => j);
  for (let i = 1; i <= eingabe.length; i++) {
    const zeile = [i];
    for (let j = 1; j <= name.length; j++) {
      zeile[j] = Math.min(vor[j] + 1, zeile[j - 1] + 1, vor[j - 1] + (eingabe[i - 1] === name[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && eingabe[i - 1] === name[j - 2] && eingabe[i - 2] === name[j - 1]) zeile[j] = Math.min(zeile[j], vorvor[j - 2] + 1);
    }
    [vorvor, vor] = [vor, zeile];
  }
  return Math.min(...vor);
}

/**
 * Straßen zu einer Eingabe, die besten zuerst: Name beginnt so, ein Wort beginnt so, kommt darin vor.
 * Findet sich nichts, wird eine Hausnummer am Ende ignoriert und danach ein Tippfehler verziehen.
 */
export function sucheStrassen(alle, eingabe) {
  const finde = (text, rang) => {
    const formen = [kurz, lang].map((f) => dicht(f(text).replace(/str\.(?=.*[a-z0-9])/g, "strasse")));
    if (!formen[0]) return [];
    return alle.map((s) => ({ s, r: Math.min(...schluesselVon(s).map((anfaenge, i) => rang(formen[i], anfaenge))) }))
      .filter((x) => x.r < Infinity).sort((a, b) => a.r - b.r || a.s.name.localeCompare(b.s.name, "de")).map((x) => x.s);
  };
  const genau = (q, a) => (a[0] === q ? 0 : a[0].startsWith(q) ? 1 : a.some((w) => w.startsWith(q)) ? 2 : q.length > 2 && a[0].includes(q) ? 3 : Infinity);
  const ungefaehr = (q, a) => {
    if (q.length < 4) return Infinity;
    const f = Math.min(...a.map((w) => fehler(q, w)));
    return f <= (q.length < 8 ? 1 : 2) ? f : Infinity;
  };
  const ohneNummer = eingabe.replace(/[\s,]+\d+\s*[a-z]?\s*$/i, "");
  for (const [text, rang] of [[eingabe, genau], [ohneNummer, genau], [ohneNummer, ungefaehr]]) {
    const treffer = finde(text, rang);
    if (treffer.length) return treffer;
  }
  return [];
}
