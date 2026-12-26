import { afterEach, describe, expect, it, vi } from "vitest";
import type { PeopleDictionary } from "./ai-people-dictionary";
import {
  countUnrestoredPlaceholders, createRedactionSession, mergeBatch, redactionCacheUse, redactionSessionFor, redactJsonBody, restoreJsonText,
} from "./ai-people-redact";

const dict = (names: string[], emails: string[] = [], phones: string[] = []): PeopleDictionary => ({ names, emails, phones });

let keySeq = 0;
/** Sessions are memoised per key list for the whole module, so each test takes fresh keys. */
const fresh = (d: PeopleDictionary) => redactionSessionFor([`test-${++keySeq}`], [d]);

describe("name matching", () => {
  // ★ Rule: a FULL known name is always redacted. A single
  // name token (first OR last) is redacted only when it is at least 3 characters,
  // belongs to exactly ONE known person, and is not in the small stop list of
  // common words (Mark, May, Will, Ann, …). So "Mark" alone is left alone even
  // though Mark Quillfeld is known; "Quillfeld" alone is not a stop word and is redacted.
  it("full name always, unambiguous surname alone, stop-listed first name never alone", () => {
    const s = fresh(dict(["Mark Quillfeld"]));
    expect(s.redact("Mark the task done, Mark")).toBe("Mark the task done, Mark");
    expect(s.redact("Mark Quillfeld said")).toBe("[Person 1] said");
    expect(s.redact("ask Quillfeld")).toBe("ask [Person 2]");
    expect(s.redact("Annual review with QUILLFELD.")).toBe("Annual review with [Person 2].");
    // F2a: a LONE token must look like a name — capitalised or all caps.
    expect(s.redact("ask quillfeld")).toBe("ask quillfeld");
    expect(s.redact("mark quillfeld said")).toBe("[Person 1] said");
  });

  // F1: a one-word dictionary entry IS the full known name — no stop list, no
  // length floor — but it is still case-gated (F2a).
  it("a one-word known name is redacted even when short or stop-listed", () => {
    const s = fresh(dict(["Max", "Al", "Mark Quillfeld"]));
    expect(s.redact("Max owns it; Al too")).toBe("[Person 1] owns it; [Person 2] too");
    expect(s.redact("max speed, al dente")).toBe("max speed, al dente");
    expect(s.restore("[Person 2]")).toBe("Al");
  });

  // Review 3, R1: the case gate exists so a capitalised name ("Max") does not take the common word with it
  // ("max speed"). A one-word entry the dictionary itself stores in lower case ("anna", a user id like "jdoe")
  // has no capitalised form to tell apart, so it is matched in ANY case; a spelling exactly as stored is
  // therefore always redacted. A capitalised entry ("Bob") stays case-gated: "bob" is left, like "max speed".
  it("a one-word entry stored in lower case is redacted in any case; a capitalised one stays case-gated", () => {
    const s = fresh(dict(["anna", "jdoe", "Bob"]));
    expect(s.redact('{"assignee":"anna"}')).toBe('{"assignee":"[Person 1]"}');
    expect(s.redact("assignee: jdoe")).toBe("assignee: [Person 2]");
    expect(s.redact("Anna, JDOE and Jdoe")).toBe("[Person 1], [Person 2] and [Person 2]");
    expect(s.redact("Bob, BOB")).toBe("[Person 3], [Person 3]");
    expect(s.redact("bob said")).toBe("bob said");
    expect(s.restore("[Person 1] and [Person 2]")).toBe("anna and jdoe");
  });

  it("the case gate still holds for lone tokens of a multi-word name", () => {
    const s = fresh(dict(["Mark Quillfeld", "anna brandvik"]));
    expect(s.redact("Mark the task done")).toBe("Mark the task done");
    expect(s.redact("ask quillfeld, ask brandvik")).toBe("ask quillfeld, ask brandvik");
    expect(s.redact("anna brandvik said")).toBe("[Person 1] said");
  });

  // Review 3, R2: an alias entry is a lone token of that person, so it restores as itself, not as the full name.
  it("a one-word entry that is a token of exactly one full name is that person's token", () => {
    const s = fresh(dict(["Mark", "Mark Quillfeld"]));
    expect(s.redact("Mark said")).toBe("[Person 1] said");
    expect(s.redact("Mark Quillfeld said")).toBe("[Person 2] said");
    expect(s.restore("[Person 1] and [Person 2]")).toBe("Mark and Mark Quillfeld");
  });

  // Review 3, R2: a lone token used to share the full name's placeholder, so restore turned "Brandvik GmbH" into
  // "Anna Brandvik GmbH" — and a restored tool input is what gets saved. A lone token now has its OWN placeholder
  // per (person, token), restoring that token's dictionary spelling; full-name variants still share one.
  it("a lone token gets its own placeholder and restores as itself; the full name and its variants share one", () => {
    const s = fresh(dict(["Anna Brandvik", "Mark Quillfeld"]));
    expect(s.redact("Brandvik GmbH contract")).toBe("[Person 1] GmbH contract");
    expect(s.redact("Anna Brandvik said")).toBe("[Person 2] said");
    expect(s.redact("ask Quillfeld")).toBe("ask [Person 3]");
    expect(s.redact("BRANDVIK, Anna Brandvik's, anna  brandvik")).toBe("[Person 1], [Person 2]'s, [Person 2]");
    // The model echoes the placeholders; restore gives back the original text.
    expect(s.restore("[Person 1] GmbH contract")).toBe("Brandvik GmbH contract");
    expect(s.restore("[Person 2] said")).toBe("Anna Brandvik said");
    expect(s.restore("ask [Person 3]")).toBe("ask Quillfeld");
    for (const t of ["Brandvik GmbH contract", "Anna Brandvik said", "ask Quillfeld", "Quillfeld and Mark Quillfeld"]) {
      expect(s.restore(s.redact(t)), t).toBe(t);
    }
    expect(restoreJsonText(redactJsonBody(JSON.stringify({ vendor: "Brandvik GmbH" }), s), s)).toBe('{"vendor":"Brandvik GmbH"}');
  });

  // F2: common words that happen to be names, team labels and role suffixes.
  it("does not redact common words, placeholder values or role suffixes", () => {
    const s = fresh(dict(["Team Alpha", "TBD", "Anna Brandvik (CFO)", "Liam Price", "Eva Lang"]));
    expect(s.redact("The team is TBD; price list; lang dauert; (CFO) said")).toBe(
      "The team is TBD; price list; lang dauert; (CFO) said",
    );
    expect(s.redact("Anna Brandvik (CFO) and Price, with Team Alpha")).toBe("[Person 1] (CFO) and [Person 2], with [Person 3]");
    expect(s.restore("[Person 1]")).toBe("Anna Brandvik");
  });

  it("each non-person placeholder value in the dictionary is ignored", () => {
    for (const v of ["TBD", "TBC", "N/A", "NA", "None", "Unassigned", "Unknown", "N.N.", "TBA", "-", "?", "Offen", "Keine", "Niemand"]) {
      const s = fresh(dict([v, "Real Person"]));
      expect(s.redact(`owner: ${v}`), v).toBe(`owner: ${v}`);
    }
  });

  it("never touches a word that merely contains a name", () => {
    const s = fresh(dict(["Ann Webster", "Sofia Ramirez"]));
    expect(s.redact("Annual planning, Websterian prose, Sofiaville")).toBe("Annual planning, Websterian prose, Sofiaville");
    expect(s.redact("Ann said hi")).toBe("Ann said hi");
    expect(s.redact("Webster said hi")).toBe("[Person 1] said hi");
  });

  // Review 5, S1: a first name shared by two known people is redacted alone too, under ONE placeholder of its own.
  it("a first name shared by two known people is redacted alone under a shared placeholder; surnames are their own", () => {
    const s = fresh(dict(["Anna Brandvik", "Anna Keller"]));
    expect(s.redact("Anna asked Brandvik and Keller")).toBe("[Person 1] asked [Person 2] and [Person 3]");
    expect(s.redact("Anna Keller and Anna Brandvik")).toBe("[Person 4] and [Person 5]");
    expect(s.restore("[Person 1], [Person 2], [Person 3], [Person 4], [Person 5]")).toBe("Anna, Brandvik, Keller, Anna Keller, Anna Brandvik");
  });

  it("diacritics, case, ue-transliteration and possessive all map to one placeholder", () => {
    const s = fresh(dict(["Hans Müller"]));
    expect(s.redact("hans mueller, Hans Müller's, HANS MÜLLER")).toBe("[Person 1], [Person 1]'s, [Person 1]");
    expect(s.redact("Müller, MÜLLER, Mueller, Müller's")).toBe("[Person 2], [Person 2], [Person 2], [Person 2]'s");
    expect(s.restore("[Person 1] agreed with [Person 2]")).toBe("Hans Müller agreed with Müller");
  });

  it("longest match first: a full name beats its own tokens, across line breaks too", () => {
    const s = fresh(dict(["Sofia Ramirez", "Sofia Ramirez Lopez"]));
    expect(s.redact("Sofia Ramirez Lopez and Sofia\nRamirez")).toBe("[Person 1] and [Person 2]");
  });

  it("restore(redact(t)) === t when every match is a full known spelling", () => {
    const s = fresh(dict(
      ["Sofia Ramirez", "Noah Bennett", "Hans Müller", "Elena Fischer"],
      ["sofia.ramirez@example.com", "noah.bennett@example.com"],
      ["+49 30 5550101"],
    ));
    const texts = [
      "Sofia Ramirez owns the cutover.",
      "Ask Noah Bennett and Elena Fischer.",
      "Hans Müller signed on 2026-10-30.",
      "Mail sofia.ramirez@example.com today.",
      "Call +49 30 5550101 at 09:00.",
      "Budget 1.234,56 EUR approved by Elena Fischer.",
      "No people here at all.",
      "Sofia Ramirez, Noah Bennett, Hans Müller, Elena Fischer.",
      "Version 2.10.3 shipped; ticket LOP-42.",
      "noah.bennett@example.com cc sofia.ramirez@example.com",
      "Elena Fischer: approved.",
      "(Hans Müller)",
      "\"Noah Bennett\" wrote",
      "Sofia Ramirez's plan",
      "IBAN DE89 3704 0044 0532 0130 00 belongs to Hans Müller",
      "phone 030-1234567, ask Elena Fischer",
      "12 000 units, Q4",
      "Sofia Ramirez\nNoah Bennett",
      "A plain sentence with Annual and May.",
      "Elena Fischer and Elena Fischer again",
    ];
    for (const t of texts) expect(s.restore(s.redact(t)), t).toBe(t);
  });

  it("restore leaves unknown placeholders untouched", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    s.redact("Sofia Ramirez");
    expect(s.restore("[Person 99] said hi")).toBe("[Person 99] said hi");
    expect(s.restore("[email 3] and [Person 1]")).toBe("[email 3] and Sofia Ramirez");
  });

  // Review 5, S5: the caller logs the count of placeholder-shaped tokens restore could not map.
  it("counts the placeholders it cannot restore: never issued, and near-miss forms", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    s.redact("Sofia Ramirez");
    expect(countUnrestoredPlaceholders("[Person 1] and [PERSON 1]", s)).toBe(0);
    expect(countUnrestoredPlaceholders("[Person 12], [Person1], [person 12], [ phone 3 ], [IBAN 1]", s)).toBe(5);
    expect(countUnrestoredPlaceholders("[Persona 1], [Person], [Person x], plain text", s)).toBe(0);
  });

  // F2d: the model may change the placeholder's case.
  it("restore matches placeholders case-insensitively", () => {
    const s = fresh(dict(["Sofia Ramirez"], ["s@example.com"]));
    s.redact("Sofia Ramirez s@example.com");
    expect(s.restore("[person 1], [PERSON 1], [Email 1]")).toBe("Sofia Ramirez, Sofia Ramirez, s@example.com");
  });
});

