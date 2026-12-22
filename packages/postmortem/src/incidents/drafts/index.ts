import draft001 from './inc-001.json' with { type: 'json' };
import draft002 from './inc-002.json' with { type: 'json' };
import draft003 from './inc-003.json' with { type: 'json' };
import draft004 from './inc-004.json' with { type: 'json' };
import draft005 from './inc-005.json' with { type: 'json' };
import draft006 from './inc-006.json' with { type: 'json' };
import draft007 from './inc-007.json' with { type: 'json' };
import draft008 from './inc-008.json' with { type: 'json' };
import draft009 from './inc-009.json' with { type: 'json' };
import draft010 from './inc-010.json' with { type: 'json' };

/**
 * The ten incidents redrafted for docs/postmortem/puzzle-design.md, in
 * order; read with `parseIncident`. Same ids as the shipped ones, which
 * they replace once they have been played
 */
export const DRAFT_FILES: readonly unknown[] = [
  draft001,
  draft002,
  draft003,
  draft004,
  draft005,
  draft006,
  draft007,
  draft008,
  draft009,
  draft010,
];
