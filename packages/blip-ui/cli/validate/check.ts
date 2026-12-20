import type { Context, Node } from './context.ts';

export interface Fault {
  anchor: Node;
  at?: Node;
  scope?: 'own';
  message: string;
  rule?: string;
  /**
   * `tsc`'s code (`TS2304`), for an error of the compiler pass that is about
   * no rule of Blip's: it is the finding's `rule`, without a fix or reference
   */
  code?: string;
  /** The tag the fingerprint counts by; the anchor's element name when left out */
  tag?: string;
}

export interface Check {
  name: string;
  run: (context: Context) => Fault[];
}
