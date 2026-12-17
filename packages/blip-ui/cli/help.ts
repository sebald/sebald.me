/**
 * `blip --help` and `blip <command> --help`, from the command definitions
 * (`spec.ts`): short, flags as they are typed, one example that runs. The
 * pages are the index's (`blip` alone), not the help's
 */
import { EXIT_CODES, SPECS, type Spec } from './spec.ts';

interface FlagParam {
  kind: string;
  brief: string;
  placeholder?: string;
  values?: readonly string[];
  hidden?: boolean;
}

/** The flags as typed; `shown` leaves out the hidden ones */
const flagsOf = (spec: Spec, shown = false) =>
  Object.entries(spec.flags as Record<string, FlagParam>)
    .filter(([, param]) => !(shown && param.hidden))
    .map(([name, param]) => ({
      flag:
        `--${name}` +
        (param.kind === 'enum'
          ? ` ${param.values!.join('|')}`
          : param.kind === 'parsed'
            ? ` <${param.placeholder ?? 'value'}>`
            : ''),
      brief: param.brief,
    }));

/**
 * `blip docs <page | export | rule-id> [--section <name>]`: `--json` and a
 * hidden flag left out, which the command's own help still lists
 */
export const usageOf = (spec: Spec) =>
  [
    `blip ${spec.name}${spec.words ? ` ${spec.words}` : ''}`,
    ...flagsOf(spec, true)
      .filter(f => f.flag !== '--json')
      .map(f => `[${f.flag}]`),
  ].join(' ');

export const table = (rows: readonly (readonly [string, string])[]) => {
  const width = Math.max(...rows.map(([left]) => left.length));
  return rows.map(([left, right]) => `  ${left.padEnd(width)}  ${right}`);
};

/** The commands, one row each: `blip <command> <words> [flags]`, what it does */
export const commandRows = () =>
  SPECS.filter(spec => !spec.hidden).map(
    spec => [usageOf(spec), spec.brief] as const,
  );

const asJson = (spec: Spec) => ({
  usage: usageOf(spec),
  does: spec.brief,
  flags: flagsOf(spec),
  example: spec.example,
});

const exitCodes = () => EXIT_CODES.map(([code, means]) => ({ code, means }));

export const rootHelp = (json: boolean) => {
  if (json)
    return JSON.stringify({
      commands: SPECS.filter(spec => !spec.hidden).map(asJson),
      exitCodes: exitCodes(),
    });
  return [
    "blip: Blip UI's docs, examples and rules",
    '',
    'Commands',
    ...table([['blip', 'the index of pages'], ...commandRows()]),
    '',
    'All take --json. blip <command> --help: flags, an example.',
    '',
    'Exit codes',
    ...table(EXIT_CODES.map(([code, means]) => [String(code), means])),
  ].join('\n');
};

export const commandHelp = (spec: Spec, json: boolean) => {
  if (json) return JSON.stringify({ ...asJson(spec), exitCodes: exitCodes() });
  return [
    usageOf(spec),
    spec.brief,
    '',
    'Flags',
    ...table(flagsOf(spec).map(f => [f.flag, f.brief])),
    '',
    'Example',
    `  ${spec.example}`,
  ].join('\n');
};
