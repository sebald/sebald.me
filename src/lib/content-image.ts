import { createHash } from 'node:crypto';

export const imageVersion = (data: Uint8Array) =>
  createHash('sha256').update(data).digest('hex').slice(0, 8);
