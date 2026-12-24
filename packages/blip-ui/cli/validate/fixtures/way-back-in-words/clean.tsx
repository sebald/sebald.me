import { Controls, ControlsButton, IconButton } from '@sebald/blip-ui';

export const Bar = ({ back, pause }: { back: () => void; pause: () => void }) => (
  <Controls>
    <ControlsButton onClick={back}>Back to village</ControlsButton>
    <IconButton slot="leave" icon="pause" label="Pause" aria-label="Pause (Esc)" onClick={pause} />
  </Controls>
);
