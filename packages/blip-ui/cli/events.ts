import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const recordEvents = (
  cwd: string,
  env: Record<string, string | undefined>,
  events: readonly ({ event: string } & Record<string, unknown>)[],
) => {
  if (env.BLIP_EVENTS === 'off' || events.length === 0) return;
  try {
    const dir = join(cwd, '.blip');
    mkdirSync(dir, { recursive: true });
    const ts = new Date().toISOString();
    appendFileSync(
      join(dir, 'events.jsonl'),
      events.map(event => `${JSON.stringify({ ts, ...event })}\n`).join(''),
    );
  } catch {}
};

export const recordEvent = (
  cwd: string,
  env: Record<string, string | undefined>,
  event: { event: string } & Record<string, unknown>,
) => recordEvents(cwd, env, [event]);

export const readEvents = (cwd: string): Record<string, unknown>[] => {
  let text: string;
  try {
    text = readFileSync(join(cwd, '.blip', 'events.jsonl'), 'utf8');
  } catch {
    return [];
  }
  return text.split('\n').flatMap(line => {
    if (!line.trim()) return [];
    try {
      return [JSON.parse(line) as Record<string, unknown>];
    } catch {
      return [];
    }
  });
};