// Review 5, S1: a name part several known people share used to be sent in clear, though the consent text promises the
// AI sees no known person's name. It now gets ONE placeholder keyed by the token alone, restoring that token's spelling.
describe("a name part shared by several known people (review 5, S1)", () => {
  const people = ["Ilse Mürwald", "Tobin Mürwald", "Corvin Ashgrove", "Corvin Pellatt"];

  it("a shared surname and a shared first name are redacted alone and round-trip byte-exact", () => {
    const s = fresh(dict(people));
    const surname = "Ask Mürwald about the budget";
    expect(s.redact(surname)).toBe("Ask [Person 1] about the budget");
    expect(s.restore(s.redact(surname))).toBe(surname);
    const first = "Corvin will deliver the report";
    expect(s.redact(first)).toBe("[Person 2] will deliver the report");
    expect(s.restore(s.redact(first))).toBe(first);
  });

  it("the shared placeholder covers the token's variants and never stands for a full name", () => {
    const s = fresh(dict(people));
    expect(s.redact("Mürwald, MUERWALD, Mürwalds")).toBe("[Person 1], [Person 1], [Person 1]s");
    expect(s.redact("Ilse Mürwald and Tobin Mürwald")).toBe("[Person 2] and [Person 3]");
    expect(s.restore("[Person 1] / [Person 2] / [Person 3]")).toBe("Mürwald / Ilse Mürwald / Tobin Mürwald");
  });

  it("the case gate, the minimum length and the stop list still hold for a shared token", () => {
    const s = fresh(dict([...people, "Mark Quillfeld", "Mark Ostrander", "Al Brix", "Al Venn"]));
    expect(s.redact("ask mürwald; corvin too")).toBe("ask mürwald; corvin too");
    expect(s.redact("Mark the task done")).toBe("Mark the task done");
    expect(s.redact("Al said so")).toBe("Al said so");
  });
});

// Review 4, M1: RAG colours, month names and "Rich" are app vocabulary. As a lone token they stay; the full name goes.
describe("app vocabulary is never a lone token (review 4, M1)", () => {
  const vocab = () => fresh(dict(["Amber Lee", "Tom Green", "Jan Koch", "Rich Turner", "Ruth Rot", "Mai Gelb", "Okt Grün"]));

  it("RAG status words, EN and DE", () => {
    const s = vocab();
    expect(s.redact("RAG status: Amber (was Green), now Red")).toBe("RAG status: Amber (was Green), now Red");
    expect(s.redact("Ampel: Rot, Gelb, Grün")).toBe("Ampel: Rot, Gelb, Grün");
  });

  it("month names and abbreviations, EN and DE", () => {
    const s = fresh(dict(["Jan Koch", "Mär Okt", "Sept Dez", "March Smith", "Juli Quillfeld"]));
    expect(s.redact("Planned for Jan 2026, Sept and March; Juli, Mär, Okt, Dez")).toBe("Planned for Jan 2026, Sept and March; Juli, Mär, Okt, Dez");
  });

  it("'Rich' as in rich text", () => {
    const s = vocab();
    expect(s.redact("Rich text fields are HTML.")).toBe("Rich text fields are HTML.");
  });

  it("the full names are still redacted", () => {
    const s = vocab();
    expect(s.redact("Jan Koch, Amber Lee, Rich Turner and Tom Green")).toBe("[Person 1], [Person 2], [Person 3] and [Person 4]");
    expect(s.redact("ask Koch")).toBe("ask [Person 5]");
  });
});

