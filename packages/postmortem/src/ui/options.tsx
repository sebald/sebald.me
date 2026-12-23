'use client';

import type { OptionsProps } from './options-dialog';
import { useScreens } from './use-screens';

/** `OptionsDialog`, once it has loaded */
export const Options = (props: OptionsProps) => {
  const screens = useScreens(props.onClose);
  return screens && <screens.OptionsDialog {...props} />;
};
