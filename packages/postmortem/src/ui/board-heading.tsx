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

/** On a phone it is the statements' first line, and here only read out */
export const BoardGoal = ({ incident }: { incident: Incident }) => (
  <p data-goal className="m-0 text-[1.15em] text-(--bui-primary) tall:sr-only">
    {goalText(incident)}
  </p>
);
