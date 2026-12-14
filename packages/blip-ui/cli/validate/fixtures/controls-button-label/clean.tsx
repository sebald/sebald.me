import { Controls, IconButton, IconToggle } from '@sebald/blip-ui';

export const Bar = ({ back }: { back: () => void }) => (
  <>
    <Controls>
      <IconButton slot="leave" icon="back" label="Back" aria-label="Back (Esc)" onClick={back} />
      <IconToggle icon="sound" label="Sound" aria-label="Sound" />
    </Controls>
    <IconButton icon="back" aria-label="Back" onClick={back} />
  </>
);
