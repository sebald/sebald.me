import { Controls, IconButton } from '@sebald/blip-ui';

export const Bar = ({ back, pause }: { back: () => void; pause: () => void }) => (
  <Controls>
    <IconButton slot="leave" icon="back" label="Back to village" aria-label="Back to village (Esc)" onClick={back} />
    <IconButton slot="leave" icon="pause" label="Pause" aria-label="Pause (Esc)" onClick={pause} />
  </Controls>
);

// expect: C-CONTROLS-8 @ 5
