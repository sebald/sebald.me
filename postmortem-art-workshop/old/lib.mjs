import { createRequire } from 'node:module';
export const A='/Users/sebastian/Projects/sebald.me/.claude/worktrees/postmortem-c-art';
export const SRC=A+'/packages/postmortem/src/assets/sources/pixel/';
export const sharp = createRequire(createRequire(A+'/package.json').resolve('next/package.json'))('sharp');
