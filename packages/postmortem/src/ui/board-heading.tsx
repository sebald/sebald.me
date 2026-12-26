import { goalText } from '../lib/ending';
import type { Incident } from '../lib/incident';
import type { useHold } from './cheats';
import { SEVERITY_LABELS } from './incidents';
import { cn } from './styles.utils';

/** Which incident it is; on a low phone only for a screen reader */
export const BoardTitle = ({
  incident,
  short,
  hold,
}: {
  incident: Incident;
  short: boolean;
  /** Held, it shows the solution, where the host allows it */
  hold: ReturnType<typeof useHold>;
}) => (
  <h2
    {...hold}
    className={cn(
      'm-0 text-[1em] font-normal text-(--bui-heading) tall:text-center tall:text-balance',
      hold.className,
      short && 'sr-only',
    )}
  >
    <span className="whitespace-nowrap">{incident.id}</span>{' '}
    <span className="text-(--bui-text-bright)">{incident.title}</span>{' '}
    <span className="whitespace-nowrap text-(--bui-muted)">
      {SEVERITY_LABELS[incident.severity]}
    </span>
  </h2>
);

/** What the player has to find out */
export const BoardGoal = ({
  incident,
  short,
}: {
  incident: Incident;
  short: boolean;
}) => (
  <p
    data-goal
    className={cn(
      'm-0 text-[1.15em] text-(--bui-primary) tall:text-center tall:text-[0.9em] tall:text-balance',
      // Each pixel here is one a statement lacks
      short && 'leading-none tall:text-[0.84em]',
    )}
  >
    {goalText(incident)}
  </p>
);
