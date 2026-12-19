import type { Context, Node } from './context.ts';

export interface Fault {
  anchor: Node;
  at?: Node;
  scope?: 'own';
  message: string;
  rule?: string;
  tag?: string;
}

export interface Check {
  name: string;
  run: (context: Context) => Fault[];
}
