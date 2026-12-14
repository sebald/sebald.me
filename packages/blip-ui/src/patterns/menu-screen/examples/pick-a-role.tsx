import { Actions, Title } from '../../../components/parts/parts';
import {
  Picker,
  PickerGroup,
  PickerItem,
} from '../../../components/picker/picker';
import { Screen } from '../../../components/screen/screen';
import { ScreenTitle } from '../../../components/text/text';
import { Legend, Window } from '../../../components/window/window';
import { useKeys } from '../../../hooks/use-keys';

const noop = () => {};

/**
 * A menu screen: the title along the top, a window titled by its list
 * with the roles to pick (the first the main one, one locked with a
 * `note` saying why), Back as the last item, which Esc does too, and the
 * legend. A `Screen` places it: put it on a `Stage`
 */
export function PickARole() {
  // A real screen goes back here: the Back item and Esc do the same
  const back = noop;
  useKeys({ Escape: back });
  return (
    <Screen>
      <ScreenTitle blurb="Whose side are you on today?">
        Pick a role
      </ScreenTitle>
      <Window>
        <Title>Roles</Title>
        <Actions>
          <Picker>
            <PickerItem id="developer" variant="accent" onSelect={noop}>
              Developer
            </PickerItem>
            <PickerItem id="designer" onSelect={noop}>
              Designer
            </PickerItem>
            <PickerItem
              id="founder"
              disabled
              note="Finish a run first."
              onSelect={noop}
            >
              Founder
            </PickerItem>
            <PickerGroup>
              <PickerItem id="back" variant="back" onSelect={back}>
                Back
              </PickerItem>
            </PickerGroup>
          </Picker>
        </Actions>
        <Legend
          keys={[
            ['↑↓', 'choose'],
            ['Enter', 'confirm'],
            ['Esc', 'back'],
          ]}
          touch="Tap a line"
        />
      </Window>
    </Screen>
  );
}
