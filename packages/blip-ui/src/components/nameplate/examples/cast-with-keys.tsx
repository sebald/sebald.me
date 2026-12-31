import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { Face, Faces } from '../../faces/faces';
import { KeyCap } from '../../key-cap/key-cap';
import { Portrait, PortraitFallback } from '../../portrait/portrait';
import { Nameplate } from '../nameplate';

const CAST = [
  { name: 'Nadia', key: '1', label: 'Nadia' },
  { name: 'Bo', key: '2', label: 'Bo, placed', placed: true },
  { name: 'Walter', key: '3', label: 'Walter' },
  { name: 'Yoghurt', key: '4', label: 'Yoghurt, the target', target: true },
  { name: 'Cross out', key: 'X', label: 'Cross out', art: '×' },
];

/**
 * Faces with a plate on the lower edge and their key in the corner.
 * Everything is about the yoghurt, so its plate is the special one, and Bo's
 * is quiet, as he is on the board already
 */
export function CastWithKeys() {
  const [picked, setPicked] = useState('Nadia');
  useKeys(
    Object.fromEntries(
      CAST.map(({ name, key }) => [key.toLowerCase(), () => setPicked(name)]),
    ),
  );
  return (
    <Faces aria-label="Put on the board">
      {CAST.map(({ name, key, label, art, placed, target }) => (
        <Face
          key={name}
          aria-label={label}
          aria-keyshortcuts={key}
          chosen={name === picked}
          done={placed}
          onClick={() => setPicked(name)}
        >
          <Portrait>
            <PortraitFallback>{art ?? name.slice(0, 2)}</PortraitFallback>
          </Portrait>
          <KeyCap aria-hidden>{key}</KeyCap>
          <Nameplate variant={target ? 'special' : 'default'}>{name}</Nameplate>
        </Face>
      ))}
    </Faces>
  );
}
