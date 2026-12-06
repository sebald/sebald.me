/**
 * `blip --help` and `blip <command> --help`, from the command definitions
 * (`spec.ts`): short, flags as they are typed, one example that runs. The
 * pages are the index's (`blip` alone), not the help's
 */
import { EXIT_CODES, SPECS, type Spec } from './spec.ts';

/** `changedSince` as it is typed: `changed-since` */
export const kebab = (name: string) =>
  name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);

interface FlagParam {
  kind: string;
  brief: string;
  placeholder?: string;
  values?: readonly string[];
}

const flagsOf = (spec: Spec) =>
  Object.entries(spec.flags as Record<string, FlagParam>).map(
    ([name, param]) => ({
      flag:
        `--${kebab(name)}` +
        (param.kind === 'enum'
          ? ` ${param.values!.join('|')}`
          : param.kind === 'parsed'
            ? ` <${param.placeholder ?? 'value'}>`
            : ''),
      brief: param.brief,
    }),
  );

/** `blip docs <page | export | rule-id> [--section <name>]`, `--json` left out */
export const usageOf = (spec: Spec) =>
  [
    `blip ${spec.name} ${spec.words}`,
    ...flagsOf(spec)
      .filter(f => f.flag !== '--json')
      .map(f => `[${f.flag}]`),
  ].join(' ');

const table = (rows: readonly (readonly [string, string])[]) => {
  const width = Math.max(...rows.map(([left]) => left.length));
  return rows.map(([left, right]) => `  ${left.padEnd(width)}  ${right}`);
};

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
      commands: SPECS.map(asJson),
      exitCodes: exitCodes(),
    });
  return [
    "blip: Blip UI's docs, examples and rules",
    '',
    'Commands',
    ...table([
      ['blip', 'the index of pages'],
      ...SPECS.map(spec => [usageOf(spec), spec.brief] as const),
    ]),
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
