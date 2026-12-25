import { useKeys } from '../../../hooks/use-keys';
import { usePixels } from '../../../providers/pixels';
import { Controls } from '../../controls/controls';
import { ControlsButton } from '../../controls/controls-button';
import { IconToggle } from '../../icon-button/icon-button';
import { Actions, Title } from '../../parts/parts';
import { Picker, PickerGroup, PickerItem } from '../../picker/picker';
import { Screen } from '../../screen/screen';
import { ScreenTitle } from '../../text/text';
import { Legend, Window } from '../../window/window';
import { Notification, NotificationProvider, useNotify } from '../notification';

const noop = () => {};

const WARES = [
  { id: 'rope', name: 'Rope', price: 45 },
  { id: 'tonic', name: 'Tonic', price: 25 },
] as const;

function Wares() {
  const notify = useNotify();
  const { tall } = usePixels();
  useKeys({ Escape: noop });
  return (
    <>
      <Screen>
        <ScreenTitle>Shop</ScreenTitle>
        <Window>
          <Title>Wares</Title>
          <Actions>
            <Picker>
              {WARES.map(({ id, name, price }) => (
                <PickerItem
                  key={id}
                  id={id}
                  onSelect={() => notify(`Bought a ${name} for ${price}g.`)}
                >
                  {name}
                </PickerItem>
              ))}
              {!tall && (
                <PickerGroup>
                  <PickerItem id="back" variant="back" onSelect={noop}>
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
      <Notification />
      <Controls show="always">
        <ControlsButton onClick={noop}>Back to village</ControlsButton>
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

/**
 * A shop's wares: buying one says so in a notification over the stage's bottom edge,
 * which stays until the player's next key or tap. Put it on a `Stage`
 */
export function BoughtARope() {
  return (
    <NotificationProvider>
      <Wares />
    </NotificationProvider>
  );
}
