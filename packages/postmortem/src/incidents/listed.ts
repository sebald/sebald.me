import type { IncidentId, Severity } from '../lib/incident';
import type { Listed } from '../lib/progress';

const BY_SEVERITY: Record<Severity, readonly IncidentId[]> = {
  onboarding: ['INC-000'],
  'SEV-4': ['INC-001', 'INC-002', 'INC-003', 'INC-012', 'INC-013', 'INC-014'],
  'SEV-3': ['INC-004', 'INC-005', 'INC-006', 'INC-015', 'INC-016', 'INC-017'],
  'SEV-2': ['INC-007', 'INC-008', 'INC-009', 'INC-018', 'INC-019'],
  'SEV-1': ['INC-010', 'INC-011', 'INC-020', 'INC-021'],
};

/**
 * What the title knows of the incidents: enough to say where Continue leads.
 * The files come with the screens behind it, they would be a large part of
 * the page's first load
 */
export const LISTED: readonly Listed[] = Object.entries(BY_SEVERITY).flatMap(
  ([severity, ids]) => ids.map(id => ({ id, severity: severity as Severity })),
);