// Review 4, I1: three spellings of a known name that the matcher missed.
describe("matching gaps (review 4, I1)", () => {
  const NFD_UE = "ü";
  const names = () => fresh(dict(["Anna Müller", "Sean O’Brien"]));

  it("a German genitive -s: the name is redacted, the s stays in the text", () => {
    const s = names();
    const t = "Anna Müllers Aufgabe; Müllers Team";
    expect(s.redact(t)).toBe("[Person 1]s Aufgabe; [Person 2]s Team");
    expect(s.restore(s.redact(t))).toBe(t);
  });

  it("the genitive look-ahead still refuses a longer word", () => {
    const s = names();
    expect(s.redact("Müllerstraße, Müllersen")).toBe("Müllerstraße, Müllersen");
  });

  it("NFD text (u + combining diaeresis) matches a name the dictionary stores in NFC", () => {
    const s = names();
    const t = `Anna M${NFD_UE}ller called, M${NFD_UE}ller too`;
    expect(s.redact(t)).toBe("[Person 1] called, [Person 2] too");
    // The placeholder restores the dictionary spelling (NFC), canonically equal to the input.
    expect(s.restore(s.redact(t)).normalize("NFC")).toBe(t.normalize("NFC"));
  });

  it("NFD round-trips byte-exact when the dictionary stores the NFD spelling; NFD text elsewhere is untouched", () => {
    const s = fresh(dict([`Anna M${NFD_UE}ller`]));
    const t = `Gr${NFD_UE}ße: Anna M${NFD_UE}ller and Anna Müller`;
    expect(s.redact(t)).toBe(`Gr${NFD_UE}ße: [Person 1] and [Person 1]`);
    const exact = `x Anna M${NFD_UE}ller y, Gr${NFD_UE}ße`;
    expect(s.restore(s.redact(exact))).toBe(exact);
  });

  it("a combining mark after a name's last letter is not a match boundary", () => {
    const s = fresh(dict(["Anna"]));
    // "Annä" in NFD is not "Anna": the match must not end before the mark and strand it.
    expect(s.redact("Annä said")).toBe("Annä said");
  });

  it("a straight apostrophe matches a name stored with a curly one, and vice versa", () => {
    const s = names();
    expect(s.redact("Sean O'Brien said")).toBe("[Person 1] said");
    expect(s.redact("Sean O‘Brien and Sean OʼBrien")).toBe("[Person 1] and [Person 1]");
    // The placeholder restores the dictionary spelling.
    expect(s.restore("[Person 1]")).toBe("Sean O’Brien");
    const straight = fresh(dict(["Sean O'Brien"]));
    expect(straight.redact("Sean O’Brien said")).toBe("[Person 1] said");
  });

  it("a curly-apostrophe name round-trips byte-exact", () => {
    const s = names();
    const t = "Sean O’Brien said, O’Brien agreed";
    expect(s.redact(t)).toBe("[Person 1] said, [Person 2] agreed");
    expect(s.restore(s.redact(t))).toBe(t);
  });

  it("a match never ends inside a folded expansion (ß -> ss)", () => {
    const s = fresh(dict(["Hans"]));
    // "Hanß" folds to "hanss"; the genitive look-ahead must not take "hans" + "s" out of one ß.
    expect(s.redact("Hanß kam")).toBe("Hanß kam");
  });
});

// A pasted Word, PDF or web text carries characters nobody sees (a soft hyphen, a zero-width space, a direction mark)
// and the typographic hyphens U+2010 / U+2011. Each one used to end a word, so the rest of a name left in clear.
describe("characters nobody sees do not hide a person", () => {
  const d = () => dict(["Anna Brandvik", "Eva-Lena Sorg"], ["anna@example.com"], ["+49 171 1234567"]);

  it.each([
    ["soft hyphen", "\u00ad"], ["zero-width space", "\u200b"], ["zero-width non-joiner", "\u200c"], ["word joiner", "\u2060"],
    ["byte order mark", "\ufeff"], ["direction mark", "\u200e"], ["direction override", "\u202e"], ["tag character", "\u{e0041}"],
  ])("a %s inside a name, an email, a phone number or an IBAN", (_label, c) => {
    const s = fresh(d());
    const text = `Ask Anna Brand${c}vik, bob@exam${c}ple.com, 0301${c}234567 or DE89 3704${c} 0044 0532 0130 00 today`;
    expect(s.redact(text)).toBe("Ask [Person 1], [email 1], [phone 1] or [IBAN 1] today");
    // The whole string comes back byte for byte.
    expect(s.restore("Ask [Person 1], [email 1], [phone 1] or [IBAN 1] today")).toBe(text);
  });

  it.each([["zero-width space", "\u200b"], ["byte order mark", "\ufeff"]])("a %s as the only separator", (_label, c) => {
    const s = fresh(d());
    expect(s.redact(`Ask Anna${c}Brandvik today`)).toBe("Ask [Person 1] today");
    expect(s.redact(`hello${c}Anna Brandvik`)).toBe(`hello${c}[Person 1]`);
    expect(s.redact(`call${c}+49 171 1234567`)).toBe(`call${c}[phone 1]`);
    expect(s.redact(`DE89 3704 0044 0532 0130 00${c}ABC`)).toBe(`[IBAN 1]${c}ABC`);
  });

  // A hidden character BETWEEN two items must not glue them, and nothing the plain reading finds may be lost.
  it.each([
    ["Anna Brandvik\u200banna@example.com", "[Person 1]\u200b[email 1]"],
    ["Anna Brandvik\u200ebob@corp.org", "[Person 1]\u200e[email 1]"],
    ["anna@example.com\u200bAnna Brandvik", "[email 1]\u200b[Person 1]"],
    ["anna@example.com\u200bNext steps", "[email 1]\u200bNext steps"],
    ["Mail\u200banna@example.com", "Mail\u200b[email 1]"],
    ["am 01.02.2024 \u200b0301234567", "am 01.02.2024 \u200b[phone 1]"],
    ["Ref AB12 3456 7890\u200bDE89 3704 0044 0532 0130 00", "Ref AB12 3456 7890\u200b[IBAN 1]"],
    ["AT61 1904 3002 3457 3201\u200bDE89 3704 0044 0532 0130 00", "[IBAN 1]\u200b[IBAN 2]"],
    ["0301234567\u200b+49 171 1234567", "[phone 2]\u200b[phone 1]"],
    ["AB12 3456 7890\u200bAnna Brandvik", "AB12 3456 7890\u200b[Person 1]"],
    ["Die anna@example.com\u2011Adresse", "Die [email 1]\u2011Adresse"],
    ["Tel\u20110301234567", "Tel\u2011[phone 1]"],
    ["\u20100301234567", "\u2010[phone 1]"],
    // One as the separator and another inside the item.
    ["Ask Anna\u200bBrand\u00advik today", "Ask [Person 1] today"],
    ["IBAN\u200bDE89 37\u00ad04 0044 0532 0130 00", "IBAN\u200b[IBAN 1]"],
    ["x\u200bAnna\u200bBrand\u200bvik\u200by", "x\u200b[Person 1]\u200by"],
  ])("%j", (text, redacted) => {
    const s = fresh(d());
    expect(s.redact(text).replace("[phone 1]\u200b[phone 2]", "[phone 2]\u200b[phone 1]")).toBe(redacted);
  });

  it("a hidden character before a combining accent, or inside the domain of an unknown address", () => {
    const s = fresh(dict(["Jörg Müller"]));
    expect(s.redact("Mu\u200b\u0308ller")).toBe("[Person 1]");
    expect(s.redact("x bob@corp.exam\u200bple.org y")).not.toMatch(/bob|corp|exam|ple|org/);
  });

  it("two people whose names differ only in a space stay two people", () => {
    const s = fresh(dict(["Hanspeter Maier", "Hans Peter Maier", "Leeann", "Lee Ann"]));
    expect(s.redact("Zu\u00adsage: Hanspeter Maier and Hans Peter Maier")).toBe("Zu\u00adsage: [Person 1] and [Person 2]");
    expect(s.redact("Hanspeter Maier and Hans Peter Maier")).toBe("[Person 1] and [Person 2]");
    expect(s.restore("[Person 1], [Person 2]")).toBe("Hanspeter Maier, Hans Peter Maier");
    expect(s.redact("Hanspeter Mai\u00ader, Hans\u200bPeter\u200bMai\u00ader")).toBe("[Person 1], [Person 2]");
    expect(s.redact("Hans\u200bPeter Maier")).toBe("[Person 2]");
    expect(s.redact("Hans\u00adpeter\u200bMaier")).toBe("[Person 1]");
    expect(s.redact("\u200bLeeann, Lee\u200bAnn")).toBe("\u200b[Person 3], [Person 4]");
    expect(s.restore("[Person 3], [Person 4]")).toBe("Leeann, Lee Ann");
  });

  it.each([["Hanspeter Maier", "Hans Peter Maier"], ["Hans Peter Maier", "Hanspeter Maier"]])("word breaks pick the person, %s listed first", (...names) => {
    const s = fresh(dict(names));
    const who = (text: string) => s.restore("Owner: " + s.redact(text)).slice("Owner: ".length);
    expect(who("Hans\u200bPeter Mai\u200ber")).toBe("Hans Peter Maier");
    expect(who("Hanspeter\u200bMai\u200ber")).toBe("Hanspeter Maier");
    expect(who("Hanspeter\u00adMai\u00ader")).toBe("Hanspeter Maier");
    expect(who("Hans\u00adPeter\u00adMaier")).toBe("Hans Peter Maier");
  });

  it.each([["Hanspeter Maier", "Hans Petermaier"], ["Hans Petermaier", "Hanspeter Maier"]])("a space in the text rules out a name without one there, %s listed first", (...names) => {
    const s = fresh(dict(names));
    const who = (text: string) => s.restore("Owner: " + s.redact(text)).slice("Owner: ".length);
    expect(who("Hans\u200bpeter Maier")).toBe("Hanspeter Maier");
    expect(who("Hans Peter\u200bmaier")).toBe("Hans Petermaier");
  });

  it.each([["Hanspeter Maier", "Hans Peter Maier"], ["Hans Peter Maier", "Hanspeter Maier"]])("in all capitals a soft hyphen is no word break when another name fits, %s listed first", (...names) => {
    const s = fresh(dict(names));
    s.redact("HANS\u00adPETER MAIER");
    expect(s.restore("Owner: [Person 1]")).toBe("Owner: Hanspeter Maier");
    const sharp = fresh(dict(names.map((n) => n.replace("Maier", "Groß"))));
    sharp.redact("HANS\u00adPETER GROß");
    expect(sharp.restore("Owner: [Person 1]")).toBe("Owner: Hanspeter Groß");
    const alone = fresh(dict(["Hans Peter Maier", "Anna Brandvik"]));
    expect(alone.redact("HANS\u00adPETER MAIER, ANNA\u00adBRANDVIK")).toBe("[Person 1], [Person 2]");
  });

  it("a hidden character after the plus of a known phone is part of the match", () => {
    const s = fresh(d());
    expect(s.redact("+\u200e49 171 1234567")).toBe("[phone 1]");
    expect(s.restore("Call [phone 1]")).toBe("Call +49 171 1234567");
  });

  it("names joined by an in-word character: scripts without capitals, and a lower-case particle", () => {
    const s = fresh(dict(["علی رضا", "王 小明", "Anna von Berg", "Jan van Dijk", "Müller Groß"]));
    expect(s.redact("علی\u200cرضا")).toBe("[Person 1]");
    expect(s.redact("王\u2060小明")).toBe("[Person 2]");
    expect(s.redact("Anna\u00advon\u00adBerg")).toBe("[Person 3]");
    expect(s.redact("Jan\u2060van\u2060Dijk")).toBe("[Person 4]");
    expect(s.redact("Mü\u00adller\u00adGroß")).toBe("[Person 5]");
  });

  it("a soft hyphen inside an ordinary word does not make a person of it", () => {
    const s = fresh(dict(["An Lage", "Anna Berg"]));
    expect(s.redact("Die An\u00adlage in An\u00adna\u00adberg")).toBe("Die An\u00adlage in An\u00adna\u00adberg");
    expect(s.redact("Anna\u00adBerg")).toBe("[Person 1]");
  });

  // Each needs a reading of its own: take one away and only its row fails.
  it.each([
    ["the likely reading", "bob@ex\u00adample.org\u200bNext", "[email 1]\u200bNext"],
    ["the loose pass over lone names", "Brand\u200bvik agreed", "[Person 1] agreed"],
    ["the loose pass over unknown phones", "+\u200b49 30 1234567 or 0800\u20101234567", "[phone 1] or [phone 2]"],
  ])("%s", (_label, text, redacted) => {
    expect(fresh(d()).redact(text)).toBe(redacted);
  });

  it("a lone word of a stored name whose words only a hidden character separates keeps its spelling", () => {
    const s = fresh(dict(["Jörg\u200bMüller"]));
    expect(s.redact("Müller ruft an")).toBe("[Person 1] ruft an");
    expect(s.restore("Owner: [Person 1]")).toBe("Owner: Müller");
  });

  it("an address beside a hidden character restores as itself, not with its neighbour", () => {
    const s = fresh(d());
    s.redact("Mail\u200banna@example.com\u200bNext steps");
    expect(s.restore("[email 1]")).toBe("anna@example.com");
  });

  it("a dictionary spelling whose only separator is hidden, or whose phone carries direction marks", () => {
    const s = fresh(dict(["Anna\u200bBrandvik"], [], ["\u202a+49 171 1234567\u202c"]));
    expect(s.redact("Anna Brandvik, +49\u00a0171\u00a01234567")).toBe("[Person 1], [phone 1]");
  });

  it("a long run of soft hyphens inside a known name stays fast", () => {
    const run = "\u00ad".repeat(40_000);
    const started = performance.now();
    expect(fresh(d()).redact(`Anna${run}Brandvik, An${run}na Brandvik`)).toBe("[Person 1], [Person 1]");
    fresh(d()).redact(`anna${run}brandvik`);
    expect(performance.now() - started).toBeLessThan(5_000);
  });

  it("long runs of hidden characters stay fast", () => {
    // One long run costs a quadratic pattern far more than many short ones of the same total.
    const run = "\u200b".repeat(32_000);
    const s = fresh(d());
    const started = performance.now();
    for (const t of [`Anna${run}`, `01${run}x`, "a\u00ad".repeat(16_000), `DE89${run}`]) s.redact(t.repeat(2));
    expect(performance.now() - started).toBeLessThan(10_000);
  });

  it("the typographic hyphens match a hyphenated name", () => {
    const s = fresh(d());
    expect(s.redact("Eva\u2011Lena Sorg and Eva\u2010Lena Sorg")).toBe("[Person 1] and [Person 1]");
  });

  it("an en dash stays a range, never a phone separator", () => {
    expect(fresh(d()).redact("open 0800\u20131700")).toBe("open 0800\u20131700");
  });

  it("a hidden character in the dictionary's own spelling does not stop a match, and restores as stored", () => {
    const s = fresh(dict(["Anna Brand\u00advik"], ["an\u200bna@example.com"]));
    expect(s.redact("Anna Brandvik, anna@example.com")).toBe("[Person 1], [email 1]");
    expect(s.restore("[Person 1]")).toBe("Anna Brand\u00advik");
  });

  it("an unknown email first seen with a hidden character restores without it in new text", () => {
    const s = fresh(d());
    s.redact("bob@exam\u00adple.com");
    expect(s.restore("[email 1]")).toBe("bob@example.com");
  });

  it("leaves hidden characters outside a match untouched", () => {
    const s = fresh(d());
    const family = "\u{1f468}\u200d\u{1f469}";
    expect(s.redact(`Zu\u00adsammen${family} \u202aAnna Brandvik\u202c`)).toBe(`Zu\u00adsammen${family} \u202a[Person 1]\u202c`);
  });
});

