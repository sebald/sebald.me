export interface Budget {
  /** JavaScript a first visit loads, gzipped */
  js: number;
  /** Styles inlined into the document, gzipped */
  css: number;
  /** What a page that shows a code block may load on top */
  code: number;
}

export interface PageWeight {
  js: number;
  css: number;
  route: string;
  /** Stylesheets the first paint would wait for */
  blocking: string[];
  /** Scripts that aren't part of the build, so nobody knows their weight */
  foreign: string[];
  /** Shows a code block, whose client code only such pages load */
  code: boolean;
}

const DEFAULT: Budget = { js: 157_000, css: 13_500, code: 41_000 };

/**
 * In bytes, 5 to 10% above what each page weighed when its budget was set:
 * room for a dependency update, not for a library. React and Next.js alone
 * are about 135 KB of the JavaScript. Raise a number only on purpose, and say
 * in the pull request what the page gets for it.
 */
const BUDGETS: [route: RegExp, budget: Budget][] = [
  // The note's own client code already has part of what a code block needs
  [/^\/notes\//, { ...DEFAULT, js: 177_000, code: 27_000 }],
  // Shows every component at once
  [/^\/inventory$/, { ...DEFAULT, js: 228_000 }],
  // Carries Blip UI and the game's styles
  [/^\/lab\/pushback$/, { ...DEFAULT, js: 195_000, css: 39_000 }],
  // The same, and the picture that asks to turn the phone, with its atlas
  [/^\/lab\/postmortem$/, { ...DEFAULT, js: 200_000, css: 41_000 }],
];

/** A page without an entry of its own gets the tightest budget */
export const budgetFor = (route: string) =>
  BUDGETS.find(([pattern]) => pattern.test(route))?.[1] ?? DEFAULT;

const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag)?.[1];

/** What a page's built HTML makes a modern browser load before anyone acts */
export const readPage = (html: string) => {
  const scripts = new Set<string>();
  const foreign: string[] = [];
  const blocking: string[] = [];

  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    // Polyfills only old browsers fetch
    if (/\snomodule\b/i.test(tag)) continue;
    const url = attribute(tag, 'src') ?? attribute(tag, 'href');
    if (!url) continue;
    const script = /^<script/i.test(tag) || attribute(tag, 'as') === 'script';
    if (script && url.startsWith('/_next/')) scripts.add(url);
    else if (script) foreign.push(url);
    if (attribute(tag, 'rel') === 'stylesheet') blocking.push(url);
  }

  const styles = Array.from(
    html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi),
    ([, css]) => css,
  );
  const code = /<figure\b[^>]*\bshiki\b/i.test(html);
  return { scripts: [...scripts], styles, blocking, foreign, code };
};

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;

/**
 * Pages the build didn't prerender. They have no HTML to weigh, and their
 * first paint waits for a server
 */
export const unrendered = (
  /** `app-path-routes-manifest.json`: file to route */
  app: Record<string, string>,
  /** `routes` of `prerender-manifest.json` */
  prerendered: Record<string, { srcRoute: string | null }>,
) => {
  const built = new Set(
    Object.entries(prerendered).map(
      ([route, { srcRoute }]) => srcRoute ?? route,
    ),
  );
  return Object.entries(app)
    .filter(([file, route]) => file.endsWith('/page') && !built.has(route))
    .map(([, route]) => route);
};

export const faults = ({
  route,
  js,
  css,
  blocking,
  foreign,
  code,
}: PageWeight) => {
  const base = budgetFor(route);
  const budget = { ...base, js: base.js + (code ? base.code : 0) };
  const found: string[] = [];
  if (js > budget.js)
    found.push(`${kb(js)} of JavaScript, the budget is ${kb(budget.js)}`);
  if (css > budget.css)
    found.push(`${kb(css)} of CSS, the budget is ${kb(budget.css)}`);
  if (blocking.length)
    found.push(`the first paint waits for ${blocking.join(', ')}`);
  if (foreign.length)
    found.push(`loads ${foreign.join(', ')}, which the budget can't weigh`);
  return found;
};
