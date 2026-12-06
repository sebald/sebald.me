import { Meter } from '@sebald/blip-ui';

export const Pools = ({ hp, max }: { hp: number; max: number }) => (
  <>
    <Meter aria-label="Momentum" value={0.6} max={5} />
    <Meter aria-label="Health" value={hp / max} max={5} />
  </>
);

// expect: C-METER-2 @ 5
// expect: C-METER-2 @ 6
