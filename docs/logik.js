// Reine Rechenlogik ohne Zugriff auf die Seite, damit sie sich in Node testen lässt.
// Tage sind Texte wie "2027-01-05": So spielt die Zeitzone des Geräts keine Rolle.

const TAG_MS = 864e5;
const ms = (iso) => Date.parse(iso + "T00:00:00Z");
const iso = (zeit) => new Date(zeit).toISOString().slice(0, 10);
export const plus = (tag, n) => iso(ms(tag) + n * TAG_MS);
export const abstand = (a, b) => Math.round((ms(a) - ms(b)) / TAG_MS);
/** 1 = Montag bis 7 = Sonntag */
export const wochentag = (tag) => new Date(ms(tag)).getUTCDay() || 7;

/** Heutiges Datum in Deutschland, auch wenn das Gerät anders eingestellt ist. */
export function heute(jetzt = new Date()) {
  const t = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(jetzt).map((p) => [p.type, p.value]));
  return `${t.year}-${t.month}-${t.day}`;
}

/* ---------- Feiertage in Nordrhein-Westfalen ---------- */

const FESTE = {
  "01-01": "Neujahr", "05-01": "Tag der Arbeit", "10-03": "Tag der Deutschen Einheit",
  "11-01": "Allerheiligen", "12-25": "1. Weihnachtstag", "12-26": "2. Weihnachtstag",
};
const BEWEGLICHE = { "-2": "Karfreitag", 1: "Ostermontag", 39: "Christi Himmelfahrt", 50: "Pfingstmontag", 60: "Fronleichnam" };

