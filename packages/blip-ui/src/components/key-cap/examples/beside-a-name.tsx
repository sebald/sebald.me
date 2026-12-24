import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { Text } from '../../text/text';
import { Window } from '../../window/window';
import { KeyCap } from '../key-cap';

const CAST = ['Ada', 'Ben', 'Cleo'];

/**
 * Number keys under the names they pick. Each button names its key in
 * `aria-keyshortcuts`, so the drawn one is hidden from a screen reader
 */
export function BesideAName() {
  const [picked, setPicked] = useState('Ada');
  useKeys(
    Object.fromEntries(CAST.map((name, i) => [i + 1, () => setPicked(name)])),
    true,
  );
  return (
    <Window>
      <div className="flex flex-col gap-regular">
        <div className="flex gap-section">
          {CAST.map((name, i) => (
            <div key={name} className="flex flex-col items-center gap-related">
              <button
                type="button"
                aria-pressed={picked === name}
                aria-keyshortcuts={`${i + 1}`}
                className="outline-none focus-visible:bui-focus-line aria-pressed:text-(--bui-text-selected)"
                onClick={() => setPicked(name)}
              >
                {name}
              </button>
              <KeyCap aria-hidden>{`${i + 1}`}</KeyCap>
            </div>
          ))}
        </div>
        <Text variant="hint">Picked: {picked}</Text>
      </div>
    </Window>
  );
}
