import { INCIDENT_FILES } from '../incidents/index';
import { type Incident, type IncidentId, parseIncident } from '../lib/incident';

/**
 * A file that does not parse is left out and reported, which fails the
 * game's flows: the incident tests catch it first
 */
export const parseIncidents = (
  files: readonly unknown[],
): readonly Incident[] =>
  files.flatMap(file => {
    const result = parseIncident(file);
    if (result.ok) return [result.incident];
    console.error(result.errors.join('\n'));
    return [];
  });

/** Every incident the game ships, parsed once */
export const INCIDENTS = parseIncidents(INCIDENT_FILES);

export const incidentById = (id: IncidentId): Incident | undefined =>
  INCIDENTS.find(incident => incident.id === id);

export const SEVERITY_LABELS: Record<Incident['severity'], string> = {
  onboarding: 'Onboarding',
  'SEV-4': 'SEV-4',
  'SEV-3': 'SEV-3',
  'SEV-2': 'SEV-2',
  'SEV-1': 'SEV-1',
};
