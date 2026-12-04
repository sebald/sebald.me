import { useKeys } from '../../../hooks/use-keys';
import { Controls } from '../../controls/controls';
import { IconButton } from '../../icon-button/icon-button';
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
              <PickerGroup>
                <PickerItem id="back" variant="back" onSelect={noop}>
                  Back
                </PickerItem>
              </PickerGroup>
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
      {/* On the stage's bottom edge, after the Screen, which keeps clear of it */}
      <Notification />
      <Controls show="always">
        <IconButton
          slot="leave"
          icon="back"
          label="Back"
          aria-label="Back (Esc)"
        />
      </Controls>
    </>
  );
}

/**
 * A shop's wares: buying one says so in a notification under the window,
 * which stays until the player's next key or tap. Put it on a `Stage`
 */
export function BoughtARope() {
  return (
    <NotificationProvider>
      <Wares />
    </NotificationProvider>
  );
}
