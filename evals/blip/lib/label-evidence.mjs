// Evidence beside a statement on the label page, picked out mechanically so
// the page stays blind (no judge, no run name): for each name the statement
// puts in backticks, the lines the run added that mention it. It guides the
// eye, it doesn't answer; the whole diff stays one click away.

/** Lines a hit list keeps per term, so one busy name can't fill the card */
const MAX_HITS = 8;

/**
 * Searches a statement implies without naming them in backticks: an own key
 * listener is written `onKeyDown` as often as `keydown`, own text styles are
 * classes and style keys
 */
const IMPLIED = [
  {
    when: /keydown/i,
    term: 'own key listeners',
    pattern: /onKey(?:Down|Up|Press)|addEventListener\(\s*['"]key/,
  },
  {
    when: /font size|italic|font of its own/i,
    term: 'own text styles',
    pattern:
      /italic|\bfont-(?!\(family-name:--bui-font\))[\w[(]|text-\[|fontSize|fontWeight|fontStyle|fontFamily/,
  },
];

const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The names a statement puts in backticks that read as code: a component, a
 * hook, a prop or an event (`Picker`, `useKeys`, `refusal`, `keydown`), not a
 * value like `3 of 4` or `variant="short"`
 */
export const termsOf = text => [
  ...new Set(
    [...text.matchAll(/`([^`]+)`/g)]
      .map(m => m[1])
      .filter(t => /^[A-Za-z][\w.]*$/.test(t)),
  ),
];

/**
 * The lines a unified diff adds, with their file and line number in the new
 * file
 */
export const addedLines = diff => {
  const out = [];
  let file = null;
  let line = 0;
  for (const raw of diff.split('\n')) {
    if (raw.startsWith('diff --git')) file = raw.split(' b/').at(-1);
    else if (raw.startsWith('@@')) line = Number(/\+(\d+)/.exec(raw)?.[1] ?? 0);
    else if (raw.startsWith('+++') || raw.startsWith('---')) continue;
    else if (raw.startsWith('+')) {
      out.push({ file, line, text: raw.slice(1) });
      line++;
    } else if (!raw.startsWith('-') && !raw.startsWith('\\')) line++;
  }
  return out;
};

/**
 * For a statement, each term with the added lines that mention it: a name
 * starting with a capital or `use` matches as a whole word and in its case
 * (`Picker` not `PickerItem`), a lower-case one in any case (`keydown` finds
 * `onKeyDown`)
 */
export const evidenceFor = (text, lines) => {
  const search = [
    ...termsOf(text).map(term => ({
      term,
      pattern: /^[A-Z]|^use[A-Z]/.test(term)
        ? new RegExp(`\\b${escapeRegExp(term)}\\b`)
        : new RegExp(escapeRegExp(term), 'i'),
    })),
    ...IMPLIED.filter(({ when }) => when.test(text)),
  ];
  return search.map(({ term, pattern }) => {
    const hits = lines.filter(l => pattern.test(l.text));
    return {
      term,
      count: hits.length,
      hits: hits.slice(0, MAX_HITS),
    };
  });
};
