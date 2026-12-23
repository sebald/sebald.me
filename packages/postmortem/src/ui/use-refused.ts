import { useAnyKey, useNotify } from '@sebald/blip-ui';
import { useCallback, useRef, useState } from 'react';

/**
 * Says why a press was refused, and whether that is still on the screen:
 * the kit's notification stays until the next key or tap, and does not
 * tell anyone
 */
export const useRefused = () => {
  const notify = useNotify();
  const [showing, setShowing] = useState(false);
  // The press that refuses again also takes the last message away, after this
  const fresh = useRef(false);
  const refuse = useCallback(
    (text: string) => {
      fresh.current = true;
      setTimeout(() => (fresh.current = false));
      setShowing(true);
      notify(text);
    },
    [notify],
  );
  useAnyKey(() => {
    if (!fresh.current) setShowing(false);
  }, showing);
  return { refuse, showing };
};
