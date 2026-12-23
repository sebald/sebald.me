export interface Budget {
  /** JavaScript a first visit loads, gzipped */
  js: number;
  /** Styles inlined into the document, gzipped */
  css: number;
}

export interface PageWeight extends Budget {
  route: string;
  /** Stylesheets the first paint would wait for */
  blocking: string[];
  /** Shows a code block, whose client code only such pages load */
  code: boolean;
}

const CODE_BLOCK = 41_000;

const DEFAULT: Budget = { js: 157_000, css: 14_000 };

/**
 * In bytes, about 5% above what each page weighed when its budget was set:
 * room for a dependency update, not for a library. React and Next.js alone
 * are about 135 KB of the JavaScript. Raise a number only on purpose, and say
 * in the pull request what the page gets for it.
 */
const BUDGETS: [route: RegExp, budget: Budget][] = [
  [/^\/notes\//, { js: 177_000, css: 14_000 }],
  // Shows every component at once
  [/^\/inventory$/, { js: 228_000, css: 14_000 }],
  // Carries Blip UI and the game's styles
  [/^\/lab\/pushback$/, { js: 195_000, css: 39_000 }],
];

/** A page without an entry of its own gets the tightest budget */
export const budgetFor = (route: string) =>
  BUDGETS.find(([pattern]) => pattern.test(route))?.[1] ?? DEFAULT;

const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag)?.[1];

/** What a page's built HTML makes a modern browser load before anyone acts */
export const readPage = (html: string) => {
  const scripts = new Set<string>();
  const blocking: string[] = [];

  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    // Polyfills only old browsers fetch
    if (/\snomodule\b/i.test(tag)) continue;
    const url = attribute(tag, 'src') ?? attribute(tag, 'href');
    if (!url) continue;
    if (/\.js(\?|$)/.test(url)) scripts.add(url);
    if (attribute(tag, 'rel') === 'stylesheet') blocking.push(url);
  }

  const styles = Array.from(
    html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi),
    ([, css]) => css,
  );
  const code = /<figure\b[^>]*\bshiki\b/i.test(html);
  return { scripts: [...scripts], styles, blocking, code };
};

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;

export const faults = ({ route, js, css, blocking, code }: PageWeight) => {
  const base = budgetFor(route);
  const budget = { ...base, js: base.js + (code ? CODE_BLOCK : 0) };
  const found: string[] = [];
  if (js > budget.js)
    found.push(`${kb(js)} of JavaScript, the budget is ${kb(budget.js)}`);
  if (css > budget.css)
    found.push(`${kb(css)} of CSS, the budget is ${kb(budget.css)}`);
  if (blocking.length)
    found.push(`the first paint waits for ${blocking.join(', ')}`);
  return found;
};
