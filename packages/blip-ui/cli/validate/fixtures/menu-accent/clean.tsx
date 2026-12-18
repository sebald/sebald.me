import { Actions, Picker, PickerItem, Screen, ScreenTitle, Title, Window } from '@sebald/blip-ui';

const PLACES = ['Mill', 'Ferry'];

export const Opening = ({ go, saved }: { go: (to: string) => void; saved: boolean }) => (
  <Screen>
    <ScreenTitle>Ferryman</ScreenTitle>
    <Window>
      <Title>Menu</Title>
      <Actions>
        <Picker>
          <PickerItem id="continue" variant="accent" onSelect={() => go('camp')}>Continue</PickerItem>
          <PickerItem id="new" onSelect={() => go('new')}>New game</PickerItem>
        </Picker>
      </Actions>
    </Window>
  </Screen>
);

export const Computed = ({ saved }: { saved: boolean }) => (
  <Screen>
    <ScreenTitle>Ferryman</ScreenTitle>
    <Window>
      <Title>Menu</Title>
      <Actions>
        <Picker>
          <PickerItem id="continue" variant={saved ? 'accent' : 'default'}>Continue</PickerItem>
          <PickerItem id="new" variant={saved ? 'default' : 'accent'}>New game</PickerItem>
        </Picker>
      </Actions>
    </Window>
  </Screen>
);

// A list made from data: not the screen's menu of actions
export const Travel = () => (
  <Screen>
    <ScreenTitle>Travel</ScreenTitle>
    <Window>
      <Title>Where to</Title>
      <Actions>
        <Picker>
          {PLACES.map(place => (
            <PickerItem key={place} id={place}>{place}</PickerItem>
          ))}
          <PickerItem id="back" variant="back">Back</PickerItem>
        </Picker>
      </Actions>
    </Window>
  </Screen>
);
