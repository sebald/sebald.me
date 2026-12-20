import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const narrationUrl = (slugs: string[]) => {
  const file = join('audio', `${slugs.join('/')}.mp3`);
  return existsSync(join(process.cwd(), 'public', file))
    ? `/${file}`
    : undefined;
};
