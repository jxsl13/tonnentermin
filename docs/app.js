import { KALENDER, ORTE } from "./daten.js";
import { angaben, berechne, ende, feiertag, heute, plaeneAus, plus, schreibeICS, schreibeMail, werktage, wochentag } from "./logik.js";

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
const FORMEN = {
  tonne: "M9 6h14l1-2h4v3h1v4H5V7zM7 13h20l-2 15H9zM22 29a3 3 0 1 0 6 0 3 3 0 0 0-6 0z",
  sack: "M13 3h6l2 4-2 2c6 3 9 8 9 13 0 5-4 8-12 8S4 27 4 22c0-5 3-10 9-13l-2-2z",
  container: "M3 6h26l1 6H2zM4 14h24l-2 11H6zM6 28a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM22 28a2 2 0 1 0 4 0 2 2 0 0 0-4 0z",
};
const ERINNERUNGEN = [
  { vorher: 1, uhr: "18:00", text: "Am Abend vorher", klein: "um 18 Uhr" },
  { vorher: 1, uhr: "12:00", text: "Am Mittag vorher", klein: "um 12 Uhr" },
  { vorher: 1, uhr: "08:00", text: "Am Morgen vorher", klein: "um 8 Uhr" },
  { vorher: 0, uhr: "", text: "Keine Erinnerung", klein: "nur der Termin" },
];

const HEUTE = heute();
let ort = null;
let tonnen = [];              // fertig beantwortete Tonnen
let neu = {};                 // die Tonne, nach der gerade gefragt wird
let erinnerung = ERINNERUNGEN[0];
let geladen = false;

function el(tag, eigenschaften = {}, ...kinder) {
  const e = Object.assign(document.createElement(tag), eigenschaften);
  e.append(...kinder.filter((k) => k !== null && k !== undefined));
  return e;
}
const farbvar = (f) => `var(--${f})`;
const art = (name) => ARTEN.find((a) => a.name === name);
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
  if (feld === "ort") { ort = null; tonnen = []; neu = {}; }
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
  $("schritt").replaceChildren(...naechsterSchritt());
  zeigeAntworten();
  zeichne();
  if (!fokus) return;
  const h = $("schritt").querySelector("h2");
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
  const oben = $("antworten").childElementCount ? $("antworten") : $("schritt");
  if (oben.getBoundingClientRect().top < 0 || h.getBoundingClientRect().bottom > innerHeight) oben.scrollIntoView({ block: "start" });
}

