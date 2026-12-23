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
import draft011 from './inc-011.json' with { type: 'json' };

/**
 * The incidents drafted for docs/postmortem/puzzle-design.md, in order;
 * read with `parseIncident`. INC-001 to INC-010 have the ids of the shipped
 * ones, which they replace once they have been played; INC-011 is new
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
  draft011,
];
