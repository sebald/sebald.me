import { parseSidecar } from '../../cli/build/sidecar.ts';

const files = import.meta.glob<string>('../../src/**/*.blip-rules.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const sidecars = Object.entries(files).map(([file, text]) =>
  parseSidecar(text, file),
);
