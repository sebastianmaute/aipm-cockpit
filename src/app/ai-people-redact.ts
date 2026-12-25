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
//   separators; date-shaped matches are rejected. A KNOWN phone is matched by
//   its digit sequence with any of those separators.
// - Characters nobody sees (a soft hyphen, a zero-width space, a direction mark) never hide a match: every rule
//   above runs on the VIEWS of the text (`viewsOf`) and a match maps back onto the original, so text outside a
//   match keeps its bytes. The typographic hyphens U+2010 and U+2011 count as "-".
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
const TYPOGRAPHIC_HYPHEN = /[\u2010\u2011]/g;
const HIDDEN_OR_TYPOGRAPHIC = /[\p{Default_Ignorable_Code_Point}\u2010\u2011]/u;

/** The text as a reader sees it: no hidden characters, plain hyphens. */
const visible = (s: string): string => s.replace(HIDDEN, "").replace(TYPOGRAPHIC_HYPHEN, "-");

/** What the patterns run on. `at(i)` is the index in the original text of `text[i]`. */
type View = { readonly text: string; readonly at: (i: number) => number };

function viewWith(original: string, hiddenAs: "" | " "): View {
  let text = "";
  const map: number[] = [];
  const keep = (from: number, to: number) => {
    text += original.slice(from, to);
    for (let i = from; i < to; i++) map.push(i);
  };
  let from = 0;
  for (const m of original.matchAll(HIDDEN)) {
    keep(from, m.index);
    if (hiddenAs) {
      text += hiddenAs;
      map.push(m.index);
    }
    from = m.index + m[0].length;
  }
  keep(from, original.length);
  return { text: text.replace(TYPOGRAPHIC_HYPHEN, "-"), at: (i) => map[i]! };
}

/** Two readings when the text has such characters: with them gone ("Brand" + soft hyphen + "vik" is one word), then
 *  with each as a space (a zero-width space may be all that separates two words). Any other text is its own view. */
function viewsOf(original: string): readonly View[] {
  if (!HIDDEN_OR_TYPOGRAPHIC.test(original)) return [{ text: original, at: (i) => i }];
  return [viewWith(original, ""), viewWith(original, " ")];
}

// --- the person matcher -----------------------------------------------------

