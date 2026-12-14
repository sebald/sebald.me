import { Stage } from '@sebald/blip-ui';

export const Game = () => (
  <>
    <Stage>
      <div className="absolute inset-0" />
    </Stage>
    <div className="fixed bottom-0">Outside the stage</div>
  </>
);
