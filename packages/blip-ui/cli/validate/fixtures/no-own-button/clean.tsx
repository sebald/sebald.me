import { Button, Stage } from '@sebald/blip-ui';

import { Portrait } from './portrait';

export const Title = ({ next, roles }: { next: () => void; roles: { id: string; name: string }[] }) => (
  <Stage>
    {/* A bare area to tap */}
    <button type="button" aria-label="Continue" tabIndex={-1} className="absolute inset-0" onClick={next} />
    {/* Tiles of the game's own art */}
    {roles.map(role => (
      <button key={role.id} type="button">
        <Portrait id={role.id} />
        {role.name}
      </button>
    ))}
    <button type="button"><img src="/map.png" alt="Map" /> Map</button>
    <Button onClick={next}>Start</Button>
    <input type="text" />
  </Stage>
);