describe("pattern kinds (redacted even when not in the dictionary)", () => {
  it("emails, phones and IBANs get their own placeholders and counts", () => {
    const s = fresh(dict([]));
    const out = s.redact(
      "Write to jane.doe@corp.example or j@x.io; call +4930123456, +49 30 1234567 or 030-1234567; " +
        "pay DE89 3704 0044 0532 0130 00 or DE89370400440532013000.",
    );
    expect(out).toBe(
      // The same IBAN with and without spaces is ONE value, so one placeholder.
      "Write to [email 1] or [email 2]; call [phone 1], [phone 2] or [phone 3]; pay [IBAN 1] or [IBAN 1].",
    );
    expect(s.counts()).toEqual({ person: 0, email: 2, phone: 3, iban: 2 });
  });

  it("the same value reuses its placeholder; restore returns the spelling seen", () => {
    const s = fresh(dict(["Sofia Ramirez"], ["Sofia.Ramirez@example.com"]));
    expect(s.redact("sofia.ramirez@example.com, Sofia Ramirez, Sofia.Ramirez@example.com")).toBe(
      "[email 1], [Person 1], [email 1]",
    );
    expect(s.restore("[email 1]")).toBe("Sofia.Ramirez@example.com");
    expect(s.counts()).toEqual({ person: 1, email: 2, phone: 0, iban: 0 });
  });

  it("a known phone is matched by its digits even without a leading + or 0", () => {
    const s = fresh(dict([], [], ["555 0101"]));
    expect(s.redact("extension 5550101 or 555-0101")).toBe("extension [phone 1] or [phone 1]");
  });

  // ★ Rule: an UNKNOWN phone needs a leading "+" or "0",
  // at least 7 digits, and only space - . ( ) / as separators.
  it("phone-shaped: these ARE phones", () => {
    for (const p of ["+49 30 1234567", "030-1234567", "+14155552671", "0049 30 1234567", "(030) 123 4567", "0171/1234567"]) {
      const s = fresh(dict([]));
      expect(s.redact(`call ${p} now`), p).toBe("call [phone 1] now");
    }
  });

  it("dates, times, integers, money, versions and ids are NOT phones", () => {
    for (const t of [
      "2026-10-30", "2026-01-05T09:00:00Z", "05.10.2026", "01/02/2026", "09:00-17:30", "1234567", "12345678",
      "1.234,56", "12 000", "0,99", "v10.0.1", "2.10.3", "LOP-0123456", "id 000123456", "+5%", "0.5 days",
      "05.10.2026 10:00",
    ]) {
      const s = fresh(dict([]));
      expect(s.redact(t), t).toBe(t);
    }
  });

  it("an IBAN-shaped string with a bad checksum is no IBAN, and hides no phone inside it", () => {
    const s = fresh(dict([]));
    expect(s.redact("AB12 3456 7890 1234 5678")).toBe("AB12 3456 7890 1234 5678");
    expect(s.redact("DE00 3704 0044 0532 0130 00")).toBe("DE00 3704 [phone 1]");
  });
});

