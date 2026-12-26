import type { IncidentId, Severity } from '../lib/incident';
import type { Listed } from '../lib/progress';

const BY_SEVERITY: Record<Severity, readonly IncidentId[]> = {
  onboarding: ['INC-000'],
  'SEV-4': [
    'INC-001',
    'INC-002',
    'INC-003',
    'INC-012',
    'INC-013',
    'INC-014',
    'INC-023',
    'INC-028',
    'INC-034',
    'INC-041',
  ],
  'SEV-3': [
    'INC-004',
    'INC-005',
    'INC-006',
    'INC-015',
    'INC-016',
    'INC-017',
    'INC-022',
    'INC-024',
    'INC-025',
    'INC-029',
    'INC-030',
    'INC-035',
    'INC-036',
    'INC-040',
    'INC-046',
    'INC-047',
  ],
  'SEV-2': [
    'INC-007',
    'INC-008',
    'INC-009',
    'INC-018',
    'INC-019',
    'INC-026',
    'INC-031',
    'INC-032',
    'INC-033',
    'INC-037',
    'INC-039',
    'INC-042',
    'INC-043',
    'INC-044',
    'INC-048',
    'INC-049',
  ],
  'SEV-1': [
    'INC-010',
    'INC-011',
    'INC-020',
    'INC-021',
    'INC-027',
    'INC-038',
    'INC-045',
    'INC-050',
  ],
};

/**
 * What the title knows of the incidents: enough to say where Continue leads.
 * The files come with the screens behind it, they would be a large part of
 * the page's first load
 */
export const LISTED: readonly Listed[] = Object.entries(BY_SEVERITY).flatMap(
  ([severity, ids]) => ids.map(id => ({ id, severity: severity as Severity })),
);
