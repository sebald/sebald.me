import { Legend, useInputKind } from '@sebald/blip-ui';

interface BoardLegendProps {
  /** What a press on a free cell comes to */
  tool: 'place' | 'maybe' | 'cross out';
  /** This incident has maybes */
  canMaybe: boolean;
  canCross: boolean;
  /** The ghost asks who it was, or has the answer */
  isEnding: boolean;
}

const keysFor = ({
  tool,
  canMaybe,
  canCross,
  isEnding,
}: BoardLegendProps): [string, string][] => {
  // The name first, then its key, as on the buttons above it
  if (isEnding)
    return [
      ['move', '(arrows)'],
      ['name them', '(Enter)'],
      ['person', '(1–9)'],
    ];
  const keys: [string, string][] = [
    ['move', '(arrows)'],
    [tool, '(Enter)'],
  ];
  if (canCross && tool !== 'cross out') keys.push(['cross out', '(X)']);
  keys.push(
    canMaybe ? [tool === 'maybe' ? 'place' : 'maybe', '(N)'] : ['names', '(L)'],
  );
  return keys;
};

/**
 * The keys, under the wide board's actions. A finger gets no line: Day One and
 * the ghost teach the taps. The tall board has none either, its room is the
 * statements'
 */
export const BoardLegend = (props: BoardLegendProps) => {
  if (useInputKind() === 'touch') return null;
  return (
    <Legend
      keys={keysFor(props)}
      // One line: an entry that does not fit is left out whole
      className="max-h-lh overflow-hidden text-right *:inline-block *:whitespace-pre"
      touch=""
    />
  );
};
