import inc000 from './inc-000.json' with { type: 'json' };
import tails from './tails.json' with { type: 'json' };
import inc001 from './templates/inc-001.json' with { type: 'json' };
import inc002 from './templates/inc-002.json' with { type: 'json' };
import inc003 from './templates/inc-003.json' with { type: 'json' };
import inc004 from './templates/inc-004.json' with { type: 'json' };
import inc005 from './templates/inc-005.json' with { type: 'json' };
import inc006 from './templates/inc-006.json' with { type: 'json' };
import inc007 from './templates/inc-007.json' with { type: 'json' };
import inc008 from './templates/inc-008.json' with { type: 'json' };
import inc009 from './templates/inc-009.json' with { type: 'json' };
import inc010 from './templates/inc-010.json' with { type: 'json' };

/** Every incident file in the game, in order; read with `parseIncident` */
export const INCIDENT_FILES: readonly unknown[] = [inc000];

/** The generator's floor plan templates, in order; read with `parseTemplate` */
export const TEMPLATE_FILES: readonly unknown[] = [
  inc001,
  inc002,
  inc003,
  inc004,
  inc005,
  inc006,
  inc007,
  inc008,
  inc009,
  inc010,
];

/** The characters' running gags; read with `parseTails` */
export const TAILS_FILE: unknown = tails;
