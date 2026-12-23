'use client';

import { useScreens } from './use-screens';

/** `RulesDialog`, once it has loaded */
export const Rules = (props: { onClose: () => void }) => {
  const screens = useScreens(props.onClose);
  return screens && <screens.RulesDialog {...props} />;
};
