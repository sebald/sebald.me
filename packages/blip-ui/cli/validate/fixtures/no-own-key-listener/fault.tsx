import { useEffect } from 'react';

export const Camp = ({ mute }: { mute: () => void }) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'm') mute();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mute]);
  return null;
};

// expect: C-HOOKS-5 @ 8
// expect: C-HOOKS-5 @ 9
