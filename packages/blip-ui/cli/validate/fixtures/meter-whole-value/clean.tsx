import { Meter } from '@sebald/blip-ui';

export const Pools = ({ hp, max }: { hp: number; max: number }) => (
  <>
    <Meter aria-label="Momentum" value={3} max={5} />
    <Meter aria-label="Health" value={Math.round((hp / max) * 5)} max={5} />
  </>
);
