import { Text } from '@sebald/blip-ui';
import { useId } from 'react';

import { LEARNED, type Pair } from '../lib/lines';

/** Two with their comebacks fit the card without covering the room */
const SHOWN = 2;

export interface LearnedProps {
  pairs: readonly Pair[];
  won: boolean;
}

/** The lines a duel taught, each with the comeback that beats it */
export const Learned = ({ pairs, won }: LearnedProps) => {
  const id = useId();
  const words = LEARNED[won ? 'won' : 'lost'];
  const more = pairs.length - SHOWN;
  if (!pairs.length) return <Text>{words.nothing}</Text>;
  return (
    <section
      aria-labelledby={id}
      className="grid min-w-0 flex-1 content-start gap-[calc(var(--px)*2)] tall:gap-[calc(var(--px)*4)]"
    >
      <p id={id} className="m-0 text-(--pb-gold)">
        {words.heading}
      </p>
      <ul className="m-0 grid list-none gap-[calc(var(--px)*2)] p-0 leading-[1.3] tall:gap-[calc(var(--px)*8)]">
        {pairs.slice(0, SHOWN).map(pair => (
          <li key={pair.id}>
            <Text
              size="small"
              className="text-(--bui-text)"
            >{`“${pair.phrase}”`}</Text>
            <p className="m-0 text-(--bui-text-selected)">{pair.counter}</p>
          </li>
        ))}
      </ul>
      {more > 0 && <Text size="small">{`and ${more} more`}</Text>}
    </section>
  );
};
