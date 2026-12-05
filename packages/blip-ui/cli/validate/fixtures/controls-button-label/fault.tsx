import { Controls, IconButton, IconToggle } from '@sebald/blip-ui';

export const Bar = ({ back }: { back: () => void }) => (
  <Controls>
    <IconButton slot="leave" icon="back" aria-label="Back (Esc)" onClick={back} />
    <IconToggle icon="sound" aria-label="Sound" />
  </Controls>
);

// expect: C-CONTROLS-2 @ 5
// expect: C-CONTROLS-2 @ 6
