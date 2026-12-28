'use client';

import type { OptionsProps } from './options-dialog';
import { useScreens } from './use-screens';

export const Options = (props: OptionsProps) => {
  const screens = useScreens(props.onClose);
  return screens && <screens.OptionsDialog {...props} />;
};
