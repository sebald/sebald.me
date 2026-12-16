/**
 * The compiler pass of `blip validate --compiler` (spec 2.5): runs the
 * project's own `tsc` and reads its lines. TypeScript 7 has no parser to
 * import, so the binary is run (spec Q1). What an error means for Blip is
 * `type-faults.ts`' to say; this module only knows `tsc`.
 *
 * `tsc` can check nothing and print nothing: the files aren't in the config
 * (Vite's has `files: []` and references), or another file has a syntax
 * error, which stops it before the types. Neither may read as clean, so the
 * files it checked come back too, and what keeps it from checking throws
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';

import { parse } from './context.ts';

export interface TypeError {
  /** Absolute, with symlinks resolved */
  path: string;
  line: number;
  column: number;
  /** `TS2322` */
  code: string;
  /** Its first line, then the lines indented under it, as `tsc` wrote them */
  message: string;
}

export interface Compiled {
  errors: TypeError[];
  /** Every file it checked, absolute, with symlinks resolved */
  files: Set<string>;
}

/** The pass can't say anything: the message tells what to do about it */
export class CannotCompile extends Error {}

/** `tsc` runs at most this long */
const TIMEOUT = 120_000;

/** A path as `tsc` and `--listFiles` agree on it (`/private/var` on macOS) */
export const real = (path: string) => {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
};

/** `tsc --pretty false --listFiles`' output: errors, errors of no file, files */
export const readOutput = (output: string, cwd: string) => {
  const errors: TypeError[] = [];
  const global: string[] = [];
  const files = new Set<string>();
  let last: ((line: string) => void) | null = null;
  for (const line of output.split(/\r?\n/)) {
    const located = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(line);
    const unlocated = /^error (TS\d+: .*)$/.exec(line);
    if (located) {
      const error: TypeError = {
        path: real(resolve(cwd, located[1]!)),
        line: Number(located[2]),
        column: Number(located[3]),
        code: located[4]!,
        message: located[5]!,
      };
      errors.push(error);
      last = text => (error.message += `\n${text}`);
    } else if (unlocated) {
      const at = global.push(unlocated[1]!) - 1;
      last = text => (global[at] += `\n${text}`);
    } else if (/^\s+\S/.test(line)) last?.(line);
    else {
      last = null;
      if (line !== '') files.add(real(resolve(cwd, line)));
    }
  }
  return { errors, global, files };
};

/** The nearest `tsconfig.json`, from a folder up, as `tsc` looks for it */
const configOf = (cwd: string) => {
  for (let dir = cwd; ; dir = dirname(dir)) {
    const file = join(dir, 'tsconfig.json');
    if (existsSync(file)) return file;
    if (dirname(dir) === dir) return null;
  }
};

/** The project's `tsc`, or null when it has no TypeScript */
const tscOf = (config: string) => {
  try {
    const manifest = createRequire(config).resolve('typescript/package.json');
    const { bin } = JSON.parse(readFileSync(manifest, 'utf8'));
    return join(dirname(manifest), bin.tsc);
  } catch {
    return null;
  }
};

/**
 * Checks the types of the project around `cwd`. A config of references only
 * checks the configs it names, one after the other
 */
export const compile = (cwd: string): Compiled => {
  const config = configOf(cwd);
  if (!config)
    throw new CannotCompile(
      'no tsconfig.json here or above: run it in the game’s folder.',
    );
  const tsc = tscOf(config);
  if (!tsc)
    throw new CannotCompile(
      `typescript is not installed in ${dirname(config)}: add it to devDependencies.`,
    );
  const run = (args: string[]) => {
    const result = spawnSync(process.execPath, [tsc, ...args], {
      cwd,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      timeout: TIMEOUT,
    });
    // 1 and 2 are how it says that there are errors
    if (result.error || result.status === null || result.status > 2)
      throw new CannotCompile(
        `tsc did not finish: ${result.error?.message ?? (result.stderr.trim().split('\n')[0] || `exit ${result.status}`)}`,
      );
    return result.stdout;
  };
  const check = (project: string) =>
    readOutput(
      run(['-p', project, '--noEmit', '--pretty', 'false', '--listFiles']),
      cwd,
    );

  const results: ReturnType<typeof readOutput>[] = [];
  const seen = new Set<string>();
  const visit = (project: string) => {
    if (seen.has(project)) return;
    seen.add(project);
    const result = check(project);
    results.push(result);
    if (result.files.size > 0 || result.global.length > 0) return;
    const { references = [] } = JSON.parse(
      run(['-p', project, '--showConfig']),
    ) as { references?: { path: string }[] };
    for (const { path } of references) {
      const target = resolve(dirname(project), path);
      visit(
        existsSync(target) && statSync(target).isDirectory()
          ? join(target, 'tsconfig.json')
          : target,
      );
    }
  };
  visit(config);

  const global = results.flatMap(r => r.global);
  if (global.length > 0) throw new CannotCompile(`tsc says ${global[0]}`);
  // A file in two configs is checked twice: each error counts once
  const errors = new Map<string, TypeError>();
  for (const e of results.flatMap(r => r.errors))
    errors.set(`${e.path}:${e.line}:${e.column}:${e.code}`, e);
  const unparsed = [...errors.values()].find(
    e =>
      /^TS1\d+$/.test(e.code) &&
      /\.[cm]?[jt]sx?$/.test(e.path) &&
      existsSync(e.path) &&
      !parse(e.path, readFileSync(e.path, 'utf8')).ok,
  );
  if (unparsed)
    throw new CannotCompile(
      `${relative(cwd, unparsed.path)}:${unparsed.line} does not parse (${unparsed.message}), and tsc checks no types until it does.`,
    );
  return {
    errors: [...errors.values()],
    files: new Set(results.flatMap(r => [...r.files])),
  };
};
