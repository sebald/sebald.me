import { Readout, useTimeReadout } from '@sebald/blip-ui';

// Written to storage, not shown
export const stamp = () => ({ savedAt: new Date().toISOString() });

export const Save = ({ savedAt, gold, update }: { savedAt: string; gold: number; update: number }) => {
  const time = useTimeReadout();
  return (
    <>
      <Readout label="Saved">{time.savedAt(savedAt)}</Readout>
      <Readout label="Gold">{gold.toString()}</Readout>
      <Readout label="Patch">{update.toString()}</Readout>
    </>
  );
};
