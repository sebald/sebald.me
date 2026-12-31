import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { Face, Faces } from '../../faces/faces';
import { KeyCap } from '../../key-cap/key-cap';
import { Portrait, PortraitFallback } from '../../portrait/portrait';
import { Nameplate } from '../nameplate';

const CAST = ['Nadia', 'Bo', 'Walter', 'Yoghurt'];
const TARGET = 'Yoghurt';

/**
 * Plates under faces, each with the key that picks its face. Everything is
 * about the yoghurt, so its plate is the special one, and Bo's is quiet, as
 * he is on the board already
 */
export function CastWithKeys() {
  const [picked, setPicked] = useState('Nadia');
  useKeys(
    Object.fromEntries(CAST.map((name, i) => [i + 1, () => setPicked(name)])),
  );
  return (
    <Faces aria-label="Cast">
      {CAST.map((name, i) => {
        const target = name === TARGET;
        const placed = name === 'Bo';
        return (
          <Face
            key={name}
            aria-label={`${name}${target ? ', the target' : ''}${placed ? ', placed' : ''}`}
            aria-keyshortcuts={`${i + 1}`}
            chosen={name === picked}
            done={placed}
            onClick={() => setPicked(name)}
          >
            <Portrait>
              <PortraitFallback>{name.slice(0, 2)}</PortraitFallback>
            </Portrait>
            <Nameplate variant={target ? 'special' : 'default'}>
              {name}
              <KeyCap aria-hidden>{`${i + 1}`}</KeyCap>
            </Nameplate>
          </Face>
        );
      })}
    </Faces>
  );
}
