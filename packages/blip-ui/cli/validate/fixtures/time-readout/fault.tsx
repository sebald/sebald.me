import { Readout } from '@sebald/blip-ui';

export const Save = ({ save }: { save: { savedAt: string; startedDate: Date } }) => (
  <>
    <Readout label="Saved">{new Date(save.savedAt).toLocaleString()}</Readout>
    <Readout label="Started">{save.startedDate.toISOString()}</Readout>
    <p title={new Date().toDateString()}>Today</p>
  </>
);

// expect: C-HOOKS-6 @ 5
// expect: C-HOOKS-6 @ 6
// expect: C-HOOKS-6 @ 7
