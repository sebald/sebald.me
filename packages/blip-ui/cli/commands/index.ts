import type { Docs } from '../docs-dir.ts';
import { recordEvent } from '../events.ts';
import { usageOf } from '../help.ts';
import type { Io } from '../io.ts';
import { oneLine } from '../search.ts';
import { SPECS } from '../spec.ts';

/** The commands as the index lists them, from their definitions */
const COMMANDS = [
  ['blip', 'this index'],
  ...SPECS.map(spec => [usageOf(spec), spec.brief] as const),
  ['blip --help', 'the commands, their exit codes; blip <command> --help'],
] as const;

/** The page to read before building a screen */
const START = 'menus-and-forms';

const KINDS = [
  ['component', 'Components'],
  ['foundation', 'Foundations'],
  ['pattern', 'Patterns'],
] as const;

export const indexCommand = (docs: Docs, json: boolean, io: Io) => {
  recordEvent(io.cwd, io.env, {
    event: 'lookup',
    command: 'index',
    arguments: [],
    results: docs.manifest.pages.map(page => page.id),
  });
  if (json) {
    io.out(
      JSON.stringify({
        commands: COMMANDS.map(([usage, does]) => ({ usage, does })),
        pages: docs.manifest.pages.map(({ id, kind, title, summary }) => ({
          id,
          kind,
          title,
          summary,
        })),
      }),
    );
    return 0;
  }
  const lines = ['Blip UI: look up its docs before building with it', ''];
  // Where a screen's input starts: menus, forms and the keys
  if (docs.manifest.pages.some(page => page.id === START))
    lines.push(`Building a screen? Start with blip docs ${START}`, '');
  lines.push('Commands');
  const width = Math.max(...COMMANDS.map(([usage]) => usage.length));
  for (const [usage, does] of COMMANDS) {
    lines.push(`  ${usage.padEnd(width)}  ${does}`);
  }
  const idWidth = Math.max(...docs.manifest.pages.map(page => page.id.length));
  for (const [kind, heading] of KINDS) {
    const pages = docs.manifest.pages.filter(page => page.kind === kind);
    if (pages.length === 0) continue;
    lines.push(
      '',
      `${heading} (${pages.length}), open one with blip docs <id>`,
    );
    for (const page of pages) {
      lines.push(`  ${page.id.padEnd(idWidth)}  ${oneLine(page.summary, 80)}`);
    }
  }
  io.out(lines.join('\n'));
  return 0;
};