describe("no-break and other typographic spaces separate like a plain one", () => {
  const DICT = dict(["Anna Brandvik"], [], ["+49 171 1234567"]);
  const SPACES: [string, string][] = [
    ["no-break space", "\u00a0"], ["narrow no-break space", "\u202f"], ["thin space", "\u2009"], ["figure space", "\u2007"],
  ];

  it.each(SPACES)("an IBAN and an unknown phone written with a %s", (_label, c) => {
    const s = fresh(DICT);
    const iban = "DE89 3704 0044 0532 0130 00".replaceAll(" ", c);
    const phone = "+44 20 7946 0958".replaceAll(" ", c);
    const text = `pay ${iban} or call ${phone} today`;
    expect(s.redact(text)).toBe("pay [IBAN 1] or call [phone 1] today");
    expect(s.restore(s.redact(text))).toBe(text);
    // The plain spelling is the same item.
    expect(s.redact("DE89 3704 0044 0532 0130 00, +44 20 7946 0958")).toBe("[IBAN 1], [phone 1]");
  });

  it.each(SPACES)("the same with a hidden character inside as well: %s", (_label, c) => {
    const s = fresh(DICT);
    const iban = "DE89 37\u00ad04 0044 0532 0130 00".replaceAll(" ", c);
    const phone = "+44 20 79\u200b46 0958".replaceAll(" ", c);
    expect(s.redact(`pay ${iban} or call ${phone} today`)).toBe("pay [IBAN 1] or call [phone 1] today");
  });

  it("never hides a phone the text as written shows: after a date, or after an IBAN-shaped code", () => {
    const s = fresh(DICT);
    expect(s.redact("01.02.2026\u00a00301 2345678")).toBe("01.02.2026\u00a0[phone 1]");
    expect(s.redact("AB12 3456\u00a00301 2345 6789")).toBe("AB12 3456\u00a0[phone 2]");
  });

  it.each([
    "0301\u20112345678", "0301 23\u00ad45678", "0301 23\u200b45678", "0\u200b301 2345678",
  ])("nor when a hidden character or a typographic hyphen is inside that phone: %j", (phone) => {
    expect(fresh(DICT).redact(`01.02.2026\u00a0${phone}`)).toBe("01.02.2026\u00a0[phone 1]");
  });

  // A French number with dots: only the reading that takes the zero-width space for a space tells it from a date.
  it("nor a phone whose own start looks like a date", () => {
    expect(fresh(DICT).redact("01.02.2026\u00a001.23.4\u200b5.67.89")).toBe("01.02.2026\u00a0[phone 1]");
  });

  // Read with plain spaces, the code and the start of the IBAN pass the checksum together by chance.
  it("never leaves the end of an IBAN that follows a short code", () => {
    const s = fresh(DICT);
    for (const t of ["PO1\u00ad2\u00a0GB82 \u200eWEST 1234 5698 7654 32", "PO12\u00a0GB82 WE\u00adST 1234 5698 7654 32"]) {
      expect(s.redact(t).replace(/\[IBAN \d+\]/g, "")).not.toMatch(/7654|32/);
    }
  });

  it("an IBAN with a zero-width space inside a group is one IBAN", () => {
    expect(fresh(DICT).redact("DE89\u00a037\u200b04\u00a00044\u00a00532\u00a00130\u00a000")).toBe("[IBAN 1]");
  });

  it("an IBAN with both kinds of space is one item", () => {
    expect(fresh(DICT).redact("DE89 3704 0044\u00a00532 0130 00")).toBe("[IBAN 1]");
  });

  // Not wanted for its own sake: it shows that the text as written is read too, which keeps anything from being lost.
  it("what only the text as written shows is redacted too", () => {
    expect(fresh(DICT).redact("DE89 3704 0044\u00a00532 0130 00 100 EUR")).toBe("[IBAN 1] [phone 1] EUR");
  });

  it("a placeholder on its own restores with the spaces it was written with", () => {
    const s = fresh(DICT);
    s.redact("pay DE89\u00a03704\u00a00044\u00a00532\u00a00130\u00a000 today");
    expect(s.restore("[IBAN 1]")).toBe("DE89\u00a03704\u00a00044\u00a00532\u00a00130\u00a000");
  });

  it("leaves other text with such spaces as it is, and names and known phones as before", () => {
    const s = fresh(DICT);
    for (const t of ["10\u00a0000\u00a0EUR", "am 01.02.2026\u00a0um 09:30", "z.\u00a0B. 5\u202f%", "AB12\u00a03456\u00a07890\u00a01234\u00a05678"]) expect(s.redact(t)).toBe(t);
    expect(s.redact("Anna\u00a0Brandvik, +49\u00a0171\u00a01234567")).toBe("[Person 1], [phone 1]");
  });
});

