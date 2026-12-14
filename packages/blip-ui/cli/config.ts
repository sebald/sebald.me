import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** `blip.config.json` in the working directory (spec 2.7); both keys optional */
export interface Config {
  rules: { off: string[] };
  reviewer: boolean;
}

/** What a project without `blip.config.json`, or without a key, gets */
export const DEFAULT_CONFIG: Readonly<Config> = {
  rules: { off: [] },
  reviewer: true,
};

export const loadConfig = (cwd: string): Config => {
  const path = join(cwd, 'blip.config.json');
  const config: Config = structuredClone(DEFAULT_CONFIG);
  if (!existsSync(path)) return config;
  const raw = JSON.parse(readFileSync(path, 'utf8')) as Partial<{
    rules: { off?: unknown };
    reviewer: unknown;
  }>;
  const off = raw.rules?.off;
  if (off !== undefined) {
    if (!Array.isArray(off) || off.some(id => typeof id !== 'string'))
      throw new Error('rules.off is a list of rule ids');
    config.rules.off = off;
  }
  if (raw.reviewer !== undefined) {
    if (typeof raw.reviewer !== 'boolean')
      throw new Error('reviewer is true or false');
    config.reviewer = raw.reviewer;
  }
  return config;
};
