import { useKeys } from '../../../hooks/use-keys';
import { usePixels } from '../../../providers/pixels';
import { IconToggle } from '../../icon-button/icon-button';
import { Actions, Title } from '../../parts/parts';
import { Picker, PickerGroup, PickerItem } from '../../picker/picker';
import { Screen } from '../../screen/screen';
import { Legend, Window } from '../../window/window';
import { Controls } from '../controls';
import { ControlsButton } from '../controls-button';

const noop = () => {};

export interface WayBackProps {
  onBack?: () => void;
}

/**
 * A screen's one way back: on a phone in the bar, in words alone, on a wide
 * stage the last item of its window, and Esc on both. Put it on a `Stage`
 */
export function WayBack({ onBack = noop }: WayBackProps) {
  const { tall } = usePixels();
  useKeys({ Escape: onBack });
  return (
    <>
      <Screen>
        <Window>
          <Title>Wares</Title>
          <Actions>
            <Picker>
              <PickerItem id="rope" onSelect={noop}>
                Rope
              </PickerItem>
              <PickerItem id="tonic" onSelect={noop}>
                Tonic
              </PickerItem>
              {!tall && (
                <PickerGroup>
                  <PickerItem id="back" variant="back" onSelect={onBack}>
                    Back to village
                  </PickerItem>
                </PickerGroup>
              )}
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'buy'],
              ['Esc', 'back'],
            ]}
            touch="Tap a line"
          />
        </Window>
      </Screen>
      <Controls>
        <ControlsButton onClick={onBack}>Back to village</ControlsButton>
        <IconToggle
          pressed
          icon="soundOff"
          pressedIcon="soundOn"
          label="Sound"
          aria-label="Sound (M)"
          onPressedChange={noop}
        />
      </Controls>
    </>
  );
}