describe("a date, a code or another item beside it hides no phone or IBAN", () => {
  it.each([
    ["01.02.2026 0171 2345678", "01.02.2026 [phone 1]"],
    ["01.02.2026 (0171) 2345678", "01.02.2026 [phone 1]"],
    ["1/2/26 0171 2345678", "1/2/26 [phone 1]"],
    ["01.02.2026 - 05.03.2026 0171 2345678", "01.02.2026 - 05.03.2026 [phone 1]"],
    ["01.02.2026 0171 23\u00ad45678", "01.02.2026 [phone 1]"],
    ["01.0\u00ad2.2026 0171 2345678", "01.0\u00ad2.2026 [phone 1]"],
    ["01.02.2026 0171\u20112345678", "01.02.2026 [phone 1]"],
  ])("a phone after a date: %j", (text, out) => {
    expect(fresh(dict([])).redact(text)).toBe(out);
  });

  it.each([
    ["KW52 0171 2345678", "KW52 [phone 1]"],
    ["PO12 0171 23456789 ok", "PO12 [phone 1] ok"],
    ["KW52 AB12 0171 2345 6789", "KW52 AB12 [phone 1]"],
    ["KW52 0171 23\u00ad45678", "KW52 [phone 1]"],
    ["KW52\u00a00171\u00a02345678", "KW52\u00a0[phone 1]"],
  ])("a phone after a code: %j", (text, out) => {
    expect(fresh(dict([])).redact(text)).toBe(out);
  });

  it("an unknown phone beside a known one or after an IBAN", () => {
    const s = fresh(dict([], [], ["0160 7654321"]));
    expect(s.redact("0301 2345678 0160 7654321")).toBe("[phone 1] [phone 2]");
    expect(s.redact("0160 7654321 0301 2345678")).toBe("[phone 2] [phone 1]");
    expect(s.redact("DE89 3704 0044 0532 0130 00 0301 2345678")).toBe("[IBAN 1] [phone 1]");
    expect(s.restore("call [phone 1]")).toBe("call 0301 2345678");
  });

  it("an unknown phone with a + before a known one keeps its +", () => {
    const s = fresh(dict([], [], ["0160 7654321"]));
    expect(s.redact("+44 20 7946 0958 0160 7654321")).toBe("[phone 1] [phone 2]");
    expect(s.redact("Tel +44 20 7946 0958 / 0160 7654321")).toBe("Tel [phone 1] / [phone 2]");
    expect(s.redact("(+43) 1 5123456 0160 7654321")).toBe("[phone 3] [phone 2]");
    expect(s.restore("call [phone 1]")).toBe("call +44 20 7946 0958");
  });

  it("after a code and an IBAN: an amount or a date stays, and a phone is the same item as elsewhere", () => {
    const s = fresh(dict([]));
    expect(s.redact("KW52 DE89 3704 0044 0532 0130 00 100 EUR")).toBe("KW52 [IBAN 1] 100 EUR");
    expect(s.redact("KW52 DE89 3704 0044 0532 0130 00 01.02.2026")).toBe("KW52 [IBAN 1] 01.02.2026");
    expect(s.redact("KW52 DE89 3704 0044 0532 0130 00 0301 2345678, 0301 2345678")).toBe("KW52 [IBAN 1] [phone 1], [phone 1]");
  });

  it("a name running into an email is found beside it", () => {
    expect(fresh(dict(["Anna Brandvik"])).redact("Anna Brandvik@x.org")).toBe("[Person 1] [email 1]");
  });

  it("an amount or a date after an IBAN or a known phone stays", () => {
    const s = fresh(dict([], [], ["0160 7654321"]));
    expect(s.redact("DE89 3704 0044 0532 0130 00 100 EUR")).toBe("[IBAN 1] 100 EUR");
    expect(s.redact("DE89 3704 0044 0532 0130 00 01.02.2026")).toBe("[IBAN 1] 01.02.2026");
    expect(s.redact("0160 7654321 2 pieces, 0160 7654321 01.02.2026")).toBe("[phone 1] 2 pieces, [phone 1] 01.02.2026");
  });

  it("a French number in pairs is a phone, although it starts like a date", () => {
    const s = fresh(dict([]));
    expect(s.redact("Tel. 01.23.45.67.89, 06-12-24-36-48")).toBe("Tel. [phone 1], [phone 2]");
    expect(s.redact("01.23.45\u00ad.67.89")).toBe("[phone 1]");
    expect(s.redact("01\u201123\u201145\u201167\u201189")).toBe("[phone 1]");
    expect(s.redact("06-12-24\u201136\u201148")).toBe("[phone 2]");
  });

  it("dates, ranges of dates and dates with a time or an amount stay", () => {
    const s = fresh(dict([]));
    for (const t of [
      "01.02.2026", "(01.02.2026)", "01.02.2026-28.02.2026", "01.02.26-05.03.26", "01.02.2026 - 05.03.2026", "01.02.2026 09:30",
      "01.02.2026 05.03.2026 07.04.2026", "01.02.2026 5 000 000,00", "01/02/2026 08/03/2026", "01.02.26 - 05.03.26 - 07.04.26",
    ]) expect(s.redact(t)).toBe(t);
  });

  it.each([
    ["KW52 DE89 3704 0044 0532 0130 00 bitte", "KW52 [IBAN 1] bitte"],
    ["AB12 DE89370400440532013000", "AB12 [IBAN 1]"],
    ["KW52 AB12 DE89 3704 0044 0532 0130 00", "KW52 AB12 [IBAN 1]"],
    ["KW52 DE89 37\u00ad04 0044 0532 0130 00", "KW52 [IBAN 1]"],
  ])("an IBAN after a code: %j", (text, out) => {
    expect(fresh(dict([])).redact(text)).toBe(out);
  });

  // "PO12" and the first four groups pass the checksum together by chance.
  it("an IBAN after a code that passes the checksum with part of it: nothing of it stays", () => {
    const s = fresh(dict([]));
    for (const t of ["PO12 GB82 WEST 1234 5698 7654 32", "PO1\u00ad2 GB82 WEST 1234 5698 7654 32", "PO1\u200b2 GB82 WEST 1\u200b234 5698 7654 32"]) {
      const out = s.redact(t);
      expect(out).toBe("[IBAN 1] [IBAN 2]");
      expect(s.restore(`the account is ${out}`).replace(/[\u00ad\u200b]/g, "")).toBe("the account is PO12 GB82 WEST 1234 5698 7654 32");
    }
  });

  it("long runs of dates, codes and hidden characters stay fast", () => {
    const s = fresh(dict([]));
    const start = performance.now();
    for (const t of ["01.02.2026 ".repeat(20_000), "AB12 ".repeat(40_000), "AB\u00ad12 ".repeat(20_000), `0${"\u00ad".repeat(100_000)}1.02.2026`, "01.".repeat(60_000)]) s.redact(t);
    expect(performance.now() - start).toBeLessThan(10_000);
  });
});

describe("redactionSessionFor", () => {
  it("the same key list returns the same numbering; another key list numbers afresh", () => {
    const d1 = dict(["Sofia Ramirez", "Noah Bennett"]);
    const a = redactionSessionFor(["p-a", "p-b"], [d1]);
    expect(a.redact("Noah Bennett")).toBe("[Person 1]");
    const b = redactionSessionFor(["p-b", "p-a"], [d1]);
    expect(b.redact("Sofia Ramirez and Noah Bennett")).toBe("[Person 2] and [Person 1]");
    const c = redactionSessionFor(["p-c"], [d1]);
    expect(c.redact("Sofia Ramirez")).toBe("[Person 1]");
  });

  it("placeholders stay stable as the dictionary grows; dictionaries are unioned", () => {
    const first = redactionSessionFor(["grow"], [dict(["Sofia Ramirez"])]);
    expect(first.redact("Sofia Ramirez")).toBe("[Person 1]");
    const grown = redactionSessionFor(["grow"], [dict(["Noah Bennett"]), dict(["Sofia Ramirez", "Elena Fischer"])]);
    expect(grown.redact("Elena Fischer, Sofia Ramirez, Noah Bennett")).toBe("[Person 2], [Person 1], [Person 3]");
  });

  // Review 5, S1: a token that growth makes shared moves to the shared placeholder; the one already issued still restores.
  it("growth can make a token shared; it is still redacted alone, under the shared placeholder", () => {
    const s1 = redactionSessionFor(["amb"], [dict(["Sofia Ramirez"])]);
    expect(s1.redact("Sofia")).toBe("[Person 1]");
    const s2 = redactionSessionFor(["amb"], [dict(["Sofia Ramirez", "Sofia Keller"])]);
    expect(s2.redact("Sofia")).toBe("[Person 2]");
    expect(s2.restore("[Person 1] / [Person 2]")).toBe("Sofia / Sofia");
  });

  // Review 2, E: a placeholder the user typed themselves, which this session never issued, is not a name.
  it("a literal placeholder the session never issued stays literal; an issued one maps to this session's name only", () => {
    const a = fresh(dict(["Sofia Ramirez"]));
    const b = fresh(dict(["Noah Bennett", "Elena Fischer", "Liam Keller"]));
    expect(b.redact("Noah Bennett, Elena Fischer, Liam Keller")).toBe("[Person 1], [Person 2], [Person 3]");
    const sent = a.redact("Sofia Ramirez wrote [Person 3] in the ticket.");
    expect(sent).toBe("[Person 1] wrote [Person 3] in the ticket.");
    // Session b has issued [Person 3], session a has not: a leaves it as typed.
    expect(a.restore(sent)).toBe("Sofia Ramirez wrote [Person 3] in the ticket.");
    expect(a.restore("[Person 1]")).toBe("Sofia Ramirez");
    expect(b.restore("[Person 1] and [Person 3]")).toBe("Noah Bennett and Liam Keller");
  });
});

// Review 5, S4: the history is re-redacted on every tool-loop step, so a session caches each string's redaction.
describe("the per-session redaction cache (review 5, S4)", () => {
  afterEach(() => vi.restoreAllMocks());
  const people = dict(["Sofia Ramirez", "Noah Bennett"], ["s@example.com"], ["+49 30 5550101"]);
  const text = "Sofia Ramirez asked Bennett (s@example.com, +49 30 5550101) and Noah Bennett; call 0170 1234567.";

  it("a cached redaction equals a fresh one, and counts it again", () => {
    const s = fresh(people);
    const first = s.redact(text);
    const afterFirst = s.counts();
    expect(s.redact(text)).toBe(first);
    const afterSecond = s.counts();
    expect(afterFirst).toEqual({ person: 3, email: 1, phone: 2, iban: 0 });
    expect(afterSecond).toEqual({ person: 6, email: 2, phone: 4, iban: 0 });
    expect(fresh(people).redact(text)).toBe(first);
  });

  it("an unchanged string is not matched again (operation count, not wall time)", () => {
    const s = fresh(people);
    const long = text.repeat(50);
    s.redact(long);
    const matchAll = vi.spyOn(RegExp.prototype, Symbol.matchAll);
    s.redact(long);
    expect(matchAll).not.toHaveBeenCalled();
    s.redact(`${long} more`);
    expect(matchAll).toHaveBeenCalled();
  });

  it("a dictionary change invalidates the cache", () => {
    const first = redactionSessionFor(["s4-grow"], [dict(["Sofia Ramirez"])]);
    expect(first.redact("Noah said so")).toBe("Noah said so");
    const grown = redactionSessionFor(["s4-grow"], [dict(["Sofia Ramirez", "Noah Bennett"])]);
    expect(grown.redact("Noah said so")).toBe("[Person 1] said so");
  });
});

