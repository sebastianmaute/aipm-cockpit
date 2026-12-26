// src/app/ai-people-redact.ts
//
// AI people protection, layer 2: the redaction session. `redact` swaps every
// known person name and every email, phone number and IBAN for a placeholder
// (`[Person N]`, `[email N]`, `[phone N]`, `[IBAN N]`); `restore` maps issued
// placeholders back. Pure and i18n-free. The mapping lives ONLY in the
// module-level `sessions` map below: never persisted, never exported.
//
// Matching rules (each pinned in ai-people-redact.test.ts):
// - Names are matched whole-word, case-insensitively and diacritic-folded
//   (ä/ö/ü fold to ae/oe/ue and ß to ss, so "Müller" = "MÜLLER" = "Mueller";
//   other marks are stripped). Folding works per character CLUSTER composed to
//   NFC, so NFD text ("u" + U+0308) folds like "ü"; the apostrophes ’ ‘ ʼ ′
//   fold to "'". A German genitive "s" may follow a name; it is not part of
//   the match and stays in the text ("Müllers" -> "[Person 1]s"). Whitespace
//   inside a name may be any run of whitespace. The longest alternative wins
//   at each position.
// - Dictionary names go through cleanPersonName first: "(CFO)" suffixes and
//   "nobody" values such as TBD or "offen" never become names.
// - A FULL known name is always redacted; a one-word dictionary entry is a full
//   name too (no stop list, no length floor). A single TOKEN of a multi-word
//   name is redacted alone only when it is at least MIN_TOKEN_LENGTH long and
//   is not in NAME_STOP_WORDS — whether one known person or several have it.
// - Placeholders: a full name and its variants (case, ü/ue, ß/ss, possessive)
//   share one placeholder that restores the full name. A LONE token of a
//   multi-word person ("Brandvik" of "Anna Brandvik"), and a one-word entry that
//   aliases one, gets its own placeholder per (person, token) restoring that
//   token's dictionary spelling — never the full name, which would turn
//   "Brandvik GmbH" into "Anna Brandvik GmbH" in a restored write (review 3, R2).
//   A token several known people share ("Müller" of two Müllers) gets ONE
//   placeholder keyed by the token alone, restoring the token as the first of
//   them spells it (review 5, S1; it used to be left in clear).
// - Case gate: a LONE word (a one-word entry or a token) is redacted only when
//   the text spells it capitalised or all upper case, so "price list" stays
//   while "Price" goes. Multi-word names match in any case. A one-word entry the
//   dictionary itself spells NOT capitalised ("anna", a user id like "jdoe") is
//   exempt and matches in any case: it has no capitalised form to tell a common
//   word apart by, so a spelling exactly as stored is always redacted (review 3,
//   R1). A capitalised entry ("Bob") stays gated: "bob" is left, like "max".
// - Emails, IBANs (mod-97 checked) and phone numbers are redacted even when not
//   in the dictionary. An UNKNOWN phone needs a leading "+" or "0" (optionally
//   inside "("), at least MIN_PHONE_DIGITS digits, and only space - . / ( ) as
//   separators; a match never starts at a date, so a phone after one and a space is found. A French number in
//   pairs (01.23.45.67.89) starts like a date and is a phone. A KNOWN phone is matched by
//   its digit sequence with any of those separators.
// - An IBAN is looked for at EVERY place one could start: a short code before it ("KW52 DE89 …") reads as the start of
//   a longer one, which fails the checksum or passes it by chance with part of the real one. A run that fails the
//   checksum is not kept from the phone pattern: it may be a code and a phone ("KW52 0171 …"), or a mistyped IBAN.
// - A typographic space (no-break, narrow, thin; text pasted from Word or a PDF has them) separates like a plain one.
//   A text with one is read with plain spaces and as it is, and everything EITHER reading finds is redacted, so
//   such a text is never redacted less than the text as written alone would be. The price: beside an IBAN with both
//   kinds of space, the text as written can take an amount or a date for a phone.
// - Characters nobody sees (a soft hyphen, a zero-width space, a direction mark) and the typographic hyphens U+2010
//   and U+2011 can sit inside an item or be all that separates two. A text with one is read several ways and
//   everything ANY reading finds is redacted (`readingsOf`), the plain reading included, so such a text is never
//   redacted less than the rules above alone would. Limits: when only a hidden character stands between an email and
//   another word, that word may be redacted too, as an item of its own; an ending split as "o" + "rg" may leave
//   "rg"; a name whose words are joined only by soft hyphens (or others of `IN_WORD`), each later word starting in
//   lower case, does not read as the full name; a zero-width space where another known person's name has its space
//   ("Hans" + it + "peter Maier") reads as that person; in all capitals a soft hyphen (or another of `IN_WORD`)
//   where another known person's name has no space reads as that person.
// - Priority on overlap: email, IBAN, known phone, unknown phone, name.
// - Restore keeps the user's spelling where the reply echoes it (follow-up m5, owner ruling 2026-10-31). Every
//   spelling of a person still shares one placeholder, so the model's view is unchanged. A reply string equal to a
//   redaction this session produced comes back as that original, byte for byte; a placeholder with the same
//   context beside it as where the session put it ("MUERWALD said the budget is late" echoed inside a longer
//   sentence) gets the spelling written there; anything else, including a bare placeholder, gets the stored
//   spelling. The context rule and its bounds are in ai-people-redact-cache.ts.
// - Memory: the redaction cache and those echo records hold original text, so they are bounded per session
//   (RedactionCacheLimits) and only the WARM_SESSIONS most recently used sessions keep them (follow-up m3).

import { cleanPersonName, type PeopleDictionary } from "./ai-people-dictionary";
import { RedactionCache, type Occurrence } from "./ai-people-redact-cache";

export type RedactionCounts = { person: number; email: number; phone: number; iban: number };

export interface RedactionSession {
  redact(text: string): string;
  restore(text: string): string;
  /** Replacements made by this session so far, per kind (cumulative). */
  counts(): RedactionCounts;
}

type Kind = keyof RedactionCounts;