/** `ungated`: folded one-word entries some dictionary spelling of which fails the case gate (R1). */
type NameMatcher = { readonly re: RegExp | null; readonly owner: ReadonlyMap<string, string>; readonly ungated: ReadonlySet<string> };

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
  for (const raw of names) {
    const name = cleanPersonName(raw);
    if (name === null) continue;
    const key = normSpace(fold(visible(name)));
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
    const spelled = (canonical.get(key) ?? key).split(" ");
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
  if (owner.size === 0) return { re: null, owner, ungated };
  const alternatives = [...owner.keys()]
    .sort((a, b) => b.length - a.length)
    .map((alt) => alt.split(" ").map(escapeRe).join("\\s+"));
  // An optional German genitive "s" may follow, OUTSIDE the match, so it stays in the text (review 4, I1).
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${alternatives.join("|")})(?=s?(?![\\p{L}\\p{N}]))`, "gu");
  return { re, owner, ungated };
}

// --- pattern kinds ------------------------------------------------------------

const EMAIL_RE = /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![A-Za-z0-9-])/g;
const IBAN_RE = /(?<![A-Za-z0-9])[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?(?![A-Za-z0-9])/g;
const PHONE_RE = /(?<![\w+\-./(])\(?(?:\+[1-9]|00[1-9]|0[1-9])[\d \-./()]*\d(?!\d)/g;
const DATE_START = /^\(?\d{1,2}[./-]\d{1,2}[./-]\d{2,4}(?!\d)/;
const PHONE_SEP = "[\\s\\-./()]*";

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

/** The case gate for a lone word: capitalised, or all upper case. */
function looksLikeAName(word: string): boolean {
  const first = word.match(/\p{L}/u)?.[0] ?? "";
  if (first !== first.toLowerCase()) return true;
  return word === word.toUpperCase() && word !== word.toLowerCase();
}

function phoneAccepted(match: string): boolean {
  return digitsOf(match).length >= MIN_PHONE_DIGITS && !DATE_START.test(match);
}

// --- the session --------------------------------------------------------------

/** `kind: null` reserves a range unchanged (an IBAN-shaped run that fails the
 *  checksum), so no phone pattern can match inside it. */
type Span = { start: number; end: number; kind: Kind | null; key: string; spelling: string };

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

/** One pattern's matches from both views, sorted and disjoint: where two overlap, the longer one. With a zero-width
 *  space before "Anna Brandvik", one view sees only the surname; the other sees the full name, and that one counts. */
function longestOf(found: readonly Span[]): Span[] {
  const out: Span[] = [];
  for (const s of [...found].sort((a, b) => a.start - b.start || b.end - a.end)) {
    const last = out[out.length - 1];
    if (last === undefined || last.end <= s.start) out.push(s);
    else if (s.end - s.start > last.end - last.start) out[out.length - 1] = s;
  }
  return out;
}

class Session implements RedactionSession {
  private signature = "";
  private names: NameMatcher = { re: null, owner: new Map(), ungated: new Set() };
  private knownPhones: { re: RegExp; key: string }[] = [];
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
    this.knownPhones = [];
    for (const p of phones) {
      const digits = digitsOf(p);
      if (digits.length < MIN_KNOWN_PHONE_DIGITS) continue;
      const key = phoneKey(p);
      if (!this.canonical.phone.has(key)) this.canonical.phone.set(key, p.trim());
      const plus = key.startsWith("+") ? "(?:\\+\\s*)?" : "";
      const body = [...digits].join(PHONE_SEP);
      this.knownPhones.push({ re: new RegExp(`(?<![\\d+])${plus}${body}(?!\\d)`, "g"), key });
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

  /** Every span to replace, sorted and disjoint. Kinds are taken in priority order; one batch per pattern. */
  private spansOf(original: string): readonly Span[] {
    const views = viewsOf(original);
    let spans: readonly Span[] = [];
    // A match starts and ends on a visible character, so a hidden one beside it stays in the text.
    const take = (find: (text: string) => Span[]) => {
      const found = views.map((v) => find(v.text).map((s) => {
        const start = v.at(s.start);
        const end = v.at(s.end - 1) + 1;
        return { ...s, start, end, spelling: original.slice(start, end) };
      }));
      spans = mergeBatch(spans, found.length === 1 ? found[0]! : longestOf(found.flat()));
    };
    const at = (m: RegExpExecArray) => ({ start: m.index, end: m.index + m[0].length, spelling: m[0] });
    take((text) => [...text.matchAll(EMAIL_RE)].map((m) => ({ ...at(m), kind: "email" as const, key: m[0].toLowerCase() })));
    const ibans = (text: string) => [...text.matchAll(IBAN_RE)].map((m) => ({ m, iban: validIbanPrefix(m[0]) }));
    take((text) => ibans(text).flatMap(({ m, iban }) =>
      iban ? [{ start: m.index, end: m.index + iban.length, kind: "iban" as const, key: iban.replace(/ /g, ""), spelling: iban }] : []));
    // After the valid ones of EVERY view: a run that fails in one view must not block the IBAN another view finds.
    take((text) => ibans(text).flatMap(({ m, iban }) => (iban ? [] : [{ ...at(m), kind: null, key: "" }])));
    for (const { re, key } of this.knownPhones) {
      take((text) => [...text.matchAll(re)].map((m) => ({ ...at(m), kind: "phone" as const, key })));
    }
    take((text) => [...text.matchAll(PHONE_RE)].filter((m) => phoneAccepted(m[0]))
      .map((m) => ({ ...at(m), kind: "phone" as const, key: phoneKey(m[0]) })));
    take((text) => this.nameSpans(text));
    return spans;
  }

  private nameSpans(text: string): Span[] {
    if (!this.names.re) return [];
    const spans: Span[] = [];
    const { folded, map } = foldWithMap(text);
    for (const m of folded.matchAll(this.names.re)) {
      const alt = normSpace(m[0]);
      const person = this.names.owner.get(alt);
      if (person === undefined) continue;
      const start = map[m.index];
      // The match must end on a cluster boundary: the genitive look-ahead lets an
      // "s" follow, which could be the second half of one folded ß ("hanss").
      const after = m.index + m[0].length;
      if (map[after] === map[after - 1]) continue;
      const end = map[after];
      const spelling = text.slice(start, end);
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
      if (s.kind === null) out += s.spelling;
      else {
        const placeholder = this.placeholder(s, s.kind);
        occurrences.push({ at: out.length, end: out.length + placeholder.length, token: placeholder.slice(1, -1).toLowerCase(), spelling: s.spelling });
        out += placeholder;
      }
      at = s.end;
    }
    return { out: out + text.slice(at), occurrences };
  }

  private placeholder(s: Span, kind: Kind): string {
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
