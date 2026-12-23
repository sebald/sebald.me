import { useLayoutEffect, useRef, useState } from 'react';

import { useAnyKey } from '../../../hooks/use-any-key';
import { usePixels } from '../../../providers/pixels';
import { Picker, PickerItem } from '../../picker/picker';
import { Stage } from '../../stage/stage';
import { Text } from '../../text/text';
import { openWindow } from '../open-window';
import { Legend, Window } from '../window';

const PRESSES = ['keydown', 'pointerdown'] as const;

const noop = () => {};

/**
 * From a title screen's call into its menu: the window opens from its
 * middle, and the first press on the way does what it does and ends it
 */
export function Opening() {
  const { scale } = usePixels();
  const menu = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  useAnyKey(() => setPlaying(true), !playing);

  useLayoutEffect(() => {
    const panel =
      menu.current?.querySelector<HTMLElement>('[data-slot=window]');
    if (!panel) return;
    const { finish } = openWindow(panel, { delay: 150 });
    const onPress = (event: Event) => {
      // The key that answered the call may still be held
      if (!(event instanceof KeyboardEvent && event.repeat)) finish();
    };
    for (const type of PRESSES) window.addEventListener(type, onPress, true);
    return () => {
      for (const type of PRESSES)
        window.removeEventListener(type, onPress, true);
      finish();
    };
  }, [playing]);

  return (
    <Stage scale={scale} width={200} height={110}>
      <div
        ref={menu}
        className="absolute inset-0 flex items-center justify-center"
      >
        {playing ? (
          <Window>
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
        ) : (
          <Text variant="call">Press Enter to play</Text>
        )}
      </div>
    </Stage>
  );
}
