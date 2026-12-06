// What keeps a run folder apart from this repo, checked on the disk before
// a run starts (run.mjs's `prepare`)

import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, sep } from 'node:path';

/**
 * Paths in a run folder that reach into `repo`: a symlink resolving into it
 * (pnpm links a workspace package that way), or `package.json` and the
 * lockfile naming it. Any one is a run that could read the repo's sources
 */
export const repoLinks = (dir, repo) => {
  const found = [];
  const inRepo = p => p === repo || p.startsWith(repo + sep);
  const walk = d => {
    for (const name of readdirSync(d)) {
      if (name === '.git') continue;
      const p = join(d, name);
      const st = lstatSync(p);
      if (st.isSymbolicLink()) {
        try {
          if (inRepo(realpathSync(p))) found.push(p);
        } catch {
          /* dangling */
        }
      } else if (st.isDirectory()) walk(p);
    }
  };
  walk(dir);
  for (const file of ['package.json', 'pnpm-lock.yaml'])
    if (readFileSync(join(dir, file), 'utf8').includes(repo))
      found.push(join(dir, file));
  return found;
};