const LABEL: Record<Kind, string> = { person: "Person", email: "email", phone: "phone", iban: "IBAN" };
const KIND_BY_LABEL: Record<string, Kind> = { person: "person", email: "email", phone: "phone", iban: "iban" };
/** Case-insensitive: a model may write "[person 1]". */
const PLACEHOLDER = /\[(person|email|phone|iban) (\d+)\]/gi;
/** Placeholder-SHAPED: the exact form and the near misses a model may invent: "[Person1]", "[ person 12 ]",
 *  "[Person #3]", "[Person-3]", "[Person_3]", "(Person 3)", "{Person 3}" (follow-up m4). A matching bracket,
 *  parenthesis or brace pair is required, so prose such as "Person 3 of the team" never counts. The labels are
 *  never localised (`LABEL`), so there are no German forms to count. */
const LIKE_BODY = String.raw`\s*(?:person|email|phone|iban)\s*[#_-]?\s*\d+\s*`;
const PLACEHOLDER_LIKE = new RegExp(String.raw`\[${LIKE_BODY}\]|\(${LIKE_BODY}\)|\{${LIKE_BODY}\}`, "gi");

const MIN_TOKEN_LENGTH = 3;
const MIN_PHONE_DIGITS = 7;
const MIN_KNOWN_PHONE_DIGITS = 5;
const IBAN_MIN = 15;
const IBAN_MAX = 34;

/** Common English/German words (and name particles) that are also first or
 *  last names. A token on this list is never redacted ALONE; a full name that
 *  contains it still is. Keep it small: every entry is a name that leaks. */
const NAME_STOP_WORDS: ReadonlySet<string> = new Set([
  "mark", "may", "will", "ann", "april", "june", "august", "rose", "max", "frank", "bill", "art", "grant",
  "hope", "grace", "joy", "long", "young", "page", "wolf", "klein", "lange", "mai",
  "van", "von", "der", "den", "del", "die", "das", "the", "and", "und",
  // Review 4, M1: app vocabulary. RAG colours (EN, DE), month names and their
  // abbreviations (EN, DE), and "Rich" (rich text). Entries are FOLDED (grün -> gruen).
  "red", "amber", "green", "rot", "gelb", "gruen", "rich",
  "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
  "january", "february", "march", "july", "september", "october", "november", "december",
  "januar", "februar", "maerz", "maer", "juni", "juli", "oktober", "okt", "dezember", "dez",
]);

// --- folding -----------------------------------------------------------------

/** Folded per CLUSTER (a base char and its combining marks, composed to NFC), so
 *  "u" + U+0308 folds like "ü" (review 4, I1). Apostrophe variants fold to "'". */
const GERMAN_FOLD: Record<string, string> = {
  ä: "ae", ö: "oe", ü: "ue", ß: "ss", "’": "'", "‘": "'", "ʼ": "'", "′": "'",
};
const CLUSTER = /\P{M}\p{M}*|\p{M}+/gu;

function foldCluster(c: string): string {
  const lower = c.normalize("NFC").toLowerCase();
  return GERMAN_FOLD[lower] ?? lower.normalize("NFD").replace(/\p{M}+/gu, "");
}

/** Fold `text`; `map[i]` is the index in `text` of the CLUSTER folded char `i`
 *  came from, so a match always starts and ends on a cluster boundary of the
 *  original text and slicing it keeps the input byte-exact (NFD included). */
function foldWithMap(text: string): { folded: string; map: number[] } {
  let folded = "";
  const map: number[] = [];
  for (const m of text.matchAll(CLUSTER)) {
    const f = foldCluster(m[0]);
    folded += f;
    for (let k = 0; k < f.length; k++) map.push(m.index);
  }
  map.push(text.length);
  return { folded, map };
}

const fold = (s: string) => foldWithMap(s).folded;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normSpace = (s: string) => s.trim().replace(/\s+/g, " ");

// --- characters nobody sees ---------------------------------------------------

/** Characters that render as nothing: soft hyphen, zero-width characters, direction marks, variation selectors, tags. */
const HIDDEN = /\p{Default_Ignorable_Code_Point}/gu;
const HIDDEN_RUN = /\p{Default_Ignorable_Code_Point}+/gu;
const TYPOGRAPHIC_HYPHEN = /[\u2010\u2011]/g;
const HIDDEN_OR_TYPOGRAPHIC = /[\p{Default_Ignorable_Code_Point}\u2010\u2011]/u;
/** The hidden characters that belong INSIDE a word; any other (a zero-width space, a direction mark) more often
 *  stands between two. */
const IN_WORD = /^[\u00ad\u034f\u200c\u200d\u2060\ufe00-\ufe0f\u{e0000}-\u{e0fff}]$/u;

/** Every space character but the plain one. */
const TYPOGRAPHIC_SPACE = /(?! )\p{Zs}/u;
/** Each is one UTF-16 unit, as the plain space is, so every index stays the same. */
const plainSpaces = (s: string): string => s.replace(/\p{Zs}/gu, " ");

const unhide = (s: string): string => s.replace(HIDDEN, "");
/** The text as a reader sees it: no hidden characters, plain hyphens. */
const visible = (s: string): string => unhide(s).replace(TYPOGRAPHIC_HYPHEN, "-");
/** Hidden characters removed where they belong inside a word, a space where they do not. */
const spaced = (s: string): string => s.replace(HIDDEN, (c) => (IN_WORD.test(c) ? "" : " "));

/** A rewritten text; `at(i)` is the index in the original of `text[i]`. */
type View = { readonly text: string; readonly at: (i: number) => number };

/** One between a letter and its combining mark is always dropped, or the mark would lose its letter. */
function viewOf(original: string, hiddenAs: (c: string) => string): View {
  const parts: string[] = [];
  const map: number[] = [];
  let from = 0;
  const keepTo = (to: number) => {
    parts.push(original.slice(from, to));
    for (let i = from; i < to; i++) map.push(i);
  };
  for (const run of original.matchAll(HIDDEN_RUN)) {
    keepTo(run.index);
    from = run.index + run[0].length;
    if (/^\p{M}/u.test(original.slice(from, from + 2))) continue;
    let at = run.index;
    for (const c of run[0]) {
      const as = hiddenAs(c);
      parts.push(as);
      for (let k = 0; k < as.length; k++) map.push(at);
      at += c.length;
    }
  }
  keepTo(original.length);
  return { text: parts.join(""), at: (i) => map[i]! };
}

/** The LOOSE text: a hidden character that belongs inside a word is H, any other is Z, and both typographic hyphens
 *  are U+2011, so a loose pattern can allow them anywhere inside an item while a strict look-around still takes them
 *  for a boundary. */
