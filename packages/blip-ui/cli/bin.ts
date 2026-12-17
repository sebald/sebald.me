#!/usr/bin/env node
import { readFileSync } from 'node:fs';

import { findDocsDir } from './docs-dir.ts';
import { run } from './run.ts';

process.exitCode = await run(process.argv.slice(2), {
  docsDir: findDocsDir(),
  cwd: process.cwd(),
  env: process.env,
  out: text => console.log(text),
  err: text => console.error(text),
  stdin: () => readFileSync(0, 'utf8'),
});
