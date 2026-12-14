import { Stage } from '@sebald/blip-ui';

export const Game = () => (
  <>
    <Stage>
      <div className="fixed inset-0" />
      <div style={{ position: 'fixed' }} />
    </Stage>
    <div className="fixed bottom-0">Outside the stage</div>
  </>
);

// expect: C-STAGE-8 @ 6
// expect: C-STAGE-8 @ 7
