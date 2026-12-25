import { useState } from 'react';

import { useKeys } from '../../../hooks/use-keys';
import { KeyCap } from '../../key-cap/key-cap';
import { Portrait, PortraitFallback } from '../../portrait/portrait';
import { Face, FaceInfo, FaceName, Faces } from '../faces';

const TEAM = ['Jo', 'Nadia', 'Bo', 'Walter'];

/**
 * A team beside a board: who the next press on the board is about. The arrows
 * are the board's, so the game binds each face's number itself. Nadia is on
 * the board already, and Walter's turn has not come
 */
export function TeamRow() {
  const [picked, setPicked] = useState('Bo');
  useKeys({
    1: () => setPicked('Jo'),
    2: () => setPicked('Nadia'),
    3: () => setPicked('Bo'),
  });
  return (
    <Faces aria-label="Team">
      {TEAM.map((name, i) => {
        const placed = name === 'Nadia';
        const waits = name === 'Walter';
        return (
          <Face
            key={name}
            aria-label={placed ? `${name}, placed` : name}
            aria-keyshortcuts={`${i + 1}`}
            chosen={name === picked}
            done={placed}
            disabled={waits}
            onClick={() => setPicked(name)}
          >
            <Portrait>
              <PortraitFallback>{name.slice(0, 2)}</PortraitFallback>
            </Portrait>
            <FaceName>{name}</FaceName>
            <FaceInfo>
              <KeyCap>{`${i + 1}`}</KeyCap>
            </FaceInfo>
          </Face>
        );
      })}
    </Faces>
  );
}
