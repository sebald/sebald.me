import { Legend, usePixels } from '@sebald/blip-ui';

import { cn } from './styles.utils';

/** One line on a phone 360 wide: a longer name (“Permanent marker”) leaves no room for “Tap to” */
const LONG_NAME = 11;

const unsureLine = (name: string) =>
  `${name.length < LONG_NAME ? `Tap to place ${name}` : `Place ${name}`}. Not sure? Tap the ?`;

export interface BoardLegendProps {
  /** What a press on a free cell comes to */
  tool: 'place' | 'maybe' | 'cross out';
  /** Who is picked, by their short name, or null */
  picked: string | null;
  /** The one picked could be a maybe instead */
  canDoubt: boolean;
  /** This incident has maybes */
  canMaybe: boolean;
  canCross: boolean;
  /** Everyone has a place */
  isFull: boolean;
  /** The ghost asks who it was, or has the answer */
  isEnding: boolean;
}

const touchLine = ({
  tool,
  picked,
  canDoubt,
  canCross,
  isFull,
  isEnding,
}: BoardLegendProps): string => {
  if (isEnding) return 'Tap who it was';
  if (tool === 'cross out') return 'Tap for an X';
  if (picked === null) {
    if (isFull) return 'Tap someone to move them';
    return canCross ? 'Hold for an X' : '';
  }
  if (tool === 'maybe') return `Tap where ${picked} might be`;
  if (canDoubt) return unsureLine(picked);
  return `Tap to place ${picked}${canCross ? ', hold for an X' : ''}`;
};

const keysFor = (
  { tool, canMaybe, canCross, isEnding }: BoardLegendProps,
  tall: boolean,
): [string, string][] => {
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
  // No room for both; Options shows the names too
  if (!tall)
    keys.push(
      canMaybe
        ? [tool === 'maybe' ? 'place' : 'maybe', '(N)']
        : ['names', '(L)'],
    );
  return keys;
};

/** What the keys do now, or a tap */
export const BoardLegend = (props: BoardLegendProps) => {
  const { tall } = usePixels();
  return (
    <Legend
      keys={keysFor(props, tall)}
      className={cn(
        'text-right tall:whitespace-nowrap',
        // One line: an entry that does not fit is left out whole
        'not-tall:max-h-lh not-tall:overflow-hidden not-tall:*:inline-block not-tall:*:whitespace-pre',
      )}
      touch={touchLine(props)}
    />
  );
};
