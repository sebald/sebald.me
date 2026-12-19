declare const process: { env: { NODE_ENV?: string } } | undefined;

export const building = () =>
  !(typeof process !== 'undefined' && process.env.NODE_ENV === 'production');
