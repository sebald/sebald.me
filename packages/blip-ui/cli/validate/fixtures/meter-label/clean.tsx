import { Meter } from '@sebald/blip-ui';

export const Pools = ({ rest }: { rest: object }) => (
  <>
    <Meter aria-label="Momentum" value={3} max={5} />
    <span>Stamina</span>
    <Meter value={2} max={5} aria-hidden />
    <Meter value={1} max={5} {...rest} />
  </>
);
