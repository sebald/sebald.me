import { Button, Meter } from '@sebald/blip-ui';

export const Pair = ({ variant }: { variant: 'primary' }) => (
  <>
    <Button variant="destructive">Delete</Button>
    <Button variant={variant}>Go</Button>
    <Meter aria-label="Hp" value={2} max={5} size="compact" />
  </>
);