const H = "\u00ad";
const Z = "\u200b";
const looseView = (original: string): View => {
  const v = viewOf(original, (c) => (IN_WORD.test(c) ? H : Z));
  return { ...v, text: v.text.replace(TYPOGRAPHIC_HYPHEN, "\u2011") };
};
/** `literal` with hidden characters allowed between any two of its characters. */
const looseLiteral = (literal: string): string =>
  [...literal].map((c) => (c === "-" ? "[-\\u2011]" : escapeRe(c))).join(`[${H}${Z}]*`);

// --- the person matcher -----------------------------------------------------

/** The alternatives a loose match can be, by what is left without anything between the letters. */
type AltLookup = ReadonlyMap<string, readonly string[]>;
/** `ungated`: folded one-word entries some dictionary spelling of which fails the case gate (R1). */
type NameMatcher = {
  readonly re: RegExp | null; readonly owner: ReadonlyMap<string, string>; readonly ungated: ReadonlySet<string>;
  /** Full names of two or more words, then every alternative, with hidden characters allowed anywhere. Built on first use. */
  readonly loose: () => { readonly full: RegExp | null; readonly all: RegExp | null; readonly altOf: AltLookup };
};
const NO_NAMES: NameMatcher = {
  re: null, owner: new Map(), ungated: new Set(), loose: () => ({ full: null, all: null, altOf: new Map() }),
};
/** An alternative with nothing between its letters: what a loose match is looked up by. */
const compact = (folded: string): string => folded.replace(/[\s\u00ad\u200b]+/g, "").replace(/\u2011/g, "-");

/** Whole words, the longest first. An optional German genitive "s" may follow, OUTSIDE the match, so it stays in the
 *  text (review 4, I1). */