function naechsterSchritt() {
  if (!ort) return frageOrt();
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
    if (w.length > 1) return frage("Wie oft kommt die Müllabfuhr?", "", w.map((n) => knopf(RHYTHMEN[n], "", () => antworte({ wochen: n }))), true);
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

const dein = () => /sack/i.test(neu.art) ? "dein Gelber Sack oder deine Gelbe Tonne" : /container/.test(neu.art) ? `dein ${neu.art}` : /Restmüll/.test(neu.art) ? "deine Restmülltonne" : `deine ${neu.art}`;

function frage(titel, text, knoepfe, mitHilfe, zwei) {
  return [el("h2", {}, titel), text ? el("p", {}, text) : null, el("div", { className: "knoepfe" + (zwei ? " zwei" : "") }, ...knoepfe), mitHilfe ? hilfe() : null].filter(Boolean);
}
/* Wege zur Antwort: Kalender, Telefon und eine E-Mail, in der nur noch die Adresse fehlt */
const mailadresse = () => ort.mail.join("@");
function hilfe(fertig) {
  const plaene = fertig ? tonnen.filter((t) => t.plan).map((t) => t.plan) : neu.art ? stadtplaene() : PLAENE.filter((p) => p.ort === ort.name);
  let kalender = plaene.map((p) => (!fertig && neu.art && p.bezirke) || p.quelle);
  if (!kalender.length && !fertig && !/container/i.test(neu.art ?? "")) kalender = [ort.seite ?? { titel: "Abfuhrkalender bei der EGST", url: "https://www.egst.de/de/abfallabholung/" }];
  if (!neu.art && !fertig) kalender = kalender.slice(0, 1);
  const mail = schreibeMail({
    ort: ort.name, adresse: mailadresse(), jahr: ende(HEUTE).slice(0, 4), fertig,
    tonnen: fertig ? tonnen.map((t) => ({ ...t, plaene: t.plan ? [t.plan] : [], offen: t.ergebnis.konflikte.filter((k) => k.wahl === "unklar" && k.tag >= HEUTE).map((k) => k.tag) }))
      : neu.art ? [{ ...neu, plaene, offen: (neu.ergebnis?.konflikte ?? []).filter((k) => !k.wahl).map((k) => k.tag) }] : [],
  });
  const zeile = (was, wert, klein, eigenschaften) => el("li", {}, el("a", eigenschaften, el("span", {}, was), el("strong", {}, wert), klein ? el("small", {}, klein) : null));
  return el("section", { className: "hilfe" },
    el("h3", {}, fertig ? "Stimmt etwas nicht?" : "Du weißt es nicht?"),
    el("ul", {},
      ...[...new Map(kalender.map((l) => [l.url, l])).values()].map((l) => zeile("Nachschauen", l.titel, "", { href: l.url, target: "_blank", rel: "noopener" })),
      zeile(`Abfallberatung ${ort.name} anrufen`, ort.telefon, "", { href: "tel:" + ort.telefon.replace(/\D/g, "") }),
      zeile("E-Mail schreiben", mailadresse(), "Der Text ist fertig, du ergänzt nur deine Straße.", { href: mail.url })));
}

const frageOrt = () => frage("Wo wohnst du?", "", ORTE.map((o) => knopf(o.name, "", () => { ort = o; weiter(true); })), false, true);

function frageArt() {
  const uebrig = ARTEN.filter((a) => !tonnen.some((t) => t.art === a.name));
  const schritt = frage(tonnen.length ? "Welche Tonne kommt dazu?" : "Was soll geleert werden?", tonnen.length ? "" : "Fang mit einer an. Weitere fügst du danach hinzu.",
    uebrig.map((a) => knopf(a.name, a.hinweis, () => antworte({ art: a.name }), { icon: bild(a) })));
  if (tonnen.length) schritt.push(el("div", { className: "knoepfe" }, knopf("Zurück, keine weitere Tonne", "", () => { neu = { fertig: true }; weiter(true); }, { still: true })));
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
    const li = el("li", {}, el("span", {}, t.art, el("small", {}, angaben(t) + (t.tag || t.text ? "" : ", wechselnde Wochentage")),
      ...Object.entries(t.plan?.hinweise ?? {}).filter(([d]) => d >= HEUTE).map(([d, h]) => el("small", {}, `Am ${lang(d)}: ${h}`))),
      el("button", { type: "button", onclick: () => { tonnen = tonnen.filter((x) => x !== t); weiter(true); }, ariaLabel: `${t.art} entfernen` }, "Entfernen"));
    li.style.setProperty("--farbe", farbvar(art(t.art).farbe));
    return li;
  }));
  const offen = tonnen.flatMap((t) => (t.ergebnis.pruefen ?? []).filter((d) => d >= HEUTE)).length;
  const teile = [el("h2", {}, geladen ? "Heruntergeladen" : "Fertig, das sind deine Tonnen"),
    geladen ? el("p", {}, "Öffne die Datei und bestätige, dass die Termine in deinen Kalender sollen.") : null, liste];
  if (tonnen.length < ARTEN.length) teile.push(el("div", { className: "knoepfe" }, knopf("Noch eine Tonne hinzufügen", "", () => { neu = {}; weiter(true); }, { still: true })));
  teile.push(el("h3", {}, "Wann sollen wir dich erinnern?"),
    el("div", { className: "knoepfe zwei" }, ...ERINNERUNGEN.map((e) => knopf(e.text, e.klein, () => { erinnerung = e; weiter(); }, { gewaehlt: e === erinnerung }))));
  if (offen) teile.push(el("p", { className: "hinweis" }, `${offen === 1 ? "Bei einer Abfuhr" : `Bei ${offen} Abfuhren`} in Feiertagswochen steht der Tag noch nicht fest. ${offen === 1 ? "Sie ist" : "Sie sind"} im Jahresplan gestrichelt umrandet, und du bekommst rechtzeitig einen Hinweis.`));
  const laden = knopf(geladen ? "Noch einmal herunterladen" : "In meinen Kalender übernehmen", "", herunterladen);
  laden.classList.add("haupt");
  teile.push(laden, hilfe(true));
  return teile.filter(Boolean);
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

function herunterladen() {
  const text = schreibeICS({ ort: ort.name, eintraege: eintraege(), erinnerung, ab: HEUTE });
  const adresse = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const a = el("a", { href: adresse, download: "muellabfuhr.ics" });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(adresse), 60000);
  geladen = true;
  $("schritt").replaceChildren(...ergebnis());
  $("schritt").scrollIntoView({ block: "start" });
}

function zeigeAntworten() {
  const zeilen = [];
  $("einleitung").hidden = Boolean(ort);
  if (ort) zeilen.push(["ort", "Ort", ort.name]);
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
  const jahr = +(folge.at(-1) ?? plus(HEUTE, 31)).slice(0, 4);
  $("kalender").classList.toggle("leer", !folge.length);
  $("kaltitel").textContent = jahr;
  $("naechster").textContent = folge.length ? `Nächste Abfuhr: ${lang(folge[0])}, ${tage.get(folge[0]).map((t) => t.art).join(" und ")}` : "Hier erscheinen gleich deine Abfuhrtage.";

  $("monate").replaceChildren(...MONATE.map((name, m) => {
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

weiter();
