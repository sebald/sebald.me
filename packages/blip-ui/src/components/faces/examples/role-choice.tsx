import { useState } from 'react';

import { Portrait, PortraitFallback } from '../../portrait/portrait';
import { Stamp } from '../../stamp/stamp';
import { Face, FaceMark, Faces } from '../faces';

const ROLES = [
  { id: 'jo', name: 'PM, Jo' },
  { id: 'sam', name: 'Dev, Sam', shipped: true },
  { id: 'kim', name: 'Designer, Kim' },
  { id: 'ada', name: 'PM, Ada' },
  { id: 'lena', name: 'Dev, Lena' },
  { id: 'theo', name: 'Designer, Theo' },
];

/**
 * A character to play, before the game: a grid the arrows go through at once.
 * The chosen one's frame blinks, as nothing else happens on this screen, and
 * Enter or a second press takes it
 */
export function RoleChoice() {
  const [role, setRole] = useState('jo');
  return (
    <Faces
      aria-label="Your role"
      columns={3}
      value={role}
      onValueChange={setRole}
    >
      {ROLES.map(({ id, name, shipped }) => (
        <Face
          key={id}
          value={id}
          blink
          aria-label={shipped ? `${name}, shipped` : name}
        >
          <Portrait size="large">
            <PortraitFallback>
              {name.split(', ')[1]!.slice(0, 2)}
            </PortraitFallback>
          </Portrait>
          {shipped && (
            <FaceMark>
              <Stamp word="SHIPPED" />
            </FaceMark>
          )}
        </Face>
      ))}
    </Faces>
  );
}
