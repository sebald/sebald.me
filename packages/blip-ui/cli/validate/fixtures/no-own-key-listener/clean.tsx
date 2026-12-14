import { useKeys } from '@sebald/blip-ui';
import { useEffect } from 'react';

export const Camp = ({ mute, resize }: { mute: () => void; resize: () => void }) => {
  useKeys({ m: mute });
  // Not a key: the stage's own business
  useEffect(() => {
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [resize]);
  // Any key, whichever: the first gesture unlocks the audio
  useEffect(() => {
    const unlock = () => resize();
    window.addEventListener('keydown', unlock, true);
    return () => window.removeEventListener('keydown', unlock, true);
  }, [resize]);
  return null;
};
