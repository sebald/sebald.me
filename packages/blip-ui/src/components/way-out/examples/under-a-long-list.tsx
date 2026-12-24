import { Controls } from '../../controls/controls';
import { Actions, Title } from '../../parts/parts';
import { Picker, PickerItem } from '../../picker/picker';
import { Screen } from '../../screen/screen';
import { ScreenTitle } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { WayOut } from '../way-out';

const noop = () => {};

const LETTERS = Array.from({ length: 24 }, (_, at) => `Letter ${at + 1}`);

/**
 * More rows than there is room for: the window ends where the way out needs
 * its place, and the list scrolls. Put it on a `Stage`
 */
export function UnderALongList({
  onLeave = noop,
  letters = LETTERS,
}: {
  onLeave?: () => void;
  letters?: string[];
}) {
  return (
    <>
      <Screen>
        <ScreenTitle>Post</ScreenTitle>
        <Window>
          <Title>Letters</Title>
          <Actions>
            <Picker position>
              {letters.map(letter => (
                <PickerItem key={letter} id={letter} onSelect={noop}>
                  {letter}
                </PickerItem>
              ))}
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'read'],
            ]}
            touch="Tap a line"
          />
        </Window>
        <WayOut onSelect={onLeave}>Village</WayOut>
      </Screen>
      <Controls />
    </>
  );
}
