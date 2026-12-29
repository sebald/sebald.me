import { goalText } from '../lib/ending';
import type { Incident } from '../lib/incident';
import type { useHold } from './cheats';
import { SEVERITY_LABELS } from './incidents';
import { cn } from './styles.utils';

interface HeadingProps {
  incident: Incident;
  /** Held, it shows the solution, where the host allows it */
  hold?: ReturnType<typeof useHold>;
}

/** On a phone only for a screen reader: its line is worth more to the statements */
export const BoardTitle = ({ incident, hold }: HeadingProps) => (
  <h2
    {...hold}
    className={cn(
      'm-0 text-[1em] font-normal text-(--bui-heading) tall:sr-only',
      hold?.className,
    )}
  >
    <span className="whitespace-nowrap">{incident.id}</span>{' '}
    <span className="text-(--bui-text-bright)">{incident.title}</span>{' '}
    <span className="whitespace-nowrap text-(--bui-muted)">
      {SEVERITY_LABELS[incident.severity]}
    </span>
  </h2>
);

export const BoardGoal = ({ incident, hold }: HeadingProps) => (
  <p
    {...hold}
    data-goal
    className={cn(
      'm-0 text-[1.15em] text-(--bui-primary) tall:text-center tall:text-[0.9em] tall:text-balance',
      hold?.className,
    )}
  >
    {goalText(incident)}
  </p>
);