describe("redactJsonBody / restoreJsonText", () => {
  it("redacts string values, never keys, model, role, type, tool names or ids", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    const body = JSON.stringify({
      model: "Sofia Ramirez",
      system: "Team: Sofia Ramirez",
      tools: [{ name: "Sofia Ramirez", description: "about Sofia Ramirez", input_schema: { type: "object" } }],
      messages: [
        { role: "user", content: [
          { type: "text", text: "Ask Sofia Ramirez" },
          { type: "image", source: { type: "base64", media_type: "image/png", data: "Sofia Ramirez" } },
        ] },
        { role: "assistant", content: [{ type: "tool_use", id: "Sofia Ramirez", name: "Sofia Ramirez", input: { name: "Sofia Ramirez" } }] },
        { role: "user", content: [{ type: "tool_result", tool_use_id: "Sofia Ramirez", content: "owner Sofia Ramirez" }] },
      ],
      "Sofia Ramirez": 1,
      max_tokens: 100,
    });
    const out = JSON.parse(redactJsonBody(body, s));
    expect(out.model).toBe("Sofia Ramirez");
    expect(out.system).toBe("Team: [Person 1]");
    expect(out.tools[0].name).toBe("Sofia Ramirez");
    // F2c: tool definitions are app-authored; they are passed through untouched.
    expect(out.tools[0].description).toBe("about Sofia Ramirez");
    expect(out.messages[0].content[0].text).toBe("Ask [Person 1]");
    // Review 3, R3: a base64 source's `data` is opaque bytes and passes untouched. A refusing protection never
    // walks one (`hasUnredactableContent`); the unforced create-project wizard sends images and PDFs through a
    // pattern-only session, and a pattern matched inside base64 would corrupt the file.
    expect(out.messages[0].content[1].source.data).toBe("Sofia Ramirez");
    expect(out.messages[0].content[1].source.media_type).toBe("image/png");
    expect(out.messages[1].content[0].id).toBe("Sofia Ramirez");
    expect(out.messages[1].content[0].name).toBe("Sofia Ramirez");
    // A tool INPUT's `name` is data the model wrote — it is redacted.
    expect(out.messages[1].content[0].input.name).toBe("[Person 1]");
    expect(out.messages[2].content[0].tool_use_id).toBe("Sofia Ramirez");
    expect(out.messages[2].content[0].content).toBe("owner [Person 1]");
    expect(out["Sofia Ramirez"]).toBe(1);
    expect(out.max_tokens).toBe(100);
  });

  it("opaque blobs pass untouched: signature, redacted_thinking and base64 data; other data is redacted", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    const body = JSON.stringify({ messages: [{ role: "assistant", content: [
      { type: "thinking", thinking: "Sofia Ramirez", signature: "Sofia Ramirez" },
      { type: "redacted_thinking", data: "Sofia Ramirez", note: "Sofia Ramirez" },
      { type: "document", source: { type: "base64", media_type: "application/pdf", data: "Sofia Ramirez" } },
      { type: "image", source: { type: "url", url: "https://x.example/a.png", data: "Sofia Ramirez" } },
    ] }] });
    const c = JSON.parse(redactJsonBody(body, s)).messages[0].content;
    expect(c[0]).toEqual({ type: "thinking", thinking: "[Person 1]", signature: "Sofia Ramirez" });
    expect(c[1]).toEqual({ type: "redacted_thinking", data: "Sofia Ramirez", note: "Sofia Ramirez" });
    // Review 3, R3: base64 bytes are opaque (see above); any other `data` string is redacted.
    expect(c[2].source.data).toBe("Sofia Ramirez");
    expect(c[3].source.data).toBe("[Person 1]");
  });

  // Review 3, R7: `restoreJsonText` works on the reply's raw text, so it restores a placeholder in an object KEY
  // too. A tool input the model keyed by a person (no schema does today) would come back with the real name as a
  // key, ride in the history, and leave unredacted on the next send if only values were redacted. So keys inside
  // a tool `input` are redacted as well; every other key is protocol or app-authored and stays.
  it("keys inside a tool input are redacted and restored; keys elsewhere stay", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    const body = JSON.stringify({
      messages: [{ role: "assistant", content: [
        { type: "tool_use", id: "t1", name: "x", input: { raci: { "Sofia Ramirez": "R" }, note: "Sofia Ramirez" } },
      ] }],
      metadata: { "Sofia Ramirez": "Sofia Ramirez" },
    });
    const out = JSON.parse(redactJsonBody(body, s));
    expect(out.messages[0].content[0].input).toEqual({ raci: { "[Person 1]": "R" }, note: "[Person 1]" });
    expect(out.metadata).toEqual({ "Sofia Ramirez": "[Person 1]" });
    const reply = JSON.stringify({ content: [{ type: "tool_use", id: "t2", name: "x", input: { raci: { "[Person 1]": "A" } } }] });
    expect(JSON.parse(restoreJsonText(reply, s)).content[0].input).toEqual({ raci: { "Sofia Ramirez": "A" } });
  });

  // Deviation from F2c's "any data field", flagged in the report: a plain-text
  // document source carries readable attachment text, not an opaque blob.
  it("a plain-text document source's data IS redacted", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    const body = JSON.stringify({ messages: [{ role: "user", content: [
      { type: "document", source: { type: "text", media_type: "text/plain", data: "Sofia Ramirez" } },
    ] }] });
    expect(JSON.parse(redactJsonBody(body, s)).messages[0].content[0].source.data).toBe("[Person 1]");
  });

  // Final review F1: protocol-key and `data` exemptions stop at a tool INPUT —
  // every string the model wrote there is data, whatever its key.
  it("inside a tool_use input every string is redacted, protocol-named keys included", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    const body = JSON.stringify({ messages: [
      { role: "assistant", content: [{ type: "tool_use", id: "toolu_1", name: "update_task", input: {
        data: "Sofia Ramirez", role: "Sofia Ramirez", type: "Sofia Ramirez", id: "Sofia Ramirez",
        model: "Sofia Ramirez", media_type: "Sofia Ramirez", signature: "Sofia Ramirez",
        nested: { type: "redacted_thinking", data: "Sofia Ramirez", role: "Sofia Ramirez" },
      } }] },
      { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_1", content: "owner Sofia Ramirez" }] },
    ] });
    const out = JSON.parse(redactJsonBody(body, s));
    const block = out.messages[0].content[0];
    expect(block.type).toBe("tool_use");
    expect(block.id).toBe("toolu_1");
    expect(block.name).toBe("update_task");
    expect(block.input).toEqual({
      data: "[Person 1]", role: "[Person 1]", type: "[Person 1]", id: "[Person 1]",
      model: "[Person 1]", media_type: "[Person 1]", signature: "[Person 1]",
      // Not passed whole as an opaque block: its data is redacted inside an input.
      nested: { type: "redacted_thinking", data: "[Person 1]", role: "[Person 1]" },
    });
    expect(out.messages[0].role).toBe("assistant");
    expect(out.messages[1].content[0].tool_use_id).toBe("toolu_1");
    expect(out.messages[1].content[0].content).toBe("owner [Person 1]");
  });

  it("a body that is not JSON is redacted as plain text (never sent raw)", () => {
    const s = fresh(dict(["Sofia Ramirez"]));
    expect(redactJsonBody("not json Sofia Ramirez", s)).toBe("not json [Person 1]");
  });

  it("restores placeholders inside JSON text with JSON escaping, unknown ones untouched", () => {
    const s = fresh(dict(['Liam O"Neil\\Jr']));
    s.redact('Liam O"Neil\\Jr');
    const text = JSON.stringify({ content: [{ type: "text", text: "Hi [Person 1] and [Person 7]" }] });
    const restored = JSON.parse(restoreJsonText(text, s));
    expect(restored.content[0].text).toBe('Hi Liam O"Neil\\Jr and [Person 7]');
  });
});

