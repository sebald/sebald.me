import { Legend, useInputKind, usePixels } from '@sebald/blip-ui';

import { cn } from './styles.utils';

interface BoardLegendProps {
  /** What a press on a free cell comes to */
  tool: 'place' | 'maybe' | 'cross out';
  /** This incident has maybes */
  canMaybe: boolean;
  canCross: boolean;
  /** The ghost asks who it was, or has the answer */
  isEnding: boolean;
}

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

/**
 * The keys. A finger gets no line: Day One and the ghost teach the taps, and
 * a phone's room is the statements'. By what the player uses, not by the
 * layout: a desktop page zoomed to 200% is tall too
 */
export const BoardLegend = (props: BoardLegendProps) => {
  const { tall } = usePixels();
  if (useInputKind() === 'touch') return null;
  return (
    <Legend
      keys={keysFor(props, tall)}
      className={cn(
        'text-right tall:whitespace-nowrap',
        // One line: an entry that does not fit is left out whole
        'not-tall:max-h-lh not-tall:overflow-hidden not-tall:*:inline-block not-tall:*:whitespace-pre',
      )}
      touch=""
    />
  );
};