function wordsRe(alternatives: readonly string[], source: (alternative: string) => string): RegExp | null {
  if (alternatives.length === 0) return null;
  const body = [...alternatives].sort((a, b) => b.length - a.length).map(source).join("|");
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${body})(?=s?(?![\\p{L}\\p{N}]))`, "gu");
}

/** How sure a word ends at a place. "unlikely": only `IN_WORD` characters before a lower-case letter, which is more
 *  often one word ("An" + soft hyphen + "lage"). "unsure": the same in a match without lower case, where a capital
 *  after them says nothing. */
type WordBreak = "space" | "likely" | "unsure" | "unlikely";

/** Where the words of a loose match can end, counted in folded letters. */
function wordBreaks(spelling: string): ReadonlyMap<number, WordBreak> {
  const breaks = new Map<number, WordBreak>();
  // "GROß": the sharp s often stays as it is in capitals.
  const capitals = !/\p{Ll}/u.test(spelling.replace(/ß/g, "")) && /\p{Lu}/u.test(spelling);
  let letters = 0;
  let from = 0;
  for (const run of spelling.matchAll(/[\s\u00ad\u200b]+/g)) {
    letters += fold(spelling.slice(from, run.index)).length;
    from = run.index + run[0].length;
    const next = spelling.slice(from, from + 2);
    breaks.set(letters, /\s/.test(run[0]) ? "space" : run[0].includes(Z) ? "likely"
      : /^\p{Ll}/u.test(next) ? "unlikely" : capitals ? "unsure" : "likely");
  }
  return breaks;
}

/** Which alternative a loose match is, if any. Several can have the same letters ("Hanspeter Maier", "Hans Peter
 *  Maier"), so the word breaks decide: all of its own must be in the match, not all of them unlikely, and no space of
 *  the match may be left over. Of those the one with the most likely breaks and the fewest others wins. */
function altFor(match: string, spelling: string, altOf: AltLookup): string | undefined {
  const breaks = wordBreaks(spelling);
  const spaces = [...breaks.values()].filter((b) => b === "space").length;
  let best: { readonly alt: string; readonly score: number } | undefined;
  for (const alt of altOf.get(compact(match)) ?? []) {
    let end = 0;
    const own = alt.split(" ").slice(0, -1).map((word) => breaks.get((end += word.length)));
    if (own.includes(undefined) || own.filter((b) => b === "space").length < spaces) continue;
    if (own.length > 0 && own.every((b) => b === "unlikely")) continue;
    const score = own.reduce((sum, b) => sum + (b === "unlikely" || b === "unsure" ? -1 : 1), 0);
    if (best === undefined || score > best.score) best = { alt, score };
  }
  return best?.alt;
}

function looseNames(owner: ReadonlyMap<string, string>): ReturnType<NameMatcher["loose"]> {
  const alts = [...owner.keys()];
  const source = (alt: string) => alt.split(" ").map(looseLiteral).join(`[\\s${H}${Z}]+`);
  const altOf = new Map<string, string[]>();
  for (const a of alts) altOf.set(compact(a), [...(altOf.get(compact(a)) ?? []), a]);
  return {
    full: wordsRe(alts.filter((a) => a.includes(" ")), source),
    all: wordsRe(alts, source),
    altOf,
  };
}

/** The placeholder key of a lone token of a multi-word person (R2). */
const tokenKey = (person: string, token: string): string => `${person}\u0000${token}`;
/** The `person` of a lone token several people share (S1). Never a person key: a cleaned name has a letter in every token. */
const SHARED_TOKEN_OWNER = "*";

/** Person key = folded full name; a lone token's key is `tokenKey`. `canonical` maps each key to the first
 *  spelling seen (for a token: that token as the full name's first spelling writes it). */
function buildNameMatcher(names: readonly string[], canonical: Map<string, string>): NameMatcher {
  const multi = new Map<string, string[]>(); // person key -> folded tokens
  const singles: string[] = [];
  const ungated = new Set<string>();
  for (const { name, key } of names.flatMap((raw) => {
    const name = cleanPersonName(raw);
    if (name === null) return [];
    // A hidden character in the stored spelling may split a word or separate two: match both.
    return [...new Set([visible(name), visible(spaced(name))])].map((v) => ({ name, key: normSpace(fold(v)) }));
  })) {
    if (!key) continue;
    if (!canonical.has(key)) canonical.set(key, name);
    if (key.includes(" ")) multi.set(key, key.split(" "));
    else {
      singles.push(key);
      if (!looksLikeAName(name)) ungated.add(key);
    }
  }
  const tokenOwners = new Map<string, Set<string>>();
  for (const [key, tokens] of multi) {
    const stored = (canonical.get(key) ?? key).split(" ");
    // A stored name whose words only a hidden character separates has its words here too.
    const spelled = stored.length === tokens.length ? stored : visible(spaced(canonical.get(key) ?? key)).split(" ");
    tokens.forEach((t, i) => {
      tokenOwners.set(t, (tokenOwners.get(t) ?? new Set()).add(key));
      const k = tokenKey(key, t);
      if (!canonical.has(k)) canonical.set(k, spelled.length === tokens.length ? spelled[i]! : t);
    });
  }
  const owner = new Map<string, string>(); // folded alternative -> person key
  for (const key of multi.keys()) owner.set(key, key);
  // A one-word entry is a full known name: that token of the one multi-word person
  // it is a token of (its own placeholder, R2), else a person of its own. Never
  // stop-listed (F1).
  for (const single of new Set(singles)) {
    const owners = tokenOwners.get(single);
    owner.set(single, owners && owners.size === 1 ? tokenKey([...owners][0]!, single) : single);
  }
  for (const [token, owners] of tokenOwners) {
    if ([...token].length < MIN_TOKEN_LENGTH || NAME_STOP_WORDS.has(token)) continue;
    if (!/\p{L}/u.test(token) || owner.has(token)) continue;
    const [first] = owners;
    if (owners.size === 1) {
      owner.set(token, tokenKey(first!, token));
      continue;
    }
    // Review 5, S1: shared by several people. One placeholder for the token alone, restoring the first owner's spelling.
    const shared = tokenKey(SHARED_TOKEN_OWNER, token);
    if (!canonical.has(shared)) canonical.set(shared, canonical.get(tokenKey(first!, token)) ?? token);
    owner.set(token, shared);
  }
  if (owner.size === 0) return NO_NAMES;
  const re = wordsRe([...owner.keys()], (alt) => alt.split(" ").map(escapeRe).join("\\s+"));
  let loose: ReturnType<NameMatcher["loose"]> | undefined;
  return { re, owner, ungated, loose: () => (loose ??= looseNames(owner)) };
}

// --- pattern kinds ------------------------------------------------------------

const EMAIL_RE = /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![A-Za-z0-9-])/g;
const IBAN_RE = /(?<![A-Za-z0-9])[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?(?![A-Za-z0-9])/g;
/** A date where a phone could start, but not the first pairs of a French number (five pairs, one separator). */
const NO_DATE = String.raw`(?!\(?(?!0[1-9]([.\-])\d\d(?:\1\d\d){3}(?![.\-]?\d))\d{1,2}[./-]\d{1,2}[./-]\d{2,4}(?!\d))`;
const PHONE_RE = new RegExp(String.raw`(?<![\w+\-./(])${NO_DATE}\(?(?:\+[1-9]|00[1-9]|0[1-9])[\d \-./()]*\d(?!\d)`, "g");
/** Every IBAN-shaped run, also one that starts inside another: a match is empty, the run is its group. */
const EVERY_IBAN_RE = new RegExp(`(?=(${IBAN_RE.source}))`, "g");
const PHONE_SEP = "[\\s\\-./()]*";
// The same patterns over the LOOSE text (`looseView`). ★ None may START on a hidden character it could also have
// taken from the left: a long run of them would then be scanned once per character.
const LOOSE_EMAIL_RE = /(?<![A-Za-z0-9._%+\-\u00ad\u200b\u2011])[A-Za-z0-9._%+\-\u00ad\u200b\u2011]+@[A-Za-z0-9\-\u00ad\u200b\u2011]+(?:\.[A-Za-z0-9\-\u00ad\u200b\u2011]+)*\.[\u00ad\u200b]*[A-Za-z](?:[\u00ad\u200b]*[A-Za-z])+(?![A-Za-z0-9-])/g;
const LOOSE_IBAN_RE = /(?<![A-Za-z0-9])[A-Z][\u00ad\u200b]*[A-Z][\u00ad\u200b]*\d[\u00ad\u200b]*\d(?:[ \u00ad\u200b]*[A-Z0-9]){11,30}/g;
/** `NO_DATE` with hidden characters allowed between any two of its characters, and U+2011 for a hyphen. */
const LOOSE_NO_DATE = (() => {
  const h = String.raw`[\u00ad\u200b]*`;
  const d = String.raw`${h}\d`;
  const sep = String.raw`${h}[./\-\u2011]`;
  const french = String.raw`0${h}[1-9](?:(?:${h}\.${d}${d}){4}|(?:${h}[\-\u2011]${d}${d}){4})(?!(?:${h}[.\-\u2011])?${d})`;
  return String.raw`(?!(?:\(${h})?(?!${french})\d(?:${d})?${sep}${d}(?:${d})?${sep}${d}${d}(?:${d}){0,2}(?!${d}))`;
})();
const LOOSE_PHONE_RE = new RegExp(String.raw`(?<![\w+\-./(])${LOOSE_NO_DATE}(?:\([\u00ad\u200b]*)?(?:\+[\u00ad\u200b]*[1-9]|0[\u00ad\u200b]*0[\u00ad\u200b]*[1-9]|0[\u00ad\u200b]*[1-9])[\d \-./()\u00ad\u200b\u2011]*\d(?!\d)`, "g");
const LOOSE_PHONE_SEP = "[\\s\\-./()\\u00ad\\u200b\\u2011]*";

const digitsOf = (s: string) => s.replace(/\D/g, "");
const phoneKey = (s: string) => (s.trim().replace(/^\(/, "").startsWith("+") ? "+" : "") + digitsOf(s);

function ibanValid(raw: string): boolean {
  const s = raw.replace(/ /g, "");
  if (s.length < IBAN_MIN || s.length > IBAN_MAX) return false;
  const moved = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (const c of moved) {
    const v = c >= "A" && c <= "Z" ? String(c.charCodeAt(0) - 55) : c;
    for (const d of v) rem = (rem * 10 + Number(d)) % 97;
  }
  return rem === 1;
}

/** The longest valid IBAN prefix of a match, dropping trailing space groups. */
function validIbanPrefix(match: string): string | null {
  let cur = match;
  for (;;) {
    if (ibanValid(cur)) return cur;
    const cut = cur.lastIndexOf(" ");
    if (cut < 0) return null;
    cur = cur.slice(0, cut);
  }
}

/** The longest checksum-valid IBAN at every place of the loose text one can start; two may overlap. */
function* looseIbans(text: string): Generator<{ start: number; end: number }> {
  const re = new RegExp(LOOSE_IBAN_RE);
  for (let m = re.exec(text); m; m = re.exec(text)) {
    // Only after a letter or digit, and only where the next one does not follow directly.
    const ends = [...m[0].matchAll(/[A-Z0-9]/g)].map((c) => c.index + 1);
    const compacted = m[0].replace(/[ \u00ad\u200b]/g, "");
    const count = ends.findLastIndex((e, i) => !/[A-Za-z0-9]/.test(text[m.index + e] ?? "") && ibanValid(compacted.slice(0, i + 1)));
    if (count >= 0) yield { start: m.index, end: m.index + ends[count]! };
    // On from the next place one could start: another may stand inside this run, whether it failed or passed by chance.
    re.lastIndex = m.index + 1;
  }
}

/** The case gate for a lone word: capitalised, or all upper case. */
function looksLikeAName(word: string): boolean {
  const first = word.match(/\p{L}/u)?.[0] ?? "";
  if (first !== first.toLowerCase()) return true;
  return word === word.toUpperCase() && word !== word.toLowerCase();
}

function phoneAccepted(match: string): boolean {
  return digitsOf(match).length >= MIN_PHONE_DIGITS;
}

// --- the session --------------------------------------------------------------

type Span = { start: number; end: number; kind: Kind; key: string; spelling: string };

const KINDS: readonly Kind[] = ["person", "email", "phone", "iban"];
/** A redaction cache's bounds (S4): entries, and characters held (original plus redaction). */
export type RedactionCacheLimits = { readonly entries: number; readonly chars: number };
const DEFAULT_CACHE_LIMITS: RedactionCacheLimits = { entries: 4096, chars: 8_000_000 };

/** `accepted` (sorted, disjoint) plus every span of `batch` that overlaps none of it; earlier batches win.
 *  `batch` must be sorted by start and disjoint, as one pattern's matches are. One pass per batch (review 5,
 *  S4): checking each candidate against every accepted span made one long string quadratic. A span that only
 *  TOUCHES an accepted one (ends where it starts, or starts where it ends) does not overlap it and is kept, as the
 *  old per-candidate check kept it; exported for the equivalence test that pins this against that check. */
export function mergeBatch(accepted: readonly Span[], batch: readonly Span[]): readonly Span[] {
  if (batch.length === 0) return accepted;
  const out: Span[] = [];
  let i = 0;
  for (const c of batch) {
    if (c.end <= c.start) continue;
    while (i < accepted.length && accepted[i]!.end <= c.start) out.push(accepted[i++]!);
    if (i < accepted.length && accepted[i]!.start < c.end) continue;
    out.push(c);
  }
  while (i < accepted.length) out.push(accepted[i++]!);
  return out;
}

const WORDY = /[\p{L}\p{N}]/u;
/** The part of every span in `batch` that `accepted` does not cover. A part of a span is an item of its own: it restores as the text it replaced, never as the whole item.
 *  `batch` is sorted by start; where two of its spans overlap, the first has the text they share. */
function uncovered(accepted: readonly Span[], batch: readonly Span[], original: string): readonly Span[] {
  const added: Span[] = [];
  let i = 0;
  let done = 0;
  for (const c of batch) {
    if (c.end <= done) continue;
    let from = Math.max(c.start, done);
    done = c.end;
    while (i < accepted.length && accepted[i]!.end <= from) i++;
    const add = (to: number) => {
      if (from === c.start && to === c.end) return void added.push(c);
      let start = from;
      let end = to;
      // "+" and "(" stay: without its "+" a leftover phone is not recognised as one.
      while (start < end && !/[+(]/.test(original[start]!) && !WORDY.test(original[start]!) && !isSurrogate(original, start)) start++;
      while (end > start && !WORDY.test(original[end - 1]!) && !isSurrogate(original, end - 1)) end--;
      if (start === end) return;
      const spelling = original.slice(start, end);
      added.push({ start, end, kind: c.kind, key: `\u0000${visible(spelling)}`, spelling });
    };
    for (let k = i; k < accepted.length && accepted[k]!.start < c.end; k++) {
      if (accepted[k]!.start > from) add(accepted[k]!.start);
      from = Math.max(from, accepted[k]!.end);
    }
    if (from < c.end) add(c.end);
  }
  return added;
}
/** `accepted` plus what it does not cover of `batch`, so nothing either has found is left out. */
function addUncovered(accepted: readonly Span[], batch: readonly Span[], original: string): readonly Span[] {
  const added = uncovered(accepted, batch, original);
  return added.length === 0 ? accepted : [...accepted, ...added].sort((a, b) => a.start - b.start);
}
/** The last span of `list` overlapping each asked one. Both sorted and disjoint, so one walk over `list` serves all. */
function lastOverlap(list: readonly Span[]): (asked: Span) => Span | undefined {
  let i = 0;
  return (asked) => {
    while (i < list.length && list[i]!.start < asked.end) i++;
    const last = list[i - 1];
    return last !== undefined && last.end > asked.start ? last : undefined;
  };
}
const isSurrogate = (s: string, i: number): boolean => (s.charCodeAt(i) & 0xf800) === 0xd800;

class Session implements RedactionSession {
  private signature = "";
  private names: NameMatcher = NO_NAMES;
  private knownPhones: { re: RegExp; loose: RegExp; key: string }[] = [];
  /** The dictionary's emails over the loose text. */
  private looseEmails: RegExp | null = null;
  /** dictionary key -> dictionary spelling, per kind (emails/phones/persons). */
  private readonly canonical: Record<Kind, Map<string, string>> = {
    person: new Map(), email: new Map(), phone: new Map(), iban: new Map(),
  };
  private readonly numberOf: Record<Kind, Map<string, number>> = {
    person: new Map(), email: new Map(), phone: new Map(), iban: new Map(),
  };
  private readonly restoreTo: Record<Kind, Map<number, string>> = {
    person: new Map(), email: new Map(), phone: new Map(), iban: new Map(),
  };
  private readonly tally: RedactionCounts = { person: 0, email: 0, phone: 0, iban: 0 };
  /** Review 5, S4: original string -> its redaction and the replacements it made, plus the echo records (m5).
   *  Memory only, like the mapping; cleared whenever the dictionary changes, since that changes what a string
   *  redacts to. */
  private readonly cache: RedactionCache<RedactionCounts>;

  constructor(limits: RedactionCacheLimits = DEFAULT_CACHE_LIMITS) {
    this.cache = new RedactionCache(limits);
  }

  /** Absorb the dictionaries (union). Numbering already issued never changes. */
  setDictionaries(dicts: readonly PeopleDictionary[]): void {
    const names = dicts.flatMap((d) => d.names);
    const emails = dicts.flatMap((d) => d.emails);
    const phones = dicts.flatMap((d) => d.phones);
    const signature = JSON.stringify([names, emails, phones]);
    if (signature === this.signature) return;
    this.signature = signature;
    this.cache.clear();
    this.names = buildNameMatcher(names, this.canonical.person);
    for (const e of emails) {
      const key = visible(e.trim()).toLowerCase();
      if (!this.canonical.email.has(key)) this.canonical.email.set(key, e.trim());
    }
    const addresses = [...new Set(emails.map((e) => visible(e.trim()).toLowerCase()))].filter(Boolean).sort((a, b) => b.length - a.length);
    this.looseEmails = addresses.length === 0 ? null
      : new RegExp(`(?<![A-Za-z0-9._%+-])(?:${addresses.map(looseLiteral).join("|")})(?!\\.?[A-Za-z0-9-])`, "gi");
    this.knownPhones = [];
    for (const p of phones.map(visible)) {
      const digits = digitsOf(p);
      if (digits.length < MIN_KNOWN_PHONE_DIGITS) continue;
      const key = phoneKey(p);
      if (!this.canonical.phone.has(key)) this.canonical.phone.set(key, p.trim());
      const re = (sep: string, afterPlus: string) => {
        const plus = key.startsWith("+") ? `(?:\\+${afterPlus})?` : "";
        return new RegExp(`(?<![\\d+])${plus}${[...digits].join(sep)}(?!\\d)`, "g");
      };
      this.knownPhones.push({ re: re(PHONE_SEP, "\\s*"), loose: re(LOOSE_PHONE_SEP, `[\\s${H}${Z}]*`), key });
    }
  }

  /** Review 5, S4: a cached string is not matched again, but its replacements are COUNTED again, so `counts()`
   *  (and the per-send `ai.peopleRedacted` diag, a before/after difference of it) reads the same with or
   *  without the cache: the replacements in the body sent, not the work done. */
  redact(text: string): string {
    const hit = this.cache.get(text);
    if (hit) {
      for (const kind of KINDS) this.tally[kind] += hit.data[kind];
      return hit.out;
    }
    const before = this.counts();
    const { out, occurrences } = this.render(text, this.spansOf(text));
    const after = this.counts();
    const counts = { person: after.person - before.person, email: after.email - before.email, phone: after.phone - before.phone, iban: after.iban - before.iban };
    this.cache.set(text, out, counts, occurrences);
    return out;
  }

  /** Every span to replace, sorted and disjoint. */
  private spansOf(text: string): readonly Span[] {
    const read = (t: string) => (HIDDEN_OR_TYPOGRAPHIC.test(t) ? this.readingsOf(t) : this.strictSpans(t));
    if (!TYPOGRAPHIC_SPACE.test(text)) return read(text);
    // ★ Two WHOLE readings, never plain spaces inside one of the patterns: only then is nothing the text as written
    // shows ever lost, whichever pattern finds it.
    const plain = read(plainSpaces(text)).map((s) => ({ ...s, spelling: text.slice(s.start, s.end) }));
    return addUncovered(plain, read(text), text);
  }

  /** A text with hidden characters or typographic hyphens, read four ways. Each reading adds what the ones before it
   *  left uncovered, the most certain first: it decides which placeholder an item gets, never whether it is redacted. */
  private readingsOf(original: string): readonly Span[] {
    const hidden = (c: string | undefined) => c === H || c === Z;
    const onto = (v: View, spans: readonly Span[]): Span[] => spans.map((s) => {
      // A match never takes a hidden character at its edge with it.
      let from = s.start;
      let to = s.end;
      while (from < to && hidden(v.text[from])) from++;
      while (to > from && hidden(v.text[to - 1])) to--;
      const start = v.at(from);
      const end = v.at(to - 1) + 1;
      return { ...s, start, end, spelling: original.slice(start, end) };
    });
    const loose = looseView(original);
    let spans: readonly Span[] = [];
    const add = (batch: readonly Span[]) => {
      spans = addUncovered(spans, batch, original);
    };
    const looseSpan = (m: { start: number; end: number }, kind: Kind, key?: string): Span => {
      const spelling = loose.text.slice(m.start, m.end);
      return { ...m, kind, key: key ?? visible(spelling).toLowerCase(), spelling };
    };
    const looseAll = (re: RegExp | null) =>
      re ? [...loose.text.matchAll(re)].map((m) => ({ start: m.index, end: m.index + m[0].length })) : [];

    // 1. The most certain: a full name, email or phone the project knows, and an IBAN with a valid checksum.
    const { full, all, altOf } = this.names.loose();
    const known = onto(loose, looseAll(this.looseEmails).map((m) => looseSpan(m, "email")));
    add(known);
    add(onto(loose, [...looseIbans(loose.text)].map((m) => ({ ...looseSpan(m, "iban"), key: visible(loose.text.slice(m.start, m.end)).replace(/ /g, "") }))));
    for (const { loose: re, key } of this.knownPhones) add(onto(loose, looseAll(re).map((m) => looseSpan(m, "phone", key))));
    add(onto(loose, this.nameSpans(loose.text, full, altOf)));
    // 2. The likely reading: a soft hyphen is inside a word, a zero-width space stands between two.
    const likely = viewOf(original, (c) => (IN_WORD.test(c) ? "" : " "));
    add(onto(likely, this.strictSpans(likely.text)));
    // 3. The text as it is.
    add(this.strictSpans(original));
    // 4. Anything split by a hidden character that no reading above put together. An email found here can only have
    //    a neighbour glued to it when a known one is inside. What follows an email already found is the next word,
    //    unless it has a dot: then it is the rest of the domain.
    const lastKnown = lastOverlap(known);
    const lastFound = lastOverlap(spans.filter((s) => s.kind === "email"));
    add(onto(loose, looseAll(LOOSE_EMAIL_RE).map((m) => looseSpan(m, "email"))).flatMap((e) => {
      if (lastKnown(e) !== undefined) return [];
      const last = lastFound(e);
      return last === undefined || original.slice(last.end, e.end).includes(".") ? [e] : [{ ...e, end: last.end }];
    }));
    add(onto(loose, looseAll(LOOSE_PHONE_RE).map((m) => looseSpan(m, "phone")).filter((s) => phoneAccepted(visible(s.spelling)))
      .map((s) => ({ ...s, key: phoneKey(visible(s.spelling)) }))));
    add(onto(loose, this.nameSpans(loose.text, all, altOf)));
    return spans;
  }

  /** The rules in the header, over a text as it is. Kinds are taken in priority order; one batch per pattern. */
  private strictSpans(text: string): readonly Span[] {
    const at = (m: RegExpExecArray) => ({ start: m.index, end: m.index + m[0].length, spelling: m[0] });
    const ibanAt = (start: number, run: string): Span[] => {
      const iban = validIbanPrefix(run);
      return iban ? [{ start, end: start + iban.length, kind: "iban", key: iban.replace(/ /g, ""), spelling: iban }] : [];
    };
    const phonesIn = (s: string, from: number): Span[] => [...s.matchAll(PHONE_RE)].filter((m) => phoneAccepted(m[0]))
      .map((m) => ({ start: from + m.index, end: from + m.index + m[0].length, kind: "phone", key: phoneKey(m[0]), spelling: m[0] }));

    const emails = mergeBatch([], [...text.matchAll(EMAIL_RE)].map((m) => ({ ...at(m), kind: "email" as const, key: m[0].toLowerCase() })));
    let known: readonly Span[] = [];
    for (const { re, key } of this.knownPhones) {
      known = mergeBatch(known, [...text.matchAll(re)].map((m) => ({ ...at(m), kind: "phone" as const, key })));
    }
    // The phone pattern runs on through an IBAN or a known phone beside it. What is left of its match is read again on
    // its own: another phone is one, an amount or a date is not.
    const ibans = [...text.matchAll(EVERY_IBAN_RE)].flatMap((m) => ibanAt(m.index, m[1]!));
    const certain = addUncovered(addUncovered(emails, ibans, text), known, text);
    const phones = uncovered(certain, phonesIn(text, 0), text).flatMap((p) => phonesIn(p.spelling, p.start));

    return addUncovered(addUncovered(certain, phones, text), this.nameSpans(text, this.names.re), text);
  }

  /** `altOf`: `text` is the loose text, and a match is looked up without what stands between its letters. */
  private nameSpans(text: string, re: RegExp | null, altOf?: AltLookup): Span[] {
    if (!re) return [];
    const spans: Span[] = [];
    const { folded, map } = foldWithMap(text);
    for (const m of folded.matchAll(re)) {
      const start = map[m.index];
      // The match must end on a cluster boundary: the genitive look-ahead lets an
      // "s" follow, which could be the second half of one folded ß ("hanss").
      const after = m.index + m[0].length;
      if (map[after] === map[after - 1]) continue;
      const end = map[after];
      const spelling = text.slice(start, end);
      const alt = altOf ? altFor(m[0], spelling, altOf) : normSpace(m[0]);
      const person = alt === undefined ? undefined : this.names.owner.get(alt);
      if (alt === undefined || person === undefined) continue;
      if (!alt.includes(" ") && !this.names.ungated.has(alt) && !looksLikeAName(spelling)) continue;
      spans.push({ start, end, kind: "person", key: person, spelling });
    }
    return spans;
  }

  /** The redaction, and where each issued placeholder sits in it with the spelling it replaced (m5). */
  private render(text: string, spans: readonly Span[]): { out: string; occurrences: Occurrence[] } {
    let out = "";
    let at = 0;
    const occurrences: Occurrence[] = [];
    for (const s of spans) {
      out += text.slice(at, s.start);
      const placeholder = this.placeholder(s);
      occurrences.push({ at: out.length, end: out.length + placeholder.length, token: placeholder.slice(1, -1).toLowerCase(), spelling: s.spelling });
      out += placeholder;
      at = s.end;
    }
    return { out: out + text.slice(at), occurrences };
  }

  private placeholder(s: Span): string {
    const { kind } = s;
    let n = this.numberOf[kind].get(s.key);
    if (n === undefined) {
      n = this.numberOf[kind].size + 1;
      this.numberOf[kind].set(s.key, n);
      this.restoreTo[kind].set(n, this.canonical[kind].get(s.key) ?? visible(s.spelling));
    }
    this.tally[kind] += 1;
    return `[${LABEL[kind]} ${n}]`;
  }

  /** Follow-up m5: a whole string this session redacted comes back exactly as it was; otherwise each issued
   *  placeholder gets the spelling recorded at that spot (`RedactionCache.spellingAt`), else the stored one. */
  restore(text: string): string {
    const echoed = this.cache.original(text);
    if (echoed !== undefined) return echoed;
    return text.replace(PLACEHOLDER, (whole, label: string, num: string, at: number) => {
      const kind = KIND_BY_LABEL[label.toLowerCase()];
      const stored = this.restoreTo[kind].get(Number(num));
      if (stored === undefined) return whole;
      return this.cache.spellingAt(text, at, at + whole.length, `${LABEL[kind].toLowerCase()} ${Number(num)}`) ?? stored;
    });
  }

  counts(): RedactionCounts {
    return { ...this.tally };
  }

  /** Follow-up m3: drop the cache (it holds original text). The placeholder maps stay, so a reply still restores. */
  dropCache(): void {
    this.cache.clear();
  }

  cacheUse(): { entries: number; chars: number } {
    return this.cache.use();
  }
}

/** Browser-session memo: one session per sorted project-key list, least recently asked for first. Never persisted.
 *  Follow-up m3: each session's cache may hold up to its character bound of original text with real names in it, so
 *  only the WARM_SESSIONS most recently asked-for sessions keep one; an older session drops its cache and keeps its
 *  placeholder maps (small: one entry per person, email, phone or IBAN it has replaced), so a reply to a request it
 *  redacted still restores, and its numbering stays stable if it is asked for again. A cold session a caller still
 *  holds (a reply in flight) may cache again until the next call here drops it. */
const sessions = new Map<string, Session>();
const WARM_SESSIONS = 8;

/** The session for these projects, its dictionary the union of `dicts`.
 *  Placeholders already issued stay stable as the dictionaries grow. */
export function redactionSessionFor(projectKeys: readonly string[], dicts: readonly PeopleDictionary[]): RedactionSession {
  const id = JSON.stringify([...projectKeys].sort());
  const s = sessions.get(id) ?? new Session();
  sessions.delete(id);
  sessions.set(id, s); // now the most recently asked for
  let cold = sessions.size - WARM_SESSIONS;
  for (const old of sessions.values()) {
    if (cold-- <= 0) break;
    old.dropCache();
  }
  s.setDictionaries(dicts);
  return s;
}

/** A session outside the per-project memo, with its own cache bounds (tests). */
export function createRedactionSession(dicts: readonly PeopleDictionary[], limits?: RedactionCacheLimits): RedactionSession {
  const s = new Session(limits);
  s.setDictionaries(dicts);
  return s;
}

/** What a session's redaction cache holds: entries, and characters (original plus redaction). */
export function redactionCacheUse(s: RedactionSession): { entries: number; chars: number } {
  return s instanceof Session ? s.cacheUse() : { entries: 0, chars: 0 };
}

// --- JSON request/response bodies -------------------------------------------

/** String values that are protocol or opaque blobs, never content. */
const PROTOCOL_KEYS: ReadonlySet<string> = new Set([
  "model", "role", "type", "id", "tool_use_id", "media_type", "signature", "stop_reason",
]);

function isProtocolString(key: string, owner: Record<string, unknown>): boolean {
  if (PROTOCOL_KEYS.has(key)) return true;
  // A tool's own name (tool_use / server_tool_use block, tool_choice) — NOT a
  // `name` inside a tool INPUT, which is data the model wrote.
  // A base64 source's `data` is opaque bytes (an image or a PDF): a refusing
  // protection never walks one (`hasUnredactableContent`), and the unforced
  // create-project wizard sends them through a pattern-only session, where an
  // IBAN- or phone-shaped run inside the base64 would corrupt the file (review 3,
  // R3). A plain-text document's `data` IS readable text and is redacted;
  // `redacted_thinking` is passed whole by `redactValue`.
  if (key === "data" && owner.type === "base64") return true;
  return key === "name" && (owner.type === "tool_use" || owner.type === "server_tool_use" || owner.type === "tool");
}

/** Every string redacted, KEYS included, whatever its key: a tool `input` is data
 *  the model wrote, and the transport restores real names into it, so a
 *  protocol-named key there (`role`, `type`, `id`, `data`…) is content too.
 *  Review 3, R7: `restoreJsonText` restores the raw reply text, so a placeholder
 *  the model used as an object key comes back as a real name and rides in the
 *  history; redacting keys here keeps it from leaving on the next send. No tool
 *  schema keys an object by person today (keys are ids, months, milestone ids). */
function redactAll(v: unknown, s: RedactionSession): unknown {
  if (typeof v === "string") return s.redact(v);
  if (Array.isArray(v)) return v.map((x) => redactAll(x, s));
  if (v === null || typeof v !== "object") return v;
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[s.redact(k)] = redactAll(x, s);
  return out;
}

/** `top`: the request body itself, whose `tools` definitions pass untouched. */
function redactValue(v: unknown, s: RedactionSession, top = false): unknown {
  if (typeof v === "string") return s.redact(v);
  if (Array.isArray(v)) return v.map((x) => redactValue(x, s));
  if (v === null || typeof v !== "object") return v;
  const owner = v as Record<string, unknown>;
  if (owner.type === "redacted_thinking") return owner; // opaque, and the API verifies it
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(owner)) {
    const keep = (top && k === "tools") || (typeof x === "string" && isProtocolString(k, owner));
    out[k] = keep ? x : k === "input" ? redactAll(x, s) : redactValue(x, s);
  }
  return out;
}

/** Redact every string VALUE of a JSON request body, and the keys inside a tool
 *  `input` (R7); other keys (protocol or app-authored), protocol strings, opaque
 *  blobs and the top-level `tools` definitions (app-authored, no project data) stay. A body that is not JSON is redacted as plain text, never sent raw. */
export function redactJsonBody(body: string, s: RedactionSession): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return s.redact(body);
  }
  return JSON.stringify(redactValue(parsed, s, true));
}

/** Review 5, S5: how many placeholder-shaped tokens in `text` this session cannot restore — one it never issued
 *  ("[Person 12]") or a near-miss form ("[Person1]"). `restore` leaves them as written, so the caller can record
 *  that a reply carried one; the count is the only thing it learns, never the text. */
export function countUnrestoredPlaceholders(text: string, s: RedactionSession): number {
  let n = 0;
  for (const m of text.matchAll(PLACEHOLDER_LIKE)) if (s.restore(m[0]) === m[0]) n += 1;
  return n;
}

/** A JSON string literal (one line: JSON escapes every newline inside a string), or a bare placeholder. */
const JSON_STRING_OR_PLACEHOLDER = new RegExp(String.raw`"(?:[^"\\\n]|\\.)*"|${PLACEHOLDER.source}`, "gi");

/** A placeholder restored outside a decoded string: no context, so the stored spelling, JSON-escaped. */
function restoreBare(text: string, s: RedactionSession): string {
  return text.replace(PLACEHOLDER, (whole) => {
    const restored = s.restore(whole);
    return restored === whole ? whole : JSON.stringify(restored).slice(1, -1);
  });
}

/** Restore placeholders inside JSON (or SSE) text so the text stays valid. Each JSON string is decoded and restored
 *  as one value (follow-up m5), so a whole echoed value and an echoed spot keep the user's spelling; a string that
 *  changes is written back with `JSON.stringify` (an equivalent escaping, not always the same bytes), one that does
 *  not change keeps its bytes. A string that does not decode, and a placeholder outside any string, get the stored
 *  spelling, as before m5. Unknown placeholders are untouched. A tool input streamed as `partial_json` is decoded
 *  one level only, so its spots get the stored spelling unless a delta carries enough context. */
export function restoreJsonText(text: string, s: RedactionSession): string {
  return text.replace(JSON_STRING_OR_PLACEHOLDER, (token) => {
    if (!token.startsWith('"')) return restoreBare(token, s);
    let value: unknown;
    try {
      value = JSON.parse(token);
    } catch {
      return restoreBare(token, s);
    }
    if (typeof value !== "string") return restoreBare(token, s);
    const restored = s.restore(value);
    return restored === value ? token : JSON.stringify(restored);
  });
}