// Gregorianische Osterformel (Meeus/Jones/Butcher)
function ostersonntag(j) {
  const q = Math.floor;
  const a = j % 19, b = q(j / 100), c = j % 100;
  const h = (19 * a + b - q(b / 4) - q((8 * b + 13) / 25) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * q(c / 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * q((a + 11 * h + 22 * l) / 451) + 114;
  return iso(Date.UTC(j, q(n / 31) - 1, (n % 31) + 1));
}

export const feiertag = (tag) =>
  FESTE[tag.slice(5)] ?? BEWEGLICHE[abstand(tag, ostersonntag(+tag.slice(0, 4)))] ?? "";

// Kein Feiertag, aber manche Kommunen verschieben trotzdem, zum Beispiel Emsdetten.
const anlass = (tag) => feiertag(tag) || (abstand(tag, ostersonntag(+tag.slice(0, 4))) === -48 ? "Rosenmontag" : "");

/** Abfuhr ist an jedem Tag denkbar, der weder Sonntag noch Feiertag ist. */
export const werktage = (von, bis) => Array.from({ length: abstand(bis, von) + 1 }, (_, i) => plus(von, i)).filter((t) => wochentag(t) < 7 && !feiertag(t));

function naechsterWerktag(tag, schritt) {
  do tag = plus(tag, schritt); while (wochentag(tag) === 7 || feiertag(tag));
  return tag;
}

// Geprüft werden der Tag selbst und die Woche von Montag bis Freitag.
function konfliktAm(tag) {
  const montag = plus(tag, 1 - wochentag(tag));
  const am = [tag, 0, 1, 2, 3, 4].map((x) => (typeof x === "string" ? x : plus(montag, x))).find(anlass);
  return am && { tag, feiertag: anlass(am), feiertagAm: am, frueher: naechsterWerktag(tag, -1), spaeter: naechsterWerktag(tag, 1) };
}

/* ---------- Abfuhrtage ---------- */

/** Kommunen planen jedes Jahr neu. Wer im Dezember beginnt, bekommt das Folgejahr dazu. */
export const ende = (start) => `${+start.slice(0, 4) + (start.slice(5, 7) === "12" ? 1 : 0)}-12-31`;

/**
 * Rechnet alle Abfuhrtage aus. wahl ordnet Tagen in Feiertagswochen eine Antwort zu:
 * bleibt, frueher, spaeter, entfaellt, unklar oder ein Datum. Fehlt sie, bleibt wahl leer und die
 * Seite muss fragen: Kommunen verschieben auch Tage, die vor dem Feiertag liegen.
 */
export function berechne({ start, wochen, wahl = {} }) {
  const termine = new Set(), verschoben = {}, pruefen = [], konflikte = [];
  for (let tag = start; tag <= ende(start); tag = plus(tag, 7 * wochen)) {
    let ziel = tag;
    const k = konfliktAm(tag);
    if (k) {
      k.wahl = wahl[tag] ?? "";
      konflikte.push(k);
      if (k.wahl === "entfaellt") continue;
      if (k.wahl === "frueher") ziel = k.frueher;
      if (k.wahl === "spaeter") ziel = k.spaeter;
      if (/^\d/.test(k.wahl)) ziel = k.wahl;
      if (k.wahl === "unklar") {
        if (!termine.has(k.frueher)) pruefen.push(k.frueher);
        termine.add(k.frueher);
        continue;
      }
    }
    if (termine.has(ziel)) continue;
    if (ziel !== tag) verschoben[ziel] = tag;
    termine.add(ziel);
  }
  return { termine: [...termine].sort(), verschoben, pruefen, konflikte };
}

/**
 * Wie weit die Termine reichen und wann neue nötig sind: am Tag nach dem letzten.
 * Endet eine regelmäßige Tonne deutlich früher als die übrigen, weil für sie noch Daten fehlen,
 * zählt ihr letzter Tag. Gibt es ab dem Tag ab noch gar nichts, lohnt sich ein neuer Versuch in einer Woche.
 * tonnen: [{ termine, wochen, extra }], extra sind Angebote ohne festen Rhythmus wie das Schadstoffmobil.
 */
export function naechsterBesuch(tonnen, tag, ab = tag) {
  const enden = tonnen.filter((t) => t.termine.length).map((t) => ({ ...t, letzter: t.termine.at(-1) }));
  const letzter = enden.map((t) => t.letzter).sort().at(-1);
  if (!letzter || letzter < ab) return { tag: plus(tag, 7) };
  const zuFrueh = enden.filter((t) => !t.extra && t.letzter >= tag && plus(t.letzter, 14 * (t.wochen ?? 5)) < letzter).map((t) => t.letzter).sort();
  const bis = zuFrueh.at(-1) ?? letzter;
  return { bis, tag: plus(bis, 1) };
}

/** "4 18 | 1 15 | ..." sind die Tage von Januar bis Dezember. */
export const ausListe = (jahr, text) => text.split("|").flatMap((tage, m) =>
  (tage.match(/\d+/g) ?? []).map((t) => `${jahr}-${String(m + 1).padStart(2, "0")}-${t.padStart(2, "0")}`));

/**
 * Macht aus dem Kalender einer Kommune je Tour und Wochentag einen fertigen Plan.
 * Bei Touren mit einzelnen Terminen fehlen wochentag und wochen meistens.
 */
export function plaeneAus(kalender) {
  return kalender.flatMap((k) => k.touren.flatMap((t) => (t.tage ?? [undefined]).map((tag) => {
    const verschoben = {};
    const termine = t.termine ? ausListe(k.jahr, t.termine) : [];
    if (!t.termine) for (let d = plus(t.woche, tag - 1); d <= `${k.jahr}-12-31`; d = plus(d, 7 * t.wochen)) {
      if (d < `${k.jahr}-01-01`) continue;
      const ziel = t.verschoben?.[d] ?? k.verschoben[d] ?? d;
      if (ziel !== d) verschoben[ziel] = d;
      termine.push(ziel);
    }
    // Gibt es zum selben Tag und Rhythmus mehrere Startwochen, gehört der erste Tag zur Kennung.
    const mehrfach = k.touren.some((u) => u !== t && u.art === t.art && u.bezirk === t.bezirk && u.wochen === t.wochen && (t.termine ? u.termine : u.tage?.includes(tag)));
    return {
      id: [k.jahr, t.art, t.bezirk, tag, t.wochen, mehrfach && `ab ${termine[0]}`].filter(Boolean).join(" "), text: t.text, ort: k.ort, art: t.art, bezirk: t.bezirk,
      wochentag: tag, wochen: t.wochen, termine, verschoben, quelle: k.quelle, bezirke: k.bezirke,
      hinweise: Object.fromEntries(Object.entries(k.hinweise ?? {}).filter(([d]) => termine.includes(d))),
    };
  })));
}

/**
 * Legt die Termine auf möglichst wenige Serien. Jede Serie hat für jede Abfuhr genau einen Platz im Takt,
 * tage[i] ist der wirkliche Tag zum Platz start + i * takt. Kein Tag erreicht den Platz davor oder
 * danach, sonst lehnt Outlook die Verschiebung ab. Nach einer Lücke im Takt beginnt eine neue Serie.
 */
export function serienAus(termine) {
  const serien = [];
  for (let rest = termine; rest.length;) {
    let n = rest.length, serie;
    while (n > 1 && !(serie = passeEin(rest.slice(0, n)))) n--;
    serien.push(serie ?? { start: rest[0], tage: [rest[0]] });
    rest = rest.slice(n);
  }
  return serien;
}

/** Der Takt mit den wenigsten verlegten Tagen, bei Gleichstand am liebsten mit dem ersten Tag im Takt. */
function passeEin(tage) {
  const zahlen = tage.map((t) => ms(t) / TAG_MS);
  let beste = Infinity, serie = null;
  for (let takt = 7; takt <= 56; takt += 7) for (const [j, anker] of zahlen.entries()) {
    const versatz = zahlen.map((z, i) => z - (anker + (i - j) * takt));
    if (versatz.some((v) => Math.abs(v) >= takt)) continue;
    const verlegt = versatz.filter(Boolean).length + (versatz[0] ? 0.5 : 0);
    if (verlegt < beste) { beste = verlegt; serie = { start: plus(tage[j], -j * takt), takt, tage }; }
  }
  return serie;
}

/* ---------- E-Mail an die Abfallberatung ---------- */

const WOCHENTAGE = ["", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const RHYTHMEN = { 1: "jede Woche", 2: "alle 2 Wochen", 3: "alle 3 Wochen", 4: "alle 4 Wochen", 8: "alle 8 Wochen" };
/** "Bezirk 1, Montag, alle 2 Wochen", soweit schon bekannt */
export const angaben = ({ bezirk, tag, wochen, text }) => [bezirk, WOCHENTAGE[tag], RHYTHMEN[wochen], text].filter(Boolean).join(", ");
const kurzdatum = (tag) => `${WOCHENTAGE[wochentag(tag)].slice(0, 2)} ${tag.split("-").reverse().join(".")}`;

/**
 * Bereitet die E-Mail vor. Sie nennt, was schon bekannt ist, und stellt nur die offenen Fragen.
 * tonnen: [{ art, bezirk, tag, wochen, start, plaene, offen }], plaene sind die noch möglichen
 * Pläne der Kommune, offen die Tage in Feiertagswochen ohne Antwort.
 */
export function schreibeMail({ ort, strasse = "", adresse, jahr, tonnen, fertig }) {
  const bekannt = tonnen.map((t) => ["Abfuhr: " + t.art, angaben(t)].filter(Boolean).join(", "));
  const fragen = [];
  if (fertig) fragen.push("Stimmen diese Angaben für meine Adresse?");
  if (!tonnen.length) fragen.push("Wann werden bei mir Restmüll, Biotonne, Papier und Gelber Sack oder Gelbe Tonne abgeholt?", `Welche Termine verschieben sich ${jahr} wegen Feiertagen?`);
  for (const t of tonnen) {
    const bezirke = new Set(t.plaene.map((p) => p.bezirk)).size > 1;
    const einzeltage = t.plaene.some((p) => !p.wochentag);
    if (!fertig) {
      if (bezirke) fragen.push("In welchem Bezirk oder Ortsteil liegt meine Adresse?");
      if (!t.tag && !einzeltage) fragen.push("An welchem Wochentag ist die Abfuhr?");
      if (!t.wochen && !einzeltage) fragen.push("Wie oft ist die Abfuhr?");
      if (!t.start && (!t.plaene.length || (t.plaene.length > 1 && !bezirke && (t.tag || einzeltage)))) fragen.push("Wann ist die nächste Abfuhr?");
    }
    if (t.offen.length) fragen.push(`${fertig ? `${t.art}: ` : ""}Auf welchen Tag fällt die Abfuhr in diesen Feiertagswochen: ${t.offen.map(kurzdatum).join(", ")}?`);
    else if (!fertig && !t.plaene.length) fragen.push(`Welche Termine verschieben sich ${jahr} wegen Feiertagen?`);
  }
  const betreff = `Abfuhrtermine ${jahr} in ${ort}${tonnen.length === 1 ? `: ${tonnen[0].art}` : ""}`;
  // Im Postfach des Rathauses soll sofort klar sein, wohin die E-Mail gehört.
  const weiter = adresse.startsWith("abfall") ? [] : ["bitte leiten Sie diese E-Mail an die Abfallberatung weiter.", ""];
  const text = ["Guten Tag,", "", ...weiter, `${weiter.length ? "Ich" : "ich"} möchte mir die Abfuhrtermine ${jahr} in meinen Kalender eintragen und brauche dafür Ihre Hilfe.`, "",
    `Straße und Hausnummer: ${strasse && strasse + " "}`, `Ort: ${ort}`, ...bekannt, "", ...fragen.map((f) => `- ${f}`), "", "Vielen Dank und freundliche Grüße", ""].join("\r\n");
  return { betreff, text, url: `mailto:${adresse}?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(text)}` };
}

/* ---------- Kalenderdatei nach RFC 5545 ---------- */

// Ganztägige Termine beginnen um 0 Uhr: "am Vortag um 12 Uhr" sind 12 Stunden vorher.
export function trigger({ vorher, uhr }) {
  const [h, m] = uhr.split(":").map(Number);
  const minuten = vorher * 1440 - h * 60 - m;
  const tage = Math.floor(minuten / 1440), rest = minuten % 1440;
  const std = Math.floor(rest / 60), min = rest % 60;
  return "-P" + (tage ? tage + "D" : "") + (rest ? "T" + (std ? std + "H" : "") + (min ? min + "M" : "") : "");
}

const maskiere = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const schluessel = (s) => s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-");

// Höchstens 75 Bytes je Zeile, ohne ein Zeichen zu zerteilen.
function falte(zeile) {
  const zeilen = [];
  let teil = "", bytes = 0;
  for (const z of zeile) {
    const n = new TextEncoder().encode(z).length;
    if (bytes + n > 75) { zeilen.push(teil); teil = " "; bytes = 1; }
    teil += z;
    bytes += n;
  }
  return [...zeilen, teil].join("\r\n");
}

/**
 * eintraege: [{ id, titel, notiz, termine, verschoben, hinweise, abweichend, url, erinnerung }]
 * abweichend: { Tag: { titel, notiz } } für einzelne Tage. erinnerung am Eintrag geht der allgemeinen vor.
 * Je Eintrag und Jahr entsteht eine Serie, damit man eine Tonne im Ganzen löschen kann. Verlegte Tage und Tage
 * mit eigenem Text sind Ausnahmen darin (RECURRENCE-ID). Mit EXDATE und RDATE klappte der Import im Test nicht.
 * Tage vor ab entfallen, sonst melden Kalender überfällige Erinnerungen. fortsetzung gibt den Serien
 * eine eigene Kennung, damit sie die schon importierten desselben Jahres nicht ersetzen.
 */
export function schreibeICS({ ort, eintraege, erinnerung, ab, fortsetzung, jetzt = new Date() }) {
  const z = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tonnentermin//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + maskiere(`Abfuhr ${ort}`)];
  const stempel = jetzt.toISOString().replace(/[-:]|\.\d+/g, "");
  const kurz = (tag) => tag.replaceAll("-", "");
  const termin = (e, teil, tag, regel) => {
    const serie = regel?.startsWith("RRULE");
    const alt = !serie && e.verschoben?.[tag];
    const { titel = e.titel, notiz: text = e.notiz } = (!serie && e.abweichend?.[tag]) || {};
    const notiz = (alt ? `Verschoben, regulär wäre ${alt.split("-").reverse().join(".")}.\n` : "") + (!serie && e.hinweise?.[tag] ? e.hinweise[tag] + "\n" : "") + text;
    z.push("BEGIN:VEVENT", `UID:${schluessel(`${ort} ${e.id} ${teil}`)}@tonnentermin`, "DTSTAMP:" + stempel,
      "DTSTART;VALUE=DATE:" + kurz(tag), "DTEND;VALUE=DATE:" + kurz(plus(tag, 1)), ...(regel ? [regel] : []),
      "SUMMARY:" + maskiere(titel), "LOCATION:" + maskiere(ort), "DESCRIPTION:" + maskiere(notiz), ...(e.url ? ["URL:" + e.url] : []),
      "TRANSP:TRANSPARENT", "X-MICROSOFT-CDO-ALLDAYEVENT:TRUE", "X-MICROSOFT-CDO-BUSYSTATUS:FREE");
    const wann = e.erinnerung ?? erinnerung;
    if (wann.vorher) z.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + maskiere(titel), "TRIGGER:" + trigger(wann), "END:VALARM");
    z.push("END:VEVENT");
  };
  for (const e of eintraege) {
    const kommende = e.termine.filter((t) => t >= ab);
    for (const jahr of new Set(kommende.map((t) => t.slice(0, 4)))) {
      for (const [nr, { start, takt, tage }] of serienAus(kommende.filter((t) => t.startsWith(jahr))).entries()) {
        if (!takt) { termin(e, start, start); continue; }
        const teil = `serie ${jahr}${nr ? ` teil ${nr + 1}` : ""}${fortsetzung ? ` ab ${ab}` : ""}`;
        termin(e, teil, start, `RRULE:FREQ=WEEKLY;INTERVAL=${takt / 7};COUNT=${tage.length}`);
        for (const [i, t] of tage.entries()) {
          const platz = plus(start, i * takt);
          if (t !== platz || e.hinweise?.[t] || e.abweichend?.[t]) termin(e, teil, t, "RECURRENCE-ID;VALUE=DATE:" + kurz(platz));
        }
      }
    }
  }
  z.push("END:VCALENDAR");
  return z.map(falte).join("\r\n") + "\r\n";
}
