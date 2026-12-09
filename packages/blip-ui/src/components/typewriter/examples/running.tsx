import { useState } from 'react';

import { useAnyKey } from '../../../hooks/use-any-key';
import { Line } from '../../line/line';
import { Window } from '../../window/window';
import { Typewriter } from '../typewriter';

const LINES = [
  "Let's take this offline and circle back next sprint.",
  'Per my last email, the ball is in your court.',
];

/**
 * Dialogue typing on its own, 30 characters a second: a press or a tap
 * shows the whole line, the next one moves on
 */
export function Running() {
  const [at, setAt] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const [done, setDone] = useState(false);
  useAnyKey(() => {
    if (!done) return setSkipped(true);
    setAt(n => (n + 1) % LINES.length);
    setSkipped(false);
    setDone(false);
  });
  return (
    <Window>
      <Line variant="secondary">
        <Typewriter
          rate={30}
          skipped={skipped}
          onDone={() => setDone(true)}
          sound
        >
          {LINES[at]}
        </Typewriter>
      </Line>
    </Window>
  );
}
