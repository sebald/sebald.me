import { useLayoutEffect, useRef, useState } from 'react';

import { useAnyKey } from '../../../hooks/use-any-key';
import { Picker, PickerItem } from '../../picker/picker';
import { Text } from '../../text/text';
import { openWindow } from '../open-window';
import { Legend, Window } from '../window';

const PRESSES = ['keydown', 'pointerdown'] as const;

const noop = () => {};

/**
 * From a title screen's call into its menu: the window opens from its
 * middle, the first press on the way does what it does and ends it, and the
 * call is hidden until then
 */
export function Opening() {
  const screen = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<'call' | 'opening' | 'menu'>('call');
  useAnyKey(() => setAt('opening'), at === 'call');

  useLayoutEffect(() => {
    const panel =
      screen.current?.querySelector<HTMLElement>('[data-slot=window]');
    if (at !== 'opening' || !panel) return;
    const { ended, finish } = openWindow(panel, { delay: 150 });
    const onPress = (event: Event) => {
      // The key that answered the call may still be held
      if (!(event instanceof KeyboardEvent && event.repeat)) finish();
    };
    for (const type of PRESSES) window.addEventListener(type, onPress, true);
    let left = false;
    void ended.then(() => {
      if (!left) setAt('menu');
    });
    return () => {
      left = true;
      for (const type of PRESSES)
        window.removeEventListener(type, onPress, true);
      finish();
    };
  }, [at]);

  return (
    <div
      ref={screen}
      className="absolute inset-0 grid place-items-center *:[grid-area:1/1]"
    >
      {at !== 'menu' && (
        <Text
          variant="call"
          size="large"
          className={at === 'opening' ? 'invisible' : ''}
        >
          Press Enter to play
        </Text>
      )}
      {at !== 'call' && (
        <Window size="large">
          <Picker label="Menu">
            <PickerItem id="start" onSelect={noop}>
              Start
            </PickerItem>
            <PickerItem id="options" onSelect={noop}>
              Options
            </PickerItem>
          </Picker>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'confirm'],
            ]}
            touch="Tap a line"
          />
        </Window>
      )}
    </div>
  );
}