// Follow-up m1: `mergeBatch` replaced a per-candidate check against every accepted span (review 5, S4). A span that only
// TOUCHES an accepted one must still be kept, or a name written straight against a phone number stays in clear.
describe("mergeBatch agrees with the per-candidate overlap check it replaced (follow-up m1)", () => {
  type Span = Parameters<typeof mergeBatch>[1][number];

  /** The pre-S4 algorithm, kept as the reference: add a span when it overlaps no span added so far. */
  function reference(batches: readonly (readonly Span[])[]): Span[] {
    const spans: Span[] = [];
    const free = (start: number, end: number) => spans.every((s) => end <= s.start || start >= s.end);
    for (const batch of batches) for (const span of batch) if (span.end > span.start && free(span.start, span.end)) spans.push(span);
    return spans.sort((a, b) => a.start - b.start);
  }

  /** mulberry32: a plain seeded PRNG, so every run checks the same cases. */
  function prng(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** One pattern's matches: sorted and disjoint, as `matchAll` yields them, but free to touch (gap 0) or be empty. */
  function batchOf(rand: () => number, id: number): Span[] {
    const out: Span[] = [];
    let at = Math.floor(rand() * 4);
    const count = Math.floor(rand() * 5);
    for (let k = 0; k < count && at < 24; k++) {
      const len = rand() < 0.1 ? 0 : 1 + Math.floor(rand() * 5);
      out.push({ start: at, end: at + len, kind: "person", key: `${id}.${k}`, spelling: "" });
      at += len + Math.floor(rand() * 3); // a gap of 0 makes the next span touch this one
    }
    return out;
  }

  const ids = (spans: readonly Span[]) => spans.map((s) => s.key);

  it("on 5000 seeded batch lists (touching, nested, identical, adjacent and empty spans)", () => {
    const rand = prng(20261031);
    for (let run = 0; run < 5000; run++) {
      const batches = Array.from({ length: 1 + Math.floor(rand() * 5) }, (_, b) => batchOf(rand, run * 10 + b));
      const merged = batches.reduce<readonly Span[]>((acc, batch) => mergeBatch(acc, batch), []);
      expect(ids(merged), JSON.stringify(batches.map((b) => b.map((s) => [s.start, s.end])))).toEqual(ids(reference(batches)));
    }
  });

  it("explicit cases: a span touching an accepted one on either side is kept; nested and identical ones are not", () => {
    const span = (start: number, end: number, key: string): Span => ({ start, end, kind: "phone", key, spelling: "" });
    const accepted = [span(5, 10, "a")];
    expect(ids(mergeBatch(accepted, [span(0, 5, "before"), span(10, 14, "after")]))).toEqual(["before", "a", "after"]);
    expect(ids(mergeBatch(accepted, [span(5, 10, "same")]))).toEqual(["a"]);
    expect(ids(mergeBatch(accepted, [span(6, 8, "inside")]))).toEqual(["a"]);
    expect(ids(mergeBatch(accepted, [span(2, 6, "left"), span(9, 12, "right")]))).toEqual(["a"]);
  });

  it("a name written straight against a phone number or an email, with no gap, is still redacted", () => {
    const s = fresh(dict(["Sofia Ramirez"], ["s@example.com"], ["+49 30 5550101"]));
    expect(s.redact("Sofia Ramirez+49 30 5550101")).toBe("[Person 1][phone 1]");
    expect(s.redact("+4930123456/Sofia Ramirez")).toBe("[phone 2]/[Person 1]");
    expect(s.redact("s@example.com/Sofia Ramirez")).toBe("[email 1]/[Person 1]");
  });
});

// Follow-up m2: the per-session cache is bounded by entries and by characters, evicting the least recently used first.
describe("the redaction cache's bounds (follow-up m2)", () => {
  const people = dict(["Sofia Ramirez"]);

  it("past the entry bound the oldest entry goes and the size stays at the bound", () => {
    const s = createRedactionSession([people], { entries: 3, chars: 1_000_000 });
    for (const t of ["a Sofia Ramirez", "b Sofia Ramirez", "c Sofia Ramirez"]) s.redact(t);
    expect(redactionCacheUse(s).entries).toBe(3);
    s.redact("a Sofia Ramirez"); // a is now the most recently used, b the oldest
    s.redact("d Sofia Ramirez");
    expect(redactionCacheUse(s).entries).toBe(3);
    const matchAll = vi.spyOn(RegExp.prototype, Symbol.matchAll);
    for (const t of ["a Sofia Ramirez", "c Sofia Ramirez", "d Sofia Ramirez"]) s.redact(t);
    expect(matchAll).not.toHaveBeenCalled();
    s.redact("b Sofia Ramirez");
    expect(matchAll).toHaveBeenCalled();
    matchAll.mockRestore();
  });

  it("past the character bound the oldest entries go; a string over the bound is never cached", () => {
    const s = createRedactionSession([people], { entries: 100, chars: 100 });
    const t = (c: string) => `${c} ${"x".repeat(20)}`; // 22 chars, redacted to itself: 44 held
    s.redact(t("a"));
    s.redact(t("b"));
    expect(redactionCacheUse(s)).toEqual({ entries: 2, chars: 88 });
    s.redact(t("c"));
    expect(redactionCacheUse(s)).toEqual({ entries: 2, chars: 88 });
    s.redact("y".repeat(60));
    expect(redactionCacheUse(s).chars).toBeLessThanOrEqual(100);
    expect(redactionCacheUse(s).entries).toBe(2);
  });
});

// Follow-up m3: one session per project-key list, kept for the tab's lifetime. Only the WARM_SESSIONS most recently
// asked-for sessions keep their redaction cache (it holds original text); older ones keep only their placeholder maps.
describe("only the most recently used sessions keep a cache (follow-up m3)", () => {
  const people = dict(["Sofia Ramirez"]);
  const text = "Sofia Ramirez owns the cutover";

  it("the oldest session's cache is dropped once eight newer sessions are asked for; its placeholders still restore", () => {
    const oldest = redactionSessionFor(["m3-oldest"], [people]);
    expect(oldest.redact(text)).toBe("[Person 1] owns the cutover");
    for (let k = 1; k <= 7; k++) redactionSessionFor([`m3-${k}`], [people]).redact(text);
    expect(redactionCacheUse(oldest).entries).toBe(1); // 8 sessions: all warm
    redactionSessionFor(["m3-8"], [people]).redact(text);
    expect(redactionCacheUse(oldest)).toEqual({ entries: 0, chars: 0 });
    expect(redactionCacheUse(redactionSessionFor(["m3-8"], [people])).entries).toBe(1);
    expect(oldest.restore("[Person 1] agreed")).toBe("Sofia Ramirez agreed");
    // Asked for again, it is the most recent: same numbering, and it caches again.
    const again = redactionSessionFor(["m3-oldest"], [people]);
    expect(again).toBe(oldest);
    expect(again.redact(text)).toBe("[Person 1] owns the cutover");
    expect(redactionCacheUse(again).entries).toBe(1);
  });
});

// Follow-up m4: near-miss placeholder forms a model may invent are counted as unrestored; the text is left as written.
describe("placeholder near-misses are counted (follow-up m4)", () => {
  const session = () => {
    const s = fresh(dict(["Sofia Ramirez"], ["s@example.com"], ["+49 30 5550101"]));
    s.redact("Sofia Ramirez, s@example.com, +49 30 5550101, DE89 3704 0044 0532 0130 00");
    return s;
  };

  it("brackets with #, - or _, and parentheses or braces, for every kind", () => {
    const s = session();
    for (const label of ["Person", "email", "phone", "IBAN"]) {
      const forms = [`[${label} #1]`, `(${label} 1)`, `[${label}-1]`, `[${label}_1]`, `{${label} 1}`, `( ${label.toLowerCase()} #1 )`];
      for (const form of forms) {
        expect(countUnrestoredPlaceholders(`see ${form} today`, s), form).toBe(1);
        expect(restoreJsonText(JSON.stringify({ text: `see ${form} today` }), s), form).toBe(JSON.stringify({ text: `see ${form} today` }));
      }
    }
  });

  it("prose and mismatched brackets do not count", () => {
    const s = session();
    for (const text of ["Person 3 of the team", "phone 2 is broken", "email #4 bounced", "[Person 1)", "(Person 1]", "[Person]", "(see Person 3)"]) {
      expect(countUnrestoredPlaceholders(text, s), text).toBe(0);
    }
    expect(countUnrestoredPlaceholders("[Person 1] and [IBAN 1]", s)).toBe(0);
  });
});
