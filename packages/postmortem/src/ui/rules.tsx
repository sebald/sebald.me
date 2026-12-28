'use client';

import { useScreens } from './use-screens';

export const Rules = (props: { onClose: () => void }) => {
  const screens = useScreens(props.onClose);
  return screens && <screens.RulesDialog {...props} />;
};
