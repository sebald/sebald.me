import type { Rule } from '../rules.ts';
import type { ExportKind, PublicExport } from './exports.ts';
import type { ExportProps, PropInfo } from './props.ts';

export type PageKind = 'component' | 'pattern' | 'foundation';

export interface Page {
  id: string;
  kind: PageKind;
  title: string;
  summary: string;
  file: string;
  exports: string[];
  rules: string[];
  examples: string[];
}

export interface ManifestExample {
  id: string;
  page: string;
  title: string;
  summary: string;
  file: string;
}

export interface ManifestExport {
  page: string | null;
  kind: ExportKind;
  htmlProps?: string | null;
  props?: PropInfo[];
}

export interface Manifest {
  version: string;
  pages: Page[];
  exports: Record<string, ManifestExport>;
  examples: ManifestExample[];
}

export interface PageSource {
  id: string;
  kind: PageKind;
  markdown: string;
  prose?: string;
  title: string;
  summary: string;
}

const mentions = (markdown: string, name: string) => {
  const escaped = name.replaceAll('.', '\\.');
  return new RegExp(
    /^[a-z]/.test(name)
      ? `(?<=\`)${escaped}(?!\\w)`
      : `(?<![\\w.])${escaped}(?!\\w)`,
  ).test(markdown);
};

export const pageOf = (
  entry: PublicExport,
  pages: readonly PageSource[],
): string | null => {
  const folder = /^components\/([^/]+)\//.exec(entry.from)?.[1];
  const own = pages.find(page => page.id === folder);
  if (own && mentions(own.prose ?? own.markdown, entry.name)) return own.id;
  return (
    pages.find(page => mentions(page.prose ?? page.markdown, entry.name))?.id ??
    null
  );
};

export const buildManifest = (
  version: string,
  pages: readonly PageSource[],
  entries: readonly PublicExport[],
  props: ReadonlyMap<string, ExportProps> = new Map(),
  examples: readonly ManifestExample[] = [],
  rules: readonly Rule[] = [],
): Manifest => {
  const exports: Record<string, ManifestExport> = Object.fromEntries(
    entries.map(entry => [
      entry.name,
      {
        page: pageOf(entry, pages),
        kind: entry.kind,
        ...(props.has(entry.name) ? props.get(entry.name) : {}),
      },
    ]),
  );
  return {
    version,
    pages: pages.map(page => ({
      id: page.id,
      kind: page.kind,
      title: page.title,
      summary: page.summary,
      file: `pages/${page.id}.md`,
      exports: Object.entries(exports)
        .filter(([, entry]) => entry.page === page.id)
        .map(([name]) => name),
      rules: rules.filter(rule => rule.page === page.id).map(rule => rule.id),
      examples: examples
        .filter(example => example.page === page.id)
        .map(example => example.id),
    })),
    exports,
    examples: [...examples],
  };
};

export const undocumented = (manifest: Manifest) =>
  Object.entries(manifest.exports)
    .filter(([, entry]) => entry.page === null && entry.kind !== 'type')
    .map(([name]) => name);

export const withoutDescription = (manifest: Manifest) =>
  Object.entries(manifest.exports).flatMap(([name, entry]) =>
    (entry.props ?? [])
      .filter(prop => prop.description === '')
      .map(prop => `${name}.${prop.name}`),
  );
