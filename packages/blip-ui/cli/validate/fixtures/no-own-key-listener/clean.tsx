import { useKeys } from '@sebald/blip-ui';
import { useEffect } from 'react';

export const Camp = ({ mute, resize }: { mute: () => void; resize: () => void }) => {
  useKeys({ m: mute });
  // Not a key: the stage's own business
  useEffect(() => {
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [resize]);
  return null;
};
